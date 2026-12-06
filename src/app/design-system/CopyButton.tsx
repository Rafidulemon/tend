'use client';

import { useState } from 'react';
import s from './page.module.css';

export function CopyButton({ text, label = 'Copy', className }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={className ?? s.copy}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          window.setTimeout(() => setDone(false), 1300);
        });
      }}
    >
      {done ? 'Copied' : label}
    </button>
  );
}
