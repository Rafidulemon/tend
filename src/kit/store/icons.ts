// KAN-206: app icon variants for the three apps, built from the Pawly mark
// (public/brand/pawly-icon.svg). All three keep the four-toe paw so they read as
// one family on a home screen; the ground colour and a small badge tell them apart:
//   Pawly          pine ground, colour toes, cream pad (the existing icon)
//   Pawly Vet      cream ground, colour toes, pine pad, pine badge with a plus
//   Pawly Seller   marigold ground, pine paw, pine badge with a shopping bag

import type { StoreApp } from './data';

const TOE_S = 'M0 -42C18.5 -42 33 -21.8 33 -1.7C33 21.8 17.2 42 0 42C-17.2 42 -33 21.8 -33 -1.7C-33 -21.8 -18.5 -42 0 -42Z';
const TOE_L = 'M0 -46C20.2 -46 36 -23.9 36 -1.8C36 23.9 18.7 46 0 46C-18.7 46 -36 23.9 -36 -1.8C-36 -23.9 -20.2 -46 0 -46Z';
const PAD =
  'M256 246 C302 246 330 276 352 310 C374 342 382 370 368 392 C354 414 323 418 299 410 C283 405 271 401 256 401 C241 401 229 405 213 410 C189 418 158 414 144 392 C130 370 138 342 160 310 C182 276 210 246 256 246 Z';

/** Badge centre and radius (512 viewBox, after the mark's own transform). */
const BADGE = { x: 372, y: 372, r: 68, gap: 14 };

type Palette = {
  ground: [string, string, string];
  glow: number;
  toes: [string, string, string, string];
  pad: string;
  badge?: { fill: string; ink: string; kind: 'plus' | 'bag' };
};

const PALETTES: Record<StoreApp, Palette> = {
  parent: {
    ground: ['#2c5848', '#1d3b30', '#10261f'],
    glow: 0.1,
    toes: ['#f26a44', '#f5b53f', '#48bfe3', '#a897f7'],
    pad: '#fbf3e2',
  },
  vet: {
    ground: ['#fffaf0', '#fbf3e2', '#efdfbd'],
    glow: 0.5,
    toes: ['#f26a44', '#f5b53f', '#48bfe3', '#a897f7'],
    pad: '#10261f',
    badge: { fill: '#2f5a47', ink: '#fbf3e2', kind: 'plus' },
  },
  seller: {
    ground: ['#f8cd68', '#f3b33d', '#e29a1c'],
    glow: 0.22,
    toes: ['#10261f', '#10261f', '#10261f', '#10261f'],
    pad: '#10261f',
    badge: { fill: '#fbf3e2', ink: '#10261f', kind: 'bag' },
  },
};

export const ICON_GROUND: Record<StoreApp, string> = { parent: '#10261f', vet: '#fbf3e2', seller: '#f3b33d' };

const toes = (c: Palette['toes']) =>
  `<path fill="${c[0]}" transform="translate(142 238) rotate(-28)" d="${TOE_S}"/>` +
  `<path fill="${c[1]}" transform="translate(210 172) rotate(-10)" d="${TOE_L}"/>` +
  `<path fill="${c[2]}" transform="translate(302 172) rotate(10)" d="${TOE_L}"/>` +
  `<path fill="${c[3]}" transform="translate(370 238) rotate(28)" d="${TOE_S}"/>`;

/** The paw in its usual place (as in pawly-icon.svg). */
const paw = (p: Pick<Palette, 'toes' | 'pad'>) =>
  `<g transform="translate(256 256) scale(1.06) translate(-256 -256)"><g transform="translate(0 -16)">${toes(p.toes)}<path fill="${p.pad}" d="${PAD}"/></g></g>`;

