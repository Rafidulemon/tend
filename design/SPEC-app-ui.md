# KAN-96 · Consumer App UI — authoring brief

The final hi-fi designs for the Pawly pet-parent app (iOS and Android), published as the clickable
prototype at `/prototype/<screen>` on https://tend-chi-nine.vercel.app. The 37-screen demo is the
starting point; KAN-96 adds missing screens, an empty, loading and error state for **every** screen,
and layouts that work from a small iPhone SE to a large Android phone.

## Acceptance (from the ticket)

- Every screen has **empty, loading and error** states.
- Layouts checked on **small (iPhone SE, 375 × 667)** and **large Android (412 × 915)** screens.
- ~~English and Bangla text both fit~~ — dropped: the app is **English only** (decided Dec 2026).

## Decisions to design for (all final)

| Topic | Decision |
| --- | --- |
| Sign-up | **Email OTP** (6-digit code), as the hi-fi SignUp already does. Phone (+880) is collected but not verified at sign-up. (KAN-96's "phone OTP" is overridden.) |
| Consult | **Real-time chat by default, with a video option the vet can offer during the consult.** Chat: text, photos, files, typing indicator, read receipts. |
| Membership | **Free** and **Pet Plus** only (no "Pack", no "Essentials"). Pet Plus ৳499/month or ৳4,990/year (2 months free). |
| Trial | 15 days of Pet Plus, every feature unlocked, no payment method. Reminder Fri 11 Dec, trial ends Sun 13 Dec, then Free unless she picks Pet Plus. |
| Plans | **Free:** 1 active pet, routines and reminders (push), health records and passport, shop. **Pet Plus:** unlimited pets, Sense AI guidance, 2 chat consults a month, 10% member prices, household sharing, SMS reminders, auto-replenish. |
| Prices | Chat consult **৳800** (two a month included in Pet Plus). Clinic visit **৳1,200**, paid in the app when booking; vaccines and medicines are paid at the clinic. |
| Payment | bKash, Nagad, card (SSLCommerz). Shop orders also allow cash on delivery. |
| Vets | Only BVC-verified vets are shown ("BVC verified" badge). |
| Story dates | The rabies booster visit is **Sat 5 Dec, 10:30** with Dr. Farhana (Sat 6 Dec 2026 is a Sunday — fix it wherever it appears). Story "today" is **Sat 28 Nov 2026**. Booster due 07 Dec. |

## How screens are built

- One artboard per screen: `design/dc/<Name>.dc.html`. `node scripts/convert-dc.mjs` turns them into
  React components in `src/screens/` (never edit those by hand). Read the header comment of
  `scripts/convert-dc.mjs` for the full syntax.
- Template syntax: `{{ value }}` holes in text and attributes; `<sc-if value="{{ flag }}">…</sc-if>`;
  `<sc-for list="{{ items }}" as="x">…{{ x.name }}…</sc-for>`; links to other screens are
  `<a href="Other.dc.html">` (become prototype links); events `onClick="{{ fn }}"`.
- Logic: `class Component extends DCLogic { renderVals() { … return { … } } }` in the
  `<script type="text/x-dc" data-dc-script>` block. It is a React class component: `this.state` /
  `this.setState` for local interaction, `this.props.variant` for the screen state.
- Styling: inline `style="…"` (like every existing artboard), plus the `<helmet><style>` block, which is
  scoped to the screen. **No @media / @keyframes in the helmet** (the scoper can't nest braces) — use
  the shared kit classes below for animation.
- Fonts: class `d` = Bricolage Grotesque (display), `m` = DM Mono (data), body = Instrument Sans.
- Photos: only `src="/_blob/<id>"` ids listed in `scripts/blob-map.json` (see the file names there:
  pet-mishti, pet-lalu, pet-tia, vet-farhana, vet-sadia, vet-tanvir, vet-imran, owner-nusrat,
  member-arif, product-*, vet-exam, delivery-rider, membership-hero …). Don't invent ids.
- Icons: inline SVG, 24-unit viewBox, stroke `currentColor`, stroke-width 1.8–2.2, round caps/joins,
  `aria-hidden="true"` — the same style as the existing screens.

### Reference implementations (copy these patterns)

- `design/dc/Notifications.dc.html` — fixed header + filters, scrolling list, all three states
  (skeleton rows, all-caught-up empty state, refresh-failed banner over cached content).
- `design/dc/Cart.dc.html` — fixed header, scrolling content, **docked** checkout bar, all three
  states (skeleton cards + disabled button, empty bag with a reorder card, out-of-stock item error).

## Fluid layout contract (small and large phones)

Screens no longer have a fixed 390 × 844 size. Every phone artboard's root must be:

```html
<div style="position:relative;width:100%;height:100%;overflow:hidden;background:#E8ECE4;box-sizing:border-box;padding-top:var(--safe-top, 54px);display:flex;flex-direction:column">
  <!-- optional fixed top bar -->
  <header style="flex:none;padding:2px 20px 0">…</header>
  <!-- the scrolling body -->
  <div data-scroll style="flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;box-sizing:border-box;padding:12px 20px calc(var(--safe-bottom, 34px) + 16px)">…</div>
  <!-- optional docked bottom bar (CTA, composer, tab dock) -->
  <div style="flex:none;padding:12px 16px max(12px, var(--safe-bottom, 34px))">…</div>
</div>
```

- `--safe-top` is the status bar (54 px iPhone 15, 20 px SE, 36 px large Android); `--safe-bottom` the
  home indicator (34 / 0 / 20). Old artboards used `padding-top:56px` — that is `var(--safe-top) + 2px`.
- If a screen has a dock, the scroll body's bottom padding is ~16 px (the dock handles the safe area).
- Full-bleed photo heroes (Welcome, Product, VetProfile, LearnMore, Membership…) may start at the very
  top under the status bar: put `padding-top:0` on the root and keep text clear of `var(--safe-top)`.
- Overlays, sheets and modals: `position:absolute;inset:0` inside the root (sheets anchored to the
  bottom with `max(16px, var(--safe-bottom, 34px))` padding).
- **No fixed widths that assume 390 px.** Use flex/grid with `minmax(0,1fr)`, `min-width:0` on text
  containers, and `overflow:hidden;text-overflow:ellipsis;white-space:nowrap` only where truncation is
  intended. Horizontal chip rows may scroll (`overflow-x:auto` + `data-scroll`).
- Everything must work at **375 px wide** and **667 px tall** (content scrolls; docks and headers stay)
  and look balanced at **412 × 915**. Remove any `position:absolute` layout that only worked at 844 px.
- Keep the existing look on iPhone 15 (390 × 844) — same content, spacing, colours and type.

## States contract (every screen)

In `renderVals()`:

```js
const variant = (this.props && this.props.variant) || 'default';
// isLoading / isEmpty / isError (and helpers like showList) drive <sc-if> blocks
```

The prototype passes `variant` = `default | empty | loading | error` (toolbar switch, key **S**).
Design each state for real; never leave one identical to the default without a reason.

- **Loading** — keep real chrome (header, title, tabs, dock); replace data with skeletons that match
  the layout (`<span class="sk">` on the sage canvas, `sk-w` on white cards, `sk-d` on dark screens;
  set width/height/radius inline). Add `aria-busy="true"` and an `aria-label` on the skeleton block.
  Actions that need data are disabled (`#E3E8DF` bg, `#74827B` text) or show `<span class="pw-spin">`.
  Forms: loading = submitting (button shows the spinner + "Sending code…", inputs disabled).
- **Empty** — nothing to show yet: centred block `.st` with `.st-ic` (variants `care`, `ai`, `err`),
  `.st-t` title, `.st-b` one or two lines, one primary action `.st-btn` (optional `.st-btn2`). On dark
  screens add class `dark` to `.st`. Make the empty state useful (a next step, a suggestion card).
  Forms and flows: empty = the untouched form (no values, primary button disabled with a hint).
- **Error** — what really fails on that screen: a `.pw-banner` (`role="alert"`) with Retry over cached
  content; a full `.st` block with `.st-ic err` when nothing can be shown; field errors with
  `class="pw-field-err"` on the input box + `<p class="pw-err-text">`; payment failed; slot taken; out
  of stock; offline (`.pw-banner off`: "You're offline. … saved on this phone and syncs when you're
  back."). Pick the error a user is most likely to meet there.
- If a state genuinely doesn't apply (e.g. Welcome has no data), design the closest real situation
  (launch while offline, checking the session…) and say so in the state note.
- `.pw-toast` exists for transient confirmations.

Copy tone: gentle, practical, never alarming or blaming ("We couldn't…", not "Error 500"). One idea per
line. English only.

### State notes

Each group owns one notes file in `src/proto/states/` (`welcome.ts`, `care.ts`, `vet.ts`,
`consult.ts`, `shop.ts`): one short sentence per state per screen, shown in the prototype side panel.
Keep entries that are already there (Notifications, Cart).

```ts
Today: {
  empty: 'Day one with no routines yet: …',
  loading: '…',
  error: '…',
},
```

## Personas and facts (keep consistent)

See `design/SPEC-flows.md` → "Personas and facts". In short: Nusrat Jahan (Dhanmondi, Dhaka), household
member Arif Hasan; pets Mishti (British Shorthair, 3 yrs 8 mo, 4.6 kg, chicken allergy), Lalu (Beagle,
5 yrs) and Tia (budgie, 2 yrs). Mishti's routine: 07:30 breakfast, 10:00 fresh water, 12:00 play,
18:30 dinner (40 g dry), 21:00 dental gel, 22:30 litter. Vets: Dr. Farhana Rahman (feline medicine,
BVC-04217, ★ 4.9 · 312 reviews, Pawly Partner Clinic, Road 27, Dhanmondi), Dr. Tanvir Hossain
(nutrition), Dr. Sadia Karim (behaviour), Dr. Imran Chowdhury (surgery & dental). Shop seller: Paws &
Claws Pet Shop, Dhanmondi. Courier: Pawly Express.

Format: money `৳1,200` (no space, comma thousands); dates `Sat 5 Dec` (check the weekday against 2026:
Sat 28 Nov, Fri 11 Dec, Sun 13 Dec, Sun 3 Jan 2027); times 24-hour `18:30`. Touch targets ≥ 44 px;
icon-only buttons need `aria-label`. Only emoji: 😿 for missed entries.

## Visual language

Moss & Marigold (see `/design-system` and `design/dc/Main.dc.html`): canvas Sage `#E8ECE4`, cards
white, text Pine Ink `#10261F`, secondary Lichen `#4F5E57`, hairline `#E3E8DF`, accent Marigold
`#F3B33D` / `#FBE7BC`, AI Lilac `#C3B4F4` / `#ECE7FC`, danger Persimmon `#C2441F` / `#F8E1D8` /
`#B23D1B`, success Moss `#2F5A47` / `#DBE8DF`, dark screens Night `#0B1A15` / Pine Ink with Frost
`#F1F4EE` text. Cards radius 20–26, pills radius = height ÷ 2 (44–56 tall), side gutters 16–20.
Match the existing screens closely; new screens must look like they were always there.

## Checks before you finish

1. `node scripts/convert-dc.mjs` — no warnings for your files (it flags fixed 390×844 roots and
   missing variant states).
2. `npx tsc --noEmit -p .` and `npx eslint src/proto/states` pass.
3. Every `href="X.dc.html"` points at an artboard that exists (or one being added by another group:
   OnboardRhythm, QuickLog, VetsMap, BookingPay, Live, LiveVideo, ConsultReview).
4. No fixed `width:390px` / `height:844px`; nothing overflows at 375 px wide.

Don't edit files outside your group (other artboards, `registry.ts`, the player, `globals.css`,
`src/screens/*`); suggest changes in your report instead. Don't run git, don't start servers (one is
already running on port 3000) and don't use a browser.

## Status and known gaps (Sun 6 Dec 2026)

Done: 43 screens, each with default, empty, loading and error states, fluid from 375 × 667 to
412 × 915. Checked with the layout check on `/screens?all=1` (no element sticks out sideways on any
device; the vet map's drawing bleeds into its own clipped area on purpose) and by stepping through
every screen and state in the prototype with no console errors.

Open for design QA (KAN-101):

- **Chat booking path:** picking "Chat consult" on VetProfile still goes to Review and pay, which
  shows the clinic visit. A chat-specific review (no clinic, "Included in Pet Plus") is not drawn.
- **Buttons with no destination yet:** Manage plan, Order history, Add address, Restore purchase
  (shop and account); "Add another routine" and the quick starts in onboarding.
- **One error per screen:** SignUp shows the wrong-code error; "email already registered" is not drawn.
- **Touch targets:** the filter chips on Vets (36 px) and time chips on VetProfile (40 px) are under
  44 px; they keep the original look.
- **Routine length:** Today and the log drawer show 8 tasks a day (extra 09:00 and 14:30 litter
  checks); the persona routine lists 6.
