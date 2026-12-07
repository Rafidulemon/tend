'use client';

// KAN-206: the store artboards, laid out at their exact pixel size.
// The phone shows the real prototype screen (ScreenView, static), in English.

import type { CSSProperties } from 'react';
import { PhoneFrame } from '@/components/PhoneFrame';
import { DEVICES, frameSize } from '@/proto/devices';
import { SCREENS } from '@/proto/registry';
import { ScreenView } from '@/proto/ScreenView';
import { C, SIZES, type AppSpec, type Lang, type Shot, type Store } from './data';
import { iconTile } from './icons';

export const FONT = {
  display: 'var(--font-display), sans-serif',
  sans: 'var(--font-sans), system-ui, sans-serif',
  mono: 'var(--font-mono), ui-monospace, monospace',
  bnDisplay: 'var(--font-bn-display), var(--font-display), sans-serif',
  bnSans: 'var(--font-bn-sans), var(--font-sans), sans-serif',
};

/** Caption and phone placement per store size. */
const LAYOUT: Record<Store, { padX: number; top: number; chip: number; title: number; titleBn: number; sub: number; subBn: number; gap: number; phoneW: number; bottom: number }> = {
  appstore: { padX: 112, top: 150, chip: 76, title: 112, titleBn: 98, sub: 48, subBn: 44, gap: 30, phoneW: 1040, bottom: -40 },
  play: { padX: 80, top: 80, chip: 56, title: 70, titleBn: 62, sub: 32, subBn: 29, gap: 18, phoneW: 700, bottom: -50 },
};

