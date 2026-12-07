// SMS and push wording guidelines (KAN-208). The page and the handoff
// markdown both read from here, so they can't drift apart.

import { EVENTS, QUIET_LABEL, VAR_MAX, catalogueRows } from './catalogue';
import { EMAILS, SENDERS, emailVariables } from './emails';
import { PUSH_BUDGET, SMS_BUDGET } from './sms';

export type Rule = { title: string; body: string; en?: string; bn?: string };

export const VOICE: Rule[] = [
  {
    title: 'Lead with what happened, then the one thing to do',
    body: 'Title: the fact. Body: who it’s about, then one action. A message asks for one action at most.',
    en: 'Dinner in 15 min · Mishti · 40 g dry at 18:30. Tap to log it when it’s done.',
    bn: '১৫ মিনিট পর: রাতের খাবার · মিষ্টি · ১৮:৩০-এ ৪০ গ্রাম শুকনো খাবার।',
  },
  {
    title: 'Calm, never alarming',
    body: 'Same voice as the app: a calm friend who knows pets. No capitals for emphasis, no exclamation marks, no “urgent”, no guilt.',
    en: 'Missed: Evening walk · Lalu · 18:00, not logged by anyone. Log it if it happened.',
    bn: 'বাদ পড়েছে: সন্ধ্যার হাঁটা · লালু · ১৮:০০, কেউ লগ করেননি।',
  },
  {
    title: 'Name the pet, the person and the time',
    body: 'Pet names, vet names, order numbers and times make a message trustworthy at a glance. Times are 24-hour (18:30), dates “Sat 5 Dec”, money ৳1,200 in push and “Tk 1,200” in English SMS.',
  },
  {
    title: 'Bangla: natural, not word-for-word',
    body: 'Write Bangla the way people text: short, polite (আপনি), common English loanwords where Bangladeshis use them (অর্ডার, ভিজিট, পেমেন্ট). Numbers, dates and money in Bangla digits; codes, order numbers, links and brand names stay in Latin script.',
    bn: 'Pawly: PWL-20481 আজ ১১:৪০-১২:১০-এর মধ্যে পৌঁছাবে।',
  },
];

export const NEVER: Rule[] = [
  { title: 'Codes in push', body: 'One-time codes go by SMS or email only, never in a push preview, an inbox item or a notification title.' },
  { title: 'Medical details on the lock screen', body: 'No diagnosis, symptom, medicine or photo in a push or SMS. “New message about Mishti”, not “Mishti has gingivitis”.' },
  { title: 'Diagnosis claims', body: 'Pawly and Sense never diagnose in a message. Only a vet’s signed note says what is wrong, and it stays in the app.' },
  { title: 'Full numbers', body: 'No full card, bKash, bank or phone numbers. Show the last 3 or 4 digits (••482). No passwords, ever.' },
  { title: 'Links that ask for a password', body: 'An SMS link opens the app or pawly.app, never a sign-in form. Staff never ask for a code.' },
  { title: 'Marketing in transactional messages', body: 'Receipts, bookings, codes and security messages carry no offers. Offers go in the separate “Offers” channel, at most weekly.' },
  { title: 'Smart punctuation in English SMS', body: 'Curly quotes ’ “ ”, dashes – —, ellipsis … and ৳ switch a message to UCS-2 and cut it from 160 to 70 characters a part.' },
  { title: 'Emoji', body: 'None in SMS or push. The app’s only emoji, 😿 for missed entries, stays in the app.' },
];

export const STRUCTURE: Rule[] = [
  {
    title: 'SMS',
    body: 'Starts with the sender name and a colon: “Pawly:”, “Pawly Vet:” or “Pawly Seller:”, because some phones show a number instead of the sender ID. Then the fact, the action, and a short https link (pawly.app/l/…) last. Custom schemes (pawly://) aren’t clickable in SMS.',
  },
  {
    title: 'Push',
    body: 'Title up to 40 characters (Bangla 32), body up to 100 (Bangla 85), with the point in the first 50 so a collapsed Android notification still makes sense. The payload carries a deep link (pawly://…) and a collapse key so a newer update replaces an older one for the same order or booking.',
  },
  {
    title: 'Inbox',
    body: 'Every push that matters later also lands in the in-app inbox with the same title and a fuller body. The inbox keeps items for 30 days. Codes and pure reminders that are done don’t need an inbox item.',
  },
  {
    title: 'Sender IDs',
    body: 'SMS sender ID “Pawly” for every app, registered as a masked sender with the SMS provider and operators (placeholder until KAN providers story). Push comes from each app itself. Email senders are listed with the templates.',
  },
];

