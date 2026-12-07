'use client';

// Exports for the marketing kit:
// - SVG for Figma: live <text> with Google Fonts family names, photos embedded,
//   no fonts embedded (Figma uses its own copies of the Google Fonts).
// - PNG at the exact size: the same SVG with the brand fonts embedded as data
//   URLs, rasterised in a canvas (print templates come out at 300 dpi).
// - Zips of either, and the brand kit.

import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { saveBlob, svgToPng, toDataUrl, zipFiles, type ZipEntry } from '@/kit/export';
import { loadAllArt } from './art';
import { FONT, PALETTE, SPECIES_IDS, THEMES, THEME_ORDER, contrast, themePairs, type Lang } from './brand';
import { ensureFonts } from './text';
import { TemplateSvg } from './TemplateSvg';
import { contentFor, currentEdits, settingsFor } from './state';
import { sizeLabel, type Template } from './templates';

export const LANGS: Lang[] = ['en', 'bn'];

export function fileBase(tpl: Template, lang: Lang, page: number) {
  const side = tpl.pages[page] ? `-${tpl.pages[page].toLowerCase()}` : '';
  const size = tpl.print || tpl.id.includes(`${tpl.w}x${tpl.h}`) ? '' : `-${tpl.w}x${tpl.h}`;
  return `pawly-${tpl.id}${side}${size}-${lang}`;
}

async function ready() {
  await Promise.all([ensureFonts(), loadAllArt(SPECIES_IDS), document.fonts.ready]);
}

/** Render a template page to SVG markup (guides off) with the current edits. */
export async function templateMarkup(tpl: Template, lang: Lang, page: number): Promise<string> {
  await ready();
  const all = currentEdits();
  const host = document.createElement('div');
  const root = createRoot(host);
  flushSync(() => {
    root.render(
      createElement(TemplateSvg, {
        tpl,
        lang,
        page,
        content: contentFor(all, tpl, lang),
        settings: settingsFor(all, tpl),
        uid: `x-${tpl.id}-${lang}-${page}`,
      }),
    );
  });
  const markup = host.innerHTML;
  root.unmount();
  return markup;
}

/* ---------- photos ---------- */

const dataUrls = new Map<string, Promise<string>>();

function dataUrl(src: string) {
  let p = dataUrls.get(src);
  if (!p) {
    p = toDataUrl(src);
    dataUrls.set(src, p);
  }
  return p;
}

