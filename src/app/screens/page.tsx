import type { Metadata } from 'next';
import { Gallery } from './Gallery';

export const metadata: Metadata = {
  title: 'All screens and states · Pawly',
  description: 'KAN-96 to KAN-100: every Pawly screen in its default, empty, loading and error state, on phones and on laptop and tablet browsers, and every website page on desktop, tablet and phone in English and Bangla.',
};

export default function ScreensPage() {
  return <Gallery />;
}
