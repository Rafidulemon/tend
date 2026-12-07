'use client';

// KAN-207 · Every marketing template: size, fields, defaults and layout.
// Layouts measure their text (svg.tsx) and give each block only the room that
// is left, so copy never runs off the artboard; the editor warns instead.

import type { ReactNode } from 'react';
import { COLOURS, mm, type ThemeId } from './brand';
import { COPY, FIELDS_AD, FIELDS_CARD, FIELDS_COVER, FIELDS_LAUNCH, FIELDS_LEAFLET, FIELDS_ONEPAGER, FIELDS_POST, type Field } from './copy';
import {
  appIcon,
  beans,
  check,
  linesIn,
  logo,
  photo,
  pill,
  qrPlaceholder,
  r,
  scrim,
  species,
  stack,
  storeBadges,
  txt,
  type Ctx,
  type Settings,
} from './svg';

export type Group = 'social' | 'ads' | 'banners' | 'print';

export const GROUPS: { id: Group; title: string; lead: string }[] = [
  { id: 'social', title: 'Social posts and covers', lead: 'Facebook, Instagram and TikTok. Keep text inside the safe zones (turn on Guides).' },
  { id: 'ads', title: 'Display ads', lead: 'The common Google Display sizes. Text never goes below 13 px, and light grounds get the border Google asks for.' },
  { id: 'banners', title: 'Waitlist and launch banners', lead: 'Before launch: the waitlist. On launch day: “Now on the App Store and Google Play”. Website hero, square and story sizes.' },
  { id: 'print', title: 'Print', lead: 'Leaflets and one-pagers for vets and sellers, and the business card. 300 dpi, 3 mm bleed, 6 mm safe area.' },
];

export type PrintSpec = { trimW: number; trimH: number; bleed: number; safe: number; label: string };

export type Template = {
  id: string;
  group: Group;
  name: string;
  where: string;
  w: number;
  h: number;
  print?: PrintSpec;
  pages: string[];
  fields: Field[];
  defaults: Settings;
  themes: ThemeId[];
  photo: boolean;
  species: boolean;
  /** Safe-zone and platform notes. */
  notes: string;
  overlay?: (ctx: Ctx) => ReactNode;
  /** Ground colour when a page doesn't use the theme's (defaults to the theme ground). */
  ground?: (ctx: Ctx) => string;
  render: (ctx: Ctx) => ReactNode;
};

const ALL_THEMES: ThemeId[] = ['pine', 'sage', 'marigold', 'paper'];

/* ---------- guides (preview only, never exported) ---------- */

const GUIDE = '#F26A44';

function zone(x: number, y: number, w: number, h: number, label: string, size = 24) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={GUIDE} fillOpacity={0.28} stroke={GUIDE} strokeWidth={2} strokeDasharray="10 8" />
      <text x={x + 14} y={y + 14 + size} fontFamily="DM Mono, monospace" fontSize={size} fill="#FFFFFF" stroke="#10261F" strokeWidth={size / 6} paintOrder="stroke">
        {label}
      </text>
    </g>
  );
}

function frame(x: number, y: number, w: number, h: number, label: string, color = '#00A3FF', size = 24) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth={Math.max(2, size / 10)} strokeDasharray={`${size * 0.6} ${size * 0.4}`} />
      <text x={x + 12} y={y + h - 12} fontFamily="DM Mono, monospace" fontSize={size} fill={color} stroke="#FFFFFF" strokeWidth={size / 6} paintOrder="stroke">
        {label}
      </text>
    </g>
  );
}

function printGuides(ctx: Ctx, spec: PrintSpec) {
  const b = ctx.bleed;
  const s = mm(spec.safe);
  const size = Math.round(ctx.W / 60);
  return (
    <g>
      {frame(b, b, ctx.W - 2 * b, ctx.H - 2 * b, 'Trim', '#00A3FF', size)}
      {frame(b + s, b + s, ctx.W - 2 * (b + s), ctx.H - 2 * (b + s), `Safe area (${spec.safe} mm)`, '#E0218A', size)}
    </g>
  );
}

/* ---------- shared pieces ---------- */

/** Border Google asks for on light display-ad grounds. */
function adBorder(ctx: Ctx) {
  if (ctx.t.dark) return null;
  return <rect x={0.5} y={0.5} width={ctx.W - 1} height={ctx.H - 1} fill="none" stroke="#74827B" strokeWidth={1} />;
}

/** The same context without warnings, for measuring a layout before placing it. */
const quiet = (ctx: Ctx): Ctx => ({ ...ctx, warn: () => {} });

/** Eyebrow + headline + body flowing down from `top`, never past `bottom`. */
function copyBlock(
  ctx: Ctx,
  o: { x: number; w: number; top: number; bottom: number; eb?: number; hl: number; body?: number; gap?: number; bodyW?: number; hlMax?: number; bodyMax?: number },
) {
  const t = ctx.t;
  const gap = o.gap ?? o.hl * 0.32;
  const eb = o.eb ? txt(ctx, { field: 'eyebrow', label: 'Eyebrow', x: o.x, w: o.w, size: o.eb, role: 'mono', upper: true, fill: t.eyebrow, maxLines: 2 }) : null;
  let y = o.top + (eb?.h ? eb.h + gap * 0.7 : 0);
  const hl = txt(ctx, {
    field: 'headline',
    label: 'Headline',
    x: o.x,
    w: o.w,
    size: o.hl,
    role: 'display',
    fill: t.ink,
    maxLines: Math.min(o.hlMax ?? 4, linesIn(ctx, o.bottom - y, o.hl, 'display')),
  });
  y += hl.h + gap;
  const body = o.body
    ? txt(ctx, {
        field: 'body',
        label: 'Body',
        x: o.x,
        w: o.bodyW ?? o.w,
        size: o.body,
        fill: t.muted,
        maxLines: Math.min(o.bodyMax ?? 5, linesIn(ctx, o.bottom - y, o.body)),
      })
    : null;
  return stack(o.top, [eb, gap * 0.7, hl, gap, body]);
}

/* ---------- social ---------- */

const postSquare: Template = {
  id: 'post-square',
  group: 'social',
  name: 'Feed post · square',
  where: 'Facebook and Instagram feed',
  w: 1080,
  h: 1080,
  pages: [''],
  fields: FIELDS_POST.filter((f) => f.key !== 'foot'),
  defaults: { theme: 'pine', photo: 'pet-mishti.jpg', species: 'cat' },
  themes: ALL_THEMES,
  photo: true,
  species: false,
  notes: 'Instagram’s profile grid shows the middle 3:4 (810 × 1080). Keep the headline and logo inside it.',
  overlay: (ctx) => (
    <g>
      {zone(0, 0, 135, ctx.H, 'Grid crop', 22)}
      {zone(ctx.W - 135, 0, 135, ctx.H, '', 22)}
    </g>
  ),
  render: (ctx) => {
    const { t, W, H } = ctx;
    const P = 60;
    const phH = 470;
    const ctaH = 84;
    const ctaY = H - 64 - ctaH;
    const lg = logo(ctx, { x: W - 150, y: ctaY + (ctaH - 50) / 2, h: 50, anchor: 'end' });
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: ctaH, size: 30, bg: t.ctaBg, fg: t.ctaInk, maxW: W - 150 - 150 - lg.w - 28 });
    const body = copyBlock(ctx, { x: 150, w: W - 300, top: P + phH + 44, bottom: ctaY - 36, eb: 24, hl: 58, body: 27, hlMax: 3, bodyMax: 2 });
    return (
      <>
        {photo(ctx, { x: P, y: P, w: W - 2 * P, h: phH, r: 40, key: 'p' })}
        {beans({ x: W - P - 120, y: P + phH - 20, scale: 0.62, rotate: -8 })}
        {body.el}
        {cta.at(150, ctaY)}
        {lg.el}
      </>
    );
  },
};

