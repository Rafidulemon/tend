'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { toSlug } from '@/proto/registry';
import type { Edge, Flow, FlowNode } from './types';
import { Wireframe } from './Wireframe';
import p from './prototype.module.css';

/** Scales a fixed-size frame down to the container width (never up past `max`). */
function Fit({ width, height, max = 1, children }: { width: number; height: number; max?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(max);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setZoom(Math.min(max, el.clientWidth / width));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, max]);
  return (
    <div ref={ref} className={p.fit} style={{ height: height * zoom }}>
      <div style={{ position: 'absolute', top: 0, left: '50%', width, height, transform: `translateX(-50%) scale(${zoom})`, transformOrigin: 'top center' }}>
        {children}
      </div>
    </div>
  );
}

const ORDER: Record<string, number> = { happy: 0, alt: 1, error: 2 };
const outgoing = (flow: Flow, id: string): Edge[] =>
  flow.edges.filter((e) => e.from === id).sort((a, b) => (ORDER[a.path ?? 'alt'] ?? 1) - (ORDER[b.path ?? 'alt'] ?? 1));

const KIND_LABEL: Record<FlowNode['kind'], string> = {
  screen: 'Screen',
  decision: 'Decision',
  system: 'System step',
  external: 'Third party',
  handoff: 'Hand-off',
  end: 'End',
};

export function Prototype({ flow, flowTitles }: { flow: Flow; flowTitles: Record<string, string> }) {
  const byId = useCallback((id: string) => flow.nodes.find((n) => n.id === id), [flow]);
  const [current, setCurrent] = useState(flow.start);
  const [history, setHistory] = useState<string[]>([]);
  const [hotspots, setHotspots] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const screens = flow.nodes.filter((n) => n.kind === 'screen');
  const node = byId(current) ?? byId(flow.start)!;

  const go = useCallback(
    (to: string) => {
      if (!flow.nodes.some((n) => n.id === to)) return;
      setHistory((h) => [...h, current]);
      setCurrent(to);
    },
    [flow, current],
  );
  const back = useCallback(() => {
    if (!history.length) return;
    setCurrent(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  }, [history]);
  const restart = useCallback(() => {
    setHistory([]);
    setCurrent(flow.start);
  }, [flow.start]);

  // Deep links from the diagram and the screen strip: #s=<node id>.
  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#s=([a-z0-9-]+)$/);
      if (m && flow.nodes.some((n) => n.id === m[1])) {
        setHistory([]);
        setCurrent(m[1]);
        rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    const first = window.setTimeout(fromHash, 0);
    window.addEventListener('hashchange', fromHash);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener('hashchange', fromHash);
    };
  }, [flow]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'h' || e.key === 'H') setHotspots((v) => !v);
      else if (e.key === 'r' || e.key === 'R') restart();
      else if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
        if (rootRef.current?.matches(':hover, :focus-within')) {
          e.preventDefault();
          back();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [back, restart]);

  // A single-path system / external step plays automatically.
  const edges = outgoing(flow, node.id);
  const auto = (node.kind === 'system' || node.kind === 'external') && edges.length === 1;
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => go(edges[0].to), 1400);
    return () => window.clearTimeout(t);
  }, [auto, edges, go]);

  const screenIndex = node.kind === 'screen' ? screens.findIndex((s) => s.id === node.id) + 1 : 0;
  const device = flow.device;
  const frameW = device === 'desktop' ? 1200 : 380;
  const frameH = device === 'desktop' ? 760 : 760;

  let stage: ReactNode;
  if (node.kind === 'screen') {
    stage = (
      <Fit width={frameW} height={frameH} max={device === 'desktop' ? 0.82 : 1}>
        <div className={device === 'phone' ? p.phonePad : undefined}>
          <Wireframe screen={node} device={device} onGo={go} showHotspots={hotspots} />
        </div>
      </Fit>
    );
  } else {
    const title =
      node.kind === 'decision'
        ? node.title
        : node.kind === 'end'
          ? node.outcome === 'stop'
            ? `Flow stops: ${node.title}`
            : `Done: ${node.title}`
          : node.title;
    const note = 'note' in node ? node.note : undefined;
    stage = (
      <div className={p.step} data-kind={node.kind} data-outcome={node.kind === 'end' ? (node.outcome ?? 'success') : undefined}>
        <span className={p.stepKind}>{KIND_LABEL[node.kind]}</span>
        <strong className={p.stepTitle}>{title}</strong>
        {note && <p className={p.stepNote}>{note}</p>}
        {node.kind === 'handoff' && (
          <Link className={p.stepLink} href={`/flows/${node.flow}`}>
            Open “{flowTitles[node.flow] ?? node.flow}” →
          </Link>
        )}
        {auto && <span className={p.autoBar} key={node.id} />}
        <div className={p.stepActions}>
          {edges.map((e, i) => (
            <button key={e.to + i} type="button" className={i === 0 ? p.primary : p.secondary} onClick={() => go(e.to)}>
              {e.label ?? (node.kind === 'decision' ? e.to : 'Continue')}
              {e.path === 'error' ? ' (failure)' : ''}
            </button>
          ))}
          {node.kind === 'end' && (
            <button type="button" className={p.primary} onClick={restart}>
              Restart the flow
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={p.root} id="prototype">
      <div className={p.toolbar}>
        <div className={p.where}>
          <span className={p.kind}>{KIND_LABEL[node.kind]}</span>
          <strong>{node.title}</strong>
          {screenIndex > 0 && (
            <span className={p.count}>
              {screenIndex} / {screens.length}
            </span>
          )}
        </div>
        <div className={p.controls}>
          <button type="button" onClick={back} disabled={!history.length} title="Back (←)">
            ← Back
          </button>
          <button type="button" onClick={restart} title="Restart (R)">
            Restart
          </button>
          <button type="button" aria-pressed={hotspots} onClick={() => setHotspots((v) => !v)} title="Show hotspots (H)">
            Hotspots
          </button>
        </div>
      </div>
      <div className={p.stage}>{stage}</div>
      {node.kind === 'screen' && (
        <div className={p.about}>
          <p className={p.purpose}>{node.purpose}</p>
          {node.notes && node.notes.length > 0 && (
            <ul className={p.notes}>
              {node.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
          {node.hifi && (
            <Link className={p.hifi} href={`/prototype/${toSlug(node.hifi)}`}>
              See the hi-fi screen →
            </Link>
          )}
        </div>
      )}
      <ol className={p.path} aria-label="Path so far">
        {[...history, current].map((id, i) => {
          const n = byId(id);
          return (
            <li key={`${id}-${i}`} data-kind={n?.kind}>
              {n?.title ?? id}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
