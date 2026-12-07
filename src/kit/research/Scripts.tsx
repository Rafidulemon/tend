'use client';

import { useState } from 'react';
import { SCREENS, toSlug } from '@/proto/registry';
import { CopyButton, Segmented } from '@/kit/Controls';
import d from '@/kit/doc.module.css';
import { AUDIENCES, PROTOTYPE, SEQ, TASKS, WARM_UP, WRAP_UP, type AudienceId } from './data';
import r from './research.module.css';

const scriptText = (a: AudienceId) =>
  [
    `Pawly usability test · ${AUDIENCES[a].title} (${AUDIENCES[a].app}) · ${AUDIENCES[a].length}`,
    '',
    'Warm-up',
    ...WARM_UP[a].map((q) => `- ${q}`),
    '',
    ...TASKS[a].flatMap((t) => [
      `${t.id}. ${t.title}`,
      `Read out: ${t.scenario}`,
      `বাংলায়: ${t.scenarioBn}`,
      `Start: ${PROTOTYPE}/prototype/${toSlug(t.path[0])}?present=1`,
      `Success: ${t.success}`,
      `Watch: ${t.watch.join('; ')}`,
      `Then ask: ${SEQ.en}`,
      '',
    ]),
    'Wrap-up',
    ...WRAP_UP[a].map((q) => `- ${q}`),
    '- System Usability Scale (10 questions), then the wording survey.',
  ].join('\n');

/** Task scripts per audience, with deep links into the prototype. */
export function Scripts() {
  const [a, setA] = useState<AudienceId>('parent');
  const startUrl = `${PROTOTYPE}/prototype/${toSlug(TASKS[a][0].path[0])}?present=1`;
  return (
    <div>
      <div className={d.toolbar}>
        <Segmented
          label="Audience"
          value={a}
          onChange={setA}
          options={(Object.keys(AUDIENCES) as AudienceId[]).map((id) => ({ value: id, label: `${AUDIENCES[id].title} · ${TASKS[id].length} tasks` }))}
        />
        <CopyButton label="Copy the script" value={() => scriptText(a)} />
        <CopyButton label="Copy the participant link" value={startUrl} />
      </div>

      <h3 className={d.h3}>Warm-up (5 min)</h3>
      <ul className={d.small} style={{ margin: 0, paddingLeft: 18, fontSize: 14.5, color: '#33433c' }}>
        {WARM_UP[a].map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>

      <h3 className={d.h3}>Tasks ({a === 'parent' ? '30' : '30–35'} min)</h3>
      <div className={r.script}>
        {TASKS[a].map((t) => (
          <article key={t.id} className={r.task}>
            <span className={r.taskNo}>{t.id}</span>
            <div>
              <h4>{t.title}</h4>
              <p className={r.scenario}>“{t.scenario}”</p>
              <p className={r.scenarioBn} lang="bn">
                “{t.scenarioBn}”
              </p>
              <div className={r.taskMeta}>
                <div>
                  <b>Success</b>
                  {t.success}
                </div>
                <div>
                  <b>Watch for</b>
                  {t.watch.join(' · ')}
                </div>
              </div>
              <div className={r.links}>
                {t.path.map((s) => (
                  <a key={s} href={`/prototype/${toSlug(s)}?device=iphone-se`} target="_blank" rel="noreferrer">
                    {SCREENS[s]?.title ?? s} ↗
                  </a>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className={d.small}>
        After each task: “{SEQ.en}” · <span lang="bn">“{SEQ.bn}”</span>
      </p>

      <h3 className={d.h3}>Wrap-up (5 min)</h3>
      <ul className={d.small} style={{ margin: 0, paddingLeft: 18, fontSize: 14.5, color: '#33433c' }}>
        {WRAP_UP[a].map((q) => (
          <li key={q}>{q}</li>
        ))}
        <li>The System Usability Scale (below), then the wording survey.</li>
      </ul>
    </div>
  );
}
