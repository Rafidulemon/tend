// Transactional email templates (KAN-208).
// Authored once as blocks and rendered to email-client-safe HTML: tables, inline
// styles, a 600 px column, bulletproof (VML) buttons, a hidden preheader, light
// and dark schemes, and a plain-text part generated from the same blocks.
// Variables use Handlebars syntax ({{first_name}}, {{#each items}}…{{/each}}).

import { fill, variablesOf, type Sample } from './template';

export type App = 'Pawly' | 'Pawly Vet' | 'Pawly Seller';
export type EmailCategory = 'Account and security' | 'Receipts and refunds' | 'Bookings' | 'Membership' | 'Verification' | 'Payouts';

type Tone = 'info' | 'warn' | 'danger' | 'ok';

export type Block =
  | { t: 'h1'; text: string }
  | { t: 'p'; html: string }
  | { t: 'code'; value: string }
  | { t: 'button'; label: string; href: string; tone?: 'primary' | 'danger' }
  | { t: 'link'; label: string; href: string }
  | { t: 'rows'; title?: string; rows: [string, string][]; total?: [string, string] }
  | { t: 'items'; each: string; title?: string }
  | { t: 'note'; tone: Tone; title?: string; html: string }
  | { t: 'list'; title?: string; items: string[]; ordered?: boolean }
  | { t: 'small'; html: string }
  | { t: 'fallback'; href: string }
  | { t: 'hr' };

export type EmailDef = {
  id: string;
  name: string;
  app: App;
  category: EmailCategory;
  trigger: string;
  subject: string;
  preheader: string;
  from: string;
  replyTo: string;
  /** Security emails add the "we never ask for your password" line and can't be turned off. */
  security?: boolean;
  blocks: Block[];
  sample: Sample;
};

/* ---------- palette (Moss & Marigold) ---------- */
const C = {
  sage: '#E8ECE4',
  white: '#FFFFFF',
  ink: '#10261F',
  lichen: '#4F5E57',
  hair: '#E3E8DF',
  box: '#F4F6F1',
  marigold: '#F3B33D',
  marigold20: '#FBE7BC',
  persimmon20: '#F8E1D8',
  danger: '#B23D1B',
  moss: '#2F5A47',
  moss20: '#DBE8DF',
};

const F_D = "'Bricolage Grotesque','Segoe UI',Helvetica,Arial,sans-serif";
const F_B = "'Instrument Sans','Segoe UI',Helvetica,Arial,sans-serif";
const F_M = "'DM Mono',Consolas,'Courier New',monospace";

export const SENDERS: Record<App, { from: string; replyTo: string; footer: string }> = {
  Pawly: {
    from: 'Pawly <hello@mail.pawly.app>',
    replyTo: 'support@pawly.app',
    footer: 'You’re getting this because {{email}} has a Pawly account. It’s about your account, a booking or an order, so it comes even if you’ve turned offers off.',
  },
  'Pawly Vet': {
    from: 'Pawly Vet <vets@mail.pawly.app>',
    replyTo: 'vets@pawly.app',
    footer: 'You’re getting this because {{email}} is registered on Pawly Vet. It’s about your account and payouts, so it can’t be turned off.',
  },
  'Pawly Seller': {
    from: 'Pawly Seller <sellers@mail.pawly.app>',
    replyTo: 'sellers@pawly.app',
    footer: 'You’re getting this because {{email}} manages a shop on Pawly Seller. It’s about your shop and payouts, so it can’t be turned off.',
  },
};

/** Values every template reads. Production values are placeholders until the providers story sets them. */
export const GLOBAL_SAMPLE: Sample = {
  logo_url: '/brand/pawly-logo.svg',
  logo_dark_url: '/brand/pawly-logo-dark.svg',
  help_url: 'https://pawly.app/help',
  privacy_url: 'https://pawly.app/privacy',
  settings_url: 'https://pawly.app/l/settings/email',
};

export const GLOBAL_PRODUCTION: Record<string, string> = {
  logo_url: 'https://pawly.app/email/pawly-logo.png (placeholder CDN path, 260 × 56 PNG in the handoff zip)',
  logo_dark_url: 'https://pawly.app/email/pawly-logo-dark.png (placeholder)',
  help_url: 'https://pawly.app/help',
  privacy_url: 'https://pawly.app/privacy',
  settings_url: 'https://pawly.app/l/settings/email (deep link into the app’s notification settings)',
};

/* ---------- block renderers ---------- */

const pStyle = `margin:0 0 16px;font-family:${F_B};font-size:16px;line-height:25px;color:${C.ink}`;

function button(label: string, href: string, tone: 'primary' | 'danger' = 'primary') {
  const bg = tone === 'danger' ? C.danger : C.ink;
  const tdCls = tone === 'danger' ? 'btn-d-td' : 'btn-td';
  const aCls = tone === 'danger' ? 'btn-d' : 'btn-a';
  return (
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn-t" style="margin:8px 0 22px"><tr>` +
    `<td align="center" class="${tdCls}" bgcolor="${bg}" style="border-radius:26px;background:${bg}">` +
    `<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${href}" style="height:52px;v-text-anchor:middle;width:300px" arcsize="50%" stroke="f" fillcolor="${bg}"><w:anchorlock/><center style="color:#FFFFFF;font-family:Arial,sans-serif;font-size:16px;font-weight:bold">${label}</center></v:roundrect><![endif]-->` +
    `<!--[if !mso]><!--><a href="${href}" class="${aCls}" style="display:inline-block;padding:15px 30px;border-radius:26px;background:${bg};color:#FFFFFF;font-family:${F_B};font-size:16px;line-height:22px;font-weight:600;text-decoration:none">${label}</a><!--<![endif]-->` +
    `</td></tr></table>`
  );
}

