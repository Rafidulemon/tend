'use client';

import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { cx, type IconName, type SurfaceContext } from './utils';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'size'> {
  /** Visible label, rendered as a mono record label above the field. */
  label: ReactNode;
  /** Help text under the field. Replaced by `error` when that is a string. */
  helper?: ReactNode;
  /** `true` marks the field invalid; a string also explains the problem. */
  error?: boolean | ReactNode;
  /** Fixed text before the input, e.g. "+880" or "@". */
  prefix?: ReactNode;
  /** Decorative icon at the end of the field. */
  trailingIcon?: IconName;
  /** Interactive trailing content (e.g. a "Send code" button). */
  trailing?: ReactNode;
  /** Shows a spinner and sets aria-busy, e.g. while checking availability. */
  loading?: boolean;
  /** Announced next to the spinner. */
  loadingLabel?: string;
  /** Surface the field sits on. On a white card it uses the sunken fill. */
  surface?: SurfaceContext;
  /** Documentation only: force the focus look. */
  state?: 'focus';
  /** Class for the outer wrapper. */
  className?: string;
  inputClassName?: string;
}

export function TextField({
  label,
  helper,
  error,
  prefix,
  trailingIcon,
  trailing,
  loading = false,
  loadingLabel = 'Loading',
  surface = 'canvas',
  state,
  className,
  inputClassName,
  id,
  disabled,
  ...inputProps
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? `${autoId}-input`;
  const helperId = `${autoId}-helper`;
  const prefixId = `${autoId}-prefix`;
  const invalid = Boolean(error);
  const errorMessage = error !== true && error ? error : null;
  const message = errorMessage ?? helper;
  const describedBy =
    [prefix != null ? prefixId : null, message ? helperId : null, inputProps['aria-describedby']]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <div className={cx(s.fieldRoot, className)}>
      <label htmlFor={inputId} className={s.label}>
        {label}
      </label>
      <div
        className={s.field}
        data-surface={surface}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
        data-state={state}
      >
        {prefix != null && (
          <span id={prefixId} className={s.fieldPrefix}>
            {prefix}
          </span>
        )}
        <input
          {...inputProps}
          id={inputId}
          disabled={disabled}
          className={cx(s.input, inputClassName)}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          aria-busy={loading || undefined}
        />
        {(loading || trailingIcon || trailing) && (
          <span className={s.fieldTrailing}>
            {loading ? (
              <>
                <span className={s.spin} aria-hidden="true">
                  <Icon name="spinner" size={18} />
                </span>
                <span className={s.srOnly} role="status">
                  {loadingLabel}
                </span>
              </>
            ) : (
              trailingIcon && (
                <span className={s.icon} aria-hidden="true">
                  <Icon name={trailingIcon} size={20} />
                </span>
              )
            )}
            {trailing}
          </span>
        )}
      </div>
      {message && (
        <p id={helperId} className={s.helper} data-tone={errorMessage ? 'error' : undefined}>
          {errorMessage && (
            <span className={s.icon} aria-hidden="true">
              <Icon name="alert" size={16} />
            </span>
          )}
          <span>{message}</span>
        </p>
      )}
    </div>
  );
}
