// Builds the downloadable design kit for /design-system.
//
// Reads the brand files, icons, illustrations and tokens (run build-tokens and build-icons first) and writes:
//   public/design-system/app-icon/*.svg          Expo / store icon sources derived from public/brand/pawly-icon.svg
//   public/design-system/pawly-icons.json        { name: { group, svg } } for any platform
//   public/design-system/downloads/*.zip         The kits (git-ignored, rebuilt before dev and build)
//   src/design-system/kit.generated.json         File sizes and counts shown on the page
//
// Run: node scripts/build-kit.mjs   (also runs in predev / prebuild)

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createZip } from '../src/design-system/zip.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const p = (...parts) => join(ROOT, ...parts);
// Normalise line endings so the kits are identical on Windows and Linux checkouts.
const text = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const list = (dir, ext) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .sort();

/* ---------- app icon sources ---------- */

const master = text(p('public/brand/pawly-icon.svg'));
const defs = master.match(/<defs>[\s\S]*?<\/defs>/)?.[0];
const pawStart = master.indexOf('<g transform="translate(256 256)');
const paw = pawStart >= 0 ? master.slice(pawStart, master.lastIndexOf('</svg>')).trim() : '';
if (!defs || !paw) {
  console.error('build-kit: could not find the gradient <defs> or the paw group in public/brand/pawly-icon.svg');
  process.exit(1);
}

const svg = (body, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="1024" height="1024"${label ? ` role="img" aria-label="${label}"` : ''}>${body}</svg>\n`;
// The paw reaches ~170 units from the centre; the adaptive-icon safe zone is a 66/108 circle (r ≈ 156), so shrink it to r ≈ 145.
const safePaw = `<g transform="translate(256 256) scale(0.85) translate(-256 -256)">${paw}</g>`;
const background = `${defs}<rect width="512" height="512" fill="url(#bg)"/><rect width="512" height="512" fill="url(#glow)"/>`;

const APP_ICON = {
  'icon.svg': {
    svg: svg(background + paw, 'Pawly app icon'),
    use: 'Store and Expo `icon`: 1024 × 1024, square, no transparency. iOS and Android apply the corner mask.',
  },
  'adaptive-foreground.svg': {
    svg: svg(safePaw),
    use: 'Android adaptive icon foreground: transparent, paw inside the 66% safe zone.',
  },
  'adaptive-background.svg': {
    svg: svg(background),
    use: 'Android adaptive icon background (or use the solid colour #1D3B30).',
  },
  'monochrome.svg': {
    svg: svg(safePaw.replace(/fill="#[0-9a-fA-F]{3,8}"/g, 'fill="#000000"')),
    use: 'Android 13+ themed icon: one colour on transparent; the system tints it.',
  },
  'splash-icon.svg': {
    svg: master.replace('width="512" height="512"', 'width="1024" height="1024"'),
    use: 'Splash image: the rounded tile, centred on Pine Ink #10261F.',
  },
  'favicon.svg': {
    svg: master,
    use: 'Web favicon and marketing: the rounded tile.',
  },
};

const appIconDir = p('public/design-system/app-icon');
mkdirSync(appIconDir, { recursive: true });
for (const [file, { svg: body }] of Object.entries(APP_ICON)) writeFileSync(join(appIconDir, file), body);

/* ---------- icons JSON ---------- */

const iconSource = JSON.parse(text(p('design/icons/icons.json')));
const iconFiles = list(p('public/design-system/icons'), '.svg');
const iconJson = {};
for (const file of iconFiles) {
  const name = file.replace(/\.svg$/, '');
  iconJson[name] = { group: iconSource[name]?.group ?? 'other', svg: text(p('public/design-system/icons', file)).trim() };
}
writeFileSync(p('public/design-system/pawly-icons.json'), JSON.stringify(iconJson, null, 2) + '\n');

/* ---------- kit contents ---------- */

const brandFiles = ['pawly-logo.svg', 'pawly-logo-dark.svg', 'pawly-icon.svg'];
const speciesFiles = list(p('public/design-system/species'), '.svg');
const tokenFiles = ['pawly.tokens.json', 'variables.css', 'tailwind.json', 'tailwind-v4.css', 'expo.json', 'contrast.json'];

const logos = brandFiles.map((f) => ({ name: f, data: text(p('public/brand', f)) }));
const appIcon = Object.entries(APP_ICON).map(([f, { svg: body }]) => ({ name: f, data: body }));
const icons = [
  ...iconFiles.map((f) => ({ name: `svg/${f}`, data: text(p('public/design-system/icons', f)) })),
  { name: 'pawly-icons.svg', data: text(p('public/design-system/pawly-icons.svg')) },
  { name: 'pawly-icons.json', data: JSON.stringify(iconJson, null, 2) + '\n' },
];
const illustrations = speciesFiles.map((f) => ({ name: f, data: text(p('public/design-system/species', f)) }));
const tokens = [
  ...tokenFiles.map((f) => ({ name: f, data: text(p('public/tokens', f)) })),
  { name: 'README.md', data: text(p('tokens/README.md')) },
];

const README = `# Pawly design kit — Moss & Marigold v1.0

Everything on https://tend-chi-nine.vercel.app/design-system, packaged for developers.
English only. Prices are in Taka (৳); the ৳ glyph isn't in the brand fonts, so it uses the system fallback.

## What's inside

| Folder | Contents |
| --- | --- |
| \`logo/\` | \`pawly-logo.svg\` (on light), \`pawly-logo-dark.svg\` (on dark), \`pawly-icon.svg\` (rounded tile) |
| \`app-icon/\` | Expo and store icon sources: ${Object.keys(APP_ICON).map((f) => `\`${f}\``).join(', ')} |
| \`icons/\` | ${iconFiles.length} line icons: \`svg/<name>.svg\`, the \`pawly-icons.svg\` sprite and \`pawly-icons.json\` |
| \`illustrations/\` | Species art: ${speciesFiles.map((f) => f.replace('.svg', '')).join(', ')} (160 × 160) |
| \`tokens/\` | \`pawly.tokens.json\` (source) and its exports: CSS variables, Tailwind v3/v4, Expo, contrast report |

PNG versions of the logo, app icon set and illustrations can be exported at any size from the
design-system page (Downloads section). The Expo icon set button produces \`icon.png\`,
\`adaptive-icon.png\`, \`monochrome-icon.png\`, \`splash-icon.png\` and \`favicon.png\` ready for \`assets/\`.

## App icon (Expo app.json)

${Object.entries(APP_ICON)
  .map(([f, { use }]) => `- \`${f}\` — ${use}`)
  .join('\n')}

