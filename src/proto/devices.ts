// Device presets for the prototype (KAN-96: layouts checked on small and large phones).
// Screens are fluid: they fill whatever screen size the frame gives them and read the
// safe areas from CSS variables (--safe-top, --safe-bottom).

import type { CSSProperties } from 'react';

export type DeviceId =
  | 'iphone-15'
  | 'iphone-se'
  | 'android-large'
  | 'laptop-1440'
  | 'laptop-1280'
  | 'tablet-1024'
  | 'web-desktop'
  | 'web-tablet'
  | 'web-phone';

/** Phone apps use phone frames; the Admin Panel and the vet web panel use browser windows (KAN-99);
 * the public website (KAN-100) uses a desktop, tablet and phone browser. */
export type DeviceKind = 'phone' | 'desktop' | 'web';

export type Device = {
  id: DeviceId;
  kind: DeviceKind;
  label: string;
  /** Screen size in CSS px. */
  w: number;
  h: number;
  /** Bezel around the screen: sides, top and bottom. */
  bezel: { x: number; top: number; bottom: number };
  frameRadius: number;
  screenRadius: number;
  /** Status bar height (content starts below it). */
  safeTop: number;
  /** Home indicator / gesture bar area at the bottom. */
  safeBottom: number;
  cutout: 'island' | 'none' | 'punch' | 'browser' | 'mobile-browser';
  nav: 'home-indicator' | 'home-button' | 'gesture' | 'none';
};

export const DEVICES: Record<DeviceId, Device> = {
  'iphone-15': {
    id: 'iphone-15',
    kind: 'phone',
    label: 'iPhone 15',
    w: 390,
    h: 844,
    bezel: { x: 12, top: 12, bottom: 12 },
    frameRadius: 64,
    screenRadius: 52,
    safeTop: 54,
    safeBottom: 34,
    cutout: 'island',
    nav: 'home-indicator',
  },
  'iphone-se': {
    id: 'iphone-se',
    kind: 'phone',
    label: 'iPhone SE',
    w: 375,
    h: 667,
    bezel: { x: 14, top: 78, bottom: 82 },
    frameRadius: 54,
    screenRadius: 2,
    safeTop: 20,
    safeBottom: 0,
    cutout: 'none',
    nav: 'home-button',
  },
  'android-large': {
    id: 'android-large',
    kind: 'phone',
    label: 'Large Android',
    w: 412,
    h: 915,
    bezel: { x: 10, top: 10, bottom: 10 },
    frameRadius: 46,
    screenRadius: 36,
    safeTop: 36,
    safeBottom: 20,
    cutout: 'punch',
    nav: 'gesture',
  },
  // Desktop browser windows (web panels). The bezel is the window border and its toolbar.
  'laptop-1440': {
    id: 'laptop-1440',
    kind: 'desktop',
    label: 'Laptop 1440',
    w: 1440,
    h: 900,
    bezel: { x: 1, top: 41, bottom: 1 },
    frameRadius: 14,
    screenRadius: 0,
    safeTop: 0,
    safeBottom: 0,
    cutout: 'browser',
    nav: 'none',
  },
  'laptop-1280': {
    id: 'laptop-1280',
    kind: 'desktop',
    label: 'Laptop 1280',
    w: 1280,
    h: 800,
    bezel: { x: 1, top: 41, bottom: 1 },
    frameRadius: 14,
    screenRadius: 0,
    safeTop: 0,
    safeBottom: 0,
    cutout: 'browser',
    nav: 'none',
  },
  'tablet-1024': {
    id: 'tablet-1024',
    kind: 'desktop',
    label: 'Tablet 1024',
    w: 1024,
    h: 768,
    bezel: { x: 1, top: 41, bottom: 1 },
    frameRadius: 14,
    screenRadius: 0,
    safeTop: 0,
    safeBottom: 0,
    cutout: 'browser',
    nav: 'none',
  },
  // The public website (KAN-100): the same page at desktop, tablet and phone widths.
  'web-desktop': {
    id: 'web-desktop',
    kind: 'web',
    label: 'Desktop 1440',
    w: 1440,
    h: 900,
    bezel: { x: 1, top: 41, bottom: 1 },
    frameRadius: 14,
    screenRadius: 0,
    safeTop: 0,
    safeBottom: 0,
    cutout: 'browser',
    nav: 'none',
  },
  'web-tablet': {
    id: 'web-tablet',
    kind: 'web',
    label: 'Tablet 834',
    w: 834,
    h: 1112,
    bezel: { x: 1, top: 41, bottom: 1 },
    frameRadius: 14,
    screenRadius: 0,
    safeTop: 0,
    safeBottom: 0,
    cutout: 'browser',
    nav: 'none',
  },
  // A phone browser: status bar and address bar on top, the page below.
  'web-phone': {
    id: 'web-phone',
    kind: 'web',
    label: 'Phone 390',
    w: 390,
    h: 844,
    bezel: { x: 12, top: 12, bottom: 12 },
    frameRadius: 64,
    screenRadius: 52,
    safeTop: 54,
    safeBottom: 34,
    cutout: 'mobile-browser',
    nav: 'home-indicator',
  },
};

export const DEVICE_ORDER: DeviceId[] = ['iphone-15', 'iphone-se', 'android-large'];
export const DEFAULT_DEVICE: DeviceId = 'iphone-15';
export const DESKTOP_ORDER: DeviceId[] = ['laptop-1440', 'laptop-1280', 'tablet-1024'];
export const DEFAULT_DESKTOP: DeviceId = 'laptop-1440';
export const WEB_ORDER: DeviceId[] = ['web-desktop', 'web-tablet', 'web-phone'];
export const DEFAULT_WEB: DeviceId = 'web-desktop';
export const devicesFor = (kind: DeviceKind) => (kind === 'desktop' ? DESKTOP_ORDER : kind === 'web' ? WEB_ORDER : DEVICE_ORDER);
export const defaultFor = (kind: DeviceKind) => (kind === 'desktop' ? DEFAULT_DESKTOP : kind === 'web' ? DEFAULT_WEB : DEFAULT_DEVICE);

export const frameSize = (d: Device) => ({ w: d.w + d.bezel.x * 2, h: d.h + d.bezel.top + d.bezel.bottom });

/** CSS variables a screen reads for its safe areas and size. */
export const deviceVars = (d: Device) =>
  ({
    '--safe-top': `${d.safeTop}px`,
    '--safe-bottom': `${d.safeBottom}px`,
    '--screen-w': `${d.w}px`,
    '--screen-h': `${d.h}px`,
  }) as CSSProperties;

/** Screen states every app screen designs (KAN-96 acceptance). */
export type Variant = 'default' | 'empty' | 'loading' | 'error';
export const VARIANTS: Variant[] = ['default', 'empty', 'loading', 'error'];
export const VARIANT_LABEL: Record<Variant, string> = { default: 'Default', empty: 'Empty', loading: 'Loading', error: 'Error' };

/** The website's languages (KAN-100, KAN-165). The apps are English only. */
export type Lang = 'en' | 'bn';
export const LANGS: Lang[] = ['en', 'bn'];
export const LANG_LABEL: Record<Lang, string> = { en: 'English', bn: 'বাংলা' };
