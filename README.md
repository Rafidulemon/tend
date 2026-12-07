# Pawly — clickable prototype

A Next.js showcase for **Pawly**, a pet-care app for Bangladesh: a 15-day free trial, pet
profiles, a dashboard with date-based records and record alerts, Sense (AI guidance), live vet
consults (chat, with video when the vet offers it), a pet shop and the Pet Plus membership — plus
**Pawly Vet**, the separate app for verified vets and clinic staff, and **Pawly Seller** for pet
shops and brands. The **Pawly Admin Panel** and the **Pawly Vet web panel** are the desktop web
tools for Pawly's team and for vets at their desks, and the **Pawly website** is the public site at pawly.app.
All 132 designed screens are live and clickable: the app and panel screens in their default, empty, loading
and error states (the apps on an iPhone SE, an iPhone 15 or a large Android phone, the web panels in a 1440 or
1280 laptop browser or a 1024 tablet), and the website's pages on a desktop, tablet or phone browser in English
and Bangla. The current business site is at https://pawly-phi-inky.vercel.app/ (linked from the home page).

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

- **Home (`/`)** — the showcase: hero, feature stories, every flow as live thumbnails, and the design language.
- **Prototype (`/prototype/<screen>`)** — the presenter: phone frame, screen list, notes and the guided tour.
  - `/prototype/welcome?tour=1` starts the 26-step guided demo.
  - add `?present=1` to start in present mode, `?device=iphone-se` (or `iphone-15`, `android-large`) for a device, `?state=empty` (or `loading`, `error`) for a screen state.
- **Pawly Vet (`/prototype/vet-home`)** — the vet app in the same presenter, listed under "Pawly Vet app" in the sidebar.
- **Pawly Seller (`/prototype/seller-home`)** — the seller app, listed under "Pawly Seller app".
- **Pawly Admin (`/prototype/admin-dashboard`)** and **Pawly Vet web (`/prototype/vet-web-overview`)** — the web panels, shown in a browser frame. `?device=laptop-1440` (or `laptop-1280`, `tablet-1024`) picks the browser size.
- **Pawly website (`/prototype/web-home`)** — the public website in the same presenter, in a desktop, tablet or phone browser. `?device=web-desktop` (or `web-tablet`, `web-phone`) picks the size and `?lang=bn` opens it in Bangla.
- **Screen states (`/screens`)** — every screen in all four states side by side, for any device, and every website page on desktop, tablet and phone in English and Bangla. Click a frame to open it in the prototype.

### Presenter shortcuts

| Key | Action |
| --- | --- |
| ← → | Previous / next screen (or tour step) |
| T | Start / end the guided tour |
| H | Highlight everything tappable (tapping an empty spot flashes them too) |
| P | Present mode — only the phone |
| F | Fullscreen |
| I | Inspect CSS (developer mode) |
| D | Device size: iPhone 15 → iPhone SE → large Android (web panels: 1440 → 1280 → 1024 browser; website: desktop → tablet → phone) |
| S | Screen state: default → empty → loading → error |
| L | Website language: English ↔ Bangla |
| Esc | Leave present mode / close the screen list / clear the inspected element |

On a phone the prototype switches to a compact layout with the screen filling the display.

### For developers: Inspect CSS

Press **I** (or the "Inspect CSS" button) in the prototype:

- **Hover** any element on the phone to see its tag and size; **click** to select it. Taps no longer
  trigger the screen while inspecting, so links and buttons can be selected.
- The right panel lists the element's real, computed CSS in design pixels (390-wide screen):
  width/height/x/y, display, flex/grid, gap, padding, margin, position, background, border, radius,
  shadow, font family/size/weight/line-height/letter-spacing, colour — colours are shown as hex with
  their design-token name (Pine Ink, Marigold, Lichen…).
- Padding is tinted green on the phone. With an element selected, **hover another** to see the
  distance between them in red (Figma-style redlines), or the inset to a parent.
- Use the breadcrumb or "↑ Parent" to walk up the tree, then **Copy CSS** or **Copy HTML**.
- With nothing selected, the panel shows the colour, type and layout tokens (copyable as CSS variables).

## Consumer app UI (KAN-96)

The final hi-fi designs for the pet-parent app. The brief, decisions and contracts are in `design/SPEC-app-ui.md`.

