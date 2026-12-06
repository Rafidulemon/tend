import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { cx, type ForcedState, type IconName } from './utils';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: ReactNode;
  /** primary = Pine Ink, accent = Marigold (one care CTA per screen), secondary = outline, ghost, danger = Persimmon (destructive only). */
  variant?: ButtonVariant;
  /** lg 56px, md 48px, sm 36px (sm keeps a 44px hit area). */
  size?: ButtonSize;
  iconLeft?: IconName;
  iconRight?: IconName;
  fullWidth?: boolean;
  /** Shows a spinner, sets aria-busy and ignores clicks while keeping focus on the button. */
  loading?: boolean;
  /** Optional text announced and shown while loading, e.g. "Saving…". */
  loadingLabel?: ReactNode;
  /** Documentation only: force the pressed or focus look. */
  state?: ForcedState;
}

const ICON_SIZE: Record<ButtonSize, number> = { lg: 20, md: 18, sm: 16 };

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  iconLeft,
  iconRight,
  fullWidth = false,
  loading = false,
  loadingLabel,
  state,
  className,
  type = 'button',
  disabled,
  onClick,
  ...rest
}: ButtonProps) {
  const iconSize = ICON_SIZE[size];
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={handleClick}
      className={cx(s.btn, size === 'sm' && s.hit, className)}
      data-variant={variant}
      data-size={size}
      data-full={fullWidth || undefined}
      data-state={state}
    >
      {loading ? (
        <span className={s.spin} aria-hidden="true">
          <Icon name="spinner" size={iconSize} />
        </span>
      ) : (
        iconLeft && (
          <span className={s.icon} aria-hidden="true">
            <Icon name={iconLeft} size={iconSize} />
          </span>
        )
      )}
      <span className={s.btnLabel}>{loading && loadingLabel ? loadingLabel : children}</span>
      {iconRight && !loading && (
        <span className={s.icon} aria-hidden="true">
          <Icon name={iconRight} size={iconSize} />
        </span>
      )}
    </button>
  );
}
