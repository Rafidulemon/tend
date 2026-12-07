import Link from 'next/link';
import type { ReactNode } from 'react';
import { Logo } from '@/components/Logo';
import d from './doc.module.css';

/** The launch-kit pages (UI Design epic KAN-88, last four stories). */
export const KIT_PAGES = [
  { href: '/research', label: 'UX research', ticket: 'KAN-205' },
  { href: '/store', label: 'Store assets', ticket: 'KAN-206' },
  { href: '/marketing', label: 'Marketing kit', ticket: 'KAN-207' },
  { href: '/messages', label: 'Messages', ticket: 'KAN-208' },
] as const;

export type KitHref = (typeof KIT_PAGES)[number]['href'];

/** Page frame shared by /research, /store, /marketing and /messages. */
export function DocShell({
  current,
  sections,
  children,
}: {
  current: KitHref;
  sections: readonly (readonly [id: string, label: string])[];
  children: ReactNode;
}) {
  const page = KIT_PAGES.find((p) => p.href === current);
  return (
    <div className={d.page}>
      <a href="#main" className={d.skip}>
        Skip to content
      </a>
      <header className={d.top}>
        <Link href="/" className={d.brand} aria-label="Pawly prototype home">
          <Logo on="dark" height={26} />
        </Link>
        <span className={d.topTitle}>
          {page?.ticket} · {page?.label}
        </span>
        <nav className={d.topLinks} aria-label="Launch kit">
          {KIT_PAGES.map((p) => (
            <Link key={p.href} href={p.href} aria-current={p.href === current ? 'page' : undefined} className={p.href === current ? d.topOn : undefined}>
              {p.label}
            </Link>
          ))}
          <Link href="/design-system">Design system</Link>
        </nav>
      </header>
      <div className={d.layout}>
        <nav className={d.toc} aria-label="On this page">
          <p className={d.tocTitle}>On this page</p>
          <ul>
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <main id="main" className={d.main}>
          {children}
        </main>
      </div>
    </div>
  );
}

export function Hero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section id="overview" className={d.hero}>
      <p className={d.eyebrowLight}>{eyebrow}</p>
      <h1 className={d.h1}>{title}</h1>
      {children}
    </section>
  );
}

export function Section({
  id,
  eyebrow,
  title,
  lead,
  children,
  tone = 'white',
}: {
  id: string;
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
  tone?: 'white' | 'sage' | 'dark';
}) {
  return (
    <section id={id} className={tone === 'dark' ? d.sectionDark : tone === 'sage' ? d.sectionSage : d.section}>
      {eyebrow && <p className={d.eyebrow}>{eyebrow}</p>}
      <h2 className={d.h2}>{title}</h2>
      {lead && <div className={d.lead}>{lead}</div>}
      {children}
    </section>
  );
}

/** A small "decided / open / placeholder" note. */
export function Callout({ tone = 'info', title, children }: { tone?: 'info' | 'open' | 'done'; title: string; children: ReactNode }) {
  return (
    <div className={tone === 'open' ? d.calloutOpen : tone === 'done' ? d.calloutDone : d.callout}>
      <strong>{title}</strong>
      <div>{children}</div>
    </div>
  );
}
