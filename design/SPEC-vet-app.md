# KAN-97 · Pawly Vet app UI — authoring brief

The final hi-fi design of **Pawly Vet**, the separate iOS and Android app for BVC-verified vets and
clinic staff (decided Sun 6 Dec 2026: a separate app, not a vet mode inside the pet-parent app). It
shares the Moss & Marigold design system and the API with the Pawly app.

The screens are built exactly like the pet-parent app's (KAN-96): read **`design/SPEC-app-ui.md`
first** — the artboard format, the fluid layout contract, the empty / loading / error states contract,
the shared state kit, the checks and the "don't" list all apply unchanged. Reference artboards:
`design/dc/Notifications.dc.html` and `design/dc/Cart.dc.html`. The pet-parent screens you mirror
(`design/dc/Live.dc.html`, `VetProfile.dc.html`, `ConsultSummary.dc.html`, `Vets.dc.html`) show the
other side of the same moments; keep facts identical.

The journeys, content and open decisions are already mapped in the KAN-95 vet flows:
`src/flows/data/vet.ts` (vet-signup, vet-hours, vet-accept-booking, vet-consult, vet-prescription,
vet-follow-up, vet-payouts) and `src/flows/data/seller-admin.ts` (admin-verify-vet). Read the flow for
your screens: the hi-fi follows its content, notes and assumptions (where a question is still open, use
the flow's "Wireframes assume" proposal and mark placeholder numbers as such).

## Ticket scope (KAN-97)

- Vet sign-up: registration number, qualification, documents, verification status
- Dashboard: today's consults, requests, earnings snapshot
- Patients list and patient record (owner, history, vaccines, weight, recent logs)
- Schedule: chamber and chat hours, weekly repeat, leave, Cal.com or Calendly link
- Consult inbox, live chat consult, digital prescription, follow-up booking
- Earnings, payouts and reviews
- Profile editor: speciality, fees, chambers and map location; public profile preview
- Clinic: vets and staff, clinic calendar
- Also unblocks KAN-228 (subscription plan and billing) and KAN-229 (account settings and support)

**Acceptance:** the prescription and patient record screens are **readable during a live consult**
(large key facts, allergy impossible to miss, one glance); the separate-app decision is noted.

## Artboard names (fixed; links use them)

| Group | Artboards |
| --- | --- |
| Join and today | `VetSignUp`, `VetCredentials`, `VetVerify`, `VetHome`, `VetRequest` |
| Patients and schedule | `VetPatients`, `VetPatient`, `VetSchedule`, `VetHours` |
| Consult | `VetInbox`, `VetConsult`, `VetPrescription`, `VetFollowUp` |
| Money and account | `VetEarnings`, `VetReviews`, `VetAccount` |
| Profile and clinic | `VetProfileEdit`, `VetPublicProfile`, `VetClinic`, `VetClinicCalendar` |

Files are `design/dc/<Name>.dc.html`. (Careful: `VetProfile`, `Vets` and `VetsMap` are pet-parent
screens — never edit them.)

## Shared chrome (all groups must match)

- **App identity:** Pawly Vet. Top-left mark on home-level screens: the Pawly paw in a 32 px Pine Ink
  rounded square plus "Pawly **Vet**" (Bricolage, "Vet" in Moss `#2F5A47`). Verified vets show a small
  "BVC verified" shield next to their name.
- **Tab dock** (home-level screens: VetHome, VetInbox, VetPatients, VetSchedule, VetAccount): the same
  dark pill dock as the pet-parent app (Pine Ink, 66 px tall, 16 px side inset, docked with
  `max(12px, calc(var(--safe-bottom, 34px) - 12px))` bottom padding), five items: **Home**
  (→ VetHome), **Inbox** (→ VetInbox, badge 2), **Patients** (→ VetPatients), **Schedule**
  (→ VetSchedule), **Me** (→ VetAccount). Active item: Marigold circle behind the icon; every item is icon-only with an accessible name (KAN-101).
- **Sub-screens** use the back-button header of the pet-parent app (44 px white circle + Bricolage
  title).
- **Professional density:** vets scan; use the mono `m` class for times, IDs and doses; clear section
  labels. Keep touch targets ≥ 44 px.

## Facts (keep consistent)

- **Vet:** Dr. Farhana Rahman — feline medicine, 11 yrs, DVM (Bangladesh Agricultural University,
  2015), BVC registration **BVC-04217**, ★ 4.9 · 312 reviews, chamber **Pawly Partner Clinic, Road 27,
  Dhanmondi** (closed Fridays), speaks Bangla and English, phone +880 1819-447120, email
  farhana.rahman@example.com, photo `vet-farhana`. Signed up Sat 3 Oct 2026, approved Sun 4 Oct.
- **Her fees:** chat consult ৳800, clinic visit ৳1,200 — both paid by the pet parent in the app
  (KAN-96). Commission **15% (placeholder)** comes off payouts; payouts to bKash merchant ending 482,
  **weekly on Sunday, ৳1,000 minimum (placeholder)**; earnings available 3 days after a consult.
- **Hours:** chamber Sat–Thu 10:00–13:00 at the clinic; chat Sat–Thu 18:00–21:00 (20-min slots);
  Friday off; leave Thu 24 – Sat 26 Dec; Cal.com link `cal.com/dr-farhana` (meetings outside Pawly).
- **Today is Sat 28 Nov 2026.** Today: 10:00 Lalu (clinic, done), 11:20 Bella (clinic, done),
  **18:40 Mishti — chat consult** (Nusrat Jahan, red gums; covered by Pet Plus), 19:20 Simba (chat,
  Rumana Islam). Requests: Nusrat's **clinic visit Sat 5 Dec 10:30** for Mishti (rabies booster +
  check-up, ৳1,200 paid, reply within 2 h) and Simba's follow-up Wed 16 Dec 20:00.
