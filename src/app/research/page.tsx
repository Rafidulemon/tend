import type { Metadata } from 'next';
import Link from 'next/link';
import { SCREENS, toSlug } from '@/proto/registry';
import { CopyButton } from '@/kit/Controls';
import { Callout, DocShell, Hero, Section } from '@/kit/DocShell';
import d from '@/kit/doc.module.css';
import { Audit } from '@/kit/research/Audit';
import snapshots from '@/kit/research/audit-snapshots.json';
import { AUDIENCES, CONSENT, INTRO, INVITES, ROUND0, ROUNDS, SCREENERS, SUS, type AudienceId } from '@/kit/research/data';
import r from '@/kit/research/research.module.css';
import { Scripts } from '@/kit/research/Scripts';
import { SessionLog } from '@/kit/research/SessionLog';
import { Survey } from '@/kit/research/Survey';

export const metadata: Metadata = {
  title: 'Pawly UX research and usability testing (KAN-205)',
  description: 'Research plan, screeners, test scripts, the English and Bangla wording survey, a session log and the findings for the Pawly apps.',
};

const SECTIONS = [
  ['overview', 'Overview'],
  ['findings', 'Round 0 findings'],
  ['plan', 'Plan'],
  ['recruit', 'Recruiting'],
  ['scripts', 'Test scripts'],
  ['sus', 'SUS questionnaire'],
  ['survey', 'Wording survey'],
  ['log', 'Session log'],
  ['checks', 'Pre-test checks'],
  ['report', 'Round 1 report'],
  ['open', 'Open questions'],
] as const;

type Snap = { label: string; results: { counts: Record<string, number> }[] };
const count = (i: number, k: string) => (snapshots as Snap[])[i]?.results.reduce((s, x) => s + (x.counts[k] ?? 0), 0) ?? 0;
const SCREEN_COUNT = (snapshots as Snap[])[0]?.results.length ?? 82;
const AA_BEFORE = count(0, 'target-aa');
const AA_AFTER = count(1, 'target-aa');

const AUD = Object.keys(AUDIENCES) as AudienceId[];

