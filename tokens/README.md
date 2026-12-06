# Pawly design tokens

The single source for Pawly's colour, type, spacing, radius, elevation, grid and motion (KAN-94, "Moss & Marigold").
The web app, the **mobile app (Imtious)** and the **admin app (Azmir)** all read these tokens, so a change here reaches all three.
Don't copy hex values into code. Use the tokens.

## Files

| File | What it is |
| --- | --- |
| `pawly.tokens.json` | **Source of truth.** W3C Design Tokens (DTCG) format: `$type`, `$value`, `$description`, `{alias}` references. Edit this file only. |
| `../scripts/build-tokens.mjs` | Build script (plain Node, no dependencies). Run it with `npm run tokens`. |
| `dist/variables.css` | Every `--pw-*` CSS custom property. Brand and light colours are on `:root, [data-theme="light"]`, dark colours on `[data-theme="dark"]`, and type, space, radius, shadow, motion and fonts on `:root`. Bangla adjustments are under `:lang(bn)`. |
| `dist/expo.json` | React Native / Expo theme: `colors.light` / `colors.dark` (camelCase), `brand`, `fonts` (expo-google-fonts face names), `typography`, `typographyBn`, `typographyWeb`, `spacing`, `radius`, `shadows.light` / `shadows.dark` (RN shadow props + Android `elevation`), `grid`, `breakpoints`, `motion`. All numbers are dp. |
| `dist/tailwind.json` | Tailwind v3 `theme.extend` object. |
| `dist/tailwind-v4.css` | Tailwind v4 `@theme` blocks. It imports `variables.css` itself. |
| `dist/contrast.json` | WCAG 2.1 contrast report for every meaningful text/UI pair in both themes. |

`npm run tokens` also copies the five `dist/` files and the source JSON to `public/tokens/`, so the site serves them at `/tokens/<file>`.
**Commit `dist/` and `public/tokens/` with every token change.** The other teams consume the built files.

## Naming

- **CSS variables:** `--pw-<group>-<name>`. The semantic path after the theme becomes the variable name: `color.light.bg.canvas` gives `--pw-bg-canvas`, and `color.light.action.primary-bg` gives `--pw-action-primary-bg`.
- **Brand vs semantic.** `--pw-brand-*` is the raw palette, the same in every theme. Components use **semantic** tokens only (`--pw-bg-*`, `--pw-text-*`, `--pw-border-*`, `--pw-accent-*`, `--pw-danger*`, `--pw-action-*`, `--pw-overlay`), so that dark mode works.
- **Expo:** the same semantic names in camelCase: `--pw-text-on-accent` is `colors.light.textOnAccent`, and `--pw-brand-pine-ink` is `brand.pineInk`.
- **Tailwind:** everything is namespaced `pw-` so nothing collides with Tailwind defaults, and the class mirrors the variable name:
  `bg-pw-bg-canvas`, `text-pw-text-secondary`, `border-pw-border-strong`, `bg-pw-brand-marigold`, `text-pw-body` (type style), `font-pw-display`,
  `p-pw-16`, `gap-pw-12`, `rounded-pw-lg`, `shadow-pw-3`, `duration-pw-base`, `ease-pw-standard`, `max-w-pw-web`. Breakpoints: `tablet:` (600), `web:` (1024), `wide:` (1440).
- **Scales:** space names are the px value (`--pw-space-16` = 16px). The type styles are `display-xl display title headline title-sm body body-sm label caption`. The mobile scale is in CSS variables, and the web scale is in the JSON and Tailwind as `text-pw-web-*`.

## Plain CSS

```html
<link rel="stylesheet" href="/tokens/variables.css">
<html lang="en" data-theme="light"> <!-- dark is "for later": data-theme="dark" -->
```

```css
.card  { background: var(--pw-bg-surface); color: var(--pw-text-primary); border-radius: var(--pw-radius-lg); box-shadow: var(--pw-shadow-1); }
.title { font: var(--pw-type-title-weight) var(--pw-type-title-size)/var(--pw-type-title-line) var(--pw-type-title-family); letter-spacing: var(--pw-type-title-tracking); }
.btn:focus-visible { outline: 2px solid var(--pw-border-focus); outline-offset: 2px; }
```

Switch theme with `document.documentElement.dataset.theme = 'dark'`. You can also put `data-theme` on a subtree. The web app may point `--pw-font-*` at its `next/font` variables.

## Tailwind v3

```js
// tailwind.config.js. Also load tokens/dist/variables.css in your global CSS.
module.exports = {
  theme: { extend: require('./tokens/dist/tailwind.json') },
};
```

Semantic colours are `var(--pw-…)`, so they follow `data-theme`. Because of that, opacity modifiers like `/50` only work on the hex `pw-brand-*` colours.
Add `uppercase` yourself with `text-pw-label`, because a font-size entry can't set text-transform.

## Tailwind v4

```css
/* app/globals.css */
@import "tailwindcss";
@import "../tokens/dist/tailwind-v4.css"; /* brings variables.css with it */
```

Theme-aware values (semantic colours, fonts, the mobile type scale, shadows) are declared with `@theme inline`, so they follow `data-theme` and `:lang(bn)`.

## Expo / React Native

```bash
npx expo install expo-font @expo-google-fonts/bricolage-grotesque @expo-google-fonts/instrument-sans @expo-google-fonts/dm-mono @expo-google-fonts/noto-sans-bengali
```