- **Patients:** Mishti (British Shorthair, female, 3 yrs 8 mo, 4.6 kg, **allergy: chicken protein**,
  microchip 985 112 004 337 219, rabies booster due 07 Dec; owner Nusrat Jahan, +880 1711-234482,
  household member Arif Hasan); Lalu (Beagle, 5 yrs, 11.2 kg, same owner); Bella (Persian, 6 yrs,
  owner Tahmina Akter); Simba (domestic shorthair, 2 yrs, owner Rumana Islam); Rocky (German Shepherd,
  4 yrs, owner Faisal Ahmed); Kiwi (budgerigar, 1 yr, owner Sabrina Hossain). Photos: only pet-mishti,
  pet-mishti-2, pet-lalu, pet-lalu-2, pet-tia exist — use initials avatars for the others.
- **Mishti's consult (same as the parent side):** started 18:40, 20 min; gum photo sent at 18:43 and read at 18:44;
  diagnosis **early gingivitis — upper gums**; plan **enzymatic dental gel, pea-sized on the upper gums,
  nightly 21:00 for 4 weeks (until 26 Dec)**; re-check **Sun 3 Jan** (chat or clinic); prescription
  signed 28 Nov 18:54 with BVC-04217; she can offer to switch to video during the chat.
- **Clinic:** Pawly Partner Clinic — Dr. Farhana Rahman (owner, admin), Dr. Imran Chowdhury (surgery &
  dental, photo `vet-imran`), Rumana Akter (front desk), Hasan Mahmud (vet technician). Clinic plans
  (KAN-130): Independent Vet, Clinic Basic, Clinic Pro — **prices not set: write "Price to be set"**,
  never invent one.
- Format: `৳1,200`, `Sat 5 Dec`, `18:40`, English only, no emoji except 😿 (not needed here).

## Artifact canvas compatibility (both groups)

The same files are also published to the Pawly Vet design canvas (an Artifact), so:

- The `data-props` on the script tag must be exactly:
  `data-props='{"variant":{"editor":"enum","options":["default","empty","loading","error"],"default":"default"},"$preview":{"width":390,"height":844}}'`
  (reviewers switch states from the canvas's Tweaks panel; the prototype passes the same `variant`).
- Keep everything else per `SPEC-app-ui.md` (fluid root, `var(--safe-top, 54px)` etc.).
- Don't draw a fake status bar; the frame leaves the top safe area empty.

## Status and known gaps (Mon 7 Dec 2026)

Done: 20 Vet screens with default, empty, loading and error states, fluid from 375 × 667 to
412 × 915. The layout check on `/screens?all=1` finds nothing overflowing on any device, and every
screen and state runs in the prototype with no console errors. Also on the Pawly Vet design canvas.

Open for design QA (KAN-101):

- **No consult summary step:** End goes to the prescription, where the diagnosis and advice live.
- **No vet sign-in screen:** "Sign in" on VetSignUp goes straight to VetHome.
- **Buttons with no destination yet:** Compare plans, Help centre, Chat with Pawly support, legal rows,
  See all (consults, reviews), Add leave, scan QR, Custom date, Change medicine, Add another medicine,
  Delete block, document viewer.
- **Placeholders:** 15% commission, Sunday payouts with a ৳1,000 minimum (the KAN-95 flow says
  Monday), vet plan prices ("Price to be set"), the 1 h / 4 h reply-window options.
- **Review count:** 312 reviews is high for a vet who joined on 3 Oct 2026; kept to match the
  pet-parent screens.
- **Touch targets:** the time chips on the public profile are 40 px, copying the pet-parent screen.
- **Business site:** https://pawly-phi-inky.vercel.app/ still says "vet mode"; it should say Pawly Vet
  is a separate app.
