'use client';

import { useEffect, useMemo, useState } from 'react';
import { SCREENS } from '@/proto/registry';
import { saveText } from '@/kit/export';
import d from '@/kit/doc.module.css';
import { AUDIENCES, TASKS, type AudienceId } from './data';
import r from './research.module.css';

type Outcome = 'success' | 'help' | 'fail' | 'skip';
type Result = { id: string; p: string; task: string; outcome: Outcome; secs: number; seq: number; note: string };
type Issue = { id: string; p: string; task: string; screen: string; tag: string; sev: 1 | 2 | 3 | 4; note: string };
type Log = { results: Result[]; issues: Issue[] };

const KEY = 'pawly-research-log-v1';
const OUTCOME: Record<Outcome, string> = { success: 'Success', help: 'With help', fail: 'Failed', skip: 'Skipped' };
const SEV: Record<number, string> = { 1: 'Cosmetic', 2: 'Minor', 3: 'Major', 4: 'Blocker' };
const SEV_CLS: Record<number, string> = { 1: r.sev1, 2: r.sev2, 3: r.sev3, 4: r.sev4 };
const ALL_TASKS = (Object.keys(TASKS) as AudienceId[]).flatMap((a) => TASKS[a].map((t) => ({ ...t, audience: a })));
const uid = () => Math.random().toString(36).slice(2, 9);
const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
const toSecs = (s: string) => {
  const m = s.trim().match(/^(\d+):(\d{1,2})$/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : Number(s) || 0;
};
const mmss = (n: number) => `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, '0')}`;

/** Note-taker's log for Round 1: task results and issues per participant. Stored in this browser; export to share. */
export function SessionLog() {
  const [log, setLog] = useState<Log>({ results: [], issues: [] });
  const [audience, setAudience] = useState<AudienceId>('parent');
  const [p, setP] = useState('PP1');
  const [task, setTask] = useState(TASKS.parent[0].id);
  const [outcome, setOutcome] = useState<Outcome>('success');
  const [time, setTime] = useState('');
  const [seq, setSeq] = useState(5);
  const [note, setNote] = useState('');
  const [tag, setTag] = useState('');
  const [screen, setScreen] = useState('');
  const [sev, setSev] = useState<1 | 2 | 3 | 4>(2);
  const [inote, setInote] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      // The log lives in this browser only; read it after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setLog(JSON.parse(saved));
    } catch {
      /* empty or unreadable storage */
    }
  }, []);

  const persist = (next: Log) => {
    setLog(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const tasks = TASKS[audience];
  const current = tasks.find((t) => t.id === task) ?? tasks[0];

  const pickAudience = (a: AudienceId) => {
    setAudience(a);
    setTask(TASKS[a][0].id);
    setP(a === 'parent' ? 'PP1' : a === 'vet' ? 'VET1' : 'SHOP1');
    setScreen('');
  };

  const taskStats = useMemo(
    () =>
      ALL_TASKS.map((t) => {
        const rows = log.results.filter((x) => x.task === t.id);
        const done = rows.filter((x) => x.outcome !== 'skip');
        const ok = done.filter((x) => x.outcome === 'success').length;
        return {
          t,
          n: done.length,
          rate: done.length ? Math.round((ok / done.length) * 100) : null,
          time: done.length ? done.reduce((s, x) => s + x.secs, 0) / done.length : null,
          seq: done.length ? done.reduce((s, x) => s + x.seq, 0) / done.length : null,
        };
      }).filter((x) => x.n > 0),
    [log.results],
  );

  const ranked = useMemo(() => {
    const by = new Map<string, Issue[]>();
    log.issues.forEach((i) => {
      const k = i.tag.trim().toLowerCase();
      by.set(k, [...(by.get(k) ?? []), i]);
    });
    return [...by.values()]
      .map((list) => {
        const people = new Set(list.map((i) => i.p)).size;
        const sevMax = Math.max(...list.map((i) => i.sev));
        return { tag: list[0].tag, list, people, sevMax, score: people * sevMax };
      })
      .sort((a, b) => b.score - a.score || b.sevMax - a.sevMax);
  }, [log.issues]);

  const tags = [...new Set(log.issues.map((i) => i.tag))];

  const exportCsv = () => {
    const a = [['type', 'participant', 'task', 'outcome', 'time', 'seq', 'screen', 'issue', 'severity', 'note']];
    log.results.forEach((x) => a.push(['task', x.p, x.task, OUTCOME[x.outcome], mmss(x.secs), String(x.seq), '', '', '', x.note]));
    log.issues.forEach((x) => a.push(['issue', x.p, x.task, '', '', '', x.screen, x.tag, String(x.sev), x.note]));
    saveText(a.map((row) => row.map(csvCell).join(',')).join('\n'), 'pawly-session-log.csv', 'text/csv;charset=utf-8');
  };

  const importJson = async (file: File) => {
    const other = JSON.parse(await file.text()) as Log;
    const ids = new Set([...log.results, ...log.issues].map((x) => x.id));
    persist({
      results: [...log.results, ...(other.results ?? []).filter((x) => !ids.has(x.id))],
      issues: [...log.issues, ...(other.issues ?? []).filter((x) => !ids.has(x.id))],
    });
  };

  return (
    <div>
      <div className={d.toolbar}>
        <label className={d.small} htmlFor="log-aud">
          Audience
        </label>
        <select id="log-aud" className={r.select} style={{ width: 'auto' }} value={audience} onChange={(e) => pickAudience(e.target.value as AudienceId)}>
          {(Object.keys(AUDIENCES) as AudienceId[]).map((a) => (
            <option key={a} value={a}>
              {AUDIENCES[a].title} · {AUDIENCES[a].app}
            </option>
          ))}
        </select>
        <label className={d.small} htmlFor="log-p">
          Participant
        </label>
        <input id="log-p" className={r.input} style={{ width: 96 }} value={p} onChange={(e) => setP(e.target.value.toUpperCase())} />
        <label className={d.small} htmlFor="log-task">
          Task
        </label>
        <select id="log-task" className={r.select} style={{ width: 'auto' }} value={current.id} onChange={(e) => setTask(e.target.value)}>
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.id} · {t.title}
            </option>
          ))}
        </select>
      </div>

      <div className={r.logGrid}>
        <form
          className={r.form}
          onSubmit={(e) => {
            e.preventDefault();
            persist({ ...log, results: [...log.results, { id: uid(), p, task: current.id, outcome, secs: toSecs(time), seq, note }] });
            setTime('');
            setNote('');
          }}
        >
          <strong>Task result</strong>
          <div className={r.opts} role="radiogroup" aria-label="Outcome">
            {(Object.keys(OUTCOME) as Outcome[]).map((o) => (
              <label key={o} className={r.opt}>
                <input type="radio" name="outcome" checked={outcome === o} onChange={() => setOutcome(o)} />
                {OUTCOME[o]}
              </label>
            ))}
          </div>
          <div className={r.formRow}>
            <div>
              <label className={r.lbl} htmlFor="log-time">
                Time (m:ss)
              </label>
              <input id="log-time" className={r.input} value={time} onChange={(e) => setTime(e.target.value)} placeholder="1:45" inputMode="numeric" />
            </div>
            <div>
              <label className={r.lbl} htmlFor="log-seq">
                Ease (SEQ 1–7)
              </label>
              <select id="log-seq" className={r.select} value={seq} onChange={(e) => setSeq(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <option key={n} value={n}>
                    {n}
                    {n === 1 ? ' · very difficult' : n === 7 ? ' · very easy' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={r.lbl} htmlFor="log-note">
              What happened
            </label>
            <textarea id="log-note" className={r.textarea} value={note} onChange={(e) => setNote(e.target.value)} placeholder={current.success} />
          </div>
          <button type="submit" className={d.btn}>
            Add result: {p} on {current.id}
          </button>
        </form>

        <form
          className={r.form}
          onSubmit={(e) => {
            e.preventDefault();
            if (!tag.trim()) return;
            persist({ ...log, issues: [...log.issues, { id: uid(), p, task: current.id, screen: screen || current.path[0], tag: tag.trim(), sev, note: inote }] });
            setTag('');
            setInote('');
          }}
        >
          <strong>Issue</strong>
          <div>
            <label className={r.lbl} htmlFor="log-tag">
              Short name (reuse it when someone else hits the same thing)
            </label>
            <input id="log-tag" className={r.input} list="log-tags" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Didn’t see the record alert" required />
            <datalist id="log-tags">
              {tags.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
          <div className={r.formRow}>
            <div>
              <label className={r.lbl} htmlFor="log-screen">
                Screen
              </label>
              <select id="log-screen" className={r.select} value={screen || current.path[0]} onChange={(e) => setScreen(e.target.value)}>
                {current.path.map((s) => (
                  <option key={s} value={s}>
                    {SCREENS[s]?.title ?? s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={r.lbl} htmlFor="log-sev">
                Severity
              </label>
              <select id="log-sev" className={r.select} value={sev} onChange={(e) => setSev(Number(e.target.value) as 1 | 2 | 3 | 4)}>
                {[4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} · {SEV[n]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={r.lbl} htmlFor="log-inote">
              Quote or detail
            </label>
            <textarea id="log-inote" className={r.textarea} value={inote} onChange={(e) => setInote(e.target.value)} placeholder="“I thought the red bar was an error.”" />
          </div>
          <button type="submit" className={d.btn}>
            Add issue
          </button>
        </form>
      </div>

      <h3 className={d.h3}>Issues, ranked</h3>
      <p className={d.small} style={{ margin: 0 }}>
        Priority = people who hit it × worst severity (4 blocker, 3 major, 2 minor, 1 cosmetic). Fix everything scoring 6 or more before handoff.
      </p>
      {ranked.length ? (
        <div className={r.findings}>
          {ranked.map((g) => (
            <div key={g.tag} className={r.issue}>
              <span className={SEV_CLS[g.sevMax]} title={SEV[g.sevMax]}>
                {g.score}
              </span>
              <div>
                <strong>{g.tag}</strong>
                <div className={d.small}>
                  {g.people} {g.people === 1 ? 'person' : 'people'} · worst: {SEV[g.sevMax]} · {[...new Set(g.list.map((i) => SCREENS[i.screen]?.title ?? i.screen))].join(', ')}
                </div>
                {g.list
                  .filter((i) => i.note)
                  .slice(0, 3)
                  .map((i) => (
                    <div key={i.id} className={d.small}>
                      {i.p}: {i.note}
                    </div>
                  ))}
              </div>
              <button
                type="button"
                className={r.iconBtn}
                aria-label={`Delete “${g.tag}” (${g.list.length} notes)`}
                onClick={() => {
                  if (window.confirm(`Delete all ${g.list.length} notes for “${g.tag}”?`)) persist({ ...log, issues: log.issues.filter((i) => !g.list.includes(i)) });
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className={d.small}>No issues logged yet.</p>
      )}

      {taskStats.length > 0 && (
        <>
          <h3 className={d.h3}>Tasks</h3>
          <div className={d.tableWrap}>
            <table className={d.table}>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Tried</th>
                  <th>Success</th>
                  <th>Avg time</th>
                  <th>Avg ease</th>
                </tr>
              </thead>
              <tbody>
                {taskStats.map((x) => (
                  <tr key={x.t.id}>
                    <td>
                      {x.t.id} · {x.t.title}
                    </td>
                    <td>{x.n}</td>
                    <td className={x.rate !== null && x.rate < 80 ? r.bad : r.ok}>{x.rate}%</td>
                    <td>{x.time !== null ? mmss(x.time) : '—'}</td>
                    <td className={x.seq !== null && x.seq < 5 ? r.warn : undefined}>{x.seq?.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className={d.actions} style={{ marginTop: 16 }}>
        <button type="button" className={d.btn} onClick={exportCsv} disabled={!log.results.length && !log.issues.length}>
          Download CSV
        </button>
        <button type="button" className={d.btnGhost} onClick={() => saveText(JSON.stringify(log, null, 2), 'pawly-session-log.json', 'application/json')} disabled={!log.results.length && !log.issues.length}>
          Download JSON
        </button>
        <label className={d.btnGhost}>
          Merge a note-taker’s JSON
          <input
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importJson(f).catch(() => window.alert('That file is not a Pawly session log.'));
              e.target.value = '';
            }}
          />
        </label>
        <span className={d.small}>
          {log.results.length} results · {log.issues.length} issues in this browser
        </span>
        {(log.results.length > 0 || log.issues.length > 0) && (
          <button
            type="button"
            className={d.btnGhost}
            onClick={() => {
              if (window.confirm('Delete the whole log from this browser? Download it first if you need it.')) persist({ results: [], issues: [] });
            }}
          >
            Clear log
          </button>
        )}
      </div>
    </div>
  );
}