```tsx
import { Text, View, useColorScheme } from 'react-native';
import { useFonts } from 'expo-font';
import { BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { InstrumentSans_400Regular, InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans';
import { DMMono_500Medium } from '@expo-google-fonts/dm-mono';
import { NotoSansBengali_400Regular, NotoSansBengali_500Medium, NotoSansBengali_600SemiBold, NotoSansBengali_700Bold, NotoSansBengali_800ExtraBold } from '@expo-google-fonts/noto-sans-bengali';
import tokens from './tokens/expo.json'; // copy of tokens/dist/expo.json

export function usePawlyTheme() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light'; // dark is "for later": hard-code 'light' until it is designed
  return { ...tokens, colors: tokens.colors[scheme], shadows: tokens.shadows[scheme] };
}

export default function App() {
  const [loaded] = useFonts({ // every face listed in tokens.fonts.required
    BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold, InstrumentSans_400Regular, InstrumentSans_600SemiBold, DMMono_500Medium,
    NotoSansBengali_400Regular, NotoSansBengali_500Medium, NotoSansBengali_600SemiBold, NotoSansBengali_700Bold, NotoSansBengali_800ExtraBold,
  });
  const t = usePawlyTheme();
  if (!loaded) return null;
  return (
    <View style={[{ backgroundColor: t.colors.bgSurface, borderRadius: t.radius.lg, padding: t.spacing[16] }, t.shadows[1]]}>
      <Text style={[t.typography.title, { color: t.colors.textPrimary }]}>Mishti</Text>
      <Text style={[t.typographyBn.body, { color: t.colors.textSecondary }]}>আজকের রুটিন</Text>
    </View>
  );
}
```

- Typography styles have **no `fontWeight`** on purpose. Each weight is its own font file, named in `fontFamily`, and setting `fontWeight` on a custom font breaks it on Android. Display weight 750 uses the 800 face.
- Use `typographyBn` for Bangla strings: Noto Sans Bengali, taller lines, no tracking, no uppercase.
- `shadows[n]` is the iOS `shadow*` props plus Android `elevation`. Spread it into a style.

## Bangla

All Latin stacks fall back to Noto Sans Bengali, so mixed strings and the ৳ glyph always render. Under `lang="bn"`, `variables.css` raises every `--pw-type-*-line` to at least 1.5× the size (1.3× for display styles) and sets tracking to 0. Test every layout with long Bangla strings.

## Contrast (`dist/contrast.json`)

Each row has `{ theme, fg, bg, fgHex, bgHex, ratio, use, required, pass, level, enforced, context, note? }`.

- `use` is `"text"` (needs 4.5:1), `"large-text"` (3:1) or `"ui"` (3:1, WCAG 1.4.11). `required` is that minimum ratio.
- `ratio` is truncated (not rounded) to 2 decimals, so a printed 4.50 is never really 4.497.
- `enforced: false` rows are informational: disabled controls, which WCAG exempts, plus decorative uses and pairs to avoid. They carry a `note`.
- The build fails (exit 1, and `public/tokens` is not updated) if any enforced pair fails.

Values adjusted so that every enforced pair passes:

| Token | Value | Why |
| --- | --- | --- |
| `--pw-text-danger` (light) | `brand.persimmon-deep` #B23D1B | Persimmon #C2441F is only 4.23:1 on sage. The deeper shade is 4.90:1 on canvas and 4.68:1 on `danger-soft`. Persimmon stays the fill, icon and large-text colour. |
| `--pw-border-strong` (light) | `brand.stone` #74827B | The artboards' outline grey #8C9A93 is 2.93:1 on paper and hairline-strong #C9D2C5 is 1.55:1. Stone is 4.02:1 on surface and 3.36:1 on canvas. |
| `--pw-text-danger`, `--pw-danger` (dark) | `brand.persimmon-light` #F98A66 | Persimmon is 2.40:1 on pine. The lighter shade is 5.14:1 on raised and 6.71:1 on surface. |
| `--pw-danger-soft` (light) | `brand.persimmon-20` #F8E1D8 | Picked light enough for `text-danger` (4.68:1). |

## Usage rules the tokens can't enforce

- **Marigold** (`accent-care`) is a fill, never a line or the only cue. It is 1.85:1 on paper. Text on it is `text-on-accent`.
- **Lilac** (`accent-ai`) is for Sense AI only. All text on lilac is `text-on-accent`, because `text-secondary` is 3.63:1 there.
- **Persimmon** (`danger`) is only for overdue, missed and destructive states.
- **Destructive button:** `danger` background with an `action-primary-fg` label (5.07:1 light, 6.71:1 dark).
- **Focus ring:** 2px `--pw-border-focus` with a 2px offset. On `bg-inverse` (the light-theme dock), draw the ring in `accent-care`.
- `border-subtle` is decorative. Inputs and outline controls use `border-strong`.
- Touch targets are at least 44px. Motion honours `prefers-reduced-motion`.

## Changing a token

1. Edit `tokens/pawly.tokens.json`. Keep `color.light` and `color.dark` key-for-key identical; the build checks this.
2. Run `npm run tokens`. It checks aliases, the contract variable list in `design/SPEC-design-system.md`, and contrast.
3. Commit the source, `tokens/dist/` and `public/tokens/` together. Tell the mobile and admin teams if a name changed.