export default function ResearchPage() {
  return (
    <DocShell current="/research" sections={SECTIONS}>
      <Hero eyebrow="KAN-205 · UX research and usability testing" title="Test it with the people who will use it">
        <p>
          Everything needed to test the Pawly, Pawly Vet and Pawly Seller prototypes with 5 to 8 real people per audience: the plan, screeners and invitations, consent, task
          scripts with links into the prototype, a short wording survey in English and Bangla, a session log that ranks what people trip over, and the report.
        </p>
        <p>
          Round 0 is done: automated checks on every phone screen and an expert walkthrough, with the top issues fixed in the designs. <strong>Round 1, the sessions with real
          people, has not run yet</strong> — it needs 20 participants recruited.
        </p>
        <div className={r.stats}>
          <div>
            <strong>{SCREEN_COUNT}</strong>
            <span>phone screens checked at iPhone SE size</span>
          </div>
          <div>
            <strong>
              {AA_BEFORE} → {AA_AFTER}
            </strong>
            <span>tap targets under 24 px (WCAG 2.2 AA) after the fixes</span>
          </div>
          <div>
            <strong>9</strong>
            <span>artboards fixed: Today, Learn more, Health, Passport, sign-up, Sense, live consult, vet consult, add product</span>
          </div>
          <div>
            <strong>20</strong>
            <span>people to recruit: 8 pet parents, 6 vets, 6 pet shop owners</span>
          </div>
        </div>
        <div className={r.rounds}>
          {ROUNDS.map((x) => (
            <div key={x.title} className={x.state === 'done' ? r.roundDone : x.state === 'next' ? r.roundNext : r.round}>
              <span className={x.state === 'done' ? d.tagCool : x.state === 'next' ? d.tagWarm : d.tag}>{x.state === 'done' ? 'Done' : x.state === 'next' ? 'Next' : 'Then'}</span>
              <h3 style={{ color: '#10261f' }}>{x.title}</h3>
              <p>{x.body}</p>
            </div>
          ))}
        </div>
      </Hero>

      <Section
        id="findings"
        eyebrow="Round 0 · Pre-test review"
        title="What we found before testing, and what we fixed"
        lead={
          <p>
            Found by the automated checks below and an expert walkthrough of the core flows on an iPhone SE. P1 issues are fixed in the artboards; the rest are rules for the
            build or questions the sessions must answer.
          </p>
        }
      >
        <div className={r.findings}>
          {ROUND0.map((f) => (
            <article key={f.id} className={r.finding}>
              <span className={f.pri === 'P1' ? r.p1 : f.pri === 'P2' ? r.p2 : r.p3}>{f.pri}</span>
              <div>
                <h3>{f.title}</h3>
                <p>{f.evidence}</p>
                {f.fixed && <p className={r.fixed}>{f.fixed}</p>}
                {f.next && <p className={r.later}>{f.next}</p>}
                <div className={r.links}>
                  {f.screens.map((s) => (
                    <Link key={s} href={`/prototype/${toSlug(s)}?device=iphone-se`}>
                      {SCREENS[s]?.title ?? s}
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section
        id="plan"
        eyebrow="Plan"
        title="Who, how and when"
        lead={
          <p>
            Moderated sessions, one person at a time, on the participant’s own phone where possible (the prototype runs in the browser in present mode). Think-aloud, no
            help unless they are stuck for two minutes. A moderator and a note-taker; the build team is welcome to watch.
          </p>
        }
      >
        <div className={d.grid3}>
          <div className={d.card}>
            <h3>What we want to learn</h3>
            <ul>
              <li>Can people finish the core flows without help?</li>
              <li>Do prices, plans and the trial end read clearly before anyone pays?</li>
              <li>Do our names (Sense, Record alert, Pet Plus, Passport) mean the same to them?</li>
              <li>Which language do they want for the app, SMS and notifications?</li>
              <li>For vets and shops: does it fit how they already work?</li>
            </ul>
          </div>
          <div className={d.card}>
            <h3>What we measure</h3>
            <ul>
              <li>Task success: success, with help, failed</li>
              <li>Time on task (target: add a product under 2 min)</li>
              <li>Ease per task: SEQ, 1–7</li>
              <li>System Usability Scale at the end (target 68+)</li>
              <li>Issues with severity 1–4, ranked by people × severity</li>
            </ul>
          </div>
          <div className={d.card}>
            <h3>Proposed timing</h3>
            <ul>
              <li>Week 1: recruit, book slots, one pilot per audience</li>
              <li>Week 2: sessions, at most 3 a day</li>
              <li>Week 3: rank issues, fix P1s, retest changed flows</li>
              <li>Report before handoff to the build stories</li>
            </ul>
          </div>
        </div>
        <div className={d.tableWrap}>
          <table className={d.table}>
            <thead>
              <tr>
                <th>Audience</th>
                <th>How many</th>
                <th>Session</th>
                <th>Where</th>
                <th>Mix we need</th>
                <th>Thank you</th>
              </tr>
            </thead>
            <tbody>
              {AUD.map((a) => (
                <tr key={a}>
                  <td>
                    <strong>{AUDIENCES[a].title}</strong>
                    <div className={d.small}>{AUDIENCES[a].app}</div>
                  </td>
                  <td>{AUDIENCES[a].n}</td>
                  <td>{AUDIENCES[a].length}</td>
                  <td>{AUDIENCES[a].where}</td>
                  <td>
                    <ul style={{ margin: 0, paddingLeft: 16 }}>
                      {AUDIENCES[a].quotas.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                    <div className={d.small} style={{ marginTop: 4 }}>
                      Not: {AUDIENCES[a].exclude.join('; ')}
                    </div>
                  </td>
                  <td>{AUDIENCES[a].incentive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout tone="info" title="Before each session">
          <ul>
            <li>Charge the test phone, open the start screen in present mode, and turn on Do Not Disturb.</li>
            <li>Signed consent, the recording on only if they ticked the box, the note-taker logging below.</li>
            <li>The prototype has sample data (Nusrat, Mishti, Dr. Farhana). Tell people to play along with it.</li>
          </ul>
        </Callout>
      </Section>

      <Section id="recruit" eyebrow="Recruiting" title="Screeners, invitations and consent" lead={<p>Post the invitation, send the screener as a short form, and book people who fit the mix.</p>}>
        {AUD.map((a) => (
          <details key={a} className={r.auditRow} style={{ marginTop: 10 }} open={a === 'parent'}>
            <summary>
              <strong>
                {AUDIENCES[a].title} · screener ({SCREENERS[a].length} questions)
              </strong>
            </summary>
            <div className={d.tableWrap} style={{ marginBottom: 12 }}>
              <table className={d.table}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Question</th>
                    <th>Options</th>
                    <th>Rule</th>
                  </tr>
                </thead>
                <tbody>
                  {SCREENERS[a].map((q, i) => (
                    <tr key={q.q}>
                      <td>{i + 1}</td>
                      <td>{q.q}</td>
                      <td>{q.options}</td>
                      <td className={/end/.test(q.rule) ? r.warn : undefined}>{q.rule}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={d.grid2} style={{ marginBottom: 14 }}>
              <div>
                <div className={d.actions}>
                  <strong style={{ fontSize: 14 }}>Invitation · English</strong>
                  <CopyButton value={INVITES[a].en} />
                </div>
                <p className={r.copyBlock}>{INVITES[a].en}</p>
              </div>
              <div>
                <div className={d.actions}>
                  <strong style={{ fontSize: 14 }}>আমন্ত্রণ · বাংলা</strong>
                  <CopyButton value={INVITES[a].bn} />
                </div>
                <p className={r.copyBlockBn} lang="bn">
                  {INVITES[a].bn}
                </p>
              </div>
            </div>
          </details>
        ))}
        <h3 className={d.h3}>Consent form</h3>
        <div className={d.grid2}>
          <div>
            <div className={d.actions}>
              <strong style={{ fontSize: 14 }}>English</strong>
              <CopyButton value={CONSENT.en} />
            </div>
            <p className={r.copyBlock}>{CONSENT.en}</p>
          </div>
          <div>
            <div className={d.actions}>
              <strong style={{ fontSize: 14 }}>বাংলা</strong>
              <CopyButton value={CONSENT.bn} />
            </div>
            <p className={r.copyBlockBn} lang="bn">
              {CONSENT.bn}
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="scripts"
        eyebrow="Moderator guide"
        title="Test scripts for each core flow"
        lead={<p>Read the scenario out in the participant’s language, then stay quiet. Each task links to its screens; participants start from the first one in present mode.</p>}
      >
        <h3 className={d.h3}>Introduction (read out)</h3>
        <div className={d.grid2}>
          <div>
            <div className={d.actions}>
              <strong style={{ fontSize: 14 }}>English</strong>
              <CopyButton value={INTRO.en} />
            </div>
            <p className={r.copyBlock}>{INTRO.en}</p>
          </div>
          <div>
            <div className={d.actions}>
              <strong style={{ fontSize: 14 }}>বাংলা</strong>
              <CopyButton value={INTRO.bn} />
            </div>
            <p className={r.copyBlockBn} lang="bn">
              {INTRO.bn}
            </p>
          </div>
        </div>
        <Scripts />
      </Section>

      <Section
        id="sus"
        eyebrow="After the tasks"
        title="System Usability Scale"
        lead={
          <p>
            Ten statements, each 1 (strongly disagree) to 5 (strongly agree). Score: odd items minus 1, 5 minus even items, sum × 2.5. 68 is average; aim for 75+ before
            launch.
          </p>
        }
      >
        <div className={d.tableWrap}>
          <table className={d.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>English</th>
                <th>বাংলা</th>
              </tr>
            </thead>
            <tbody>
              {SUS.map((s, i) => (
                <tr key={s.en}>
                  <td>{i + 1}</td>
                  <td>{s.en}</td>
                  <td className={d.bn} lang="bn">
                    {s.bn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="survey"
        eyebrow="5 minutes · English and Bangla"
        title="Wording survey"
        lead={
          <p>
            Fill it in with the participant at the end of the session, in the language they choose. Answers stay in this browser until you download them. Each question
            settles one wording decision.
          </p>
        }
      >
        <Survey />
      </Section>

      <Section
        id="log"
        eyebrow="For the note-taker"
        title="Session log"
        lead={
          <p>
            Log each task result and every issue as it happens. Give an issue the same short name when another person hits it, so the ranking counts people, not notes.
            Note-takers on other laptops can download their JSON and merge it here.
          </p>
        }
      >
        <SessionLog />
      </Section>

      <Section
        id="checks"
        eyebrow="Round 0 · automated"
        title="Pre-test checks"
        lead={
          <p>
            Renders every Pawly, Pawly Vet and Pawly Seller screen at iPhone SE size (375 × 667) and measures tap targets, small text, text cut off at the edge and controls
            without a name. Run it again after any design change. Saved runs keep text details under 10 px only.
          </p>
        }
      >
        <Audit />
      </Section>

      <Section id="report" eyebrow="Template" title="Round 1 report" lead={<p>Write this up from the session log within three days of the last session, and link it from KAN-205.</p>}>
        <div className={d.grid2}>
          <div className={d.card}>
            <h3>1. Summary</h3>
            <p>Who took part (counts by audience, phone, language), SUS per app, and the three things to fix first.</p>
          </div>
          <div className={d.card}>
            <h3>2. Task results</h3>
            <p>The task table from the session log: success rate, time and ease per task, with anything under 80% success called out.</p>
          </div>
          <div className={d.card}>
            <h3>3. Prioritised changes</h3>
            <p>The ranked issue list. For each: what happened (with a quote), the screen, priority, the change, and who owns it. Score 6+ is fixed before handoff.</p>
          </div>
          <div className={d.card}>
            <h3>4. Wording decisions</h3>
            <p>Survey results per question, and what changes: names, the language of the app, SMS and notifications, price and date formats.</p>
          </div>
        </div>
      </Section>

      <Section id="open" eyebrow="Open" title="Open questions">
        <Callout tone="open" title="Needs a decision or a person">
          <ul>
            <li>Who recruits and moderates, and the thank-you amounts (৳1,000 and ৳2,000 are placeholders).</li>
            <li>Where recordings are kept (a team drive with access limited to the research team) and who deletes them after 90 days.</li>
            <li>Whether to include clinic front-desk staff with the vets (the clinic team and calendar screens are theirs).</li>
            <li>The Bangla in this kit is a first draft; KAN-165 reviews it before it goes to participants.</li>
            <li>Round 0 cannot replace real sessions: the acceptance “top usability issues fixed before handoff” is only fully met after Round 1 and the retest.</li>
          </ul>
        </Callout>
      </Section>
    </DocShell>
  );
}
