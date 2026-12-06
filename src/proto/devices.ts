// Device presets for the prototype (KAN-96: layouts checked on small and large phones).
// Screens are fluid: they fill whatever screen size the frame gives them and read the
// safe areas from CSS variables (--safe-top, --safe-bottom).

import type { CSSProperties } from 'react';

export type DeviceId = 'iphone-15' | 'iphone-se' | 'android-large';

export type Device = {
  id: DeviceId;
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
  cutout: 'island' | 'none' | 'punch';
  nav: 'home-indicator' | 'home-button' | 'gesture';
};

export const DEVICES: Record<DeviceId, Device> = {
  'iphone-15': {
    id: 'iphone-15',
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
};

export const DEVICE_ORDER: DeviceId[] = ['iphone-15', 'iphone-se', 'android-large'];
export const DEFAULT_DEVICE: DeviceId = 'iphone-15';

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
