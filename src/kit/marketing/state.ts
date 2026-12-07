'use client';

// Edits made in the /marketing editor, kept in localStorage so they survive a
// reload and reach the print page (/marketing/print/<id>) in the same browser.

import { useSyncExternalStore } from 'react';
import type { Lang } from './brand';
import type { Content, Settings } from './svg';
import { TEMPLATE_BY_ID, defaultCopy, type Template } from './templates';

type Edit = { settings?: Partial<Settings>; en?: Content; bn?: Content };
type Edits = Record<string, Edit>;

const KEY = 'pawly-marketing-kit-v1';
let edits: Edits = {};
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try {
    edits = JSON.parse(window.localStorage.getItem(KEY) ?? '{}') ?? {};
  } catch {
    edits = {};
  }
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    try {
      edits = JSON.parse(e.newValue ?? '{}') ?? {};
    } catch {
      edits = {};
    }
    listeners.forEach((l) => l());
  });
}

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(edits));
  } catch {
    /* private mode: edits stay in memory */
  }
  listeners.forEach((l) => l());
}

export function useEdits() {
  return useSyncExternalStore(
    (cb) => {
      load();
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => {
      load();
      return edits;
    },
    () => EMPTY,
  );
}

const EMPTY: Edits = {};

export function contentFor(all: Edits, tpl: Template, lang: Lang): Content {
  return { ...defaultCopy(tpl.id)[lang], ...(all[tpl.id]?.[lang] ?? {}) };
}

export function settingsFor(all: Edits, tpl: Template): Settings {
  const s = { ...tpl.defaults, ...(all[tpl.id]?.settings ?? {}) };
  if (!tpl.themes.includes(s.theme)) s.theme = tpl.defaults.theme;
  return s;
}

export function isEdited(all: Edits, id: string) {
  const e = all[id];
  return !!e && (Object.keys(e.en ?? {}).length > 0 || Object.keys(e.bn ?? {}).length > 0 || Object.keys(e.settings ?? {}).length > 0);
}

export function setField(id: string, lang: Lang, key: string, value: string) {
  const tpl = TEMPLATE_BY_ID[id];
  const cur = { ...(edits[id] ?? {}) };
  const lc = { ...(cur[lang] ?? {}) };
  if (tpl && defaultCopy(id)[lang][key] === value) delete lc[key];
  else lc[key] = value;
  cur[lang] = lc;
  edits = { ...edits, [id]: cur };
  save();
}

export function setSetting(id: string, patch: Partial<Settings>) {
  const tpl = TEMPLATE_BY_ID[id];
  const cur = { ...(edits[id] ?? {}) };
  const s = { ...(cur.settings ?? {}), ...patch };
  for (const k of Object.keys(s) as (keyof Settings)[]) if (tpl && tpl.defaults[k] === s[k]) delete s[k];
  cur.settings = s;
  edits = { ...edits, [id]: cur };
  save();
}

export function resetTemplate(id: string) {
  const next = { ...edits };
  delete next[id];
  edits = next;
  save();
}

/** A snapshot for code that runs outside React (exports). */
export function currentEdits() {
  load();
  return edits;
}