- **43 screens**, including the new ones: the daily-rhythm onboarding step, Quick log, the vet map, Review and pay, the chat consult (with a video option the vet can offer) and Rate the consult.
- **Every screen has empty, loading and error states**, switched with **S** or the buttons under the phone. The side panel says what each state shows; `/screens` shows them all at once.
- **Fluid layouts.** Screens fill the device they're shown on: iPhone SE (375 × 667), iPhone 15 (390 × 844) and a large Android phone (412 × 915). Switch with **D**. Screens read the status bar and home indicator heights from `--safe-top` and `--safe-bottom`.
- **Decisions built in:** email OTP at sign-up, chat consults with an optional video switch, Free and Pet Plus plans (৳499 a month or ৳4,990 a year), chat ৳800 and clinic visits ৳1,200 paid in the app. The app is English only.

| Path | What it is |
| --- | --- |
| `design/dc/*.dc.html` | The artboards. Each one reads `this.props.variant` (`default`, `empty`, `loading`, `error`) |
| `src/proto/devices.ts` | Device presets, safe areas and the list of states |
| `src/proto/states/*.ts` | One note per state per screen, shown in the prototype and on `/screens` |
| `src/app/globals.css` | The shared state kit: skeletons (`sk`, `sk-w`, `sk-d`), empty and error blocks (`st`), banners, field errors, toast and spinner |
| `scripts/convert-dc.mjs` | Warns about any screen that is still fixed at 390 × 844 or has no states |

## Vet app UI (KAN-97)

**Pawly Vet** is a separate iOS and Android app for BVC-verified vets and clinic staff (decided Sun 6 Dec 2026), on the same design system and API. The brief is `design/SPEC-vet-app.md`; it builds on `design/SPEC-app-ui.md`, so the fluid layouts, the four states and the checks are the same.

- **20 screens** in five flows:
  - Join and verify: sign-up, BVC credentials and documents, verification status.
  - Today and bookings: the dashboard, a booking request, the consult inbox.
  - Consult: the live chat with the record pinned, the digital prescription with an allergy check, the follow-up.
  - Patients and schedule: the patient list and record, the week, editing hours.
  - Earnings and payouts, reviews, the profile editor and public preview, the clinic team and calendar, and the account (plan, billing, support).
- **Readable mid-consult:** the patient record and the prescription keep the allergy, weight and dose large and pinned.
- **Design canvas:** the same artboards are published to a Pawly Vet design Artifact (private to the owner until shared), where states switch from the Tweaks panel. Files there are copies: the repo's `design/dc/Vet*.dc.html` are the source.
- Placeholders still to decide: the 15% commission, the weekly Sunday payout with a ৳1,000 minimum, and every vet plan price.

## Seller app UI (KAN-98)

**Pawly Seller** is the phone app for pet shops and brands that sell through the Pawly shop. The brief is `design/SPEC-seller-app.md` (it builds on `design/SPEC-app-ui.md`).

- **19 screens** in five flows:
  - Join and store: sign-up with a phone code, KYC (trade licence, NID, bKash / Nagad / bank payout account with a name check), application status, store profile and settings.
  - Today and products: the dashboard, the product list, adding a product in under two minutes, inventory and stock alerts.
  - Orders: the list by status, the order detail with the status timeline, Pawly Express pickup or an A6 label, returns.
  - Payouts and reports: balance and payouts, the commission statement, sales reports.
  - Growth and account: promotions, reviews, notifications, and the account with staff roles and support.
- **Order states match the backend:** New → Accepted → Packed → Shipped → Delivered, plus Cancelled and Returned, with the same names in every chip, filter and timeline.
- **Under two minutes:** the add-product screen puts photos first, prefills from a barcode, keeps sizes, price, Pet Plus price and stock in one table, and shows "About 1 min left".
- **One ledger:** today's 7 orders, the balance and the payouts add up the same on Home, Orders, Payouts, the statement and reports.
- **Design canvas:** the same artboards are on a Pawly Seller design Artifact (private to the owner until shared).
- Placeholders still to decide: commission 10% (12% toys and accessories), Tuesday payouts with a ৳500 minimum, the ৳60 return pickup fee.

## Admin Panel and Vet web panel (KAN-99)

The desktop-first web panels. The brief, data and contracts are in `design/SPEC-admin-panel.md`.

- **26 screens** in six flows:
  - Access: sign-in with an authenticator code and backup codes, the KPI dashboard, the audit log, roles and settings.
  - People and approvals: pet parents, clinics, the vet verification queue and application, the seller approval queue and application, each with a document viewer.
  - Commerce: the catalogue and categories, orders, an order with a refund, bookings and consults.
  - Money: payments, payout runs and commissions, plans and promo codes.
  - Content and support: the website and app content editor, notifications and campaigns, support tickets and moderation, reports.
  - Vet web panel: overview, weekly hours, patients, the live consult and the profile.
