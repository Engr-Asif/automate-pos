# Phases: Automate POS (Restaurant Edition)

Each phase ends with something usable and testable. Do not start a phase until the previous one meets its acceptance criteria. Durations are rough estimates for a small team and will change after phase 1.

| Phase | Name | Outcome | Estimate |
|---|---|---|---|
| 0 | Foundation | Project, database, deploy pipeline | 1 week |
| 1 | Accounts, branches and staff | Sign up, roles, branches | 1–2 weeks |
| 2 | Menu and catalog | Categories, products, modifiers, prices, tax | 1–2 weeks |
| 3 | Billing core | Cart, payments, receipts, shifts | 2–3 weeks |
| 4 | Restaurant operations | Tables, KOT, kitchen display | 2–3 weeks |
| 5 | Stock and recipes | Ingredients, recipes, purchases, deduction | 2 weeks |
| 6 | Customers | Customer records and history | 1 week |
| 7 | Reports | Sales, items, stock, day-end, CSV | 1–2 weeks |
| 8 | Offline and hardening | Offline mode, printing, Urdu, security review | 2–3 weeks |
| 9 | Pilot launch | Live at 1–3 restaurants, feedback loop | 2+ weeks |

### Track T: Tax compliance (runs in parallel, must finish before Phase 9)

Pilots are in Islamabad (FBR) and Rawalpindi (Punjab PRA e-IMS). Both authorities require restaurant invoices to be reported electronically. This track has long lead times because it depends on the authorities, so start it during Phase 0.

- [ ] Contact FBR (Islamabad) and PRA (Punjab) and confirm the process for a POS software vendor: registration, testing environment, API documentation, certification, any licensed integrator requirement
- [ ] Confirm what a pilot restaurant must do to register for each authority and what credentials it receives
- [ ] Confirm offline behavior: whether invoices can be queued and submitted later, and what the receipt must show meanwhile
- [ ] Design: per-branch `tax_authority` setting, fiscal submission queue, fiscal invoice number and QR stored on each order
- [ ] Build against the authority test environments, with retries and an audit trail of requests and responses
- [ ] Receipt layout updated to include the fiscal invoice number, QR code and required text
- [ ] Refund and credit-note flow reported to the authority
- [ ] Test with a real pilot restaurant in each city

Acceptance: a paid order in an Islamabad branch is reported to FBR and a paid order in a Rawalpindi branch is reported to PRA, each receipt shows the returned invoice number and QR code, and failed submissions are retried and visible to the owner.

---

## Phase 0: Foundation

**Goal:** an empty but properly wired project that deploys.

Tasks
- [ ] Create the Next.js (TypeScript, App Router) project with a patched, non-vulnerable version
- [ ] Add Tailwind CSS, shadcn/ui, ESLint, Prettier, Vitest
- [ ] Create the Supabase projects: `staging` and `production`; set up Supabase CLI locally
- [ ] Connect Supabase to the app (server and browser clients, env vars)
- [ ] Create the Vercel project for the POS (separate from the portfolio site) and connect the Git repository
- [ ] Add the six `.md` files to `/docs`
- [ ] Set up GitHub repository, branch rules and PR previews
- [ ] Add `.env.example`

Acceptance
- A blank "Automate POS" page is live on a Vercel URL, connected to Supabase staging
- A pull request produces a working preview deployment

---

## Phase 1: Accounts, branches and staff

**Goal:** a restaurant owner can sign up and set up their business and team.

Tasks
- [ ] Migrations: `organizations`, `branches`, `profiles`, `memberships`, `audit_logs`
- [ ] RLS helper functions and policies for tenancy
- [ ] Sign up and login (email and password)
- [ ] Onboarding: create organization, first branch, tax profile
- [ ] Invite staff, assign role and branches
- [ ] Staff PIN setup and PIN switch screen
- [ ] Role-based navigation and route protection
- [ ] App shell: sidebar or bottom bar, branch switcher, language switcher (English/Urdu)

Acceptance
- Two test organizations cannot see each other's data (automated RLS test)
- Each role sees only the screens it should
- A cashier can sign in by PIN on a shared device

---

## Phase 2: Menu and catalog

**Goal:** the owner can build the full menu.

Tasks
- [ ] Migrations: categories, products, variants, modifier groups, modifiers, branch settings, kitchen stations
- [ ] Category and product management screens (create, edit, archive, reorder)
- [ ] Variants (for example Small, Large) and modifier groups (for example Extras)
- [ ] Image upload to Supabase Storage
- [ ] Branch price overrides and availability toggle
- [ ] Tax rate per product or category
- [ ] CSV import for the menu
- [ ] Seed script with a sample cafe menu

Acceptance
- A 100-item menu can be created or imported in under 30 minutes
- Items can be marked unavailable per branch and disappear from the POS
- Prices are stored as integer paisa and displayed correctly

---

## Phase 3: Billing core

**Goal:** take an order, accept payment, print a receipt, close the day. Takeaway only for now.

