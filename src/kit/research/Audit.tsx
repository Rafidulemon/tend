'use client';

import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ScreenView } from '@/proto/ScreenView';
import { DEVICES, deviceVars } from '@/proto/devices';
import { APPS, FLOWS, SCREENS, toSlug, type App } from '@/proto/registry';
import { TaskButton, Segmented } from '@/kit/Controls';
import { nextFrame, saveText } from '@/kit/export';
import d from '@/kit/doc.module.css';
import { CHECKS, auditScreen, totals, type CheckKind, type ScreenResult } from './checks';
import snapshots from './audit-snapshots.json';
import r from './research.module.css';

const PHONE_APPS: App[] = ['parent', 'vet', 'seller'];
const SE = DEVICES['iphone-se'];
const KINDS = Object.keys(CHECKS) as CheckKind[];

const screensOf = (app: App) => FLOWS.filter((f) => (f.app ?? 'parent') === app).flatMap((f) => f.screens);

type Snapshot = { label: string; date: string; results: ScreenResult[] };
const SNAPSHOTS = snapshots as Snapshot[];

function Summary({ results }: { results: ScreenResult[] }) {
  return (
    <div className={d.tableWrap}>
      <table className={d.table}>
        <thead>
          <tr>
            <th>App</th>
            <th>Screens</th>
            {KINDS.map((k) => (
              <th key={k} title={CHECKS[k].rule}>
                {CHECKS[k].label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PHONE_APPS.map((app) => {
            const rows = results.filter((x) => x.app === app);
            if (!rows.length) return null;
            const t = totals(rows);
            return (
              <tr key={app}>
                <td>
                  <strong>{APPS[app].title}</strong>
                </td>
                <td>{rows.length}</td>
                {KINDS.map((k) => (
                  <td key={k} className={t[k] ? (k === 'target-aa' || k === 'overflow' || k === 'name' ? r.bad : r.warn) : r.ok}>
                    {t[k]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Details({ results }: { results: ScreenResult[] }) {
  const [kind, setKind] = useState<CheckKind>('target-aa');
  const rows = results.filter((x) => x.counts[kind] > 0).sort((a, b) => b.counts[kind] - a.counts[kind]);
  return (
    <>
      <div className={d.actions} style={{ marginTop: 16 }}>
        <Segmented label="Check" value={kind} onChange={setKind} options={KINDS.map((k) => ({ value: k, label: CHECKS[k].label }))} />
      </div>
      <p className={d.small} style={{ margin: '8px 0 0' }}>
        {CHECKS[kind].rule} {rows.length} screens.
      </p>
      <div className={r.auditList}>
        {rows.map((row) => (
          <details key={row.screen} className={r.auditRow}>
            <summary>
              <span>
                <strong>{SCREENS[row.screen]?.title ?? row.screen}</strong> <span className={d.muted}>· {APPS[row.app as App]?.title}</span>
              </span>
              <span className={d.tag}>{row.counts[kind]}</span>
            </summary>
            <ul>
              {row.findings
                .filter((f) => f.kind === kind)
                .map((f, i) => (
                  <li key={i}>
                    “{f.label}” — {f.w} × {f.h}
                    {f.size ? ` · ${f.size} px text` : ''}
                  </li>
                ))}
            </ul>
            <a className={r.textLink} href={`/prototype/${toSlug(row.screen)}?device=iphone-se`} target="_blank" rel="noreferrer">
              Open on iPhone SE ↗
            </a>
          </details>
        ))}
      </div>
    </>
  );
}

/** Runs the Round 0 checks live on every phone screen, and shows the saved before / after runs. */
export function Audit() {
  const [current, setCurrent] = useState<string | null>(null);
  const [live, setLive] = useState<ScreenResult[] | null>(null);
  const [view, setView] = useState<string>(SNAPSHOTS.length ? String(SNAPSHOTS.length - 1) : 'live');
  const host = useRef<HTMLDivElement>(null);
  const all = useMemo(() => PHONE_APPS.flatMap((app) => screensOf(app).map((screen) => ({ app, screen }))), []);

  const run = async (progress: (t: string) => void) => {
    const out: ScreenResult[] = [];
    for (let i = 0; i < all.length; i++) {
      const { app, screen } = all[i];
      progress(`${i + 1} / ${all.length}`);
      flushSync(() => setCurrent(screen));
      await nextFrame();
      await new Promise((res) => setTimeout(res, 60));
      const el = host.current?.firstElementChild as HTMLElement | null;
      if (el) out.push(auditScreen(host.current!, screen, app, SE.w));
    }
    flushSync(() => setCurrent(null));
    setLive(out);
    setView('live');
  };

  const shown = view === 'live' ? live : SNAPSHOTS[Number(view)]?.results ?? null;

  return (
    <div>
      <div className={d.toolbar}>
        <Segmented
          label="Run"
          value={view}
          onChange={setView}
          options={[...SNAPSHOTS.map((s, i) => ({ value: String(i), label: `${s.label} · ${s.date}` })), ...(live ? [{ value: 'live', label: 'Live run' }] : [])]}
        />
        <TaskButton label={live ? 'Run again' : 'Run the checks now'} run={run} />
        {shown && (
          <button type="button" className={d.btnGhost} onClick={() => saveText(JSON.stringify(shown, null, 2), 'pawly-pretest-checks.json', 'application/json')}>
            Download JSON
          </button>
        )}
      </div>
      {shown ? (
        <>
          <Summary results={shown} />
          <Details results={shown} />
        </>
      ) : (
        <p className={d.small}>Run the checks to measure every screen of the three apps on an iPhone SE (375 × 667). It takes about half a minute.</p>
      )}
      {/* Off-screen stage: one screen at a time, at iPhone SE size, unscaled so sizes are real. */}
      <div aria-hidden="true" inert className={r.stage}>
        <div ref={host} style={{ width: SE.w, height: SE.h, position: 'relative', overflow: 'hidden', ...deviceVars(SE) }}>
          {current && <ScreenView name={current} mode="live" />}
        </div>
      </div>
    </div>
  );
}