/** A device phone with a live (static) screen, scaled to `width` px wide. */
export function Phone({ screen, device, width, style }: { screen: string; device: 'iphone-15' | 'android-large'; width: number; style?: CSSProperties }) {
  const d = DEVICES[device];
  const f = frameSize(d);
  const k = width / f.w;
  return (
    <div style={{ position: 'absolute', width: f.w * k, height: f.h * k, ...style }}>
      <div style={{ width: f.w, height: f.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>
        <PhoneFrame device={device} bar={SCREENS[screen]?.bar ?? 'dark'}>
          <ScreenView name={screen} mode="static" />
        </PhoneFrame>
      </div>
    </div>
  );
}

/** App icon chip: icon tile plus the app name. */
function AppChip({ app, size, dark }: { app: AppSpec; size: number; dark?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.28, marginBottom: size * 0.5 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={iconTile(app.id, 256)} alt="" width={size} height={size} style={{ display: 'block', width: size, height: size, borderRadius: size * 0.23, boxShadow: dark ? '0 0 0 2px rgba(241,244,238,.16)' : '0 0 0 2px rgba(16,38,31,.08)' }} />
      <span style={{ fontFamily: FONT.display, fontSize: size * 0.46, fontWeight: 760, letterSpacing: '-0.02em', color: dark ? C.frost : C.pineInk }}>{app.name}</span>
    </div>
  );
}

/** Soft toe-bean shapes behind the phone (brand artwork colours, low opacity). */
function Beans({ w, h, dark, bg }: { w: number; h: number; dark?: boolean; bg: string }) {
  // Softer on marigold: sky and lilac over yellow turn muddy.
  const o = dark ? 0.18 : bg.toUpperCase() === C.marigold ? 0.1 : 0.22;
  const r = w * 0.2;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
      <ellipse cx={w * 0.08} cy={h * 0.52} rx={r * 0.72} ry={r * 0.92} fill={C.coral} opacity={o} transform={`rotate(-28 ${w * 0.08} ${h * 0.52})`} />
      <ellipse cx={w * 0.94} cy={h * 0.46} rx={r * 0.62} ry={r * 0.8} fill={C.sky} opacity={o} transform={`rotate(24 ${w * 0.94} ${h * 0.46})`} />
      <ellipse cx={w * 0.9} cy={h * 0.93} rx={r * 0.9} ry={r * 1.1} fill={C.logoLilac} opacity={o * 0.9} transform={`rotate(18 ${w * 0.9} ${h * 0.93})`} />
    </svg>
  );
}

/** One store screenshot: caption over the framed screen. */
export function Screenshot({ app, shot, index, store, lang }: { app: AppSpec; shot: Shot; index: number; store: Store; lang: Lang }) {
  const size = SIZES[store];
  const L = LAYOUT[store];
  const bn = lang === 'bn';
  const f = frameSize(DEVICES[size.device]);
  const k = L.phoneW / f.w;
  const phoneH = f.h * k;
  const ink = shot.dark ? C.frost : C.pineInk;
  const soft = shot.dark ? '#C9D6CF' : '#33433C';
  return (
    <div
      lang={lang}
      style={{
        width: size.w,
        height: size.h,
        position: 'relative',
        overflow: 'hidden',
        background: shot.bg,
        fontFamily: bn ? FONT.bnSans : FONT.sans,
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      <Beans w={size.w} h={size.h} dark={shot.dark} bg={shot.bg} />
      <div style={{ position: 'absolute', left: L.padX, right: L.padX, top: index === 0 ? L.top * 0.72 : L.top }}>
        {index === 0 && <AppChip app={app} size={L.chip} dark={shot.dark} />}
        <h2
          style={{
            margin: 0,
            fontFamily: bn ? FONT.bnDisplay : FONT.display,
            fontSize: bn ? L.titleBn : L.title,
            lineHeight: bn ? 1.24 : 1.02,
            fontWeight: bn ? 700 : 780,
            letterSpacing: bn ? 0 : '-0.035em',
            color: ink,
            textWrap: 'balance',
          }}
        >
          {shot.title[lang]}
        </h2>
        <p style={{ margin: `${L.gap}px 0 0`, fontSize: bn ? L.subBn : L.sub, lineHeight: bn ? 1.6 : 1.36, fontWeight: 500, color: soft, textWrap: 'pretty', maxWidth: '96%' }}>{shot.sub[lang]}</p>
      </div>
      <Phone screen={shot.screen} device={size.device} width={L.phoneW} style={{ left: (size.w - L.phoneW) / 2, top: size.h - phoneH - L.bottom }} />
    </div>
  );
}

/** Google Play feature graphic, 1024 × 500: text left, phone right, the centre kept quiet. */
export function FeatureGraphic({ app, lang }: { app: AppSpec; lang: Lang }) {
  const { w, h } = SIZES.feature;
  const bn = lang === 'bn';
  const dark = app.groundDark;
  const ink = dark ? C.frost : C.pineInk;
  const soft = dark ? '#C9D6CF' : '#33433C';
  const beans = dark ? 0.16 : app.ground === C.marigold ? 0.1 : 0.2;
  return (
    <div lang={lang} style={{ width: w, height: h, position: 'relative', overflow: 'hidden', background: app.ground, fontFamily: bn ? FONT.bnSans : FONT.sans }}>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
        <ellipse cx={890} cy={120} rx={190} ry={230} fill={C.sky} opacity={beans} transform="rotate(20 890 120)" />
        <ellipse cx={760} cy={470} rx={170} ry={200} fill={C.coral} opacity={beans} transform="rotate(-24 760 470)" />
      </svg>
      <div style={{ position: 'absolute', left: 56, top: 0, bottom: 0, width: 340, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={iconTile(app.id, 256)} alt="" width={64} height={64} style={{ display: 'block', width: 64, height: 64, borderRadius: 15, boxShadow: dark ? '0 0 0 1.5px rgba(241,244,238,.18)' : '0 0 0 1.5px rgba(16,38,31,.1)' }} />
          <span style={{ fontFamily: FONT.display, fontSize: 30, fontWeight: 780, letterSpacing: '-0.02em', color: ink }}>{app.name}</span>
        </div>
        <div style={{ fontFamily: bn ? FONT.bnDisplay : FONT.display, fontSize: bn ? 37 : 44, lineHeight: bn ? 1.25 : 1.02, fontWeight: bn ? 700 : 780, letterSpacing: bn ? 0 : '-0.035em', color: ink, textWrap: 'balance' }}>{app.tagline[lang]}</div>
        <div style={{ marginTop: 14, fontSize: bn ? 16 : 17, lineHeight: bn ? 1.6 : 1.4, fontWeight: 500, color: soft, textWrap: 'pretty' }}>{app.blurb[lang]}</div>
      </div>
      <Phone screen={app.shots[0].screen} device="android-large" width={252} style={{ left: 712, top: 58, transform: 'rotate(-7deg)', transformOrigin: '50% 0' }} />
    </div>
  );
}
