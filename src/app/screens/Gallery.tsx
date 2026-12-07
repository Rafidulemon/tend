"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PhoneFrame } from "@/components/PhoneFrame";
import {
  DEFAULT_DESKTOP,
  DEFAULT_DEVICE,
  DESKTOP_ORDER,
  DEVICES,
  DEVICE_ORDER,
  VARIANTS,
  VARIANT_LABEL,
  frameSize,
  type DeviceId,
  type Lang,
} from "@/proto/devices";
import {
  APPS,
  FLOWS,
  ORDER,
  SCREENS,
  addressOf,
  toSlug,
} from "@/proto/registry";
import { ScreenView } from "@/proto/ScreenView";
import { STATE_NOTES } from "@/proto/states";
import s from "./gallery.module.css";

const SCALE = 0.42;
/** Desktop web panels (KAN-99) are 1024–1440 wide, so they preview smaller. */
const SCALE_DESKTOP = 0.24;

/** Website pages (KAN-100): one page at each width, plus the phone in Bangla. */
const WEB_VIEWS: { device: DeviceId; lang: Lang; scale: number; label: string; note: string }[] = [
  { device: "web-desktop", lang: "en", scale: 0.24, label: "Desktop 1440", note: "1024 px and up." },
  { device: "web-tablet", lang: "en", scale: 0.24, label: "Tablet 834", note: "640–1023 px: the menu folds into a button." },
  { device: "web-phone", lang: "en", scale: 0.42, label: "Phone 390", note: "Under 640 px: one column." },
  { device: "web-phone", lang: "bn", scale: 0.42, label: "Phone · বাংলা", note: "Bangla draft, checked for text length." },
];

