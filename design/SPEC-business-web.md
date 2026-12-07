# KAN-100 · Pawly business website — authoring brief

The final hi-fi design of the **public Pawly website** (pawly.app), building on the current site at
https://pawly-phi-inky.vercel.app/ (its copy is in `node_modules/.cache/pawly-web/current-site-copy.ts`;
reuse what is still true, fix what is not). Shown in the prototype in a desktop, tablet and phone browser,
in English and Bangla, and on its own design canvas.

## Ticket scope (KAN-100)

- Pages: Home, Features, Pets we support, User stories, App screens and live demo, For vets and clinics, Pricing.
- New: For sellers, Blog and article page, About, Contact, Download, Privacy Policy, Terms, Refund Policy, 404.
- Components: header and mobile menu, footer, chat assistant, lead forms, app store badges, cookie notice.
- Also drawn because the tickets it blocks need them: help centre (KAN-170), waitlist (KAN-160), public vet
  directory and vet profile (KAN-233), referral and campaign landing pages (KAN-234), and a components sheet.

**Acceptance:** desktop, tablet and phone layouts for every page; Bangla variants checked for text length;
handed off to the Business Website frontend epic (KAN-92: KAN-157, 160, 161, 163, 170, 233, 234).

## Artboard names (fixed; links use them)

| Group | Artboards |
| --- | --- |
| A · Core | `WebHome`, `WebFeatures`, `WebPets` |
| B · Stories and app | `WebStories`, `WebAppScreens`, `WebDownload`, `WebWaitlist` |
| C · Partners and pricing | `WebVets`, `WebSellers`, `WebPricing` |
| D · Content | `WebBlog`, `WebArticle`, `WebHelp`, `WebAbout` |
| E · Contact and legal | `WebContact`, `WebPrivacy`, `WebTerms`, `WebRefund`, `WebNotFound` |
| F · Growth and kit | `WebVetDirectory`, `WebVetPublic`, `WebReferral`, `WebCampaign`, `WebKit` |

Links between pages: `<a href="WebPricing.dc.html">`. Links into the app prototypes are allowed and become
prototype links too: `Welcome.dc.html` (pet-parent app), `Today.dc.html`, `Live.dc.html`, `VetHome.dc.html`,
`VetSignUp.dc.html`, `VetConsult.dc.html`, `SellerSignUp.dc.html`, `SellerHome.dc.html`, `VetWebOverview.dc.html`
(vet web panel). **Never link the Admin Panel** from the public site. **Never put a link in an `<sc-for>`**
(the converter only turns literal `href="X.dc.html"` into prototype links): write links out.

## The template — copy it for every page

`design/web-template.dc.html` is the reference. Copy it to `design/dc/<Name>.dc.html`, then:

1. Keep the **helmet** (fonts, classes, container queries) unchanged; you may append page classes at the end.
2. Keep the **header, mobile menu, footer, cookie notice and chat assistant** markup unchanged.
3. Keep the **chrome strings `C` and chrome logic** unchanged. Set `here` (current nav item: `features pets
   stories vets sellers pricing blog app help` or `none`), `cookieFirst` (true only on WebHome) and
   `bannerFirst` (true on WebHome and WebDownload).
4. Replace everything inside `<main id="main">` with the page, and the `P` dictionary with the page's strings.
5. Set `<title>` (English, e.g. "Pawly — Pricing") and the `$preview` height to your page's rough height at 1440.

### Responsive contract (desktop, tablet, phone)

