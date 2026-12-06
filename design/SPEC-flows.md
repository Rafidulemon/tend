# KAN-95 · User flows, wireframes and prototypes — authoring brief

Every core journey for the four Pawly products, mapped **before** high-fidelity design so the team
(Azmir: backend + admin, Imtious: mobile apps, Rafidul: design + website) can agree on them.
Published at `/flows` on https://tend-chi-nine.vercel.app (the single home for final designs; the
design tool is the designer's choice, so the flows are built as code, not in Figma).

## How it works

- Data contract: `src/flows/types.ts` (read it fully — every block type and rule is documented there).
- One data file per group under `src/flows/data/`, each exporting a `Flow[]`.
- From each `Flow` the site draws: the **flow diagram** (all nodes + edges, auto-laid-out), the
  **lo-fi wireframes** (every `screen` node, drawn from its `blocks`, greyscale), and a **clickable
  prototype** (hotspots = any `to` / `backTo` / `actionTo` / `rowTo` / `items[].to`). Decision nodes
  become a choice in the prototype; system / external nodes play as a short automatic step.
- `src/flows/validate.ts` checks every flow; problems are listed at the top of http://localhost:3000/flows
  (inside `<pre data-flow-errors>`) and break `next build`.

## Quality bar

- **Lo-fi, but real content.** Real labels, real field names, real states — no lorem ipsum. Structure and
  hierarchy matter; colour and polish don't (the renderer is greyscale on purpose).
- **4–9 screens per flow**, plus the decisions, system steps and ends needed to show what really happens.
  Cover the happy path fully and the important unhappy paths (wrong OTP, payment failed, document rejected,
  slot taken, out of stock, refund declined…). Error branches can end at an `end` node with `outcome: 'stop'`
  or loop back to the screen that fixes it.
- **Notes** on each screen (2–4 short bullets): states (empty / loading / error), validation rules,
  permissions, what the backend must provide, accessibility (≥ 44 px targets, labels). These are what
  developers read.
- **Every flow logs 2–5 open questions** on the matching build ticket (see the ticket map), each with the
  owner, why it matters and what the wireframes assume. Ask real questions the tickets leave open — don't
  invent trivia.
- **Tone:** gentle, practical, never alarming. English only (decided Dec 2026; no Bangla UI). Money in BDT,
  written `৳2,450` (no space, comma thousands). Dates like `Sat 5 Dec` (check the weekday against the 2026 calendar), times 24-hour `18:30`.
- Prototype must be playable start → success end by tapping only, and should reach the main failure path too.
- Phone flows: the pet-parent app, the Vet app and the Seller app are **separate phone apps** (390 × 844).
  For the Vet app this is decided (KAN-97, Rafidul, Sun 6 Dec 2026): Pawly Vet is its own iOS and Android app, not a vet mode inside the Pawly app.
  Admin flows are **desktop** web (Admin Panel, desktop-first) and use `nav` on every screen.

## Personas and facts (keep consistent everywhere)

- **Pet parent:** Nusrat Jahan, Dhanmondi, Dhaka · nusrat.jahan@example.com · +880 1711-234482 · username `nusrat.j`.
  Household member Arif Hasan. Pets: **Mishti** (British Shorthair cat, female, 3 yrs 8 mo, 4.6 kg, allergy: chicken
  protein, microchip 985 112 004 337 219), **Lalu** (Beagle, 5 yrs, 11.2 kg), **Tia** (budgerigar, 2 yrs).
  Mishti's routine: 07:30 breakfast, 10:00 fresh water, 12:00 play, 18:30 dinner (40 g dry), 21:00 dental gel, 22:30 litter.
  Rabies booster due 07 Dec.
- **Vet:** Dr. Farhana Rahman — feline medicine, 11 yrs, DVM (Bangladesh Agricultural University), BVC registration
  no. BVC-04217, ★ 4.9 (312 reviews), chamber at Pawly Partner Clinic, Road 27, Dhanmondi. Other vets: Dr. Tanvir Hossain
  (nutrition), Dr. Sadia Karim (behaviour), Dr. Imran Chowdhury (surgery & dental).