const postPortrait: Template = {
  id: 'post-portrait',
  group: 'social',
  name: 'Instagram portrait',
  where: 'Instagram feed (4:5), also Facebook',
  w: 1080,
  h: 1350,
  pages: [''],
  fields: FIELDS_POST,
  defaults: { theme: 'sage', photo: 'vet-exam.jpg', species: 'dog' },
  themes: ALL_THEMES,
  photo: true,
  species: false,
  notes: 'The profile grid crops 4:5 posts to 3:4 (1012 × 1350): nearly everything shows.',
  overlay: (ctx) => (
    <g>
      {zone(0, 0, 34, ctx.H, '')}
      {zone(ctx.W - 34, 0, 34, ctx.H, '')}
    </g>
  ),
  render: (ctx) => {
    const { t, W, H } = ctx;
    // The card hugs its copy and sits on the bottom edge; the photo fills the rest.
    const cardX = 48;
    const cardW = W - 96;
    const X = cardX + 56;
    const IW = cardW - 112;
    const ctaH = 80;
    const ctaY = H - 48 - 56 - ctaH;
    const minTop = 560;
    const lg = logo(ctx, { x: X + IW, y: ctaY + (ctaH - 46) / 2, h: 46, anchor: 'end', on: t.dark ? 'dark' : 'light' });
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: ctaH, size: 29, bg: t.ctaBg, fg: t.ctaInk, maxW: IW - lg.w - 28 });
    const spec = { x: X, w: IW, bottom: ctaY - 40, eb: 24, hl: 60, body: 28, hlMax: 3, bodyMax: 4 };
    const probe = copyBlock(quiet(ctx), { ...spec, top: minTop + 56 });
    const copyH = probe.bottom - (minTop + 56);
    const cardY = Math.max(minTop, ctaY - 40 - copyH - 56);
    const body = copyBlock(ctx, { ...spec, top: cardY + 56 });
    const cardH = H - 48 - cardY;
    return (
      <>
        {photo(ctx, { x: 0, y: 0, w: W, h: cardY + 140, key: 'p' })}
        <rect x={cardX} y={cardY} width={cardW} height={cardH} rx={48} fill={t.panel} />
        {body.el}
        {cta.at(X, ctaY)}
        {lg.el}
      </>
    );
  },
};

const story: Template = {
  id: 'story',
  group: 'social',
  name: 'Story and Reel cover',
  where: 'Instagram and Facebook Stories, Reels cover',
  w: 1080,
  h: 1920,
  pages: [''],
  fields: FIELDS_POST.filter((f) => f.key !== 'foot'),
  defaults: { theme: 'marigold', photo: 'pet-lalu-2.jpg', species: 'dog' },
  themes: ALL_THEMES,
  photo: true,
  species: false,
  notes: 'Leave the top 250 px and the bottom 340 px clear: the profile name, reply box and link sticker sit there.',
  overlay: (ctx) => (
    <g>
      {zone(0, 0, ctx.W, 250, 'Profile and progress bar')}
      {zone(0, ctx.H - 340, ctx.W, 340, 'Reply box and link sticker')}
    </g>
  ),
  render: (ctx) => {
    const { t, W, H } = ctx;
    const X = 88;
    const IW = W - 2 * X;
    const ctaH = 104;
    const ctaY = H - 340 - 24 - ctaH;
    const lg = logo(ctx, { x: X, y: 280, h: 58 });
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: ctaH, size: 38, bg: t.ctaBg, fg: t.ctaInk, maxW: IW });
    const copy = copyBlock(ctx, { x: X, w: IW, top: 410, bottom: ctaY - 480, eb: 28, hl: 104, body: 40, hlMax: 4, bodyMax: 4 });
    // The photo runs from under the copy to the bottom edge (the bottom zone may hold
    // decoration, never words); the button sits on the photo above the reply box.
    const phTop = copy.bottom + 64;
    if (ctaY - phTop < 300) ctx.warn('photo', 'The copy leaves too little room for the photo. Shorten the headline or body.');
    return (
      <>
        {lg.el}
        {copy.el}
        {photo(ctx, { x: 40, y: phTop, w: W - 80, h: H - phTop + 80, r: 64, key: 'p' })}
        {scrim(ctx, { x: 40, y: ctaY - 180, w: W - 80, h: H - ctaY + 180, color: COLOURS.pineInk, from: 0, to: 0.55, key: 's' })}
        {beans({ x: W - 150, y: phTop - 6, scale: 0.6, rotate: 12 })}
        {cta.at(X, ctaY)}
      </>
    );
  },
};

const tiktok: Template = {
  id: 'tiktok-cover',
  group: 'social',
  name: 'TikTok cover',
  where: 'TikTok video cover (9:16)',
  w: 1080,
  h: 1920,
  pages: [''],
  fields: FIELDS_POST.filter((f) => f.key !== 'foot'),
  defaults: { theme: 'pine', photo: 'pet-mishti-2.jpg', species: 'cat' },
  themes: ALL_THEMES,
  photo: true,
  species: false,
  notes: 'TikTok covers the top 150 px, the right 140 px and the bottom 480 px with its buttons and caption, and the profile grid shows only the middle 3:4. Keep the title between 240 and 1440 px from the top.',
  overlay: (ctx) => (
    <g>
      {zone(0, 0, ctx.W, 150, 'Following / For You')}
      {zone(ctx.W - 140, 620, 140, 820, '')}
      {zone(0, ctx.H - 480, ctx.W, 480, 'Caption, sound and buttons')}
      {frame(0, 240, ctx.W, 1440, 'Profile grid crop (3:4)', '#00A3FF', 26)}
    </g>
  ),
  render: (ctx) => {
    const { t, W } = ctx;
    const X = 72;
    const IW = W - X - 160;
    const bottom = 1400;
    const chip = pill(ctx, { field: 'eyebrow', label: 'Eyebrow', h: 60, size: 24, role: 'mono', upper: true, weight: 500, bg: t.ctaBg, fg: t.ctaInk, maxW: IW });
    const hl = txt(ctx, { field: 'headline', label: 'Headline', x: X, w: IW, size: 104, role: 'display', fill: t.ink, maxLines: 4 });
    const body = txt(ctx, { field: 'body', label: 'Body', x: X, w: IW, size: 40, fill: t.ink, maxLines: 2 });
    const cta = txt(ctx, { field: 'cta', label: 'Button', x: X, w: IW, size: 28, role: 'mono', fill: t.eyebrow, maxLines: 1 });
    const total = chip.h + 34 + hl.h + (body.h ? 26 + body.h : 0) + (cta.h ? 30 + cta.h : 0);
    const y0 = bottom - total;
    const s = stack(y0 + chip.h + 34, [hl, 26, body, 30, cta]);
    return (
      <>
        {photo(ctx, { x: 0, y: 0, w: W, h: ctx.H, key: 'p' })}
        {scrim(ctx, { x: 0, y: 0, w: W, h: 420, color: t.bg, from: 0.55, to: 0, key: 't' })}
        {scrim(ctx, { x: 0, y: y0 - 380, w: W, h: ctx.H - y0 + 380, color: t.bg, from: 0, to: 0.94, key: 'b' })}
        {logo(ctx, { x: X, y: 262, h: 54 }).el}
        {chip.at(X, y0)}
        {s.el}
      </>
    );
  },
};

