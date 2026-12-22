#!/usr/bin/env node
// Copies the shared website chrome from design/web-template.dc.html into every
// design/dc/Web*.dc.html page (KAN-100).
//
//   node scripts/sync-web-chrome.mjs            sync all Web* pages
//   node scripts/sync-web-chrome.mjs WebHome    sync only the named pages
//   node scripts/sync-web-chrome.mjs --check    report pages that are out of step; change nothing (exit 1 if any)
//
// What it copies from the template, and what each page keeps:
//   1. Helmet base: everything in the template's <style> above the "END OF SHARED HELMET BASE" comment.
//      A page's own classes (everything after that comment, or for older pages after the old base's last
//      line, the prefers-reduced-motion rule) are kept.
//   2. The root <div data-pe-root …> tag and the skip link.
//   3. Header block: from <!-- ===== SHARED CHROME: header … --> to </header> (app banner, bar, mobile menu).
//   4. Footer block: from <!-- ===== SHARED CHROME: footer … --> to </footer>.
//   5. Cookie notice and chat block: from <!-- ===== SHARED CHROME: cookie … --> to the end of the root div.
//   6. The `C` dictionary: from "// ---- Shared chrome strings" to "// ---- Page strings".
//   7. The chrome logic: from "// ---- Shared chrome logic" to "return {", and the chrome part of the
//      returned object becomes `...chrome` (older pages listed every chrome key; those lines are replaced).
// Kept per page: `here`, `cookieFirst`, `bannerFirst`, <title>, $preview, <main>, `P` and all page logic.
// Line endings (LF or CRLF) are kept as each file has them.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE = path.join(ROOT, 'design', 'web-template.dc.html');
const DIR = path.join(ROOT, 'design', 'dc');

const args = process.argv.slice(2);
const check = args.includes('--check');
const only = args.filter((a) => !a.startsWith('--')).map((a) => a.replace(/\.dc\.html$/, ''));

const BASE_END = /^\/\* ===== END OF SHARED HELMET BASE[^\n]*\*\/[ \t]*$/m;
const LEGACY_BASE_END = '@media (prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}';

const lf = (s) => s.replace(/\r\n/g, '\n');

// ---- Block finders: each returns [start, end) offsets in the (LF) text, or null ----
function styleBody(s) {
  const a = s.indexOf('<style>');
  const b = s.indexOf('</style>', a);
  return a < 0 || b < 0 ? null : [a + '<style>'.length, b];
}
// Offset just after the end of the shared base inside a <style> body.
function baseEnd(s, [a, b]) {
  const body = s.slice(a, b);
  const m = body.match(BASE_END);
  if (m) return a + m.index + m[0].length;
  const i = body.indexOf(LEGACY_BASE_END);
  if (i >= 0) return a + i + LEGACY_BASE_END.length;
  return null;
}
function between(s, startRe, endStr, { includeEnd = true } = {}) {
  const m = s.match(startRe);
  if (!m) return null;
  const a = m.index;
  const b = s.indexOf(endStr, a);
  if (b < 0) return null;
  return [a, includeEnd ? b + endStr.length : b];
}
const rootTag = (s) => {
  const m = s.match(/<div data-pe-root\b[^>]*>/);
  return m ? [m.index, m.index + m[0].length] : null;
};
const skipLink = (s) => {
  const m = s.match(/<a class="skip"[^>]*>[\s\S]*?<\/a>/);
  return m ? [m.index, m.index + m[0].length] : null;
};
const header = (s) => between(s, /<!-- ===== SHARED CHROME: header[^\n]*-->/, '</header>');
const footer = (s) => between(s, /<!-- ===== SHARED CHROME: footer[^\n]*-->/, '</footer>');
// Cookie + chat: from its comment to the last line before the root's closing </div> (just before </x-dc>).
function dock(s) {
  const m = s.match(/<!-- ===== SHARED CHROME: cookie[^\n]*-->/);
  const x = s.indexOf('</x-dc>');
  if (!m || x < 0) return null;
  const rootClose = s.lastIndexOf('</div>', x);
  if (rootClose < m.index) return null;
  const b = s.lastIndexOf('\n', rootClose); // end of the block's last line
  return b > m.index ? [m.index, b] : null;
}
// `C` dictionary: from its comment line to the line before the page-strings comment.
function cDict(s) {
  const m = s.match(/[ \t]*\/\/ ---- Shared chrome strings[^\n]*\n/);
  if (!m) return null;
  const p = s.slice(m.index).match(/\n[ \t]*\/\/ ---- Page strings/);
  if (!p) return null;
  return [m.index, m.index + p.index]; // up to the newline before "// ---- Page strings"
}
// Chrome logic: from its comment to the start of the `return {` line.
function logic(s) {
  const m = s.match(/[ \t]*\/\/ ---- Shared chrome logic[^\n]*\n/);
  if (!m) return null;
  const r = s.slice(m.index).match(/\n([ \t]*)return \{\n/);
  if (!r) return null;
  return [m.index, m.index + r.index + 1];
}
// Chrome part of the returned object: the old key list (menuOpen … openCookie) or `...chrome`.
function retTail(s) {
  const lg = logic(s);
  if (!lg) return null;
  const from = lg[1];
  const close = s.slice(from).match(/\n([ \t]*)\};\n/);
  if (!close) return null;
  const end = from + close.index; // the newline before `};`
  const body = s.slice(from, end);
  const m = body.match(/\n[ \t]*(menuOpen, menuClosed:|\.\.\.chrome\b)/);
  if (!m) return null;
  return [from + m.index, end];
}

