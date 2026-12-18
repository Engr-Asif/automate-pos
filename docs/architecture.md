# Architecture: Automate POS

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend and API | Next.js (App Router), TypeScript | One codebase, server actions and route handlers, good Vercel fit |
| UI | Tailwind CSS + shadcn/ui | Fast to build, accessible components |
| Database | Supabase Postgres | Relational data, SQL functions, row-level security |
| Auth | Supabase Auth | Email login, JWT with custom claims |
| Realtime | Supabase Realtime | Kitchen display and table status updates |
| Storage | Supabase Storage | Product images, logos |
| Offline | PWA + IndexedDB (Dexie) | Billing during outages, sync queue |
| Hosting | Vercel | Git-based deploys, preview URLs |
| Validation | Zod | Same schemas on client and server |
| Data fetching | TanStack Query | Caching and optimistic updates |
| Testing | Vitest, Playwright | Unit and end-to-end tests |

Use the latest patched Next.js release. Vercel blocks deployments of versions with known security vulnerabilities, as already happened once on the portfolio site.

## 2. System overview

```
 Browser (PWA)                          Vercel                    Supabase
┌────────────────────┐   HTTPS    ┌───────────────────┐   ┌────────────────────┐
│ POS / KDS / Admin  │──────────▶│ Next.js server     │──▶│ Postgres + RLS     │
│ IndexedDB queue    │            │ actions, routes    │   │ Auth, Storage      │
│ Service worker     │◀──────────│                    │   │ Realtime           │
└─────────┬──────────┘            └───────────────────┘   └─────────▲──────────┘
          │  Realtime websocket (KDS, table status)                  │
          └──────────────────────────────────────────────────────────┘
```

- Most reads and writes go from the browser to Supabase directly with the user's JWT, protected by RLS.
- Sensitive or multi-step operations go through server actions or Postgres functions (payments, refunds, stock deduction, day-end close).
- The Supabase service-role key exists only in server code and is never sent to the browser.

## 3. Multi-tenancy

Hierarchy: **organization → branches → everything else**.

- Every business table has `organization_id`, and branch-scoped tables also have `branch_id`.
- The user's `organization_id`, `role` and allowed `branch_ids` come from `memberships`. A helper SQL function (for example `auth_org_id()`) reads them for RLS policies.
- RLS policy pattern: a row is visible only if its `organization_id` matches the user's, and for branch tables the `branch_id` is in the user's allowed branches.
- Platform admin access is separate and uses the service role from a protected internal app only.

## 4. Data model (core tables)

All ids are `uuid`. All tables have `created_at`, `updated_at`. Money columns are **integers in paisa**.

**Tenancy and people**
- `organizations` (name, tax settings, currency, timezone)
- `branches` (organization_id, name, address, tax_profile, tax_authority: `fbr_ict` or `pra_punjab`, authority credentials reference)
- `profiles` (user id, name, phone)
- `memberships` (user_id, organization_id, role, branch_ids, pin_hash)

**Catalog**
- `categories`, `products` (name, category_id, base_price, tax_rate, station_id, is_active)
- `product_variants` (product_id, name, price_delta)
- `modifier_groups`, `modifiers`, `product_modifier_groups`
- `branch_product_settings` (branch_id, product_id, price_override, is_available)

**Floor**
- `areas`, `tables` (branch_id, area_id, name, seats, status)
- `kitchen_stations` (branch_id, name, printer or screen)

**Orders and payments**
- `orders` (branch_id, order_number, type: dine_in/takeaway, table_id, customer_id, status, subtotal, discount, tax, service_charge, total, shift_id, created_by, client_id, created_at_client)
- `order_items` (order_id, product_id, variant_id, qty, unit_price, notes, status, station_id)
- `order_item_modifiers` (order_item_id, modifier_id, price)
- `kots` (order_id, station_id, number, status, printed_at) and `kot_items`
- `payments` (order_id, method, amount, reference, shift_id)
- `refunds` and `voids` (order or item, reason, approved_by)
- `shifts` (branch_id, opened_by, opening_float, closing_count, expected_cash, difference)

**Stock**
- `stock_items` (name, unit, reorder_level)
- `stock_levels` (branch_id, stock_item_id, quantity)
- `recipes` (product_id or variant_id, stock_item_id, quantity)
- `stock_movements` (branch_id, stock_item_id, type: sale/purchase/adjustment/wastage/count, quantity, reference_id)
- `suppliers`, `purchases`, `purchase_items`

**Other**
- `customers` (organization_id, name, phone, notes)
- `audit_logs` (actor, action, entity, entity_id, before, after, at)
- `sync_log` (client_id, entity, status) for idempotent offline sync

## 5. Key flows