- **Seller:** Paws & Claws Pet Shop, Dhanmondi (owner Kamrul Hasan) · trade licence TRAD/DNCC/045812/2026 · payout to bKash
  merchant or bank. Products e.g. "Whiskas Adult Ocean Fish 1.2 kg — ৳1,250", "Enzymatic Dental Gel 70 g — ৳890".
- **Admin:** Sharmin Akter (operations), Rakib Ahmed (finance) on the Pawly Admin Panel.
- **Money:** consult fee ৳800 (chat), clinic visit ৳1,200. Pet Plus ৳499/mo or ৳4,990/yr (15-day free trial, all features; Free is the other plan).
  Payment methods: bKash, Nagad (tokenised), card via SSLCommerz, cash on delivery for shop orders. Courier: Pawly Express.
  Commission and payout schedule are not decided yet (ask!).

## Product facts from the build tickets

- **Sign-up (KAN-139, KAN-116):** the MVP doc asks for email + OTP, phone (+880), username, password, captcha, country and
  state (required for vet services) and Google sign-in; KAN-96 says "phone OTP". Onboarding: who you care for, pet basics,
  health so far, daily rhythm → pet passport. 15-day free trial, every feature unlocked.
- **Daily care (KAN-118, KAN-119, KAN-140, KAN-141):** routines with times; one-tap logging; household members log too;
  missed entries are marked 😿 (the only emoji); record alerts ("Fresh water not logged yet"); reminders via push/SMS/email.
- **Health records (KAN-120, KAN-142):** vaccines (scan the card), injuries, diseases, allergies, weight, documents; the pet
  passport can be shared with a vet.
- **Vets (KAN-122–125, KAN-145, KAN-146):** only BVC-verified vets are visible. Booking types: **chat consult**, **clinic visit**,
  and meetings through the vet's Cal.com / Calendly link. Slots come from vet availability blocks (weekly repeat, leave days);
  double-booking is impossible; cancellation / reschedule rules; reminders before. **The consult is a real-time chat**
  (Socket.IO: text, photos, files, typing, read receipts) that unlocks at the booked time, with a waiting room, then a
  consult summary, **digital prescription (PDF)**, follow-up suggestion and booking, review and rating; everything goes to
  the pet's health timeline. (The hi-fi demo shows a *video* consult — flag the mismatch as an open question.)
- **Payments (KAN-129, KAN-223):** bKash / Nagad tokenised checkout, cards via SSLCommerz, webhooks with signature checks,
  full and partial refunds, double-entry ledger, vet and seller payout schedule and reports. No payment state changes without a
  verified provider callback.
- **Subscriptions (KAN-130):** plans Free, Pet Plus, Independent Vet, Clinic Basic, Clinic Pro; monthly / yearly, trials,
  promo codes, renewals, grace period, cancellation; App Store / Google Play in-app purchase rules still to be confirmed.
- **Vet app (KAN-97, KAN-149, KAN-192–195, KAN-227):** sign-up with BVC registration number, qualification, documents,
  verification status; dashboard (today's consults, requests, earnings); patients and records; schedule (chamber and chat
  hours, weekly repeat, leave, Cal.com / Calendly link); consult inbox, live chat consult, digital prescription with templates
  and a medicine list, follow-up booking; earnings, payouts, reviews; profile editor (speciality, fees, chambers, map).
- **Seller app (KAN-98, KAN-128, KAN-151, KAN-152, KAN-200, KAN-201, KAN-230):** sign-up and KYC (trade licence, NID, bank or
  bKash / Nagad payout account), admin approval; store profile; products (photos, variants, price, stock, species and category
  tags — adding one must take < 2 minutes on a phone); inventory and stock alerts; orders: new → accepted → packed → shipped →
  delivered, plus cancelled and returned; delivery pickup and shipping labels; payouts, commission statements, sales reports.
