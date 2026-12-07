import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { FramedScreen, ScreenThumb } from '@/components/ScreenThumb';
import { ScaleToFit } from '@/components/ScaleToFit';
import { ScreenView } from '@/proto/ScreenView';
import { APPS, FLOWS, ORDER, SCREENS, TOUR, isDesktopScreen, isWebScreen, toSlug } from '@/proto/registry';
import s from './page.module.css';

const FEATURES = [
  {
    screen: 'Today',
    eyebrow: 'Dashboard',
    title: 'Every day, on record',
    body: 'Pick any date to see that day’s record. Alerts flag what was missed, a big “Add routine” button sits right on the homepage, and the daily log drawer holds every moment — missed ones get a 😿.',
    points: ['Date-based records and record alerts', 'A 24-hour care ring shared by the household'],
  },
  {
    screen: 'Trial',
    eyebrow: 'Free trial',
    title: '15 days, everything unlocked',
    body: 'One welcome screen, an optional learning tour, then a free trial with every feature on. The subscription page explains what happens on day 15 before anyone signs up.',
    points: ['Sign-up with email OTP, phone, username and captcha', 'Country and state captured for vet services'],
  },
  {
    screen: 'Passport',
    eyebrow: 'Pet profile',
    title: 'A passport any vet can trust',
    body: 'Identity, microchip, vitals and vaccines shown as stamps. A dose that’s coming due turns persimmon, and one tap shares the passport before a consult.',
    points: ['Built during a four-step onboarding', 'Vaccine cards are scanned, not typed'],
  },
  {
    screen: 'SenseChat',
    eyebrow: 'Sense · AI',
    title: 'AI that shows its working',
    body: 'Every Sense suggestion says why — “Passport › Health stamps” — and offers one clear next step. Lilac is reserved for AI, so it’s never confused with a vet’s advice.',
    points: ['Answers grounded in the pet’s own records', 'Local questions too: “What about ilish?”'],
  },
  {
    screen: 'Live',
    eyebrow: 'Live vets',
    title: 'A vet in minutes, included in Pet Plus',
    body: 'Book a clinic visit priced in ৳ or start a chat consult, and the vet can switch to video for a closer look. Her notes become routine tasks and a shopping list while you talk.',
    points: ['Passport and journal shared automatically', 'Prescription, plan and follow-up after the consult'],
  },
  {
    screen: 'Product',
    eyebrow: 'Shop',
    title: 'A shop that knows what she eats',
    body: 'Running-low alerts come from the meal log, and every product is checked against the pet’s age, allergies and weight before you buy.',
    points: ['Auto-replenish timed to real portions', 'Member prices with Pet Plus'],
  },
  {
    screen: 'Checkout',
    eyebrow: 'Made for Bangladesh',
    title: 'Pay the way people actually pay',
    body: 'A +880 phone number on every account, prices in ৳, bKash, Nagad, card or cash on delivery, and Dhaka delivery slots.',
    points: ['Bangladeshi names, places and vets', 'Member prices with Pet Plus, all in Taka (৳)'],
  },
];

const BUSINESS_SITE = 'https://pawly-phi-inky.vercel.app/';