// ---- Read the template ----
const T = lf(fs.readFileSync(TEMPLATE, 'utf8'));
const tStyle = styleBody(T);
const tBaseEnd = tStyle && T.slice(tStyle[0], tStyle[1]).match(BASE_END) ? baseEnd(T, tStyle) : null;
if (!tBaseEnd) throw new Error('Template: no "END OF SHARED HELMET BASE" comment in <style>.');
const tpl = {
  base: T.slice(tStyle[0], tBaseEnd),
  root: rootTag(T) && T.slice(...rootTag(T)),
  skip: skipLink(T) && T.slice(...skipLink(T)),
  header: header(T) && T.slice(...header(T)),
  footer: footer(T) && T.slice(...footer(T)),
  dock: dock(T) && T.slice(...dock(T)),
  C: cDict(T) && T.slice(...cDict(T)),
  logic: logic(T) && T.slice(...logic(T)),
  ret: retTail(T) && T.slice(...retTail(T)),
};
for (const [k, v] of Object.entries(tpl)) if (!v) throw new Error(`Template: could not find the ${k} block.`);

// ---- Sync each page ----
const files = fs.readdirSync(DIR).filter((f) => /^Web.*\.dc\.html$/.test(f)).sort()
  .filter((f) => !only.length || only.includes(f.replace(/\.dc\.html$/, '')));
if (only.length && !files.length) throw new Error(`No Web* page matches ${only.join(', ')}.`);

const problems = [];
let changed = 0;
for (const f of files) {
  const file = path.join(DIR, f);
  const raw = fs.readFileSync(file, 'utf8');
  const crlf = /\r\n/.test(raw);
  let s = lf(raw);
  const missing = [];
  const swap = (name, finder, text) => {
    const r = finder(s);
    if (!r) { missing.push(name); return; }
    s = s.slice(0, r[0]) + text + s.slice(r[1]);
  };
  // Style base (the page's own classes after it are kept).
  const st = styleBody(s);
  const be = st && baseEnd(s, st);
  if (!st || be == null) missing.push('helmet base (no end marker or old reduced-motion line)');
  else s = s.slice(0, st[0]) + tpl.base + s.slice(be);
  swap('root div', rootTag, tpl.root);
  swap('skip link', skipLink, tpl.skip);
  swap('header', header, tpl.header);
  swap('footer', footer, tpl.footer);
  swap('cookie/chat', dock, tpl.dock);
  swap('C strings', cDict, tpl.C);
  // The return tail sits after the logic block, so replace it first and the logic block second.
  const rt = retTail(s);
  if (!rt) missing.push('return …chrome');
  swap('chrome logic', logic, tpl.logic);
  if (rt) swap('return …chrome', retTail, tpl.ret);

  const here = (s.match(/const here = '([^']*)'/) || [])[1];
  if (here === undefined) missing.push('`here` (not found; check the page logic)');
  if (missing.length) problems.push(`${f}: could not sync ${missing.join(', ')}`);

  const out = crlf ? s.replace(/\n/g, '\r\n') : s;
  if (out !== raw) {
    changed++;
    if (check) console.log(`out of step: ${f}`);
    else fs.writeFileSync(file, out);
  }
}

console.log(`${check ? 'Checked' : 'Synced'} ${files.length} pages; ${changed} ${check ? 'out of step' : 'changed'}.`);
if (problems.length) console.log('Not synced:\n  ' + problems.join('\n  '));
if ((check && changed) || problems.length) process.exitCode = 1;
