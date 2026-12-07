'use client';

import { useMemo, useRef, useState } from 'react';
import { CopyButton, Segmented, TaskButton } from '@/kit/Controls';
import { saveBlob, saveText } from '@/kit/export';
import {
  EMAILS,
  EMAIL_APPS,
  emailPreview,
  emailTemplate,
  emailText,
  emailTextTemplate,
  emailVariables,
  preheaderOf,
  subjectOf,
  type Scheme,
} from '@/kit/messages/emails';
import { buildEmailsZip } from '@/kit/messages/handoff';
import d from '@/kit/doc.module.css';
import m from './messages.module.css';

type Width = '600' | '375';
type View = 'preview' | 'html' | 'text';

const WIDTHS = [
  { value: '600', label: 'Desktop · 600' },
  { value: '375', label: 'Phone · 375' },
] as const;
const SCHEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;
const VIEWS = [
  { value: 'preview', label: 'Preview' },
  { value: 'html', label: 'HTML' },
  { value: 'text', label: 'Plain text' },
] as const;

const fromName = (from: string) => from.replace(/\s*<.*$/, '');

export function EmailStudio() {
  const [id, setId] = useState(EMAILS[0].id);
  const [width, setWidth] = useState<Width>('600');
  const [scheme, setScheme] = useState<Exclude<Scheme, 'auto'>>('light');
  const [view, setView] = useState<View>('preview');
  const [height, setHeight] = useState(900);
  const frame = useRef<HTMLIFrameElement>(null);

  const def = EMAILS.find((e) => e.id === id) ?? EMAILS[0];
  const html = useMemo(() => emailPreview(def, scheme), [def, scheme]);
  const vars = useMemo(() => emailVariables(def), [def]);

  const measure = () => {
    const doc = frame.current?.contentDocument;
    // body, not documentElement: the root is never shorter than the frame, so it couldn't shrink.
    if (doc?.body) setHeight(Math.max(320, Math.ceil(doc.body.getBoundingClientRect().height)));
  };

  // A desktop reading pane is wider than the 600 px column, so the phone media query stays off.
  const w = width === '600' ? 680 : 375;
  return (
    <div className={m.studio}>
      <nav className={m.emailList} aria-label="Email templates">
        {EMAIL_APPS.map((app) => (
          <div key={app}>
            <h3>{app}</h3>
            <ul>
              {EMAILS.filter((e) => e.app === app).map((e) => (
                <li key={e.id}>
                  <button type="button" className={e.id === id ? m.emailBtnOn : m.emailBtn} aria-pressed={e.id === id} onClick={() => setId(e.id)}>
                    <span>{e.name}</span>
                    <span>{e.id}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className={m.emailMain}>
        <div className={m.inboxRow} aria-label="How it looks in an inbox list">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/pawly-icon.svg" alt="" />
          <div style={{ minWidth: 0 }}>
            <b>{fromName(def.from)}</b>
            <span>
              <strong style={{ color: '#10261f', fontWeight: 600 }}>{subjectOf(def)}</strong> — {preheaderOf(def)}
            </span>
          </div>
          <em>18:02</em>
        </div>

        <dl className={m.meta}>
          <dt>Trigger</dt>
          <dd>{def.trigger}</dd>
          <dt>Subject</dt>
          <dd>
            <code>{def.subject}</code>
          </dd>
          <dt>Preheader</dt>
          <dd>
            <code>{def.preheader}</code>
          </dd>
          <dt>From</dt>
          <dd>
            <code>{def.from}</code> · reply-to <code>{def.replyTo}</code>
          </dd>
          <dt>Variables</dt>
          <dd className={m.vars}>
            {vars.map((v) => (
              <code key={v}>{`{{${v}}}`}</code>
            ))}
          </dd>
        </dl>

        <div className={d.actions}>
          <Segmented label="View" value={view} options={VIEWS} onChange={setView} />
          {view === 'preview' && <Segmented label="Width" value={width} options={WIDTHS} onChange={setWidth} />}
          {view === 'preview' && <Segmented label="Colour scheme" value={scheme} options={SCHEMES} onChange={setScheme} />}
        </div>

        {view === 'preview' && (
          <div className={scheme === 'dark' ? m.stageDark : m.stage}>
            <div className={width === '375' ? m.phoneFrame : m.mailFrame} style={{ width: w + (width === '375' ? 20 : 0) }}>
              {width === '600' && (
                <div className={m.mailBar} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <span>{subjectOf(def)}</span>
                </div>
              )}
              <iframe
                key={`${def.id}-${scheme}-${width}`}
                ref={frame}
                title={`${def.name} email preview, ${width} pixels wide, ${scheme}`}
                className={m.iframe}
                sandbox="allow-same-origin allow-popups"
                srcDoc={html}
                width={w}
                height={height}
                style={{ width: w, height }}
                onLoad={measure}
              />
            </div>
          </div>
        )}
        {view === 'html' && <pre className={m.code}>{emailTemplate(def)}</pre>}
        {view === 'text' && <pre className={m.code}>{emailText(def)}</pre>}

        <div className={d.actions}>
          <TaskButton label="Download HTML template" run={async () => saveText(emailTemplate(def), `${def.id}.html`, 'text/html;charset=utf-8')} />
          <TaskButton variant="ghost" label="Download plain text" run={async () => saveText(emailTextTemplate(def), `${def.id}.txt`)} />
          <CopyButton label="Copy HTML" value={() => emailTemplate(def)} />
          <TaskButton
            variant="accent"
            label={`All ${EMAILS.length} emails (ZIP)`}
            run={async (progress) => saveBlob(await buildEmailsZip(progress), 'pawly-emails.zip')}
          />
        </div>
        <p className={d.small}>
          Downloads are the provider templates with <code>{'{{variables}}'}</code>. The preview fills them with sample data and forces the colour scheme;
          real clients pick light or dark from the reader’s settings. Gmail ignores the dark styles and may invert colours on its own.
        </p>
      </div>
    </div>
  );
}