- **Role-based navigation:** Super admin, Operations, Finance, Support and Content each see their own sidebar; anything outside a role is locked with the reason.
- **Data tables** search, filter, sort, page and export, with saved views and bulk actions. They are ARIA grids (`role="table"`) so the template loops render.
- **Destructive actions confirm first:** the dialog names the target, says what happens, asks for a reason, asks a second person when money moves, and the action lands in the audit log with an undo where one is possible.
- **Desktop presenter:** the web panels open in a browser frame (`src/components/PhoneFrame.tsx` → `BrowserFrame`) at 1440 × 900, 1280 × 800 or 1024 × 768. Phone and browser sizes are remembered separately, and `/screens` has its own browser-size switch.
- **Design canvas:** the same artboards are on a Pawly Admin Panel design Artifact (private to the owner until shared).
- Placeholders still to decide: commissions (vets 15%, sellers 10% / 12%), payout days and minimums, and the session limits (12 hours, 30 minutes idle).

## Business website (KAN-100)

The final design of the public website at pawly.app, building on the current site. The brief is
`design/SPEC-business-web.md`; every page copies `design/web-template.dc.html` (shared header and mobile
menu, footer, chat assistant, cookie notice and language switch).

- **24 artboards** in five flows: home, features, pets we support, user stories, app screens and live demo,
  pricing; for vets and clinics and for sellers (with lead forms), the public vet directory and a vet's page;
  download, the pre-launch waitlist, referral and campaign landing pages; the blog and an article, help
  centre, about and contact; privacy, terms and refunds, the 404 page, and a components sheet for handoff.
- **Desktop, tablet and phone:** each page is one responsive artboard. Layout changes use CSS container
  queries on the page (`@container page`), so the same file adapts to the prototype's browser frames
  (1440, 834 and 390 wide) and to the design canvas. `scripts/convert-dc.mjs` scopes `@container`,
  `@media` and `@keyframes` blocks.
- **English and Bangla:** every visible word comes from a two-language dictionary in the artboard, switched by
  the `lang` prop (the **L** key or the buttons under the frame; the page's own globe button switches the
  whole prototype). Bangla uses Anek Bangla and Noto Sans Bengali (loaded with `next/font`, not preloaded),
  Bangla digits and looser line heights. The Bangla copy is a first draft for length checks; KAN-165
  reviews it. The apps stay English only.
- **Design canvas:** a Pawly Business Website design Artifact (private to the owner until shared). Each page
  has a row: the desktop page, then tablet, phone and Bangla phone boards that import it.

## UX research (KAN-205, `/research`)

The kit for testing the three apps with real people before they are built. The brief is `design/SPEC-ux-research.md`.

- **Round 0 (done):** automated checks render all 82 phone screens at iPhone SE size and measure tap targets, small text,
  text cut off and unnamed controls. With an expert walkthrough, they found 23 tap targets under 24 px (WCAG 2.2 AA) and
  vaccine stamps at 7–9 px. Both are fixed in 9 artboards; the check now finds 0. Rerun it from the page after any design change.
- **Round 1 (to run):** the plan for 8 pet parents, 6 vets and 6 pet shop owners, screeners and invitations in English and
  Bangla, consent, task scripts that link into the prototype, SEQ and SUS, and a 12-question wording survey.
- **In the session:** the survey and the session log save in the browser and export CSV or JSON. The log ranks issues by
  people × severity, and note-takers can merge their files.

| Path | What it is |
| --- | --- |
| `src/kit/research/data.ts` | Plan, screeners, scripts, survey and the Round 0 findings |
| `src/kit/research/checks.ts` | The pre-test checks; saved runs in `audit-snapshots.json` |

## Store assets (KAN-206, `/store`)

App Store and Google Play assets for Pawly, Pawly Vet and Pawly Seller. The brief is `design/SPEC-store-assets.md`.

- **Screenshots:** 6 per app, store and language (72 in all): the real prototype screen in its phone under an English or
  Bangla caption. App Store 1320 × 2868, Google Play 1080 × 1920, exported as 24-bit PNG with no alpha.
- **App icons:** one family on three grounds (pine; cream with a plus badge; marigold with a bag badge): App Store 1024,
  iOS dark and tinted, Play 512, Android adaptive and themed layers at 432, and the SVG layers.
