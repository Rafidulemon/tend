# Pawly — spec v3 (rename + MVP requirements)

Source of truth for every artboard: `D:\My projects\petCare\design\dc\*.dc.html` (one 390×844 phone screen per file).
`design/SPEC.md` (v2) still holds the palette, photos (blob URLs), people, prices (BDT ৳) and story — all still valid
EXCEPT: the product is now **Pawly** (never "Tend"), and the changes below.

## 1. Brand
- Name: **Pawly**. Tagline: "Gentle care for every pet, from paws to fins." Wordmark is lower-case "pawly" with a marigold dot.
- Logo files (use the url VERBATIM in `<img src>`; keep aspect ratio 446:96 for logos, 1:1 for the icon):
  - Logo for LIGHT backgrounds (pine wordmark):  `/_blob/180b32e0b5bada090ec0c557bd1e85a3`
  - Logo for DARK backgrounds (cream wordmark):  `/_blob/e1c3445b2e099767c52ff6dfd9cc645b`
  - App icon (pine rounded square, 4 coloured toe-beans): `/_blob/2581d023454be54f54f08ea7a405a14e`
  - e.g. `<img src="/_blob/180b32e0b5bada090ec0c557bd1e85a3" alt="Pawly" style="height:28px;width:auto;display:block">`
- Replace any "Tend" wording: "Pawly passport", "Pawly Plus", "Pawly Partner Clinic", "Pawly Express", passport code prefix "P<PWL".
- Palette, type, photos, people, BDT prices: unchanged (see SPEC.md). Lilac stays AI-only; persimmon stays overdue/missed/destructive.
- The client asked for an **emoji on missed log entries** — use 😿 for a missed entry (only there; no other emoji).

## 2. Story facts that changed
- Free trial is **15 days, every feature unlocked**. Started Sat 28 Nov 2026 → reminder Fri 11 Dec → first charge Sun 13 Dec.
- Mishti's log today (Sat 28 Nov, now 17:42): 07:30 Breakfast ✓ (Nusrat) · 09:00 Litter ✓ · **10:00 Fresh water — MISSED 😿** ·
  12:00 Play ✓ · 14:30 Litter ✓ (Arif) · 18:30 Dinner — next · 21:00 Dental gel — later · 22:30 Litter — later.
  → "4 of 8 done · 1 missed".
- Record alert (shown on dashboard + inbox): "Fresh water not logged yet — Mishti’s water is usually refreshed by 10:00."
- Sign-up account: email nusrat.jahan@example.com, phone +880 1711-234482 (show masked where natural), username "nusrat.j",
  country Bangladesh, state/division Dhaka.

## 3. Screens (37 phones + Main). Rows on the canvas = flows.
Row 1 Welcome, trial & account: Welcome, LearnMore, Trial, SignUp, SignUpSecure, Login
Row 2 Add a pet: Onboarding, OnboardBasics, OnboardHealth, PetSaved, Passport
Row 3 Daily care: Today, DayLog, AddRoutine, LogMeal, Notifications, Routine, Journal, Health, MyPets
Row 4 Sense AI & vet care: Sense, SenseChat, Vets, VetProfile, Booked, WaitingRoom, Live, ConsultSummary
Row 5 Shop: Shop, Category, Product, Cart, Checkout, OrderTracking
Row 6 Account & membership: Profile, NotificationSettings, Membership
(OnboardRoutine.dc.html is retired — its content becomes AddRoutine.dc.html.)

### Requirements from the client's MVP doc, per screen
- **Welcome** — the single onboarding screen. Pawly logo, warm photo, tagline. Primary marigold "Start 15-day free trial"
  (sub-line "Every feature, free for 15 days") → Trial. Secondary "Learn more" → LearnMore. Text link "I already have an account · Log in" → Login.
- **LearnMore** — the detailed learning onboarding: an interactive carousel (state) of 5 slides, dots, Next, Skip (→ Trial):
  1 Routines & reminders (day ring) · 2 Lifetime health records (passport, vaccine stamps) · 3 Sense AI guidance (lilac) ·
  4 Trusted vets, clinic or video · 5 A shop that knows your pet. Each slide: photo from SPEC.md + 1–2 small UI chips over it + title + one line.
  Last slide's button: "Start 15-day free trial" → Trial. Back → Welcome.
- **Trial** — the subscription page shown after tapping free trial. Headline "15 days free. Everything unlocked."; list of what's
  unlocked; a 3-point trial timeline (Today: full access · Fri 11 Dec: reminder · Sun 13 Dec: plan starts); plan choice for after
  the trial (Plus ৳499/mo or ৳4,990/yr, Pack ৳999/mo or ৳9,990/yr; interactive); "No payment today · cancel anytime";
  CTA "Start free trial" → SignUp; "Already a member? Log in" → Login; close → Welcome.
- **SignUp** (step 1 of 2 · Account) — "Continue with Google" button (generic G-less icon, no Google logo/branding colours) → SignUpSecure;
  divider; Email with an inline "Send OTP" button, then a 6-box OTP row with "Code sent to nusrat…@example.com · Resend in 0:42"
  (interactive: tapping Send OTP reveals the OTP row); Phone number (+880 prefix); Username (with "available" check). CTA "Continue" → SignUpSecure.
  Back → Trial. "Already have an account? Log in" → Login.
