# Project Requirements Document: Automate POS (Restaurant Edition)

Working name: **Automate POS**. Owner: Automate (Pakistan). Status: planning.

## 1. Vision

A cloud POS that restaurants and cafes in Pakistan can run daily: fast billing, kitchen coordination, stock tracking and owner reports. It must keep working when the internet drops.

The product is built as a **core engine** (products, sales, stock, customers, staff, branches, reports) plus **industry modules**. This document covers the core engine and the **Restaurant module**. The Mart/General Store module is a later project.

## 2. Target customers

- Single-outlet cafes and restaurants (first pilots)
- Small multi-branch restaurant groups
- Typical setup: one counter PC or tablet, one thermal printer, 1–3 staff, owner watching from a phone

## 3. Users and roles

| Role | What they do | Key permissions |
|---|---|---|
| Owner | Runs the business | Everything, all branches |
| Manager | Runs a branch | Catalog, staff, stock, reports for assigned branches, void/discount approval |
| Cashier | Takes orders and payments | Create orders, take payment, print receipts, open/close own shift |
| Waiter | Takes table orders | Create and edit orders for tables, no payments |
| Kitchen | Prepares orders | See and update kitchen tickets only |
| Platform admin (Automate staff) | Support and onboarding | Internal tool, separate from customer roles |

## 3a. Terms

- **Organization:** a customer business. It can have many branches.
- **Branch:** one physical outlet.
- **KOT:** Kitchen Order Ticket, the order sent to the kitchen.
- **KDS:** Kitchen Display Screen, an on-screen version of the KOT.
- **Modifier:** an option on an item (size, extra cheese, no onions).
- **Paisa:** minor unit of PKR. All money is stored as whole paisa.

## 4. Scope

### 4.1 Core engine (in scope)

**Products and prices**
- Categories, products, variants (size), modifiers and modifier groups
- Branch-level price overrides and availability toggle (86 an item)
- Tax rate per product or per category

**Sales and billing**
- Cart, quantity changes, item notes
- Discounts (percent or fixed) with permission and reason
- Service charge (optional)
- Payment methods: cash, card (manual entry), JazzCash, Easypaisa, bank transfer (manual entry in v1)
- Split payments
- Receipt printing (80mm thermal) and WhatsApp/PDF receipt
- Refunds and voids with manager approval and audit trail
- Shifts: opening float, closing count, cash difference
- Day-end closing report

**Stock**
- Stock items (ingredients and ready-made goods) with units
- Manual adjustments, wastage, stock counts
- Low-stock alerts

**Customers**
- Basic customer records (name, phone), order history
- Attach customer to an order

**Staff accounts**
- Invite staff, assign role and branches
- PIN login for fast cashier switching on a shared device

**Branches**
- Multiple branches per organization, branch-specific menu availability, stock and reports

**Reports**
- Sales by day, item, category, payment method, staff
- Shift and day-end reports
- Stock levels and wastage
- Export to CSV

### 4.2 Restaurant module (in scope)

- **Floor and tables:** areas (hall, terrace), tables, table status (free, occupied, billed)
- **Order types:** dine-in and takeaway (delivery is deferred beyond v1)
- **KOT:** send items to kitchen stations (kitchen, bar, etc.), reprint, mark served, cancel with reason
- **KDS:** live screen showing open tickets with timers
- **Course and hold:** fire items later (optional, phase 4+)
- **Table actions:** move table, merge tables, split bill
- **Recipes:** each menu item maps to stock ingredients with quantities; selling an item deducts stock
- **Purchases:** record supplier purchases to add stock (simple version)

### 4.3 Out of scope for v1

- Delivery orders (addresses, riders, delivery fees), deferred by decision on 2026-12-18
- Mart/General Store module (barcode scanning, batches and expiry, weighing scales, supplier ledgers)
- Full ERP (accounts, payroll, HR)
- Loyalty program and marketing campaigns (CRM phase)
- Online ordering website and third-party delivery app integrations
- Native mobile apps (web app and PWA only)
- Direct integration with payment gateways (manual confirmation in v1)

