import type { Metadata } from 'next';
import { Suspense } from 'react';
import { COPY } from '@/kit/marketing/copy';
import { PrintView } from './PrintView';

// One static print page per template. The view reads the id, language and
// crop-mark choice from the URL on the client.
export function generateStaticParams() {
  return Object.keys(COPY).map((id) => ({ id }));
}

export const metadata: Metadata = { title: 'Pawly marketing kit · print' };

export default function MarketingPrintPage() {
  return (
    <Suspense>
      <PrintView />
    </Suspense>
  );
}
