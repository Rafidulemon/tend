'use client';

// SVG building blocks for the marketing templates. Each one is a function that
// measures first and returns its size plus an element, so layouts can stack
// blocks top-down or bottom-up and know exactly how much room is left.
// Output is plain SVG 1.1 with presentation attributes (no CSS, no foreignObject),
// which Figma imports as editable text, shapes and image fills.

import type { ReactNode } from 'react';
import { DPI, family, measureFamily, photoInfo, photoUrl, type FontRole, type Lang, type SpeciesId, type Theme, type ThemeId } from './brand';
import { ART_SRC, getArt, speciesSrc } from './art';
import { measure, wrap } from './text';

export type Content = Record<string, string>;
export type Settings = { theme: ThemeId; photo: string; species: SpeciesId };
export type Warning = { field: string; message: string };

export type Ctx = {
  lang: Lang;
  t: Theme;
  c: Content;
  s: Settings;
  /** Unique id prefix for clip paths and gradients in this render. */
  uid: string;
  page: number;
  /** Width and height of the artboard (px; print artboards are 300 dpi and include the bleed). */
  W: number;
  H: number;
  /** Print artboards: bleed in px (0 for screen templates). */
  bleed: number;
  warn: (field: string, message: string) => void;
  /** Next number for ids within this render. */
  n: () => number;
};

const bn = (ctx: Ctx) => ctx.lang === 'bn';

/* ---------- text ---------- */

export type TextOpts = {
  field?: string;
  text?: string;
  x: number;
  w: number;
  size: number;
  role?: FontRole;
  weight?: number;
  fill: string;
  /** Line height as a multiple of size. */
  lh?: number;
  maxLines?: number;
  /** Letter spacing in em. */
  ls?: number;
  anchor?: 'start' | 'middle' | 'end';
  upper?: boolean;
  /** Field label for warnings. */
  label?: string;
};

export type Block = { h: number; lines: string[]; width: number; at: (y: number) => ReactNode };

const EMPTY: Block = { h: 0, lines: [], width: 0, at: () => null };

/** A wrapped text block. `at(y)` places its top edge at y. */
export function txt(ctx: Ctx, o: TextOpts): Block {
  const raw = (o.text ?? (o.field ? ctx.c[o.field] : '') ?? '').trim();
  if (!raw) return EMPTY;
  const role = o.role ?? 'body';
  const isBn = bn(ctx);
  const text = o.upper && !isBn ? raw.toUpperCase() : raw;
  const weight = o.weight ?? (role === 'display' ? 800 : role === 'mono' ? 500 : 400);
  const ls = isBn ? 0 : (o.ls ?? (role === 'display' ? -0.03 : role === 'mono' ? 0.1 : 0));
  const lh = o.lh ?? (role === 'display' ? (isBn ? 1.32 : 1.04) : role === 'mono' ? (isBn ? 1.5 : 1.3) : isBn ? 1.62 : 1.42);
  const font = { family: measureFamily(role, ctx.lang), weight, size: o.size, ls };
  const maxLines = o.maxLines ?? Infinity;
  if (maxLines < 1) {
    if (o.field) ctx.warn(o.field, `${o.label ?? o.field} has no room left and is hidden. Shorten the copy above it.`);
    return EMPTY;
  }
  const wr = wrap(text, font, o.w, maxLines);
  if (wr.overflow && o.field) {
    ctx.warn(o.field, `${o.label ?? o.field} is too long: it was cut to ${maxLines} line${maxLines > 1 ? 's' : ''} (about ${wr.cut} characters over).`);
  }
  const gap = o.size * lh;
  const asc = o.size * (isBn ? 0.98 : 0.86);
  const desc = o.size * (isBn ? 0.36 : 0.24);
  const h = asc + (wr.lines.length - 1) * gap + desc;
  const ax = o.anchor === 'middle' ? o.x + o.w / 2 : o.anchor === 'end' ? o.x + o.w : o.x;
  return {
    h,
    lines: wr.lines,
    width: wr.widest,
    at: (y: number) => (
      <text
        x={r(ax)}
        y={r(y + asc)}
        fontFamily={family(role, ctx.lang)}
        fontSize={r(o.size)}
        fontWeight={weight}
        letterSpacing={ls ? r(ls * o.size) : undefined}
        fill={o.fill}
        textAnchor={o.anchor && o.anchor !== 'start' ? o.anchor : undefined}
        data-field={o.field}
      >
        {wr.lines.map((l, i) => (
          <tspan key={i} x={r(ax)} dy={i ? r(gap) : undefined}>
            {l}
          </tspan>
        ))}
      </text>
    ),
  };
}

