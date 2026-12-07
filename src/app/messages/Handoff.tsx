'use client';

import { TaskButton } from '@/kit/Controls';
import { saveBlob, saveText } from '@/kit/export';
import { catalogueRows, toCsv } from '@/kit/messages/catalogue';
import { emailCatalogue } from '@/kit/messages/emails';
import { guidelinesMarkdown } from '@/kit/messages/guidelines';
import { HANDOFF_FILES, buildHandoffZip } from '@/kit/messages/handoff';
import d from '@/kit/doc.module.css';
import m from './messages.module.css';

export function Handoff() {
  return (
    <div className={m.handoff}>
      <div>
        <ul className={m.files}>
          {HANDOFF_FILES.map(([f, w]) => (
            <li key={f}>
              <code>{f}</code>
              <span>{w}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={d.card}>
        <h3>Download</h3>
        <p>One zip for the notification providers story: every template, the catalogues, the guidelines and the email logos.</p>
        <div className={d.actions}>
          <TaskButton variant="accent" label="Handoff bundle (ZIP)" run={async (progress) => saveBlob(await buildHandoffZip(progress), 'pawly-messages-kan-208.zip')} />
        </div>
        <div className={d.actions}>
          <TaskButton variant="ghost" label="guidelines.md" run={async () => saveText(guidelinesMarkdown(), 'pawly-message-guidelines.md', 'text/markdown;charset=utf-8')} />
          <TaskButton variant="ghost" label="messages.csv" run={async () => saveText(toCsv(catalogueRows()), 'pawly-messages.csv', 'text/csv;charset=utf-8')} />
          <TaskButton variant="ghost" label="emails.json" run={async () => saveText(JSON.stringify(emailCatalogue(), null, 2), 'pawly-emails.json', 'application/json')} />
        </div>
      </div>
    </div>
  );
}
