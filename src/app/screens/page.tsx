import type { Metadata } from 'next';
import { Gallery } from './Gallery';

export const metadata: Metadata = {
  title: 'All screens and states · Pawly',
  description: 'KAN-96 to KAN-99: every Pawly screen in its default, empty, loading and error state, on phones and on laptop and tablet browsers.',
};

export default function ScreensPage() {
  return <Gallery />;
}