/** How many lines of `size` fit in `room` px (for flowing layouts). */
export function linesIn(ctx: Ctx, room: number, size: number, role: FontRole = 'body', lh?: number) {
  const isBn = bn(ctx);
  const l = lh ?? (role === 'display' ? (isBn ? 1.32 : 1.04) : isBn ? 1.62 : 1.42);
  const asc = size * (isBn ? 0.98 : 0.86);
  const desc = size * (isBn ? 0.36 : 0.24);
  if (room < asc + desc) return 0;
  return 1 + Math.floor((room - asc - desc + 0.5) / (size * l));
}

/** Stack blocks top-down from y with gaps; returns the elements and the bottom edge. */
export function stack(y: number, items: (Block | number | null | false)[]) {
  const els: ReactNode[] = [];
  let cur = y;
  let lastWasGap = true;
  for (const it of items) {
    if (it === null || it === false) continue;
    if (typeof it === 'number') {
      if (!lastWasGap) cur += it;
      lastWasGap = true;
      continue;
    }
    if (!it.h) continue;
    els.push(<g key={els.length}>{it.at(cur)}</g>);
    cur += it.h;
    lastWasGap = false;
  }
  return { el: <>{els}</>, bottom: cur };
}

/* ---------- buttons, chips ---------- */

export type Pill = { w: number; h: number; at: (x: number, y: number) => ReactNode };

/** A pill button. Width follows the label; `maxW` caps it (the label is cut with a warning). */
export function pill(
  ctx: Ctx,
  o: { field?: string; text?: string; h: number; size: number; bg: string; fg: string; maxW: number; weight?: number; role?: FontRole; padX?: number; label?: string; stroke?: string; upper?: boolean },
): Pill {
  const raw = (o.text ?? (o.field ? ctx.c[o.field] : '') ?? '').trim();
  if (!raw) return { w: 0, h: 0, at: () => null };
  const role = o.role ?? 'body';
  const weight = o.weight ?? 700;
  const padX = o.padX ?? o.h * 0.48;
  const isBn = bn(ctx);
  const ls = role === 'mono' && !isBn ? 0.08 : 0;
  const text = o.upper && !isBn ? raw.toUpperCase() : raw;
  const font = { family: measureFamily(role, ctx.lang), weight, size: o.size, ls };
  const wr = wrap(text, font, o.maxW - padX * 2, 1);
  if (wr.overflow && o.field) ctx.warn(o.field, `${o.label ?? o.field} is too long for the button (about ${wr.cut} characters over).`);
  const w = Math.min(o.maxW, wr.widest + padX * 2);
  return {
    w,
    h: o.h,
    at: (x, y) => (
      <g>
        <rect x={r(x)} y={r(y)} width={r(w)} height={r(o.h)} rx={r(o.h / 2)} fill={o.bg} stroke={o.stroke} strokeWidth={o.stroke ? 2 : undefined} />
        <text
          x={r(x + w / 2)}
          y={r(y + o.h / 2 + o.size * (isBn ? 0.36 : 0.34))}
          fontFamily={family(role, ctx.lang)}
          fontSize={r(o.size)}
          fontWeight={weight}
          letterSpacing={ls ? r(ls * o.size) : undefined}
          fill={o.fg}
          textAnchor="middle"
          data-field={o.field}
        >
          {wr.lines[0]}
        </text>
      </g>
    ),
  };
}

/* ---------- photos ---------- */



/** A photo filling a (rounded) box, cropped to cover. Warns when a print photo is under 200 ppi. */
export function photo(ctx: Ctx, o: { x: number; y: number; w: number; h: number; r?: number; file?: string; align?: string; key?: string }): ReactNode {
  const file = o.file ?? ctx.s.photo;
  if (!file) return null;
  const id = `${ctx.uid}-ph-${o.key ?? ctx.n()}`;
  const info = photoInfo(file);
  if (info && ctx.bleed > 0) {
    const scale = Math.max(o.w / info.w, o.h / info.h); // artboard px per photo px
    const ppi = Math.round(DPI / scale);
    if (ppi < 200) ctx.warn('photo', `The photo prints at about ${ppi} ppi here (aim for 300). Use a higher-resolution original for print.`);
  }
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={r(o.x)} y={r(o.y)} width={r(o.w)} height={r(o.h)} rx={o.r ? r(o.r) : undefined} />
        </clipPath>
      </defs>
      <image
        href={photoUrl(file)}
        x={r(o.x)}
        y={r(o.y)}
        width={r(o.w)}
        height={r(o.h)}
        preserveAspectRatio={`${o.align ?? info?.focus ?? 'xMidYMid'} slice`}
        clipPath={`url(#${id})`}
        data-photo={file}
      />
    </g>
  );
}

