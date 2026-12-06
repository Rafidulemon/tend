'use client';

import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Logo } from '@/components/Logo';
import { FRAME_H, FRAME_W, PhoneFrame } from '@/components/PhoneFrame';
import { FLOWS, ORDER, SCREENS, TOUR, bySlug, flowOf, toSlug } from './registry';
import { ScreenView } from './ScreenView';
import { InspectPanel, useInspector } from './Inspector';
import s from './Player.module.css';

const INTERACTIVE = 'a,button,input,label,select,textarea,[role="switch"],[role="radio"],[role="tab"],[role="checkbox"]';
const pad2 = (n: number) => String(n).padStart(2, '0');

const Chevron = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
);

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.();
}

export function Player() {
  const params = useParams<{ screen?: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const name = bySlug[params?.screen ?? ''] ?? 'Welcome';
  const meta = SCREENS[name];
  const flow = flowOf(name);
  const index = ORDER.indexOf(name);

  // ?tour=1 starts the guided tour, ?present=1 starts in presentation mode.
  // Safe to read on the first client render: until the viewport is measured the
  // player renders the same empty stage on the server and the client.
  const [startFlags] = useState(() => {
    if (typeof window === 'undefined') return { tour: false, present: false };
    const q = new URLSearchParams(window.location.search);
    return { tour: q.has('tour'), present: q.has('present') };
  });
  const [presenting, setPresenting] = useState(startFlags.present);
  const [hotspots, setHotspots] = useState(false);
  const [flash, setFlash] = useState(false);
  const [tour, setTour] = useState(() => {
    if (!startFlags.tour) return { active: false, step: 0 };
    const at = TOUR.findIndex((t) => t.screen === name);
    return { active: true, step: at >= 0 ? at : 0 };
  });
  const [lastName, setLastName] = useState(name);
  const [view, setView] = useState({ compact: false, medium: false, scale: 1, ready: false });
  const [drawer, setDrawer] = useState(false);
  const [inspect, setInspect] = useState(false);
  const inspecting = inspect && !presenting && !view.compact;
  const { ref: inspectRef, overlay: inspectOverlay, info: inspectInfo, select: inspectSelect, clear: inspectClear } = useInspector(
    inspecting,
    view.scale,
  );
  const toggleInspect = useCallback(() => {
    setInspect((v) => !v);
    setPresenting(false);
    setHotspots(false);
  }, []);
  const stageRef = useRef<HTMLDivElement>(null);
  const flashTimer = useRef<number | undefined>(undefined);

  const go = useCallback((n: string) => router.push(`/prototype/${toSlug(n)}`, { scroll: false }), [router]);

  // Fit the phone to the available space.
  useLayoutEffect(() => {
    const measure = () => {
      const compact = window.innerWidth < 760;
      const medium = !compact && window.innerWidth < 1180;
      if (compact) {
        const reserve = 56 + (tour.active ? 52 : 0);
        const sc = Math.min(window.innerWidth / 390, (window.innerHeight - reserve) / 844);
        setView({ compact, medium, scale: Math.min(sc, 1.3), ready: true });
        return;
      }
      const el = stageRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const h = el ? el.clientHeight : window.innerHeight;
      const reserve = presenting ? 48 : 120;
      const sc = Math.min(1, (w - 48) / FRAME_W, (h - reserve) / FRAME_H);
      setView({ compact, medium, scale: Math.max(0.3, sc), ready: true });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [presenting, view.compact, view.medium, view.ready, tour.active]);

  // After a ?tour / ?present start: tidy the URL, and jump to the tour's first
  // screen if the link pointed somewhere off the tour path.
  useEffect(() => {
    if (!startFlags.tour && !startFlags.present) return;
    if (startFlags.tour && !TOUR.some((t) => t.screen === name)) go(TOUR[0].screen);
    else router.replace(pathname, { scroll: false });
    // Runs once on first load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.title = `${meta.title} · Pawly prototype`;
  }, [meta.title]);

  // When the screen changes (sidebar, keys, or tapping inside the phone):
  // close the drawer and keep the tour in step with where the presenter went.
  if (lastName !== name) {
    setLastName(name);
    setDrawer(false);
    setTour((t) => {
      if (!t.active || TOUR[t.step]?.screen === name) return t;
      const fwd = TOUR.findIndex((st, i) => i > t.step && st.screen === name);
      if (fwd >= 0) return { ...t, step: fwd };
      const any = TOUR.findIndex((st) => st.screen === name);
      return any >= 0 ? { ...t, step: any } : t;
    });
  }

  const offPath = tour.active && TOUR[tour.step]?.screen !== name;

  const startTour = useCallback(() => {
    setTour({ active: true, step: 0 });
    go(TOUR[0].screen);
  }, [go]);
  const endTour = useCallback(() => setTour({ active: false, step: 0 }), []);
  const stepTo = useCallback(
    (i: number) => {
      const c = Math.max(0, Math.min(TOUR.length - 1, i));
      setTour({ active: true, step: c });
      go(TOUR[c].screen);
    },
    [go],
  );

  const next = useCallback(() => {
    if (tour.active) {
      if (offPath) go(TOUR[tour.step].screen);
      else if (tour.step >= TOUR.length - 1) endTour();
      else stepTo(tour.step + 1);
      return;
    }
    go(ORDER[(index + 1) % ORDER.length]);
  }, [tour, offPath, index, go, endTour, stepTo]);

  const prev = useCallback(() => {
    if (tour.active) {
      if (offPath) go(TOUR[tour.step].screen);
      else if (tour.step > 0) stepTo(tour.step - 1);
      return;
    }
    go(ORDER[(index - 1 + ORDER.length) % ORDER.length]);
  }, [tour, offPath, index, go, stepTo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if (k === 'h') setHotspots((v) => !v);
      else if (k === 'p') setPresenting((v) => !v);
      else if (k === 'f') toggleFullscreen();
      else if (k === 't') (tour.active ? endTour : startTour)();
      else if (k === 'i') toggleInspect();
      else if (e.key === 'Escape') {
        setPresenting(false);
        setDrawer(false);
        inspectClear();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, tour.active, startTour, endTour, toggleInspect, inspectClear]);

  // Tapping a non-interactive spot flashes everything that is clickable.
  const onCapture = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    setFlash(true);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(false), 750);
  };

  const step = TOUR[tour.step];
  const isLast = tour.step === TOUR.length - 1;

  const screen = (
    <div
      key={name}
      ref={inspectRef}
      className={`${s.screenIn} ${!inspecting && (hotspots || flash) ? s.hot : ''} ${inspecting ? s.inspecting : ''}`}
      onClickCapture={inspecting ? undefined : onCapture}
    >
      <ScreenView name={name} />
      {inspectOverlay}
    </div>
  );

  const tourCard = (floating: boolean) => (
    <div className={floating ? s.tourFloat : s.tourCard}>
      <div className={s.tourHead}>
        <span>Guided tour</span>
        <span>
          {tour.step + 1} / {TOUR.length}
        </span>
      </div>
      <div className={s.progress}>
        <div style={{ width: `${((tour.step + 1) / TOUR.length) * 100}%` }} />
      </div>
      <h2 className={s.tourTitle}>{step.title}</h2>
      <p className={s.tourText}>{step.caption}</p>
      {offPath && <p className={s.offPath}>You’ve stepped off the tour path. “Resume” brings you back.</p>}
      <div className={s.tourActions}>
        <button type="button" className={s.ghostBtn} onClick={prev} disabled={tour.step === 0 && !offPath}>
          Back
        </button>
        <button type="button" className={s.primaryBtn} onClick={next}>
          {offPath ? 'Resume' : isLast ? 'Finish' : 'Next'}
          <Chevron dir="right" />
        </button>
      </div>
      <button type="button" className={s.textBtn} onClick={endTour}>
        End tour
      </button>
    </div>
  );

  // Until the viewport is measured, show an empty stage instead of guessing a layout.
  if (!view.ready) {
    return <div className={s.boot} ref={stageRef} />;
  }

  if (view.compact) {
    return (
      <div className={s.compact}>
        <header className={s.cbar}>
          <Link href="/" className={s.cbrand} aria-label="Pawly home">
            <Logo height={24} />
          </Link>
          <button type="button" className={s.cround} onClick={prev} aria-label="Previous screen">
            <Chevron dir="left" />
          </button>
          <span className={s.ctitle}>
            <span className={s.cnum}>{pad2(index + 1)}</span> {meta.title}
          </span>
          <button type="button" className={s.cround} onClick={next} aria-label="Next screen">
            <Chevron dir="right" />
          </button>
          <button type="button" className={tour.active ? s.ctourOn : s.ctour} onClick={tour.active ? endTour : startTour}>
            {tour.active ? 'End' : 'Tour'}
          </button>
        </header>
        {tour.active && (
          <div className={s.cstep}>
            <span className={s.cstepNum}>
              {tour.step + 1}/{TOUR.length}
            </span>
            <span className={s.cstepTitle}>{offPath ? 'Off the tour path' : step.title}</span>
            <button type="button" className={s.cstepNext} onClick={next}>
              {offPath ? 'Resume' : isLast ? 'Finish' : 'Next'}
            </button>
          </div>
        )}
        <div className={s.cstage} ref={stageRef}>
          <div style={{ width: 390 * view.scale, height: 844 * view.scale }}>
            <div style={{ width: 390, height: 844, transform: `scale(${view.scale})`, transformOrigin: '0 0' }}>{screen}</div>
          </div>
        </div>
      </div>
    );
  }

  const showSidebar = !presenting && (!view.medium || drawer);

  return (
    <div className={s.shell} data-presenting={presenting ? '' : undefined} data-medium={view.medium ? '' : undefined}>
      {showSidebar && view.medium && <button type="button" className={s.backdrop} aria-label="Close screen list" onClick={() => setDrawer(false)} />}
      {showSidebar && (
        <aside className={view.medium ? `${s.sidebar} ${s.drawer}` : s.sidebar}>
          <Link href="/" className={s.brand} aria-label="Pawly home">
            <Logo height={34} />
          </Link>
          <p className={s.brandSub}>
            Clickable prototype · {ORDER.length} screens ·{' '}
            <Link href="/design-system" className={s.brandLink}>
              Design system
            </Link>{' '}
            ·{' '}
            <Link href="/flows" className={s.brandLink}>
              Flows
            </Link>
          </p>
          <button type="button" className={tour.active ? s.tourToggleOn : s.tourToggle} onClick={tour.active ? endTour : startTour}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {tour.active ? <rect x="6" y="6" width="12" height="12" rx="2" /> : <path d="M8 5.5v13l11-6.5z" />}
            </svg>
            {tour.active ? 'End guided tour' : 'Start guided tour'}
          </button>
          <nav aria-label="Screens" className={s.navWrap}>
            {FLOWS.map((f) => (
              <div key={f.id} className={s.flow}>
                <p className={s.flowTitle}>{f.title}</p>
                <ul className={s.navList}>
                  {f.screens.map((n) => (
                    <li key={n}>
                      <Link
                        href={`/prototype/${toSlug(n)}`}
                        scroll={false}
                        className={n === name ? s.navOn : s.nav}
                        aria-current={n === name ? 'page' : undefined}
                      >
                        <span className={s.navNum}>{pad2(ORDER.indexOf(n) + 1)}</span>
                        {SCREENS[n].title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <dl className={s.keys}>
            <div><dt>← →</dt><dd>Screens / tour steps</dd></div>
            <div><dt>H</dt><dd>Show hotspots</dd></div>
            <div><dt>P</dt><dd>Present mode</dd></div>
            <div><dt>F</dt><dd>Fullscreen</dd></div>
            <div><dt>T</dt><dd>Guided tour</dd></div>
            <div><dt>I</dt><dd>Inspect CSS</dd></div>
          </dl>
        </aside>
      )}

      <main className={s.stage} ref={stageRef}>
        <div className={s.toolbar}>
          {(presenting || view.medium) && (
            <Link href="/" className={s.toolBrand} aria-label="Pawly home">
              <Logo height={26} />
            </Link>
          )}
          {view.medium && !presenting && (
            <button type="button" className={drawer ? s.toolOn : s.tool} onClick={() => setDrawer((v) => !v)} aria-expanded={drawer}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
              Screens
            </button>
          )}
          <span className={s.toolSpacer} />
          <button type="button" className={inspecting ? s.toolInspect : s.tool} onClick={toggleInspect} aria-pressed={inspecting}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 6l-6 6 6 6M16 6l6 6-6 6" />
            </svg>
            Inspect CSS <kbd>I</kbd>
          </button>
          <button type="button" className={hotspots ? s.toolOn : s.tool} onClick={() => setHotspots((v) => !v)} aria-pressed={hotspots}>
            Hotspots <kbd>H</kbd>
          </button>
          <button type="button" className={presenting ? s.toolOn : s.tool} onClick={() => setPresenting((v) => !v)} aria-pressed={presenting}>
            {presenting ? 'Exit present' : 'Present'} <kbd>P</kbd>
          </button>
          <button type="button" className={s.tool} onClick={toggleFullscreen}>
            Fullscreen <kbd>F</kbd>
          </button>
        </div>

        <div className={s.device} style={{ width: FRAME_W * view.scale, height: FRAME_H * view.scale, visibility: view.ready ? 'visible' : 'hidden' }}>
          <div style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${view.scale})`, transformOrigin: '0 0' }}>
            <PhoneFrame bar={meta.bar}>{screen}</PhoneFrame>
          </div>
        </div>

        <div className={s.caption}>
          <button type="button" className={s.round} onClick={prev} aria-label={tour.active ? 'Previous tour step' : 'Previous screen'}>
            <Chevron dir="left" />
          </button>
          <div className={s.capText}>
            <span className={s.capNum}>
              {pad2(index + 1)} / {ORDER.length}
            </span>
            <span className={s.capTitle}>{meta.title}</span>
          </div>
          <button type="button" className={s.round} onClick={next} aria-label={tour.active ? 'Next tour step' : 'Next screen'}>
            <Chevron dir="right" />
          </button>
        </div>

        {presenting && tour.active && tourCard(true)}
      </main>

      {!presenting && (
        <aside className={s.notes}>
          {inspecting ? (
            <InspectPanel info={inspectInfo} onSelect={inspectSelect} onClear={inspectClear} />
          ) : (
          <>
          {tour.active ? (
            tourCard(false)
          ) : (
            <div className={s.promo}>
              <p className={s.promoEyebrow}>Demoing Pawly?</p>
              <p className={s.promoText}>
                Follow Nusrat and Mishti through a {TOUR.length}-step story: the free trial, sign-up, adding a pet, the dashboard, a vet visit, a live
                consult and a bKash checkout.
              </p>
              <button type="button" className={s.primaryBtn} onClick={startTour}>
                Start guided tour <Chevron dir="right" />
              </button>
            </div>
          )}

          <section className={s.meta}>
            <p className={s.flowTag}>{flow?.title}</p>
            <h1 className={s.metaTitle}>{meta.title}</h1>
            <p className={s.metaSummary}>{meta.summary}</p>
            <p className={s.tryLabel}>Try this</p>
            <ul className={s.tryList}>
              {meta.tryThis.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className={s.tip}>
              Tap an empty spot on the phone to flash everything that’s clickable. Developers: press <kbd>I</kbd> to inspect the CSS of any element.
            </p>
          </section>
          </>
          )}
        </aside>
      )}
    </div>
  );
}
