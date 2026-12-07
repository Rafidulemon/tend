# Pawly UX research and usability testing (KAN-205)

The research kit for the Pawly, Pawly Vet and Pawly Seller designs, before they are built. The working version, with the
interactive survey, session log and checks, is at `/research` in the prototype.

## Status (7 Dec 2026)

| Round | What | State |
| --- | --- | --- |
| 0 · Pre-test review | Automated checks on all 82 phone screens at iPhone SE size, an expert walkthrough of the core flows, top issues fixed | Done |
| 1 · Sessions | 8 pet parents, 6 vets, 6 pet shop owners on the prototype, plus the wording survey in English and Bangla | Not started: needs recruiting |
| 2 · Fix and retest | Fix the Round 1 issues scoring 6+, rerun the checks, retest changed flows with 3 people per audience | After Round 1 |

The acceptance criterion (“top usability issues fixed in the designs before handoff”) is met for Round 0 only. It is fully
met after Rounds 1 and 2.

## Round 0 findings

| # | Priority | Finding | Outcome |
| --- | --- | --- | --- |
| R0-1 | P1 | 23 tap targets under 24 px (WCAG 2.2 AA 2.5.8): Learn more dots, Today’s alert dots and “4 of 8 done” link, Health’s Upload, the message fields in Sense / live consult / vet consult, the seller size table | Fixed in 9 artboards. Hit areas grow with padding and a matching negative margin, so nothing moves; inputs fill their box. Checks now find 0. |
| R0-2 | P1 | Vaccine stamps at 7–9 px on Health and Passport | Fixed: dates 10.5–11 px, status 9.5–10 px semibold; Health drops this year’s year; Passport says “DUE SOON” (Sense’s words) so it fits the ring |
| R0-3 | P2 | Country and State / Division labels at 9.5 px in sign-up | Fixed: 10.5 px like the other labels |
| R0-4 | P2 | 251 controls are 24–43 px (chips, steppers, switches, the date strip) | Build rule: every Pressable under 44 × 44 gets a `hitSlop` to 44 pt (iOS) / 48 dp (Android), keeping the drawn size |
| R0-5 | P3 | About 620 text labels under 11 px, nearly all DM Mono 10–10.5 px capitals | Test in P3 and V2; if two or more people struggle, move the eyebrow style to 11 px in the design system |
| R0-6 | P2 | Sign-up asks for ~9 things before the first pet | Test in P1; if it hurts, ask phone, username and location at the first vet booking |
| R0-7 | P2 | Our names (Sense, Record alert, Quick log / Log something, Pet Plus, Passport) | The wording survey checks each; rename anything under 6 in 10 |

Changed artboards: `Today`, `LearnMore`, `Health`, `Passport`, `SignUpSecure`, `SenseChat`, `Live`, `VetConsult`,
`SellerAddProduct`. The before and after check runs are saved in `src/kit/research/audit-snapshots.json`.

## Round 1 plan

- **Who:** 8 pet parents (cat, dog, bird and other; first-time and experienced; at least 5 on Android, 2 outside Dhaka,
  2 who prefer Bangla), 6 BVC-registered vets (chamber and clinic, 1 outside Dhaka), 6 pet shop owners (online and not, 1
  brand). Screeners, invitations (English and Bangla) and the consent form are on the page.
- **How:** moderated, one at a time, 45 min (pet parents) or 50 min (vets, shops), on the participant’s own phone with the
  prototype in present mode. Think-aloud. Moderator plus note-taker.
- **Tasks:** 8 for pet parents (trial and sign-up, add a pet, log and missed items, add a routine, ask Sense, book and pay a
  vet, buy food that fits, Pet Plus or Free), 6 for vets (join, booking request, consult and prescription, follow-up,
  hours, earnings), 6 for shops (join and KYC, add a product under 2 min, accept–pack–ship, return, restock, payout).
- **Measures:** task success, time, ease per task (SEQ 1–7), System Usability Scale (target 75+), issues with severity 1–4.
  Priority = people who hit it × worst severity; fix 6+ before handoff.
- **Wording survey:** 12 questions in English and Bangla on the app and message language, plan and feature names, the
  vaccine word, price and date formats. Each answer settles one decision (KAN-165, KAN-208).
- **Timing (proposed):** week 1 recruit and pilot, week 2 sessions, week 3 fix and retest.

## Where things are

| Path | What |
| --- | --- |
| `src/app/research/page.tsx` | The page |
| `src/kit/research/data.ts` | Plan, screeners, invitations, consent, scripts, SUS, survey and the Round 0 findings |
| `src/kit/research/checks.ts`, `Audit.tsx` | The pre-test checks (run them from the page after any design change) |
| `src/kit/research/Survey.tsx`, `SessionLog.tsx` | The survey and session log. Data stays in the browser (localStorage) until downloaded as CSV or JSON |

## Open questions

- Who recruits and moderates; the thank-you amounts (৳1,000 / ৳2,000 are placeholders).
- Where recordings live and who deletes them after 90 days.
- Whether clinic front-desk staff join the vet sessions.
- The Bangla is a first draft for KAN-165 to review before it reaches participants.
