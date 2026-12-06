import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { cx, type IconName } from './utils';

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'role'> {
  tone?: ToastTone;
  title: ReactNode;
  message?: ReactNode;
  /** One short action, e.g. Undo or Retry. */
  action?: { label: ReactNode; onClick?: () => void };
  /** Shows a close button when provided. */
  onDismiss?: () => void;
  dismissLabel?: string;
  /** Override the tone icon. */
  icon?: IconName;
  /**
   * `polite` (default) for success/info, `assertive` for errors. Use `off` for static specimens,
   * or when the toast is rendered inside a ToastRegion that already announces.
   */
  live?: 'polite' | 'assertive' | 'off';
  /** Set false to skip the entrance animation (static specimens). */
  animate?: boolean;
}

const TONE_ICON: Record<ToastTone, IconName> = { success: 'check', error: 'alert', info: 'info' };

/** Brief, calm feedback after an action. Never the only place an error is explained. */
export function Toast({
  tone = 'info',
  title,
  message,
  action,
  onDismiss,
  dismissLabel = 'Dismiss',
  icon,
  live,
  animate = true,
  className,
  ...rest
}: ToastProps) {
  const politeness = live ?? (tone === 'error' ? 'assertive' : 'polite');
  const role = politeness === 'off' ? undefined : politeness === 'assertive' ? 'alert' : 'status';

  return (
    <div
      {...rest}
      role={role}
      className={cx(s.toast, className)}
      data-tone={tone}
      data-animate={animate ? undefined : 'false'}
    >
      <span className={s.toastIcon} aria-hidden="true">
        <Icon name={icon ?? TONE_ICON[tone]} size={18} />
      </span>
      <span className={s.toastText}>
        <span className={s.toastTitle}>{title}</span>
        {message && <span className={s.toastMessage}>{message}</span>}
      </span>
      {action && (
        <button type="button" className={cx(s.toastAction, s.hit)} onClick={action.onClick}>
          {action.label}
        </button>
      )}
      {onDismiss && (
        <button type="button" className={cx(s.toastDismiss, s.hit)} aria-label={dismissLabel} onClick={onDismiss}>
          <Icon name="close" size={18} />
        </button>
      )}
    </div>
  );
}

export interface ToastRegionProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** `fixed` above the dock (default), `absolute` inside a positioned frame, `static` in flow. */
  position?: 'fixed' | 'absolute' | 'static';
  /** Accessible name of the region. */
  label?: string;
}

/** Always-mounted container for toasts. Render toasts inside with `live="off"`; the region announces them. */
export function ToastRegion({ children, position = 'fixed', label = 'Notifications', className, ...rest }: ToastRegionProps) {
  return (
    <div
      {...rest}
      role="region"
      aria-label={label}
      aria-live="polite"
      aria-relevant="additions text"
      className={cx(s.toastRegion, className)}
      data-position={position}
    >
      {children}
    </div>
  );
}