/** Everything that is live, for the team and stakeholders. */
const LIVE: { title: string; ticket: string; body: string; href: string; label: string; external?: boolean; highlight?: boolean }[] = [
  {
    title: 'Pawly website',
    ticket: 'KAN-100',
    body: 'The final design of the public website: 23 pages and a components sheet, each on desktop, tablet and phone, in English and Bangla.',
    href: '/prototype/web-home',
    label: 'Open the website design',
    highlight: true,
  },
  {
    title: 'Business site (current)',
    ticket: 'KAN-92',
    body: 'The site that is live today. KAN-157 brings the KAN-100 designs to it.',
    href: BUSINESS_SITE,
    label: 'pawly-phi-inky.vercel.app',
    external: true,
  },
  {
    title: 'Pawly app',
    ticket: 'KAN-96',
    body: 'The pet-parent app: every screen clickable, each in its default, empty, loading and error state.',
    href: '/prototype/welcome',
    label: 'Open the prototype',
  },
  {
    title: 'Pawly Vet app',
    ticket: 'KAN-97',
    body: 'The separate app for verified vets and clinic staff: today, consults, prescriptions, patients, schedule and earnings.',
    href: '/prototype/vet-home',
    label: 'Open the vet prototype',
  },
  {
    title: 'Pawly Seller app',
    ticket: 'KAN-98',
    body: 'The app for pet shops and brands: KYC, products in under two minutes, orders through every backend state, payouts and reports.',
    href: '/prototype/seller-home',
    label: 'Open the seller prototype',
  },
  {
    title: 'Pawly Admin Panel',
    ticket: 'KAN-99',
    body: 'The desktop web panel for Pawly’s team: dashboard, approval queues, orders, payouts, content and support. Every table searches, filters, sorts, pages and exports.',
    href: '/prototype/admin-dashboard',
    label: 'Open the admin panel',
  },
  {
    title: 'Pawly Vet web panel',
    ticket: 'KAN-99',
    body: 'The consulting-room desk for vets and clinics on a laptop: today’s overview, weekly hours, patients, live consults and the public profile.',
    href: '/prototype/vet-web-overview',
    label: 'Open the vet web panel',
  },
  {
    title: 'UX research',
    ticket: 'KAN-205',
    body: 'The usability-test kit for all three apps: screeners, scripts, an English and Bangla wording survey, a session log, and the pre-test checks with fixes.',
    href: '/research',
    label: 'Open the research kit',
  },
  {
    title: 'Store assets',
    ticket: 'KAN-206',
    body: 'Screenshots, icons, feature graphics and preview videos for the three apps, in English and Bangla, exported at the exact sizes the App Store and Google Play ask for.',
    href: '/store',
    label: 'Open the store assets',
  },
  {
    title: 'Marketing kit',
    ticket: 'KAN-207',
    body: 'Social posts, display ads, waitlist and launch banners, leaflets, one-pagers and business cards in English and Bangla, editable here and exported for Figma, Canva and print.',
    href: '/marketing',
    label: 'Open the marketing kit',
  },
  {
    title: 'Messages',
    ticket: 'KAN-208',
    body: 'Email templates, SMS and push wording in English and Bangla with live character checks, and inbox item styles, bundled for the notification providers.',
    href: '/messages',
    label: 'Open the messages',
  },
  {
    title: 'Screen states',
    ticket: 'KAN-96 – KAN-100',
    body: 'Every app and panel screen in all four states, and every website page on desktop, tablet and phone in English and Bangla, side by side.',
    href: '/screens',
    label: 'See all states',
  },
  {
    title: 'User flows',
    ticket: 'KAN-95',
    body: 'Every core journey as a flow diagram, lo-fi wireframes and a clickable prototype, with the open questions per ticket.',
    href: '/flows',
    label: 'Open the flows',
  },
  {
    title: 'Design system',
    ticket: 'KAN-94',
    body: 'Moss & Marigold: tokens, type, icons, illustrations and components, with downloads for the app and web teams.',
    href: '/design-system',
    label: 'Open the design system',
  },
];

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function Home() {
  return (
    <div className={s.page}>
      <header className={s.nav}>
        <Link href="/" className={s.brand} aria-label="Pawly home">
          <Logo height={32} />
        </Link>
        <nav className={s.navLinks} aria-label="Sections">
          <a href="#features">Features</a>
          <a href="#flows">All screens</a>
          <Link href="/screens">Screen states</Link>
          <Link href="/flows">User flows</Link>
          <Link href="/design-system">Design system</Link>
          <Link href="/prototype/web-home">Website</Link>
          <a href={BUSINESS_SITE} target="_blank" rel="noreferrer">
            Business site ↗
          </a>
        </nav>
        <Link href="/prototype/today" className={s.navCta}>
          Open prototype
        </Link>
      </header>

      <section className={s.hero}>
        <div className={s.heroText}>
          <p className={s.eyebrow}>Product prototype · Bangladesh · v0.3</p>
          <h1 className={s.heroTitle}>
            Gentle care for every pet, <span className={s.heroAccent}>from paws to fins.</span>
          </h1>
          <p className={s.heroLead}>
            Pawly brings daily routines, record alerts, lifetime health records, AI guidance, trusted vets and a pet shop into one calm app — free
            for 15 days. Every screen below is clickable.
          </p>
          <div className={s.heroActions}>
            <Link href="/prototype/welcome?tour=1" className={s.btnPrimary}>
              Start the guided demo <Arrow />
            </Link>
            <Link href="/prototype/welcome" className={s.btnGhost}>
              Explore freely
            </Link>
          </div>
          <dl className={s.stats}>
            <div>
              <dt>{ORDER.length}</dt>
              <dd>screens</dd>
            </div>
            <div>
              <dt>{FLOWS.length}</dt>
              <dd>flows</dd>
            </div>
            <div>
              <dt>{TOUR.length}</dt>
              <dd>tour steps</dd>
            </div>
            <div>
              <dt>৳</dt>
              <dd>BDT prices</dd>
            </div>
          </dl>
        </div>
        <div className={s.heroPhones}>
          <Link href="/prototype/passport" className={s.heroBack} aria-label="Open the pet passport screen">
            <FramedScreen name="Passport" className={s.sizeBack} />
          </Link>
          <Link href="/prototype/today" className={s.heroFront} aria-label="Open the Today screen">
            <FramedScreen name="Today" className={s.sizeFront} />
          </Link>
        </div>
      </section>

      <section className={s.live} aria-labelledby="live-title">
        <h2 id="live-title" className={s.liveTitle}>
          Everything that’s live
        </h2>
        <div className={s.liveGrid}>
          {LIVE.map((l) => {
            const inner = (
              <>
                <span className={s.liveTicket}>{l.ticket}</span>
                <span className={s.liveName}>{l.title}</span>
                <span className={s.liveBody}>{l.body}</span>
                <span className={l.external ? s.liveUrl : s.liveLink}>
                  {l.label} {l.external ? '↗' : <Arrow />}
                </span>
              </>
            );
            return l.external ? (
              <a key={l.title} href={l.href} target="_blank" rel="noreferrer" className={l.highlight ? s.liveCardOn : s.liveCard}>
                {inner}
              </a>
            ) : (
              <Link key={l.title} href={l.href} className={s.liveCard}>
                {inner}
              </Link>
            );
          })}
        </div>
      </section>

      <section className={s.how} aria-label="How to demo">
        <div className={s.howCard}>
          <span className={s.howNum}>01</span>
          <h2>Guided tour</h2>
          <p>A {TOUR.length}-step story with captions: Nusrat signs up, cares for Mishti, books a vet, joins a live consult and pays with bKash.</p>
        </div>
        <div className={s.howCard}>
          <span className={s.howNum}>02</span>
          <h2>Free explore</h2>
          <p>Every screen in a sidebar, grouped by flow. Use ← → to step through, or tap through the app like a real user.</p>
        </div>
        <div className={s.howCard}>
          <span className={s.howNum}>03</span>
          <h2>Present mode</h2>
          <p>
            <kbd>P</kbd> hides everything but the phone, <kbd>F</kbd> goes fullscreen, <kbd>H</kbd> highlights what’s tappable. Works on a phone too.
          </p>
        </div>
        <div className={s.howCard}>
          <span className={s.howNum}>04</span>
          <h2>Inspect CSS</h2>
          <p>
            For developers: press <kbd>I</kbd>, click any element and read its exact CSS — sizes, spacing, colours with token names, type. Hover
            another element to measure the gap, then copy the CSS.
          </p>
        </div>
      </section>

      <section id="features" className={s.features}>
        {FEATURES.map((f, i) => (
          <article key={f.screen} className={s.feature} data-flip={i % 2 === 1 ? '' : undefined}>
            <Link href={`/prototype/${toSlug(f.screen)}`} className={s.featurePhone} aria-label={`Open ${SCREENS[f.screen].title} in the prototype`}>
              <FramedScreen name={f.screen} className={s.sizeFeature} />
            </Link>
            <div className={s.featureText}>
              <p className={s.eyebrowDark}>{f.eyebrow}</p>
              <h2 className={s.featureTitle}>{f.title}</h2>
              <p className={s.featureBody}>{f.body}</p>
              <ul className={s.points}>
                {f.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <Link href={`/prototype/${toSlug(f.screen)}`} className={s.textLink}>
                Open in prototype <Arrow />
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section id="flows" className={s.flows}>
        <div className={s.sectionHead}>
          <p className={s.eyebrowDark}>All screens</p>
          <h2 className={s.sectionTitle}>
            Three apps, two web panels, the website, {FLOWS.length} flows, {ORDER.length} screens
          </h2>
        </div>
        {FLOWS.map((f, i) => (
          <div key={f.id} className={s.flow}>
            {(i === 0 || (FLOWS[i - 1].app ?? 'parent') !== (f.app ?? 'parent')) && (
              <p className={s.appHead}>
                <strong>{APPS[f.app ?? 'parent'].title}</strong> {APPS[f.app ?? 'parent'].blurb}
              </p>
            )}
            <div className={s.flowHead}>
              <div>
                <h3 className={s.flowTitle}>{f.title}</h3>
                <p className={s.flowBlurb}>{f.blurb}</p>
              </div>
              <Link href={`/prototype/${toSlug(f.screens[0])}`} className={s.textLink}>
                Play this flow <Arrow />
              </Link>
            </div>
            <div className={s.thumbRow}>
              {f.screens.map((n) => (
                <div key={n} className={s.thumbCard}>
                  {isDesktopScreen(n) || isWebScreen(n) ? <ScreenThumb name={n} zoom={0.21} desktop /> : <ScreenThumb name={n} zoom={0.36} />}
                  <p className={s.thumbLabel}>
                    <span>{String(ORDER.indexOf(n) + 1).padStart(2, '0')}</span> {SCREENS[n].title}
                  </p>
                  <Link href={`/prototype/${toSlug(n)}`} className={s.thumbLink} aria-label={`Open ${SCREENS[n].title}`} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section id="design" className={s.design}>
        <div className={s.sectionHead}>
          <p className={s.eyebrowLight}>Design language</p>
          <h2 className={s.sectionTitleLight}>Moss &amp; Marigold</h2>
          <p className={s.designLead}>
            Pine ink and sage for calm, marigold for care moments, lilac only for AI, persimmon only when something is overdue. Bricolage Grotesque
            for names and numbers, Instrument Sans for reading, DM Mono for records.
          </p>
        </div>
        <div className={s.board} inert>
          <ScaleToFit width={2270} height={844}>
            <ScreenView name="Main" mode="static" />
          </ScaleToFit>
        </div>
        <div className={s.sectionHead}>
          <Link href="/design-system" className={s.btnPrimary} style={{ marginTop: 28 }}>
            Open the full design system <Arrow />
          </Link>
        </div>
      </section>

      <footer className={s.footer}>
        <p>
          <strong>Pawly</strong> — concept prototype. Names, prices and data are samples. Photos from Unsplash (free licence); people shown are
          stock models standing in for personas.
        </p>
        <Link href="/prototype/welcome?tour=1" className={s.btnPrimary}>
          Start the guided demo <Arrow />
        </Link>
      </footer>
    </div>
  );
}
