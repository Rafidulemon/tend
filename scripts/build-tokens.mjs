#!/usr/bin/env node
// Builds the Pawly design tokens. Run: npm run tokens
//
// Reads  tokens/pawly.tokens.json (W3C DTCG: $type / $value / $description, {alias} references)
// Writes tokens/dist/variables.css   --pw-* CSS custom properties (light on :root, dark on [data-theme="dark"])
//        tokens/dist/expo.json       React Native / Expo theme (numbers, camelCase keys, expo-google-fonts faces)
//        tokens/dist/tailwind.json   Tailwind v3 `theme.extend` object
//        tokens/dist/tailwind-v4.css Tailwind v4 `@theme` blocks
//        tokens/dist/contrast.json   WCAG 2.1 contrast report for both themes
// and copies those five files plus the source into public/tokens/ (downloadable from the site).
//
// Exits non-zero if an alias is broken, a contract CSS variable is missing, or an enforced
// contrast pair fails. Plain Node ESM, no dependencies.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'tokens', 'pawly.tokens.json');
const DIST = join(ROOT, 'tokens', 'dist');
const PUBLIC = join(ROOT, 'public', 'tokens');
const PREFIX = 'pw';
const THEMES = ['light', 'dark'];

// Every variable the design-system contract (design/SPEC-design-system.md) requires.
const TYPE_STYLES = ['display-xl', 'display', 'title', 'headline', 'title-sm', 'body', 'body-sm', 'label', 'caption'];
const SEMANTIC_VARS = 'bg-canvas bg-surface bg-raised bg-sunken bg-inverse text-primary text-secondary text-inverse text-on-accent text-danger text-link border-subtle border-strong border-focus accent-care accent-care-soft accent-ai accent-ai-soft accent-success accent-success-soft danger danger-soft action-primary-bg action-primary-fg action-accent-bg action-accent-fg action-disabled-bg action-disabled-fg overlay'
  .split(' ')
  .map((n) => `--${PREFIX}-${n}`);
const CONTRACT_VARS = [
  ...SEMANTIC_VARS.map((n) => n.slice(PREFIX.length + 3)),
  ...'pine-ink pine moss sage paper marigold marigold-20 lilac lilac-20 persimmon persimmon-20 lichen hairline hairline-strong coral sky cream'.split(' ').map((n) => `brand-${n}`),
  ...'display body mono bengali'.split(' ').map((n) => `font-${n}`),
  ...TYPE_STYLES.flatMap((s) => ['size', 'line', 'weight', 'tracking'].map((p) => `type-${s}-${p}`)),
  ...'0 2 4 6 8 10 12 16 20 24 32 40 48 56 64 80'.split(' ').map((n) => `space-${n}`),
  ...'xs sm md lg xl 2xl pill'.split(' ').map((n) => `radius-${n}`),
  ...'1 2 3 4'.split(' ').map((n) => `shadow-${n}`),
  'duration-fast', 'duration-base', 'duration-slow', 'ease-standard',
].map((n) => `--${PREFIX}-${n}`);

// ---------------------------------------------------------------------------------------------
// Load, flatten, resolve aliases
// ---------------------------------------------------------------------------------------------

const errors = [];
const sourceText = readFileSync(SRC, 'utf8').replace(/^﻿/, '');
const tree = JSON.parse(sourceText);

/** @type {Map<string, {path: string[], type?: string, value: any, description?: string, extensions?: any}>} */
const tokens = new Map();
(function walk(node, path, inheritedType) {
  const type = node.$type ?? inheritedType;
  if (Object.prototype.hasOwnProperty.call(node, '$value')) {
    tokens.set(path.join('.'), { path, type, value: node.$value, description: node.$description, extensions: node.$extensions });
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$') || !child || typeof child !== 'object' || Array.isArray(child)) continue;
    walk(child, [...path, key], type);
  }
})(tree, [], undefined);

const ALIAS = /^\{([^{}]+)\}$/;

function resolveValue(value, seen = []) {
  if (typeof value === 'string') {
    const m = value.match(ALIAS);
    if (!m) return value;
    const ref = m[1];
    if (seen.includes(ref)) throw new Error(`Circular alias: ${[...seen, ref].join(' -> ')}`);
    const target = tokens.get(ref);
    if (!target) throw new Error(`Unknown alias {${ref}}${seen.length ? ` (via ${seen.join(' -> ')})` : ''}`);
    return resolveValue(target.value, [...seen, ref]);
  }
  if (Array.isArray(value)) return value.map((v) => resolveValue(v, seen));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveValue(v, seen)]));
  }
  return value;
}

