'use client';

// Shared export helpers for the launch kit pages (KAN-205 to KAN-208).
// Assets are designed as DOM or SVG at their exact store / print size and
// rendered to PNG in the browser, so the deployed site can hand out files.

import { getFontEmbedCSS, toBlob } from 'html-to-image';
import { createZip } from '@/design-system/zip.mjs';

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function saveText(text: string, filename: string, type = 'text/plain;charset=utf-8') {
  saveBlob(new Blob([text], { type }), filename);
}

/** "Pawly Vet · 01 Today" → "pawly-vet-01-today" */
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9ঀ-৿]+/g, '-')
    .replace(/^-+|-+$/g, '');

const fontCss = new Map<string, Promise<string>>();

/** The font families a node uses, the same way html-to-image collects them. */
function usedFamilies(node: HTMLElement) {
  const set = new Set<string>();
  const walk = (el: HTMLElement) => {
    getComputedStyle(el)
      .fontFamily.split(',')
      .forEach((f) => set.add(f.trim().replace(/["']/g, '')));
    Array.from(el.children).forEach((c) => c instanceof HTMLElement && walk(c));
  };
  walk(node);
  return [...set].sort().join('|');
}

/**
 * The @font-face rules (as data URLs) for the fonts a node uses. html-to-image only
 * embeds the families the node uses, so the cache is keyed by that set: an English
 * export must not hand its fonts to a later Bangla one.
 */
function fonts(node: HTMLElement) {
  const key = usedFamilies(node);
  let css = fontCss.get(key);
  if (!css) {
    css = getFontEmbedCSS(node).catch(() => '');
    fontCss.set(key, css);
  }
  return css;
}

/**
 * Render a DOM node to a PNG at exactly `width` × `height` pixels (pixel ratio 1).
 * The node should be laid out at that size already; a scaled preview wrapper
 * around it is ignored because the node is cloned on its own.
 */
export async function nodeToPng(
  node: HTMLElement,
  { width, height, background }: { width: number; height: number; background?: string },
): Promise<Blob> {
  await document.fonts.ready;
  const opts = {
    width,
    height,
    pixelRatio: 1,
    canvasWidth: width,
    canvasHeight: height,
    backgroundColor: background,
    fontEmbedCSS: await fonts(node),
    skipAutoScale: true,
    style: { transform: 'none', margin: '0' },
  };
  // The first pass warms html-to-image's image cache; the second is the real one.
  await toBlob(node, opts).catch(() => null);
  const blob = await toBlob(node, opts);
  if (!blob) throw new Error('PNG export failed');
  return blob;
}

/** Render a canvas-ready image (PNG blob) for drawing into a <canvas>. */
export async function blobToBitmap(blob: Blob) {
  return createImageBitmap(blob);
}

/** Render SVG markup to a PNG at `width` × `height`. */
export async function svgToPng(markup: string, width: number, height: number, background?: string): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width);
    canvas.height = Math.round(height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available');
    if (background) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Fetch a same-origin file as a data URL (for embedding photos and fonts in exported SVG). */
export async function toDataUrl(src: string): Promise<string> {
  const blob = await (await fetch(src)).blob();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export type ZipEntry = { name: string; data: Blob | Uint8Array | string };

/** Bundle files into a .zip (store method, deterministic). Paths use forward slashes. */
export async function zipFiles(entries: ZipEntry[]): Promise<Blob> {
  const out: { name: string; data: Uint8Array | string }[] = [];
  for (const e of entries) {
    out.push({ name: e.name, data: e.data instanceof Blob ? new Uint8Array(await e.data.arrayBuffer()) : e.data });
  }
  return new Blob([createZip(out) as unknown as BlobPart], { type: 'application/zip' });
}

/** Wait for the browser to paint (after changing what is rendered before an export). */
// Falls back to a timer because requestAnimationFrame does not run in background tabs.
export const nextFrame = () =>
  new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    requestAnimationFrame(() => requestAnimationFrame(finish));
    window.setTimeout(finish, 120);
  });
