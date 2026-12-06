import type { Metadata } from 'next';
import { ORDER, toSlug } from '@/proto/registry';

// Every screen is prerendered at build time.
export function generateStaticParams() {
  return ORDER.map((name) => ({ screen: toSlug(name) }));
}

// Static so routes stay instantly prefetchable; <Player /> sets the per-screen tab title.
export const metadata: Metadata = { title: 'Pawly prototype' };

// The screen itself is rendered by <Player /> in the prototype layout, which
// reads the screen from the URL (unknown names fall back to Welcome).
export default function PrototypeScreenPage() {
  return null;
}