async function inlinePhotos(markup: string) {
  const srcs = [...new Set([...markup.matchAll(/href="(\/photos\/[^"]+)"/g)].map((m) => m[1]))];
  const map = new Map(await Promise.all(srcs.map(async (s) => [s, await dataUrl(s)] as const)));
  return markup.replace(/href="(\/photos\/[^"]+)"/g, (_, s) => `href="${map.get(s)}"`);
}

/* ---------- fonts ---------- */

const fontCss = new Map<string, Promise<string>>();

/** @font-face rules (data URLs) for one family, from the fonts next/font already loads. */
function familyCss(name: string) {
  let p = fontCss.get(name);
  if (p) return p;
  p = (async () => {
    const rules: string[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      let list: CSSRuleList;
      try {
        list = sheet.cssRules;
      } catch {
        continue;
      }
      for (const rule of Array.from(list)) {
        if (!(rule instanceof CSSFontFaceRule)) continue;
        const fam = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
        if (fam !== name) continue;
        const src = rule.style.getPropertyValue('src');
        const m = src.match(/url\(["']?([^"')]+)["']?\)/);
        if (!m) continue;
        const url = new URL(m[1], sheet.href ?? location.href).href;
        const data = await dataUrl(url);
        const range = rule.style.getPropertyValue('unicode-range');
        rules.push(
          `@font-face{font-family:'${name}';src:url(${data}) format('woff2');font-weight:${rule.style.getPropertyValue('font-weight') || '400'};font-style:${rule.style.getPropertyValue('font-style') || 'normal'};${range ? `unicode-range:${range};` : ''}}`,
        );
      }
    }
    return rules.join('');
  })();
  fontCss.set(name, p);
  return p;
}

async function embedFonts(markup: string) {
  const used = Object.values(FONT).filter((f) => markup.includes(f));
  const css = (await Promise.all(used.map(familyCss))).join('');
  return markup.replace(/(<svg\b[^>]*>)/, `$1<defs><style>${css}</style></defs>`);
}

/* ---------- exports ---------- */

function header(tpl: Template, lang: Lang, page: number) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Pawly marketing kit (KAN-207) · ${tpl.name}${tpl.pages[page] ? ` · ${tpl.pages[page]}` : ''} · ${sizeLabel(tpl)} · ${lang === 'bn' ? 'Bangla' : 'English'}. Fonts: ${Object.values(FONT).join(', ')} (Google Fonts). -->\n`;
}

export async function svgBlob(tpl: Template, lang: Lang, page: number) {
  // xlink:href on images for older importers (Figma, Illustrator, Inkscape all read it).
  const markup = (await inlinePhotos(await templateMarkup(tpl, lang, page)))
    .replace(/^<svg /, '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ')
    .replace(/<image([^>]*?) href=/g, '<image$1 xlink:href=');
  return new Blob([header(tpl, lang, page) + markup], { type: 'image/svg+xml;charset=utf-8' });
}

export async function pngBlob(tpl: Template, lang: Lang, page: number) {
  const markup = await embedFonts(await inlinePhotos(await templateMarkup(tpl, lang, page)));
  return rasterize(markup, tpl.w, tpl.h);
}

/**
 * SVG → PNG. Inside an SVG image, Chrome only starts loading an embedded font
 * when text first needs it (for example ৳ falling back to Noto Sans Bengali),
 * and that text paints blank until the font arrives. So draw once to start the
 * loads, wait, then draw for real.
 */
async function rasterize(markup: string, width: number, height: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available');
    for (const wait of [350, 250]) {
      ctx.drawImage(img, 0, 0, width, height);
      await new Promise((r) => setTimeout(r, wait));
      ctx.clearRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadSvg(tpl: Template, lang: Lang, page: number) {
  saveBlob(await svgBlob(tpl, lang, page), `${fileBase(tpl, lang, page)}.svg`);
}

export async function downloadPng(tpl: Template, lang: Lang, page: number) {
  saveBlob(await pngBlob(tpl, lang, page), `${fileBase(tpl, lang, page)}.png`);
}

/** Zip SVG and/or PNG for templates, both languages, every page. */
export async function zipTemplates(tpls: Template[], o: { svg: boolean; png: boolean; name: string }, progress: (s: string) => void) {
  const jobs: { tpl: Template; lang: Lang; page: number }[] = [];
  for (const tpl of tpls) for (const lang of LANGS) tpl.pages.forEach((_, page) => jobs.push({ tpl, lang, page }));
  const entries: ZipEntry[] = [];
  let i = 0;
  for (const j of jobs) {
    progress(`${++i} / ${jobs.length}`);
    const dir = `${j.tpl.group}/${j.tpl.id}`;
    if (o.svg) entries.push({ name: `${dir}/${fileBase(j.tpl, j.lang, j.page)}.svg`, data: await svgBlob(j.tpl, j.lang, j.page) });
    if (o.png) entries.push({ name: `${dir}/${fileBase(j.tpl, j.lang, j.page)}.png`, data: await pngBlob(j.tpl, j.lang, j.page) });
  }
  entries.push({ name: 'README.txt', data: kitReadme() });
  progress('zipping');
  saveBlob(await zipFiles(entries), o.name);
}

/* ---------- brand kit ---------- */

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

function kitReadme() {
  return [
    'PAWLY MARKETING KIT (Jira KAN-207)',
    '',
    'Fonts (all free on Google Fonts, and built into Figma):',
    `  Headlines: ${FONT.display}  https://fonts.google.com/specimen/Bricolage+Grotesque`,
    `  Text:      ${FONT.body}  https://fonts.google.com/specimen/Instrument+Sans`,
    `  Labels:    ${FONT.mono}  https://fonts.google.com/specimen/DM+Mono`,
    `  Bangla headlines: ${FONT.bnDisplay}  https://fonts.google.com/specimen/Anek+Bangla`,
    `  Bangla text:      ${FONT.bnBody}  https://fonts.google.com/specimen/Noto+Sans+Bengali`,
    '',
    'FIGMA',
    '  1. Install nothing: these Google Fonts are already in Figma.',
    '  2. Drag an .svg file onto the canvas (or File > Place image). Each template comes in as a frame:',
    '     text stays editable text, shapes stay vector, photos become image fills.',
    '  3. Turn the frame into a component and publish it to the team library, so everyone edits copies.',
    '',
    'CANVA',
    '  1. Brand Kit: add the colours below, upload the logos, and set the fonts (Canva has the Google Fonts',
    '     above; if one is missing, upload the .ttf from Google Fonts on a Canva Pro or Teams plan).',
    '  2. Import a template: open the print page for it, Save as PDF, then upload the PDF to Canva.',
    '     Canva turns PDF text into editable text boxes. (Canva imports SVG as one picture, not as layers.)',
    '  3. Save it as a Brand Template so the team starts from it.',
    '',
    'COLOURS',
    ...PALETTE.map((c) => `  ${c.name.padEnd(14)} ${c.hex}  rgb(${hexToRgb(c.hex).join(', ')})  ${c.use}`),
    '',
    'COLOUR PAIRS (text on ground, WCAG contrast; AA needs 4.5:1 for small text, 3:1 for large):',
    ...THEME_ORDER.flatMap((id) => [
      `  ${THEMES[id].name}`,
      ...themePairs(THEMES[id]).map((p) => `    ${p.label.padEnd(11)} ${p.fg} on ${p.bg}  ${p.ratio.toFixed(2)}:1`),
    ]),
    '',
    'RULES',
    '  - Marigold is a fill, never text on white (1.85:1).',
    '  - Logo: keep half the icon height clear on every side; at least 24 px tall on screen.',
    '  - On photos, sit text on a scrim or a panel.',
    '  - Bangla runs 15-30% longer than English: check every Bangla version.',
    '',
    'PLACEHOLDERS: store badges, QR codes, phone numbers, the office address and the commissions are',
    'placeholders. Use the official App Store and Google Play badges before publishing.',
    '',
  ].join('\n');
}

