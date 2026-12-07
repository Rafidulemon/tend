'use client';

import { Fragment, useMemo, useState } from 'react';
import { Segmented, TaskButton } from '@/kit/Controls';
import { saveText } from '@/kit/export';
import {
  EVENTS,
  EVENT_APPS,
  QUIET_LABEL,
  catalogueRows,
  checkPush,
  checkSms,
  render,
  toCsv,
  type Channel,
  type MsgEvent,
  type PushCheck,
  type SmsCheck,
} from '@/kit/messages/catalogue';
import type { Lang, Verdict } from '@/kit/messages/sms';
import d from '@/kit/doc.module.css';
import m from './messages.module.css';

type AppFilter = 'all' | 'Pawly' | 'Pawly Vet' | 'Pawly Seller';
type ChannelFilter = 'all' | 'push' | 'sms';

const APP_OPTIONS = [
  { value: 'all', label: 'All apps' },
  ...EVENT_APPS.map((a) => ({ value: a, label: a })),
] as { value: AppFilter; label: string }[];

const CHANNEL_OPTIONS = [
  { value: 'all', label: 'Push and SMS' },
  { value: 'push', label: 'Push' },
  { value: 'sms', label: 'SMS' },
] as const;

const VERDICT_TEXT: Record<Verdict, string> = { pass: 'Fits', tight: 'Tight with long names', fail: 'Too long' };

function Badge({ v }: { v: Verdict }) {
  return <span className={v === 'pass' ? m.pass : v === 'tight' ? m.tight : m.fail}>{VERDICT_TEXT[v]}</span>;
}

function PushLine({ label, check }: { label: string; check: PushCheck | null }) {
  if (!check) return null;
  return (
    <p className={m.copyLine}>
      {label === 'Title' ? <b>{check.text}</b> : check.text}
      <span className={m.copyMeta}>
        {label} · {check.chars} / {check.budget} · longest {check.worst} <Badge v={check.verdict} />
      </span>
    </p>
  );
}

function SmsLine({ check }: { check: SmsCheck | null }) {
  if (!check) return <p className={m.none}>No SMS</p>;
  const { info, worst } = check;
  const per = info.segments <= 1 ? info.single : info.multi * info.segments;
  return (
    <p className={`${m.copyLine} ${m.sms}`}>
      {check.text}
      <span className={m.copyMeta}>
        {info.encoding} · {info.units} / {per} · {info.segments} {info.segments === 1 ? 'part' : 'parts'} · longest {worst.segments} <Badge v={check.verdict} />
      </span>
    </p>
  );
}

const linkify = (text: string) =>
  text.split(/(pawly\.app\/l\/\w+)/).map((part, i) => (part.startsWith('pawly.app/l/') ? <u key={i}>{part}</u> : <Fragment key={i}>{part}</Fragment>));