### 5.1 Create and pay an order
1. The client generates a UUID for the order and builds the cart locally.
2. The order is saved to IndexedDB first, then sent to the server.
3. Server calls a Postgres function `create_order(payload)` that validates prices from the database, calculates tax and totals, assigns the branch order number, and inserts the order and items in one transaction.
4. The function is **idempotent**: a repeat call with the same `client_id` returns the existing order.
5. Payment goes through `take_payment(order_id, payments[])`, which checks that the total matches, records payments, closes the order and deducts stock.

### 5.2 Stock deduction
- When an order is paid (or when KOT is sent, a configurable choice), a database function reads each item's recipe and inserts `stock_movements` rows, updating `stock_levels` in the same transaction.
- Voids and refunds reverse the movement.

### 5.3 Kitchen tickets
- `send_to_kitchen(order_id)` creates KOT rows per station.
- The KDS subscribes to `kots` changes for its station through Supabase Realtime.
- KOT printing goes through the print layer (section 7).

### 5.4 Offline and sync
- The service worker caches the app shell. On login the app downloads and caches the branch menu, tables, users' PIN hashes and tax settings in IndexedDB.
- Offline actions (create order, add payment, void request) are written to an outbox queue in IndexedDB with client UUIDs and timestamps.
- On reconnect a sync worker replays the queue in order. The server functions are idempotent, so retries are safe.
- Conflict rules: the server is the source of truth for prices and stock. Orders created offline keep their client timestamp. Order numbers are assigned per branch per device prefix to avoid collisions (for example `A-0042` for device A).
- The UI shows a clear online/offline/syncing indicator and the number of pending items.

### 5.5 Tax authority integration
Islamabad branches report to FBR and Rawalpindi branches report to PRA (e-IMS), so the authority is a **per-branch** setting.

- Table `fiscal_submissions` (order_id, authority, status, attempts, fiscal_invoice_number, qr_payload, request, response, submitted_at).
- After a payment is recorded, a submission row is queued. A server-side worker sends it to the branch's authority through an adapter (`fbr` adapter, `pra` adapter) behind one common interface, so other authorities (SRB, KPRA, BRA) can be added later.
- The returned invoice number and QR payload are saved on the order and printed on the receipt. Failed submissions retry with backoff and are visible in an owner-facing "tax sync" screen.
- Authority credentials are stored server-side only (Supabase Vault or encrypted columns), never in the browser.
- Refunds and voids create credit-note submissions.
- Open point: how the authorities handle offline operation. Confirm this in Track T before finalizing the offline receipt design.

## 6. Security

- RLS enabled on every table, with no exceptions. A migration check fails if a table has no RLS policy.
- Roles enforced twice: in the UI (hide buttons) and in RLS or functions (the real enforcement).
- Sensitive actions (void, refund, discount above a limit, price override) require a manager role or PIN and write to `audit_logs`.
- Staff PINs are stored as hashes, never in plain text.
- Secrets live in Vercel environment variables. Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are exposed to the browser.
- Input validated with Zod on every server entry point.

## 7. Printing

- **v1:** browser print with a CSS layout for 80mm paper and `@page` size set. Works with any thermal printer installed as a system printer.
- **v2:** a small local print bridge (or WebUSB/Web Serial) sending ESC/POS directly, for silent printing and cash drawer kick.
- KOT printing uses the same layer, one printer per kitchen station.

## 8. Folder structure

```
/app
  /(auth)/login, /signup
  /(pos)/pos, /pos/tables, /pos/orders
  /(kitchen)/kds/[stationId]
  /(admin)/dashboard, products, staff, stock, reports, settings
  /api (webhooks, sync)
/components   ui/, pos/, kds/, admin/
/lib
  /supabase   client.ts, server.ts, types.ts
  /offline    db.ts (Dexie), outbox.ts, sync.ts
  /domain     orders/, stock/, tax/, money/
  /validation zod schemas
/supabase
  /migrations numbered SQL files
  /seed.sql
/docs         the six project .md files
```

## 9. Environments and deployment

| Environment | Vercel | Supabase |
|---|---|---|
| Local | `next dev` | Supabase CLI local stack |
| Preview | Every pull request | Separate "staging" project |
| Production | `main` branch | "production" project |

- Database changes are SQL migrations in `/supabase/migrations`, applied with the Supabase CLI. Never edit the production schema by hand.
- Environment variables are set per environment in Vercel.
- Generated TypeScript types from the database schema are committed (`lib/supabase/types.ts`).

## 10. Observability

- Vercel logs for server errors, plus Sentry (or similar) for client errors
- `audit_logs` for business events
- A simple "sync status" page for support to see pending offline items per device

## 11. Decisions and trade-offs

- **Postgres functions for money-critical logic.** Keeps order totals, payments and stock consistent in one transaction, and the logic is reachable from both online and sync paths.
- **Integer paisa for money.** Avoids floating-point rounding errors.
- **One database for all tenants with RLS** instead of a database per customer. Cheaper and simpler to run at this scale.
- **Web app and PWA before native.** One codebase, instant updates, works on tablets and PCs.
