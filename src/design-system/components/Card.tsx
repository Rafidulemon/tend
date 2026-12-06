import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { Skeleton } from './Skeleton';
import { cx, type ForcedState, type IconName } from './utils';

/**
 * surface = plain white card · photo = image on top · sense = lilac, AI content only ·
 * alert = persimmon edge, overdue records only · stat = one big number.
 */
export type CardVariant = 'surface' | 'photo' | 'sense' | 'alert' | 'stat';

export interface CardStat {
  value: ReactNode;
  unit?: ReactNode;
  /** Change line under the value, e.g. "+0.2 kg this month". */
  delta?: ReactNode;
  deltaTone?: 'neutral' | 'danger';
}

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  variant?: CardVariant;
  /** Mono label above the title, e.g. "Record alert · Today 10:00". */
  kicker?: ReactNode;
  /** Icon before the kicker. Defaults to `sense` for sense cards and `alert` for alert cards. */
  kickerIcon?: IconName | null;
  title?: ReactNode;
  titleAs?: 'h2' | 'h3' | 'h4' | 'p';
  /** Makes the whole card a link (the title carries the link; the hit area covers the card). */
  href?: string;
  /** A button beside the title, kept clickable above the card link. */
  action?: ReactNode;
  /** Photo for the `photo` variant. */
  media?: { src: string; alt: string };
  stat?: CardStat;
  loading?: boolean;
  loadingLabel?: string;
  /** Documentation only: force the pressed or focus look. */
  state?: ForcedState;
  children?: ReactNode;
}

const DEFAULT_KICKER_ICON: Partial<Record<CardVariant, IconName>> = { sense: 'sense', alert: 'alert' };

export function Card({
  variant = 'surface',
  kicker,
  kickerIcon,
  title,
  titleAs: TitleTag = 'h3',
  href,
  action,
  media,
  stat,
  loading = false,
  loadingLabel = 'Loading',
  state,
  className,
  children,
  ...rest
}: CardProps) {
  const titleId = useId();
  const icon = kickerIcon === null ? undefined : (kickerIcon ?? DEFAULT_KICKER_ICON[variant]);

  return (
    <article
      {...rest}
      className={cx(s.card, className)}
      data-variant={variant}
      data-state={state}
      aria-busy={loading || undefined}
      aria-labelledby={title && !rest['aria-label'] ? titleId : undefined}
    >
      {media && (
        <div className={s.cardMedia}>
          {/* eslint-disable-next-line @next/next/no-img-element -- design-system primitive takes any image URL */}
          <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
        </div>
      )}
      {kicker && (
        <p className={cx(s.label, s.cardKicker)}>
          {icon && (
            <span className={s.icon} aria-hidden="true">
              <Icon name={icon} size={14} />
            </span>
          )}
          <span>{kicker}</span>
        </p>
      )}
      {(title || action) && (
        <div className={s.cardHead}>
          {title && (
            <TitleTag id={titleId} className={s.cardTitle}>
              {href && !loading ? (
                <a href={href} className={s.cardLink}>
                  {title}
                </a>
              ) : (
                title
              )}
            </TitleTag>
          )}
          {action && !loading && <div className={s.cardAction}>{action}</div>}
        </div>
      )}
      {loading ? (
        <div className={s.cardSkeleton} role="status">
          <span className={s.srOnly}>{loadingLabel}</span>
          <Skeleton variant="text" width="88%" />
          <Skeleton variant="text" width="64%" />
        </div>
      ) : (
        <>
          {stat && (
            <div className={s.statRow}>
              <span className={s.statValue}>{stat.value}</span>
              {stat.unit && <span className={s.statUnit}>{stat.unit}</span>}
            </div>
          )}
          {stat?.delta && (
            <span className={s.statDelta} data-tone={stat.deltaTone === 'danger' ? 'danger' : undefined}>
              {stat.delta}
            </span>
          )}
          {children && <div className={s.cardBody}>{children}</div>}
        </>
      )}
    </article>
  );
}
