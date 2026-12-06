import type { Metadata } from 'next';
import { Gallery } from './Gallery';

export const metadata: Metadata = {
  title: 'All screens and states · Pawly',
  description: 'KAN-96: every Pawly app screen in its default, empty, loading and error state, on iPhone SE, iPhone 15 and a large Android phone.',
};

export default function ScreensPage() {
  return <Gallery />;
}