function typeOf(token, seen = []) {
  if (token.type) return token.type;
  const m = typeof token.value === 'string' && token.value.match(ALIAS);
  if (m && !seen.includes(m[1]) && tokens.has(m[1])) return typeOf(tokens.get(m[1]), [...seen, m[1]]);
  return undefined;
}

for (const [name, token] of tokens) {
  try {
    token.resolved = resolveValue(token.value);
    token.type = typeOf(token);
    if (!token.type) errors.push(`Token ${name} has no $type`);
  } catch (err) {
    errors.push(`Token ${name}: ${err.message}`);
  }
}
if (errors.length) fail(errors);

const tok = (name) => {
  const t = tokens.get(name);
  if (!t) throw new Error(`Missing token ${name}`);
  return t;
};
const group = (prefix) => [...tokens.values()].filter((t) => t.path.join('.').startsWith(`${prefix}.`));
const node = (dotted) => dotted.split('.').reduce((n, k) => (n ? n[k] : undefined), tree);
const ext = (obj) => (obj && (obj.$extensions ?? obj.extensions)?.['app.pawly']) || {};
const aliasOf = (t) => (typeof t.value === 'string' && t.value.match(ALIAS)?.[1]) || null;

// ---------------------------------------------------------------------------------------------
// Value parsing and formatting
// ---------------------------------------------------------------------------------------------

const round = (n, d = 2) => Number(Number(n).toFixed(d));

function parseColor(v) {
  if (v && typeof v === 'object') {
    // DTCG 2025.10 object form: { colorSpace, components, alpha, hex }
    if (v.hex) return { ...parseColor(v.hex), a: v.alpha ?? 1 };
    if ((v.colorSpace ?? 'srgb') === 'srgb' && Array.isArray(v.components)) {
      const [r, g, b] = v.components.map((c) => Math.round(c * 255));
      return { r, g, b, a: v.alpha ?? 1 };
    }
    throw new Error(`Unsupported colour ${JSON.stringify(v)}`);
  }
  const s = String(v).trim();
  let m = s.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+)(%?))?\s*\)$/i);
  if (m) {
    const a = m[4] === undefined ? 1 : m[5] ? Number(m[4]) / 100 : Number(m[4]);
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a };
  }
  throw new Error(`Unsupported colour "${s}"`);
}

