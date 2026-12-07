'use client';

// Line breaking for SVG text. SVG has no text wrapping, so each block is
// measured with canvas measureText in the same font, broken into lines that
// fit the box, and clamped to `maxLines` (the editor warns when copy is cut).

import { useSyncExternalStore } from 'react';
import { FONT } from './brand';

let ctx: CanvasRenderingContext2D | null = null;
const widths = new Map<string, number>();

function canvas() {
  if (!ctx && typeof document !== 'undefined') ctx = document.createElement('canvas').getContext('2d');
  return ctx;
}

/** Width of `text` in px at `size`, including letter spacing (em). */
export function measure(text: string, font: { family: string; weight: number; size: number; ls?: number }) {
  const key = `${font.family}|${font.weight}|${font.size}|${font.ls ?? 0}|${fontsVersion}|${text}`;
  const hit = widths.get(key);
  if (hit !== undefined) return hit;
  const c = canvas();
  let w: number;
  if (!c) {
    w = text.length * font.size * 0.55; // server: rough guess, replaced on the client
  } else {
    c.font = `${font.weight} ${font.size}px ${font.family}`;
    w = c.measureText(text).width + (font.ls ?? 0) * font.size * Math.max(0, [...text].length - 1);
  }
  if (widths.size > 20000) widths.clear();
  widths.set(key, w);
  return w;
}

export type Wrapped = { lines: string[]; overflow: boolean; widest: number; cut: number };

/**
 * Break `text` into lines no wider than `maxWidth`. Explicit newlines are kept.
 * Words wider than the box are split by character. When more than `maxLines`
 * lines are needed, the last kept line ends in "…" and `overflow` is true.
 */
export function wrap(
  text: string,
  font: { family: string; weight: number; size: number; ls?: number },
  maxWidth: number,
  maxLines = Infinity,
): Wrapped {
  const out: string[] = [];
  const fits = (s: string) => measure(s, font) <= maxWidth;
  for (const para of text.split('\n')) {
    const words = para.split(/ +/).filter(Boolean);
    if (!words.length) {
      out.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (fits(next)) {
        line = next;
        continue;
      }
      if (line) out.push(line);
      if (fits(word)) {
        line = word;
        continue;
      }
      // A single word wider than the box: split it by grapheme.
      let part = '';
      for (const ch of graphemes(word)) {
        if (fits(part + ch)) part += ch;
        else {
          if (part) out.push(part);
          part = ch;
        }
      }
      line = part;
    }
    if (line) out.push(line);
  }
  let overflow = false;
  let cut = 0;
  if (out.length > maxLines) {
    overflow = true;
    const rest = out.slice(maxLines - 1).join(' ');
    cut = [...out.slice(maxLines).join(' ')].length;
    let last = rest;
    while (last && !fits(last + '…')) last = last.slice(0, -1).trimEnd();
    out.splice(maxLines - 1, out.length, last + '…');
  }
  const widest = Math.max(0, ...out.map((l) => measure(l, font)));
  return { lines: out, overflow, widest, cut };
}

function graphemes(s: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment);
  }
  return [...s];
}

/* ---------- font loading ---------- */

let fontsVersion = 0;
const fontListeners = new Set<() => void>();
let fontsPromise: Promise<void> | null = null;

/** Load the brand fonts (all weights used) and re-measure once they arrive. */
export function ensureFonts(): Promise<void> {
  if (fontsPromise) return fontsPromise;
  if (typeof document === 'undefined') return Promise.resolve();
  const specs = [
    `700 40px "${FONT.display}"`,
    `800 40px "${FONT.display}"`,
    `400 20px "${FONT.body}"`,
    `600 20px "${FONT.body}"`,
    `700 20px "${FONT.body}"`,
    `400 20px "${FONT.mono}"`,
    `500 20px "${FONT.mono}"`,
    `700 40px "${FONT.bnDisplay}"`,
    `400 20px "${FONT.bnBody}"`,
    `600 20px "${FONT.bnBody}"`,
  ];
  const bump = () => {
    fontsVersion++;
    widths.clear();
    fontListeners.forEach((l) => l());
  };
  fontsPromise = Promise.all(specs.map((s) => document.fonts.load(s, s.includes('Bengali') || s.includes('Anek') ? 'অআ৳' : 'Aa৳').catch(() => [])))
    .then(bump)
    .catch(bump);
  document.fonts.addEventListener?.('loadingdone', bump);
  return fontsPromise;
}

/** Re-render when fonts finish loading (measurements change). */
export function useFontsVersion() {
  return useSyncExternalStore(
    (cb) => {
      ensureFonts();
      fontListeners.add(cb);
      return () => fontListeners.delete(cb);
    },
    () => fontsVersion,
    () => 0,
  );
}