- **Admin (KAN-99, KAN-173, KAN-176, KAN-178, KAN-180, KAN-182):** sign-in with 2FA, roles, audit log; vet verification queue
  with document viewer and registration-number check, approve / reject with reason; seller approval queue; orders with
  timeline, cancel, full or partial refund, returns (refunds go through the provider and update the ledger); payments,
  reconciliation, payout runs, commission settings. Tables support search, filters, sorting, pagination, export; destructive
  actions need confirmation.

## Ticket map (for `tickets` and open questions)

| Area | UI | API (Azmir) | App (Imtious) / Admin |
| --- | --- | --- | --- |
| Auth, sign-up | KAN-96 | KAN-116 | KAN-139 |
| Pets, onboarding | KAN-96 | KAN-117 | KAN-139, KAN-143 |
| Routines, logs | KAN-96 | KAN-118 | KAN-140 |
| Reminders, notifications | KAN-96, KAN-208 | KAN-119, KAN-214 | KAN-141, KAN-148 |
| Health records | KAN-96 | KAN-120, KAN-132 | KAN-142 |
| Find / book a vet | KAN-96 | KAN-123, KAN-124 | KAN-145, KAN-146 |
| Consult (parent side) | KAN-96 | KAN-125 | KAN-146 |
| Shop checkout | KAN-96 | KAN-127, KAN-129, KAN-213 | KAN-147, KAN-223 |
| Membership | KAN-96 | KAN-130 | KAN-148 |
| Vet sign-up & verification | KAN-97 | KAN-122 | KAN-149, KAN-191 |
| Vet hours | KAN-97 | KAN-124 | KAN-192 |
| Vet bookings, consult, prescription, follow-up | KAN-97 | KAN-124, KAN-125 | KAN-193, KAN-227 |
| Vet payouts | KAN-97 | KAN-129 | KAN-194 |
| Seller onboarding & KYC | KAN-98 | KAN-128 | KAN-151 |
| Seller products | KAN-98 | KAN-127, KAN-128, KAN-132 | KAN-200 |
| Seller orders & fulfilment | KAN-98 | KAN-127, KAN-213 | KAN-152, KAN-230 |
| Seller payouts | KAN-98 | KAN-129 | KAN-201 |
| Admin: verify vet | KAN-99 | KAN-122 | KAN-176 |
| Admin: approve seller | KAN-99 | KAN-128 | KAN-178 |
| Admin: refund order | KAN-99 | KAN-129 | KAN-180, KAN-182 |

Owners: KAN-114–135, 213–218, 172–173, 180–181, 183, 186–187 → **Azmir**; KAN-136–156, 189–204, 219–232 → **Imtious**;
KAN-96–101, 174–179, 182, 184–185, 188, 205–208 → **Rafidul**.

## Flow ids (fixed — handoffs link by id)

parent-signup · parent-add-pet · parent-daily-log · parent-reminders · parent-health-records · parent-book-vet ·
parent-consult · parent-shop-checkout · parent-membership · vet-signup · vet-hours · vet-accept-booking · vet-consult ·
vet-prescription · vet-follow-up · vet-payouts · seller-onboarding · seller-add-product · seller-fulfil-order ·
seller-payouts · admin-verify-vet · admin-approve-seller · admin-refund-order

Hi-fi screens that already exist in the pet-parent app prototype (use as `hifi` on matching screen nodes, and keep the
wireframe consistent with them): Welcome, LearnMore, Trial, SignUp, SignUpSecure, Login, Onboarding, OnboardBasics,
OnboardHealth, PetSaved, Passport, Today, DayLog, AddRoutine, LogMeal, Notifications, Routine, Journal, Health, MyPets,
Sense, SenseChat, Vets, VetProfile, Booked, WaitingRoom, Live, ConsultSummary, Shop, Category, Product, Cart, Checkout,
OrderTracking, Profile, NotificationSettings, Membership. Their source is `design/dc/<Name>.dc.html` (read for content).