\`\`\`json
{
  "expo": {
    "icon": "./assets/icon.png",
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "monochromeImage": "./assets/monochrome-icon.png",
        "backgroundColor": "#1D3B30"
      }
    },
    "web": { "favicon": "./assets/favicon.png" },
    "plugins": [
      ["expo-splash-screen", {
        "image": "./assets/splash-icon.png",
        "imageWidth": 176,
        "backgroundColor": "#10261F",
        "dark": { "backgroundColor": "#0B1813" }
      }]
    ]
  }
}
\`\`\`

## Fonts (Google Fonts, OFL)

| Role | Family | Expo package |
| --- | --- | --- |
| Display: names, titles, big numbers | Bricolage Grotesque | \`@expo-google-fonts/bricolage-grotesque\` |
| Body and UI | Instrument Sans | \`@expo-google-fonts/instrument-sans\` |
| Data: times, doses, IDs | DM Mono | \`@expo-google-fonts/dm-mono\` |

## Icons

24 × 24 grid, 1.8 stroke, round caps and joins, \`stroke="currentColor"\`, so they take the text colour.

- Web (React): \`<Icon name="paw" />\` from the Pawly web app, or inline \`svg/paw.svg\`.
- Sprite: \`<svg width="24" height="24"><use href="pawly-icons.svg#pw-paw"/></svg>\`
- React Native: \`<SvgXml xml={icons.paw.svg} width={24} height={24} color={c.textPrimary} />\` (react-native-svg, with \`pawly-icons.json\`).
- Decorative icons get \`aria-hidden\`; icons that carry meaning need a label.

## Tokens

See \`tokens/README.md\`. Short version:

- Web: \`@import "tokens/variables.css";\` then \`color: var(--pw-text-primary)\`. Dark mode: \`<html data-theme="dark">\`.
- Tailwind v3: \`theme: { extend: require('./tokens/tailwind.json') }\`. Tailwind v4: \`@import "./tokens/tailwind-v4.css";\`
- Expo: \`import theme from './tokens/expo.json'\`, then \`theme.colors[scheme].textPrimary\`, \`theme.typography.body\`.

Edit \`pawly.tokens.json\` in the repo, never the exports; \`npm run design-system\` rebuilds everything.
`;

const KITS = {
  'pawly-design-kit.zip': [
    { name: 'README.md', data: README },
    ...logos.map((e) => ({ ...e, name: `logo/${e.name}` })),
    ...appIcon.map((e) => ({ ...e, name: `app-icon/${e.name}` })),
    ...icons.map((e) => ({ ...e, name: `icons/${e.name}` })),
    ...illustrations.map((e) => ({ ...e, name: `illustrations/${e.name}` })),
    ...tokens.map((e) => ({ ...e, name: `tokens/${e.name}` })),
  ],
  'pawly-logos.zip': logos,
  'pawly-app-icon-svg.zip': appIcon,
  'pawly-icons.zip': icons,
  'pawly-illustrations.zip': illustrations,
  'pawly-tokens.zip': tokens,
};

const outDir = p('public/design-system/downloads');
mkdirSync(outDir, { recursive: true });
const manifest = {};
for (const [file, entries] of Object.entries(KITS)) {
  const zip = createZip(entries);
  writeFileSync(join(outDir, file), zip);
  manifest[file] = { bytes: zip.length, files: entries.length };
}
const appIconUse = Object.fromEntries(Object.entries(APP_ICON).map(([f, { use }]) => [f, use]));
writeFileSync(
  p('src/design-system/kit.generated.json'),
  JSON.stringify({ note: 'Generated by scripts/build-kit.mjs. Do not edit by hand.', downloads: manifest, appIcon: appIconUse }, null, 2) + '\n',
);

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(
  `build-kit: ${Object.entries(manifest)
    .map(([f, m]) => `${f} (${m.files} files, ${kb(m.bytes)})`)
    .join(', ')}; ${Object.keys(APP_ICON).length} app-icon SVGs`,
);