/** A vertical fade (scrim) so text stays readable on a photo. */
export function scrim(ctx: Ctx, o: { x: number; y: number; w: number; h: number; color: string; from?: number; to?: number; dir?: 'down' | 'up'; key?: string }) {
  const id = `${ctx.uid}-sc-${o.key ?? ctx.n()}`;
  const [a, b] = o.dir === 'up' ? [o.to ?? 0.9, o.from ?? 0] : [o.from ?? 0, o.to ?? 0.9];
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={o.color} stopOpacity={a} />
          <stop offset="1" stopColor={o.color} stopOpacity={b} />
        </linearGradient>
      </defs>
      <rect x={r(o.x)} y={r(o.y)} width={r(o.w)} height={r(o.h)} fill={`url(#${id})`} />
    </g>
  );
}

/* ---------- brand artwork ---------- */

const LOGO_RATIO = 4277 / 920;

/** Nested <svg> with fetched brand artwork. */
function art(src: string, x: number, y: number, w: number, h: number, label: string): ReactNode {
  const a = getArt(src);
  if (!a) return <rect x={r(x)} y={r(y)} width={r(w)} height={r(h)} fill="none" />;
  return <svg x={r(x)} y={r(y)} width={r(w)} height={r(h)} viewBox={a.viewBox} preserveAspectRatio="xMidYMid meet" aria-label={label} dangerouslySetInnerHTML={{ __html: a.inner }} />;
}

/** The Pawly logo. `on` picks the wordmark colour (light ground → pine, dark → cream). */
export function logo(ctx: Ctx, o: { x: number; y: number; h: number; on?: 'light' | 'dark'; anchor?: 'start' | 'middle' | 'end' }) {
  const on = o.on ?? (ctx.t.dark ? 'dark' : 'light');
  const w = o.h * LOGO_RATIO;
  const x = o.anchor === 'middle' ? o.x - w / 2 : o.anchor === 'end' ? o.x - w : o.x;
  return { w, el: art(on === 'dark' ? ART_SRC.logoDark : ART_SRC.logoLight, x, o.y, w, o.h, 'Pawly') };
}

/** The app icon tile alone (for small sizes). */
export function appIcon(x: number, y: number, size: number) {
  return art(ART_SRC.icon, x, y, size, size, 'Pawly app icon');
}

/** A species illustration (round, cream ground). */
export function species(ctx: Ctx, o: { x: number; y: number; size: number; kind?: SpeciesId }) {
  return art(speciesSrc(o.kind ?? ctx.s.species), o.x, o.y, o.size, o.size, o.kind ?? ctx.s.species);
}

/** The four logo toe-beans as decoration. */
export function beans(o: { x: number; y: number; scale: number; rotate?: number; opacity?: number; colors?: string[] }) {
  const c = o.colors ?? ['#F26A44', '#F5B53F', '#48BFE3', '#A897F7'];
  const bean = 'M0 -42C18.5 -42 33 -21.8 33 -1.7C33 21.8 17.2 42 0 42C-17.2 42 -33 21.8 -33 -1.7C-33 -21.8 -18.5 -42 0 -42Z';
  const big = 'M0 -46C20.2 -46 36 -23.9 36 -1.8C36 23.9 18.7 46 0 46C-18.7 46 -36 23.9 -36 -1.8C-36 -23.9 -20.2 -46 0 -46Z';
  return (
    <g transform={`translate(${r(o.x)} ${r(o.y)}) rotate(${o.rotate ?? 0}) scale(${o.scale})`} opacity={o.opacity}>
      <path fill={c[0]} transform="translate(-114 0) rotate(-28)" d={bean} />
      <path fill={c[1]} transform="translate(-46 -66) rotate(-10)" d={big} />
      <path fill={c[2]} transform="translate(46 -66) rotate(10)" d={big} />
      <path fill={c[3]} transform="translate(114 0) rotate(28)" d={bean} />
    </g>
  );
}