const hex6 = (c) => `#${[c.r, c.g, c.b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
const cssColor = (c) => (c.a >= 1 ? hex6(c) : `rgba(${c.r}, ${c.g}, ${c.b}, ${round(c.a)})`);

function parseDimension(v) {
  if (v && typeof v === 'object') return { value: Number(v.value), unit: v.unit };
  const m = String(v).trim().match(/^(-?[\d.]+)(px|rem|em|%)?$/);
  if (!m) throw new Error(`Unsupported dimension "${v}"`);
  return { value: Number(m[1]), unit: m[2] ?? 'px' };
}
const cssDim = (v) => {
  const d = parseDimension(v);
  return d.value === 0 ? '0px' : `${d.value}${d.unit}`;
};
const px = (v) => {
  const d = parseDimension(v);
  if (d.unit === 'px') return d.value;
  if (d.unit === 'rem') return d.value * 16;
  throw new Error(`Cannot convert ${d.value}${d.unit} to px`);
};

function parseDuration(v) {
  if (v && typeof v === 'object') return v.unit === 's' ? v.value * 1000 : Number(v.value);
  const m = String(v).trim().match(/^([\d.]+)(ms|s)$/);
  if (!m) throw new Error(`Unsupported duration "${v}"`);
  return m[2] === 's' ? Number(m[1]) * 1000 : Number(m[1]);
}

const GENERIC_FAMILIES = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong']);
const familyList = (v) => (Array.isArray(v) ? v : String(v).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')));
const cssFamily = (v) => familyList(v).map((f) => (GENERIC_FAMILIES.has(f) ? f : `'${f}'`)).join(', ');

const cssBezier = (v) => `cubic-bezier(${v.map((n) => round(n, 3)).join(', ')})`;

const shadowLayers = (v) => (Array.isArray(v) ? v : [v]);
function cssShadow(v) {
  return shadowLayers(v)
    .map((l) => {
      const parts = [l.offsetX, l.offsetY, l.blur].map((d) => (parseDimension(d).value === 0 ? '0' : cssDim(d)));
      if (l.spread && parseDimension(l.spread).value !== 0) parts.push(cssDim(l.spread));
      return `${l.inset ? 'inset ' : ''}${parts.join(' ')} ${cssColor(parseColor(l.color))}`;
    })
    .join(', ');
}

const cssEm = (n) => (Number(n) === 0 ? '0em' : `${round(n, 4)}em`);
const camel = (s) => s.replace(/[-.]+([a-z0-9])/gi, (_, c) => c.toUpperCase());

// ---------------------------------------------------------------------------------------------
// Collect token families
// ---------------------------------------------------------------------------------------------

const brand = group('color.brand').map((t) => ({ name: t.path.slice(2).join('-'), token: t, color: parseColor(t.resolved) }));

const semantic = Object.fromEntries(
  THEMES.map((theme) => [
    theme,
    group(`color.${theme}`).map((t) => {
      const key = t.path.slice(2).join('-');
      return { key, cssVar: `--${PREFIX}-${key}`, token: t, color: parseColor(t.resolved) };
    }),
  ]),
);

// Both themes must define exactly the same keys.
{
  const a = semantic.light.map((s) => s.key).sort().join();
  const b = semantic.dark.map((s) => s.key).sort().join();
  if (a !== b) errors.push('color.light and color.dark must define the same semantic keys');
}

const families = ['display', 'body', 'mono', 'bengali'].map((name) => {
  const t = tok(`font.family.${name}`);
  return { name, token: t, list: familyList(t.resolved), meta: ext(t) };
});

function typeScale(scale) {
  const g = node(`typography.${scale}`);
  return Object.keys(g)
    .filter((k) => !k.startsWith('$'))
    .map((style) => {
      const base = `typography.${scale}.${style}`;
      const family = tok(`${base}.family`);
      return {
        style,
        size: px(tok(`${base}.size`).resolved),
        line: px(tok(`${base}.lineHeight`).resolved),
        weight: Number(tok(`${base}.weight`).resolved),
        tracking: Number(tok(`${base}.letterSpacing`).resolved),
        familyAlias: aliasOf(family),
        familyName: (aliasOf(family) || '').split('.').pop() || 'body',
        family: familyList(family.resolved),
        transform: ext(g[style]).textTransform || null,
      };
    });
}
const typeMobile = typeScale('mobile');
const typeWeb = typeScale('web');

const bnRatio = {
  display: Number(tok('typography.bengali.lineHeightRatio.display').resolved),
  text: Number(tok('typography.bengali.lineHeightRatio.text').resolved),
};
const bnTracking = Number(tok('typography.bengali.letterSpacing').resolved);
const bnLine = (s) => Math.max(s.line, Math.ceil(s.size * (s.familyName === 'display' ? bnRatio.display : bnRatio.text)));

const space = group('space').map((t) => ({ name: t.path[1], value: t.resolved }));
const radius = group('radius').map((t) => ({ name: t.path[1], value: t.resolved }));
const shadows = {
  light: ['1', '2', '3', '4'].map((n) => ({ name: n, token: tok(`shadow.${n}`) })),
  dark: ['1', '2', '3', '4'].map((n) => ({ name: n, token: tok(`shadow.dark.${n}`) })),
};
const durations = group('motion.duration').map((t) => ({ name: t.path[2], ms: parseDuration(t.resolved) }));
const easings = group('motion.easing').map((t) => ({ name: t.path[2], value: t.resolved }));
const grids = ['mobile', 'tablet', 'web'].map((tier) => ({
  tier,
  columns: Number(tok(`grid.${tier}.columns`).resolved),
  margin: px(tok(`grid.${tier}.margin`).resolved),
  gutter: px(tok(`grid.${tier}.gutter`).resolved),
  maxWidth: px(tok(`grid.${tier}.maxWidth`).resolved),
}));
const breakpoints = group('breakpoint').map((t) => ({ name: t.path[1], px: px(t.resolved) }));
const meta = ext(tree);

// ---------------------------------------------------------------------------------------------
// variables.css
// ---------------------------------------------------------------------------------------------

const HEADER = `Pawly design tokens v${meta.version ?? '0'} — generated by scripts/build-tokens.mjs from tokens/pawly.tokens.json. Do not edit by hand; run \`npm run tokens\`.`;

