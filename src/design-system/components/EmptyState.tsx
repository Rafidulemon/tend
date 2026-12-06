import type { HTMLAttributes, ReactNode } from 'react';
import s from './components.module.css';
import { cx } from './utils';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Illustration URL, e.g. a species from `SPECIES` in '@/design-system/species' (/design-system/species/cat.svg). */
  src?: string;
  /** Alt text for the illustration. Empty (decorative) by default because the title carries the meaning. */
  alt?: string;
  title: ReactNode;
  titleAs?: 'h2' | 'h3' | 'p';
  text?: ReactNode;
  /** Call to action, usually one Button. */
  action?: ReactNode;
  /** Puts the state on a white card (for use on the sage canvas). */
  framed?: boolean;
}

/** What to show when a list is empty: a species illustration, one sentence and one next step. */
export function EmptyState({
  src,
  alt = '',
  title,
  titleAs: TitleTag = 'h2',
  text,
  action,
  framed = false,
  className,
  ...rest
}: EmptyStateProps) {
  return (
    <section {...rest} className={cx(s.empty, className)} data-framed={framed || undefined}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- static SVG illustration, nothing to optimise
        <img src={src} alt={alt} className={s.emptyArt} width={136} height={136} decoding="async" />
      )}
      <TitleTag className={s.emptyTitle}>{title}</TitleTag>
      {text && <p className={s.emptyText}>{text}</p>}
      {action && <div className={s.emptyAction}>{action}</div>}
    </section>
  );
}
