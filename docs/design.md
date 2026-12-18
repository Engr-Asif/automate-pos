# Design: Automate POS

## 1. Principles

1. **Speed over decoration.** Cashiers are serving a queue. Every screen is judged by how many taps it saves.
2. **Big, clear, forgiving.** Large touch targets, obvious primary action, easy undo.
3. **Calm under pressure.** Low visual noise. Color is used for meaning (status, warnings), not decoration.
4. **One screen, one job.** The POS screen takes orders, the KDS shows tickets, the admin manages setup.
5. **Works for Urdu and English.** Layouts must flip cleanly to right-to-left.

## 2. Brand and tokens

Matches the Automate brand already used on the portfolio website.

**Colors**

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F4F6FA` | `#0A1226` | Page background |
| `--card` | `#FFFFFF` | `#0F1A36` | Panels, cards |
| `--ink` | `#0B1B33` | `#EAF0FF` | Main text |
| `--muted` | `#55627A` | `#97A3BD` | Secondary text |
| `--line` | `#D9DFEA` | `#1E2A4A` | Borders |
| `--accent` | `#2447F5` | `#6C8BFF` | Primary actions, selected state |
| `--ok` | `#12A47B` | `#3DD6A8` | Paid, ready, free |
| `--warn` | `#D98A00` | `#F2B13C` | Waiting, low stock |
| `--danger` | `#D6334A` | `#FF6B7F` | Void, errors, overdue ticket |

Rules: text contrast at least 4.5:1; never rely on color alone (pair status colors with an icon or label).

**Typography**
- Headings: Bricolage Grotesque. Body and UI: Instrument Sans.
- Urdu: Noto Nastaliq Urdu for body text (or Noto Naskh Arabic if Nastaliq line height hurts dense UI). Test both on real devices.
- Scale: 14 / 16 / 20 / 24 / 32 px. Prices and totals use tabular numbers.
- POS minimum body size: 16 px.

**Spacing and shape**
- 4 px base grid (4, 8, 12, 16, 24, 32)
- Radius: 12 px for cards and buttons, 8 px for inputs, full round for chips
- Minimal shadows; use borders to separate panels

## 3. Touch and interaction

- Minimum target size 48×48 px on POS and KDS; primary buttons 56 px high.
- At least 8 px between tappable items.
- Pressed state visible within 100 ms.
- Confirmation for destructive actions; undo toast for reversible ones.
- Haptic or sound feedback optional (setting) on add-to-cart and new kitchen ticket.
- Keyboard is optional. Numeric keypad appears for quantities and cash amounts.

## 4. Key screens

### 4.1 POS screen (landscape tablet or PC)

```
┌──────────────────────────────────────────────────────────────┐
│ Branch ▾   Order #A-0042  [Dine-in][Takeaway][Delivery]  ●Online│
├───────────────────────────────────────┬──────────────────────┤
│ [Search]                              │ Table 5      Customer + │
│ [All][Burgers][Pizza][Drinks][Desserts]│ ──────────────────── │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐          │ 2× Zinger Burger  900 │
│ │Item│ │Item│ │Item│ │Item│          │    + Extra cheese     │
│ │Rs. │ │Rs. │ │Rs. │ │Rs. │          │ 1× Cold Coffee    350 │
│ └────┘ └────┘ └────┘ └────┘          │ ──────────────────── │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐          │ Subtotal        1,250 │
│ │    │ │    │ │    │ │    │          │ Tax                 0 │
│ └────┘ └────┘ └────┘ └────┘          │ Total           1,250 │
│                                       │ [Send to kitchen]     │
│                                       │ [   Pay  Rs. 1,250  ] │
└───────────────────────────────────────┴──────────────────────┘
```

- Left: item grid (about 65% width). Right: cart (about 35%), always visible.
- Items show name, price and an out-of-stock state. Tapping adds one; tapping an item with required modifiers opens a bottom sheet.
- Alignment flips in RTL (cart on the left).
- On phones: grid full-screen, cart as a bottom sheet with a sticky total bar.

