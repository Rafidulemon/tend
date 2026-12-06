import type { Metadata } from 'next';
import Link from 'next/link';
import { FLOW_ERRORS, FLOWS, MISSING_FLOWS, ROLES, flowsByRole, isOpen } from '@/flows';
import type { ScreenNode } from '@/flows/types';
import { FlowsHeader, Thumb } from './parts';
import s from './flows.module.css';

export const metadata: Metadata = {
  title: 'User flows · Pawly',
  description: 'KAN-95: every core Pawly journey as a flow diagram, low-fidelity wireframes and a clickable prototype.',
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function FlowsIndex() {
  if (FLOW_ERRORS.length && process.env.NODE_ENV === 'production') {
    throw new Error(`Flow data has ${FLOW_ERRORS.length} problem(s):\n${FLOW_ERRORS.join('\n')}`);
  }
  const screens = FLOWS.reduce((n, f) => n + f.nodes.filter((x) => x.kind === 'screen').length, 0);
  const decisions = FLOWS.reduce((n, f) => n + f.nodes.filter((x) => x.kind === 'decision').length, 0);
  const questions = FLOWS.reduce((n, f) => n + f.questions.filter(isOpen).length, 0);
  const decided = FLOWS.reduce((n, f) => n + f.questions.filter((q) => !isOpen(q)).length, 0);

  return (
    <div className={s.page}>
      <FlowsHeader />
      <main className={s.main}>
        <section className={s.hero}>
          <p className={s.eyebrow}>KAN-95 · User flows, wireframes and prototypes</p>
          <h1 className={s.h1}>Every core journey, mapped before high fidelity.</h1>
          <p className={s.lead}>
            The pet parent, vet, seller and admin journeys as flow diagrams, low-fidelity wireframes and clickable prototypes, so the team can
            agree on how Pawly works before pixels. Open questions sit with the build ticket they belong to.
          </p>
          <dl className={s.stats}>
            <div>
              <dt>{FLOWS.length}</dt>
              <dd>flows</dd>
            </div>
            <div>
              <dt>{screens}</dt>
              <dd>wireframes</dd>
            </div>
            <div>
              <dt>{decisions}</dt>
              <dd>decision points</dd>
            </div>
            <div>
              <dt>{questions}</dt>
              <dd>open questions</dd>
            </div>
            {decided > 0 && (
              <div>
                <dt>{decided}</dt>
                <dd>decided</dd>
              </div>
            )}
          </dl>
          <div className={s.how}>
            <div>
              <strong>1 · Read the diagram</strong>
              <span>Screens, decisions, system steps and hand-offs between apps. Bold is the main path; dashed red is failure.</span>
            </div>
            <div>
              <strong>2 · Play the prototype</strong>
              <span>Tap through the lo-fi screens. Decisions ask you to pick a branch; press H to show every hotspot.</span>
            </div>
            <div>
              <strong>3 · Review the questions</strong>
              <span>
                Azmir and Imtious check technical fit; open questions are listed per ticket on <Link href="/flows/questions" style={{ color: '#f3b33d' }}>one page</Link>.
              </span>
            </div>
          </div>
        </section>

        {(FLOW_ERRORS.length > 0 || MISSING_FLOWS.length > 0) && (
          <section className={s.section}>
            <h2 className={s.h2}>Flow data needs attention</h2>
            <pre className={s.errors} data-flow-errors="">
              {[...MISSING_FLOWS.map((id) => `${id}: not written yet`), ...FLOW_ERRORS].join('\n')}
            </pre>
          </section>
        )}

        {ROLES.map((role) => {
          const flows = flowsByRole(role.id);
          if (!flows.length) return null;
          return (
            <section key={role.id} id={role.id} className={s.section}>
              <div className={s.roleHead}>
                <h2 className={s.h2}>{role.title}</h2>
                <span className={s.roleApp}>{role.app}</span>
              </div>
              <p className={s.sectionLead}>{role.blurb}</p>
              <div className={s.cards}>
                {flows.map((f) => {
                  const first = f.nodes.find((n) => n.id === f.start && n.kind === 'screen') ?? f.nodes.find((n) => n.kind === 'screen');
                  const count = (k: string) => f.nodes.filter((n) => n.kind === k).length;
                  return (
                    <Link key={f.id} href={`/flows/${f.id}`} className={s.card}>
                      <div className={s.thumb}>{first && <Thumb screen={first as ScreenNode} device={f.device} width={f.device === 'desktop' ? 420 : 200} height={210} />}</div>
                      <div className={s.cardBody}>
                        <span className={s.cardNo}>{String(FLOWS.indexOf(f) + 1).padStart(2, '0')}</span>
                        <span className={s.cardTitle}>{f.title}</span>
                        <span className={s.cardSummary}>{f.summary}</span>
                        <span className={s.cardMeta}>
                          <span>{count('screen')} screens</span>
                          <span>{count('decision')} decisions</span>
                          <span>{plural(f.questions.filter(isOpen).length, 'open question')}</span>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
