# KAN-99 · Pawly Admin Panel and vet web panel — authoring brief

The final hi-fi design of the **Pawly Admin Panel** (web, desktop-first, for Pawly's operations,
finance, support and content teams) and the **vet and clinic web panel** (KAN-188). Both are desktop web
apps shown in a browser window in the prototype (Laptop 1440 × 900, Laptop 1280 × 800, Tablet 1024 × 768).

Read **`design/SPEC-app-ui.md` first**: the artboard format, the states contract, the shared state kit and
the checks apply unchanged. The phone-only parts (safe areas, 375-px widths, tab docks) don't apply;
this brief replaces them with the desktop contract below.

**Reference implementation — copy it:** `design/dc/AdminUsers.dc.html`. It has the shared admin shell
(role-based sidebar, top bar), a full data table (search, saved views, filters, sorting, pagination,
export, bulk selection), a detail drawer and the destructive-action confirmation. Reuse its markup and
helmet classes (`.nv`, `.nh`, `.tr`, `.th`, `.fb`, `.pg`) so every screen looks like one product.

The KAN-95 admin flows hold the agreed content and rules: `src/flows/data/seller-admin.ts`
(admin-verify-vet, admin-approve-seller, admin-refund-order). The phone apps' screens hold the facts on
the other side (vet app `design/dc/Vet*.dc.html`, seller app `design/dc/Seller*.dc.html`, pet-parent
screens): keep names, ids, amounts and dates identical.

## Ticket scope (KAN-99)

- Sign-in with 2FA, role-based navigation
- Dashboard with KPIs
- Users, vets, clinics and sellers: lists, filters, detail pages
- Vet verification queue and seller approval queue with document viewer
- Product catalogue and categories, orders, bookings and consultations
- Payments, payouts, commissions, subscriptions, plans and promo codes
- Website and app content editor, notifications and campaigns
- Support tickets, reports and moderation, audit log, system settings
- Vet and clinic web panel: overview, weekly hours, patients, live consults, profile

**Acceptance:** data tables support **search, filters, sorting, pagination and export**; **destructive
actions have confirmation patterns**.

## Artboard names (fixed; links use them)

| Group | Artboards |
| --- | --- |
| Access | `AdminSignIn`, `AdminDashboard`, `AdminAudit`, `AdminSettings` |
| People | `AdminUsers` (done), `AdminClinics`, `AdminVetQueue`, `AdminVetReview`, `AdminSellerQueue`, `AdminSellerReview` |
| Commerce | `AdminCatalogue`, `AdminOrders`, `AdminOrder`, `AdminBookings` |
| Money | `AdminPayments`, `AdminPayouts`, `AdminPlans` |
| Content and support | `AdminContent`, `AdminCampaigns`, `AdminSupport`, `AdminReports` |
| Vet web panel | `VetWebOverview`, `VetWebHours`, `VetWebPatients`, `VetWebConsult`, `VetWebProfile` |

## Desktop layout contract

- Root: `position:relative;width:100%;height:100%;overflow:hidden;display:flex;background:#F4F6F1`.
- **Sidebar** (copy from AdminUsers): 232 px, Pine Ink, its own scroll, the Pawly + "Admin" mark, the
  grouped nav (Overview · People · Commerce · Money · Engage · Operate) with counts, locks for items the
  signed-in role can only view, and the signed-in person at the bottom. Set `class="nv on"` and
  `aria-current="page"` on the screen's own item. Nav items link to the artboards above.
- **Main column**: `flex:1;min-width:0;display:flex;flex-direction:column`; a 60 px white **top bar**
  (breadcrumb, global search, "Live" chip, notifications) and a **scroll body**
  (`data-scroll`, `flex:1;min-height:0;overflow-y:auto;padding:24px 28px 36px`).