const fbCover: Template = {
  id: 'fb-cover',
  group: 'social',
  name: 'Facebook page cover',
  where: 'Facebook page cover (shows at 851 × 315 on desktop, 640 × 360 on phones)',
  w: 1640,
  h: 624,
  pages: [''],
  fields: FIELDS_COVER,
  defaults: { theme: 'sage', photo: 'hero-cat-woman.jpg', species: 'cat' },
  themes: ALL_THEMES,
  photo: true,
  species: false,
  notes: 'Phones show only the middle 1110 px; the page’s profile photo overlaps the bottom left on desktop. No buttons on a cover: Facebook adds its own.',
  overlay: (ctx) => (
    <g>
      {zone(0, 0, 265, ctx.H, 'Cut on phones', 22)}
      {zone(1375, 0, ctx.W - 1375, ctx.H, 'Cut on phones', 22)}
      {zone(40, 420, 360, 204, 'Profile photo (approx.)', 20)}
    </g>
  ),
  render: (ctx) => {
    const { t, W, H } = ctx;
    const X = 420;
    const IW = 540;
    const lgH = 50;
    const hl = txt(ctx, { field: 'headline', label: 'Headline', x: X, w: IW, size: 66, role: 'display', fill: t.ink, maxLines: 2 });
    const body = txt(ctx, { field: 'body', label: 'Body', x: X, w: IW, size: 27, fill: t.muted, maxLines: 3 });
    const foot = txt(ctx, { field: 'foot', label: 'Small print', x: X, w: IW, size: 22, role: 'mono', fill: t.eyebrow, maxLines: 1 });
    // Logo and copy as one block, centred on the height.
    const total = lgH + 44 + hl.h + (body.h ? 22 + body.h : 0) + (foot.h ? 26 + foot.h : 0);
    const y0 = Math.max(48, (H - total) / 2);
    const s = stack(y0 + lgH + 44, [hl, 22, body, 26, foot]);
    if (s.bottom > H - 40) ctx.warn('body', 'The copy runs too close to the bottom edge. Shorten the headline or body.');
    return (
      <>
        {photo(ctx, { x: 1010, y: 0, w: W - 1010, h: H, key: 'p' })}
        {beans({ x: 1010, y: 560, scale: 0.78, rotate: -14 })}
        {logo(ctx, { x: X, y: y0, h: lgH }).el}
        {s.el}
      </>
    );
  },
};

const linkAd: Template = {
  id: 'link-ad',
  group: 'social',
  name: 'Link and feed ad',
  where: 'Facebook and Instagram link ads, LinkedIn, X (1.91:1)',
  w: 1200,
  h: 628,
  pages: [''],
  fields: FIELDS_POST.filter((f) => f.key !== 'foot'),
  defaults: { theme: 'paper', photo: 'delivery-rider.jpg', species: 'dog' },
  themes: ALL_THEMES,
  photo: true,
  species: false,
  notes: 'Keep the image itself light on text: the platform shows the headline and button under it too.',
  render: (ctx) => {
    const { t, H } = ctx;
    const X = 616;
    const IW = 528;
    const ctaH = 68;
    const lgH = 42;
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: ctaH, size: 26, bg: t.ctaBg, fg: t.ctaInk, maxW: IW });
    // Logo, copy and button as one block, centred on the height.
    const spec = { x: X, w: IW, bottom: H - 52 - ctaH - 34, eb: 19, hl: 48, body: 23, hlMax: 3, bodyMax: 3 };
    const probe = copyBlock(quiet(ctx), { ...spec, top: 52 + lgH + 40 });
    const copyH = probe.bottom - (52 + lgH + 40);
    const total = lgH + 40 + copyH + 34 + ctaH;
    const y0 = Math.max(52, (H - total) / 2);
    const copy = copyBlock(ctx, { ...spec, top: y0 + lgH + 40 });
    return (
      <>
        {photo(ctx, { x: 0, y: 0, w: 560, h: H, key: 'p' })}
        {logo(ctx, { x: X, y: y0, h: lgH }).el}
        {copy.el}
        {cta.at(X, copy.bottom + 34)}
        {!t.dark && <rect x={0.5} y={0.5} width={ctx.W - 1} height={H - 1} fill="none" stroke={COLOURS.hairline} />}
      </>
    );
  },
};

/* ---------- display ads ---------- */

function adTemplate(id: string, w: number, h: number, name: string, fields: typeof FIELDS_AD, hasPhoto: boolean, render: (ctx: Ctx) => ReactNode): Template {
  return {
    id,
    group: 'ads',
    name,
    where: 'Google Display Network',
    w,
    h,
    pages: [''],
    fields,
    defaults: { theme: 'pine', photo: 'pet-lalu.jpg', species: 'dog' },
    themes: ALL_THEMES,
    photo: hasPhoto,
    species: false,
    notes: 'Under 150 KB as PNG or JPG for Google Ads. Light grounds keep the 1 px border.',
    render: (ctx) => (
      <>
        {render(ctx)}
        {adBorder(ctx)}
      </>
    ),
  };
}

const FIELDS_AD_SMALL = FIELDS_AD.filter((f) => f.key !== 'body');

