'use client';

import { useMemo, useState } from 'react';
import { Segmented } from '@/kit/Controls';
import { BANGLA, PUSH_BUDGET, SMS_BUDGET, describeChar, graphemes, gsmSafe, isGsmChar, smsInfo } from '@/kit/messages/sms';
import d from '@/kit/doc.module.css';
import m from './messages.module.css';

type Mode = 'sms' | 'title' | 'body';

const MODES = [
  { value: 'sms', label: 'SMS' },
  { value: 'title', label: 'Push title' },
  { value: 'body', label: 'Push body' },
] as const;

const START = 'Pawly: Mishti’s rabies booster is due on 7 Dec. Dr. Farhana is free Sat 5 Dec – book in the app: pawly.app/l/7Kq2';

const hasBangla = (s: string) => BANGLA.test(s);

export function CharChecker() {
  const [text, setText] = useState(START);
  const [mode, setMode] = useState<Mode>('sms');
  const info = useMemo(() => smsInfo(text), [text]);
  const lang = hasBangla(text) ? 'bn' : 'en';
  const chars = graphemes(text);

  const marked = useMemo(
    () =>
      Array.from(text).map((ch, i) =>
        isGsmChar(ch) || BANGLA.test(ch) ? (
          ch
        ) : (
          <mark key={i} title={describeChar(ch)}>
            {ch}
          </mark>
        ),
      ),
    [text],
  );

  const smsBudget = SMS_BUDGET[lang].segments;
  const pushBudget = mode === 'title' ? PUSH_BUDGET[lang].title : PUSH_BUDGET[lang].body;
  const glance = PUSH_BUDGET[lang].glance;
  const nonBangla = info.offenders.filter((c) => !BANGLA.test(c));

  return (
    <div className={m.checker}>
      <div>
        <div className={d.actions} style={{ marginBottom: 10 }}>
          <Segmented label="Check as" value={mode} options={MODES} onChange={setMode} />
        </div>
        <label htmlFor="msg-check" className={d.small} style={{ display: 'block', marginBottom: 6 }}>
          Paste or type a message ({lang === 'bn' ? 'Bangla detected: Bangla budgets' : 'English budgets'})
        </label>
        <textarea id="msg-check" className={`${m.textarea} ${m.bnText}`} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        <div className={d.actions} style={{ marginTop: 10 }}>
          <button type="button" className={d.btn} onClick={() => setText(gsmSafe(text))} disabled={nonBangla.length === 0}>
            Make punctuation GSM-7 safe
          </button>
          <button type="button" className={d.btnGhost} onClick={() => setText('Pawly: আপনার ফোন নিশ্চিত করার কোড 482915। ১০ মিনিট কাজ করবে। কাউকে বলবেন না, Pawly-র কর্মীকেও না।')}>
            Try a Bangla SMS
          </button>
          <button type="button" className={d.btnGhost} onClick={() => setText(START)}>
            Reset
          </button>
        </div>
      </div>

      <div aria-live="polite">
        {mode === 'sms' ? (
          <>
            <div className={m.nums}>
              <div>
                <strong>{info.units}</strong>
                <span>{info.encoding === 'GSM-7' ? 'GSM-7 characters' : 'UCS-2 characters'}</span>
              </div>
              <div>
                <strong>{info.encoding}</strong>
                <span>{info.encoding === 'GSM-7' ? '160 / 153 a part' : '70 / 67 a part'}</span>
              </div>
              <div>
                <strong>{info.segments}</strong>
                <span>{info.segments === 1 ? 'part' : 'parts'} (budget {smsBudget})</span>
              </div>
              <div>
                <strong>{info.remaining}</strong>
                <span>left in this part</span>
              </div>
            </div>
            <div className={m.parts} aria-hidden="true">
              {Array.from({ length: Math.max(1, info.segments) }, (_, i) => {
                const per = info.segments <= 1 ? info.single : info.multi;
                const used = Math.min(per, Math.max(0, info.units - i * per));
                return (
                  <span key={i} className={m.part}>
                    <i style={{ width: `${(used / per) * 100}%`, background: i >= smsBudget ? '#C2441F' : undefined }} />
                  </span>
                );
              })}
            </div>
            <p className={d.small} style={{ marginTop: 10 }}>
              {info.segments <= smsBudget ? (
                <span className={m.pass}>Fits the {lang === 'bn' ? 'Bangla' : 'English'} budget</span>
              ) : (
                <span className={m.fail}>Over budget: {info.segments} parts</span>
              )}{' '}
              {lang === 'en' && info.encoding === 'UCS-2' && 'English SMS should stay GSM-7: the marked characters switch it to UCS-2.'}
            </p>
          </>
        ) : (
          <>
            <div className={m.nums} style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              <div>
                <strong>{chars}</strong>
                <span>characters</span>
              </div>
              <div>
                <strong>{pushBudget}</strong>
                <span>{lang === 'bn' ? 'Bangla' : 'English'} budget</span>
              </div>
              <div>
                <strong>{mode === 'title' ? '1 line' : glance}</strong>
                <span>{mode === 'title' ? 'shown, then …' : 'shown collapsed on Android'}</span>
              </div>
            </div>
            <div className={m.parts} aria-hidden="true">
              <span className={m.part}>
                <i style={{ width: `${Math.min(100, (chars / pushBudget) * 100)}%`, background: chars > pushBudget ? '#C2441F' : undefined }} />
              </span>
            </div>
            <p className={d.small} style={{ marginTop: 10 }}>
              {chars <= pushBudget ? <span className={m.pass}>Fits</span> : <span className={m.fail}>{chars - pushBudget} over</span>}{' '}
              Visible length depends on the phone, font size and OS. Put the point in the first {glance} characters.
            </p>
          </>
        )}
        <div className={`${m.highlight} ${m.bnText}`}>{marked}</div>
        {info.offenders.length > 0 && mode === 'sms' && (
          <ul className={m.offenders} aria-label="Characters that force UCS-2">
            {lang === 'bn' && <li>Bangla letters (expected: Bangla SMS is always UCS-2)</li>}
            {nonBangla.slice(0, 12).map((c) => (
              <li key={c}>{describeChar(c)}</li>
            ))}
            {nonBangla.length > 12 && <li>+{nonBangla.length - 12} more</li>}
          </ul>
        )}
      </div>
    </div>
  );
}
