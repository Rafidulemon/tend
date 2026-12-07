'use client';

import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Logo } from '@/components/Logo';
import { PhoneFrame } from '@/components/PhoneFrame';
import { DEVICES, LANGS, LANG_LABEL, VARIANTS, VARIANT_LABEL, defaultFor, deviceVars, devicesFor, frameSize, type DeviceId, type DeviceKind, type Lang, type Variant } from './devices';
import { APPS, FLOWS, ORDER, SCREENS, TOUR, addressOf, bySlug, flowOf, isDesktopScreen, isWebScreen, toSlug } from './registry';
import { STATE_NOTES } from './states';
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

const DEVICE_KEY: Record<DeviceKind, string> = { phone: 'pawly.prototype.device', desktop: 'pawly.prototype.desktop', web: 'pawly.prototype.web' };
const LANG_KEY = 'pawly.prototype.lang';
const isDevice = (v: string | null, kind: DeviceKind): v is DeviceId => !!v && v in DEVICES && DEVICES[v as DeviceId].kind === kind;
const isVariant = (v: string | null): v is Variant => !!v && (VARIANTS as string[]).includes(v);
const isLang = (v: string | null): v is Lang => !!v && (LANGS as string[]).includes(v);

function readLang(q: URLSearchParams): Lang {
  const fromUrl = q.get('lang');
  if (isLang(fromUrl)) return fromUrl;
  try {
    const saved = window.localStorage.getItem(LANG_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* storage blocked: English */
  }
  return 'en';
}

function readDevice(q: URLSearchParams, kind: DeviceKind): DeviceId {
  const fromUrl = q.get('device');
  if (isDevice(fromUrl, kind)) return fromUrl;
  try {
    const saved = window.localStorage.getItem(DEVICE_KEY[kind]);
    if (isDevice(saved, kind)) return saved;
  } catch {
    /* storage blocked: use the default */
  }
  return defaultFor(kind);
}

function saveDevice(id: DeviceId) {
  try {
    window.localStorage.setItem(DEVICE_KEY[DEVICES[id].kind], id);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
}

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
    if (typeof window === 'undefined')
      return { tour: false, present: false, phone: defaultFor('phone'), desktop: defaultFor('desktop'), web: defaultFor('web'), lang: 'en' as Lang, variant: 'default' as Variant };
    const q = new URLSearchParams(window.location.search);
    const v = q.get('state');
    return {
      tour: q.has('tour'),
      present: q.has('present'),
      phone: readDevice(q, 'phone'),
      desktop: readDevice(q, 'desktop'),
      web: readDevice(q, 'web'),
      lang: readLang(q),
      variant: isVariant(v) ? v : ('default' as Variant),
    };
  });
  // Phone apps, desktop web panels and the website each remember their own device size.
  const [devices, setDevices] = useState<Record<DeviceKind, DeviceId>>({ phone: startFlags.phone, desktop: startFlags.desktop, web: startFlags.web });
  const web = isWebScreen(name);
  const kind: DeviceKind = web ? 'web' : isDesktopScreen(name) ? 'desktop' : 'phone';
  // The website's language (KAN-100) stays the same from page to page.
  const [lang, setLangState] = useState<Lang>(startFlags.lang);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(LANG_KEY, l);
    } catch {
      /* storage blocked: the choice lasts for this page only */
    }
  }, []);
  const toggleLang = useCallback(() => setLang(lang === 'bn' ? 'en' : 'bn'), [lang, setLang]);
  const device = devices[kind];
  const deviceOrder = devicesFor(kind);
  const [variant, setVariant] = useState<Variant>(startFlags.variant);
  const dev = DEVICES[device];
  const frame = frameSize(dev);
  const notes = STATE_NOTES[name] ?? {};
  const pickDevice = useCallback((id: DeviceId) => {
    setDevices((d) => ({ ...d, [DEVICES[id].kind]: id }));
    saveDevice(id);
  }, []);
  const cycleDevice = useCallback(() => {
    const nextId = deviceOrder[(deviceOrder.indexOf(device) + 1) % deviceOrder.length];
    pickDevice(nextId);
  }, [device, deviceOrder, pickDevice]);
  const cycleVariant = useCallback(() => setVariant((cur) => VARIANTS[(VARIANTS.indexOf(cur) + 1) % VARIANTS.length]), []);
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
        const sc = Math.min(window.innerWidth / dev.w, (window.innerHeight - reserve) / dev.h);
        setView({ compact, medium, scale: Math.min(sc, 1.3), ready: true });
        return;
      }
      const el = stageRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const h = el ? el.clientHeight : window.innerHeight;
      const reserve = presenting ? 48 : 172;
      const sc = Math.min(1, (w - 48) / frame.w, (h - reserve) / frame.h);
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
  }, [presenting, view.compact, view.medium, view.ready, tour.active, dev.w, dev.h, frame.w, frame.h]);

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
    setVariant('default');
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
      else if (k === 'd') cycleDevice();
      else if (k === 's' && !web) cycleVariant();
      else if (k === 'l' && web) toggleLang();
      else if (e.key === 'Escape') {
        setPresenting(false);
        setDrawer(false);
        inspectClear();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, tour.active, startTour, endTour, toggleInspect, inspectClear, cycleDevice, cycleVariant, web, toggleLang]);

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
      key={`${name}-${variant}`}
      ref={inspectRef}
      className={`${s.screenIn} ${!inspecting && (hotspots || flash) ? s.hot : ''} ${inspecting ? s.inspecting : ''}`}
      onClickCapture={inspecting ? undefined : onCapture}
    >
      <ScreenView name={name} variant={variant} lang={lang} onLang={setLang} />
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
          <div style={{ width: dev.w * view.scale, height: dev.h * view.scale }}>
            <div style={{ width: dev.w, height: dev.h, transform: `scale(${view.scale})`, transformOrigin: '0 0', overflow: 'hidden', ...deviceVars(dev) }}>{screen}</div>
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
            </Link>{' '}
            ·{' '}
            <Link href="/screens" className={s.brandLink}>
              States
            </Link>
          </p>
          <button type="button" className={tour.active ? s.tourToggleOn : s.tourToggle} onClick={tour.active ? endTour : startTour}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {tour.active ? <rect x="6" y="6" width="12" height="12" rx="2" /> : <path d="M8 5.5v13l11-6.5z" />}
            </svg>
            {tour.active ? 'End guided tour' : 'Start guided tour'}
          </button>
          <nav aria-label="Screens" className={s.navWrap}>
            {FLOWS.map((f, i) => (
              <div key={f.id} className={s.flow}>
                {(i === 0 || (FLOWS[i - 1].app ?? 'parent') !== (f.app ?? 'parent')) && (
                  <p className={s.appTitle}>{APPS[f.app ?? 'parent'].web ? APPS[f.app ?? 'parent'].title : `${APPS[f.app ?? 'parent'].title} app`}</p>
                )}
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
            <div><dt>D</dt><dd>Device size</dd></div>
            <div><dt>S</dt><dd>Screen state</dd></div>
            <div><dt>L</dt><dd>Website language</dd></div>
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

        <div className={s.device} style={{ width: frame.w * view.scale, height: frame.h * view.scale, visibility: view.ready ? 'visible' : 'hidden' }}>
          <div style={{ width: frame.w, height: frame.h, transform: `scale(${view.scale})`, transformOrigin: '0 0' }}>
            <PhoneFrame bar={meta.bar} device={device} url={addressOf(name, lang)}>
              {screen}
            </PhoneFrame>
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
            <span className={s.capTitle}>
              {meta.title}
              {!web && variant !== 'default' && <span className={s.capState}> · {VARIANT_LABEL[variant]}</span>}
              {web && lang === 'bn' && <span className={s.capState}> · বাংলা</span>}
            </span>
          </div>
          <button type="button" className={s.round} onClick={next} aria-label={tour.active ? 'Next tour step' : 'Next screen'}>
            <Chevron dir="right" />
          </button>
        </div>

        {!presenting && (
          <div className={s.viewBar}>
            <div className={s.seg} role="group" aria-label="Device size">
              {deviceOrder.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={id === device ? s.segOn : s.segBtn}
                  aria-pressed={id === device}
                  onClick={() => pickDevice(id)}
                  title={`${DEVICES[id].w} × ${DEVICES[id].h}`}
                >
                  {DEVICES[id].label}
                </button>
              ))}
            </div>
            {web ? (
              <div className={s.seg} role="group" aria-label="Website language">
                {LANGS.map((l) => (
                  <button key={l} type="button" className={l === lang ? s.segOn : s.segBtn} aria-pressed={l === lang} onClick={() => setLang(l)} lang={l}>
                    {LANG_LABEL[l]}
                  </button>
                ))}
              </div>
            ) : (
              <div className={s.seg} role="group" aria-label="Screen state">
                {VARIANTS.map((v) => (
                  <button key={v} type="button" className={v === variant ? s.segOn : s.segBtn} aria-pressed={v === variant} onClick={() => setVariant(v)}>
                    {VARIANT_LABEL[v]}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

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
            {web ? (
              <>
                <p className={s.tryLabel}>Language</p>
                <ul className={s.stateList}>
                  {LANGS.map((l) => (
                    <li key={l}>
                      <button type="button" className={l === lang ? s.stateOn : s.stateBtn} aria-pressed={l === lang} onClick={() => setLang(l)}>
                        <strong lang={l}>{LANG_LABEL[l]}</strong>
                        <span>
                          {l === 'en'
                            ? 'The page as written.'
                            : 'A first Bangla draft, for checking text length and fonts. A native speaker reviews the copy in KAN-165.'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className={s.tryLabel}>Layouts</p>
                <ul className={s.stateList}>
                  {devicesFor('web').map((id) => (
                    <li key={id}>
                      <button type="button" className={id === device ? s.stateOn : s.stateBtn} aria-pressed={id === device} onClick={() => pickDevice(id)}>
                        <strong>{DEVICES[id].label}</strong>
                        <span>
                          {id === 'web-desktop'
                            ? 'Desktop, 1024 px and up.'
                            : id === 'web-tablet'
                              ? 'Tablet, 640–1023 px: the menu folds into a button.'
                              : 'Phone, under 640 px: one column and full-width buttons.'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className={s.tip}>
                  Press <kbd>D</kbd> for the next size and <kbd>L</kbd> for the other language. Developers: press <kbd>I</kbd> to inspect the CSS of any element.
                </p>
              </>
            ) : (
              <>
                <p className={s.tryLabel}>Screen states</p>
                <ul className={s.stateList}>
                  {VARIANTS.map((v) => (
                    <li key={v}>
                      <button type="button" className={v === variant ? s.stateOn : s.stateBtn} aria-pressed={v === variant} onClick={() => setVariant(v)}>
                        <strong>{VARIANT_LABEL[v]}</strong>
                        <span>{v === 'default' ? 'The screen as designed, with Nusrat’s real data.' : (notes[v] ?? 'Not designed yet.')}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className={s.tip}>
                  Tap an empty spot on the phone to flash everything that’s clickable. Developers: press <kbd>I</kbd> to inspect the CSS of any element.
                </p>
              </>
            )}
          </section>
          </>
          )}
        </aside>
      )}
    </div>
  );
}
