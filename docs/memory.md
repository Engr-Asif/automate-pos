# Memory: Automate POS

This is the living log of the project. Read it first at the start of every session and update it at the end. Keep entries short and dated.

## 1. Project snapshot

- **Product:** Automate POS, a cloud POS for restaurants and cafes in Pakistan (working name)
- **Business:** Automate, which automates businesses through software services
- **First module:** Restaurant module on top of a shared core engine
- **Later:** Mart and General Store module, then CRM and ERP modules
- **Stack:** Next.js (TypeScript), Supabase (Postgres, Auth, Realtime, Storage), Vercel
- **Source of truth documents:** `ProjectRequirementsDocument.md`, `architecture.md`, `rules.md`, `phases.md`, `design.md`

## 2. Current status

- **Current phase:** **Phase 0: Foundation**, mostly done. Remaining: push code to GitHub and link it to Vercel, create the production Supabase project, start Track T.
- **Last updated:** 2026-12-18
- **Blocked on:** nothing

## 3. Completed so far

- [x] Portfolio website for Automate deployed on Vercel (separate project, `automate-portfolio`)
  - Rebuilt to describe POS, ERP, CRM and CMS services for restaurants, marts and stores
  - Contains dummy testimonials and a client list that must be verified before going public
  - First deployment was blocked for using Next.js 15.1.6 (CVE-2025-66478); fixed by upgrading to Next.js 15.5.9 and React 19.1.2
- [x] Product direction decided: focus on one segment first (restaurants), build on a shared core engine
- [x] Six planning documents written

## 4. Key decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-18 | Start with restaurants and cafes | Existing contacts and clients are in this segment; mart module comes later |
| 2026-12-18 | Core engine plus industry modules | Avoids a shallow "generic for everyone" product |
| 2026-12-18 | Money stored as integer paisa | Avoids floating-point errors |
| 2026-12-18 | Money logic in Postgres functions | One transaction for orders, payments and stock; idempotent for offline sync |
| 2026-12-18 | One database for all tenants with RLS | Simpler and cheaper than a database per customer |
| 2026-12-18 | PWA and web app before native apps | One codebase, instant updates |
| 2026-12-18 | Offline-first billing is required | Load-shedding and unreliable internet in Pakistan |
| 2026-12-18 | Use browser print for receipts in v1 | Works with any system printer; silent ESC/POS printing comes in phase 8 |
| 2026-12-18 | Separate Vercel project for the POS | Keeps the marketing site and the product independent |
| 2026-12-18 | Pilots are in Islamabad and Rawalpindi | Owner's contacts are there |
| 2026-12-18 | Tax authority is a per-branch setting: FBR for Islamabad (ICT), PRA e-IMS for Rawalpindi (Punjab) | Different authorities, both require electronic invoice reporting for restaurants |
| 2026-12-18 | Tax integration runs as a parallel track (Track T in `phases.md`) from Phase 0 | Depends on the authorities, so has long lead times |
| 2026-12-18 | Support any common 80mm or 58mm thermal printer through browser print | Pilots have no specific model |
| 2026-12-18 | Delivery is out of v1 | Owner decision; removed from scope, schema and phases |

## 5. Open questions

1. How does a POS vendor get approved or registered with FBR and PRA, and what are the test environments and API terms? (Track T)
2. Do FBR and PRA allow queued submission when the internet is down, and what must the receipt show meanwhile?
3. Which pilot restaurants are in Islamabad and which in Rawalpindi?
4. Pricing model: monthly subscription, one-time setup fee, or both?
5. Is Urdu required on receipts at pilot sites?
6. Real contact details and real client approvals for the marketing website (currently a placeholder email and WhatsApp number, plus unverified client names).
7. Final product name (Automate POS is a working name).

## 6. Environment and accounts

Fill in as they are created. Do not store secrets here.

| Item | Value |
|---|---|
| Vercel team | `team_XStOkimYIzwcJpdpNTf9CsC3` |
| Portfolio Vercel project | `automate-portfolio` (`prj_sO8ccaysnaHkS08oHCPpzW9YhlrJ`) |
| POS Vercel project | `automate-pos` (`prj_xnetZm3XPmTF36RvcbPdmXPowBOn`), alias `automate-pos-asifs-projects-1ad28a31.vercel.app`, deployed by inline upload (not yet linked to Git) |
| Git repository | GitHub account `Engr-Asif`; repo not created yet. Code is in `automate-pos-phase0.zip` |
| Supabase staging project | `automate-pos-staging`, ref `dpjyennwqzefnhatllqn`, region ap-south-1 (Mumbai), free tier. Env vars `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set in Vercel |
| Supabase production project | not created yet. The account already has `ease-booking` (unrelated) plus staging, so a third project may need a paid plan. Do not touch `ease-booking`. |
| Business email (placeholder) | automate.business@gmail.com |
| WhatsApp (placeholder) | 0315 2400220 |

## 7. Next steps

1. Create the Git repository and the Supabase staging and production projects
2. Start **Phase 0: Foundation** (see `phases.md`)
3. Start **Track T** in parallel: contact FBR and PRA about vendor registration, API access and test environments
4. Pick 2–3 pilot restaurants (at least one in each city) and arrange short interviews

## 8. Session log

### 2026-12-18
- Built and redeployed the Automate portfolio website
- Discussed product strategy (single focus vs generic), explained POS, ERP, CRM and CMS
- Created the six planning documents for the restaurant POS
- Phase 0 started: created Supabase staging project, created Vercel project `automate-pos`, added env vars, deployed a status page that checks the database connection. Code packaged as `automate-pos-phase0.zip`
- Next session: finish Phase 0, then start Phase 1
- Owner answered the open questions: pilots in Islamabad and Rawalpindi, any common thermal printer, no delivery in v1
- Researched tax rules: Islamabad restaurants fall under FBR's POS requirements (FBR has been sealing non-compliant restaurants in 2026); Rawalpindi restaurants fall under PRA's mandatory e-IMS. Updated requirements, architecture, phases and this file

## 9. Lessons learned

- Vercel blocks deployments that use Next.js versions with known security advisories. Check the latest patched version before creating a project.
- Keep this file current. It is the only continuity between sessions.

## 10. How to update this file

At the end of every session:
1. Update "Current status" and tick completed items
2. Add new decisions to the table, with the reason
3. Move answered questions out of "Open questions" and record the answer as a decision
4. Add a dated entry to the session log with what changed and what comes next