### 4.2 Payment screen
- Large total at the top
- Quick cash buttons (exact, 500, 1,000, 5,000) and a numeric keypad
- Method chips: Cash, Card, JazzCash, Easypaisa, Bank
- Split payment: add another method for the remaining amount
- Change due is shown large and in the success color
- After payment: Print, WhatsApp, New order

### 4.3 Floor plan (tables)
- Tables as tiles grouped by area tabs
- Status by color and label: Free (green), Occupied (blue), Bill printed (amber)
- Shows elapsed time and running total on occupied tables
- Tap a table to open its order; long-press for move or merge

### 4.4 Kitchen display (KDS)

```
┌────────────┬────────────┬────────────┬────────────┐
│ Table 5  04:12│ Takeaway 17 08:40│ Table 2  01:05│ ...      │
│ 2× Zinger     │ 1× Pizza Large   │ 1× Fries      │          │
│   no onions   │   extra cheese   │               │          │
│ [  Ready  ]   │ [  Ready  ]      │ [ Start ]     │          │
└────────────┴────────────┴────────────┴────────────┘
```

- Tickets in order of arrival; a timer on each
- Timer color: normal, then amber after the target time, red when late
- Large type readable from 2 meters; high-contrast dark mode by default
- One tap to progress status (New → Preparing → Ready)
- New ticket makes a sound (configurable)

### 4.5 Admin and reports (laptop and phone)
- Sidebar navigation on desktop, bottom tabs on phone
- Dashboard: today's sales, orders, average bill, top items, low-stock list
- Data tables with search, filters, and CSV export
- Forms: single column, clear labels, inline validation

### 4.6 Receipt (80mm)
- Header: logo (black and white), business name, branch address, phone, tax registration number
- Order number, date and time, table or order type, cashier
- Items with quantity, price, modifiers; subtotal, discount, tax, service charge, total
- Payment method(s), change
- Footer message and QR (WhatsApp or feedback link)
- Monospace-friendly layout; fits 58mm by wrapping item names
- Urdu lines supported (render text as image if the printer cannot handle Urdu glyphs)

### 4.7 KOT slip
- Big order type and table, time, order number
- Items large with modifiers indented; notes in bold
- Station name at the top

## 5. Components (build once, reuse)

Button (primary, secondary, danger, large), Input, NumericKeypad, Chip, Tabs, Item tile, Cart line, Bottom sheet, Dialog, PIN pad, Toast, Status badge, Data table, Empty state, Skeleton, Connection indicator, Role gate.

## 6. States every screen must handle

- **Loading:** skeletons, not blank screens
- **Empty:** explain what to do next, with a primary action
- **Error:** say what failed and how to retry; keep the user's input
- **Offline:** banner at the top with pending-sync count; actions still work
- **No permission:** explain the role needed, offer manager PIN where applicable

## 7. Language and direction

- English and Urdu from day one; language switch in the header and per user
- Use logical CSS properties (`margin-inline-start`, `padding-inline-end`) so RTL works automatically
- Numbers: Western digits by default (setting for Eastern Arabic digits)
- Currency format: `Rs. 1,250` (no decimals unless paisa are non-zero)
- Date format: `18 Dec 2026`, 12-hour time, Asia/Karachi

## 8. Accessibility

- Visible keyboard focus rings
- Screen-reader labels on icon-only buttons
- Respect `prefers-reduced-motion` and `prefers-color-scheme`
- Never use color alone for status
- Minimum text contrast 4.5:1 (7:1 on KDS)

## 9. Motion

Minimal. Use short transitions (under 150 ms) only to confirm an action, such as an item flying to the cart or a ticket changing status. No decorative animation on POS or KDS screens.

## 10. Content style

- Plain, short, active text: "Send to kitchen", "Take payment", "Close shift"
- The same action keeps the same name everywhere
- Errors say what happened and what to do: "Printer not found. Check it is on and connected, then try again."

## 11. Marketing site

The public website (the Automate portfolio) is a separate project that shares the brand colors and fonts. Keep it separate from the POS application.
