'use client';

// KAN-206: DOM → PNG capture for the store artboards.
// Unlike the shared nodeToPng, the embedded font CSS is cached per language, so a
// Bangla artboard exported after an English one still gets the Bangla fonts
// (html-to-image only embeds the families the captured node uses).

import { getFontEmbedCSS, toBlob } from 'html-to-image';

const fontCss = new Map<string, Promise<string>>();

export async function capture(
  node: HTMLElement,
  {
    width,
    height,
    pixelRatio = 1,
    fontKey,
    style,
    background,
  }: { width: number; height: number; pixelRatio?: number; fontKey: string; style?: Partial<CSSStyleDeclaration>; background?: string },
): Promise<Blob> {
  await document.fonts.ready;
  if (!fontCss.has(fontKey)) fontCss.set(fontKey, getFontEmbedCSS(node).catch(() => ''));
  const blob = await toBlob(node, {
    width,
    height,
    pixelRatio,
    canvasWidth: width,
    canvasHeight: height,
    skipAutoScale: true,
    backgroundColor: background,
    fontEmbedCSS: await fontCss.get(fontKey),
    style: { transform: 'none', margin: '0', ...style },
  });
  if (!blob) throw new Error('PNG export failed');
  return blob;
}

/** Wait for a paint after a render; falls back to a timer when the tab is hidden (no rAF). */
export const settle = () =>
  new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    requestAnimationFrame(() => requestAnimationFrame(finish));
    window.setTimeout(finish, 80);
  });

/** Wait until every <img> inside `root` has loaded (or failed). */
export async function imagesReady(root: HTMLElement) {
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(imgs.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))));
}

/** The CSS font-family list behind a next/font variable, for canvas text. */
export function fontFamily(variable: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

/** Load the brand fonts for canvas drawing (Bangla subsets need Bangla sample text). */
export async function loadCanvasFonts() {
  const display = fontFamily('--font-display', 'sans-serif');
  const sans = fontFamily('--font-sans', 'sans-serif');
  const bnDisplay = fontFamily('--font-bn-display', 'sans-serif');
  const bnSans = fontFamily('--font-bn-sans', 'sans-serif');
  await Promise.all([
    document.fonts.load(`800 64px ${display}`, 'Pawly'),
    document.fonts.load(`600 32px ${sans}`, 'Pawly'),
    document.fonts.load(`500 32px ${sans}`, 'Pawly'),
    document.fonts.load(`700 64px ${bnDisplay}`, 'প্রতিদিনের যত্ন'),
    document.fonts.load(`500 32px ${bnSans}`, 'প্রতিদিনের যত্ন'),
  ]).catch(() => undefined);
  return { display, sans, bnDisplay, bnSans };
}

export type CanvasFonts = Awaited<ReturnType<typeof loadCanvasFonts>>;