/** A small check mark in a circle (bullets). */
export function check(x: number, y: number, size: number, bg: string, fg: string) {
  const s = size / 24;
  return (
    <g transform={`translate(${r(x)} ${r(y)}) scale(${r(s, 4)})`}>
      <circle cx="12" cy="12" r="12" fill={bg} />
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke={fg} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/* ---------- placeholders ---------- */

/**
 * Store badges, drawn as placeholders in the official proportions.
 * Swap in Apple's and Google's official badge artwork before publishing.
 */
export function storeBadges(ctx: Ctx, o: { x: number; y: number; h: number; gap?: number; anchor?: 'start' | 'middle' }) {
  const isBn = bn(ctx);
  const h = o.h;
  const items = [
    { small: isBn ? 'ডাউনলোড করুন' : 'Download on the', big: 'App Store', w: h * 3.0 },
    { small: isBn ? 'পাওয়া যাচ্ছে' : 'GET IT ON', big: 'Google Play', w: h * 3.38 },
  ];
  const gap = o.gap ?? h * 0.28;
  const total = items[0].w + items[1].w + gap;
  let x = o.anchor === 'middle' ? o.x - total / 2 : o.x;
  const els = items.map((it, i) => {
    const bx = x;
    x += it.w + gap;
    return (
      <g key={i} data-placeholder="store-badge">
        <rect x={r(bx)} y={r(o.y)} width={r(it.w)} height={r(h)} rx={r(h * 0.2)} fill="#000000" stroke="#A6A6A6" strokeWidth={r(Math.max(1, h * 0.02))} />
        <text x={r(bx + h * 0.32)} y={r(o.y + h * 0.4)} fontFamily={family('body', ctx.lang)} fontSize={r(h * 0.2)} fontWeight={500} fill="#FFFFFF">
          {it.small}
        </text>
        <text x={r(bx + h * 0.32)} y={r(o.y + h * 0.78)} fontFamily={family('body', 'en')} fontSize={r(h * 0.36)} fontWeight={600} fill="#FFFFFF" letterSpacing={r(-0.01 * h * 0.36)}>
          {it.big}
        </text>
      </g>
    );
  });
  return { w: total, el: <g>{els}</g> };
}

/** A QR-code placeholder (the target URL is still to be decided). */
export function qrPlaceholder(ctx: Ctx, o: { x: number; y: number; size: number; ink?: string; bg?: string }) {
  const n = 21;
  const cell = o.size / (n + 4);
  const ink = o.ink ?? '#10261F';
  const cells: ReactNode[] = [];
  const finder = (cx: number, cy: number) => {
    const p = o.x + (cx + 2) * cell;
    const q = o.y + (cy + 2) * cell;
    cells.push(
      <g key={`f${cx}${cy}`}>
        <rect x={r(p)} y={r(q)} width={r(cell * 7)} height={r(cell * 7)} fill={ink} />
        <rect x={r(p + cell)} y={r(q + cell)} width={r(cell * 5)} height={r(cell * 5)} fill={o.bg ?? '#FFFFFF'} />
        <rect x={r(p + cell * 2)} y={r(q + cell * 2)} width={r(cell * 3)} height={r(cell * 3)} fill={ink} />
      </g>,
    );
  };
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);
  // A fixed pseudo-random pattern, so the placeholder looks like a code but never scans.
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let yy = 0; yy < n; yy++) {
    for (let xx = 0; xx < n; xx++) {
      const inFinder = (xx < 8 && yy < 8) || (xx > n - 9 && yy < 8) || (xx < 8 && yy > n - 9);
      if (inFinder || rnd() < 0.55) continue;
      cells.push(<rect key={`${xx}-${yy}`} x={r(o.x + (xx + 2) * cell)} y={r(o.y + (yy + 2) * cell)} width={r(cell)} height={r(cell)} fill={ink} />);
    }
  }
  return (
    <g data-placeholder="qr">
      <rect x={r(o.x)} y={r(o.y)} width={r(o.size)} height={r(o.size)} rx={r(cell * 1.5)} fill={o.bg ?? '#FFFFFF'} />
      {cells}
      <rect x={r(o.x + o.size * 0.34)} y={r(o.y + o.size * 0.42)} width={r(o.size * 0.32)} height={r(o.size * 0.16)} rx={r(cell)} fill={o.bg ?? '#FFFFFF'} />
      <text x={r(o.x + o.size / 2)} y={r(o.y + o.size * 0.535)} fontFamily={family('mono', 'en')} fontSize={r(o.size * 0.09)} fontWeight={500} fill={ink} textAnchor="middle">
        {ctx.lang === 'bn' ? 'QR' : 'QR'}
      </text>
    </g>
  );
}

/* ---------- utils ---------- */

export function r(v: number, d = 1) {
  const p = 10 ** d;
  return Math.round(v * p) / p;
}

/** Width of a single line of text (for side-by-side layouts). */
export function lineWidth(ctx: Ctx, text: string, size: number, role: FontRole = 'body', weight = 400) {
  return measure(text, { family: measureFamily(role, ctx.lang), weight, size, ls: 0 });
}
