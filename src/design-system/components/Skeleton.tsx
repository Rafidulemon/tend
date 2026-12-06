import type { CSSProperties } from 'react';
import s from './components.module.css';
import { cx } from './utils';

export type SkeletonVariant = 'text' | 'block' | 'circle' | 'row' | 'card';

export interface SkeletonProps {
  /** Primitives (`text`, `block`, `circle`) are decorative; `row` and `card` are complete placeholders that announce `label`. */
  variant?: SkeletonVariant;
  width?: number | string;
  height?: number | string;
  /** Body lines in a `card` placeholder. */
  lines?: number;
  /** Announced to screen readers by `row` and `card` (role="status"). */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Loading placeholder on the sunken fill with a soft shimmer. The shimmer is
 * removed entirely under prefers-reduced-motion.
 */
export function Skeleton({
  variant = 'text',
  width,
  height,
  lines = 2,
  label = 'Loading',
  className,
  style,
}: SkeletonProps) {
  if (variant === 'row') {
    return (
      <div role="status" className={cx(s.skelRow, className)} style={style}>
        <span className={s.srOnly}>{label}</span>
        <span className={s.skel} data-shape="circle" style={{ width: 40, height: 40 }} aria-hidden="true" />
        <span className={s.skelStack} aria-hidden="true">
          <span className={s.skel} data-shape="text" style={{ width: '62%' }} />
          <span className={s.skel} data-shape="text" style={{ width: '40%', height: 10 }} />
        </span>
        <span className={s.skel} data-shape="text" style={{ width: 44, height: 10 }} aria-hidden="true" />
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div role="status" className={cx(s.skelCard, className)} style={style}>
        <span className={s.srOnly}>{label}</span>
        <span className={s.skel} data-shape="text" style={{ width: '34%', height: 10 }} aria-hidden="true" />
        <span className={s.skel} data-shape="text" style={{ width: '72%', height: 16 }} aria-hidden="true" />
        {Array.from({ length: lines }, (_, i) => (
          <span
            key={i}
            className={s.skel}
            data-shape="text"
            style={{ width: i === lines - 1 ? '58%' : '100%' }}
            aria-hidden="true"
          />
        ))}
      </div>
    );
  }

  return (
    <span
      className={cx(s.skel, className)}
      data-shape={variant}
      aria-hidden="true"
      style={{
        width: width ?? (variant === 'circle' ? 40 : '100%'),
        height: height ?? (variant === 'text' ? 12 : variant === 'circle' ? 40 : 80),
        ...style,
      }}
    />
  );
}