function buildCss() {
  const L = [];
  const decl = (name, value, comment) => L.push(`  --${PREFIX}-${name}: ${value};${comment ? ` /* ${comment} */` : ''}`);
  const section = (title) => L.push('', `  /* ${title} */`);
  const semanticBlock = (theme) => {
    for (const s of semantic[theme]) {
      const a = aliasOf(s.token);
      L.push(`  ${s.cssVar}: ${cssColor(s.color)};${a ? ` /* ${a.replace('color.brand.', 'brand.')} */` : ''}`);
    }
  };

  L.push(`/* ${HEADER} */`, '');
  L.push(':root,', '[data-theme="light"] {', '  color-scheme: light;');
  section('Brand — raw palette, theme-independent');
  for (const b of brand) decl(`brand-${b.name}`, cssColor(b.color));
  section('Semantic colour — light');
  semanticBlock('light');
  section('Elevation — light');
  for (const s of shadows.light) decl(`shadow-${s.name}`, cssShadow(s.token.resolved), s.token.description?.replace(/\.$/, ''));
  L.push('}', '');

  L.push('[data-theme="dark"] {', '  color-scheme: dark;');
  section('Semantic colour — dark');
  semanticBlock('dark');
  section('Elevation — dark');
  for (const s of shadows.dark) decl(`shadow-${s.name}`, cssShadow(s.token.resolved));
  L.push('}', '');

  L.push(':root {');
  L.push('  /* Fonts — literal stacks; the web app may point these at next/font variables */');
  for (const f of families) decl(`font-${f.name}`, cssFamily(f.list));
  section('Type — mobile scale (size / line / weight / tracking / family)');
  for (const s of typeMobile) {
    decl(`type-${s.style}-size`, `${s.size}px`);
    decl(`type-${s.style}-line`, `${s.line}px`);
    decl(`type-${s.style}-weight`, String(s.weight));
    decl(`type-${s.style}-tracking`, cssEm(s.tracking));
    decl(`type-${s.style}-family`, `var(--${PREFIX}-font-${s.familyName})`, s.transform ? `text-transform: ${s.transform}` : '');
  }
  section('Space — name = px');
  for (const s of space) decl(`space-${s.name}`, cssDim(s.value));
  section('Radius');
  for (const r of radius) decl(`radius-${r.name}`, cssDim(r.value));
  section('Motion');
  for (const d of durations) decl(`duration-${d.name}`, `${d.ms}ms`);
  for (const e of easings) decl(`ease-${e.name}`, cssBezier(e.value));
  section('Layout — grid and breakpoints (breakpoints are for reference; custom properties cannot be used in @media)');
  for (const g of grids) {
    decl(`grid-${g.tier}-columns`, String(g.columns));
    decl(`grid-${g.tier}-margin`, `${g.margin}px`);
    decl(`grid-${g.tier}-gutter`, `${g.gutter}px`);
    decl(`grid-${g.tier}-max-width`, `${g.maxWidth}px`);
  }
  for (const b of breakpoints) decl(`breakpoint-${b.name}`, `${b.px}px`);
  L.push('}', '');

  L.push('/* Bangla: taller lines, no tracking (conjuncts and matras need room). Applies wherever lang="bn". */');
  L.push(':lang(bn) {');
  for (const s of typeMobile) {
    decl(`type-${s.style}-line`, `${bnLine(s)}px`);
    decl(`type-${s.style}-tracking`, cssEm(bnTracking));
  }
  L.push('}', '');
  return L.join('\n');
}

// ---------------------------------------------------------------------------------------------
// expo.json
// ---------------------------------------------------------------------------------------------

const WEIGHT_NAMES = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' };
const nearestWeight = (available, w) =>
  available.reduce((best, a) => {
    const d = Math.abs(a - w);
    const bd = Math.abs(best - w);
    return d < bd || (d === bd && a > best) ? a : best;
  }, available[0]);
const face = (fam, w) => `${fam.meta.expoPrefix}_${w}${WEIGHT_NAMES[w]}`;
const famByName = Object.fromEntries(families.map((f) => [f.name, f]));

