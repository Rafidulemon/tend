import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyButton } from '@/app/design-system/CopyButton';
import { FLOWS, isOpen } from '@/flows';
import { JIRA_BASE, TICKETS } from '@/flows/tickets';
import type { OpenQuestion } from '@/flows/types';
import { FlowsHeader, QuestionDetail } from '../parts';
import s from '../flows.module.css';

export const metadata: Metadata = {
  title: 'Open questions · User flows · Pawly',
  description: 'KAN-95 open questions from the user flows, grouped by the build ticket they belong to.',
};

const SITE = 'https://tend-chi-nine.vercel.app';

type Item = OpenQuestion & { flowId: string; flowTitle: string };

function jiraComment(ticket: string, all: Item[]) {
  const items = all.filter(isOpen);
  const lines = [
    `Open questions from KAN-95 (user flows) for ${ticket}:`,
    '',
    ...items.flatMap((q, i) => [
      `${i + 1}. ${q.question}`,
      `   Flow: ${q.flowTitle} — ${SITE}/flows/${q.flowId}#questions`,
      `   Why it matters: ${q.why}`,
      ...(q.proposal ? [`   Wireframes assume: ${q.proposal}`] : []),
      '',
    ]),
    `All flows: ${SITE}/flows`,
  ];
  return lines.join('\n');
}

export default function QuestionsPage() {
  const items: Item[] = FLOWS.flatMap((f) => f.questions.map((q) => ({ ...q, flowId: f.id, flowTitle: f.title })));
  const groups = new Map<string, Item[]>();
  for (const q of items) groups.set(q.ticket, [...(groups.get(q.ticket) ?? []), q]);
  const open = items.filter(isOpen);
  const tickets = [...groups.keys()].sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)));
  const owners = ['Azmir', 'Imtious', 'Rafidul'] as const;

  return (
    <div className={s.page}>
      <FlowsHeader />
      <main className={s.main}>
        <section className={s.hero}>
          <p className={s.eyebrow}>KAN-95 · Open questions</p>
          <h1 className={s.h1}>{open.length} open questions for the build tickets.</h1>
          <p className={s.lead}>
            Everything the flows could not settle on their own, grouped by the ticket it belongs to. Each group can be copied as a Jira comment. Answered questions stay here, marked Decided.
          </p>
          <dl className={s.stats}>
            <div>
              <dt>{tickets.length}</dt>
              <dd>tickets</dd>
            </div>
            {owners.map((o) => (
              <div key={o}>
                <dt>{open.filter((q) => (TICKETS[q.ticket]?.owner ?? q.owner) === o).length}</dt>
                <dd>for {o}</dd>
              </div>
            ))}
            <div>
              <dt>{items.length - open.length}</dt>
              <dd>decided</dd>
            </div>
          </dl>
        </section>

        {owners.map((owner) => {
          const mine = tickets.filter((t) => (TICKETS[t]?.owner ?? groups.get(t)![0].owner) === owner);
          if (!mine.length) return null;
          return (
            <section key={owner} className={s.section} id={owner.toLowerCase()}>
              <h2 className={s.h2}>{owner}</h2>
              <div className={s.qList}>
                {mine.map((t) => {
                  const list = [...groups.get(t)!.filter(isOpen), ...groups.get(t)!.filter((q) => !isOpen(q))];
                  return (
                    <div key={t} className={s.qGroup} id={t}>
                      <div className={s.qGroupHead}>
                        <span>
                          <a className={`${s.ticket} ${s.ticketLight}`} href={`${JIRA_BASE}${t}`} target="_blank" rel="noreferrer">
                            {t}
                          </a>{' '}
                          <strong>{TICKETS[t]?.title ?? ''}</strong>
                        </span>
                        {list.some(isOpen) ? (
                          <CopyButton text={jiraComment(t, list)} label="Copy as Jira comment" className={s.copy} />
                        ) : (
                          <span className={s.decidedTag}>All decided</span>
                        )}
                      </div>
                      {list.map((q, i) => (
                        <div key={i} className={s.qItem} data-decided={q.decision ? '' : undefined}>
                          {q.decision && <span className={s.decidedTag}>Decided</span>}
                          <p className={s.qText}>{q.question}</p>
                          <QuestionDetail q={q} />
                          <p className={s.qFlow}>
                            From <Link href={`/flows/${q.flowId}#questions`}>{q.flowTitle}</Link>
                          </p>
                        </div>
                      ))}
                    </div>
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
