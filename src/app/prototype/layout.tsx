import { Suspense } from 'react';
import { Player } from '@/proto/Player';

// The player lives in the layout so the frame, sidebar and guided tour stay
// mounted while the presenter moves between screens. It reads the screen from
// the URL, so it sits inside Suspense for the prerendered fallback shell.
export default function PrototypeLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <Suspense fallback={<div style={{ height: '100dvh', background: '#0b1813' }} />}>
        <Player />
      </Suspense>
    </>
  );
}
