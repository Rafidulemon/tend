#!/usr/bin/env node
// Converts the design-canvas artboards in design/dc/*.dc.html into React
// client components in src/screens/. Run: npm run screens
//
// - The artboard's logic class (`class Component extends DCLogic`) becomes a
//   React class component; its renderVals() feeds the template as `v`.
// - {{ holes }}, <sc-for> and <sc-if> become JSX expressions.
// - Links to other artboards (href="X.dc.html") become <PLink to="X">.
// - Uploaded canvas photos (/_blob/<id>) point at /public/photos.
// - Each artboard's <helmet> CSS is scoped to .scr-<Name>.
// - Font family names map to the next/font CSS variables.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'design', 'dc');
const OUT = path.join(ROOT, 'src', 'screens');
const BLOBS = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'blob-map.json'), 'utf8'));

const FONT_MAP = [
  [/['"]?Bricolage Grotesque['"]?/g, 'var(--font-display)'],
  [/['"]?Instrument Sans['"]?/g, 'var(--font-sans)'],
  [/['"]?DM Mono['"]?/g, 'var(--font-mono)'],
  // Bangla (KAN-100 website only; the apps are English only).
  [/['"]?Anek Bangla['"]?/g, 'var(--font-bn-display)'],
  [/['"]?Noto Sans Bengali['"]?/g, 'var(--font-bn-sans)'],
];
const mapFonts = (s) => FONT_MAP.reduce((acc, [re, rep]) => acc.replace(re, rep), s);

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const SKIP = new Set(['helmet', 'script', 'style', 'link', 'meta', 'title', 'head']);
const NO_WS = new Set(['x-dc', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'colgroup', 'select', 'ul', 'ol', 'dl', 'svg', 'g', 'defs', 'clipPath', 'linearGradient', 'radialGradient', 'mask', 'pattern']);
const BOOL = new Set(['disabled', 'checked', 'readonly', 'required', 'hidden', 'autofocus', 'multiple', 'selected', 'open', 'novalidate']);
const ATTR_MAP = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  minlength: 'minLength', autocomplete: 'autoComplete', autofocus: 'autoFocus', inputmode: 'inputMode',
  enterkeyhint: 'enterKeyHint', spellcheck: 'spellCheck', srcset: 'srcSet', crossorigin: 'crossOrigin',
  colspan: 'colSpan', rowspan: 'rowSpan', novalidate: 'noValidate', contenteditable: 'contentEditable',
  accesskey: 'accessKey', datetime: 'dateTime', referrerpolicy: 'referrerPolicy', fetchpriority: 'fetchPriority',
};
const EVENTS = {
  onclick: 'onClick', onchange: 'onChange', oninput: 'onInput', onsubmit: 'onSubmit', onkeydown: 'onKeyDown',
  onkeyup: 'onKeyUp', onfocus: 'onFocus', onblur: 'onBlur', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave',
  onmousedown: 'onMouseDown', onmouseup: 'onMouseUp', onpointerdown: 'onPointerDown', onpointerup: 'onPointerUp',
  onpointerenter: 'onPointerEnter', onpointerleave: 'onPointerLeave', ondblclick: 'onDoubleClick', onscroll: 'onScroll',
};

const HOLE = /\{\{\s*([\s\S]*?)\s*\}\}/g;
const hasHole = (s) => /\{\{[\s\S]*?\}\}/.test(s);
const wholeHole = (s) => {
  const m = s.match(/^\s*\{\{\s*([\s\S]*?)\s*\}\}\s*$/);
  return m ? m[1] : null;
};
const tplEsc = (s) => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
const warnings = [];
let usesCssHole = false;

function holeExpr(raw, scope) {
  const p = raw.trim();
  if (/^(true|false|null|undefined)$/.test(p) || /^-?\d+(\.\d+)?$/.test(p) || /^'.*'$|^".*"$/.test(p)) return p;
  const segs = p.split('.');
  const head = segs[0];
  let base;
  if (head === '$index') base = scope.idx || '0';
  else if (scope.vars[head]) base = scope.vars[head];
  else base = 'v.' + head;
  return segs.length > 1 ? base + segs.slice(1).map((s) => '?.' + s).join('') : base;
}

function interp(s, scope, transform = (x) => x) {
  const whole = wholeHole(s);
  if (whole !== null) return holeExpr(whole, scope);
  if (!hasHole(s)) return JSON.stringify(transform(s));
  let out = '`';
  let last = 0;
  s.replace(HOLE, (m, expr, idx) => {
    out += tplEsc(transform(s.slice(last, idx)));
    out += '${(' + holeExpr(expr, scope) + ') ?? ""}';
    last = idx + m.length;
    return m;
  });
  return out + tplEsc(transform(s.slice(last))) + '`';
}

function splitTop(str, sep) {
  const out = [];
  let depth = 0;
  let q = null;
  let cur = '';
  for (const ch of str) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === sep && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}

function camelProp(prop) {
  if (prop.startsWith('--')) return JSON.stringify(prop);
  let p = prop.toLowerCase();
  if (p.startsWith('-webkit-')) p = 'Webkit-' + p.slice(8);
  else if (p.startsWith('-moz-')) p = 'Moz-' + p.slice(5);
  else if (p.startsWith('-ms-')) p = 'ms-' + p.slice(4);
  return p.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function styleObj(str, scope, extra) {
  const entries = [];
  for (const decl of splitTop(str, ';')) {
    const d = decl.trim();
    if (!d) continue;
    const c = d.indexOf(':');
    if (c < 0) continue;
    const prop = d.slice(0, c).trim();
    const val = d.slice(c + 1).trim().replace(/\s*!important\s*$/, '');
    entries.push(`${camelProp(prop)}: ${interp(val, scope, mapFonts)}`);
  }
  for (const [k, val] of Object.entries(extra)) entries.push(`${k}: ${JSON.stringify(mapFonts(val))}`);
  return `{ ${entries.join(', ')} }`;
}

function attrName(raw) {
  if (EVENTS[raw]) return EVENTS[raw];
  if (ATTR_MAP[raw]) return ATTR_MAP[raw];
  if (raw.startsWith('aria-') || raw.startsWith('data-')) return raw;
  if (raw.includes(':')) return raw.replace(/:([a-z])/g, (_, c) => c.toUpperCase());
  if (raw.includes('-')) return raw.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  return raw;
}

function textExpr(t, scope) {
  if (!hasHole(t)) return '{' + JSON.stringify(t) + '}';
  const pieces = [];
  let last = 0;
  t.replace(HOLE, (m, expr, idx) => {
    if (idx > last) pieces.push('{' + JSON.stringify(t.slice(last, idx)) + '}');
    pieces.push('{' + holeExpr(expr, scope) + '}');
    last = idx + m.length;
    return m;
  });
  if (last < t.length) pieces.push('{' + JSON.stringify(t.slice(last)) + '}');
  return pieces.join('');
}

function genChildren(node, scope, ind, file) {
  const kids = (node.childNodes || []).filter((k) => k.nodeName !== '#comment' && !(k.tagName && SKIP.has(k.tagName)));
  const parts = [];
  kids.forEach((k, i) => {
    if (k.nodeName === '#text') {
      const t = k.value;
      if (!t.trim()) {
        if (NO_WS.has(node.tagName)) return;
        if (/\n/.test(t) && (i === 0 || i === kids.length - 1)) return;
        parts.push(ind + '{" "}');
        return;
      }
      parts.push(ind + textExpr(t, scope));
      return;
    }
    const g = genEl(k, scope, ind, file);
    if (g) parts.push(g);
  });
  return parts.join('\n');
}

function genEl(el, scope, ind, file) {
  const tag = el.tagName;
  if (!tag || SKIP.has(tag)) return '';
  const A = {};
  for (const a of el.attrs || []) A[a.prefix ? `${a.prefix}:${a.name}` : a.name] = a.value;

  if (tag === 'sc-for') {
    const list = interp(A.list || '[]', scope);
    const asName = (A.as || 'item').trim();
    const id = '_' + asName.replace(/[^A-Za-z0-9_$]/g, '_');
    const idx = 'i' + scope.depth;
    const inner = { vars: { ...scope.vars, [asName]: id }, idx, depth: scope.depth + 1 };
    return `${ind}{(${list} || []).map((${id}, ${idx}) => (\n${ind}  <React.Fragment key={${idx}}>\n${genChildren(el, inner, ind + '    ', file)}\n${ind}  </React.Fragment>\n${ind}))}`;
  }
  if (tag === 'sc-if') {
    const cond = interp(A.value || 'false', scope);
    return `${ind}{(${cond}) ? (\n${ind}  <>\n${genChildren(el, scope, ind + '    ', file)}\n${ind}  </>\n${ind}) : null}`;
  }
  if (tag.includes('-')) warnings.push(`${file}: unknown custom element <${tag}> rendered as-is`);

  let jsxTag = tag;
  const props = [];
  let protoLink = false;
  if (tag === 'a' && A.href && !/^[a-z]+:/i.test(A.href) && /\.dc\.html(#.*)?$/.test(A.href)) {
    protoLink = true;
    jsxTag = 'PLink';
    const name = A.href.replace(/\.dc\.html.*$/, '').split('/').pop();
    props.push(`to="${name}"`);
  }
  const styleExtra = {};
  for (const [raw, val] of Object.entries(A)) {
    if (protoLink && raw === 'href') continue;
    if (raw.startsWith('hint-') || raw === 'style') continue;
    if (raw === 'font-family') { styleExtra.fontFamily = val; continue; }
    let name = attrName(raw);
    if ((tag === 'input' || tag === 'textarea' || tag === 'select') && name === 'value') name = 'defaultValue';
    if (tag === 'input' && name === 'checked') name = 'defaultChecked';
    if (tag === 'option' && name === 'selected') continue;
    let expr;
    if (BOOL.has(raw) && val === '') expr = 'true';
    else if (tag === 'img' && raw === 'src' && val.startsWith('/_blob/')) {
      const id = val.slice('/_blob/'.length);
      if (!BLOBS[id]) warnings.push(`${file}: unknown photo ${id}`);
      const file = BLOBS[id] || `${id}.jpg`;
      // Values with a folder ("brand/x.svg") are relative to /public; bare names live in /public/photos.
      expr = JSON.stringify(file.includes('/') ? `/${file}` : `/photos/${file}`);
    } else expr = interp(val, scope);
    props.push(`${name}={${expr}}`);
  }
  const styleHole = A.style !== undefined ? wholeHole(A.style) : null;
  if (styleHole !== null) {
    // style="{{ x }}": a CSS string computed in renderVals(), parsed at runtime.
    usesCssHole = true;
    props.push(`style={__css(${holeExpr(styleHole, scope)})}`);
  } else if (A.style !== undefined || Object.keys(styleExtra).length) props.push(`style={${styleObj(A.style || '', scope, styleExtra)}}`);

  const open = props.length ? `<${jsxTag} ${props.join(' ')}` : `<${jsxTag}`;
  if (VOID.has(tag)) return `${ind}${open} />`;
  const kids = genChildren(el, scope, ind + '  ', file);
  if (!kids.trim()) return `${ind}${open}></${jsxTag}>`;
  return `${ind}${open}>\n${kids}\n${ind}</${jsxTag}>`;
}

// Splits CSS into top-level blocks ({ head, body }), matching braces so @-rules can nest.
function cssBlocks(css) {
  const blocks = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    blocks.push({ head: css.slice(i, open).trim(), body: css.slice(open + 1, j - 1) });
    i = j;
  }
  return blocks;
}

// Scopes every rule to .<cls>. @container / @media / @supports keep their wrapper and scope the rules
// inside; @keyframes and @font-face pass through unchanged (KAN-100 web pages are responsive).
function scopeCss(css, cls) {
  const out = [];
  const src = mapFonts(css).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const { head, body } of cssBlocks(src)) {
    if (/^@(container|media|supports)\b/.test(head)) {
      out.push(`${head}{${scopeCss(body, cls)}}`);
      continue;
    }
    if (head.startsWith('@')) {
      out.push(`${head}{${body.trim()}}`);
      continue;
    }
    const sels = head.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
      if (s === 'body' || s === 'html' || s === ':root') return `.${cls}`;
      if (s.startsWith('body ')) return `.${cls}${s.slice(4)}`;
      return `.${cls} ${s}`;
    });
    out.push(`${sels.join(',')}{${body.trim()}}`);
  }
  return out.join('\n');
}

function find(node, pred) {
  if (pred(node)) return node;
  for (const c of node.childNodes || []) {
    const r = find(c, pred);
    if (r) return r;
  }
  return null;
}
const textOf = (n) => (n.childNodes || []).map((c) => c.value || '').join('');

// Runtime helper for style="{{ x }}" holes: turns "a-b:c;d:e" into { aB: 'c', d: 'e' }.
const CSS_HOLE_HELPER = `const __css = (str) => {
  const out = {};
  String(str || '').split(';').forEach((decl) => {
    const i = decl.indexOf(':');
    if (i < 0) return;
    const prop = decl.slice(0, i).trim();
    const val = decl.slice(i + 1).trim();
    if (!prop) return;
    out[prop.startsWith('--') ? prop : prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = val;
  });
  return out;
};
`;

fs.mkdirSync(OUT, { recursive: true });
const files = fs.readdirSync(SRC).filter((f) => f.endsWith('.dc.html')).sort();
const names = [];
for (const file of files) {
  const name = file.replace(/\.dc\.html$/, '');
  const doc = parse(fs.readFileSync(path.join(SRC, file), 'utf8'));
  const xdc = find(doc, (n) => n.tagName === 'x-dc');
  if (!xdc) { warnings.push(`${file}: no <x-dc>`); continue; }
  const helmet = find(xdc, (n) => n.tagName === 'helmet');
  const styleEl = helmet && find(helmet, (n) => n.tagName === 'style');
  const css = styleEl ? scopeCss(textOf(styleEl), `scr-${name}`) : '';
  const scriptEl = find(doc, (n) => n.tagName === 'script' && (n.attrs || []).some((a) => a.name === 'data-dc-script'));
  const script = scriptEl ? textOf(scriptEl) : '';
  const m = script.match(/class\s+Component\s+extends\s+DCLogic\s*\{([\s\S]*)\}\s*$/);
  const body = m ? m[1].replace(/^\n+|\s+$/g, '') : '';
  usesCssHole = false;
  const jsx = genChildren(xdc, { vars: {}, idx: null, depth: 0 }, '        ', file);
  const usesLink = jsx.includes('<PLink');
  // KAN-96 contract: phone screens are fluid and design empty, loading and error states.
  if (name !== 'Main') {
    const root = find(xdc, (n) => n.tagName === 'div');
    const rootStyle = (root?.attrs || []).find((a) => a.name === 'style')?.value || '';
    if (/width:\s*390px|height:\s*844px/.test(rootStyle)) warnings.push(`${file}: root is fixed 390×844; make it fluid (width:100%;height:100%)`);
    // KAN-100 website pages switch language (English / Bangla) instead of data states.
    if (name.startsWith('Web')) {
      if (!/this\.props\??\.lang/.test(script)) warnings.push(`${file}: no language switch (this.props.lang: en / bn)`);
      if (!/container-type:\s*inline-size/.test(rootStyle)) warnings.push(`${file}: root needs container-type:inline-size (responsive web page)`);
    } else if (!/this\.props\??\.variant/.test(script)) warnings.push(`${file}: no variant states (empty / loading / error)`);
  }

  const code = `'use client';
// Generated by scripts/convert-dc.mjs from design/dc/${file}. Do not edit by hand:
// change the design file and run \`npm run screens\`.
/* eslint-disable */
import React from 'react';
${usesLink ? "import { PLink } from '@/proto/PLink';\n" : ''}
const css = ${JSON.stringify(css)};
${usesCssHole ? CSS_HOLE_HELPER : ''}
class ${name}Screen extends React.Component {
${body}

  render() {
    const v = (typeof this.renderVals === 'function' ? this.renderVals() : null) || {};
    return (
      <div className="scr scr-${name}">
        <style dangerouslySetInnerHTML={{ __html: css }} />
${jsx}
      </div>
    );
  }
}

export default ${name}Screen;
`;
  fs.writeFileSync(path.join(OUT, `${name}.jsx`), code);
  names.push(name);
}

// Remove generated screens whose artboard no longer exists.
for (const f of fs.readdirSync(OUT)) {
  if (f.endsWith('.jsx') && !names.includes(f.replace(/\.jsx$/, ''))) fs.rmSync(path.join(OUT, f));
}

const index = `// Generated by scripts/convert-dc.mjs. Do not edit by hand.
${names.map((n) => `import ${n} from './${n}';`).join('\n')}

export const screenComponents = {
${names.map((n) => `  ${n},`).join('\n')}
};
`;
fs.writeFileSync(path.join(OUT, 'index.js'), index);

console.log(`Converted ${names.length} artboards → src/screens`);
if (warnings.length) console.log('Warnings:\n  ' + warnings.join('\n  '));