/** Badge symbol, drawn in a 0-centred box of about ±30. */
function symbol(kind: 'plus' | 'bag', ink: string) {
  if (kind === 'plus') {
    return `<rect x="-11" y="-34" width="22" height="68" rx="11" fill="${ink}"/><rect x="-34" y="-11" width="68" height="22" rx="11" fill="${ink}"/>`;
  }
  return (
    `<path d="M-30 -14 H30 L26 34 Q25.4 40 19.5 40 H-19.5 Q-25.4 40 -26 34 Z" fill="${ink}"/>` +
    `<path d="M-15 -14 V-21 A15 15 0 0 1 15 -21 V-14" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>`
  );
}

/** Cut-out symbol (for a single-colour badge, where the symbol must be a hole). */
function symbolMask(kind: 'plus' | 'bag') {
  if (kind === 'plus') return symbol('plus', 'black');
  return `<path d="M-30 -14 H30 L26 34 Q25.4 40 19.5 40 H-19.5 Q-25.4 40 -26 34 Z" fill="black"/><path d="M-15 -14 V-21 A15 15 0 0 1 15 -21 V-14" fill="none" stroke="black" stroke-width="9" stroke-linecap="round"/>`;
}

const svgOpen = (size: number, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}"${extra}>`;

const groundDefs = (p: Palette, id: string) =>
  `<linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.ground[0]}"/><stop offset=".55" stop-color="${p.ground[1]}"/><stop offset="1" stop-color="${p.ground[2]}"/></linearGradient>` +
  `<radialGradient id="${id}glow" cx=".22" cy=".14" r=".75"><stop offset="0" stop-color="#ffffff" stop-opacity="${p.glow}"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>`;

const groundRects = (id: string) => `<rect width="512" height="512" fill="url(#${id}bg)"/><rect width="512" height="512" fill="url(#${id}glow)"/>`;

/** Mark (paw + badge) with a clear gap around the badge. `fit` scales it about the centre. */
function mark(p: Pick<Palette, 'toes' | 'pad' | 'badge'>, id: string, fit = 1) {
  const open = fit === 1 ? '<g>' : `<g transform="translate(256 256) scale(${fit}) translate(-256 -256)">`;
  if (!p.badge) return `${open}${paw(p)}</g>`;
  const b = BADGE;
  const defs = `<mask id="${id}gap" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="white"/><circle cx="${b.x}" cy="${b.y}" r="${b.r + b.gap}" fill="black"/></mask>`;
  return (
    `<defs>${defs}</defs>${open}<g mask="url(#${id}gap)">${paw(p)}</g>` +
    `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="${p.badge.fill}"/>` +
    `<g transform="translate(${b.x} ${b.y})">${symbol(p.badge.kind, p.badge.ink)}</g></g>`
  );
}

/** Single-colour mark: the badge symbol is a hole, so the system tint reads it. */
function monoMark(app: StoreApp, colour: string, id: string, fit = 1) {
  const p = PALETTES[app];
  const solid = { toes: [colour, colour, colour, colour] as Palette['toes'], pad: colour };
  const open = fit === 1 ? '<g>' : `<g transform="translate(256 256) scale(${fit}) translate(-256 -256)">`;
  if (!p.badge) return `${open}${paw(solid)}</g>`;
  const b = BADGE;
  return (
    `<defs><mask id="${id}gap" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="white"/><circle cx="${b.x}" cy="${b.y}" r="${b.r + b.gap}" fill="black"/></mask>` +
    `<mask id="${id}sym" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="white"/><g transform="translate(${b.x} ${b.y})">${symbolMask(p.badge.kind)}</g></mask></defs>` +
    `${open}<g mask="url(#${id}gap)">${paw(solid)}</g><circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="${colour}" mask="url(#${id}sym)"/></g>`
  );
}

export type IconVariant = 'store' | 'dark' | 'tinted' | 'play' | 'adaptive-bg' | 'adaptive-fg' | 'mono' | 'layer-bg' | 'layer-mark';

