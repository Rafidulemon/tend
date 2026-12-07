import type { Metadata } from 'next';
import { Callout, DocShell, Hero, Section } from '@/kit/DocShell';
import { EVENTS } from '@/kit/messages/catalogue';
import { EMAILS } from '@/kit/messages/emails';
import { LIMITS, NEVER, QUIET, STRUCTURE, VOICE, type Rule } from '@/kit/messages/guidelines';
import { Catalogue } from './Catalogue';
import { CharChecker } from './CharChecker';
import { EmailStudio } from './EmailStudio';
import { Handoff } from './Handoff';
import { CATS, InboxSheet } from './InboxSheet';
import d from '@/kit/doc.module.css';
import m from './messages.module.css';

export const metadata: Metadata = {
  title: 'Pawly messages — email, SMS and push templates (KAN-208)',
  description: 'Transactional email templates, SMS and push wording in English and Bangla with character limits, and in-app inbox item styles for Pawly.',
};

const SECTIONS = [
  ['overview', 'Overview'],
  ['emails', 'Emails'],
  ['email-layout', 'Email layout'],
  ['voice', 'SMS and push wording'],
  ['limits', 'Character limits'],
  ['checker', 'Character checker'],
  ['delivery', 'Quiet hours and links'],
  ['catalogue', 'Message catalogue'],
  ['inbox', 'Inbox items'],
  ['handoff', 'Handoff'],
  ['open', 'Open questions'],
] as const;

