'use client';

// Developer inspect mode: hover/click any element inside the phone to read its
// real, computed CSS (in design pixels), measure distances between elements,
// and copy CSS or HTML. Values come from getComputedStyle, so they match exactly
// what is rendered.

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import s from './Inspector.module.css';

/* ------------------------------------------------------------------ tokens */

export type Token = { name: string; hex: string; use: string; cssVar: string };

export const COLOR_TOKENS: Token[] = [
  { name: 'Pine Ink', hex: '#10261F', use: 'Text, dark surfaces, primary buttons', cssVar: '--pawly-pine-ink' },
  { name: 'Pine', hex: '#1D3B30', use: 'Cards on dark', cssVar: '--pawly-pine' },
  { name: 'Sage Mist', hex: '#E8ECE4', use: 'App background', cssVar: '--pawly-sage' },
  { name: 'Paper', hex: '#FFFFFF', use: 'Cards and sheets', cssVar: '--pawly-paper' },
  { name: 'Marigold', hex: '#F3B33D', use: 'Care moments, main CTAs', cssVar: '--pawly-marigold' },
  { name: 'Marigold 20', hex: '#FBE7BC', use: 'Soft marigold fills', cssVar: '--pawly-marigold-20' },
  { name: 'Lilac', hex: '#C3B4F4', use: 'Sense (AI) only', cssVar: '--pawly-lilac' },
  { name: 'Persimmon', hex: '#C2441F', use: 'Overdue, missed, destructive', cssVar: '--pawly-persimmon' },
  { name: 'Lichen', hex: '#4F5E57', use: 'Secondary text on light', cssVar: '--pawly-lichen' },
  { name: 'Muted on dark', hex: '#A9BDB3', use: 'Secondary text on dark', cssVar: '--pawly-muted-dark' },
  { name: 'Text on dark', hex: '#F1F4EE', use: 'Primary text on dark', cssVar: '--pawly-text-dark' },
  { name: 'Hairline', hex: '#E3E8DF', use: 'Dividers on white', cssVar: '--pawly-hairline' },
  { name: 'Hairline strong', hex: '#C9D2C5', use: 'Borders, inactive tracks', cssVar: '--pawly-hairline-strong' },
];

const TOKEN_BY_HEX: Record<string, string> = Object.fromEntries(COLOR_TOKENS.map((t) => [t.hex.toLowerCase(), t.name]));

export const TYPE_TOKENS = [
  { role: 'Display', family: 'Bricolage Grotesque', stack: "'Bricolage Grotesque', sans-serif", use: 'Names, titles, big numbers (class .d)' },
  { role: 'Body / UI', family: 'Instrument Sans', stack: "'Instrument Sans', system-ui, sans-serif", use: 'Interface and reading text' },
  { role: 'Data', family: 'DM Mono', stack: "'DM Mono', ui-monospace, monospace", use: 'Times, doses, IDs, labels (class .m)' },
];

export const LAYOUT_TOKENS: [string, string][] = [
  ['Screen', 'fluid: 375 × 667 (iPhone SE) to 412 × 915 (large Android); designed at 390 × 844'],
  ['Top safe area', 'var(--safe-top): 54 px iPhone 15, 20 px SE, 36 px Android; content starts 2 px below'],
  ['Bottom safe area', 'var(--safe-bottom): 34 px iPhone 15, 0 SE, 20 px Android'],
  ['Side gutters', '16–20 px'],
  ['Tab dock', '66 px tall, 16 px inset, 22 px from bottom'],
  ['Cards', 'radius 20–26 px on Sage Mist'],
  ['Buttons', 'pills: radius = height ÷ 2 (44–56 px tall)'],
  ['Touch targets', '≥ 44 × 44 px'],
];

/* ------------------------------------------------------------------ helpers */

type Box = { x: number; y: number; w: number; h: number };
type Item = { prop: string; value: string; css?: string; swatch?: string; token?: string };
type Group = { title: string; items: Item[] };

export type ElementInfo = {
  el: Element;
  tag: string;
  label: string;
  path: { el: Element; label: string }[];
  box: Box;
  groups: Group[];
  css: string;
  html: string;
};

const r1 = (v: number) => String(Math.round(v * 10) / 10);
const pxNum = (v: string) => parseFloat(v) || 0;
const pxStr = (v: string) => `${r1(pxNum(v))}px`;

function parseColor(c: string): { hex: string; alpha: number } | null {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  const [r, g, b, a = 1] = parts;
  const hex = '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  return { hex, alpha: a };
}