export const ICON_VARIANTS: { id: IconVariant; label: string; size: number; alpha: boolean; file: string; note: string; dark?: boolean }[] = [
  { id: 'store', label: 'App Store', size: 1024, alpha: false, file: 'ios/app-store-1024.png', note: 'No alpha · square, no rounded corners' },
  { id: 'dark', label: 'iOS dark', size: 1024, alpha: true, file: 'ios/dark-1024.png', note: 'Transparent ground · system adds the dark backdrop', dark: true },
  { id: 'tinted', label: 'iOS tinted', size: 1024, alpha: true, file: 'ios/tinted-1024.png', note: 'Greyscale on transparent · system tints it', dark: true },
  { id: 'play', label: 'Google Play', size: 512, alpha: true, file: 'android/play-store-512.png', note: '32-bit PNG · full square, Play masks it' },
  { id: 'adaptive-bg', label: 'Adaptive background', size: 432, alpha: false, file: 'android/adaptive-background-432.png', note: '108 dp at xxxhdpi' },
  { id: 'adaptive-fg', label: 'Adaptive foreground', size: 432, alpha: true, file: 'android/adaptive-foreground-432.png', note: 'Inside the 66 dp safe circle' },
  { id: 'mono', label: 'Themed (monochrome)', size: 432, alpha: true, file: 'android/monochrome-432.png', note: 'Android 13 themed icon layer' },
  { id: 'layer-bg', label: 'Layer · background', size: 1024, alpha: false, file: 'layers/background.svg', note: 'For Icon Composer (Xcode 26)' },
  { id: 'layer-mark', label: 'Layer · mark', size: 1024, alpha: true, file: 'layers/mark.svg', note: 'For Icon Composer (Xcode 26)' },
];

/** Android safe circle: 66 dp of 108 dp. The mark (with badge) is scaled to sit inside it. */
const FG_FIT: Record<StoreApp, number> = { parent: 0.85, vet: 0.7, seller: 0.7 };

/** SVG markup for one icon variant of one app. `size` is the output pixel size. */
export function iconSvg(app: StoreApp, variant: IconVariant, size = 1024): string {
  const p = PALETTES[app];
  const id = `${app}-${variant}-`;
  switch (variant) {
    case 'store':
    case 'play':
      return `${svgOpen(size)}<defs>${groundDefs(p, id)}</defs>${groundRects(id)}${mark(p, id)}</svg>`;
    case 'dark': {
      // On the system's dark backdrop the paw is lit: cream pad (pine pads would vanish), toes in colour.
      const dark: Palette = {
        ...p,
        pad: '#fbf3e2',
        toes: app === 'seller' ? ['#f5b53f', '#f5b53f', '#f5b53f', '#f5b53f'] : p.toes,
        badge: p.badge ? { ...p.badge, fill: app === 'seller' ? '#f5b53f' : '#7cc49c', ink: '#10261f' } : undefined,
      };
      return `${svgOpen(size)}${mark(dark, id)}</svg>`;
    }
    case 'tinted': {
      const t: Palette = {
        ...p,
        pad: '#ffffff',
        toes: ['#d9d9d9', '#d9d9d9', '#d9d9d9', '#d9d9d9'],
        badge: p.badge ? { ...p.badge, fill: '#ffffff', ink: '#6b6b6b' } : undefined,
      };
      return `${svgOpen(size)}${mark(t, id)}</svg>`;
    }
    case 'adaptive-bg':
    case 'layer-bg':
      return `${svgOpen(size)}<defs>${groundDefs(p, id)}</defs>${groundRects(id)}</svg>`;
    case 'adaptive-fg':
      return `${svgOpen(size)}${mark(p, id, FG_FIT[app])}</svg>`;
    case 'layer-mark':
      return `${svgOpen(size)}${mark(p, id)}</svg>`;
    case 'mono':
      return `${svgOpen(size)}${monoMark(app, '#000000', id, FG_FIT[app])}</svg>`;
  }
}

/** Small rounded preview tile, as a home screen would mask it (for the page only). */
export function iconTile(app: StoreApp, size: number) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(iconSvg(app, 'store', size))}`;
}