- **Feature graphics:** 1024 × 500 per app and language, with the play-button zone kept clear.
- **Preview videos:** a ~23 s storyboard per app that plays as an animatic and exports as MP4 (886 × 1920 for the App
  Store, 1920 × 1080 for YouTube), H.264 at 30 fps with silent AAC. Apple needs the final cut captured from the release build.
- **Download all** builds one zip per app with every file in both languages plus `listing.txt`. Exports need Chrome or Edge.
- Decided: the screens stay English (Bangla is for the store listing), and the apps are phone only at launch, so there
  are no iPad screenshots.

## Marketing kit (KAN-207, `/marketing`)

Reusable marketing templates in English and Bangla. The brief is `design/SPEC-marketing-kit.md`.

- **24 templates:** feed post, Instagram portrait, story, TikTok cover, Facebook cover, link ad; seven Google Display
  sizes; waitlist and launch banners (hero, square, story); A5 leaflets and A4 one-pagers for vets and sellers; the
  business card.
- **Edit in the page:** copy, photo, illustration and one of four AA-checked themes. Text is measured and wrapped, and
  the editor lists anything that no longer fits. Guides show safe zones, trim and the safe area.
- **Exports:** SVG with live text (Figma), PNG at the exact size (print at 300 dpi with bleed), PDF from
  `/marketing/print/<id>` (Canva and printers, crop marks optional), zips per template, group or the whole kit, and a
  brand-kit zip.
- Placeholders: store badges, QR codes, contact details, commissions and payout minimums. The files still need importing
  into the team's Figma or Canva.

## Messages (KAN-208, `/messages`)

Every message Pawly sends. The brief is `design/SPEC-messages.md`.

- **16 transactional emails** for Pawly, Pawly Vet and Pawly Seller: sign-up code, password reset and security alerts,
  receipts, refunds, bookings, Pet Plus, verification results and payouts. Email-safe HTML (tables, inline styles,
  600 px, Outlook buttons, hidden preheader, light and dark) plus plain text, previewed on desktop and phone.
- **SMS and push wording** in English and Bangla for 28 events, with the guidelines, quiet hours, caps and deep links.
  Every message is counted with sample and longest values: GSM-7 / UCS-2 parts for SMS, character budgets for push.
- **Character checker** marks the characters that force UCS-2 and swaps smart punctuation for safe characters.
- **Inbox item styles:** one row for every app, 10 categories, every state, and the list's loading, error and empty states.
- **Handoff:** one zip for the notification providers story with templates, variables, sample data, catalogues (JSON,
  CSV), guidelines and email logos.
- Emails are English only; the Bangla push and SMS copy is a first draft for KAN-165.

## Design system (`/design-system`)

The Moss & Marigold foundations (Jira KAN-94), shared by the mobile app, the admin panel and the website:

- **Downloads:** a full design kit zip plus separate zips for logos, app icon sources, icons, illustrations and tokens. The logo, app icons and illustrations also export as PNG at any size, and one button builds the Expo icon set (`icon.png`, `adaptive-icon.png`, `monochrome-icon.png`, `splash-icon.png`, `favicon.png`).
- **Brand:** voice and tone, logo usage, the app icon and splash rules.
- **Colour:** light and dark semantic tokens, plus a WCAG 2.1 AA contrast table. All 92 required pairs pass.
- **Layout:** the type scale for mobile and web, then spacing, radius, elevation, grid and breakpoints. The app is English only.
- **Icons:** 116 line icons in 8 groups, searchable, with copyable React / React Native / sprite code and SVG or PNG export in any brand colour.
- **Illustrations:** six pets: dog, cat, bird, rabbit, fish and other.
- **Components:** every core component in every state (default, pressed, focus, disabled, error and loading). Each has copyable usage code, and the gallery has a Light / Dark switch.

| Path | What it is |
| --- | --- |
| `tokens/pawly.tokens.json` | The token source (W3C design-token format). Edit this file. |
| `scripts/build-tokens.mjs` | Builds `tokens/dist/`: `variables.css`, `expo.json`, `tailwind.json`, `tailwind-v4.css` and `contrast.json`. It fails if a required pair drops below AA. |
| `design/icons/icons.json` | The icon source. |
| `scripts/build-icons.mjs` | Builds `src/design-system/icons.generated.ts`, `public/design-system/icons/*.svg` and the `pawly-icons.svg` sprite. |
| `scripts/build-kit.mjs` | Derives the app-icon SVGs (`public/design-system/app-icon/`), writes `pawly-icons.json` and packs the download zips into `public/design-system/downloads/` (git-ignored). |
| `src/design-system/` | React components, `<Icon>`, `SPECIES` and the component gallery. |
| `public/tokens/`, `public/design-system/` | Downloadable copies for the Expo and admin teams. |
| `design/SPEC-design-system.md` | Names, ownership and rules. |

