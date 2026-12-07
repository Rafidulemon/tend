'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import d from './doc.module.css';

/**
 * Button that runs an async task (an export) and shows progress.
 * `run` gets a `progress` callback for long batches ("12 / 72").
 */
export function TaskButton({
  label,
  run,
  variant = 'dark',
  title,
}: {
  label: string;
  run: (progress: (text: string) => void) => Promise<void>;
  variant?: 'dark' | 'accent' | 'ghost';
  title?: string;
}) {
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  const [text, setText] = useState('');
  const cls = variant === 'accent' ? d.btnAccent : variant === 'ghost' ? d.btnGhost : d.btn;
  return (
    <button
      type="button"
      className={cls}
      title={title}
      disabled={state === 'busy'}
      aria-busy={state === 'busy'}
      onClick={async () => {
        setState('busy');
        setText('');
        try {
          await run(setText);
          setState('idle');
        } catch (err) {
          console.error(err);
          setState('error');
          window.setTimeout(() => setState('idle'), 3000);
        }
      }}
    >
      {state === 'busy' ? `Working${text ? ` · ${text}` : '…'}` : state === 'error' ? 'Failed — try again' : label}
    </button>
  );
}

/** Copy a string to the clipboard. */
export function CopyButton({ value, label = 'Copy', variant = 'ghost' }: { value: string | (() => string); label?: string; variant?: 'dark' | 'ghost' }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={variant === 'dark' ? d.btn : d.btnGhost}
      onClick={async () => {
        await navigator.clipboard.writeText(typeof value === 'function' ? value() : value);
        setDone(true);
        window.setTimeout(() => setDone(false), 1400);
      }}
    >
      {done ? 'Copied' : label}
    </button>
  );
}

/** A segmented switch (language, app, size…). */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className={d.seg} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={o.value === value ? d.segOn : d.segBtn}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * Shows an exact-size artboard (e.g. a 1320 × 2868 store screenshot) scaled to
 * `maxWidth` (or the container width). The child is laid out at full size, so
 * `nodeToPng` on the inner element exports the real pixels.
 */
export function Scaled({
  width,
  height,
  maxWidth,
  maxHeight,
  children,
  innerRef,
  className,
}: {
  width: number;
  height: number;
  maxWidth?: number;
  maxHeight?: number;
  children: ReactNode;
  innerRef?: React.Ref<HTMLDivElement>;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState(maxWidth ?? 320);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox(Math.min(el.clientWidth || maxWidth || 320, maxWidth ?? Infinity));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxWidth]);

  let zoom = box / width;
  if (maxHeight && height * zoom > maxHeight) zoom = maxHeight / height;
  return (
    <div ref={ref} className={className} style={{ width: '100%', maxWidth }}>
      <div style={{ width: width * zoom, height: height * zoom, overflow: 'hidden', position: 'relative' }}>
        <div ref={innerRef} style={{ width, height, transform: `scale(${zoom})`, transformOrigin: '0 0', position: 'absolute', left: 0, top: 0 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