function buildExpo() {
  const colors = Object.fromEntries(
    THEMES.map((theme) => [theme, Object.fromEntries(semantic[theme].map((s) => [camel(s.key), cssColor(s.color).replace(/, /g, ',')]))]),
  );
  const brandOut = Object.fromEntries(brand.map((b) => [camel(b.name), cssColor(b.color)]));

  const fonts = { packages: {} };
  for (const f of families) {
    fonts.packages[f.name] = f.meta.expoPackage;
    fonts[f.name] = Object.fromEntries(f.meta.weights.map((w) => [String(w), face(f, w)]));
  }
  const used = new Set();
  const nativeStyle = (s, bn) => {
    const fam = bn ? famByName.bengali : famByName[s.familyName];
    const w = nearestWeight(fam.meta.weights, s.weight);
    const fontFamily = face(fam, w);
    used.add(fontFamily);
    const out = {
      fontFamily,
      fontSize: s.size,
      lineHeight: bn ? bnLine(s) : s.line,
      letterSpacing: bn ? round(s.size * bnTracking) : round(s.size * s.tracking),
    };
    if (s.transform && !bn) out.textTransform = s.transform;
    return out;
  };
  const typography = Object.fromEntries(typeMobile.map((s) => [camel(s.style), nativeStyle(s, false)]));
  const typographyBn = Object.fromEntries(typeMobile.map((s) => [camel(s.style), nativeStyle(s, true)]));
  const typographyWeb = Object.fromEntries(typeWeb.map((s) => [camel(s.style), nativeStyle(s, false)]));
  fonts.required = [...used].sort();

  const rnShadow = (t) => {
    const l = shadowLayers(t.resolved)[0];
    const c = parseColor(l.color);
    return {
      shadowColor: hex6(c),
      shadowOffset: { width: px(l.offsetX), height: px(l.offsetY) },
      shadowOpacity: round(c.a),
      shadowRadius: round(px(l.blur) / 2, 1),
      elevation: ext(t).androidElevation ?? 0,
    };
  };

  return {
    $meta: {
      name: 'Pawly design tokens',
      version: meta.version,
      generatedFrom: 'tokens/pawly.tokens.json',
      notes: [
        'Pick colors with useColorScheme(): colors[scheme] and shadows[scheme]. Dark is "for later"; ship light first.',
        'typography styles omit fontWeight on purpose: each weight is its own font file (fontFamily). Setting fontWeight with a custom font breaks it on Android.',
        'typographyBn: same scale for Bangla strings (Noto Sans Bengali, taller lines, no tracking, no uppercase).',
        'Load every face in fonts.required with useFonts() from the packages in fonts.packages. Display weight 750 maps to the 800 static face.',
        'letterSpacing, lineHeight, fontSize, spacing, radius and grid values are density-independent pixels.',
      ],
    },
    colors,
    brand: brandOut,
    fonts,
    typography,
    typographyBn,
    typographyWeb,
    spacing: Object.fromEntries(space.map((s) => [s.name, px(s.value)])),
    radius: Object.fromEntries(radius.map((r) => [r.name, px(r.value)])),
    shadows: Object.fromEntries(THEMES.map((theme) => [theme, Object.fromEntries(shadows[theme].map((s) => [s.name, rnShadow(s.token)]))])),
    grid: Object.fromEntries(grids.map((g) => [g.tier, { columns: g.columns, margin: g.margin, gutter: g.gutter, maxWidth: g.maxWidth }])),
    breakpoints: Object.fromEntries(breakpoints.map((b) => [b.name, b.px])),
    motion: {
      duration: Object.fromEntries(durations.map((d) => [d.name, d.ms])),
      easing: Object.fromEntries(easings.map((e) => [e.name, e.value])),
    },
  };
}

// ---------------------------------------------------------------------------------------------
// tailwind.json (v3 theme.extend) and tailwind-v4.css
// Everything is namespaced `pw-` so it never collides with Tailwind's defaults, and the class
// mirrors the CSS variable: --pw-bg-canvas -> bg-pw-bg-canvas, --pw-space-16 -> p-pw-16.
// ---------------------------------------------------------------------------------------------

const v = (name) => `var(--${PREFIX}-${name})`;

function buildTailwind() {
  const colors = { [PREFIX]: {} };
  for (const b of brand) colors[PREFIX][`brand-${b.name}`] = cssColor(b.color);
  for (const s of semantic.light) colors[PREFIX][s.key] = v(s.key);

  const fontSize = {};
  for (const s of typeMobile) {
    fontSize[`${PREFIX}-${s.style}`] = [
      `${s.size}px`,
      {
        lineHeight: `var(--${PREFIX}-type-${s.style}-line, ${s.line}px)`,
        letterSpacing: `var(--${PREFIX}-type-${s.style}-tracking, ${cssEm(s.tracking)})`,
        fontWeight: String(s.weight),
      },
    ];
  }
  for (const s of typeWeb) {
    fontSize[`${PREFIX}-web-${s.style}`] = [`${s.size}px`, { lineHeight: `${s.line}px`, letterSpacing: cssEm(s.tracking), fontWeight: String(s.weight) }];
  }

  return {
    colors,
    fontFamily: Object.fromEntries(families.map((f) => [`${PREFIX}-${f.name}`, [`var(--${PREFIX}-font-${f.name}, ${cssFamily(f.list)})`]])),
    fontSize,
    spacing: Object.fromEntries(space.map((s) => [`${PREFIX}-${s.name}`, cssDim(s.value)])),
    borderRadius: Object.fromEntries(radius.map((r) => [`${PREFIX}-${r.name}`, cssDim(r.value)])),
    boxShadow: Object.fromEntries(shadows.light.map((s) => [`${PREFIX}-${s.name}`, v(`shadow-${s.name}`)])),
    screens: Object.fromEntries(breakpoints.filter((b) => b.px > 0).map((b) => [b.name, `${b.px}px`])),
    maxWidth: Object.fromEntries(grids.map((g) => [`${PREFIX}-${g.tier}`, `${g.maxWidth}px`])),
    transitionDuration: Object.fromEntries(durations.map((d) => [`${PREFIX}-${d.name}`, `${d.ms}ms`])),
    transitionTimingFunction: Object.fromEntries(easings.map((e) => [`${PREFIX}-${e.name}`, cssBezier(e.value)])),
  };
}