const ads: Template[] = [
  adTemplate('ad-300x250', 300, 250, 'Medium rectangle 300 × 250', FIELDS_AD_SMALL, true, (ctx) => {
    const { t } = ctx;
    const ctaY = 250 - 14 - 32;
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: 32, size: 14, bg: t.ctaBg, fg: t.ctaInk, maxW: 268 });
    const hlTop = 138;
    const hl = txt(ctx, { field: 'headline', label: 'Headline', x: 16, w: 268, size: 20, role: 'display', weight: 800, fill: t.ink, maxLines: linesIn(ctx, ctaY - 6 - hlTop, 20, 'display') });
    return (
      <>
        {photo(ctx, { x: 0, y: 0, w: 300, h: 98, key: 'p' })}
        {logo(ctx, { x: 16, y: 109, h: 20 }).el}
        {hl.at(hlTop)}
        {cta.at(16, ctaY)}
      </>
    );
  }),
  adTemplate('ad-336x280', 336, 280, 'Large rectangle 336 × 280', FIELDS_AD_SMALL, true, (ctx) => {
    const { t } = ctx;
    const ctaY = 280 - 16 - 34;
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: 34, size: 15, bg: t.ctaBg, fg: t.ctaInk, maxW: 304 });
    const hlTop = 162;
    const hl = txt(ctx, { field: 'headline', label: 'Headline', x: 16, w: 304, size: 22, role: 'display', weight: 800, fill: t.ink, maxLines: linesIn(ctx, ctaY - 8 - hlTop, 22, 'display') });
    return (
      <>
        {photo(ctx, { x: 0, y: 0, w: 336, h: 118, key: 'p' })}
        {logo(ctx, { x: 16, y: 130, h: 22 }).el}
        {hl.at(hlTop)}
        {cta.at(16, ctaY)}
      </>
    );
  }),
  adTemplate('ad-728x90', 728, 90, 'Leaderboard 728 × 90', FIELDS_AD_SMALL, false, (ctx) => {
    const { t } = ctx;
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: 42, size: 17, bg: t.ctaBg, fg: t.ctaInk, maxW: 210 });
    const X = 94;
    const hl = txt(ctx, { field: 'headline', label: 'Headline', x: X, w: 728 - 20 - cta.w - 24 - X, size: 24, role: 'display', weight: 800, fill: t.ink, maxLines: 2 });
    return (
      <>
        {appIcon(12, 12, 66)}
        {hl.at((90 - hl.h) / 2)}
        {cta.at(728 - 20 - cta.w, 24)}
      </>
    );
  }),
  adTemplate('ad-160x600', 160, 600, 'Wide skyscraper 160 × 600', FIELDS_AD, true, (ctx) => {
    const { t } = ctx;
    const ctaY = 600 - 16 - 40;
    const phY = 318;
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: 40, size: 13, bg: t.ctaBg, fg: t.ctaInk, maxW: 144, padX: 10 });
    const copy = copyBlock(ctx, { x: 16, w: 128, top: 76, bottom: phY - 14, hl: 23, body: 14, gap: 10, hlMax: 6, bodyMax: 6 });
    return (
      <>
        {logo(ctx, { x: 16, y: 24, h: 26 }).el}
        {copy.el}
        {photo(ctx, { x: 0, y: phY, w: 160, h: ctaY - 16 - phY, key: 'p' })}
        {cta.at(80 - cta.w / 2, ctaY)}
      </>
    );
  }),
  adTemplate('ad-300x600', 300, 600, 'Half page 300 × 600', FIELDS_AD, true, (ctx) => {
    const { t } = ctx;
    const ctaY = 600 - 24 - 46;
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: 46, size: 18, bg: t.ctaBg, fg: t.ctaInk, maxW: 260 });
    const copy = copyBlock(ctx, { x: 20, w: 260, top: 346, bottom: ctaY - 18, hl: 30, body: 16, gap: 12, hlMax: 3, bodyMax: 4 });
    return (
      <>
        {photo(ctx, { x: 0, y: 0, w: 300, h: 276, key: 'p' })}
        {beans({ x: 252, y: 266, scale: 0.22, rotate: -10 })}
        {logo(ctx, { x: 20, y: 298, h: 26 }).el}
        {copy.el}
        {cta.at(20, ctaY)}
      </>
    );
  }),
  adTemplate('ad-320x50', 320, 50, 'Mobile banner 320 × 50', FIELDS_AD_SMALL, false, (ctx) => {
    const { t } = ctx;
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: 30, size: 13, bg: t.ctaBg, fg: t.ctaInk, maxW: 136, padX: 9 });
    const X = 52;
    const hl = txt(ctx, { field: 'headline', label: 'Headline', x: X, w: 320 - 8 - cta.w - 8 - X, size: 14, role: 'display', weight: 800, fill: t.ink, maxLines: 2, lh: 1.08 });
    return (
      <>
        {appIcon(6, 6, 38)}
        {hl.at((50 - hl.h) / 2)}
        {cta.at(320 - 8 - cta.w, 10)}
      </>
    );
  }),
  adTemplate('ad-320x100', 320, 100, 'Large mobile banner 320 × 100', FIELDS_AD_SMALL, false, (ctx) => {
    const { t } = ctx;
    const cta = pill(ctx, { field: 'cta', label: 'Button', h: 32, size: 14, bg: t.ctaBg, fg: t.ctaInk, maxW: 160, padX: 13 });
    const X = 72;
    const hl = txt(ctx, { field: 'headline', label: 'Headline', x: X, w: 320 - 14 - X, size: 17, role: 'display', weight: 800, fill: t.ink, maxLines: 2, lh: 1.06 });
    return (
      <>
        {appIcon(14, 28, 44)}
        {hl.at(10)}
        {cta.at(X, 100 - 10 - 32)}
      </>
    );
  }),
];

/* ---------- banners ---------- */

type BannerKind = 'waitlist' | 'launch';

function bannerHero(kind: BannerKind): Template {
  return {
    id: `${kind}-hero`,
    group: 'banners',
    name: kind === 'waitlist' ? 'Waitlist · website hero' : 'Launch · website hero',
    where: 'Website and partner sites, email header, YouTube channel art centre',
    w: 1920,
    h: 600,
    pages: [''],
    fields: kind === 'waitlist' ? FIELDS_POST : FIELDS_LAUNCH,
    defaults: { theme: 'pine', photo: kind === 'waitlist' ? 'pet-mishti.jpg' : 'hero-cat-woman.jpg', species: 'cat' },
    themes: ALL_THEMES,
    photo: true,
    species: false,
    notes: 'Wide screens crop the sides when the banner is set to cover: keep text inside the left 1100 px.',
    render: (ctx) => {
      const { t, H } = ctx;
      const X = 120;
      const IW = 940;
      const rowH = 76;
      const rowY = H - 64 - rowH;
      let row: { w: number; el: ReactNode };
      if (kind === 'waitlist') {
        const cta = pill(ctx, { field: 'cta', label: 'Button', h: rowH, size: 28, bg: t.ctaBg, fg: t.ctaInk, maxW: 520 });
        row = { w: cta.w, el: cta.at(X, rowY) };
      } else {
        const b = storeBadges(ctx, { x: X, y: rowY, h: rowH });
        row = b;
      }
      const foot = txt(ctx, { field: 'foot', label: 'Small print', x: X + row.w + 32, w: IW - row.w - 32, size: 22, role: 'mono', fill: t.muted, maxLines: 2 });
      const copy = copyBlock(ctx, { x: X, w: IW, top: 150, bottom: rowY - 32, eb: 22, hl: 76, body: 27, hlMax: 2, bodyMax: 2 });
      return (
        <>
          {photo(ctx, { x: 1180, y: 48, w: 692, h: 504, r: 40, key: 'p' })}
          {beans({ x: 1190, y: 540, scale: 0.9, rotate: -12 })}
          {logo(ctx, { x: X, y: 60, h: 46 }).el}
          {copy.el}
          {row.el}
          {foot.at(rowY + (rowH - foot.h) / 2)}
        </>
      );
    },
  };
}

