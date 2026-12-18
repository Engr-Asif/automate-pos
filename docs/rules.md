# Rules: Automate POS

These rules apply to everyone and every AI assistant working on this project. If a rule has to be broken, record why in `memory.md`.

## 1. Working method

1. Read `memory.md` and `phases.md` before starting any task.
2. Work on **one phase at a time**. Do not start a later phase's features early.
3. Each task is small enough to finish and verify in one session.
4. At the end of every task or session, update `memory.md` (what was done, decisions, what's next).
5. If a requirement is unclear, ask or write it under "Open questions" in `memory.md`. Do not guess on money, tax or stock logic.
6. Do not add a new dependency without a reason noted in `memory.md`.

## 2. Code rules

- **TypeScript strict mode.** No `any` unless commented with a reason.
- **Validate all input** with Zod at every server action, route handler and database function boundary.
- **Server by default.** Use client components only when interaction needs it.
- **No business logic in UI components.** Put it in `/lib/domain`, or in SQL functions for money and stock.
- File names: `kebab-case.ts`; components: `PascalCase.tsx`; database tables and columns: `snake_case`.
- Keep functions short and named for what they do (`calculateOrderTotals`, not `handle`).
- Delete dead code. Do not leave commented-out blocks.
- User-facing text goes through the translation layer (English and Urdu) from the start. No hardcoded strings in components.

## 3. Money, tax and stock rules (critical)

- **Money is stored and calculated as integer paisa.** Never use floating-point for money. Convert to rupees only when displaying.
- Totals, tax and discounts are **calculated on the server** (database function), never trusted from the client.
- Rounding rule is defined once in `/lib/domain/money` and in the matching SQL function. They must produce the same result, and tests cover this.
- Stock changes only through `stock_movements`. Never update `stock_levels` directly from the app.
- Orders, payments and stock movements are **never hard-deleted**. Use void or refund records with a reason.
- Every void, refund, discount and price override writes an `audit_logs` row.

## 4. Database rules

- Every schema change is a numbered migration file in `/supabase/migrations`. Never change production by hand.
- **Every table has RLS enabled** and policies for each role before it is used by the app.
- Every business table has `organization_id`. Branch-scoped tables also have `branch_id`.
- Every table has `id uuid`, `created_at`, `updated_at`.
- Add indexes for foreign keys and for common filters (`branch_id`, `created_at`, `status`).
- Functions that write money or stock must be transactional and idempotent (safe to call twice with the same client id).
- Seed data lives in `seed.sql` and must never contain real customer data.

## 5. Security rules

- The Supabase service-role key is used **only** in server code, never in client bundles or logs.
- Secrets live only in Vercel and local `.env.local`. Never commit them. `.env.example` lists names without values.
- Never trust the role or organization sent from the client. Read them from the authenticated session.
- Do not log personal data (phone numbers, addresses) or card/payment references in plain text.
- Keep Next.js, React and all dependencies patched. Upgrade immediately when a security advisory affects the version in use.

## 6. Offline rules

- The POS billing screen must never block on a network request. Write locally first, then sync.
- Every offline write carries a client-generated UUID and a client timestamp.
- Server functions that accept synced data must be idempotent.
- The UI always shows connection state and the number of pending sync items.
- Any new feature that the cashier needs during service must state its offline behavior in its task description.

## 7. UI and UX rules

- Follow `design.md`. Touch targets are at least 48×48 px on POS screens.
- A cashier must be able to complete a simple order without using the keyboard.
- Destructive actions (void, delete, close shift) need a confirmation step and the right role.
- Every screen has loading, empty and error states.
- Support light and dark mode and respect reduced-motion settings.

## 8. Git and deployment rules

- Branch from `main`: `feat/<phase>-<short-name>`, `fix/<short-name>`.
- Commit messages: `type(scope): summary` (for example `feat(orders): add split payment`).
- Every pull request gets a Vercel preview, and the preview must build before merging.
- Production deploys only from `main`.
- Database migrations are applied to staging first, then production.
- Never force-push to `main`.

## 9. Testing rules

- Unit tests are required for all money, tax, discount and stock-deduction logic.
- End-to-end tests cover: sign in, create order, pay, print receipt, open and close shift.
- Offline test: create and pay an order with the network off, reconnect, confirm exactly one order exists.
- A phase is not done until its acceptance criteria in `phases.md` pass.

## 10. Definition of done (per task)

- Feature works for the intended roles and is blocked for others (tested)
- RLS policies and validation in place
- Loading, empty and error states handled
- English and Urdu strings added
- Tests added and passing, build passing on Vercel preview
- `memory.md` updated

## 11. Rules for AI assistants

- Do not invent requirements. Use the project documents as the source of truth.
- Show the plan for a phase before writing large amounts of code.
- Prefer small, reviewable changes over big rewrites.
- State clearly what was verified (build, tests, deployment) and what was not.
- Do not change rules or architecture silently. Propose the change and record the decision in `memory.md`.