function Rules({ rules, never = false }: { rules: Rule[]; never?: boolean }) {
  return (
    <div className={m.rules}>
      {rules.map((r) => (
        <div key={r.title} className={never ? m.ruleNever : m.rule}>
          <strong>{r.title}</strong>
          <p>{r.body}</p>
          {r.en && (
            <span className={m.example}>
              <b>EN</b>
              {r.en}
            </span>
          )}
          {r.bn && (
            <span className={`${m.example} ${m.bnText}`} lang="bn">
              <b>BN</b>
              {r.bn}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

const SMS_EVENTS = EVENTS.filter((e) => e.en.sms).length;
const PUSH_EVENTS = EVENTS.filter((e) => e.en.title).length;

export default function MessagesPage() {
  return (
    <DocShell current="/messages" sections={SECTIONS}>
      <Hero eyebrow="KAN-208 · UI Design" title="Every message Pawly sends">
        <p>
          Transactional emails, SMS and push wording in English and Bangla, and the in-app inbox item styles, for the Pawly, Pawly Vet and Pawly Seller apps.
          Every template downloads ready for the notification providers story.
        </p>
        <div className={m.stats}>
          <div>
            <strong>{EMAILS.length}</strong>
            <span>email templates, HTML and plain text, light and dark</span>
          </div>
          <div>
            <strong>{EVENTS.length}</strong>
            <span>
              events: {PUSH_EVENTS} with push, {SMS_EVENTS} with SMS
            </span>
          </div>
          <div>
            <strong>2</strong>
            <span>languages for push and SMS, with live character checks</span>
          </div>
          <div>
            <strong>{CATS.length}</strong>
            <span>inbox categories, with every item and list state</span>
          </div>
        </div>
      </Hero>

      <Section
        id="emails"
        eyebrow="Transactional email"
        title="Email templates"
        lead={
          <p>
            Receipts, booking confirmations, verification results, payouts, and password and security notices. Each one is email-safe HTML: tables, inline styles,
            a 600 px column, buttons that work in Outlook, a hidden preheader and a dark scheme. Pick one to preview it on a desktop or phone, in light or dark.
          </p>
        }
      >
        <EmailStudio />
      </Section>

      <Section id="email-layout" eyebrow="Transactional email" title="Email layout" tone="sage">
        <div className={m.anatomy}>
          <div className={m.wire} aria-label="Email anatomy">
            <div>
              <span>Hidden preheader</span>
              <span>40–90 characters</span>
            </div>
            <div>
              <span>Logo, app chip for Vet and Seller</span>
              <span>130 × 28, light and dark</span>
            </div>
            <div className={m.wireCard}>
              <p>
                <span>Headline</span>
                <span>Bricolage 30/36</span>
              </p>
              <p>
                <span>One or two short paragraphs</span>
                <span>Instrument Sans 16/25</span>
              </p>
              <p>
                <span>Code, summary rows or items</span>
                <span>#F4F6F1, radius 16</span>
              </p>
              <p>
                <span>Note: info, warn, danger, ok</span>
                <span>tinted, radius 14</span>
              </p>
              <p>
                <span>One button, one text link</span>
                <span>52 px pill, VML in Outlook</span>
              </p>
              <p>
                <span>Small print, link fallback</span>
                <span>13.5/20 Lichen</span>
              </p>
            </div>
            <div className={m.wireFoot}>
              <span>Why you got this, help, address, privacy, settings</span>
              <span>13/20</span>
            </div>
          </div>
          <div>
            <div className={d.tableWrap} style={{ marginTop: 0 }}>
              <table className={d.table}>
                <thead>
                  <tr>
                    <th>Part</th>
                    <th>Rule</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Width</td>
                    <td>600 px column on Sage #E8ECE4, white card radius 24, 40 px side padding (22 px under 620 px).</td>
                  </tr>
                  <tr>
                    <td>Fonts</td>
                    <td>Bricolage Grotesque, Instrument Sans and DM Mono load where the client allows (Apple Mail, iOS); everywhere else Segoe UI, Helvetica or Arial. Outlook is forced to Arial.</td>
                  </tr>
                  <tr>
                    <td>Dark</td>
                    <td>
                      <code>color-scheme</code> meta plus a <code>prefers-color-scheme</code> block: Night #0B1A15, card Pine Ink, Frost text, marigold buttons, the cream logo. Outlook.com reads the <code>data-ogsc</code> rules. Gmail inverts on its own.
                    </td>
                  </tr>
                  <tr>
                    <td>One action</td>
                    <td>One primary button per email. Red buttons only for “this wasn’t me”. Every button has a plain link fallback where it matters (password reset).</td>
                  </tr>
                  <tr>
                    <td>Accessibility</td>
                    <td>
                      <code>lang</code>, <code>role=&quot;presentation&quot;</code> on layout tables, real headings, alt text on the logo, 16 px body, contrast AA in both schemes, no meaning in colour alone.
                    </td>
                  </tr>
                  <tr>
                    <td>Plain text</td>
                    <td>Generated from the same blocks, so it never drifts from the HTML. Send both parts.</td>
                  </tr>
                  <tr>
                    <td>Footer</td>
                    <td>Why the person got it, that it can’t be turned off (service email), help, privacy and settings. Security emails add “Pawly never asks for your password or a code”.</td>
                  </tr>
                  <tr>
                    <td>Language</td>
                    <td>English only, like the apps. Bangla emails are an open question.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="voice"
        eyebrow="SMS and push"
        title="Wording guidelines"
        lead={<p>Same voice as the app: gentle, practical, never alarming. Messages are short, name the pet and the time, and ask for one thing.</p>}
      >
        <h3 className={d.h3}>Voice</h3>
        <Rules rules={VOICE} />
        <h3 className={d.h3}>Structure</h3>
        <Rules rules={STRUCTURE} />
        <h3 className={d.h3}>Never</h3>
        <Rules rules={NEVER} never />
      </Section>

      <Section
        id="limits"
        eyebrow="SMS and push"
        title="Character limits"
        lead={<p>Visible push length varies by phone, font size and OS version, so we design to conservative budgets and put the point first. SMS limits are exact and cost money per part.</p>}
      >
        <div className={d.tableWrap}>
          <table className={d.table}>
            <thead>
              <tr>
                <th>What</th>
                <th>Encoding</th>
                <th>Rule</th>
              </tr>
            </thead>
            <tbody>
              {LIMITS.map(([what, enc, rule]) => (
                <tr key={what}>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{what}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{enc}</td>
                  <td>{rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout title="What forces UCS-2 in an English SMS">
          Curly quotes ’ “ ”, en and em dashes – —, the ellipsis …, the taka sign ৳, non-breaking spaces, bullets • and any emoji. One of them cuts a part from 160 to 70 characters, so English SMS use straight quotes, a hyphen and “Tk”.
        </Callout>
      </Section>

      <Section id="checker" eyebrow="Tool" title="Character checker" lead={<p>Paste any SMS or push copy. It counts the way the network does, marks every character that forces UCS-2 and can swap the usual smart punctuation for safe characters.</p>}>
        <CharChecker />
      </Section>

      <Section id="delivery" eyebrow="SMS and push" title="Quiet hours, caps and links" tone="sage">
        <Rules rules={QUIET} />
      </Section>

      <Section
        id="catalogue"
        eyebrow="SMS and push"
        title="Message catalogue"
        lead={
          <p>
            Every event with its push and SMS copy in English and Bangla, counted on the sample values and on the longest values the server allows. “Tight” means it fits with
            typical names but not the longest ones. The Bangla is a first draft for length checks; KAN-165 reviews it.
          </p>
        }
      >
        <Catalogue />
      </Section>

      <Section
        id="inbox"
        eyebrow="In-app inbox"
        title="Inbox item styles"
        lead={
          <p>
            One row component for every app, drawn at phone width in the app’s own style (Inbox, Seller inbox and Vet inbox use it). The category sets the avatar and badge;
            the state sets the background, weight and side content.
          </p>
        }
      >
        <div className={m.catGrid}>
          {CATS.map((c) => (
            <div key={c.key} className={m.cat}>
              <strong>{c.label}</strong>
              <span>{c.use}</span>
              <code>{c.token}</code>
            </div>
          ))}
        </div>
        <InboxSheet />
        <h3 className={d.h3}>Developer spec</h3>
        <div className={d.tableWrap}>
          <table className={d.table}>
            <thead>
              <tr>
                <th>Part</th>
                <th>Spec</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Row</td>
                <td>Grid 40 px · 1fr · auto, gap 12, padding 10 × 12, radius 20, min height 64 (the whole row is the touch target). 3 px between rows, 16 px side gutters.</td>
              </tr>
              <tr>
                <td>Avatar</td>
                <td>40 px circle (products: radius 13). Badge 20 px, bottom right −3 px, 2 px ring in the row’s background (white unread, Sage read).</td>
              </tr>
              <tr>
                <td>Text</td>
                <td>Title Instrument Sans 15/20, 600 unread, 500 read, Persimmon when action is needed. Body 13/17 Lichen #4F5E57, one line with ellipsis. Time DM Mono 11.</td>
              </tr>
              <tr>
                <td>Unread dot</td>
                <td>9 px, the category colour (Marigold by default, Persimmon for record alerts).</td>
              </tr>
              <tr>
                <td>Sections</td>
                <td>“Needs action”, then Today, Yesterday and dates. Labels DM Mono 10.5, 0.14em, uppercase. Seller and vet inboxes pin “Needs action” first.</td>
              </tr>
              <tr>
                <td>Swipe</td>
                <td>Left: Mark read (Moss) then Archive (Pine Ink), 72 px each. Full swipe archives, Undo toast for 5 s. Also in the long-press menu.</td>
              </tr>
              <tr>
                <td>Screen readers</td>
                <td>
                  The row is one link: “Unread. Care reminder. Dinner in 15 min. Mishti, 40 g dry at 18:30. 18:15.” Actions are custom actions (iOS <code>accessibilityCustomActions</code>, Android{' '}
                  <code>AccessibilityAction</code>): Mark as read, Archive. New items are announced politely.
                </td>
              </tr>
              <tr>
                <td>Large text</td>
                <td>Up to 200%: the title wraps to two lines and the time moves under it; the avatar stays 40 px.</td>
              </tr>
              <tr>
                <td>Privacy</td>
                <td>Inside the app the inbox may show a diagnosis line (“Early gingivitis · dental gel plan”); the push for the same event never does. Codes never land in the inbox.</td>
              </tr>
              <tr>
                <td>Retention</td>
                <td>30 days. Seller new orders and returns can’t be archived until handled.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section
        id="handoff"
        eyebrow="Acceptance criterion"
        title="Handoff to the notification providers story"
        lead={
          <p>
            Everything the providers story (Azmir) needs in one bundle: provider-ready email templates with their variables and sample data, the push and SMS catalogue in
            English and Bangla as JSON and CSV, the guidelines, and the email logos. Template ids match the event ids, so logs, templates and analytics line up.
          </p>
        }
      >
        <Handoff />
        <Callout tone="info" title="What the providers story sets up">
          <ul>
            <li>Provider templates named by id, with the variables listed in emails.json and the catalogue.</li>
            <li>Sending domain mail.pawly.app with SPF, DKIM and DMARC; the three From addresses and reply-to inboxes.</li>
            <li>SMS sender ID “Pawly” registered as a masked sender; a long-number fallback until it is approved.</li>
            <li>Quiet hours, caps and grouping on the server, using each event’s priority and quiet-hours rule.</li>
            <li>Universal and app links for pawly.app/l/…, and the push deep-link schemes for the three apps.</li>
            <li>Test sends to Gmail, Apple Mail and Outlook, light and dark, before launch.</li>
          </ul>
        </Callout>
      </Section>

      <Section id="open" eyebrow="Still to decide" title="Open questions and placeholders" tone="sage">
        <Callout tone="open" title="Open questions">
          <ul>
            <li>Bangla emails: the apps are English only, so emails are too. Should transactional emails follow the user’s language once the apps add Bangla?</li>
            <li>Which language does a push or SMS use while the apps are English only? The Bangla copy is ready; the rule isn’t set.</li>
            <li>SMS reminders are a Pet Plus feature: confirm the 3 SMS a day cap and the 22:00–08:00 SMS quiet window.</li>
            <li>Vets and sellers: do they get their own quiet-hours setting, or follow their consult and shop hours?</li>
          </ul>
        </Callout>
        <Callout tone="info" title="Placeholders">
          <ul>
            <li>Domains and addresses: mail.pawly.app, hello@, vets@, sellers@, support@ and the logo CDN path.</li>
            <li>Commissions (vets 15%, sellers 10% / 12%), payout days and minimums, refund timing (3 working days) and the 3-day Pet Plus grace period.</li>
            <li>Review time for verification (1 working day) and the cancellation policy line on the Pet Plus receipt (KAN-112).</li>
          </ul>
        </Callout>
      </Section>
    </DocShell>
  );
}
