import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Bricolage_Grotesque, DM_Mono, Instrument_Sans, Noto_Sans_Bengali } from 'next/font/google';
import './globals.css';

// Fonts are self-hosted at build time, so the demo works offline.
// The generated screens reference them through these CSS variables.
const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['opsz'], variable: '--font-display', display: 'swap' });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });
// Bangla, for the website pages (KAN-100) and the ৳ sign; not preloaded, so it loads only when used.
const bnDisplay = Anek_Bangla({ subsets: ['bengali'], variable: '--font-bn-display', display: 'swap', preload: false });
const bnSans = Noto_Sans_Bengali({ subsets: ['bengali'], variable: '--font-bn-sans', display: 'swap', preload: false });

export const metadata: Metadata = {
  title: 'Pawly — gentle care for every pet',
  description:
    'Clickable prototype of Pawly: a 15-day free trial, pet profiles, daily routines with record alerts, AI guidance, live vet consults and a pet shop — designed for Bangladesh.',
};

export const viewport: Viewport = {
  themeColor: '#10261F',
};

// The brand fonts have no ৳ glyph, so each stack continues with a Bangla font that has one,
// drawn at a matching size, before the system font (which renders ৳ tiny on Windows).
// Set on <html> so next/font keeps its own metric-matched fallback faces (KAN-101).
const takaFallback = {
  '--font-display': `${display.style.fontFamily}, ${bnDisplay.style.fontFamily}`,
  '--font-sans': `${sans.style.fontFamily}, ${bnSans.style.fontFamily}`,
  '--font-mono': `${mono.style.fontFamily}, ${bnSans.style.fontFamily}`,
} as React.CSSProperties;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} ${bnDisplay.variable} ${bnSans.variable}`} style={takaFallback}>
      <body>{children}</body>
    </html>
  );
}
