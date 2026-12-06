# Pawly — clickable prototype

A Next.js showcase for **Pawly**, a pet-care app for Bangladesh: a 15-day free trial, pet
profiles, a dashboard with date-based records and record alerts, Sense (AI guidance), live vet
consults, a pet shop and a subscription. Every one of the 37 designed screens is live and
clickable, ready to demo on a laptop, a projector or a phone.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

- **Home (`/`)** — the showcase: hero, feature stories, every flow as live thumbnails, and the design language.
- **Prototype (`/prototype/<screen>`)** — the presenter: phone frame, screen list, notes and the guided tour.
  - `/prototype/welcome?tour=1` starts the 24-step guided demo.
  - add `?present=1` to start in present mode.

### Presenter shortcuts

| Key | Action |
| --- | --- |
| ← → | Previous / next screen (or tour step) |
| T | Start / end the guided tour |
| H | Highlight everything tappable (tapping an empty spot flashes them too) |
| P | Present mode — only the phone |
| F | Fullscreen |
| I | Inspect CSS (developer mode) |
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

1. **Welcome, free trial & account** — one welcome screen, a “Learn more” tour, the 15-day trial / subscription page, two-step sign-up (email OTP, phone, username, password, captcha, country + state) and log-in.
2. **Add a pet** — all pet categories, basics (name and breed required; age, photo, gender, weight optional), health info (vaccines, injuries, diseases, allergies, note) and “Add another pet”.
3. **Daily care** — the dashboard (date strip, record alerts, day ring, “Add routine”, log drawer), the log drawer with 😿 on missed entries, add routine, meal logging, inbox, routine editor, journal, health records, your pets.
4. **Sense AI & vet care**, 5. **Shop**, 6. **Account & membership**.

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