export const LIMITS = [
  ['English SMS', 'GSM-7', `160 characters in one part, 153 a part when longer. Budget: ${SMS_BUDGET.en.segments} part.`],
  ['Bangla SMS', 'UCS-2', `70 characters in one part, 67 a part when longer. Any Bangla letter forces UCS-2. Budget: ${SMS_BUDGET.bn.segments} parts (134).`],
  ['Extension characters', 'GSM-7', '^ { } [ ] ~ | € \\ count as 2 characters each.'],
  ['Push title', 'iOS and Android', `Budget ${PUSH_BUDGET.en.title} characters (Bangla ${PUSH_BUDGET.bn.title}). iOS truncates the title to one line on the lock screen; Android to one line, about 30–40 characters on a 360 dp phone.`],
  ['Push body', 'iOS and Android', `Budget ${PUSH_BUDGET.en.body} characters (Bangla ${PUSH_BUDGET.bn.body}). iOS shows up to 4 lines (about 110–180 characters) and Android 1 line collapsed (about ${PUSH_BUDGET.en.glance}) or up to 7 lines expanded.`],
  ['Variables', 'Server', `The server truncates names before sending: pet names to ${VAR_MAX.pet}, vet names to ${VAR_MAX.vet}, shop names to ${VAR_MAX.shop}, product names to ${VAR_MAX.product}.`],
] as const;

export const QUIET: Rule[] = [
  {
    title: 'Quiet hours',
    body: 'Each person sets them in Notification settings (default 23:00–07:00). Messages marked “held” wait until the quiet hours end; if the task was logged or the order moved on meanwhile, they are dropped, not sent late.',
  },
  {
    title: 'What still comes through',
    body: 'Codes, security alerts, “your vet is ready” and, for sellers, new orders during shop hours (they can’t be muted, so no order times out). Urgent health alerts the user turned on.',
  },
  {
    title: 'SMS hours',
    body: 'No SMS between 22:00 and 08:00 except codes, security alerts and seller new orders. Reminder SMS is a Pet Plus feature the user turns on.',
  },
  {
    title: 'Frequency caps',
    body: 'Routine reminders: as the user set them, grouped when 3 or more fall within 10 minutes. Sense insights: at most 1 a day. Offers: at most 1 a week, and never by SMS. Per person, at most 3 SMS a day outside codes and orders.',
  },
  {
    title: 'Deep links',
    body: 'Push opens the exact screen: pawly://, pawlyvet:// or pawlyseller://. SMS and email use https://pawly.app/l/<code>, a universal or app link that opens the app when installed and pawly.app otherwise. Links expire with the thing they point at (a reset link after 30 minutes).',
  },
];

/** The guidelines as markdown, for the handoff zip. */
export function guidelinesMarkdown() {
  const rules = (rs: Rule[]) =>
    rs.map((r) => `- **${r.title}.** ${r.body}${r.en ? `\n  - EN: ${r.en}` : ''}${r.bn ? `\n  - BN: ${r.bn}` : ''}`).join('\n');
  const events = EVENTS.map(
    (e) =>
      `| \`${e.id}\` | ${e.app} | ${e.channels.join(', ')} | ${e.priority} | ${QUIET_LABEL[e.quiet]} | \`${e.link}\` |`,
  ).join('\n');
  const emails = EMAILS.map((e) => `| \`${e.id}\` | ${e.app} | ${e.subject} | ${e.from} | ${emailVariables(e).length} |`).join('\n');
  return `# Pawly messages: email, SMS and push (KAN-208)

Generated from the /messages page of the Pawly prototype. The templates use Handlebars syntax:
\`{{variable}}\`, \`{{#each list}}…{{/each}}\` and \`{{#if flag}}…{{/if}}\`.
The Bangla copy is a first draft for length checks; KAN-165 reviews it.

## Voice
${rules(VOICE)}

## Never
${rules(NEVER)}

## Structure
${rules(STRUCTURE)}

## Character limits
| What | Encoding | Rule |
| --- | --- | --- |
${LIMITS.map((l) => `| ${l.join(' | ')} |`).join('\n')}

## Quiet hours, caps and links
${rules(QUIET)}

## Senders
${Object.entries(SENDERS)
  .map(([app, s]) => `- ${app}: \`${s.from}\`, reply-to \`${s.replyTo}\` (domains are placeholders)`)
  .join('\n')}
- SMS: sender ID \`Pawly\` (masked, to be registered)

## Push and SMS events (${EVENTS.length})
| ID | App | Channels | Priority | Quiet hours | Deep link |
| --- | --- | --- | --- | --- | --- |
${events}

Full copy, English and Bangla, with character counts: \`catalogue/messages.csv\` and \`catalogue/messages.json\` (${catalogueRows().length} rows).

## Emails (${EMAILS.length})
| ID | App | Subject | From | Variables |
| --- | --- | --- | --- | --- |
${emails}

HTML and plain-text templates are in \`emails/\`, with a sample data file for each. Email catalogue: \`catalogue/emails.json\`.
`;
}
