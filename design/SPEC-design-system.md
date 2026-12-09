# Pawly design system — build contract (KAN-94)

Ticket KAN-94 "Design system and brand foundations". Published on the demo site at `/design-system`
(the team's single place for final designs, per the Confluence UI/UX Design Plan). Brand: Moss & Marigold,
calm and warm; tone gentle, practical, never alarming; WCAG 2.1 AA; large touch targets (≥44px);
screen-reader labels; the app is English only (decided Dec 2026; no Bangla UI). Prices stay in Taka (৳); the brand fonts lack the glyph, so web stacks fall back to Noto Sans Bengali (sized to match) and native apps use the platform font.

Existing visual language to codify (read these for real values): `design/SPEC.md` (palette, people),
`design/SPEC-v3-pawly.md` (brand, logo), `design/dc/Main.dc.html` (design-language board),
`design/dc/Today.dc.html`, `design/dc/OnboardBasics.dc.html`, `design/dc/AddRoutine.dc.html` (real components),
`public/brand/*.svg` (logo, icon; logo toe-bean colours coral #F26A44, marigold #F5B53F, sky #48BFE3, lilac #A897F7, cream #FBF3E2).

## Ownership (do not edit files you don't own)
- **Tokens** — `tokens/pawly.tokens.json` (source, W3C DTCG: `$type`, `$value`, `$description`), `scripts/build-tokens.mjs`,
  generated `tokens/dist/{expo.json,tailwind.json,variables.css,contrast.json}` + copies of those and the source in `public/tokens/`,
  `tokens/README.md`, and the `"tokens"` npm script in package.json (only this owner edits package.json).
- **Icons & illustrations** — `design/icons/icons.json` (source), `scripts/build-icons.mjs`, generated `src/design-system/icons.generated.ts`,
  `src/design-system/icons.tsx` (`Icon` component + `ICON_NAMES` + `ICON_GROUPS`), `public/design-system/icons/*.svg`,
  `public/design-system/pawly-icons.svg` (sprite), `public/design-system/species/{dog,cat,bird,rabbit,fish,other}.svg`, `src/design-system/species.ts`.
- **Components** — `src/design-system/components/*` and `src/design-system/ComponentGallery.tsx` (+ its CSS module).
- **Coordinator** — `src/app/design-system/*`, navigation, README, final integration.

## CSS variables (exact names — components must use these; tokens must emit these)
Light values on `:root, [data-theme="light"]`; dark ("for later") on `[data-theme="dark"]`.
Semantic colour:
`--pw-bg-canvas --pw-bg-surface --pw-bg-raised --pw-bg-sunken --pw-bg-inverse`
`--pw-text-primary --pw-text-secondary --pw-text-inverse --pw-text-on-accent --pw-text-danger --pw-text-link`
`--pw-border-subtle --pw-border-strong --pw-border-focus`
`--pw-accent-care --pw-accent-care-soft --pw-accent-ai --pw-accent-ai-soft --pw-accent-success --pw-accent-success-soft`
`--pw-danger --pw-danger-soft`
`--pw-action-primary-bg --pw-action-primary-fg --pw-action-accent-bg --pw-action-accent-fg --pw-action-disabled-bg --pw-action-disabled-fg`
`--pw-overlay`
Brand (raw, theme-independent): `--pw-brand-pine-ink #10261F --pw-brand-pine #1D3B30 --pw-brand-moss #2F5A47 --pw-brand-sage #E8ECE4
--pw-brand-paper #FFFFFF --pw-brand-marigold #F3B33D --pw-brand-marigold-20 #FBE7BC --pw-brand-lilac #C3B4F4 --pw-brand-lilac-20 #ECE7FC
--pw-brand-persimmon #C2441F --pw-brand-persimmon-20 (soft) --pw-brand-lichen #4F5E57 --pw-brand-hairline #E3E8DF
--pw-brand-hairline-strong #C9D2C5 --pw-brand-coral #F26A44 --pw-brand-sky #48BFE3 --pw-brand-cream #FBF3E2`
Fonts: `--pw-font-display --pw-font-body --pw-font-mono` (literal family stacks; the site maps them to next/font).
Type (mobile scale): `--pw-type-<style>-size|-line|-weight|-tracking` for styles
`display-xl (40/44 800) display (34/36 750) title (28/32 700) headline (22/26 700) title-sm (17/24 600) body (15/22 400)
body-sm (13/18 400) label (11/16 500, mono, uppercase, +0.12em) caption (12/16 400)`. A web scale lives in the JSON only.
Space: `--pw-space-0 2 4 6 8 10 12 16 20 24 32 40 48 56 64 80` (name = px). Radius: `--pw-radius-xs 6 sm 10 md 14 lg 20 xl 26 2xl 32 pill 999px`.
Elevation: `--pw-shadow-1` (cards) `-2` (raised) `-3` (floating dock/FAB) `-4` (sheets/dialogs). Motion: `--pw-duration-fast 150ms base 220ms slow 320ms`,
`--pw-ease-standard cubic-bezier(.2,.8,.2,1)`. Focus ring: 2px `--pw-border-focus` with 2px offset.

## Icon names the components rely on (must exist; 24×24, stroke 1.8, round caps, currentColor)
today journal sense vets shop bell plus minus check close chevron-left chevron-right chevron-down chevron-up search paw heart alert info
calendar clock user settings food water litter play pill syringe video mic camera star shield send edit share bag truck refresh doc
filter sort eye eye-off lock mail phone globe location trash more spinner
`<Icon name="paw" size={24} />` from `@/design-system/icons` (accessible: `aria-hidden` unless a `label` prop is given).

## Components (React + CSS modules, `'use client'` where stateful, no new dependencies)
Button (variants primary=Pine Ink, accent=Marigold, secondary=outline, ghost, danger; sizes lg 56 / md 48 / sm 36; states default,
pressed, focus, disabled, loading; icon left/right; full-width) · TextField (label, placeholder, helper, prefix e.g. +880, trailing icon;
states default, focus, filled, error, disabled, loading) · Select (closed field, open listbox with options, selected, disabled, error) ·
Chip (filter / choice / input; default, selected, pressed, disabled; optional icon/count) · Card (surface, photo, Sense/AI lilac,
record alert persimmon, stat; pressed + loading) · ListRow (leading avatar/icon, title, subtitle, trailing value / chevron / switch;
pressed, disabled) · Switch · Tabs (segmented control + underline tabs) · BottomNav (floating dock, 5 items, active pill, badge) ·
Sheet (bottom sheet: handle, title, body, actions) · Dialog (title, body, primary + secondary/destructive actions) · Toast (success,
error, info, with action) · EmptyState (species illustration, title, text, CTA) · Skeleton (row, card; shimmer, respects reduced motion).
Every component: visible focus state, ≥44px touch targets, works with long English strings (wraps, never truncates labels).