function bannerSquare(kind: BannerKind): Template {
  return {
    id: `${kind}-square`,
    group: 'banners',
    name: kind === 'waitlist' ? 'Waitlist · square post' : 'Launch · square post',
    where: 'Facebook and Instagram feed',
    w: 1080,
    h: 1080,
    pages: [''],
    fields: kind === 'waitlist' ? FIELDS_POST : FIELDS_LAUNCH,
    defaults: { theme: kind === 'waitlist' ? 'marigold' : 'pine', photo: 'hero-cat-woman.jpg', species: 'dog' },
    themes: ALL_THEMES,
    photo: kind === 'launch',
    species: kind === 'waitlist',
    notes: 'Instagram’s profile grid shows the middle 3:4 (810 × 1080).',
    overlay: (ctx) => (
      <g>
        {zone(0, 0, 135, ctx.H, 'Grid crop', 22)}
        {zone(ctx.W - 135, 0, 135, ctx.H, '', 22)}
      </g>
    ),
    render: (ctx) => {
      const { t, W, H } = ctx;
      const X = 150;
      const IW = W - 300;
      if (kind === 'waitlist') {
        // Big headline, the pet illustration bottom right, the button bottom left.
        const rowH = 84;
        const rowY = H - 96 - rowH;
        const art = 300;
        const cta = pill(ctx, { field: 'cta', label: 'Button', h: rowH, size: 30, bg: t.ctaBg, fg: t.ctaInk, maxW: W - X - 150 - art - 24 });
        const foot = txt(ctx, { field: 'foot', label: 'Small print', x: X, w: IW - art - 24, size: 22, role: 'mono', fill: t.muted, maxLines: 1 });
        const copy = copyBlock(ctx, { x: X, w: IW, top: 206, bottom: H - 96 - art - 28, eb: 24, hl: 96, body: 30, hlMax: 3, bodyMax: 3 });
        return (
          <>
            {logo(ctx, { x: X, y: 96, h: 54 }).el}
            {copy.el}
            {species(ctx, { x: W - 150 - art, y: H - 96 - art, size: art })}
            {beans({ x: W - 150 - art + 10, y: H - 96 - art + 40, scale: 0.62, rotate: -22 })}
            {foot.at(rowY - 30 - foot.h)}
            {cta.at(X, rowY)}
          </>
        );
      }
      // Launch: the photo on top, the copy, then the store badges.
      const P = 60;
      const phH = 440;
      const badgeH = 76;
      const rowY = H - 84 - badgeH;
      const badges = storeBadges(ctx, { x: X, y: rowY, h: badgeH });
      const foot = txt(ctx, { field: 'foot', label: 'Small print', x: X + badges.w + 28, w: IW - badges.w - 28, size: 20, role: 'mono', fill: t.muted, maxLines: 2 });
      const copy = copyBlock(ctx, { x: X, w: IW, top: P + phH + 44, bottom: rowY - 36, eb: 22, hl: 72, body: 27, hlMax: 2, bodyMax: 3 });
      const chip = logo(ctx, { x: P + 48, y: P + 48, h: 46, on: 'dark' });
      return (
        <>
          {photo(ctx, { x: P, y: P, w: W - 2 * P, h: phH, r: 40, key: 'p' })}
          <rect x={P + 28} y={P + 28} width={chip.w + 40} height={86} rx={22} fill={COLOURS.pineInk} />
          {chip.el}
          {beans({ x: W - P - 120, y: P + phH - 20, scale: 0.62, rotate: -8 })}
          {copy.el}
          {badges.el}
          {foot.at(rowY + (badgeH - foot.h) / 2)}
        </>
      );
    },
  };
}

function bannerStory(kind: BannerKind): Template {
  return {
    id: `${kind}-story`,
    group: 'banners',
    name: kind === 'waitlist' ? 'Waitlist · story' : 'Launch · story',
    where: 'Instagram and Facebook Stories, TikTok, WhatsApp Status',
    w: 1080,
    h: 1920,
    pages: [''],
    fields: kind === 'waitlist' ? FIELDS_POST : FIELDS_LAUNCH,
    defaults: { theme: kind === 'waitlist' ? 'pine' : 'marigold', photo: 'pet-mishti.jpg', species: kind === 'waitlist' ? 'cat' : 'dog' },
    themes: ALL_THEMES,
    photo: false,
    species: true,
    notes: 'Leave the top 250 px and the bottom 340 px free of words. The illustration may run into the bottom zone; it is decoration.',
    overlay: (ctx) => (
      <g>
        {zone(0, 0, ctx.W, 250, 'Profile and progress bar')}
        {zone(0, ctx.H - 340, ctx.W, 340, 'Reply box and link sticker')}
      </g>
    ),
    render: (ctx) => {
      const { t, W, H } = ctx;
      const X = 88;
      const IW = W - 2 * X;
      const rowH = 104;
      const copy = copyBlock(ctx, { x: X, w: IW, top: 410, bottom: 1060, eb: 28, hl: 116, body: 42, hlMax: 4, bodyMax: 4 });
      const rowY = copy.bottom + 64;
      let rowEl: ReactNode;
      if (kind === 'waitlist') {
        rowEl = pill(ctx, { field: 'cta', label: 'Button', h: rowH, size: 38, bg: t.ctaBg, fg: t.ctaInk, maxW: IW }).at(X, rowY);
      } else {
        rowEl = storeBadges(ctx, { x: X, y: rowY, h: 96 }).el;
      }
      const foot = txt(ctx, { field: 'foot', label: 'Small print', x: X, w: IW, size: 28, role: 'mono', fill: t.muted, maxLines: 1 });
      const footY = rowY + rowH + 30;
      const artTop = footY + foot.h + 90;
      const artSize = Math.min(640, H - 110 - artTop);
      if (rowY + rowH > H - 340) ctx.warn('body', 'The button has slipped into the bottom zone. Shorten the headline or body.');
      return (
        <>
          {logo(ctx, { x: X, y: 280, h: 58 }).el}
          {copy.el}
          {rowEl}
          {foot.at(footY)}
          {artSize >= 260 && species(ctx, { x: W / 2 - artSize / 2 + 120, y: artTop, size: artSize })}
          {artSize >= 260 && beans({ x: W / 2 - artSize / 2 + 150, y: artTop + 80, scale: 0.75, rotate: -18 })}
        </>
      );
    },
  };
}

/* ---------- print ---------- */

const pt = (v: number) => (v * 300) / 72;

function printTemplate(base: Omit<Template, 'w' | 'h' | 'group' | 'overlay'> & { print: PrintSpec }): Template {
  const w = mm(base.print.trimW + 2 * base.print.bleed);
  const h = mm(base.print.trimH + 2 * base.print.bleed);
  return { ...base, group: 'print', w, h, overlay: (ctx) => printGuides(ctx, base.print) };
}

type Partner = 'vet' | 'seller';

