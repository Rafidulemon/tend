'use client';

import { useState } from 'react';
import { createZip } from '@/design-system/zip.mjs';
import a from './assets.module.css';

/* ---------- helpers ---------- */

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

/** Render SVG markup to a PNG. `height` defaults to the SVG's own aspect ratio. */
export async function markupToPng(markup: string, width: number, height?: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const ratio = img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width);
    canvas.height = Math.round(height ?? width * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function svgUrlToPng(src: string, width: number, height?: number, color?: string) {
  let markup = await (await fetch(src)).text();
  if (color) markup = markup.replace(/currentColor/g, color);
  return markupToPng(markup, width, height);
}

async function zipPngs(items: { name: string; src: string; width: number }[]) {
  const entries = [];
  for (const it of items) {
    const png = await svgUrlToPng(it.src, it.width);
    entries.push({ name: it.name, data: new Uint8Array(await png.arrayBuffer()) });
  }
  return new Blob([createZip(entries) as unknown as BlobPart], { type: 'application/zip' });
}

/** Button that runs an async export and shows progress. */
function TaskButton({ label, run, className }: { label: string; run: () => Promise<void>; className?: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  return (
    <button
      type="button"
      className={className ?? a.chip}
      disabled={state === 'busy'}
      onClick={async () => {
        setState('busy');
        try {
          await run();
          setState('idle');
        } catch {
          setState('error');
          window.setTimeout(() => setState('idle'), 2000);
        }
      }}
    >
      {state === 'busy' ? 'Exporting…' : state === 'error' ? 'Export failed' : label}
    </button>
  );
}

/* ---------- public components ---------- */

/** Click-to-copy value (hex, CSS variable, token name). */
export function CopyText({ value, display, className }: { value: string; display?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={`${a.copyText} ${className ?? ''}`}
      title={`Copy ${value}`}
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1100);
        });
      }}
    >
      {done ? 'Copied' : (display ?? value)}
    </button>
  );
}

export function CopySvgButton({ src, label = 'Copy SVG', className }: { src: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className ?? a.chip}
      onClick={async () => {
        const markup = await (await fetch(src)).text();
        await navigator.clipboard?.writeText(markup.trim());
        setDone(true);
        window.setTimeout(() => setDone(false), 1200);
      }}
    >
      {done ? 'Copied' : label}
    </button>
  );
}

export function PngButton({ src, filename, width, label, color, className }: { src: string; filename: string; width: number; label: string; color?: string; className?: string }) {
  return <TaskButton label={label} className={className} run={async () => saveBlob(await svgUrlToPng(src, width, undefined, color), filename)} />;
}

/** SVG download, PNG exports at several widths and Copy SVG for one asset. */
export function AssetActions({ src, name, png, dark = false }: { src: string; name: string; png: { label: string; width: number }[]; dark?: boolean }) {
  const chip = dark ? `${a.chip} ${a.chipDark}` : a.chip;
  return (
    <div className={a.actions}>
      <a className={chip} href={src} download={`${name}.svg`}>
        SVG
      </a>
      {png.map((p) => (
        <PngButton key={p.label} className={chip} src={src} filename={`${name}-${p.width}.png`} width={p.width} label={p.label} />
      ))}
      <CopySvgButton src={src} className={chip} />
    </div>
  );
}

const EXPO_SET = [
  { name: 'icon.png', src: '/design-system/app-icon/icon.svg', width: 1024 },
  { name: 'adaptive-icon.png', src: '/design-system/app-icon/adaptive-foreground.svg', width: 1024 },
  { name: 'monochrome-icon.png', src: '/design-system/app-icon/monochrome.svg', width: 1024 },
  { name: 'splash-icon.png', src: '/design-system/app-icon/splash-icon.svg', width: 1024 },
  { name: 'favicon.png', src: '/design-system/app-icon/favicon.svg', width: 48 },
];

export function ExpoIconSetButton({ className, label = 'Expo icon set (PNG)' }: { className?: string; label?: string }) {
  return <TaskButton label={label} className={className ?? a.primary} run={async () => saveBlob(await zipPngs(EXPO_SET), 'pawly-expo-icons.zip')} />;
}

export function IllustrationPngSetButton({ species, className, label = 'All illustrations (PNG 512)' }: { species: { id: string; src: string }[]; className?: string; label?: string }) {
  return (
    <TaskButton
      label={label}
      className={className ?? a.primary}
      run={async () => saveBlob(await zipPngs(species.map((sp) => ({ name: `${sp.id}.png`, src: sp.src, width: 512 }))), 'pawly-illustrations-png.zip')}
    />
  );
}
