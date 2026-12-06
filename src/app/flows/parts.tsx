import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { Wireframe } from '@/flows/Wireframe';
import type { Device, OpenQuestion, ScreenNode } from '@/flows/types';
import s from './flows.module.css';

/** "Why it matters", then either the decision or what the wireframes assume. */
export function QuestionDetail({ q }: { q: OpenQuestion }) {
  return (
    <>
      <p className={s.qWhy}>
        <strong>Why it matters:</strong> {q.why}
      </p>
      {q.decision ? (
        <p className={s.qDecision}>
          <strong>Decided:</strong> {q.decision.answer}{' '}
          <span>
            ({q.decision.by}, {q.decision.date})
          </span>
        </p>
      ) : (
        q.proposal && (
          <p className={s.qProposal}>
            <strong>Wireframes assume:</strong> {q.proposal}
          </p>
        )
      )}
    </>
  );
}

export function FlowsHeader() {
  return (
    <header className={s.top}>
      <Link href="/" className={s.brand} aria-label="Pawly home">
        <Logo height={28} />
      </Link>
      <span className={s.topTitle}>User flows</span>
      <nav className={s.topLinks} aria-label="Site">
        <Link href="/flows">All flows</Link>
        <Link href="/flows/questions">Open questions</Link>
        <Link href="/design-system">Design system</Link>
        <Link href="/prototype/today" className={s.topCta}>
          Hi-fi prototype
        </Link>
      </nav>
    </header>
  );
}

/** Static, scaled-down wireframe of one screen. */
export function Thumb({ screen, device, width, height }: { screen: ScreenNode; device: Device; width: number; height: number }) {
  const natural = device === 'desktop' ? 1200 : 380;
  const scale = (width - 24) / natural;
  return (
    <div className={s.shotFrame} style={{ height }} aria-hidden="true">
      <div className={s.thumbInner} style={{ width: natural, transform: `translateX(-50%) scale(${scale})`, padding: device === 'phone' ? 10 : 0 }}>
        <Wireframe screen={screen} device={device} />
      </div>
    </div>
  );
}