function leafletFront(ctx: Ctx) {
  const { t, W, H, bleed: b } = ctx;
  const S = mm(7);
  const X = b + S;
  const CW = W - 2 * X;
  const phH = mm(78) + b;
  const bandH = mm(34) + b;
  const bandY = H - bandH;
  const chipPad = mm(3);
  const lgH = mm(6.5);
  const lg = logo(ctx, { x: X + chipPad, y: b + S + chipPad, h: lgH, on: 'dark' });
  // Room for the points (bullets) is kept above the band; the copy flows down from the photo.
  const bSize = pt(11);
  const bx = X + pt(22);
  const bullets = ['b1', 'b2', 'b3'].map((k) => txt(ctx, { field: k, label: `Point ${k.slice(1)}`, x: bx, w: CW - pt(22), size: bSize, weight: 600, fill: t.ink, maxLines: 2 }));
  const bulletGap = mm(2.6);
  const bulletsH = bullets.reduce((a, bl) => a + bl.h, 0) + bulletGap * 2;
  const lowest = bandY - mm(9) - bulletsH;
  const copy = copyBlock(ctx, { x: X, w: CW, top: phH + mm(7), bottom: lowest - mm(6), eb: pt(9), hl: pt(25), body: pt(10.5), gap: mm(3), hlMax: 3, bodyMax: 5 });
  // The points follow the copy; any spare room stays above the band.
  let by = Math.min(lowest, copy.bottom + mm(7));
  const bulletEls = bullets.map((bl, i) => {
    const y = by;
    by += bl.h + bulletGap;
    if (!bl.h) return null;
    return (
      <g key={i}>
        {check(X, y + bSize * 0.02, pt(14), t.dark ? COLOURS.marigold : COLOURS.moss, t.dark ? COLOURS.pineInk : COLOURS.paper)}
        {bl.at(y)}
      </g>
    );
  });
  const bandInk = COLOURS.frost;
  const qr = mm(24);
  const ctaW = CW - qr - mm(8);
  const cta = txt(ctx, { field: 'cta', label: 'Button', x: X, w: ctaW, size: pt(20), role: 'display', fill: bandInk, maxLines: 2 });
  const url = txt(ctx, { field: 'url', label: 'Web address', x: X, w: ctaW, size: pt(11), role: 'mono', fill: COLOURS.marigold, maxLines: 1 });
  const ctaBlockH = cta.h + mm(2.5) + url.h;
  const ctaTop = bandY + (bandH - b - ctaBlockH) / 2;
  return (
    <>
      {photo(ctx, { x: 0, y: 0, w: W, h: phH, key: 'p' })}
      <rect x={X} y={b + S} width={lg.w + chipPad * 2} height={lgH + chipPad * 2} rx={mm(2.5)} fill={COLOURS.pineInk} />
      {lg.el}
      {beans({ x: W - X - mm(14), y: phH, scale: 1.9, rotate: -10 })}
      {copy.el}
      {bulletEls}
      <rect x={0} y={bandY} width={W} height={bandH} fill={COLOURS.pineInk} />
      {stack(ctaTop, [cta, mm(2.5), url]).el}
      {qrPlaceholder(ctx, { x: W - X - qr, y: bandY + (bandH - b - qr) / 2, size: qr })}
    </>
  );
}

function leafletBack(ctx: Ctx) {
  const { t, W, H, bleed: b } = ctx;
  const S = mm(7);
  const X = b + S;
  const CW = W - 2 * X;
  const top = b + S + mm(2);
  const title = txt(ctx, { field: 'backTitle', label: 'Back heading', x: X, w: CW, size: pt(19), role: 'display', fill: t.ink, maxLines: 3 });
  let y = top + title.h + mm(7);
  const num = mm(10);
  const tx = X + num + mm(5);
  const tw = CW - num - mm(5);
  const steps: ReactNode[] = [];
  for (let i = 1; i <= 4; i++) {
    const st = txt(ctx, { field: `s${i}t`, label: `Step ${i} title`, x: tx, w: tw, size: pt(13), role: 'display', weight: 700, fill: t.ink, maxLines: 2 });
    const sb = txt(ctx, { field: `s${i}b`, label: `Step ${i} text`, x: tx, w: tw, size: pt(10), fill: t.muted, maxLines: 3 });
    const blockY = y;
    steps.push(
      <g key={i}>
        <circle cx={X + num / 2} cy={blockY + num / 2} r={num / 2} fill={COLOURS.marigold} />
        <text x={X + num / 2} y={blockY + num / 2 + pt(12) * 0.36} fontFamily="DM Mono, monospace" fontSize={r(pt(12))} fontWeight={500} fill={COLOURS.pineInk} textAnchor="middle">
          {ctx.lang === 'bn' ? '০১২৩৪৫'[i] : String(i).padStart(2, '0')}
        </text>
        {stack(blockY + mm(0.6), [st, mm(1.6), sb]).el}
      </g>,
    );
    y += Math.max(num, st.h + mm(1.6) + sb.h) + mm(5);
  }
  // Terms box
  const boxY = y + mm(2);
  const pad = mm(5);
  const tt = txt(ctx, { field: 'termsT', label: 'Terms heading', x: X + pad, w: CW - 2 * pad, size: pt(9), role: 'mono', upper: true, fill: t.eyebrow, maxLines: 1 });
  const terms = ['terms1', 'terms2', 'terms3'].map((k, i) => txt(ctx, { field: k, label: `Term ${i + 1}`, x: X + pad + mm(5), w: CW - 2 * pad - mm(5), size: pt(10), fill: t.ink, maxLines: 3 }));
  let ty = boxY + pad + tt.h + mm(3.5);
  const termEls = terms.map((tm, i) => {
    const yy = ty;
    ty += tm.h + mm(2.6);
    if (!tm.h) return null;
    return (
      <g key={i}>
        <circle cx={X + pad + mm(1.4)} cy={yy + pt(10.5) * 0.5} r={mm(1.1)} fill={COLOURS.marigold} />
        {tm.at(yy)}
      </g>
    );
  });
  const boxH = ty - boxY + pad - mm(2.6);
  // Contact
  const lgH = mm(8);
  const footY = H - b - S - lgH;
  const ct = txt(ctx, { field: 'contactT', label: 'Contact heading', x: X, w: CW * 0.6, size: pt(9), role: 'mono', upper: true, fill: t.eyebrow, maxLines: 1 });
  const c1 = txt(ctx, { field: 'contact1', label: 'Contact line 1', x: X, w: CW * 0.62, size: pt(11), weight: 600, fill: t.ink, maxLines: 1 });
  const c2 = txt(ctx, { field: 'contact2', label: 'Contact line 2', x: X, w: CW * 0.62, size: pt(11), weight: 600, fill: t.ink, maxLines: 1 });
  const c3 = txt(ctx, { field: 'contact3', label: 'Contact line 3', x: X, w: CW * 0.62, size: pt(10), fill: t.muted, maxLines: 2 });
  const contactH = ct.h + mm(3) + c1.h + mm(1.5) + c2.h + mm(1.5) + c3.h;
  const contactTop = footY - mm(8) - contactH;
  if (contactTop < boxY + boxH + mm(4)) ctx.warn('s4b', 'The back page is too full: shorten the steps or the terms.');
  const url = txt(ctx, { field: 'url', label: 'Web address', x: X, w: CW, size: pt(11), role: 'mono', fill: t.eyebrow, maxLines: 1, anchor: 'end' });
  return (
    <>
      {title.at(top)}
      {steps}
      <rect x={X} y={boxY} width={CW} height={boxH} rx={mm(4)} fill={t.panel} />
      {tt.at(boxY + pad)}
      {termEls}
      {stack(contactTop, [ct, mm(3), c1, mm(1.5), c2, mm(1.5), c3]).el}
      {logo(ctx, { x: X, y: footY, h: lgH }).el}
      {url.at(footY + (lgH - url.h) / 2)}
    </>
  );
}

