'use client';

import { useEffect, useRef, type MouseEvent, type PointerEvent, type SyntheticEvent } from 'react';

let locks = 0;
let saved: { y: number; html: string; body: string } | null = null;

/**
 * Freezes the page behind a modal. `overflow: hidden` on <html> alone still lets iOS
 * touch-scroll and scripts move the page, so the body is pinned with position: fixed at
 * the current offset and put back (with the same scroll position) when the last modal
 * closes. Returns the unlock function.
 */
function lockScroll() {
  const root = document.documentElement;
  const body = document.body;
  if (locks++ === 0) {
    const y = window.scrollY;
    saved = { y, html: root.style.cssText, body: body.style.cssText };
    const gutter = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    Object.assign(body.style, {
      position: 'fixed',
      top: `-${y}px`,
      left: '0',
      right: '0',
      width: '100%',
      paddingRight: gutter > 0 ? `${gutter}px` : body.style.paddingRight,
    });
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--locks > 0 || !saved) return;
    root.style.cssText = saved.html;
    body.style.cssText = saved.body;
    window.scrollTo({ top: saved.y, left: 0, behavior: 'instant' });
    saved = null;
  };
}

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
    return lockScroll();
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
