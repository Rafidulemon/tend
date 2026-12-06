import Image from 'next/image';

const RATIO = 446 / 96;

/**
 * The Pawly logo (app icon + wordmark).
 * `on` is the background it sits on: "dark" uses the cream wordmark, "light" the pine one.
 */
export function Logo({ on = 'dark', height = 28, className }: { on?: 'dark' | 'light'; height?: number; className?: string }) {
  return (
    <Image
      src={on === 'dark' ? '/brand/pawly-logo-dark.svg' : '/brand/pawly-logo.svg'}
      alt="Pawly"
      width={Math.round(height * RATIO)}
      height={height}
      className={className}
      unoptimized
    />
  );
}
