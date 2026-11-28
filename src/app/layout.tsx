import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, DM_Mono, Instrument_Sans, Noto_Sans_Bengali } from 'next/font/google';
import './globals.css';

// Fonts are self-hosted at build time, so the demo works offline.
// The generated screens reference them through these CSS variables.
const display = Bricolage_Grotesque({ subsets: ['latin'], axes: ['opsz'], variable: '--font-display', display: 'swap' });
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });
const bengali = Noto_Sans_Bengali({ subsets: ['bengali'], variable: '--font-bengali', display: 'swap' });

export const metadata: Metadata = {
  title: 'Tend — pet care, kept in time',
  description:
    'Clickable prototype of Tend: pet profiles, daily care routines, AI guidance, live vet consults and a pet shop — designed for Bangladesh.',
};

export const viewport: Viewport = {
  themeColor: '#10261F',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} ${bengali.variable}`}>
      <body>{children}</body>
    </html>
  );
}