function buildTailwindV4() {
  const L = [`/* ${HEADER} */`, '/* Tailwind v4: @import "tailwindcss"; then @import this file. Classes: bg-pw-bg-canvas, text-pw-body, p-pw-16, rounded-pw-lg, shadow-pw-3, tablet:… */', '', '@import "./variables.css";', ''];
  L.push('@theme {');
  for (const b of brand) L.push(`  --color-${PREFIX}-brand-${b.name}: ${cssColor(b.color)};`);
  for (const s of typeWeb) {
    const k = `--text-${PREFIX}-web-${s.style}`;
    L.push(`  ${k}: ${s.size}px;`, `  ${k}--line-height: ${s.line}px;`, `  ${k}--letter-spacing: ${cssEm(s.tracking)};`, `  ${k}--font-weight: ${s.weight};`);
  }
  for (const s of space) L.push(`  --spacing-${PREFIX}-${s.name}: ${cssDim(s.value)};`);
  for (const r of radius) L.push(`  --radius-${PREFIX}-${r.name}: ${cssDim(r.value)};`);
  for (const g of grids) L.push(`  --container-${PREFIX}-${g.tier}: ${g.maxWidth}px;`);
  for (const b of breakpoints.filter((x) => x.px > 0)) L.push(`  --breakpoint-${b.name}: ${b.px}px;`);
  for (const e of easings) L.push(`  --ease-${PREFIX}-${e.name}: ${cssBezier(e.value)};`);
  L.push('}', '');
  L.push('/* Theme-aware values: `inline` so utilities read the --pw-* variable where they are used (data-theme, :lang(bn)). */');
  L.push('@theme inline {');
  for (const s of semantic.light) L.push(`  --color-${PREFIX}-${s.key}: ${v(s.key)};`);
  for (const f of families) L.push(`  --font-${PREFIX}-${f.name}: ${v(`font-${f.name}`)};`);
  for (const s of typeMobile) {
    const k = `--text-${PREFIX}-${s.style}`;
    L.push(`  ${k}: ${v(`type-${s.style}-size`)};`, `  ${k}--line-height: ${v(`type-${s.style}-line`)};`, `  ${k}--letter-spacing: ${v(`type-${s.style}-tracking`)};`, `  ${k}--font-weight: ${v(`type-${s.style}-weight`)};`);
  }
  for (const s of shadows.light) L.push(`  --shadow-${PREFIX}-${s.name}: ${v(`shadow-${s.name}`)};`);
  L.push('}', '');
  for (const d of durations) L.push(`@utility duration-${PREFIX}-${d.name} {`, `  transition-duration: ${v(`duration-${d.name}`)};`, '}');
  L.push('');
  return L.join('\n');
}

// ---------------------------------------------------------------------------------------------
// contrast.json — WCAG 2.1 relative luminance and contrast ratio
// ---------------------------------------------------------------------------------------------