function rowTd(label: string, value: string, last: boolean, total = false) {
  const border = last ? '' : `border-bottom:1px solid ${C.hair};`;
  const size = total ? 'font-size:16px;line-height:23px;font-weight:700' : 'font-size:14px;line-height:21px';
  const top = total ? `border-top:1.5px solid ${C.ink};` : '';
  return (
    `<tr><td class="${total ? 'tx' : 'mu'} hr" style="padding:11px 0;${border}${top}font-family:${F_B};${size};color:${total ? C.ink : C.lichen};vertical-align:top;width:42%">${label}</td>` +
    `<td class="tx hr" align="right" style="padding:11px 0 11px 12px;${border}${top}font-family:${F_B};${size};color:${C.ink};text-align:right;vertical-align:top">${value}</td></tr>`
  );
}

const eyebrow = (title: string) =>
  `<p class="mu" style="margin:6px 0 8px;font-family:${F_M};font-size:11px;line-height:16px;letter-spacing:1.5px;text-transform:uppercase;color:${C.lichen}">${title}</p>`;

const NOTE_BG: Record<Tone, string> = { info: C.box, warn: C.marigold20, danger: C.persimmon20, ok: C.moss20 };

function renderBlock(b: Block): string {
  switch (b.t) {
    case 'h1':
      return `<h1 class="tx h1" style="margin:0 0 14px;font-family:${F_D};font-size:30px;line-height:36px;font-weight:700;letter-spacing:-0.6px;color:${C.ink}">${b.text}</h1>`;
    case 'p':
      return `<p class="tx" style="${pStyle}">${b.html}</p>`;
    case 'code':
      return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px"><tr><td class="box code tx" style="padding:16px 26px;border-radius:16px;background:${C.box};font-family:${F_M};font-size:36px;line-height:42px;letter-spacing:9px;font-weight:500;color:${C.ink}">${b.value}</td></tr></table>`;
    case 'button':
      return button(b.label, b.href, b.tone);
    case 'link':
      return `<p class="tx" style="margin:-8px 0 22px;font-family:${F_B};font-size:15px;line-height:22px;color:${C.ink}"><a href="${b.href}" style="color:${C.ink};font-weight:600;text-decoration:underline">${b.label}</a></p>`;
    case 'rows': {
      const rows = b.rows.map(([l, v], i) => rowTd(l, v, i === b.rows.length - 1)).join('');
      const total = b.total ? rowTd(b.total[0], b.total[1], true, true) : '';
      return (
        (b.title ? eyebrow(b.title) : '') +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="box" style="margin:0 0 22px;background:${C.box};border-radius:16px"><tr><td style="padding:4px 18px">` +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}${total}</table></td></tr></table>`
      );
    }
    case 'items':
      return (
        (b.title ? eyebrow(b.title) : '') +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px">` +
        `{{#each ${b.each}}}<tr><td class="hr" style="padding:12px 0;border-bottom:1px solid ${C.hair};vertical-align:top">` +
        `<p class="tx" style="margin:0;font-family:${F_B};font-size:15px;line-height:21px;font-weight:600;color:${C.ink}">{{name}}</p>` +
        `<p class="mu" style="margin:2px 0 0;font-family:${F_B};font-size:13px;line-height:19px;color:${C.lichen}">{{meta}}</p></td>` +
        `<td class="tx hr" align="right" style="padding:12px 0 12px 12px;border-bottom:1px solid ${C.hair};vertical-align:top;font-family:${F_B};font-size:15px;line-height:21px;font-weight:600;color:${C.ink};white-space:nowrap">{{price}}</td></tr>{{/each}}` +
        `</table>`
      );
    case 'note':
      return (
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px"><tr>` +
        `<td class="n-${b.tone} tx" style="padding:14px 18px;border-radius:14px;background:${NOTE_BG[b.tone]};font-family:${F_B};font-size:15px;line-height:23px;color:${C.ink}">` +
        (b.title ? `<strong style="font-weight:700">${b.title}</strong><br>` : '') +
        `${b.html}</td></tr></table>`
      );
    case 'list': {
      const rows = b.items
        .map((it, i) => {
          const mark = b.ordered
            ? `<span class="chip-n" style="display:inline-block;width:24px;height:24px;border-radius:12px;background:${C.marigold20};color:${C.ink};font-family:${F_M};font-size:12px;line-height:24px;text-align:center">${i + 1}</span>`
            : `<span style="display:inline-block;width:8px;height:8px;margin-top:8px;border-radius:4px;background:${C.marigold}"></span>`;
          return `<tr><td style="width:24px;vertical-align:top;padding:0 0 10px">${mark}</td><td class="tx" style="padding:1px 0 10px 10px;font-family:${F_B};font-size:15px;line-height:23px;color:${C.ink}">${it}</td></tr>`;
        })
        .join('');
      return (b.title ? eyebrow(b.title) : '') + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px">${rows}</table>`;
    }
    case 'small':
      return `<p class="mu" style="margin:0 0 12px;font-family:${F_B};font-size:13.5px;line-height:20px;color:${C.lichen}">${b.html}</p>`;
    case 'fallback':
      return `<p class="mu" style="margin:0 0 12px;font-family:${F_B};font-size:13px;line-height:19px;color:${C.lichen}">Button not working? Paste this link into your browser:<br><a href="${b.href}" style="color:${C.moss};word-break:break-all">${b.href}</a></p>`;
    case 'hr':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="hr" style="border-top:1px solid ${C.hair};font-size:0;line-height:0;padding:0 0 20px">&nbsp;</td></tr></table>`;
  }
}

/* ---------- document ---------- */

const HEAD_CSS = `
:root{color-scheme:light dark;supported-color-schemes:light dark}
body{margin:0!important;padding:0!important;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
table,td{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt}
img{border:0;outline:none;text-decoration:none;-ms-interpolation-mode:bicubic}
a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}
u+#body a{color:inherit;text-decoration:none}
@media (max-width:620px){
.px{padding-left:22px!important;padding-right:22px!important}
.card{padding-top:28px!important;padding-bottom:26px!important;border-radius:20px!important}
.h1{font-size:26px!important;line-height:31px!important}
.code{font-size:30px!important;letter-spacing:6px!important}
.btn-t{width:100%!important}
.btn-a,.btn-d{display:block!important;text-align:center!important}
}
@media (prefers-color-scheme:dark){
.bg{background:#0B1A15!important}
.card{background:#10261F!important}
.tx,.tx a{color:#F1F4EE!important}
.mu,.mu a{color:#A9BDB3!important}
.hr{border-color:#24473A!important}
.box,.n-info{background:#1D3B30!important}
.n-warn{background:#3B2F12!important}
.n-danger{background:#40201A!important}
.n-ok{background:#173A2C!important}
.btn-td,.btn-a{background:#F3B33D!important;color:#10261F!important}
.btn-d-td,.btn-d{background:#E8825F!important;color:#10261F!important}
.chip,.chip-n{background:#F3B33D!important;color:#10261F!important}
.lg-light{display:none!important}
.lg-dark{display:block!important}
}
[data-ogsc] .tx{color:#F1F4EE!important}
[data-ogsc] .mu{color:#A9BDB3!important}
[data-ogsb] .bg{background:#0B1A15!important}
[data-ogsb] .card{background:#10261F!important}
[data-ogsb] .box{background:#1D3B30!important}
`.trim();

const PREHEADER_PAD = '&#847;&zwnj;&nbsp;'.repeat(60);

function header(app: App) {
  const label = app === 'Pawly Vet' ? 'Vet' : app === 'Pawly Seller' ? 'Seller' : '';
  const chip = label
    ? `<td style="padding-left:10px;vertical-align:middle"><span class="chip" style="display:inline-block;padding:4px 10px;border-radius:12px;background:${C.ink};color:${C.marigold};font-family:${F_M};font-size:11px;line-height:14px;letter-spacing:1.4px;text-transform:uppercase">${label}</span></td>`
    : '';
  return (
    `<tr><td class="px" style="padding:4px 40px 20px">` +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="vertical-align:middle">` +
    `<a href="https://pawly.app" style="text-decoration:none">` +
    `<img class="lg-light" src="{{logo_url}}" width="130" height="28" alt="Pawly" style="display:block;width:130px;height:28px;border:0">` +
    `<!--[if !mso]><!--><img class="lg-dark" src="{{logo_dark_url}}" width="130" height="28" alt="Pawly" style="display:none;width:130px;height:28px;border:0"><!--<![endif]-->` +
    `</a></td>${chip}</tr></table></td></tr>`
  );
}

function footer(def: EmailDef) {
  const s = `margin:0 0 10px;font-family:${F_B};font-size:13px;line-height:20px;color:${C.lichen}`;
  const sec = def.security ? `<p class="mu" style="${s}">Pawly never asks for your password or a code by email, phone or chat.</p>` : '';
  return (
    `<tr><td class="px" style="padding:24px 40px 8px">${sec}` +
    `<p class="mu" style="${s}">${SENDERS[def.app].footer}</p>` +
    `<p class="mu" style="${s}">Questions? Reply to this email or visit <a href="{{help_url}}" style="color:${C.lichen};text-decoration:underline">pawly.app/help</a>.</p>` +
    `<p class="mu" style="margin:0;font-family:${F_B};font-size:13px;line-height:20px;color:${C.lichen}">Pawly · Dhaka, Bangladesh · <a href="{{privacy_url}}" style="color:${C.lichen};text-decoration:underline">Privacy</a> · <a href="{{settings_url}}" style="color:${C.lichen};text-decoration:underline">Email settings</a></p>` +
    `</td></tr>`
  );
}

/** The provider template: HTML with {{variables}}. */
export function emailTemplate(def: EmailDef): string {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${def.subject}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>*{font-family:Arial,sans-serif!important}</style><![endif]-->
<!--[if !mso]><!--><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600..750&amp;family=Instrument+Sans:wght@400;600;700&amp;family=DM+Mono:wght@500&amp;display=swap" rel="stylesheet"><!--<![endif]-->
<style>
${HEAD_CSS}
</style>
</head>
<body id="body" class="bg" style="margin:0;padding:0;background:${C.sage}">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${C.sage};opacity:0">${def.preheader}${PREHEADER_PAD}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg" style="background:${C.sage}">
<tr><td align="center" style="padding:28px 12px 32px">
<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
${header(def.app)}
<tr><td class="card px" style="background:${C.white};border-radius:24px;padding:36px 40px 26px">
${def.blocks.map(renderBlock).join('\n')}
</td></tr>
${footer(def)}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`;
}

/* ---------- plain text ---------- */

const strip = (html: string) =>
  html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+\n/g, '\n')
    .trim();

function textBlock(b: Block): string {
  switch (b.t) {
    case 'h1':
      return strip(b.text);
    case 'p':
    case 'small':
      return strip(b.html);
    case 'code':
      return `    ${b.value}`;
    case 'button':
      return `${b.label}: ${b.href}`;
    case 'link':
      return `${b.label}: ${b.href}`;
    case 'rows':
      return [b.title ? b.title.toUpperCase() : '', ...b.rows.map(([l, v]) => `${strip(l)}: ${strip(v)}`), b.total ? `${strip(b.total[0])}: ${strip(b.total[1])}` : '']
        .filter(Boolean)
        .join('\n');
    case 'items':
      return `${b.title ? b.title.toUpperCase() + '\n' : ''}{{#each ${b.each}}}- {{name}}, {{meta}}: {{price}}\n{{/each}}`.trimEnd();
    case 'note':
      return `${b.title ? strip(b.title) + ': ' : ''}${strip(b.html)}`;
    case 'list':
      return [b.title ? b.title.toUpperCase() : '', ...b.items.map((it, i) => `${b.ordered ? `${i + 1}.` : '-'} ${strip(it)}`)].filter(Boolean).join('\n');
    case 'fallback':
    case 'hr':
      return '';
  }
}

/** The plain-text alternative, with {{variables}}. */
export function emailTextTemplate(def: EmailDef): string {
  const body = def.blocks.map(textBlock).filter(Boolean).join('\n\n');
  const foot = [
    def.security ? 'Pawly never asks for your password or a code by email, phone or chat.' : '',
    SENDERS[def.app].footer,
    'Questions? Reply to this email or visit {{help_url}}',
    'Pawly · Dhaka, Bangladesh · Privacy: {{privacy_url}} · Email settings: {{settings_url}}',
  ]
    .filter(Boolean)
    .join('\n');
  return `${def.app.toUpperCase()}\n\n${body}\n\n--\n${foot}\n`.replace(/\n{3,}/g, '\n\n');
}

/* ---------- sample rendering ---------- */

export const sampleOf = (def: EmailDef): Sample => ({ ...GLOBAL_SAMPLE, ...def.sample });

export type Scheme = 'auto' | 'light' | 'dark';

/** The email filled with sample data, for previews. `scheme` forces light or dark. */
export function emailPreview(def: EmailDef, scheme: Scheme = 'auto', overrides: Sample = {}): string {
  let html = fill(emailTemplate(def), { ...sampleOf(def), ...overrides }, true);
  if (scheme === 'dark') html = html.replace('@media (prefers-color-scheme:dark)', '@media all');
  if (scheme === 'light') html = html.replace('@media (prefers-color-scheme:dark)', '@media not all');
  return html;
}

export const emailText = (def: EmailDef) => fill(emailTextTemplate(def), sampleOf(def)).replace(/\n{3,}/g, '\n\n');
export const subjectOf = (def: EmailDef) => fill(def.subject, sampleOf(def));
export const preheaderOf = (def: EmailDef) => fill(def.preheader, sampleOf(def));

/** Variables a template needs (globals first). */
export function emailVariables(def: EmailDef): string[] {
  const all = variablesOf(`${def.subject} ${def.preheader} ${emailTemplate(def)}`);
  const globals = Object.keys(GLOBAL_SAMPLE);
  return [...globals.filter((g) => all.includes(g)), ...all.filter((v) => !globals.includes(v))];
}

/* ---------- the set ---------- */

const PARENT: Sample = { first_name: 'Nusrat', email: 'nusrat.jahan@example.com' };
const VET: Sample = { first_name: 'Farhana', vet_short: 'Dr. Farhana', vet: 'Dr. Farhana Rahman', email: 'farhana.rahman@example.com' };
const SELLER: Sample = { first_name: 'Kamrul', shop: 'Paws & Claws Pet Shop', email: 'kamrul@pawsandclaws.example' };

const P = SENDERS.Pawly;
const V = SENDERS['Pawly Vet'];
const S = SENDERS['Pawly Seller'];

export const EMAILS: EmailDef[] = [
  /* ---- Pawly: account and security ---- */
  {
    id: 'parent.verify-email',
    name: 'Verify email (sign-up code)',
    app: 'Pawly',
    category: 'Account and security',
    trigger: 'Sign-up step 1: the pet parent enters an email address. Resend is allowed after 60 s.',
    subject: 'Your Pawly sign-up code',
    preheader: 'Your code is {{code}}. It works for 10 minutes.',
    from: P.from,
    replyTo: P.replyTo,
    security: true,
    blocks: [
      { t: 'h1', text: 'Confirm your email' },
      { t: 'p', html: 'Enter this code in Pawly to finish signing up. It works for 10 minutes.' },
      { t: 'code', value: '{{code}}' },
      { t: 'p', html: 'Then you’ll add a password and your first pet. Your 15-day Pet Plus trial starts when you finish.' },
      { t: 'small', html: 'Didn’t try to sign up? You can ignore this email. Nobody can use {{email}} on Pawly without this code.' },
    ],
    sample: { ...PARENT, code: '482915' },
  },
  {
    id: 'parent.password-reset',
    name: 'Password reset',
    app: 'Pawly',
    category: 'Account and security',
    trigger: '“Forgot password” on Log in. The link works once, for 30 minutes.',
    subject: 'Reset your Pawly password',
    preheader: 'This link works for 30 minutes. If you didn’t ask for it, ignore this email.',
    from: P.from,
    replyTo: P.replyTo,
    security: true,
    blocks: [
      { t: 'h1', text: 'Reset your password' },
      { t: 'p', html: 'Hi {{first_name}}, someone asked to reset the password for {{email}}. If it was you, choose a new one.' },
      { t: 'button', label: 'Choose a new password', href: '{{reset_url}}' },
      { t: 'note', tone: 'info', title: 'Didn’t ask for this?', html: 'Ignore this email. Your password stays the same, and the link stops working in 30 minutes.' },
      { t: 'fallback', href: '{{reset_url}}' },
    ],
    sample: { ...PARENT, reset_url: 'https://pawly.app/l/reset/7Kq2xP9w' },
  },
  {
    id: 'parent.new-sign-in',
    name: 'New sign-in alert',
    app: 'Pawly',
    category: 'Account and security',
    trigger: 'A sign-in from a device or browser not seen on this account before.',
    subject: 'New sign-in to your Pawly account',
    preheader: '{{device}} near {{city}}, {{signed_in_at}}. Not you? Secure your account.',
    from: P.from,
    replyTo: P.replyTo,
    security: true,
    blocks: [
      { t: 'h1', text: 'New sign-in' },
      { t: 'p', html: 'Hi {{first_name}}, your Pawly account was just used on a device we haven’t seen before.' },
      {
        t: 'rows',
        rows: [
          ['Device', '{{device}}'],
          ['Near', '{{city}} (approximate)'],
          ['When', '{{signed_in_at}}'],
        ],
      },
      { t: 'p', html: 'If this was you, you don’t need to do anything.' },
      { t: 'button', label: 'This wasn’t me', href: '{{secure_url}}', tone: 'danger' },
      { t: 'small', html: 'Securing your account signs you out everywhere and asks you for a new password.' },
    ],
    sample: { ...PARENT, device: 'Chrome on Windows', city: 'Dhaka', signed_in_at: 'Sat 28 Nov, 21:14', secure_url: 'https://pawly.app/l/secure/Hc4n' },
  },
  {
    id: 'parent.password-changed',
    name: 'Password changed',
    app: 'Pawly',
    category: 'Account and security',
    trigger: 'The password was changed in Settings or with a reset link.',
    subject: 'Your Pawly password was changed',
    preheader: 'Changed {{changed_at}} on {{device}}. Wasn’t you? Secure your account now.',
    from: P.from,
    replyTo: P.replyTo,
    security: true,
    blocks: [
      { t: 'h1', text: 'Password changed' },
      { t: 'p', html: 'Hi {{first_name}}, the password for {{email}} was changed.' },
      {
        t: 'rows',
        rows: [
          ['When', '{{changed_at}}'],
          ['Device', '{{device}}'],
          ['Near', '{{city}} (approximate)'],
        ],
      },
      { t: 'note', tone: 'danger', title: 'Wasn’t you?', html: 'Secure your account now. It signs out every device, including the one that changed the password.' },
      { t: 'button', label: 'Secure my account', href: '{{secure_url}}', tone: 'danger' },
    ],
    sample: { ...PARENT, changed_at: 'Sat 28 Nov, 21:20', device: 'Pawly on iPhone', city: 'Dhaka', secure_url: 'https://pawly.app/l/secure/Hc4n' },
  },

  /* ---- Pawly: receipts ---- */
  {
    id: 'parent.order-receipt',
    name: 'Shop order receipt',
    app: 'Pawly',
    category: 'Receipts and refunds',
    trigger: 'Payment confirmed for a shop order (bKash, Nagad or card), or a cash-on-delivery order placed.',
    subject: 'Receipt for order {{order_id}}',
    preheader: '৳{{total}} paid with {{payment_method}}. Arriving {{delivery_day}}.',
    from: P.from,
    replyTo: P.replyTo,
    blocks: [
      { t: 'h1', text: 'Thanks, {{first_name}}. Your order is in.' },
      { t: 'p', html: '{{seller}} has your order {{order_id}}. We’ll let you know when Pawly Express is on the way.' },
      { t: 'items', each: 'items', title: 'Your order' },
      {
        t: 'rows',
        rows: [
          ['Delivery', '{{delivery_fee}}'],
          ['Paid with', '{{payment_method}}'],
          ['Placed', '{{placed_at}}'],
          ['Arriving', '{{delivery_day}}'],
          ['Deliver to', '{{address}}'],
        ],
        total: ['Total paid', '৳{{total}}'],
      },
      { t: 'note', tone: 'ok', html: 'Pet Plus saved you <strong>৳{{saved}}</strong> on this order.' },
      { t: 'button', label: 'Track your order', href: '{{order_url}}' },
      { t: 'small', html: 'Sold by {{seller}}. Pawly collects the payment for the seller. You can return most items within 7 days of delivery: pawly.app/help/returns.' },
    ],
    sample: {
      ...PARENT,
      order_id: 'PWL-20481',
      seller: 'Paws & Claws Pet Shop',
      items: [
        { name: 'Salmon & Pea Adult Dry · 2 kg', meta: '1 × member price (was ৳2,450)', price: '৳2,205' },
        { name: 'Enzymatic Dental Gel · 70 g', meta: '1 × member price (was ৳850)', price: '৳765' },
        { name: 'Cactus Scratching Post · 72 cm', meta: '1 × regular price', price: '৳1,950' },
      ],
      delivery_fee: 'Free with Pet Plus',
      payment_method: 'bKash ••482',
      placed_at: 'Fri 27 Nov, 17:51',
      delivery_day: 'Sun 29 Nov',
      address: 'Nusrat Jahan, House 27, Road 9A, Dhanmondi, Dhaka 1209',
      total: '4,920',
      saved: '330',
      order_url: 'https://pawly.app/l/o/PWL-20481',
    },
  },
  {
    id: 'parent.refund-issued',
    name: 'Refund issued',
    app: 'Pawly',
    category: 'Receipts and refunds',
    trigger: 'A refund is sent to the payment method: an item out of stock, an order not accepted, a cancelled booking or an approved return.',
    subject: 'Refund of ৳{{amount}} for {{order_id}}',
    preheader: '{{refund_reason}} It goes back to {{payment_method}}.',
    from: P.from,
    replyTo: P.replyTo,
    blocks: [
      { t: 'h1', text: 'Your refund is on its way' },
      { t: 'p', html: 'Hi {{first_name}}. {{refund_reason}} We’ve refunded it, so you don’t need to do anything.' },
      {
        t: 'rows',
        rows: [
          ['Refund', '{{refund_id}}'],
          ['For', '{{item}}'],
          ['Order', '{{order_id}}'],
          ['Back to', '{{payment_method}}'],
          ['Usually arrives', '{{arrives}}'],
        ],
        total: ['Refunded', '৳{{amount}}'],
      },
      { t: 'p', html: 'The rest of your order is still on its way for {{delivery_day}}.' },
      { t: 'button', label: 'See your order', href: '{{order_url}}' },
    ],
    sample: {
      ...PARENT,
      order_id: 'PWL-20481',
      amount: '1,950',
      refund_reason: 'The Cactus Scratching Post went out of stock before Paws & Claws could pack it.',
      refund_id: 'RF-00942',
      item: 'Cactus Scratching Post · 72 cm',
      payment_method: 'bKash ••482',
      arrives: 'Within minutes, at most 3 working days (placeholder)',
      delivery_day: 'Sun 29 Nov',
      order_url: 'https://pawly.app/l/o/PWL-20481',
    },
  },

  /* ---- Pawly: bookings ---- */
  {
    id: 'parent.booking-clinic',
    name: 'Clinic visit booked',
    app: 'Pawly',
    category: 'Bookings',
    trigger: 'A clinic visit is paid in the app (৳1,200) and the vet confirms, or the 2-hour reply window passes.',
    subject: 'Booked: {{pet}} with {{vet}}, {{date}}',
    preheader: '{{time}} at {{clinic}}. ৳{{fee}} paid. Free to change until {{free_change_until}}.',
    from: P.from,
    replyTo: P.replyTo,
    blocks: [
      { t: 'h1', text: '{{pet}}’s visit is booked' },
      { t: 'p', html: '{{vet}} will see {{pet}} for a {{reason}}.' },
      {
        t: 'rows',
        rows: [
          ['Date', '{{date}}'],
          ['Time', '{{time}}'],
          ['Where', '{{clinic}}, {{clinic_address}}'],
          ['Booking ID', '{{booking_id}}'],
          ['Paid', '৳{{fee}} with {{payment_method}}'],
        ],
      },
      { t: 'note', tone: 'warn', html: '{{clinic_note}}' },
      {
        t: 'list',
        title: 'Before you go',
        items: ['Leave the carrier out the night before, so {{pet}} settles.', 'Arrive 10 minutes early for the weigh-in.', '{{pet}}’s passport is already shared with {{vet_short}}.'],
      },
      { t: 'button', label: 'Get directions', href: '{{directions_url}}' },
      { t: 'link', label: 'Move or cancel the booking', href: '{{booking_url}}' },
      { t: 'small', html: 'Free to move or cancel until {{free_change_until}}. We’ll remind you {{reminders}}. Add it to your calendar: {{calendar_url}}' },
    ],
    sample: {
      ...PARENT,
      pet: 'Mishti',
      vet: 'Dr. Farhana Rahman',
      vet_short: 'Dr. Farhana',
      reason: 'rabies booster and check-up',
      date: 'Sat 5 Dec',
      time: '10:30',
      clinic: 'Pawly Partner Clinic',
      clinic_address: 'Road 27, Dhanmondi',
      booking_id: 'PWL-4F82',
      fee: '1,200',
      payment_method: 'bKash ••482',
      clinic_note: 'The rabies vaccine is paid at the clinic. The ৳1,200 covers the visit.',
      free_change_until: 'Fri 4 Dec, 22:30',
      reminders: 'Fri at 19:00 and Sat at 09:00',
      directions_url: 'https://pawly.app/l/b/PWL-4F82/map',
      booking_url: 'https://pawly.app/l/b/PWL-4F82',
      calendar_url: 'https://pawly.app/l/b/PWL-4F82.ics',
    },
  },
  {
    id: 'parent.booking-chat',
    name: 'Chat consult booked',
    app: 'Pawly',
    category: 'Bookings',
    trigger: 'A chat consult is booked: paid (৳800) or covered by Pet Plus (2 a month).',
    subject: 'Booked: chat consult with {{vet}}, {{date}} at {{time}}',
    preheader: '{{pet}} · 20 minutes · {{paid_with}}. The room opens 5 minutes early.',
    from: P.from,
    replyTo: P.replyTo,
    blocks: [
      { t: 'h1', text: 'Chat consult booked' },
      { t: 'p', html: '{{vet}} will chat with you about {{pet}}: {{reason}}.' },
      {
        t: 'rows',
        rows: [
          ['When', '{{date}}, {{time}}'],
          ['Length', '20 minutes'],
          ['Pet', '{{pet}}'],
          ['Paid', '{{paid_with}}'],
          ['Booking ID', '{{booking_id}}'],
        ],
      },
      {
        t: 'list',
        title: 'Get ready',
        ordered: true,
        items: ['Open Pawly 5 minutes early. The room opens at {{room_opens}}.', 'Have clear photos ready, like gums, skin or stool. You can share them in the chat.', '{{vet_short}} can offer to switch to video if it helps.'],
      },
      { t: 'button', label: 'Open the consult room', href: '{{room_url}}' },
      { t: 'small', html: 'Free to move or cancel until {{free_change_until}}. Pawly consults don’t replace emergency care: if {{pet}} can’t breathe, collapses or is bleeding heavily, go to the nearest clinic now.' },
    ],
    sample: {
      ...PARENT,
      pet: 'Mishti',
      vet: 'Dr. Farhana Rahman',
      vet_short: 'Dr. Farhana',
      reason: 'red gums and bad breath',
      date: 'Sat 28 Nov',
      time: '18:40',
      paid_with: 'Covered by Pet Plus (1 of 2 this month)',
      booking_id: 'PWL-4E17',
      room_opens: '18:35',
      room_url: 'https://pawly.app/l/c/PWL-4E17',
      free_change_until: 'Sat 28 Nov, 16:40',
    },
  },

  /* ---- Pawly: membership ---- */
  {
    id: 'parent.trial-ending',
    name: 'Free trial ending',
    app: 'Pawly',
    category: 'Membership',
    trigger: 'Two days before the 15-day Pet Plus trial ends (trial day 13), at 10:00.',
    subject: 'Your free trial ends {{trial_end}}',
    preheader: 'Keep Pet Plus for ৳499 a month, or stay on Free. Nothing is charged unless you choose.',
    from: P.from,
    replyTo: P.replyTo,
    blocks: [
      { t: 'h1', text: 'Two days left of your free trial' },
      { t: 'p', html: 'Hi {{first_name}}, your 15-day Pet Plus trial ends on <strong>{{trial_end}}</strong>. You never added a payment method, so we won’t charge you anything.' },
      {
        t: 'rows',
        title: 'Your choice',
        rows: [
          ['Pet Plus monthly', '৳499 a month'],
          ['Pet Plus yearly', '৳4,990 a year (2 months free)'],
          ['Do nothing', 'Free, from {{trial_end}}'],
        ],
      },
      {
        t: 'list',
        title: 'Pet Plus keeps',
        items: ['All {{pet_count}} pets active: {{pet_names}}', 'Sense AI guidance and 2 chat consults a month', '10% member prices, household sharing and SMS reminders'],
      },
      { t: 'note', tone: 'info', title: 'On Free', html: 'You keep routines, reminders, health records and the passport for one pet, and the shop. Your other pets’ records stay safe.' },
      { t: 'button', label: 'Keep Pet Plus', href: '{{plans_url}}' },
      { t: 'link', label: 'Compare Free and Pet Plus', href: '{{compare_url}}' },
    ],
    sample: {
      ...PARENT,
      trial_end: 'Sun 13 Dec',
      pet_count: '3',
      pet_names: 'Mishti, Lalu and Tia',
      plans_url: 'https://pawly.app/l/plans',
      compare_url: 'https://pawly.app/pricing',
    },
  },
  {
    id: 'parent.petplus-receipt',
    name: 'Pet Plus receipt',
    app: 'Pawly',
    category: 'Membership',
    trigger: 'A Pet Plus payment succeeds: the first one and every renewal.',
    subject: 'Pet Plus receipt · {{invoice_id}}',
    preheader: '৳{{amount}} paid with {{payment_method}}. Renews {{renews_on}}.',
    from: P.from,
    replyTo: P.replyTo,
    blocks: [
      { t: 'h1', text: 'You’re on Pet Plus' },
      { t: 'p', html: 'Thanks, {{first_name}}. Here’s your receipt.' },
      {
        t: 'rows',
        rows: [
          ['Plan', 'Pet Plus, {{billing_period}}'],
          ['Covers', '{{period}}'],
          ['Paid with', '{{payment_method}}'],
          ['Invoice', '{{invoice_id}}'],
          ['Next payment', '৳{{amount}} on {{renews_on}}'],
        ],
        total: ['Paid', '৳{{amount}}'],
      },
      {
        t: 'list',
        title: 'Included',
        items: ['Unlimited pets', 'Sense AI guidance', '2 chat consults a month', '10% member prices in the shop', 'Household sharing and SMS reminders'],
      },
      { t: 'button', label: 'Manage membership', href: '{{membership_url}}' },
      { t: 'small', html: 'Cancel any time in Me → Membership. You keep Pet Plus until the end of the period you paid for (placeholder policy, KAN-112).' },
    ],
    sample: {
      ...PARENT,
      billing_period: 'monthly',
      period: 'Sun 13 Dec – Tue 12 Jan',
      amount: '499',
      payment_method: 'bKash ••482',
      invoice_id: 'SUB-22841',
      renews_on: 'Wed 13 Jan',
      membership_url: 'https://pawly.app/l/membership',
    },
  },

  /* ---- Pawly Vet ---- */
  {
    id: 'vet.verified',
    name: 'Vet verification approved',
    app: 'Pawly Vet',
    category: 'Verification',
    trigger: 'Pawly’s team approves the BVC registration and documents (Admin → Vet queue).',
    subject: 'You’re verified on Pawly Vet',
    preheader: '{{bvc}} checked. Set your hours to start taking bookings.',
    from: V.from,
    replyTo: V.replyTo,
    blocks: [
      { t: 'h1', text: 'Welcome to Pawly Vet, {{vet_short}}' },
      { t: 'p', html: 'We’ve checked your BVC registration and documents. Pet parents now see the <strong>BVC verified</strong> badge on your profile.' },
      {
        t: 'rows',
        rows: [
          ['Name on profile', '{{vet}}'],
          ['BVC registration', '{{bvc}}'],
          ['Checked', '{{approved_on}}'],
        ],
      },
      { t: 'list', title: 'Next', ordered: true, items: ['Set your chat and clinic hours.', 'Add a bKash merchant or bank account for payouts.', 'Check your public profile before pet parents see it.'] },
      { t: 'button', label: 'Open Pawly Vet', href: '{{app_url}}' },
      { t: 'small', html: 'Your fees: chat consult ৳800, clinic visit ৳1,200. Pawly keeps 15% (placeholder) and pays you every Sunday once you have ৳1,000 (placeholder).' },
    ],
    sample: { ...VET, bvc: 'BVC-04217', approved_on: 'Sun 4 Oct 2026', app_url: 'https://pawly.app/l/vet/hours' },
  },
  {
    id: 'vet.needs-changes',
    name: 'Vet verification needs changes',
    app: 'Pawly Vet',
    category: 'Verification',
    trigger: 'Pawly’s team sends an application back with what to fix.',
    subject: 'One thing to fix before you’re verified',
    preheader: '{{issue_title}}: {{issue_short}}',
    from: V.from,
    replyTo: V.replyTo,
    blocks: [
      { t: 'h1', text: 'Almost there, {{vet_short}}' },
      { t: 'p', html: 'Thanks for applying. We couldn’t finish checking your application yet:' },
      { t: 'note', tone: 'warn', title: '{{issue_title}}', html: '{{issue_detail}}' },
      { t: 'p', html: 'Everything else is fine. Once you upload it, we usually reply within {{review_time}}.' },
      { t: 'button', label: 'Update documents', href: '{{fix_url}}' },
      { t: 'small', html: 'Your application stays saved until {{expires_on}}. Questions? Reply to this email and a person on our vet team will answer.' },
    ],
    sample: {
      ...VET,
      issue_title: 'BVC certificate',
      issue_short: 'the photo is too blurred to read.',
      issue_detail: 'The photo is blurred, so we can’t read the registration number. Please upload a sharp photo of the whole certificate, flat and in good light.',
      review_time: '1 working day (placeholder)',
      fix_url: 'https://pawly.app/l/vet/verify',
      expires_on: 'Sat 2 Jan 2027',
    },
  },
  {
    id: 'vet.payout-sent',
    name: 'Vet payout sent',
    app: 'Pawly Vet',
    category: 'Payouts',
    trigger: 'The weekly Sunday payout is sent (balance at least ৳1,000, placeholder), or an on-demand payout.',
    subject: 'Payout sent: ৳{{net}}',
    preheader: 'For {{period}}, to {{payout_account}}.',
    from: V.from,
    replyTo: V.replyTo,
    blocks: [
      { t: 'h1', text: '৳{{net}} is on its way' },
      { t: 'p', html: 'Your payout for {{period}} went to {{payout_account}}.' },
      {
        t: 'rows',
        rows: [
          ['Consults', '{{consults}}'],
          ['Fees paid by pet parents', '৳{{gross}}'],
          ['Pawly commission · 15% (placeholder)', '−৳{{commission}}'],
          ['Payout', '{{payout_id}}'],
          ['Sent', '{{sent_at}}'],
        ],
        total: ['Paid to you', '৳{{net}}'],
      },
      { t: 'button', label: 'See the statement', href: '{{statement_url}}' },
      { t: 'small', html: 'bKash usually shows it within minutes. If it hasn’t arrived by {{check_by}}, reply to this email.' },
    ],
    sample: {
      ...VET,
      net: '9,520',
      period: 'Sun 22 – Sat 28 Nov',
      payout_account: 'bKash merchant ••482',
      consults: '12 (8 chat, 4 clinic visits)',
      gross: '11,200',
      commission: '1,680',
      payout_id: 'PO-0612-0201',
      sent_at: 'Sun 6 Dec, 10:00',
      check_by: 'Mon 7 Dec',
      statement_url: 'https://pawly.app/l/vet/earnings',
    },
  },

  /* ---- Pawly Seller ---- */
  {
    id: 'seller.approved',
    name: 'Seller KYC approved',
    app: 'Pawly Seller',
    category: 'Verification',
    trigger: 'Pawly’s team approves the trade licence, NID and payout account (Admin → Seller queue).',
    subject: '{{shop}} is live on Pawly',
    preheader: 'Your checks passed. Add your first products.',
    from: S.from,
    replyTo: S.replyTo,
    blocks: [
      { t: 'h1', text: 'Your shop is live' },
      { t: 'p', html: '{{first_name}}, we’ve checked your trade licence, NID and payout account. Pet parents can now find <strong>{{shop}}</strong> in the Pawly shop.' },
      {
        t: 'rows',
        rows: [
          ['Trade licence', '{{licence}}'],
          ['Valid until', '{{licence_expires}}'],
          ['Payouts to', '{{payout_account}}'],
          ['Approved', '{{approved_on}}'],
        ],
      },
      { t: 'list', title: 'Next', ordered: true, items: ['Add products. Each one takes under two minutes.', 'Set your shop hours.', 'Keep SMS on for new orders, so none time out.'] },
      { t: 'button', label: 'Add your first product', href: '{{app_url}}' },
      { t: 'small', html: 'Pawly keeps 10% of the item price (12% on toys and accessories, placeholder) and pays you every Tuesday from ৳500 (placeholder).' },
    ],
    sample: {
      ...SELLER,
      licence: 'TRAD/DNCC/045812/2026',
      licence_expires: '30 Jun 2027',
      payout_account: 'bKash merchant ••7741',
      approved_on: 'Sun 4 Oct 2026',
      app_url: 'https://pawly.app/l/seller/products/new',
    },
  },
  {
    id: 'seller.needs-changes',
    name: 'Seller KYC needs changes',
    app: 'Pawly Seller',
    category: 'Verification',
    trigger: 'Pawly’s team sends an application back with what to fix.',
    subject: 'One thing to fix before {{shop}} goes live',
    preheader: '{{issue_title}}: {{issue_short}}',
    from: S.from,
    replyTo: S.replyTo,
    blocks: [
      { t: 'h1', text: 'One thing to fix' },
      { t: 'p', html: 'Thanks, {{first_name}}. We couldn’t approve {{shop}} yet:' },
      { t: 'note', tone: 'warn', title: '{{issue_title}}', html: '{{issue_detail}}' },
      { t: 'p', html: 'Your trade licence and NID are fine. Once you fix this, we usually reply within {{review_time}}.' },
      { t: 'button', label: 'Fix payout account', href: '{{fix_url}}' },
    ],
    sample: {
      ...SELLER,
      issue_title: 'Payout account name doesn’t match',
      issue_short: 'the bKash name is different from your shop’s.',
      issue_detail: 'bKash merchant ••7741 is registered to “Kamrul Hasan”, but the shop on Pawly is “Paws & Claws Pet Shop”. Add an account in the shop’s name, or upload a letter that lets payouts go to the owner’s account.',
      review_time: '1 working day (placeholder)',
      fix_url: 'https://pawly.app/l/seller/payout-account',
    },
  },
  {
    id: 'seller.payout-sent',
    name: 'Seller payout sent',
    app: 'Pawly Seller',
    category: 'Payouts',
    trigger: 'The Tuesday payout is sent (balance at least ৳500, placeholder), or the weekly free on-demand payout.',
    subject: 'Payout sent: ৳{{net}}',
    preheader: '{{orders}} orders, to {{payout_account}}.',
    from: S.from,
    replyTo: S.replyTo,
    blocks: [
      { t: 'h1', text: '৳{{net}} is on its way' },
      { t: 'p', html: 'Your payout for orders cleared by {{cleared_by}} went to {{payout_account}}.' },
      {
        t: 'rows',
        rows: [
          ['Orders cleared', '{{orders}}'],
          ['Item sales', '৳{{sales}}'],
          ['Pawly commission · 10% / 12% (placeholder)', '−৳{{commission}}'],
          ['Payout', '{{payout_id}}'],
          ['Sent', '{{sent_at}}'],
        ],
        total: ['Paid to you', '৳{{net}}'],
      },
      { t: 'button', label: 'See the commission statement', href: '{{statement_url}}' },
      { t: 'small', html: 'Delivery isn’t charged commission and Pawly pays the payment fees. If it hasn’t arrived by {{check_by}}, reply to this email.' },
    ],
    sample: {
      ...SELLER,
      net: '14,226',
      cleared_by: 'Mon 7 Dec',
      orders: '16',
      payout_account: 'bKash merchant ••7741',
      sales: '15,850',
      commission: '1,624',
      payout_id: 'PO-0812-0452',
      sent_at: 'Tue 8 Dec, 10:00',
      check_by: 'Wed 9 Dec',
      statement_url: 'https://pawly.app/l/seller/statement',
    },
  },
];

export const EMAIL_APPS: App[] = ['Pawly', 'Pawly Vet', 'Pawly Seller'];

/** One catalogue row per email, for the providers story. */
export function emailCatalogue() {
  return EMAILS.map((e) => ({
    id: e.id,
    name: e.name,
    app: e.app,
    category: e.category,
    trigger: e.trigger,
    subject: e.subject,
    preheader: e.preheader,
    from: e.from,
    reply_to: e.replyTo,
    can_unsubscribe: false,
    security: Boolean(e.security),
    language: 'en',
    files: { html: `emails/${e.id}.html`, text: `emails/${e.id}.txt`, sample: `emails/${e.id}.sample.json` },
    variables: emailVariables(e),
  }));
}