- The root has `container-type:inline-size;container-name:page`. Breakpoints are **container queries** on
  `page`: desktop ≥ 1024, tablet 640–1023 (`@container page (max-width:1023px)`), phone < 640
  (`@container page (max-width:639px)`). Never `@media` for layout (the prototype frame isn't the viewport).
- Check every page at **1440, 1280, 1024, 834 and 390 px** in your head: nothing sticks out sideways, nothing
  is cut, text wraps. The phone layout is designed, not squeezed: stack columns, full-width buttons
  (`row row-ph`), shorter heroes, horizontal chip rows may scroll (`overflow-x:auto`).
- **Anything that changes between widths lives in a helmet class**, never inline (inline styles beat the
  queries). Use the template classes: `.wrap` (1240 max, 40/32/20 gutters), `.sec` (96/72/56 vertical),
  `.g2 .g3 .g4` (→ 2 → 1 columns), `.split` (two columns → one), `.row`, `.row-ph`, `.ph-only`.
  Add your own `.x` + `@container page (…){.x{…}}` rules at the end of the helmet when needed.
- Fluid type is already in `.h1` / `.h2` / `.lead` (`clamp()` with `cqi`). Body 15–16 px, small 13–14 px.
- The page root has **no height**: the page grows and the browser (or prototype frame) scrolls. Header is
  sticky; the chat button and cookie notice sit in the sticky bottom layer. No `vh`, no `position:fixed`.

### Bangla (`lang` prop)

- `this.props.lang` is `en` or `bn` (Tweaks on the canvas; the language switch in the prototype). The header
  button flips it in place too. **Every visible word comes from `t.*`** (the `P` dictionary), in both
  languages: headings, buttons, labels, placeholders, alt text, aria-labels, card lists. Arrays of cards come
  from `renderVals()` per language. Brand and product names stay Latin: Pawly, Pawly Vet, Pawly Seller,
  Pet Plus, Sense, bKash, Nagad, BVC, App Store, Google Play.
- Bangla uses **Bangla digits** (৳৪৯৯, ১৫ দিন, শনি ২৮ নভেম্বর, ১৮:৩০) and the same ৳ sign. Write the Bangla
  strings directly; don't compute them.
- Write natural, plain Bangla (চলিত ভাষা), polite আপনি form, the way a Dhaka product team would write it:
  short sentences, common words (ভেট is fine for vet; পোষা প্রাণী for pet). A native speaker reviews it
  in KAN-165, so prefer clear over clever.
- The helmet already switches fonts (Anek Bangla for headings, Noto Sans Bengali for text), removes negative
  letter-spacing and raises line-heights under `.bn`. **Never set `font-family` inline**; use `d`, `m`, `h1`,
  `h2` classes. Bangla runs ~15–30% longer: design for it (no fixed widths on buttons, chips or nav; let
  headings wrap; check the 390-px phone in Bangla especially).

### Look

Moss & Marigold, as on the current site and in the apps. Pine Ink `#10261F` dark bands (header, heroes,
closing CTA), Night `#0B1A15` footer, page canvas `#F4F6F1`, Sage `#E8ECE4` alternate bands, white cards
(radius 20–28, hairline `#E3E8DF`), text Pine Ink / Lichen `#4F5E57`, Frost `#F1F4EE` and `#C9D6CF` on dark,
Marigold `#F3B33D` (soft `#FBE7BC`) for the main call to action and highlights, Lilac `#C3B4F4` / `#ECE7FC`
only for Sense (AI), Persimmon `#C2441F` / `#F8E1D8` (text `#B23D1B`) for alerts and errors, Moss `#2F5A47` /
`#DBE8DF` for success and "verified". Display type Bricolage Grotesque, heavy and tight; mono labels DM Mono.
Generous whitespace; one idea per section; real photos. Icons: inline stroke SVG, 24 viewBox, 1.8–2.2 stroke,
`aria-hidden="true"`. No emoji, no gradient washes, no left-border cards.

Phone mock-ups of the app: `.phone` › `.scrn`, with a simplified, readable sketch of the real screen built in
HTML (e.g. Mishti's day ring, a record alert, a chat with Dr. Farhana). Keep them light; the live demo is the
real thing.

Photos (`src="/_blob/<id>"`; only these): hero-cat-woman `f9ec2c5de84725645e8ea22d492e9659` · hero-welcome
`01cd670765d35febda12388b7b7b40f9` · pet-mishti `18129d8f276174583fc863f2ba7eac9f` · pet-mishti-2
`58ed3bab44046e8185493339753e09f2` · pet-lalu `2649ccc4bfbed6ebcaac91a4d5b01dbd` · pet-lalu-2
`ee121890c48f41a5e931079c32dd5684` · pet-tia `b71b24622559f378a0442c2419918355` · species-rabbit
`5741c5a36352b74b2c3e475b8dd49bee` · species-fish `901f229963bcfa7a62f1bb5196f672f3` · species-reptile
`0043b57c937be0cbf77ed70d278888cc` · species-hamster `b497dc86c666fdf3954f28dd8ddfdc8c` · vet-farhana
`968e68712d535fe573d33b47946767bb` · vet-sadia `677d3a269ee8eb59e6f1588843fb214e` · vet-tanvir
`fdd9d93399732253d9ca35bb6fc6d81d` · vet-imran `9b8f27ba75efb197c640b9925d8dd200` · owner-nusrat
`69aae2325839de1bbad6641b897d77c4` · member-arif `650c69be6722caef0a8a2e79d551fec1` · vet-exam
`e6799ae1e13003df6a030deef12490dd` · clinic-stethoscope `97993d89d175064ec542bd9203bde77f` · delivery-rider
`cf5514dfd25bcf943f8e0ab11a7df8f1` · membership-hero `69689a28b32cc8e802cc3bd81cb178ee` · lifestyle-eating
`02c0ac1c049e1c8247104aa5d3e4a149` · play-scratch `6de13c95bce8970a991782b12761584a` · groom-brush
`fe95101f843d5e53d9bc516013e58758` · product-kibble `a5db5394ed7ef5852d63922840845fe9` · product-bed
`2ee7b9e244a08934444783905ad1517d` · product-scratcher `8c83ad46ac76d6fd306633c165aa554e` · product-treats
`54d330782cba31d9f770c0b52123029c` · product-dental-b `87999754119adae0ce868335f0477896` · product-firstaid
`0c9a572f0d6d82749fa44e5af7681052` · product-pills `7d0a6f58195087223118b080bcc71859` · product-supplement
`44cbe18df39ec93bd27148ea2756c131` · logo for dark `e1c3445b2e099767c52ff6dfd9cc645b` · logo for light
`180b32e0b5bada090ec0c557bd1e85a3` · app icon `2581d023454be54f54f08ea7a405a14e`.

### Forms (lead forms, contact, waitlist, newsletter)

- Real `<label class="lbl">` + `<input class="inp">` / `<select class="inp">` / `<textarea class="inp">`,
  `.hint` under a field, `.chp` / `.chp on` for choice chips. Required fields marked in the label.
- **Interactive states in `this.state`:** untouched → Submit tries → fields with problems get `class="inp bad"`,
  `aria-invalid="true"` and a `<p class="errt">` under them, plus a short summary at the top of the form
  (`role="alert"`); a valid submit shows a sending state (button disabled, spinner text) only if you can do it
  without timers — otherwise go straight to the **success panel** that replaces the form (what happens next,
  who calls and when, a reference like `LEAD-2611`, SMS or email confirmation, a way back). Pre-fill nothing.
- Spam protection, drawn: a hidden honeypot field (`position:absolute;left:-9999px`, `tabindex="-1"`,
  `autocomplete="off"`) and the line "We check every request by hand." No CAPTCHA images.
- Phone fields use the `+880` prefix; email fields `type="email"`; consent checkbox linking the Privacy policy.
- **Write `<option>`s out by hand**: an `<sc-for>` or `<sc-if>` inside `<select>` (like inside `<table>`) is
  dropped by the HTML parser.

## Facts (keep consistent with the apps)

- **Brand line:** "Gentle care for every pet." Pawly is for Bangladesh, Dhaka first. Payment: bKash, Nagad,
  cards (SSLCommerz); shop orders also cash on delivery. Delivery: Pawly Express in Dhaka.
- **Three apps:** **Pawly** (pet parents, iOS and Android); **Pawly Vet** — a *separate* app for BVC-verified
  vets and clinic staff, plus the vet web panel at vet.pawly.app (the current site's "vet mode in the same
  app" is wrong: fix it everywhere); **Pawly Seller** for pet shops, pharmacies and brands.
- **Pet parents:** Free = 1 active pet, routines and push reminders, health records and pet passport, shop.
  **Pet Plus ৳499/month or ৳4,990/year (2 months free)** = unlimited pets, Sense AI guidance, 2 chat consults a
  month, 10% member prices, household sharing, SMS reminders, auto-replenish. **15-day free trial** of Pet
  Plus, everything unlocked, no payment method; a reminder 2 days before it ends; then Free unless they pick
  Pet Plus. Sense explains why it suggests something and never diagnoses.
- **Vets:** only BVC-verified vets are shown. Vets set their own fees (৳300–৳5,000). Example: Dr. Farhana
  Rahman, feline medicine, 11 yrs, DVM (Bangladesh Agricultural University), BVC-04217, ★ 4.9 · 312 reviews,
  Pawly Partner Clinic, Road 27, Dhanmondi; chamber Sat–Thu 10:00–13:00, chat Sat–Thu 18:00–21:00; chat ৳800,
  clinic visit ৳1,200 (paid in the app; vaccines and medicines paid at the clinic). Free cancellation up to 12 h
  before a visit. Chats open at the booked time with the pet's records attached; the vet can switch to video;
  a digital prescription and follow-up after. Other vets: Dr. Tanvir Hossain (nutrition), Dr. Sadia Karim
  (behaviour), Dr. Imran Chowdhury (surgery and dental, same clinic).
- **Joining as a vet:** download Pawly Vet, phone code, BVC registration number and documents, Pawly's vet team
  checks the BVC register, **usually within 2 working days**; then set hours, fees and the public profile.
  Plans Independent Vet, Clinic Basic, Clinic Pro — **"Price to be set"**. Commission **15% (placeholder)**.
  Payouts every **Sunday** to bKash or bank (৳1,000 minimum, placeholder).
- **Sellers:** KYC with trade licence, NID and a payout account in the same name; pharmacies also need a DGDA
  drug licence; **most shops hear back the same day, always within 1 working day**. Commission **10% (12% toys
  and accessories) — placeholder**. Payouts every **Tuesday** (৳500 minimum, placeholder). Accept new orders
  within 30 minutes; Pawly Express pickup or own courier (Pathao, Steadfast, RedX); returns within 7 days of
  delivery. Example: Paws & Claws Pet Shop, Dhanmondi (owner Kamrul Hasan), ★ 4.7 · 186 reviews.
- **Story people (examples, not customers):** Nusrat Jahan (Dhanmondi) with Mishti (British Shorthair, 3 yrs
  8 mo, chicken allergy), Lalu (Beagle, 5 yrs) and Tia (budgie, 2 yrs); household member Arif Hasan. Mishti's
  day: 07:30 breakfast, 10:00 fresh water, 12:00 play, 18:30 dinner, 21:00 dental gel, 22:30 litter. Her
  rabies booster: Sat 5 Dec 10:30 with Dr. Farhana. Her chat consult for red gums: early gingivitis, dental
  gel, re-check Sun 3 Jan 2027.
- **Referrals:** the friend gets **30 days of Pet Plus free**; the inviter gets **৳200 Pawly credit** when the
  friend pays within 30 days. **Promo example:** PLUSWINTER, 20% off the first year of Pet Plus yearly
  (৳4,990 → ৳3,992), Sun 15 Nov – Thu 31 Dec 2026.
- **Content:** "Winter care for cats — Cold floors and dry air: five small habits that keep cats comfortable
  this winter." Help centre topics: Consults, Membership, Orders, Pet care (plus Getting started, Account and
  privacy, For vets, For sellers). Legal: Privacy policy v2.1 (goes live Tue 15 Dec 2026), Terms of use v3.2
  (since Sun 1 Nov 2026), Refund policy v1.4 (since Sun 1 Nov 2026). Paths: `/`, `/features`, `/pets`,
  `/stories`, `/app`, `/business` (vets and clinics), `/sellers`, `/pricing`, `/blog`, `/help`, `/about`,
  `/contact`, `/download`, `/privacy`, `/terms`, `/refunds`, `/vets` (directory); Bangla under `/bn/…`.
- **Support:** WhatsApp and chat Sat–Thu 09:00–21:00, Friday 15:00–21:00; support@pawly.app (help),
  hello@pawly.app (general and press). Phone and office address are not decided: write `+880 [support number]`
  and `[Office address], Dhaka`.
- **No invented numbers or praise:** no user counts, ratings for Pawly itself, press logos, awards or
  testimonials. Stories are labelled as examples. Missing facts are bracketed placeholders like
  `[Price to be set]`, `[Name]`. Legal pages carry a visible "Draft for design — final text from KAN-112,
  reviewed by a lawyer" note.
- Dates like `Sat 5 Dec`, times 24-hour, money `৳1,200` (Bangla `৳১,২০০`).

## Ownership and checks

Each group owns only its artboards (`design/dc/Web*.dc.html` listed above). Don't edit the template, other
artboards, `scripts/`, `src/` or this brief; put suggestions in your report. Don't run git, start servers or
use a browser.

Before you finish:

1. `node scripts/convert-dc.mjs` — no warnings for your files.
2. Every `href="X.dc.html"` points at an artboard in the table above or one of the app screens listed.
3. Both languages complete: switch `lang` mentally through every section; no English left in `bn`, no
   missing keys (a missing key renders empty).
4. No fixed widths that break at 390 px; no inline style that a container query needs to change.
5. Report: what each page contains, assumptions and placeholders, and any Bangla line you were unsure of.

## Status and known gaps (Mon 7 Dec 2026)

Done: 24 artboards (23 pages and the components sheet), each one responsive file with English and Bangla.
In the prototype they open in a desktop (1440), tablet (834) or phone (390) browser with an English /
বাংলা switch; `/screens` shows each page as Desktop, Tablet, Phone and Phone · বাংলা side by side. An
overflow check resized every page through 14 widths from 1440 to 360 px in both languages: nothing sticks
out sideways. Also on the Pawly Business Website design canvas, where each page has a row of desktop,
tablet, phone and Bangla phone boards (boards over 8,000 px are split into parts).

Open for design QA (KAN-101), copy (KAN-158), Bangla (KAN-165) and legal (KAN-112):

- **Bangla is a first draft.** Each group listed the lines it was unsure of (e.g. বাজরিগার for budgie,
  পোষা প্রাণীর অভিভাবক for pet parents, অটো-রিপ্লেনিশ / অটো-অর্ডার for auto-replenish — not yet
  consistent across pages, ফ্রি vs Free). Codes and IDs stay in Latin digits (BVC-04217, PWL-20517,
  NUSRAT-7Q4K, the microchip number).
- **App sketches in Bangla:** on the Bangla pages the small phone sketches show Bangla text, but the apps
  are English only. Decide whether sketches stay English on `/bn`.
- **Placeholders:** support phone, office address, team names and photos, careers email, press kit, store
  listing links, minimum Android and iOS versions, QR codes (drawn, not scannable), vet and clinic plan
  prices, commissions (vets 15%, sellers 10% / 12%) and payout minimums (৳1,000 / ৳500; the help answers
  show them without brackets).
- **Invented for the design:** help-topic article counts, blog titles beyond "Winter care for cats" and all
  read times, starter routines for species other than cats, the review texts on the vet's public page, the
  fees and next free times of Dr. Mahfuz Rahman and Dr. Tahsin Ahmed in the directory, and story times not
  in the facts above.
- **Legal pages:** draft wording only; many specifics are marked `[to be confirmed]` (refund times, minimum
  age, data retention, liability cap, company name, courts). The Consumer Rights Protection Act 2009 and the
  Directorate of National Consumer Rights Protection are named and need a lawyer's check. Refund rules come
  from the app screens (vet no-show = full refund, clinic request confirmed within 2 h, returns answered
  within 48 h).
- **Data conflicts resolved one way:** vet ratings follow the pet-parent app, not AdminVetQueue; Dr. Imran
  sits at Pawly Partner Clinic (VetsMap puts him on Mirpur Rd); "Free users pay per consult" and "no
  monthly fee for sellers" are inferences; the campaign FAQ states a 7-day Pet Plus refund window and the
  referral page uses AdminPlans' limits (10 rewards a year, credit lasts 6 months).
- **Directory:** no listed vet covers birds and exotics or dermatology yet, so those filters show the
  no-results state.
- **Prototype-only:** blog pages 2 and 3 repeat page 1; the Download page's Android / iPhone switch stands in
  for platform detection; WhatsApp links go to `https://wa.me/` until the number exists; the 404 page still
  needs wiring as the catch-all route (KAN-157).
