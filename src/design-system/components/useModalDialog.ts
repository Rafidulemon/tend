'use client';

import { useEffect, useRef, type MouseEvent, type PointerEvent, type SyntheticEvent } from 'react';

/**
 * Drives a native <dialog> from a controlled `open` prop: showModal() gives focus
 * containment, the top layer, Escape and inert background for free. Escape and
 * backdrop clicks are routed to `onClose` so React state stays the source of truth.
 * An element marked `data-autofocus` inside receives focus on open.
 */
export function useModalDialog(open: boolean, onClose: (() => void) | undefined, enabled: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    if (!open) {
      if (el.open) el.close();
      return;
    }
    if (!el.open) el.showModal();
    el.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [open, enabled]);

  const handlers = {
    onCancel: (event: SyntheticEvent<HTMLDialogElement>) => {
      event.preventDefault();
      onClose?.();
    },
    // The browser can close a dialog on its own (e.g. a repeated Escape); keep state in sync.
    onClose: () => {
      if (open) onClose?.();
    },
    onPointerDown: (event: PointerEvent<HTMLDialogElement>) => {
      pressedBackdrop.current = event.target === event.currentTarget;
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      if (pressedBackdrop.current && event.target === event.currentTarget) onClose?.();
      pressedBackdrop.current = false;
    },
  };

  return { ref, handlers };
}
