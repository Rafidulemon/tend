'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/** Scales a fixed-size design (e.g. the 2270×844 design-language board) to the container width. */
export function ScaleToFit({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.5);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setZoom(el.clientWidth / width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  return (
    <div ref={ref} style={{ width: '100%', height: height * zoom, overflow: 'hidden' }}>
      <div style={{ width, height, transform: `scale(${zoom})`, transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
}
