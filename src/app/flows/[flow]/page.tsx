import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { FLOWS, ROLES, flowById } from '@/flows';
import { FlowDiagram } from '@/flows/FlowDiagram';
import { Prototype } from '@/flows/Prototype';
import { JIRA_BASE, TICKETS } from '@/flows/tickets';
import type { ScreenNode } from '@/flows/types';
import { FlowsHeader, Thumb } from '../parts';
import s from '../flows.module.css';

export function generateStaticParams() {
  return FLOWS.map((f) => ({ flow: f.id }));
}

type Props = { params: Promise<{ flow: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { flow } = await props.params;
  const f = flowById(flow);
  return { title: f ? `${f.title} · User flows · Pawly` : 'User flows · Pawly', description: f?.summary };
}

const flowTitles = Object.fromEntries(FLOWS.map((f) => [f.id, f.title]));

async function FlowView({ params }: { params: Promise<{ flow: string }> }) {
  const { flow: id } = await params;
  const flow = flowById(id);
  if (!flow) notFound();
  const role = ROLES.find((r) => r.id === flow.role);
  const screens = flow.nodes.filter((n): n is ScreenNode => n.kind === 'screen');
  const index = FLOWS.findIndex((f) => f.id === flow.id);
  const prev = FLOWS[index - 1];
  const next = FLOWS[index + 1];
  const thumbW = flow.device === 'desktop' ? 340 : 220;
  const thumbH = flow.device === 'desktop' ? 230 : 440;

  return (
    <main className={s.main}>
      <nav className={s.crumbs} aria-label="Breadcrumb">
        <Link href="/flows">User flows</Link>
        <span>›</span>
        <Link href={`/flows#${flow.role}`}>{role?.title}</Link>
        <span>›</span>
        <span>{flow.title}</span>
      </nav>

      <section className={s.hero}>
        <p className={s.eyebrow}>
          {role?.title} · {role?.app}
        </p>
        <h1 className={s.h1}>{flow.title}</h1>
        <p className={s.lead}>{flow.summary}</p>
        <dl className={s.meta}>
          <div>
            <dt>Who</dt>
            <dd>{flow.actor}</dd>
          </div>
          <div>
            <dt>Starts from</dt>
            <dd>{flow.entry.join(' · ')}</dd>
          </div>
          <div>
            <dt>Done when</dt>
            <dd>{flow.success}</dd>
          </div>
          <div>
            <dt>Build tickets</dt>
            <dd className={s.ticketChips}>
              {flow.tickets.map((t) => (
                <a key={t} className={s.ticket} href={`${JIRA_BASE}${t}`} target="_blank" rel="noreferrer" title={TICKETS[t]?.title}>
                  {t}
                </a>
              ))}
            </dd>
          </div>
        </dl>
        <nav className={s.jump} aria-label="On this page">
          <a href="#diagram">Flow diagram</a>
          <a href="#prototype-section">Prototype</a>
          <a href="#wireframes">Wireframes ({screens.length})</a>
          <a href="#questions">Open questions ({flow.questions.length})</a>
        </nav>
      </section>

      <section id="diagram" className={s.section}>
        <h2 className={s.h2}>Flow diagram</h2>
        <p className={s.sectionLead}>Click any screen, decision or step to open it in the prototype below. Hand-offs open the connected flow.</p>
        <div style={{ marginTop: 18 }}>
          <FlowDiagram flow={flow} flowTitles={flowTitles} />
        </div>
      </section>

      <section id="prototype-section" className={s.section}>
        <h2 className={s.h2}>Clickable prototype</h2>
        <p className={s.sectionLead}>
          Low fidelity on purpose: structure, content and states only. Tap the highlighted controls (press H to show them all), pick a branch at
          each decision, and use Back or R to restart.
        </p>
        <div style={{ marginTop: 18 }}>
          <Prototype flow={flow} flowTitles={flowTitles} />
        </div>
      </section>

      <section id="wireframes" className={s.section}>
        <h2 className={s.h2}>Wireframes</h2>
        <p className={s.sectionLead}>Every screen in the flow with its purpose and design notes for developers.</p>
        <div className={`${s.strip} ${flow.device === 'desktop' ? s.stripDesktop : ''}`}>
          {screens.map((sc, i) => (
            <figure key={sc.id} className={s.shot} style={{ margin: 0 }}>
              <Thumb screen={sc} device={flow.device} width={thumbW} height={thumbH} />
              <figcaption className={s.shot}>
                <span className={s.shotTitle}>
                  <span>{i + 1}</span>
                  {sc.title}
                </span>
                <span className={s.shotPurpose}>{sc.purpose}</span>
                {sc.notes && (
                  <ul className={s.shotNotes}>
                    {sc.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                )}
                <a className={s.shotPlay} href={`#s=${sc.id}`}>
                  Play from here →
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="questions" className={s.section}>
        <h2 className={s.h2}>Open questions</h2>
        <p className={s.sectionLead}>
          To log as comments on the matching build tickets. All flows’ questions are on the <Link href="/flows/questions">open questions page</Link>.
        </p>
        <div className={s.qList}>
          {flow.questions.map((q, i) => (
            <div key={i} className={s.q}>
              <div className={s.qWho}>
                <a className={`${s.ticket} ${s.ticketLight}`} href={`${JIRA_BASE}${q.ticket}`} target="_blank" rel="noreferrer" title={TICKETS[q.ticket]?.title}>
                  {q.ticket}
                </a>
                <span>{q.owner}</span>
              </div>
              <div>
                <p className={s.qText}>{q.question}</p>
                <p className={s.qWhy}>
                  <strong>Why it matters:</strong> {q.why}
                </p>
                {q.proposal && (
                  <p className={s.qProposal}>
                    <strong>Wireframes assume:</strong> {q.proposal}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <nav className={s.pager} aria-label="Other flows">
        {prev && (
          <Link href={`/flows/${prev.id}`}>
            <span>← Previous flow</span>
            <strong>{prev.title}</strong>
          </Link>
        )}
        {next && (
          <Link href={`/flows/${next.id}`} className={s.pagerNext}>
            <span>Next flow →</span>
            <strong>{next.title}</strong>
          </Link>
        )}
      </nav>
    </main>
  );
}

export default function FlowPage(props: Props) {
  return (
    <div className={s.page}>
      <FlowsHeader />
      <Suspense fallback={<main className={s.main} />}>
        <FlowView params={props.params} />
      </Suspense>
    </div>
  );
}