export async function downloadBrandKit(progress: (s: string) => void) {
  const entries: ZipEntry[] = [];
  progress('colours');
  entries.push({
    name: 'colours/pawly-colours.json',
    data: JSON.stringify(
      {
        $description: 'Pawly brand colours (Moss & Marigold, KAN-94). Source: tokens/pawly.tokens.json.',
        colours: PALETTE.map((c) => ({ ...c, rgb: hexToRgb(c.hex) })),
        pairs: THEME_ORDER.map((id) => ({
          theme: THEMES[id].name,
          pairs: themePairs(THEMES[id]).map((p) => ({ use: p.label, text: p.fg, ground: p.bg, contrast: Math.round(p.ratio * 100) / 100 })),
        })),
      },
      null,
      2,
    ),
  });
  entries.push({
    name: 'colours/pawly-colours.css',
    data: `/* Pawly brand colours (KAN-94). */\n:root {\n${PALETTE.map((c) => `  --pawly-${c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}: ${c.hex};`).join('\n')}\n}\n`,
  });
  entries.push({ name: 'README.txt', data: kitReadme() });
  const svgs: [name: string, src: string, w: number, h: number][] = [
    ['logos/pawly-logo-on-light.svg', '/brand/pawly-logo.svg', 446 * 4, 96 * 4],
    ['logos/pawly-logo-on-dark.svg', '/brand/pawly-logo-dark.svg', 446 * 4, 96 * 4],
    ['logos/pawly-app-icon.svg', '/brand/pawly-icon.svg', 1024, 1024],
    ...SPECIES_IDS.map((s): [string, string, number, number] => [`illustrations/${s}.svg`, `/design-system/species/${s}.svg`, 1024, 1024]),
  ];
  for (const [name, src, w, h] of svgs) {
    progress(name.split('/')[1]);
    const markup = await (await fetch(src)).text();
    entries.push({ name, data: markup });
    entries.push({ name: name.replace(/\.svg$/, '.png'), data: await svgToPng(markup, w, h) });
  }
  progress('zipping');
  saveBlob(await zipFiles(entries), 'pawly-brand-kit.zip');
}

/** Contrast check used on the page. */
export { contrast };