- **SignUpSecure** (step 2 of 2 · Security & location) — Password + Confirm password (show/hide eye, strength meter, match check);
  Country (Bangladesh, as a tappable field) and State / Division (Dhaka) with a note "Required for vet services";
  Captcha: a generic, on-brand human check (e.g. a "Slide the paw to verify" slider, interactive) — never imitate reCAPTCHA;
  terms checkbox; CTA "Create account" → Onboarding. Back → SignUp.
- **Login** — Pawly logo; "Continue with Google" (optional path) → Today; divider; Email or username; Password (eye) + "Forgot password?";
  CTA "Log in" → Today; "New to Pawly? Start free trial" → Trial. Back → Welcome.
- **Onboarding** (pet creation · step 1 of 3 · Category) — "All pet categories": keep the photo tiles + interactive selection; step bar
  now 3 steps: Category · Basics · Health. Continue → OnboardBasics. "Skip for now" → Today.
- **OnboardBasics** (step 2 of 3 · Basics) — fields: Name (required), Breed (required; lilac "Detected from photo" tag ok),
  Photo (optional), Age (optional, e.g. "3 yrs 8 mo" with a years/months stepper or chips), Gender (optional; Female/Male/Not sure),
  Weight (optional, kg stepper). Mark optional fields with a small "Optional" label. Continue → OnboardHealth. Back → Onboarding.
- **OnboardHealth** (step 3 of 3 · Health) — sections: Vaccines (scan card + read stamps list), Injuries (none / add), Diseases
  (chronic conditions: none / add), Allergies (chips, Chicken on), Note (textarea). CTA "Save Mishti" → PetSaved. Back → OnboardBasics.
- **PetSaved** — confirmation after saving: "Mishti is all set" with a compact passport preview (photo, name, breed, age, weight,
  vaccines 3, allergy chicken). Bottom: prominent marigold **"Add another pet"** → Onboarding, and "Go to dashboard" → Today.
  Small "View passport" link → Passport.
- **Passport** — rename only (Pawly passport, MRZ "P<PWL").
- **Today** (dashboard / homepage) —
  - a **date strip** (week of 22–28 Nov + ‹ ›, today Sat 28 selected; interactive: picking a past day shows that day's record:
    ring markers / "x of y done" / missed count change; future days show "Nothing logged yet");
  - a **record alert** card (fresh water not logged — persimmon accent, "Log now" → LogMeal) with a dot pager hinting more alerts
    (2nd alert = Sense rabies booster → Sense);
  - the day ring (smaller, ~232px) with the missed 10:00 marker in persimmon;
  - a **very noticeable "Add routine"** button (full-width marigold, + icon) → AddRoutine;
  - a **log drawer** peeking above the dock: handle, "Today’s log · 4 done · 1 missed 😿", tap → DayLog;
  - header as now (pets, bell → Notifications, Nusrat → Profile), dock with Today active.
- **DayLog** — the log drawer opened: Today dimmed behind, sheet with handle; title "Log · Sat 28 Nov"; summary chips (done / missed / later);
  every time-log row: mono time, task, who logged; done = check; **missed = 😿 + "Missed" in persimmon + "Log now"** (→ LogMeal);
  later = clock. "+ Add routine" → AddRoutine. Close → Today.
- **AddRoutine** — replaces OnboardRoutine: "Add a routine" for Mishti: task type chips (Food, Water, Litter, Walk/Play, Medicine,
  Grooming, Custom), time picker, repeat (Daily / Weekdays / Custom days), reminder lead time, assignee (Nusrat / Arif photos);
  lilac "Suggested by Sense" list with add buttons. CTA "Save routine" → Routine. Back → Today.
- **Notifications** — add a "Record alerts" group at the top with the fresh-water alert (persimmon) → DayLog. Rest unchanged.
- **Membership** — 15-day trial wording; Pawly naming. Everything else unchanged.

## 4. Artboard format essentials (the files are "Design Component" pages)
Copy the skeleton of an existing file exactly (e.g. Today.dc.html): `<!doctype html>`, `<script src="./support.js"></script>` in head
(keep exactly), `<x-dc>` containing `<helmet>` (font `<link>` + one `<style>` with the same base rules) and ONE root
`<div style="position:relative;width:390px;height:844px;overflow:hidden;...">`, then
`<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":390,"height":844}}'>class Component extends DCLogic { renderVals() { ... } }</script>`.
- Holes `{{ a.b }}` are dotted lookups into renderVals() only — never expressions. Attributes may be whole holes (`onClick="{{ pick }}"`)
  or interpolated strings (`style="background:{{ s.bg }};..."`).
- `<sc-for list="{{ items }}" as="item" hint-placeholder-count="3">` and `<sc-if value="{{ cond }}" hint-placeholder-val="{{ true }}">`.
  Don't put sc-for/sc-if inside `<svg>`; drive SVG with attribute holes (fill, opacity) instead.
- State: `const st = this.state || {};` in renderVals, `this.setState({...})` in handlers returned from renderVals. No constructor, no imports.
- Close every element (also SVG: `<path ...></path>`), quote every attribute, inline styles for everything, real `<button>`, `<a href>`,
  `<input>`+`<label>`. Links between screens: `<a href="Today.dc.html" ...>` (style the `<a>` itself as the button).
- No `<select>`, no `<dc-import>`, no network except the font link and `/_blob/` URLs, no fake status bar (keep ≥56px top padding).
- Fit everything inside 844px (floating dock at bottom:22px on main-tab screens; bottom CTAs at bottom ~30px on flow screens).
