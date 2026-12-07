import type { CSSProperties, ReactNode } from 'react';
import { DEFAULT_DEVICE, DEVICES, deviceVars, frameSize, type DeviceId } from '@/proto/devices';
import type { Bar } from '@/proto/registry';
import s from './PhoneFrame.module.css';

const DEFAULT = frameSize(DEVICES[DEFAULT_DEVICE]);
/** Frame size of the default device (iPhone 15). Use frameSize(DEVICES[id]) for others. */
export const FRAME_W = DEFAULT.w;
export const FRAME_H = DEFAULT.h;

const Signal = () => (
  <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
    <rect x="0" y="8" width="3" height="4" rx="1" />
    <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
    <rect x="10" y="3" width="3" height="9" rx="1" />
    <rect x="15" y="0" width="3" height="12" rx="1" />
  </svg>
);
const Wifi = () => (
  <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
    <path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.5 10.5 0 0 0 8 .4C5.2.4 2.5 1.5.5 3.4l1.2 1.3A8.8 8.8 0 0 1 8 2.2z" />
    <path d="M8 5.6c1.5 0 2.9.6 4 1.6l1.2-1.3A7.4 7.4 0 0 0 8 3.8c-2 0-3.8.8-5.2 2.1L4 7.2a5.7 5.7 0 0 1 4-1.6z" />
    <path d="M8 9c.6 0 1.2.2 1.6.6L8 11.4 6.4 9.6C6.8 9.2 7.4 9 8 9z" />
  </svg>
);
const Battery = () => (
  <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
    <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".4" />
    <rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor" />
    <path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".45" />
  </svg>
);

/** A browser window around a desktop web panel (KAN-99): toolbar with the panel's address. */
function BrowserFrame({ children, device, url }: { children: ReactNode; device: DeviceId; url: string }) {
  const d = DEVICES[device];
  const f = frameSize(d);
  return (
    <div className={s.browser} data-device={d.id} style={{ width: f.w, height: f.h, borderRadius: d.frameRadius }}>
      <div className={s.browserBar} style={{ height: d.bezel.top - 1 }} aria-hidden="true">
        <span className={s.lights}>
          <i />
          <i />
          <i />
        </span>
        <span className={s.address}>{url}</span>
      </div>
      <div className={s.screen} style={{ width: d.w, height: d.h, borderRadius: 0, ...deviceVars(d) }}>
        {children}
      </div>
    </div>
  );
}

/** A phone showing a web page (KAN-100): status bar and address bar on top, the page in between, home indicator below. */
function MobileBrowserFrame({ children, device, url }: { children: ReactNode; device: DeviceId; url: string }) {
  const d = DEVICES[device];
  const f = frameSize(d);
  return (
    <div
      className={s.device}
      data-device={d.id}
      style={{ width: f.w, height: f.h, padding: `${d.bezel.top}px ${d.bezel.x}px ${d.bezel.bottom}px`, borderRadius: d.frameRadius }}
    >
      <div
        className={s.screen}
        style={{ width: d.w, height: d.h, borderRadius: d.screenRadius, display: 'flex', flexDirection: 'column', ...deviceVars(d), '--safe-top': '0px', '--safe-bottom': '0px' } as CSSProperties}
      >
        <div className={s.mobileTop} aria-hidden="true">
          <div className={s.status} data-tone="dark" data-kind="island" style={{ height: d.safeTop }}>
            <span className={s.time}>17:42</span>
            <span className={s.icons}>
              <Signal />
              <Wifi />
              <Battery />
            </span>
          </div>
          <div className={s.mobileBar}>
            <span className={s.mobileAddress}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              <span>{url}</span>
            </span>
          </div>
        </div>
        <div className={s.mobilePage}>{children}</div>
        <div className={s.mobileBottom} style={{ height: d.safeBottom }} aria-hidden="true" />
        <div className={s.home} data-tone="dark" aria-hidden="true" />
      </div>
      <div className={s.island} aria-hidden="true" />
    </div>
  );
}

/** A device frame around a fluid screen: bezel, camera cut-out, status bar and home indicator (or a browser window for desktop devices). */
export function PhoneFrame({ children, bar = 'dark', device = DEFAULT_DEVICE, url = 'admin.pawly.app' }: { children: ReactNode; bar?: Bar; device?: DeviceId; url?: string }) {
  const d = DEVICES[device];
  const f = frameSize(d);
  if (d.cutout === 'browser') return <BrowserFrame device={device} url={url}>{children}</BrowserFrame>;
  if (d.cutout === 'mobile-browser') return <MobileBrowserFrame device={device} url={url}>{children}</MobileBrowserFrame>;
  return (
    <div
      className={s.device}
      data-device={d.id}
      style={{ width: f.w, height: f.h, padding: `${d.bezel.top}px ${d.bezel.x}px ${d.bezel.bottom}px`, borderRadius: d.frameRadius }}
    >
      <div className={s.screen} style={{ width: d.w, height: d.h, borderRadius: d.screenRadius, ...deviceVars(d) }}>
        {children}
        <div className={s.status} data-tone={bar} data-kind={d.cutout} style={{ height: d.safeTop }} aria-hidden="true">
          <span className={s.time}>17:42</span>
          <span className={s.icons}>
            <Signal />
            <Wifi />
            <Battery />
          </span>
        </div>
        {d.nav === 'home-indicator' && <div className={s.home} data-tone={bar} aria-hidden="true" />}
        {d.nav === 'gesture' && <div className={s.gesture} data-tone={bar} aria-hidden="true" />}
      </div>
      {d.cutout === 'island' && <div className={s.island} aria-hidden="true" />}
      {d.cutout === 'punch' && <div className={s.punch} style={{ top: d.bezel.top + 12 }} aria-hidden="true" />}
      {d.nav === 'home-button' && <div className={s.homeButton} style={{ bottom: (d.bezel.bottom - 54) / 2 }} aria-hidden="true" />}
      {d.nav === 'home-button' && <div className={s.speaker} style={{ top: d.bezel.top / 2 - 3 }} aria-hidden="true" />}
    </div>
  );
}