const channel = (c8) => {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (c) => 0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
const over = (fg, bg) => (fg.a >= 1 ? fg : { r: Math.round(fg.r * fg.a + bg.r * (1 - fg.a)), g: Math.round(fg.g * fg.a + bg.g * (1 - fg.a)), b: Math.round(fg.b * fg.a + bg.b * (1 - fg.a)), a: 1 });
const contrast = (fg, bg) => {
  const a = luminance(over(fg, bg));
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};
const MIN = { text: 4.5, 'large-text': 3, ui: 3 };
function level(use, r) {
  if (use === 'text') return r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA-large-only' : 'fail';
  if (use === 'large-text') return r >= 4.5 ? 'AAA' : r >= 3 ? 'AA' : 'fail';
  return r >= 3 ? 'AA' : 'fail';
}

// [fg, bg, use, context, options]. Keys are semantic paths without the theme (CSS var minus --pw-).
const SURFACES = ['bg-canvas', 'bg-surface', 'bg-raised', 'bg-sunken'];
const PAIRS = [
  ...SURFACES.map((bg) => ['text-primary', bg, 'text', 'Body copy']),
  ...SURFACES.map((bg) => ['text-secondary', bg, 'text', 'Secondary copy, helper text, metadata']),
  ...['bg-canvas', 'bg-surface', 'bg-raised'].map((bg) => ['text-link', bg, 'text', 'Inline link']),
  ...['bg-canvas', 'bg-surface', 'bg-raised', 'danger-soft'].map((bg) => ['text-danger', bg, 'text', 'Error, overdue and missed text']),
  ['text-inverse', 'bg-inverse', 'text', 'Text on the dock, toasts, dark panels'],
  ['text-on-accent', 'accent-care', 'text', 'Text and icons on marigold'],
  ['text-on-accent', 'accent-ai', 'text', 'Text and icons on Sense lilac'],
  ['text-primary', 'accent-care-soft', 'text', 'Text on soft care ground'],
  ['text-secondary', 'accent-care-soft', 'text', 'Secondary text on soft care ground'],
  ['text-primary', 'accent-ai-soft', 'text', 'Text on soft Sense ground'],
  ['text-secondary', 'accent-ai-soft', 'text', 'Secondary text on soft Sense ground'],
  ['text-primary', 'accent-success-soft', 'text', 'Text on soft success ground'],
  ['accent-success', 'accent-success-soft', 'text', 'Success text on soft success ground'],
  ['text-primary', 'danger-soft', 'text', 'Text in the record-alert card'],
  ['text-secondary', 'danger-soft', 'text', 'Secondary text in the record-alert card'],
  ['accent-success', 'bg-surface', 'text', 'Success text ("Saved", "Done")'],
  ['accent-success', 'bg-canvas', 'text', 'Success text on canvas'],
  ['text-inverse', 'accent-success', 'text', 'Solid success badge / toast'],
  ['action-primary-fg', 'action-primary-bg', 'text', 'Primary button label'],
  ['action-accent-fg', 'action-accent-bg', 'text', 'Accent (marigold) button label'],
  ['action-primary-fg', 'danger', 'text', 'Danger (destructive) button label'],
  ['danger', 'bg-canvas', 'large-text', 'Stamps, big overdue numbers (>=24px or >=18.7px bold)'],
  ['danger', 'bg-surface', 'large-text', 'Stamps, big overdue numbers on cards'],
  ...SURFACES.map((bg) => ['border-strong', bg, 'ui', 'Input / control border (WCAG 1.4.11)']),
  ...['bg-canvas', 'bg-surface', 'bg-raised'].map((bg) => ['border-focus', bg, 'ui', 'Focus ring']),
  ['danger', 'bg-surface', 'ui', 'Error border, missed marker, danger icon'],
  ['danger', 'bg-canvas', 'ui', 'Missed marker on canvas'],
  ['accent-success', 'bg-surface', 'ui', 'Done check icon'],
  ['action-primary-bg', 'bg-canvas', 'ui', 'Primary button shape'],
  ['accent-care', 'bg-inverse', 'ui', 'Active dock pill and focus ring on the light-theme dock', { themes: ['light'] }],
  ['accent-care', 'bg-raised', 'ui', 'Active dock pill (the dock sits on bg-raised in dark theme)', { themes: ['dark'] }],
  // Informational: reported, not enforced.
  ['action-disabled-fg', 'action-disabled-bg', 'text', 'Disabled button label', { enforced: false, note: 'Inactive controls are exempt from WCAG 1.4.3; kept near 3:1 so the label stays readable.' }],
  ['accent-care', 'bg-surface', 'ui', 'Marigold as a line or ring on cards', { enforced: false, note: 'Marigold is a fill, never the only cue: pair it with a text/icon label in text-on-accent, or outline it in border-strong.' }],
  ['accent-care', 'bg-canvas', 'ui', 'Marigold as a line or ring on canvas', { enforced: false, note: 'As above: decorative unless paired with a label or a border-strong outline.' }],
  ['accent-ai', 'bg-surface', 'ui', 'Lilac as a line on cards', { enforced: false, note: 'Lilac marks Sense cards as a fill; the card content carries the meaning.' }],
  ['text-secondary', 'accent-ai', 'text', 'Secondary text on lilac', { enforced: false, note: 'Avoid in light theme: on lilac use text-on-accent for all text.' }],
  ['border-subtle', 'bg-surface', 'ui', 'Hairline divider', { enforced: false, note: 'Decorative; never the only boundary of a control.' }],
];

function buildContrast() {
  const rows = [];
  for (const theme of THEMES) {
    const byKey = Object.fromEntries(semantic[theme].map((s) => [s.key, s]));
    for (const [fgKey, bgKey, use, context, opts = {}] of PAIRS) {
      if (opts.themes && !opts.themes.includes(theme)) continue;
      const fg = byKey[fgKey];
      const bg = byKey[bgKey];
      if (!fg || !bg) {
        errors.push(`Contrast pair references unknown token: ${fgKey} on ${bgKey}`);
        continue;
      }
      const ratio = contrast(fg.color, bg.color);
      const required = MIN[use];
      rows.push({
        theme,
        fg: fg.cssVar,
        bg: bg.cssVar,
        fgHex: cssColor(fg.color),
        bgHex: cssColor(bg.color),
        ratio: Math.floor(ratio * 100) / 100,
        use,
        required,
        pass: ratio >= required,
        level: level(use, ratio),
        enforced: opts.enforced !== false,
        context,
        ...(opts.note ? { note: opts.note } : {}),
      });
    }
  }
  return rows;
}

// ---------------------------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------------------------

function fail(list) {
  console.error(`\n✖ Token build failed:\n  - ${list.join('\n  - ')}\n`);
  process.exit(1);
}

let css, expo, tailwind, tailwindV4, report;
try {
  css = buildCss();
  expo = buildExpo();
  tailwind = buildTailwind();
  tailwindV4 = buildTailwindV4();
  report = buildContrast();
} catch (err) {
  fail([err.message]);
}

// Contract check: every required variable is emitted, and every semantic one in both themes.
const darkBlock = css.slice(css.indexOf('[data-theme="dark"] {'), css.indexOf('}', css.indexOf('[data-theme="dark"] {')));
for (const name of CONTRACT_VARS) if (!css.includes(`${name}:`)) errors.push(`Contract variable ${name} is not emitted`);
for (const name of SEMANTIC_VARS) if (!darkBlock.includes(`${name}:`)) errors.push(`Dark theme is missing ${name}`);
if (errors.length) fail(errors);

mkdirSync(DIST, { recursive: true });
const outputs = {
  'variables.css': css,
  'expo.json': `${JSON.stringify(expo, null, 2)}\n`,
  'tailwind.json': `${JSON.stringify(tailwind, null, 2)}\n`,
  'tailwind-v4.css': tailwindV4,
  'contrast.json': `${JSON.stringify(report, null, 2)}\n`,
};
for (const [file, content] of Object.entries(outputs)) writeFileSync(join(DIST, file), content);

// Summary
const failed = report.filter((r) => r.enforced && !r.pass);
const info = report.filter((r) => !r.enforced);
const enforced = report.length - info.length;
const pad = (s, n) => String(s).padEnd(n);
console.log(`Pawly tokens v${meta.version}: ${tokens.size} tokens, ${brand.length} brand colours, ${semantic.light.length} semantic colours x ${THEMES.length} themes`);
console.log(`Contrast (WCAG 2.1): ${enforced - failed.length}/${enforced} enforced pairs pass, ${info.length} informational`);
for (const r of report) {
  const mark = r.pass ? (r.enforced ? 'ok  ' : 'info') : r.enforced ? 'FAIL' : 'info';
  if (mark === 'ok  ' && !process.argv.includes('--verbose')) continue;
  console.log(`  ${mark} ${pad(r.theme, 5)} ${pad(r.fg, 24)} on ${pad(r.bg, 24)} ${pad(r.ratio.toFixed(2), 6)} ${pad(r.use, 10)} min ${r.required}  ${r.level}`);
}
const low = report.filter((r) => r.enforced && r.pass).sort((a, b) => a.ratio / a.required - b.ratio / b.required).slice(0, 5);
console.log(`  Tightest passing: ${low.map((r) => `${r.theme} ${r.fg.replace('--pw-', '')}/${r.bg.replace('--pw-', '')} ${r.ratio.toFixed(2)}`).join(' · ')}`);

if (failed.length) {
  console.error(`\n✖ ${failed.length} enforced contrast pair(s) fail. Adjust the tokens in tokens/pawly.tokens.json. public/tokens was not updated.`);
  process.exit(1);
}

mkdirSync(PUBLIC, { recursive: true });
for (const file of Object.keys(outputs)) copyFileSync(join(DIST, file), join(PUBLIC, file));
copyFileSync(SRC, join(PUBLIC, 'pawly.tokens.json'));
console.log(`Wrote ${Object.keys(outputs).map((f) => relative(ROOT, join(DIST, f)).replace(/\\/g, '/')).join(', ')} and copied them + the source to public/tokens/`);