function leaflet(kind: Partner): Template {
  return printTemplate({
    id: `${kind}-leaflet`,
    name: kind === 'vet' ? 'Leaflet for vets · A5' : 'Leaflet for sellers · A5',
    where: 'Clinic visits, vet associations, pet shops and trade fairs',
    print: { trimW: 148, trimH: 210, bleed: 3, safe: 6, label: 'A5 · 148 × 210 mm · double-sided' },
    pages: ['Front', 'Back'],
    fields: FIELDS_LEAFLET,
    defaults: { theme: 'paper', photo: kind === 'vet' ? 'vet-farhana.jpg' : 'delivery-rider.jpg', species: 'dog' },
    themes: ['paper', 'sage'],
    photo: true,
    species: false,
    notes: 'Print on 170 gsm silk or matt. The QR code is a placeholder until the target link is decided.',
    render: (ctx) => (ctx.page === 0 ? leafletFront(ctx) : leafletBack(ctx)),
  });
}

function onePager(kind: Partner): Template {
  return printTemplate({
    id: `${kind}-onepager`,
    name: kind === 'vet' ? 'One-pager for vets · A4' : 'One-pager for sellers · A4',
    where: 'Email attachment (PDF), meetings and partner packs',
    print: { trimW: 210, trimH: 297, bleed: 3, safe: 8, label: 'A4 · 210 × 297 mm' },
    pages: [''],
    fields: FIELDS_ONEPAGER,
    defaults: { theme: 'paper', photo: kind === 'vet' ? 'vet-exam.jpg' : 'product-kibble.jpg', species: 'dog' },
    themes: ['paper', 'sage'],
    photo: true,
    species: false,
    notes: 'Works printed and as a PDF attachment. Print on 120–150 gsm.',
    render: (ctx) => {
      const { t, W, H, bleed: b } = ctx;
      const S = mm(9);
      const X = b + S;
      const CW = W - 2 * X;
      const bandH = mm(82) + b;
      const frost = COLOURS.frost;
      // Header band
      const lgH = mm(7.5);
      const phX = X + CW * 0.62;
      const phY = b + S;
      const phW = W - b - S - phX;
      const phH = bandH - phY - mm(10);
      const leftW = CW * 0.57;
      const eb = txt(ctx, { field: 'eyebrow', label: 'Eyebrow', x: X, w: leftW, size: pt(9.5), role: 'mono', upper: true, fill: COLOURS.marigold, maxLines: 2 });
      const hlTop = b + S + lgH + mm(9) + eb.h + mm(3.5);
      const hl = txt(ctx, { field: 'headline', label: 'Headline', x: X, w: leftW, size: pt(26), role: 'display', fill: frost, maxLines: Math.min(4, linesIn(ctx, bandH - mm(9) - hlTop, pt(26), 'display')) });
      // Lead
      const leadTop = bandH + mm(8);
      const lead = txt(ctx, { field: 'body', label: 'Body', x: X, w: CW, size: pt(12), fill: t.ink, maxLines: 4 });
      // Features 2 × 3
      const gap = mm(8);
      const colW = (CW - gap) / 2;
      let fy = leadTop + lead.h + mm(8);
      const feats: ReactNode[] = [];
      for (let row = 0; row < 3; row++) {
        let rowH = 0;
        for (let col = 0; col < 2; col++) {
          const i = row * 2 + col + 1;
          const fx = X + col * (colW + gap);
          const ft = txt(ctx, { field: `f${i}t`, label: `Feature ${i} title`, x: fx + mm(7), w: colW - mm(7), size: pt(12.5), role: 'display', weight: 700, fill: t.ink, maxLines: 2 });
          const fb = txt(ctx, { field: `f${i}b`, label: `Feature ${i} text`, x: fx + mm(7), w: colW - mm(7), size: pt(9.5), fill: t.muted, maxLines: 3 });
          feats.push(
            <g key={i}>
              {check(fx, fy + mm(0.2), mm(4.6), COLOURS.moss, COLOURS.paper)}
              {stack(fy, [ft, mm(1.6), fb]).el}
            </g>,
          );
          rowH = Math.max(rowH, ft.h + mm(1.6) + fb.h);
        }
        fy += rowH + mm(5);
      }
      // Steps panel
      const spY = fy + mm(1);
      const spPad = mm(6);
      const stT = txt(ctx, { field: 'stepsT', label: 'Steps heading', x: X + spPad, w: CW - 2 * spPad, size: pt(9.5), role: 'mono', upper: true, fill: t.eyebrow, maxLines: 1 });
      const sGap = mm(5);
      const sW = (CW - 2 * spPad - 3 * sGap) / 4;
      const num = mm(8);
      let sMax = 0;
      const stepEls: ReactNode[] = [];
      for (let i = 1; i <= 4; i++) {
        const sx = X + spPad + (i - 1) * (sW + sGap);
        const sy = spY + spPad + stT.h + mm(5);
        const st = txt(ctx, { field: `s${i}t`, label: `Step ${i}`, x: sx, w: sW, size: pt(10.5), weight: 600, fill: t.ink, maxLines: 3 });
        sMax = Math.max(sMax, num + mm(3) + st.h);
        stepEls.push(
          <g key={i}>
            <circle cx={sx + num / 2} cy={sy + num / 2} r={num / 2} fill={COLOURS.marigold} />
            <text x={sx + num / 2} y={sy + num / 2 + pt(10) * 0.36} fontFamily="DM Mono, monospace" fontSize={r(pt(10))} fontWeight={500} fill={COLOURS.pineInk} textAnchor="middle">
              {ctx.lang === 'bn' ? '০১২৩৪'[i] : String(i).padStart(2, '0')}
            </text>
            {st.at(sy + num + mm(3))}
          </g>,
        );
      }
      const spH = spPad + stT.h + mm(5) + sMax + spPad;
      // Bottom: terms (left), contact + QR (right)
      const btY = spY + spH + mm(8);
      const tW = CW * 0.48;
      const tT = txt(ctx, { field: 'termsT', label: 'Terms heading', x: X, w: tW, size: pt(9.5), role: 'mono', upper: true, fill: t.eyebrow, maxLines: 1 });
      const terms = ['terms1', 'terms2', 'terms3'].map((k, i) => txt(ctx, { field: k, label: `Term ${i + 1}`, x: X + mm(4), w: tW - mm(4), size: pt(10), fill: t.ink, maxLines: 3 }));
      let ty = btY + tT.h + mm(3.5);
      const termEls = terms.map((tm, i) => {
        const yy = ty;
        ty += tm.h + mm(2.4);
        if (!tm.h) return null;
        return (
          <g key={i}>
            <circle cx={X + mm(1)} cy={yy + pt(10) * 0.5} r={mm(0.9)} fill={COLOURS.marigold} />
            {tm.at(yy)}
          </g>
        );
      });
      const qr = mm(25);
      const cX = X + tW + mm(7);
      const cW = CW - tW - mm(7) - qr - mm(5);
      const c1 = txt(ctx, { field: 'contact1', label: 'Contact line 1', x: cX, w: cW, size: pt(10), weight: 600, fill: t.ink, maxLines: 1 });
      const c2 = txt(ctx, { field: 'contact2', label: 'Contact line 2', x: cX, w: cW, size: pt(10), weight: 600, fill: t.ink, maxLines: 2 });
      const c3 = txt(ctx, { field: 'contact3', label: 'Contact line 3', x: cX, w: cW, size: pt(9), fill: t.muted, maxLines: 2 });
      const contact = stack(btY + tT.h + mm(3.5), [c1, mm(1.4), c2, mm(1.4), c3]);
      // Footer CTA band
      const footH = mm(18) + b;
      const footY = H - footH;
      const cta = txt(ctx, { field: 'cta', label: 'Button', x: X, w: CW * 0.62, size: pt(17), role: 'display', fill: frost, maxLines: 1 });
      const lg2 = logo(ctx, { x: W - X, y: footY + (footH - b - mm(8)) / 2, h: mm(8), on: 'dark', anchor: 'end' });
      const contentBottom = Math.max(ty - mm(2.4), btY + qr, contact.bottom);
      if (contentBottom > footY - mm(6)) ctx.warn('f6b', 'The page is too full: shorten the features, steps or terms.');
      return (
        <>
          <rect x={0} y={0} width={W} height={bandH} fill={COLOURS.pineInk} />
          {photo(ctx, { x: phX, y: phY, w: phW, h: phH, r: mm(4), key: 'p' })}
          {beans({ x: phX + mm(4), y: phY + phH, scale: 2.1, rotate: -12 })}
          {logo(ctx, { x: X, y: b + S, h: lgH, on: 'dark' }).el}
          {eb.at(b + S + lgH + mm(9))}
          {hl.at(hlTop)}
          {lead.at(leadTop)}
          {feats}
          <rect x={X} y={spY} width={CW} height={spH} rx={mm(4)} fill={t.panel} />
          {stT.at(spY + spPad)}
          {stepEls}
          {tT.at(btY)}
          {termEls}
          {contact.el}
          {qrPlaceholder(ctx, { x: W - X - qr, y: btY, size: qr, bg: t.id === 'paper' ? COLOURS.sage : COLOURS.paper })}
          <rect x={0} y={footY} width={W} height={footH} fill={COLOURS.pineInk} />
          {cta.at(footY + (footH - b - cta.h) / 2)}
          {lg2.el}
        </>
      );
    },
  });
}

