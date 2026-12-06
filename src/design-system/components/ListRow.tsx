'use client';

import { Children, isValidElement, useId, type HTMLAttributes, type ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { Switch } from './Switch';
import { cx, type ForcedState, type IconName } from './utils';

export type ListRowTrailing = 'chevron' | 'switch' | 'none';

export interface ListRowProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Leading icon in a round tile. */
  icon?: IconName;
  /** Tile tint: neutral (default), care = marigold soft, ai = lilac soft (Sense only), danger = persimmon soft (overdue only). */
  iconTone?: 'neutral' | 'care' | 'ai' | 'danger';
  /** Leading round photo (pet, person, vet). */
  avatar?: { src: string; alt?: string };
  /** Trailing value in the record voice, e.g. "4.6 kg". */
  value?: ReactNode;
  /** Defaults to `chevron` for rows with href/onClick, otherwise `none`. */
  trailing?: ListRowTrailing;
  /** Switch rows: the whole row toggles. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Documentation only: force the pressed or focus look. */
  state?: ForcedState;
  className?: string;
}

export function ListRow({
  title,
  subtitle,
  icon,
  iconTone = 'neutral',
  avatar,
  value,
  trailing,
  checked,
  defaultChecked,
  onCheckedChange,
  href,
  onClick,
  disabled = false,
  state,
  className,
}: ListRowProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const subtitleId = `${id}-subtitle`;
  const switchId = `${id}-switch`;
  const interactive = Boolean(href || onClick);
  const trail: ListRowTrailing = trailing ?? (interactive ? 'chevron' : 'none');

  const leading = avatar ? (
    <span className={s.rowLeading}>
      {/* eslint-disable-next-line @next/next/no-img-element -- design-system primitive takes any image URL */}
      <img src={avatar.src} alt={avatar.alt ?? ''} loading="lazy" decoding="async" />
    </span>
  ) : icon ? (
    <span className={s.rowLeading} data-tone={iconTone === 'neutral' ? undefined : iconTone} aria-hidden="true">
      <Icon name={icon} size={20} />
    </span>
  ) : (
    <span className={s.rowEmpty} aria-hidden="true" />
  );

  const text = (
    <span className={s.rowText}>
      <span id={titleId} className={s.rowTitle}>
        {title}
      </span>
      {subtitle && (
        <span id={subtitleId} className={s.rowSubtitle}>
          {subtitle}
        </span>
      )}
    </span>
  );

  const trailingContent = (
    <span className={s.rowTrailing}>
      {value != null && <span className={s.rowValue}>{value}</span>}
      {trail === 'chevron' && (
        <span className={s.icon} aria-hidden="true">
          <Icon name="chevron-right" size={18} />
        </span>
      )}
      {trail === 'switch' && (
        <Switch
          id={switchId}
          checked={checked}
          defaultChecked={defaultChecked}
          onCheckedChange={onCheckedChange}
          disabled={disabled}
          aria-labelledby={titleId}
          aria-describedby={subtitle ? subtitleId : undefined}
        />
      )}
    </span>
  );

  const content = (
    <>
      {leading}
      {text}
      {trailingContent}
    </>
  );

  if (trail === 'switch') {
    return (
      <label
        htmlFor={switchId}
        className={cx(s.row, className)}
        data-switch="true"
        data-interactive={!disabled || undefined}
        data-disabled={disabled || undefined}
        data-state={state}
      >
        {content}
      </label>
    );
  }

  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        className={cx(s.row, className)}
        data-interactive={!disabled || undefined}
        data-state={state}
      >
        {content}
      </a>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cx(s.row, className)}
        data-interactive={!disabled || undefined}
        data-disabled={disabled || undefined}
        data-state={state}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={cx(s.row, className)} data-disabled={disabled || undefined} data-state={state}>
      {content}
    </div>
  );
}

export interface ListGroupProps extends HTMLAttributes<HTMLUListElement> {
  children: ReactNode;
}

/** White card holding rows, with hairline dividers between them. */
export function ListGroup({ children, className, ...rest }: ListGroupProps) {
  return (
    // role="list" keeps list semantics in Safari when list-style is removed.
    <ul role="list" {...rest} className={cx(s.list, className)}>
      {Children.toArray(children)
        .filter(isValidElement)
        .map((child, index) => (
          <li key={child.key ?? index}>{child}</li>
        ))}
    </ul>
  );
}
