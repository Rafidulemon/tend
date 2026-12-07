'use client';

// Brand artwork (logos, app icon, species illustrations) is fetched from
// /public once and inlined into the templates as nested <svg>, so exported
// SVGs stay vector (Figma imports them as editable shapes) and PNG exports
// need no extra requests. IDs inside each file get a prefix so the same
// gradients never clash with another file's.

import { useSyncExternalStore } from 'react';
import type { SpeciesId } from './brand';

export type Art = { viewBox: string; inner: string };

export const ART_SRC = {
  logoLight: '/brand/pawly-logo.svg',
  logoDark: '/brand/pawly-logo-dark.svg',
  icon: '/brand/pawly-icon.svg',
} as const;

export const speciesSrc = (s: SpeciesId) => `/design-system/species/${s}.svg`;

const cache = new Map<string, Art>();
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let version = 0;

function prefixIds(markup: string, prefix: string) {
  return markup
    .replace(/\sid="([^"]+)"/g, (_, id) => ` id="${prefix}${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}${id})`)
    .replace(/(xlink:)?href="#([^"]+)"/g, (_, x, id) => `${x ?? ''}href="#${prefix}${id}"`)
    .replace(/aria-labelledby="([^"]+)"/g, (_, id) => `aria-labelledby="${prefix}${id}"`);
}

function parse(src: string, text: string): Art {
  const open = text.match(/<svg\b[^>]*>/);
  const viewBox = open?.[0].match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 100 100';
  const inner = text
    .slice((open?.index ?? 0) + (open?.[0].length ?? 0), text.lastIndexOf('</svg>'))
    .replace(/<title[\s\S]*?<\/title>/g, '')
    .trim();
  const prefix = 'a-' + src.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') + '-';
  return { viewBox, inner: prefixIds(inner, prefix) };
}

export function loadArt(src: string): Promise<void> {
  if (cache.has(src)) return Promise.resolve();
  let p = pending.get(src);
  if (!p) {
    p = fetch(src)
      .then((r) => r.text())
      .then((t) => {
        cache.set(src, parse(src, t));
        version++;
        listeners.forEach((l) => l());
      })
      .catch(() => undefined);
    pending.set(src, p);
  }
  return p;
}

export function getArt(src: string) {
  const a = cache.get(src);
  if (!a && typeof window !== 'undefined') void loadArt(src);
  return a;
}

/** Re-render when any artwork arrives. */
export function useArtVersion() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => version,
    () => 0,
  );
}

/** Load every artwork a template may use (before an export). */
export async function loadAllArt(species: SpeciesId[]) {
  await Promise.all([...Object.values(ART_SRC), ...species.map(speciesSrc)].map(loadArt));
}