function colorText(c: string) {
  const p = parseColor(c);
  if (!p) return c;
  if (p.alpha >= 1) return p.hex;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(p.hex.slice(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${Math.round(p.alpha * 100) / 100})`;
}

const colorsIn = (value: string) => value.replace(/rgba?\([^)]+\)/g, (m) => colorText(m));

function colorItem(prop: string, c: string): Item | null {
  const p = parseColor(c);
  if (!p || p.alpha === 0) return null;
  const text = colorText(c);
  const token = p.alpha >= 1 ? TOKEN_BY_HEX[p.hex.toLowerCase()] : undefined;
  return { prop, value: text, css: text, swatch: c, token };
}

function fontName(ff: string) {
  if (/Bricolage/i.test(ff)) return TYPE_TOKENS[0];
  if (/Instrument/i.test(ff)) return TYPE_TOKENS[1];
  if (/DM.?Mono/i.test(ff)) return TYPE_TOKENS[2];
  const first = ff.split(',')[0].replace(/["']/g, '').trim();
  return { role: '', family: first, stack: ff, use: '' };
}

function sides(cs: CSSStyleDeclaration, kind: 'padding' | 'margin') {
  const v = ['Top', 'Right', 'Bottom', 'Left'].map((sd) => r1(pxNum(cs.getPropertyValue(`${kind}-${sd.toLowerCase()}`))));
  if (v.every((x) => x === '0')) return null;
  const [t, rt, b, l] = v.map((x) => `${x}px`);
  if (t === rt && t === b && t === l) return t;
  if (t === b && rt === l) return `${t} ${rt}`;
  if (rt === l) return `${t} ${rt} ${b}`;
  return `${t} ${rt} ${b} ${l}`;
}

function radius(cs: CSSStyleDeclaration) {
  const v = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((x) =>
    x.includes('%') ? x : `${r1(pxNum(x))}px`,
  );
  if (v.every((x) => x === '0px')) return null;
  return v.every((x) => x === v[0]) ? v[0] : v.join(' ');
}

function hasOwnText(el: Element) {
  return Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
}

function labelOf(el: Element) {
  const aria = el.getAttribute('aria-label') || el.getAttribute('alt');
  if (aria) return aria;
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (text) return text.length > 42 ? `${text.slice(0, 42)}…` : text;
  return el.getAttribute('role') ?? '';
}

function tagOf(el: Element) {
  const t = el.tagName.toLowerCase();
  if (t === 'svg') return 'svg icon';
  if (t === 'a') return 'a · link';
  if (t === 'img') return 'img';
  return t;
}

export function boxOf(el: Element, root: Element, scale: number): Box {
  const r = el.getBoundingClientRect();
  const o = root.getBoundingClientRect();
  return { x: (r.left - o.left) / scale, y: (r.top - o.top) / scale, w: r.width / scale, h: r.height / scale };
}

function describe(el: Element, root: Element, scale: number): ElementInfo {
  const cs = getComputedStyle(el);
  const box = boxOf(el, root, scale);
  const tag = el.tagName.toLowerCase();
  const isSvg = tag === 'svg';
  const groups: Group[] = [];

  // Layout
  const layout: Item[] = [
    { prop: 'width', value: `${r1(box.w)}px` },
    { prop: 'height', value: `${r1(box.h)}px` },
  ];
  const display = cs.display;
  if (display !== 'block' && display !== 'inline' && !isSvg) layout.push({ prop: 'display', value: display });
  if (display.includes('flex')) {
    if (cs.flexDirection !== 'row') layout.push({ prop: 'flex-direction', value: cs.flexDirection });
    if (cs.flexWrap !== 'nowrap') layout.push({ prop: 'flex-wrap', value: cs.flexWrap });
    if (!['normal', 'flex-start', 'start'].includes(cs.justifyContent)) layout.push({ prop: 'justify-content', value: cs.justifyContent });
    if (!['normal', 'stretch'].includes(cs.alignItems)) layout.push({ prop: 'align-items', value: cs.alignItems });
  }
  if (display.includes('grid')) {
    layout.push({ prop: 'grid-template-columns', value: cs.gridTemplateColumns });
    if (cs.alignItems !== 'normal') layout.push({ prop: 'align-items', value: cs.alignItems });
  }
  if (display.includes('flex') || display.includes('grid')) {
    const rg = cs.rowGap;
    const cg = cs.columnGap;
    const g = (v: string) => (v === 'normal' ? '0px' : pxStr(v));
    if (g(rg) !== '0px' || g(cg) !== '0px') layout.push({ prop: 'gap', value: g(rg) === g(cg) ? g(rg) : `${g(rg)} ${g(cg)}` });
  }
  const parent = el.parentElement;
  if (parent && getComputedStyle(parent).display.includes('flex')) {
    if (cs.flexGrow !== '0' || cs.flexShrink !== '1' || cs.flexBasis !== 'auto') layout.push({ prop: 'flex', value: `${cs.flexGrow} ${cs.flexShrink} ${cs.flexBasis}` });
    if (cs.alignSelf !== 'auto') layout.push({ prop: 'align-self', value: cs.alignSelf });
  }
  if (cs.position !== 'static') {
    layout.push({ prop: 'position', value: cs.position });
    if (cs.position === 'absolute' || cs.position === 'fixed') {
      for (const k of ['top', 'right', 'bottom', 'left'] as const) {
        const inline = (el as HTMLElement).style?.[k];
        if (inline) layout.push({ prop: k, value: cs[k].endsWith('px') ? pxStr(cs[k]) : cs[k] });
      }
    }
  }
  const pad = sides(cs, 'padding');
  if (pad) layout.push({ prop: 'padding', value: pad });
  const mar = sides(cs, 'margin');
  if (mar) layout.push({ prop: 'margin', value: mar });
  if (cs.overflow !== 'visible') layout.push({ prop: 'overflow', value: cs.overflow });
  if (cs.boxSizing === 'border-box' && !isSvg) layout.push({ prop: 'box-sizing', value: 'border-box' });
  groups.push({ title: 'Layout', items: layout });

  // Appearance
  const look: Item[] = [];
  const bg = colorItem('background-color', cs.backgroundColor);
  if (bg) look.push(bg);
  if (cs.backgroundImage !== 'none') {
    const v = colorsIn(cs.backgroundImage).replace(/url\("?[^)"]*\/([^/")]+)"?\)/g, 'url(…/$1)');
    look.push({ prop: 'background-image', value: v });
  }
  const rad = radius(cs);
  if (rad) look.push({ prop: 'border-radius', value: rad });
  if (pxNum(cs.borderTopWidth) || pxNum(cs.borderRightWidth) || pxNum(cs.borderBottomWidth) || pxNum(cs.borderLeftWidth)) {
    look.push({ prop: 'border', value: `${pxStr(cs.borderTopWidth)} ${cs.borderTopStyle} ${colorText(cs.borderTopColor)}`, swatch: cs.borderTopColor });
  }
  if (cs.boxShadow !== 'none') look.push({ prop: 'box-shadow', value: colorsIn(cs.boxShadow) });
  if (cs.opacity !== '1') look.push({ prop: 'opacity', value: cs.opacity });
  if (cs.backdropFilter && cs.backdropFilter !== 'none') look.push({ prop: 'backdrop-filter', value: cs.backdropFilter });
  if (tag === 'img') {
    look.push({ prop: 'object-fit', value: cs.objectFit });
    if (cs.objectPosition !== '50% 50%') look.push({ prop: 'object-position', value: cs.objectPosition });
    const src = (el as HTMLImageElement).getAttribute('src') ?? '';
    look.push({ prop: 'src', value: src });
  }
  if (isSvg) {
    const stroke = colorItem('stroke', cs.stroke);
    if (stroke && el.getAttribute('stroke') !== 'none') look.push(stroke, { prop: 'stroke-width', value: el.getAttribute('stroke-width') ?? cs.strokeWidth });
    const fill = el.getAttribute('fill');
    if (fill && fill !== 'none') {
      const f = colorItem('fill', cs.fill);
      if (f) look.push(f);
    }
  }
  if (look.length) groups.push({ title: 'Appearance', items: look });

  // Typography
  const formy = ['input', 'textarea', 'button'].includes(tag);
  if (!isSvg && (hasOwnText(el) || formy)) {
    const f = fontName(cs.fontFamily);
    const fs = pxNum(cs.fontSize);
    const type: Item[] = [
      { prop: 'font-family', value: f.family, css: f.stack, token: f.role || undefined },
      { prop: 'font-size', value: pxStr(cs.fontSize) },
      { prop: 'font-weight', value: cs.fontWeight },
      { prop: 'line-height', value: cs.lineHeight === 'normal' ? 'normal' : `${pxStr(cs.lineHeight)} (${r1(pxNum(cs.lineHeight) / fs)})` },
    ];
    if (cs.letterSpacing !== 'normal' && pxNum(cs.letterSpacing) !== 0) {
      const em = Math.round((pxNum(cs.letterSpacing) / fs) * 1000) / 1000;
      type.push({ prop: 'letter-spacing', value: `${em}em (${r1(pxNum(cs.letterSpacing))}px)`, css: `${em}em` });
    }
    const col = colorItem('color', cs.color);
    if (col) type.push(col);
    if (cs.textTransform !== 'none') type.push({ prop: 'text-transform', value: cs.textTransform });
    if (!['start', 'left'].includes(cs.textAlign)) type.push({ prop: 'text-align', value: cs.textAlign });
    if (cs.textDecorationLine !== 'none') type.push({ prop: 'text-decoration', value: cs.textDecorationLine });
    if (cs.whiteSpace !== 'normal') type.push({ prop: 'white-space', value: cs.whiteSpace });
    groups.push({ title: 'Typography', items: type });
  }

  // Breadcrumb from the screen root down to the element (last 5 levels).
  const chain: Element[] = [];
  for (let n: Element | null = el; n && n !== root; n = n.parentElement) {
    if (n.classList.contains('scr')) break;
    chain.unshift(n);
  }
  const path = chain.slice(-5).map((n) => ({ el: n, label: tagOf(n).split(' ')[0] }));

  const label = labelOf(el);
  const lines = groups.flatMap((g) =>
    g.items
      .filter((i) => i.prop !== 'src')
      .map((i) => `  ${i.prop}: ${(i.css ?? i.value).replace(/ \([^)]*\)$/, '')};${i.token ? ` /* ${i.token} */` : ''}`),
  );
  const css = `/* ${tagOf(el)}${label ? ` · ${label}` : ''} */\n.element {\n${lines.join('\n')}\n}`;

  return { el, tag: tagOf(el), label, path, box, groups, css, html: el.outerHTML };
}

/* ------------------------------------------------------------------ redlines */

type Line = { x: number; y: number; len: number; vertical: boolean; value: number };

function redlines(a: Box, b: Box): Line[] {
  const contains = (o: Box, i: Box) => i.x >= o.x - 0.5 && i.y >= o.y - 0.5 && i.x + i.w <= o.x + o.w + 0.5 && i.y + i.h <= o.y + o.h + 0.5;
  const lines: Line[] = [];
  const inside = contains(b, a) ? [a, b] : contains(a, b) ? [b, a] : null;
  if (inside) {
    const [i, o] = inside;
    const cx = i.x + i.w / 2;
    const cy = i.y + i.h / 2;
    lines.push({ x: cx, y: o.y, len: i.y - o.y, vertical: true, value: i.y - o.y });
    lines.push({ x: cx, y: i.y + i.h, len: o.y + o.h - (i.y + i.h), vertical: true, value: o.y + o.h - (i.y + i.h) });
    lines.push({ x: o.x, y: cy, len: i.x - o.x, vertical: false, value: i.x - o.x });
    lines.push({ x: i.x + i.w, y: cy, len: o.x + o.w - (i.x + i.w), vertical: false, value: o.x + o.w - (i.x + i.w) });
    return lines.filter((l) => l.len > 0.5);
  }
  const ox1 = Math.max(a.x, b.x);
  const ox2 = Math.min(a.x + a.w, b.x + b.w);
  const oy1 = Math.max(a.y, b.y);
  const oy2 = Math.min(a.y + a.h, b.y + b.h);
  const lx = ox2 > ox1 ? (ox1 + ox2) / 2 : a.x + a.w / 2;
  const ly = oy2 > oy1 ? (oy1 + oy2) / 2 : a.y + a.h / 2;
  if (b.y >= a.y + a.h) lines.push({ x: lx, y: a.y + a.h, len: b.y - (a.y + a.h), vertical: true, value: b.y - (a.y + a.h) });
  if (a.y >= b.y + b.h) lines.push({ x: lx, y: b.y + b.h, len: a.y - (b.y + b.h), vertical: true, value: a.y - (b.y + b.h) });
  if (b.x >= a.x + a.w) lines.push({ x: a.x + a.w, y: ly, len: b.x - (a.x + a.w), vertical: false, value: b.x - (a.x + a.w) });
  if (a.x >= b.x + b.w) lines.push({ x: b.x + b.w, y: ly, len: a.x - (b.x + b.w), vertical: false, value: a.x - (b.x + b.w) });
  return lines.filter((l) => l.len > 0.5);
}

/* ------------------------------------------------------------------ hook */

export function useInspector(enabled: boolean, scale: number) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [lastRoot, setLastRoot] = useState<HTMLElement | null>(null);
  const [hover, setHover] = useState<Element | null>(null);
  const [sel, setSel] = useState<Element | null>(null);
  const [, setTick] = useState(0);

  // A new screen mounted: drop the old selection.
  if (root !== lastRoot) {
    setLastRoot(root);
    setHover(null);
    setSel(null);
  }

  useEffect(() => {
    if (!enabled || !root) return;
    const pick = (t: EventTarget | null): Element | null => {
      if (!(t instanceof Element) || t === root || !root.contains(t)) return null;
      if (t.closest('[data-insp-layer]')) return null;
      const svg = t.closest('svg');
      return svg && root.contains(svg) ? svg : t;
    };
    const onMove = (e: MouseEvent) => {
      const el = pick(e.target);
      setHover((prev) => (prev === el ? prev : el));
    };
    const onLeave = () => setHover(null);
    // Capture phase: the screen never sees the click, so links and controls don't fire.
    const onClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setSel(pick(e.target));
    };
    const onDown = (e: MouseEvent) => e.preventDefault();
    root.addEventListener('mousemove', onMove);
    root.addEventListener('mouseleave', onLeave);
    root.addEventListener('click', onClick, true);
    root.addEventListener('mousedown', onDown, true);
    return () => {
      root.removeEventListener('mousemove', onMove);
      root.removeEventListener('mouseleave', onLeave);
      root.removeEventListener('click', onClick, true);
      root.removeEventListener('mousedown', onDown, true);
    };
  }, [enabled, root]);

  useEffect(() => {
    if (!enabled) return;
    const onResize = () => setTick((t) => t + 1);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [enabled]);

  const clear = useCallback(() => setSel(null), []);

  const live = enabled && root;
  const info = live && sel && root.contains(sel) ? describe(sel, root, scale) : null;
  const hoverEl = live && hover && root.contains(hover) && hover !== sel ? hover : null;
  const hoverBox = hoverEl && root ? boxOf(hoverEl, root, scale) : null;

  let overlay: ReactNode = null;
  if (live) {
    const cs = info ? getComputedStyle(info.el) : null;
    const pad = cs
      ? { t: pxNum(cs.paddingTop), r: pxNum(cs.paddingRight), b: pxNum(cs.paddingBottom), l: pxNum(cs.paddingLeft) }
      : null;
    const lines = info && hoverBox ? redlines(info.box, hoverBox) : [];
    overlay = (
      <div className={s.layer} data-insp-layer="" aria-hidden="true">
        {hoverBox && hoverEl && (
          <div className={s.hover} style={{ left: hoverBox.x, top: hoverBox.y, width: hoverBox.w, height: hoverBox.h }}>
            {!info && (
              <span className={s.tag}>
                {tagOf(hoverEl)} · {r1(hoverBox.w)} × {r1(hoverBox.h)}
              </span>
            )}
          </div>
        )}
        {info && pad && (
          <div className={s.sel} style={{ left: info.box.x, top: info.box.y, width: info.box.w, height: info.box.h }}>
            {pad.t > 0 && <span className={s.pad} style={{ left: 0, right: 0, top: 0, height: pad.t }} />}
            {pad.b > 0 && <span className={s.pad} style={{ left: 0, right: 0, bottom: 0, height: pad.b }} />}
            {pad.l > 0 && <span className={s.pad} style={{ left: 0, top: pad.t, bottom: pad.b, width: pad.l }} />}
            {pad.r > 0 && <span className={s.pad} style={{ right: 0, top: pad.t, bottom: pad.b, width: pad.r }} />}
            <span className={s.size}>
              {r1(info.box.w)} × {r1(info.box.h)}
            </span>
          </div>
        )}
        {lines.map((l, i) => (
          <div
            key={i}
            className={s.line}
            style={l.vertical ? { left: l.x, top: l.y, height: l.len, width: 1 } : { left: l.x, top: l.y, width: l.len, height: 1 }}
          >
            <span className={l.vertical ? s.lineLabelV : s.lineLabelH}>{r1(l.value)}</span>
          </div>
        ))}
      </div>
    );
  }

  return { ref: setRoot, overlay, info, select: setSel, clear, hovering: !!hoverEl };
}

/* ------------------------------------------------------------------ panel */

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = useCallback((key: string, text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1400);
    });
  }, []);
  return { copied, copy };
}

export function InspectPanel({
  info,
  onSelect,
  onClear,
}: {
  info: ElementInfo | null;
  onSelect: (el: Element) => void;
  onClear: () => void;
}) {
  const { copied, copy } = useCopy();

  if (!info) {
    return (
      <div className={s.panel}>
        <div className={s.head}>
          <p className={s.eyebrow}>Inspect · for developers</p>
          <p className={s.hint}>Click any element on the phone to read its CSS. With one selected, hover another to measure the distance.</p>
        </div>

        <section className={s.section}>
          <p className={s.sectionTitle}>Colour tokens</p>
          <ul className={s.tokens}>
            {COLOR_TOKENS.map((t) => (
              <li key={t.hex}>
                <button type="button" className={s.token} onClick={() => copy(t.hex, t.hex)} title={`Copy ${t.hex}`}>
                  <span className={s.swatchLg} style={{ background: t.hex }} />
                  <span className={s.tokenText}>
                    <span className={s.tokenName}>{t.name}</span>
                    <span className={s.tokenMeta}>
                      {copied === t.hex ? 'Copied' : t.hex} · {t.use}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={s.ghost}
            onClick={() => copy('vars', `:root {\n${COLOR_TOKENS.map((t) => `  ${t.cssVar}: ${t.hex}; /* ${t.name} */`).join('\n')}\n}`)}
          >
            {copied === 'vars' ? 'Copied CSS variables' : 'Copy as CSS variables'}
          </button>
        </section>

        <section className={s.section}>
          <p className={s.sectionTitle}>Typography</p>
          {TYPE_TOKENS.map((t) => (
            <div key={t.family} className={s.typeRow}>
              <span className={s.tokenName}>
                {t.role} — {t.family}
              </span>
              <span className={s.tokenMeta}>{t.use}</span>
              <code className={s.code}>font-family: {t.stack};</code>
            </div>
          ))}
        </section>

        <section className={s.section}>
          <p className={s.sectionTitle}>Layout</p>
          <dl className={s.kv}>
            {LAYOUT_TOKENS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    );
  }

  const parent = info.path.length > 1 ? info.path[info.path.length - 2].el : null;

  return (
    <div className={s.panel}>
      <div className={s.head}>
        <div className={s.headRow}>
          <p className={s.eyebrow}>Inspect · selected</p>
          <button type="button" className={s.textBtn} onClick={onClear}>
            Clear
          </button>
        </div>
        <p className={s.elTitle}>
          <span className={s.elTag}>{info.tag}</span>
          {info.label && <span className={s.elLabel}>{info.label}</span>}
        </p>
        <div className={s.crumbs}>
          {info.path.map((p, i) => (
            <button
              key={i}
              type="button"
              className={p.el === info.el ? s.crumbOn : s.crumb}
              onClick={() => onSelect(p.el)}
              title="Select this element"
            >
              {p.label}
            </button>
          ))}
          {parent && (
            <button type="button" className={s.crumbUp} onClick={() => onSelect(parent)}>
              ↑ Parent
            </button>
          )}
        </div>
      </div>

      <div className={s.boxGrid}>
        {(
          [
            ['W', info.box.w],
            ['H', info.box.h],
            ['X', info.box.x],
            ['Y', info.box.y],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <span>{k}</span>
            <strong>{r1(v)}</strong>
          </div>
        ))}
      </div>

      {info.groups.map((g) => (
        <section key={g.title} className={s.section}>
          <p className={s.sectionTitle}>{g.title}</p>
          <dl className={s.props}>
            {g.items.map((it) => (
              <div key={it.prop}>
                <dt>{it.prop}</dt>
                <dd>
                  {it.swatch && <span className={s.swatch} style={{ background: it.swatch }} />}
                  <span className={s.value}>{it.value}</span>
                  {it.token && <span className={s.tokenChip}>{it.token}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <div className={s.actions}>
        <button type="button" className={s.primary} onClick={() => copy('css', info.css)}>
          {copied === 'css' ? 'Copied!' : 'Copy CSS'}
        </button>
        <button type="button" className={s.ghost} onClick={() => copy('html', info.html)}>
          {copied === 'html' ? 'Copied!' : 'Copy HTML'}
        </button>
      </div>
      <pre className={s.pre}>{info.css}</pre>
    </div>
  );
}