function Previews({ ev }: { ev: MsgEvent }) {
  const appName = ev.app;
  return (
    <div className={m.previews}>
      <div className={m.previewCol}>
        <span>iOS lock screen</span>
        {ev.en.title ? (
          <div className={m.ios}>
            {(['en', 'bn'] as Lang[]).map((lang) => (
              <div key={lang} className={`${m.iosCard} ${lang === 'bn' ? m.bnText : ''}`} lang={lang === 'bn' ? 'bn' : 'en'}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pawly-icon.svg" alt="" />
                <div style={{ minWidth: 0 }}>
                  <div className={m.iosTop}>
                    <b>{render(ev, lang, 'title')}</b>
                    <span>now</span>
                  </div>
                  <div className={m.iosBody}>{render(ev, lang, 'body')}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={m.previewNone}>No push for this event.</div>
        )}
      </div>
      <div className={m.previewCol}>
        <span>Android, collapsed</span>
        {ev.en.title ? (
          <div className={m.android}>
            {(['en', 'bn'] as Lang[]).map((lang) => (
              <div key={lang} className={`${m.andCard} ${lang === 'bn' ? m.bnText : ''}`} style={{ marginTop: lang === 'bn' ? 8 : 0 }} lang={lang === 'bn' ? 'bn' : 'en'}>
                <div className={m.andTop}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/pawly-icon.svg" alt="" />
                  {appName} · now
                </div>
                <div className={m.andTitle}>{render(ev, lang, 'title')}</div>
                <div className={m.andBody}>{render(ev, lang, 'body')}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className={m.previewNone}>No push for this event.</div>
        )}
      </div>
      <div className={m.previewCol}>
        <span>SMS</span>
        {ev.en.sms ? (
          <div className={m.smsPhone}>
            <div className={m.smsFrom}>Pawly</div>
            <div className={m.bubble}>{linkify(render(ev, 'en', 'sms'))}</div>
            <div className={`${m.bubble} ${m.bnText}`} lang="bn">
              {linkify(render(ev, 'bn', 'sms'))}
            </div>
          </div>
        ) : (
          <div className={m.previewNone}>No SMS for this event.</div>
        )}
      </div>
    </div>
  );
}

function EventCard({ ev, channel }: { ev: MsgEvent; channel: ChannelFilter }) {
  const [open, setOpen] = useState(false);
  const showPush = channel !== 'sms';
  const showSms = channel !== 'push';
  return (
    <article className={m.event} aria-labelledby={`ev-${ev.id}`}>
      <div className={m.eventHead}>
        <h3 id={`ev-${ev.id}`}>
          {ev.name}
          <code>{ev.id}</code>
        </h3>
        <div className={m.chips}>
          <span className={m.chip}>{ev.app}</span>
          <span className={ev.priority === 'urgent' ? m.chipUrgent : m.chip}>{ev.priority}</span>
          {ev.channels.map((c: Channel) => (
            <span key={c} className={m.chip}>
              {c}
            </span>
          ))}
        </div>
        <p>{ev.trigger}</p>
      </div>
      <div className={m.copyGrid} style={{ gridTemplateColumns: showPush && showSms ? undefined : '42px minmax(0, 1fr)' }}>
        <div className={m.copyHead} />
        {showPush && <div className={m.copyHead}>Push title and body</div>}
        {showSms && <div className={m.copyHead}>SMS</div>}
        {(['en', 'bn'] as Lang[]).map((lang) => (
          <Fragment key={lang}>
            <div className={m.lang}>{lang === 'en' ? 'EN' : 'বাংলা'}</div>
            {showPush && (
              <div className={lang === 'bn' ? m.bnText : undefined} lang={lang}>
                {ev[lang].title ? (
                  <>
                    <PushLine label="Title" check={checkPush(ev, lang, 'title')} />
                    <PushLine label="Body" check={checkPush(ev, lang, 'body')} />
                  </>
                ) : (
                  <p className={m.none}>No push</p>
                )}
              </div>
            )}
            {showSms && (
              <div className={lang === 'bn' ? m.bnText : undefined} lang={lang}>
                <SmsLine check={checkSms(ev, lang)} />
              </div>
            )}
          </Fragment>
        ))}
      </div>
      <div className={m.eventFoot}>
        <span>{QUIET_LABEL[ev.quiet]}</span>
        <span>
          Opens <code>{ev.link}</code>
        </span>
        {ev.email && (
          <span>
            Email <code>{ev.email}</code>
          </span>
        )}
        <button type="button" className={m.eventToggle} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide previews' : 'Show on a phone'}
        </button>
        {ev.note && <span className={m.note}>{ev.note}</span>}
      </div>
      {open && <Previews ev={ev} />}
    </article>
  );
}

export function Catalogue() {
  const [app, setApp] = useState<AppFilter>('all');
  const [channel, setChannel] = useState<ChannelFilter>('all');

  const list = useMemo(
    () =>
      EVENTS.filter((e) => (app === 'all' || e.app === app) && (channel === 'all' || (channel === 'push' ? Boolean(e.en.title) : Boolean(e.en.sms)))),
    [app, channel],
  );

  const tally = useMemo(() => {
    const t: Record<Verdict, number> = { pass: 0, tight: 0, fail: 0 };
    for (const ev of EVENTS)
      for (const lang of ['en', 'bn'] as Lang[]) {
        for (const c of [checkPush(ev, lang, 'title'), checkPush(ev, lang, 'body'), checkSms(ev, lang)]) if (c) t[c.verdict]++;
      }
    return t;
  }, []);

  return (
    <>
      <div className={d.toolbar}>
        <Segmented label="App" value={app} options={APP_OPTIONS} onChange={setApp} />
        <Segmented label="Channel" value={channel} options={CHANNEL_OPTIONS} onChange={setChannel} />
        <span className={m.summary}>
          {list.length} events · <span className={m.pass}>{tally.pass} fit</span>
          {tally.tight > 0 && <span className={m.tight}>{tally.tight} tight</span>}
          {tally.fail > 0 && <span className={m.fail}>{tally.fail} too long</span>}
        </span>
        <span style={{ marginLeft: 'auto' }} className={d.actions}>
          <TaskButton variant="ghost" label="CSV" run={async () => saveText(toCsv(catalogueRows()), 'pawly-messages.csv', 'text/csv;charset=utf-8')} />
          <TaskButton variant="ghost" label="JSON" run={async () => saveText(JSON.stringify(catalogueRows(), null, 2), 'pawly-messages.json', 'application/json')} />
        </span>
      </div>
      <div className={m.events}>
        {list.map((ev) => (
          <EventCard key={ev.id} ev={ev} channel={channel} />
        ))}
      </div>
    </>
  );
}