All three run before `npm run dev` and `npm run build`. Run them on their own with `npm run design-system`.

## User flows (`/flows`)

Jira KAN-95: every core journey, mapped before high-fidelity design. There are 23 flows across the pet parent, vet, seller and admin. Each flow page has:

- a **flow diagram**, laid out automatically with dagre. Bold lines are the main path and dashed red lines are failures. Click any node to open it in the prototype.
- a **clickable lo-fi prototype**:
  - Tap the hotspots to move between screens.
  - Decisions ask you to pick a branch, and system and third-party steps play automatically.
  - Press **H** to show every hotspot, **R** to restart, and **←** to go back.
- the **wireframes**, each with its purpose and design notes for developers.
- the **open questions**, each tagged with the build ticket and owner it belongs to. `/flows/questions` lists them all by ticket, with a "Copy as Jira comment" button. When a question is answered, add a `decision` (answer, who, date) to it in the data file. It then shows as Decided and drops out of the open counts.

| Path | What it is |
| --- | --- |
| `src/flows/types.ts` | The data contract: wireframe blocks, node kinds, edges and questions |
| `src/flows/data/*.ts` | One `Flow[]` per group: `parent-core`, `parent-commerce`, `vet`, `seller-admin` |
| `src/flows/validate.ts` | Consistency checks. Every hotspot needs a matching edge, so the diagram and the prototype can't disagree. Problems show on `/flows` in dev and fail `next build`. |
| `scripts/check-flows.mjs` | `node scripts/check-flows.mjs [id-prefix]` validates the data without starting Next |
| `src/flows/Wireframe.tsx`, `Prototype.tsx`, `FlowDiagram.tsx` | The renderers |
| `design/SPEC-flows.md` | The authoring brief: personas, product facts from the tickets, and the ticket map |

## Flows

1. **Welcome, free trial & account** — one welcome screen, a “Learn more” tour, the 15-day Pet Plus trial, two-step sign-up (email OTP, phone, username, password, captcha, country + state) and log-in.
2. **Add a pet** — all pet categories, basics (name and breed required; age, photo, gender, weight optional), health info (vaccines, injuries, diseases, allergies, note), her daily rhythm, and “Add another pet”.
3. **Daily care** — the dashboard (date strip, record alerts, day ring, “Add routine”, log drawer), the log drawer with 😿 on missed entries, add routine, meal logging, Quick log, inbox, routine editor, journal with predictions, health records, your pets.
4. **Sense AI & vet care** — Sense, Ask Sense, vets as a list and a map, the vet profile, Review and pay, the confirmation, the waiting room, the chat consult and its video option, the summary with prescription and follow-up, and Rate the consult.
5. **Shop**, 6. **Account & membership** (Free and Pet Plus).

## How it's built

```
design/dc/*.dc.html      The design-canvas artboards (source of truth for every screen)
design/SPEC*.md          Design specs (v3 = Pawly rename + MVP requirements)
scripts/convert-dc.mjs   Converts the artboards into React components
src/screens/*.jsx        Generated screens (do not edit by hand)
src/proto/registry.ts    Screen titles, flows, demo notes and the guided-tour script
src/proto/Player.tsx     The presenter (frame, sidebar, notes, tour, shortcuts)
src/app/page.tsx         The showcase home page
public/brand/            Pawly logo and app icon
public/photos/           Unsplash photos used by the screens
```

`npm run dev` and `npm run build` regenerate `src/screens` from `design/dc` first, so a design
change only needs the artboard file updated. To add a screen: drop its `.dc.html` into
`design/dc`, then add an entry to `SCREEN_LIST` and a flow in `src/proto/registry.ts`.

## Notes

- Concept prototype: names, prices (BDT ৳), vets and orders are sample data.
- Photos come from Unsplash under its free licence — see `design-assets/PHOTO-CREDITS.md`.
  People pictured are stock models standing in for personas; replace them before launch.
- Fonts (Bricolage Grotesque, Instrument Sans, DM Mono) are self-hosted by
  `next/font`, so the demo works without internet once built.