/** Renders its children once the row comes near the viewport (or straight away with ?all). */
function Lazy({
  eager,
  height,
  children,
}: {
  eager: boolean;
  height: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(eager);
  useEffect(() => {
    if (shown || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setShown(true),
      { rootMargin: "900px 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);
  return (
    <div ref={ref} style={{ minHeight: shown ? undefined : height }}>
      {shown ? children : null}
    </div>
  );
}

type Issue = { frame: string; tag: string; text: string; overflow: number };

/**
 * Layout check for KAN-96: finds elements that stick out of the screen sideways
 * (ignoring horizontal scrollers and elements clipped by a smaller container).
 * Run `window.__pawlyLayoutCheck()` on /screens?all=1 for each device.
 */
function layoutCheck(): Issue[] {
  const issues: Issue[] = [];
  document.querySelectorAll<HTMLElement>("[data-frame]").forEach((frame) => {
    const fr = frame.getBoundingClientRect();
    const scale = fr.width / frame.offsetWidth || 1;
    frame.querySelectorAll<HTMLElement>(".scr *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const over = Math.max(r.right - fr.right, fr.left - r.left) / scale;
      if (over <= 1.5) return;
      for (let a = el.parentElement; a && a !== frame; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (/(auto|scroll)/.test(cs.overflowX)) return;
        // Carousel tracks park their other slides off-screen on purpose.
        if (cs.transform !== "none") return;
        if (cs.overflowX === "hidden" || cs.overflowX === "clip") {
          const ar = a.getBoundingClientRect();
          if (
            ar.right <= fr.right + 1 &&
            ar.left >= fr.left - 1 &&
            ar.width < fr.width - 2
          )
            return;
        }
      }
      if (getComputedStyle(el).transform !== "none") return;
      if (
        el.closest('[aria-hidden="true"]') &&
        getComputedStyle(el).position === "absolute"
      )
        return;
      if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") return;
      issues.push({
        frame: frame.dataset.frame ?? "",
        tag: el.tagName.toLowerCase(),
        text: (el.textContent ?? "").trim().slice(0, 40),
        overflow: Math.round(over),
      });
    });
  });
  // Keep the outermost element per frame + text to avoid listing every child.
  const seen = new Set<string>();
  return issues.filter((i) => {
    const k = `${i.frame}|${i.text}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function Gallery() {
  const [{ ready, device, desk, eager }, setCfg] = useState<{
    ready: boolean;
    device: DeviceId;
    desk: DeviceId;
    eager: boolean;
  }>({
    ready: false,
    device: DEFAULT_DEVICE,
    desk: DEFAULT_DESKTOP,
    eager: false,
  });

  // Read ?device and ?all once on mount (the page itself is static).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const d = q.get("device");
    const k = q.get("desk");
    const isPhone =
      !!d && d in DEVICES && DEVICES[d as DeviceId].kind === "phone";
    const isDesk =
      !!k && k in DEVICES && DEVICES[k as DeviceId].kind === "desktop";
    const t = window.setTimeout(
      () =>
        setCfg({
          ready: true,
          device: isPhone ? (d as DeviceId) : DEFAULT_DEVICE,
          desk: isDesk ? (k as DeviceId) : DEFAULT_DESKTOP,
          eager: q.has("all"),
        }),
      0,
    );
    (
      window as unknown as { __pawlyLayoutCheck: typeof layoutCheck }
    ).__pawlyLayoutCheck = layoutCheck;
    return () => window.clearTimeout(t);
  }, []);

  const pick = (id: DeviceId) => {
    const desktop = DEVICES[id].kind === "desktop";
    setCfg((c) => (desktop ? { ...c, desk: id } : { ...c, device: id }));
    const url = new URL(window.location.href);
    url.searchParams.set(desktop ? "desk" : "device", id);
    window.history.replaceState(null, "", url);
  };

  const total = ORDER.length;

  return (
    <div className={s.page}>
      <header className={s.top}>
        <Link href="/" className={s.brand}>
          Pawly
        </Link>
        <span className={s.topTitle}>All screens and states</span>
        <nav className={s.topLinks}>
          <Link href="/prototype/welcome">Prototype</Link>
          <Link href="/flows">User flows</Link>
          <Link href="/design-system">Design system</Link>
        </nav>
      </header>
      <main className={s.main}>
        <section className={s.hero}>
          <p className={s.eyebrow}>KAN-96 – KAN-100 · Screens and states</p>
          <h1 className={s.h1}>{total} screens, every state.</h1>
          <p className={s.lead}>
            Every screen of the Pawly apps and web panels in its default, empty,
            loading and error state, and every website page on desktop, tablet
            and phone, in English and Bangla. Switch the phone size to check
            small (iPhone SE) and large Android layouts, and the window size for
            the desktop panels. Click a screen to open it in the clickable
            prototype.
          </p>
          <div className={s.seg} role="group" aria-label="Device">
            {DEVICE_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                className={id === device ? s.segOn : s.segBtn}
                aria-pressed={id === device}
                onClick={() => pick(id)}
              >
                {DEVICES[id].label}{" "}
                <span>
                  {DEVICES[id].w} × {DEVICES[id].h}
                </span>
              </button>
            ))}
          </div>
          <div className={s.seg} role="group" aria-label="Desktop window">
            {DESKTOP_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                className={id === desk ? s.segOn : s.segBtn}
                aria-pressed={id === desk}
                onClick={() => pick(id)}
              >
                {DEVICES[id].label}{" "}
                <span>
                  {DEVICES[id].w} × {DEVICES[id].h}
                </span>
              </button>
            ))}
          </div>
        </section>

        {ready &&
          FLOWS.map((flow) => {
            const isWeb = !!APPS[flow.app ?? "parent"].web;
            const desktop = !!APPS[flow.app ?? "parent"].desktop;
            const dev = desktop ? desk : device;
            const fs = frameSize(DEVICES[dev]);
            const scale = desktop ? SCALE_DESKTOP : SCALE;
            return (
              <section key={flow.id} className={s.flow}>
                <h2 className={s.h2}>{flow.title}</h2>
                <p className={s.flowBlurb}>{flow.blurb}</p>
                {flow.screens.map((name) => (
                  <article key={name} className={s.row} id={toSlug(name)}>
                    <div className={s.rowHead}>
                      <span className={s.no}>
                        {String(ORDER.indexOf(name) + 1).padStart(2, "0")}
                      </span>
                      <Link
                        href={`/prototype/${toSlug(name)}?device=${dev}`}
                        className={s.rowTitle}
                      >
                        {SCREENS[name].title}
                      </Link>
                      <span className={s.rowSummary}>
                        {SCREENS[name].summary}
                      </span>
                    </div>
                    {isWeb ? (
                    <Lazy eager={eager} height={frameSize(DEVICES["web-phone"]).h * 0.42 + 90}>
                      <div className={s.frames}>
                        {WEB_VIEWS.map((wv) => {
                          const wfs = frameSize(DEVICES[wv.device]);
                          return (
                            <figure key={`${wv.device}-${wv.lang}`} className={s.fig}>
                              <div className={s.frameBox}>
                                <div style={{ width: wfs.w * wv.scale, height: wfs.h * wv.scale }}>
                                  <div
                                    style={{ width: wfs.w, height: wfs.h, transform: `scale(${wv.scale})`, transformOrigin: "0 0" }}
                                    inert
                                  >
                                    <PhoneFrame device={wv.device} bar={SCREENS[name].bar} url={addressOf(name, wv.lang)}>
                                      <div data-frame={`${name}:${wv.device}:${wv.lang}`} style={{ position: "absolute", inset: 0 }}>
                                        <ScreenView name={name} lang={wv.lang} mode="static" />
                                      </div>
                                    </PhoneFrame>
                                  </div>
                                </div>
                                <Link
                                  href={`/prototype/${toSlug(name)}?device=${wv.device}&lang=${wv.lang}`}
                                  className={s.frameLink}
                                  aria-label={`Open ${SCREENS[name].title}, ${wv.label}, in the prototype`}
                                />
                              </div>
                              <figcaption className={s.cap}>
                                <strong>{wv.label}</strong>
                                <span>{wv.note}</span>
                              </figcaption>
                            </figure>
                          );
                        })}
                      </div>
                    </Lazy>
                    ) : (
                    <Lazy eager={eager} height={fs.h * scale + 90}>
                      <div className={s.frames}>
                        {VARIANTS.map((v) => (
                          <figure key={v} className={s.fig}>
                            <div className={s.frameBox}>
                              <div
                                style={{
                                  width: fs.w * scale,
                                  height: fs.h * scale,
                                }}
                              >
                                <div
                                  style={{
                                    width: fs.w,
                                    height: fs.h,
                                    transform: `scale(${scale})`,
                                    transformOrigin: "0 0",
                                  }}
                                  inert
                                >
                                  <PhoneFrame
                                    device={dev}
                                    bar={SCREENS[name].bar}
                                    url={addressOf(name)}
                                  >
                                    <div
                                      data-frame={`${name}:${v}`}
                                      style={{ position: "absolute", inset: 0 }}
                                    >
                                      <ScreenView
                                        name={name}
                                        variant={v}
                                        mode="static"
                                      />
                                    </div>
                                  </PhoneFrame>
                                </div>
                              </div>
                              {/* An overlay, not a wrapper: screens contain their own links. */}
                              <Link
                                href={`/prototype/${toSlug(name)}?device=${dev}&state=${v}`}
                                className={s.frameLink}
                                aria-label={`Open ${SCREENS[name].title}, ${VARIANT_LABEL[v]} state, in the prototype`}
                              />
                            </div>
                            <figcaption className={s.cap}>
                              <strong>{VARIANT_LABEL[v]}</strong>
                              <span>
                                {v === "default"
                                  ? "As designed, with Nusrat’s data."
                                  : (STATE_NOTES[name]?.[v] ??
                                    "Not designed yet.")}
                              </span>
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </Lazy>
                    )}
                  </article>
                ))}
              </section>
            );
          })}
      </main>
    </div>
  );
}
