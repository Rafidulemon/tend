/** Any icon name in the Pawly set. */
export type { IconName } from '@/design-system/icons';

/**
 * Forces an interaction state for documentation (the gallery uses it to show
 * `pressed` / `focus` without a pointer or keyboard). Leave unset in product code.
 */
export type ForcedState = 'pressed' | 'focus';

/** Where a component sits, so it can pick a fill that contrasts with it. */
export type SurfaceContext = 'canvas' | 'card';

/** Joins class names, skipping falsy values. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