- **Widths:** everything must work from **1024 to 1440 px** wide with the 232-px sidebar. No media
  queries (the helmet can't hold @-rules): use flex-wrap, `minmax()`, and put wide tables in an
  `overflow-x:auto` box with a `min-width` on the table. Drawers are `position:absolute` on the right
  (≤ 440 px); modals are centred `alertdialog`s over a scrim.
- **Data tables:** build them as ARIA grids of divs — `role="table"` › `role="row"` ›
  `role="columnheader"` / `role="cell"`, with a `.tr` grid row class. **Never put `<sc-if>` or `<sc-for>`
  inside `<table>`, `<thead>`, `<tbody>` or `<tr>`: the HTML parser moves them out and the rows break.**
  Sorting sets `aria-sort` on the column header; every table has a search box, filters, a sort, a
  pagination footer ("Showing 1–10 of 18,204", rows per page, pages) and Export (a small popover that
  says the filters apply and the export is logged).
- **Destructive actions** (suspend, reject, remove, refund, cancel, delete, publish to everyone, approve a
  payout run): an `alertdialog` that names the target, lists the consequences, requires a reason (and an
  amount where money moves), keeps the red confirm button disabled until it's complete, and ends in a
  toast (with Undo when reversible) and an audit-log line. Money above a threshold needs a second approver.
- **States:** loading = skeleton rows/cards (`sk-w`) under the real header and filters; empty = an `.st`
  block inside the card with one next step; error = a `.pw-banner` with Retry (keep filters and cached
  data where it makes sense). One short note per state per screen in your group's
  `src/proto/states/admin-*.ts` file.
- Script tag `data-props` must be exactly
  `data-props='{"variant":{"editor":"enum","options":["default","empty","loading","error"],"default":"default"},"$preview":{"width":1440,"height":900}}'`.
- Desktop type scale: page title Bricolage 28–30 px, section titles 17–18 px, body 13.5 px, table 13.5 px,
  labels DM Mono 10.5–12 px. Click targets ≥ 32 px on desktop (≥ 36 px for primary buttons).

## Facts (keep consistent)

- **Today is Sat 28 Nov 2026, ~17:45 (Dhaka).**
- **Admin team and roles:** Sharmin Akter — Operations (signed in on most screens; can verify vets, approve
  sellers, manage users, view but not approve payouts); Rakib Ahmed — Finance (payments, payouts, refunds
  over ৳5,000, commissions); Tanzila Rahman — Support lead (tickets, moderation); Mehedi Hasan — Super
  admin (roles, settings). Roles: Super admin, Operations, Finance, Support, Content. 2FA: authenticator
  app (TOTP) with backup codes; sessions end after 12 h or 30 min idle.
- **Platform numbers:** 18,204 pet-parent accounts (1,126 joined in November), 3,488 on Pet Plus,
  142 verified vets (4 waiting for verification), 38 clinics, 61 live sellers (2 waiting for approval),
  7 open support tickets. Today: 214 orders, 96 consults, 41 clinic visits booked.
- **People:** Nusrat Jahan (USR-118204, Dhanmondi, Pet Plus trial ends Sun 13 Dec, pets Mishti, Lalu,
  Tia, household member Arif Hasan); Dr. Farhana Rahman (BVC-04217, verified Sun 4 Oct, Pawly Partner
  Clinic, Road 27, Dhanmondi; Clinic Basic plan); Dr. Imran Chowdhury (same clinic); Paws & Claws Pet
  Shop (owner Kamrul Hasan, approved Sun 4 Oct, SEL-00186, bKash merchant ••7741).
- **Waiting now:** vet applications — Dr. Nasrin Sultana (small animals, BVC-05891, submitted Fri 27 Nov
  16:20, oldest), Dr. Ashraful Alam (birds and exotics, BVC-06102), Dr. Joya Paul (dermatology,
  BVC-05977), Dr. Rezaul Karim (BVC number already used by another account — a duplicate check). Seller
  applications — Happy Tails Pet Pharmacy, Uttara (pharmacy: needs a DGDA drug licence; owner Selina
  Parvin) and PetNest BD (brand, Gulshan).
- **Orders:** PWL-20481 (Nusrat; Salmon & Pea 2 kg + Dental Gel; scratching post auto-refunded ৳1,950;
  Shipped), PWL-20517 (Tahmina Akter, ৳2,950 COD, New), PWL-20437 (Faisal Ahmed, Salmon & Pea 800 g,
  ৳1,150, Delivered, return requested — the refund example). Backend order states: New, Accepted,
  Packed, Shipped, Delivered, Cancelled, Returned.
- **Money:** chat consult ৳800, clinic visit ৳1,200, Pet Plus ৳499/mo or ৳4,990/yr, vet and clinic plans
  "Price to be set". Commission placeholders: vets 15%, sellers 10% (12% toys and accessories). Payouts:
  vets every Sunday (next Sun 29 Nov; Dr. Farhana ৳12,240 available), sellers every Tuesday (next Tue
  1 Dec; Paws & Claws ৳13,799 available). Providers: bKash, Nagad, SSLCommerz (cards), cash on delivery
  (Pawly Express remits). Refunds go through the provider and the ledger; COD refunds are manual with a
  second approver.
- Format: `৳12,240`, `Sat 28 Nov`, `17:45`, English only, no emoji.

## Vet web panel (KAN-188)

Dr. Farhana Rahman at her desk in the clinic (`vet.pawly.app`). Its own shell: a sidebar with the Pawly
mark + "Vet" (Moss), Overview, Weekly hours, Patients, Consults, Profile, and Clinic; the same top bar.
Same facts as the vet phone app (`design/SPEC-vet-app.md`): the 18:40 chat with Mishti (chicken allergy),
Nusrat's Sat 5 Dec 10:30 request, chamber Sat–Thu 10:00–13:00, chat 18:00–21:00, leave Thu 24 – Sat
26 Dec, cal.com/dr-farhana, chat ৳800, clinic ৳1,200. The desktop advantage: record, chat and
prescription side by side.

## Status and known gaps (Mon 7 Dec 2026)

Done: 21 Admin screens and 5 Vet web screens, each with default, empty, loading and error states, shown
in a browser frame at 1440 × 900, 1280 × 800 and 1024 × 768. Every data table searches, filters, sorts,
pages and exports; every destructive action uses the confirmation pattern above. Also on the Pawly Admin
Panel design canvas.

The shared ledger, so screens agree:

- **Today (Sat 28 Nov):** 214 orders, ৳448,620 GMV; refunds ৳4,650 from 3 (৳1,150 at 09h, PWL-20452
  ৳1,850 at 13:12, ৳1,650 at 16h); payments ৳494,780 from 346. Nusrat's ৳1,950 scratching-post refund on
  PWL-20481 went through on Fri 27 Nov 18:20 (bKash refund ID 8N4K9X5T2B).
- **November 1–28:** 5,826 orders, ৳12,246,800; 74 refunds (1.3%); 1,094 clinic visits and 2,604 chat consults.
- **Payout runs:** RUN-V-1129 (vets, Sun 29 Nov) ৳486,200 to 115 vets after ৳85,800 commission, waiting
  for Rakib's approval, then Mehedi as second approver; RUN-S-1201 (sellers, Tue 1 Dec) ৳318,460 to 52
  sellers, a draft until Mon 23:59, opens for approval Tue 06:00.
- **Pet Plus:** 3,488 members (2,604 paying, 884 in trial), MRR ৳1,240,181.

Open for design QA (KAN-101):

- **Placeholders:** commissions (vets 15%, sellers 10% / 12%), the ৳200,000 second-approver limit,
  the ৳5,000 refund approval limit, promo caps (50% or ৳1,000), referral rewards, the ৳0.50 SMS part
  rate and ৳2,500 campaign approval limit, lockout 30 minutes after 5 wrong codes, the proposed 50%
  no-show share, and every vet and clinic plan price.
- **Sample rows:** tables show a sample page while range labels use the real totals; sidebar badges
  don't change after a decision.
- **Vet web:** the Clinic item shows "Soon" (no web artboard yet) and sign-out has no destination. At
  1024 px the Hours editor, the Patients record and the Profile preview sit below the main column.
- **Only the worked examples open full pages:** Dr. Nasrin Sultana and Happy Tails have review pages;
  other queue rows open drawers. Only PWL-20437 opens the order page; only the winter banner opens the
  content editor.
- **Vet app time:** VetRequest says Nusrat booked at 17:53, after the admin "now" of 17:45; the admin
  side shows her booking as Requested with no time.
- **Shop sales vs seller payouts:** shop sales are about ৳2.98M a week, but the seller run pays out on
  ৳354,640 of sales. Either part of the shop is Pawly's own stock, or seller runs should be larger. Reports
  shows sales by category, not by seller, until this is decided.
- **Seller app:** SellerNotifications lists the PWL-20481 refund under Today; the admin side has it on
  Fri 27 Nov 18:20.
- **Who signs in:** Sharmin (Operations) on most screens, Rakib (Finance) on Payouts, Tanzila (Support)
  on Support, Mehedi (Super admin) on Settings; there is no named Content person yet.