const businessCard: Template = printTemplate({
  id: 'business-card',
  name: 'Business card',
  where: 'Team cards, 3.5 × 2 in (the common Bangladesh size)',
  print: { trimW: 88.9, trimH: 50.8, bleed: 3, safe: 4, label: '3.5 × 2 in · 88.9 × 50.8 mm · double-sided' },
  pages: ['Front', 'Back'],
  fields: FIELDS_CARD,
  defaults: { theme: 'pine', photo: 'pet-mishti.jpg', species: 'cat' },
  themes: ['pine', 'marigold', 'sage'],
  photo: false,
  species: false,
  notes: 'Print on 350 gsm matt, with an optional soft-touch laminate on the front.',
  ground: (ctx) => (ctx.page === 0 ? ctx.t.bg : COLOURS.paper),
  render: (ctx) => {
    const { t, W, H, bleed: b } = ctx;
    const S = mm(4.5);
    const X = b + S;
    const CW = W - 2 * X;
    if (ctx.page === 0) {
      const lgH = mm(10);
      const tag = txt(ctx, { field: 'tagline', label: 'Tagline', x: X, w: CW, size: pt(8), fill: t.muted, maxLines: 1, anchor: 'middle' });
      const blockH = lgH + mm(4) + tag.h;
      const y0 = (H - blockH) / 2;
      return (
        <>
          {beans({ x: W - b - mm(4), y: b + mm(3), scale: 0.95, rotate: 24, opacity: 0.9 })}
          {logo(ctx, { x: W / 2, y: y0, h: lgH, anchor: 'middle' }).el}
          {tag.at(y0 + lgH + mm(4))}
        </>
      );
    }
    // Back: always paper, pine ink.
    const ink = COLOURS.pineInk;
    const muted = COLOURS.lichen;
    const back = { ...ctx, t: { ...t, ink, muted } };
    const icon = mm(9);
    const name = txt(back, { field: 'name', label: 'Name', x: X, w: CW - icon - mm(4), size: pt(12.5), role: 'display', fill: ink, maxLines: 1 });
    const role = txt(back, { field: 'role', label: 'Job title', x: X, w: CW - icon - mm(4), size: pt(8), fill: muted, maxLines: 1 });
    const lines = ['phone', 'email', 'web'].map((k) => txt(back, { field: k, label: k[0].toUpperCase() + k.slice(1), x: X, w: CW, size: pt(8), weight: 500, fill: ink, maxLines: 1 }));
    const addr = txt(back, { field: 'address', label: 'Address', x: X, w: CW * 0.9, size: pt(7), fill: muted, maxLines: 2 });
    const top = b + S;
    const head = stack(top, [name, mm(1), role]);
    const ruleY = head.bottom + mm(2.6);
    const info = stack(ruleY + mm(3.4), [lines[0], mm(0.9), lines[1], mm(0.9), lines[2], mm(1.8), addr]);
    if (info.bottom > H - b - mm(2.5)) ctx.warn('address', 'The card back is too full: shorten the address or the job title.');
    return (
      <>
        {head.el}
        <rect x={X} y={ruleY} width={mm(9)} height={mm(0.8)} rx={mm(0.4)} fill={COLOURS.marigold} />
        {info.el}
        {appIcon(W - X - icon, top, icon)}
      </>
    );
  },
});

/* ---------- all ---------- */

export const TEMPLATES: Template[] = [
  postSquare,
  postPortrait,
  story,
  tiktok,
  fbCover,
  linkAd,
  ...ads,
  bannerHero('waitlist'),
  bannerSquare('waitlist'),
  bannerStory('waitlist'),
  bannerHero('launch'),
  bannerSquare('launch'),
  bannerStory('launch'),
  leaflet('vet'),
  leaflet('seller'),
  onePager('vet'),
  onePager('seller'),
  businessCard,
];

export const TEMPLATE_BY_ID = Object.fromEntries(TEMPLATES.map((t) => [t.id, t])) as Record<string, Template>;

/** Size label: "1080 × 1080 px" or the print size. */
export function sizeLabel(t: Template) {
  return t.print ? t.print.label : `${t.w} × ${t.h} px`;
}

export function defaultCopy(id: string) {
  return COPY[id];
}