## 5. Functional requirements (summary)

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Owner can sign up, create an organization and its first branch | Must |
| FR-2 | Owner can invite staff with roles and branch access | Must |
| FR-3 | Staff can sign in with email/password; cashiers can switch user with a PIN | Must |
| FR-4 | Manager can manage categories, products, variants and modifiers | Must |
| FR-5 | Cashier can create a dine-in or takeaway order in under 10 taps for a simple order | Must |
| FR-6 | Orders send KOTs to kitchen stations and show on KDS | Must |
| FR-7 | Cashier can take full or split payment and print a receipt | Must |
| FR-8 | Void, refund and discount actions require permission and are logged | Must |
| FR-9 | Cashier can open and close a shift with cash reconciliation | Must |
| FR-10 | Selling an item deducts ingredients based on its recipe | Must |
| FR-11 | Manager can record stock purchases, adjustments and wastage | Must |
| FR-12 | Owner can see daily sales, item sales and payment breakdown per branch | Must |
| FR-13 | System keeps taking orders and payments offline and syncs on reconnect | Must |
| FR-14 | Receipts and screens support English and Urdu | Should |
| FR-15 | Customers can be saved and attached to orders | Should |
| FR-16 | Reports export to CSV | Should |
| FR-17 | Tax (sales tax) is calculated and shown on receipts per configured rules | Must |
| FR-18 | WhatsApp receipt sharing | Could |

## 6. Non-functional requirements

- **Speed:** adding an item to the cart responds in under 100 ms on a mid-range tablet. Payment completes in under 1 s locally.
- **Offline:** the POS screen, menu, order creation, payment and receipt printing work without internet for at least 24 hours. Data syncs automatically on reconnect with no duplicates.
- **Reliability:** no lost orders. Every order has a client-generated unique ID so retries are safe.
- **Security:** row-level security on every table, role-based access, audit log of sensitive actions, secrets never exposed to the browser.
- **Multi-tenancy:** one organization can never see another organization's data.
- **Devices:** Chrome on Windows PC, Android tablets and phones; usable at 1024×768 and up for the POS, responsive for owner reports on phones.
- **Printing:** 80mm and 58mm thermal printers.
- **Localization:** English and Urdu (right-to-left), PKR currency, local date and time (Asia/Karachi).
- **Backups:** daily database backups with a tested restore procedure.

## 7. Pakistan-specific requirements

Confirm each one with an accountant or the relevant authority before launch, since rules change.

- **Tax (decided 2026-12-18: pilots are in Islamabad and Rawalpindi).** Two different authorities apply, so tax setup is **per branch**:
  - **Islamabad (ICT):** FBR. Restaurants must issue invoices through FBR's POS integration, and FBR has been sealing non-compliant restaurants in 2026.
  - **Rawalpindi (Punjab):** Punjab Revenue Authority (PRA). Restaurants, cafes and hotels must issue invoices through PRA's Electronic Invoice Monitoring System (e-IMS), and receipts must carry the PRA invoice number and QR code.
  - The POS must submit each paid order to the branch's authority, store the returned fiscal invoice number and QR code, and print them on the receipt. The exact registration, certification and API requirements must be confirmed directly with FBR and PRA before development starts (see `phases.md`, Track T).
- **Payments:** cash, card, JazzCash, Easypaisa, bank transfer and Raast, recorded as payment methods in v1.
- **Load-shedding:** offline-first behavior is required, not optional.
- **Hardware:** work with commonly available local thermal printers, cash drawers and Android tablets.
- **Support channel:** WhatsApp is the main support channel, so errors and support info should be easy to share.

## 8. Success metrics

- A pilot restaurant runs a full day without falling back to paper
- Average time to take a simple order under 30 seconds
- Zero lost or duplicated orders during an offline test
- Day-end cash difference visible and explained in the system
- 3 pilot customers live within 3 months of starting development

## 9. Assumptions and open questions

1. ~~Pilot city~~ Answered: Islamabad and Rawalpindi (FBR and PRA).
2. ~~Printer models~~ Answered: no fixed model. Support common 80mm and 58mm thermal printers.
3. ~~Delivery in v1~~ Answered: skip delivery in v1.
4. Will pilots pay a monthly subscription, a one-time fee, or both?
5. Is Urdu required on receipts for pilot customers?

## 10. Constraints

- Tech stack: Next.js, Supabase, deployed on Vercel
- Small team: scope is sized for phased delivery (see `phases.md`)
