'use client';

import { useEffect, useState } from 'react';
import { CopyButton, Segmented } from '@/kit/Controls';
import { saveText } from '@/kit/export';
import d from '@/kit/doc.module.css';
import { SURVEY } from './data';
import r from './research.module.css';

type Lang = 'en' | 'bn';
type Response = { code: string; lang: Lang; at: string; answers: Record<string, string> };
const KEY = 'pawly-research-survey-v1';

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

/** Copy for Google Forms / KoBo: one question per block, options on their own lines. */
function formText(lang: Lang) {
  return SURVEY.map((q, i) => {
    const t = q[lang];
    return `${i + 1}. ${t.q}${t.options ? '\n' + t.options.map((o) => `   ○ ${o}`).join('\n') : '\n   ______'}`;
  }).join('\n\n');
}

/** The wording survey (English and Bangla), filled in at the end of a session. Answers stay in this browser. */
export function Survey() {
  const [lang, setLang] = useState<Lang>('en');
  const [code, setCode] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Response[]>([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    try {
      // Saved answers live in this browser only; read them after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSaved(JSON.parse(localStorage.getItem(KEY) || '[]'));
    } catch {
      /* empty or unreadable storage */
    }
  }, []);

  const persist = (list: Response[]) => {
    setSaved(list);
    localStorage.setItem(KEY, JSON.stringify(list));
  };

  const answered = SURVEY.filter((q) => answers[q.id]?.trim()).length;

  const save = () => {
    if (!code.trim()) {
      setMsg(lang === 'bn' ? 'অংশগ্রহণকারীর কোড লিখুন (যেমন PP3)।' : 'Add the participant code (like PP3).');
      return;
    }
    persist([...saved, { code: code.trim().toUpperCase(), lang, at: new Date().toISOString(), answers }]);
    setAnswers({});
    setCode('');
    setMsg(lang === 'bn' ? 'সেভ হয়েছে।' : 'Saved.');
  };

  const csv = () => {
    const head = ['code', 'lang', 'at', ...SURVEY.map((q) => q.id)];
    const rows = saved.map((s) => [s.code, s.lang, s.at, ...SURVEY.map((q) => s.answers[q.id] ?? '')]);
    return [head, ...rows].map((row) => row.map((c) => csvCell(String(c))).join(',')).join('\n');
  };

  return (
    <div>
      <div className={d.toolbar}>
        <Segmented
          label="Survey language"
          value={lang}
          onChange={setLang}
          options={[
            { value: 'en', label: 'English' },
            { value: 'bn', label: 'বাংলা' },
          ]}
        />
        <CopyButton label="Copy for Google Forms" value={() => formText(lang)} />
        <span className={d.small}>
          {saved.length} saved {saved.length === 1 ? 'response' : 'responses'} in this browser
        </span>
      </div>

      <form
        className={`${r.survey} ${lang === 'bn' ? r.bnText : ''}`}
        lang={lang}
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div>
          <label className={r.lbl} htmlFor="sv-code">
            {lang === 'bn' ? 'অংশগ্রহণকারীর কোড' : 'Participant code'}
          </label>
          <input id="sv-code" className={r.input} style={{ maxWidth: 220 }} value={code} onChange={(e) => setCode(e.target.value)} placeholder="PP3" autoComplete="off" />
        </div>
        {SURVEY.map((q, i) => {
          const t = q[lang];
          return (
            <fieldset key={q.id} className={r.q}>
              <legend>
                {i + 1}. {t.q}
              </legend>
              {q.kind === 'one' && t.options ? (
                <div className={r.opts}>
                  {t.options.map((o, k) => (
                    <label key={o} className={r.opt}>
                      <input type="radio" name={q.id} value={q.en.options?.[k] ?? o} checked={answers[q.id] === (q.en.options?.[k] ?? o)} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                      {o}
                    </label>
                  ))}
                </div>
              ) : (
                <textarea className={r.textarea} aria-label={t.q} value={answers[q.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
              )}
            </fieldset>
          );
        })}
        <div className={d.actions}>
          <button type="submit" className={d.btn}>
            {lang === 'bn' ? `উত্তর সেভ করুন (${answered}/${SURVEY.length})` : `Save response (${answered}/${SURVEY.length})`}
          </button>
          <span className={d.small} role="status">
            {msg}
          </span>
        </div>
      </form>

      {saved.length > 0 && (
        <>
          <h3 className={d.h3}>Results so far</h3>
          <div className={d.tableWrap}>
            <table className={d.table}>
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Answers (count)</th>
                  <th>Decides</th>
                </tr>
              </thead>
              <tbody>
                {SURVEY.map((q) => {
                  const counts = new Map<string, number>();
                  saved.forEach((s) => {
                    const a = s.answers[q.id]?.trim();
                    if (a) counts.set(a, (counts.get(a) ?? 0) + 1);
                  });
                  const list = [...counts.entries()].sort((a, b) => b[1] - a[1]);
                  return (
                    <tr key={q.id}>
                      <td>{q.en.q}</td>
                      <td>{list.length ? list.map(([a, n]) => `${a} (${n})`).join(' · ') : '—'}</td>
                      <td className={d.muted}>{q.decides}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className={d.actions} style={{ marginTop: 12 }}>
            <button type="button" className={d.btn} onClick={() => saveText(csv(), 'pawly-wording-survey.csv', 'text/csv;charset=utf-8')}>
              Download CSV
            </button>
            <button
              type="button"
              className={d.btnGhost}
              onClick={() => {
                if (window.confirm(`Delete all ${saved.length} saved responses from this browser? Download the CSV first if you need them.`)) persist([]);
              }}
            >
              Clear responses
            </button>
          </div>
        </>
      )}
    </div>
  );
}
