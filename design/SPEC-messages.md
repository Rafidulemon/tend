# KAN-208 — Email, SMS and push notification templates

The brief for the messages Pawly sends, and the handoff for the notification providers story (Azmir).
Everything here is live at `/messages` and downloads from there as one zip.

## Where things are

| Path | What it is |
| --- | --- |
| `src/app/messages/` | The `/messages` page: email studio, wording rules, character checker, catalogue, inbox item sheet, handoff |
| `src/kit/messages/emails.ts` | The 16 transactional emails, authored as blocks and rendered to email-safe HTML and plain text |
| `src/kit/messages/catalogue.ts` | 28 push / SMS / inbox events with English and Bangla copy, sample values, maximum variable lengths and the checks |
| `src/kit/messages/sms.ts` | GSM-7 / UCS-2 counting, push budgets, the GSM-safe punctuation swap |
| `src/kit/messages/template.ts` | The Handlebars subset the templates use: `{{var}}`, `{{#each}}`, `{{#if}}` |
| `src/kit/messages/guidelines.ts` | Voice, never-do list, structure, limits, quiet hours; also builds `guidelines.md` for the zip |
| `src/kit/messages/handoff.ts` | Builds the handoff zip |

To change a message, edit the data file; the page, the downloads and the checks all follow.

## Decisions

- **Emails are English only**, like the apps. Push and SMS have English and Bangla copy, so the providers
  story can pick by language once the apps add Bangla. The Bangla is a first draft for length; KAN-165 reviews it.
- **One email layout for three apps.** Pawly, Pawly Vet and Pawly Seller share the 600 px layout; Vet and
  Seller add a chip next to the logo and send from their own address (`vets@`, `sellers@mail.pawly.app`).
- **Email-safe by construction:** tables, inline styles, a VML button for Outlook, hidden preheader,
  `color-scheme` meta and a `prefers-color-scheme` block (plus `data-ogsc` rules for Outlook.com), plain
  text generated from the same blocks. Fonts fall back to Segoe UI / Helvetica / Arial; Outlook is Arial.
- **Budgets, not promises, for push:** title 40 / body 100 characters (Bangla 32 / 85), the point in the
  first 50. Visible length varies by device. SMS: English 1 part of GSM-7 (160), Bangla 2 parts of UCS-2 (134).
- **Worst-case checks:** every template is counted with the sample values and with every variable at its
  maximum length (`VAR_MAX`); the server truncates names to those lengths. All 134 checks fit today.
- **English SMS stay GSM-7:** straight quotes, hyphens, “Tk” instead of ৳. One curly quote halves the
  characters per part.
- **Privacy on the lock screen:** no codes in push, no diagnosis, symptom, medicine or photo in push or SMS.
  The in-app inbox may show a diagnosis line; the push for the same event doesn't.
- **Quiet hours:** each event is *bypass* (codes, security, vet ready, seller new orders), *held* until
  quiet hours end (and dropped if no longer true), or *sent at once* because the user just acted.
- **Inbox items:** one row component for every app (40 px avatar + 20 px category badge, title, one-line
  body, time and unread dot), 10 categories, states unread / read / action needed / done / expired /
  grouped / swiped / pressed / focus, and the list's loading, error and empty states.

## For the notification providers story

- Name provider templates by the ids here (`parent.order-receipt`, `seller.new-order`…).
- Variables per email are in `catalogue/emails.json`; per push / SMS event in `catalogue/messages.json`.
  Money arrives formatted without the sign (`4,920`), dates as `Sat 5 Dec`, times 24-hour.
- Globals: `{{logo_url}}`, `{{logo_dark_url}}` (260 × 56 PNGs in the zip), `{{help_url}}`,
  `{{privacy_url}}`, `{{settings_url}}`.
- Sending domain `mail.pawly.app` with SPF, DKIM and DMARC; SMS sender ID `Pawly` (masked, to register).
- Deep links: `pawly://`, `pawlyvet://`, `pawlyseller://` in push; `https://pawly.app/l/<code>` in SMS
  and email (universal / app links).
- Test sends to Gmail (web, Android, iOS), Apple Mail (light and dark) and Outlook (Windows, web).

## Open questions and placeholders

- Bangla emails, and which language push and SMS use while the apps are English only.
- SMS caps (3 a day outside codes and orders) and the 22:00–08:00 SMS window.
- Quiet hours for vets and sellers: their own setting, or their consult and shop hours?
- Placeholders: domains and addresses, the logo CDN path, commissions, payout days and minimums,
  refund timing (3 working days), the 3-day Pet Plus grace period, verification review time
  (1 working day), the Pet Plus cancellation line (KAN-112).
