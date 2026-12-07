'use client';

// The KAN-208 handoff bundle for the notification providers story.

import { svgToPng, zipFiles, type ZipEntry } from '@/kit/export';
import type { Sample } from './template';
import { catalogueRows, toCsv } from './catalogue';
import { EMAILS, GLOBAL_PRODUCTION, emailCatalogue, emailPreview, emailTemplate, emailTextTemplate, sampleOf } from './emails';
import { guidelinesMarkdown } from './guidelines';

type Progress = (text: string) => void;

function emailEntries(progress?: Progress, logos: Sample = {}): ZipEntry[] {
  const out: ZipEntry[] = [];
  EMAILS.forEach((e, i) => {
    progress?.(`${i + 1} / ${EMAILS.length}`);
    out.push({ name: `emails/${e.id}.html`, data: emailTemplate(e) });
    out.push({ name: `emails/${e.id}.txt`, data: emailTextTemplate(e) });
    out.push({ name: `emails/${e.id}.sample.json`, data: JSON.stringify(sampleOf(e), null, 2) });
    out.push({ name: `emails/preview/${e.id}.html`, data: emailPreview(e, 'auto', logos) });
  });
  return out;
}

export async function buildEmailsZip(progress?: Progress) {
  return zipFiles([...emailEntries(progress), { name: 'catalogue/emails.json', data: JSON.stringify(emailCatalogue(), null, 2) }]);
}

async function logoPng(src: string) {
  const markup = await (await fetch(src)).text();
  return svgToPng(markup, 260, 56);
}

const dataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

export const HANDOFF_FILES: [string, string][] = [
  ['README.md', 'What is in the bundle and what the providers story needs to set.'],
  ['guidelines.md', 'Voice, never-do list, structure, limits, quiet hours, caps, links, senders.'],
  ['emails/<id>.html', 'Provider template: email-safe HTML with {{variables}}.'],
  ['emails/<id>.txt', 'Plain-text part with the same {{variables}}.'],
  ['emails/<id>.sample.json', 'Sample data that renders the preview.'],
  ['emails/preview/<id>.html', 'The email filled with sample data and the logos embedded, to open in a browser.'],
  ['catalogue/emails.json', 'One entry per email: trigger, subject, preheader, sender, reply-to, variables.'],
  ['catalogue/messages.json · .csv', 'Push and SMS copy per event in English and Bangla, with counts and checks.'],
  ['assets/pawly-logo*.png', 'Email logos, 260 × 56 (shown at 130 × 28), light and dark.'],
];

function readme() {
  return `# Pawly message templates — handoff (KAN-208)

For the notification providers story. Built from the /messages page of the Pawly prototype.

## In this bundle
${HANDOFF_FILES.map(([f, w]) => `- \`${f}\` — ${w}`).join('\n')}

## What the providers story needs to set
- **Template IDs.** Use the ids here (\`parent.order-receipt\`, \`vet.payout-sent\`…) as the provider template names so logs match.
- **Variables.** Every template lists its variables in \`catalogue/emails.json\`. Money arrives formatted (\`4,920\`, the template adds ৳), dates as \`Sat 5 Dec\`, times 24-hour. Names are truncated server-side to the limits in guidelines.md.
- **Global values.**
${Object.entries(GLOBAL_PRODUCTION)
  .map(([k, v]) => `  - \`{{${k}}}\`: ${v}`)
  .join('\n')}
- **Senders.** \`hello@mail.pawly.app\`, \`vets@mail.pawly.app\`, \`sellers@mail.pawly.app\` with SPF, DKIM and DMARC on \`mail.pawly.app\` (placeholder domains). SMS sender ID \`Pawly\`, masked, registered with the provider and operators.
- **Bangla.** Push and SMS have English and Bangla copy; pick by the user's language once the apps add Bangla (they are English only today). Bangla is a first draft: KAN-165 reviews it.
- **Quiet hours and caps.** Each event says whether it bypasses quiet hours, is held, or is sent at once. Caps are in guidelines.md.
- **Testing.** Send \`emails/preview/*.html\` through the provider's test send to Gmail (web and app), Apple Mail (light and dark) and Outlook (Windows and web) before launch.
`;
}

export async function buildHandoffZip(progress?: Progress) {
  progress?.('logos');
  const light = await logoPng('/brand/pawly-logo.svg');
  const dark = await logoPng('/brand/pawly-logo-dark.svg');
  // Previews embed the logos, so they open straight from the zip.
  const logos = { logo_url: await dataUrl(light), logo_dark_url: await dataUrl(dark) };
  progress?.('emails');
  const entries: ZipEntry[] = [
    { name: 'README.md', data: readme() },
    { name: 'guidelines.md', data: guidelinesMarkdown() },
    ...emailEntries(undefined, logos),
    { name: 'catalogue/emails.json', data: JSON.stringify(emailCatalogue(), null, 2) },
    { name: 'catalogue/messages.json', data: JSON.stringify(catalogueRows(), null, 2) },
    { name: 'catalogue/messages.csv', data: toCsv(catalogueRows()) },
  ];
  entries.push({ name: 'assets/pawly-logo.png', data: light });
  entries.push({ name: 'assets/pawly-logo-dark.png', data: dark });
  progress?.('zip');
  return zipFiles(entries.map((e) => ({ name: `pawly-messages-kan-208/${e.name}`, data: e.data })));
}
