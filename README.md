# Tend — clickable prototype

A Next.js showcase for **Tend**, a pet-care app concept for Bangladesh: pet profiles, daily
care routines, Sense (AI guidance), live vet consults, a pet shop and a subscription. Every
one of the 31 designed screens is live and clickable, ready to demo on a laptop, a projector
or a phone.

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
| Esc | Leave present mode / close the screen list |

On a phone the prototype switches to a compact layout with the screen filling the display.

## How it's built

```
design/dc/*.dc.html      The design-canvas artboards (source of truth for every screen)
scripts/convert-dc.mjs   Converts the artboards into React components
src/screens/*.jsx        Generated screens (do not edit by hand)
src/proto/registry.ts    Screen titles, flows, demo notes and the guided-tour script
src/proto/Player.tsx     The presenter (frame, sidebar, notes, tour, shortcuts)
src/app/page.tsx         The showcase home page
public/photos/           Unsplash photos used by the screens
```

`npm run dev` and `npm run build` regenerate `src/screens` from `design/dc` first, so a design
change only needs the artboard file updated. To add a screen: drop its `.dc.html` into
`design/dc`, then add an entry to `SCREEN_LIST` and a flow in `src/proto/registry.ts`.

## Notes

- Concept prototype: names, prices (BDT ৳), vets and orders are sample data.
- Photos come from Unsplash under its free licence — see `design-assets/PHOTO-CREDITS.md`.
  People pictured are stock models standing in for personas; replace them before launch.
- Fonts (Bricolage Grotesque, Instrument Sans, DM Mono, Noto Sans Bengali) are self-hosted by
  `next/font`, so the demo works without internet once built.