Tasks
- [ ] Migrations: orders, order_items, order_item_modifiers, payments, refunds, voids, shifts
- [ ] SQL functions: `create_order`, `take_payment`, `void_order`, `refund_payment` (transactional, idempotent)
- [ ] Money and tax library with unit tests (shared logic and SQL parity tests)
- [ ] POS screen: category tabs, item grid, cart, modifiers, notes, quantity
- [ ] Discounts and service charge with permission checks and reasons
- [ ] Payment screen: cash (with change), card, JazzCash, Easypaisa, bank, split payments
- [ ] Receipt layout (80mm and 58mm) with browser print
- [ ] Order history, reprint, void and refund with manager approval
- [ ] Shifts: open with float, close with count, cash difference
- [ ] Day-end summary report

Acceptance
- A simple takeaway order completes in under 30 seconds
- Totals match unit-test expectations for tax, discount and rounding cases
- Closing a shift shows expected vs counted cash
- Every void, refund and discount appears in the audit log

---

## Phase 4: Restaurant operations

**Goal:** full dine-in service with the kitchen in the loop.

Tasks
- [ ] Migrations: areas, tables, kots, kot_items
- [ ] Floor plan screen: areas, table status (free, occupied, billed)
- [ ] Dine-in orders attached to tables; add items to an open order
- [ ] Send to kitchen: KOT per station; reprint; cancel item with reason
- [ ] Kitchen display (KDS): live tickets, timers, mark preparing and ready
- [ ] Waiter role flow (take order, no payment)
- [ ] Table transfer, merge tables, split bill
- [ ] KOT printing (one printer per station)

Acceptance
- An order sent from the POS appears on the KDS within 2 seconds
- Multiple devices see the same table status in real time
- Split bill produces correct totals and separate receipts

---

## Phase 5: Stock and recipes

**Goal:** know what the restaurant has and what each dish consumes.

Tasks
- [ ] Migrations: stock_items, stock_levels, recipes, stock_movements, suppliers, purchases
- [ ] Stock item management with units and reorder levels
- [ ] Recipe editor per product and variant
- [ ] Automatic deduction on sale (and reversal on void or refund)
- [ ] Purchases (record supplier delivery), adjustments, wastage, stock count
- [ ] Low-stock alerts on the dashboard
- [ ] Stock valuation report

Acceptance
- Selling a dish reduces the correct ingredient quantities
- A voided order restores stock
- Stock levels equal the sum of movements (verified by a test)

---

## Phase 6: Customers

**Goal:** keep basic customer records. Delivery is deferred beyond v1.

Tasks
- [ ] Customers table, search by phone, attach to order
- [ ] Customer history and notes
- [ ] Optional customer phone on receipts and WhatsApp receipt sharing

Acceptance
- A repeat customer is found by phone number in under 5 seconds
- Customer order history shows correct totals

---

## Phase 7: Reports

**Goal:** the owner sees how the business is doing, from a phone.

Tasks
- [ ] Dashboard: today's sales, orders, average bill, top items
- [ ] Reports: sales by day, hour, item, category, payment method, staff, branch
- [ ] Shift and day-end reports
- [ ] Wastage and stock reports
- [ ] Date range and branch filters
- [ ] CSV export
- [ ] Mobile-friendly layout

Acceptance
- Report totals match the sum of orders and payments in test data
- Reports load in under 3 seconds for 10,000 orders

---

## Phase 8: Offline and hardening

**Goal:** reliable service in real restaurant conditions.

Tasks
- [ ] PWA install, service worker, app shell caching
- [ ] IndexedDB cache of menu, tables, staff, tax settings
- [ ] Offline outbox and sync worker with idempotent replay
- [ ] Connection and pending-sync indicators
- [ ] Device-prefixed order numbers
- [ ] Silent thermal printing option (print bridge) and cash drawer kick
- [ ] Complete Urdu translations and RTL layout checks
- [ ] Security review: RLS audit, dependency updates, secrets check
- [ ] Performance pass on low-end Android tablets
- [ ] Backups and restore drill
- [ ] Error monitoring

Acceptance
- With the network off for 2 hours, orders and payments continue; after reconnect every order appears exactly once
- RLS audit finds no table without policies
- Restore from backup tested successfully

---

## Phase 9: Pilot launch

**Goal:** prove it in real restaurants.

Tasks
- [ ] Onboarding checklist and import of the pilot's menu
- [ ] Staff training material (short Urdu guide, video)
- [ ] Install and hardware setup at 1–3 pilot restaurants
- [ ] WhatsApp support process and issue tracking
- [ ] Daily check-in during the first week
- [ ] Collect feedback and prioritize fixes
- [ ] Pricing and subscription setup

Acceptance
- A pilot runs full days without falling back to paper
- Top 10 pilot issues are fixed or planned

---

## After v1 (not scheduled)

- Mart and General Store module (barcode, batches and expiry, weighing scales, supplier ledgers)
- CRM: loyalty, WhatsApp campaigns
- ERP modules: accounts, payroll
- Tax integration for other provinces (SRB, KPRA, BRA)
- Delivery orders: addresses, fees, riders, status flow and cash collection
- Online ordering and a CMS-based website for restaurants
