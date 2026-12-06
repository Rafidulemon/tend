'use client';

import type { ButtonHTMLAttributes, HTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { cx, type ForcedState, type IconName, type SurfaceContext } from './utils';

export type ChipKind = 'filter' | 'choice';

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'role'> {
  children: ReactNode;
  /** filter = toggles on its own (aria-pressed); choice = one of a set inside a radio ChipGroup (role="radio"). */
  kind?: ChipKind;
  selected?: boolean;
  icon?: IconName;
  /** Small mono count after the label, e.g. how many log entries match. */
  count?: number | string;
  /** Surface the chip sits on: white chips on the sage canvas, sunken chips on a white card. */
  surface?: SurfaceContext;
  /** Documentation only: force the pressed or focus look. */
  state?: ForcedState;
}

/** Filter or choice chip. For a removable value use `InputChip`. */
export function Chip({
  children,
  kind = 'filter',
  selected = false,
  icon,
  count,
  surface = 'canvas',
  state,
  className,
  type = 'button',
  ...rest
}: ChipProps) {
  const a11y =
    kind === 'choice'
      ? ({ role: 'radio', 'aria-checked': selected } as const)
      : ({ 'aria-pressed': selected } as const);

  return (
    <button
      {...rest}
      {...a11y}
      type={type}
      className={cx(s.chip, s.hit, className)}
      data-surface={surface}
      data-state={state}
    >
      {icon && (
        <span className={s.icon} aria-hidden="true">
          <Icon name={icon} size={16} />
        </span>
      )}
      <span>{children}</span>
      {count != null && <span className={s.chipCount}>{count}</span>}
    </button>
  );
}

export interface InputChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  children: ReactNode;
  /** Accessible name for the remove button, e.g. "Remove chicken allergy". */
  removeLabel: string;
  onRemove?: () => void;
  icon?: IconName;
  disabled?: boolean;
  surface?: SurfaceContext;
  /** Documentation only: force the pressed or focus look on the remove button. */
  state?: ForcedState;
}

/** A value the person entered (allergy, tag, ingredient) with a remove button. */
export function InputChip({
  children,
  removeLabel,
  onRemove,
  icon,
  disabled = false,
  surface = 'canvas',
  state,
  className,
  ...rest
}: InputChipProps) {
  return (
    <span
      {...rest}
      className={cx(s.chip, className)}
      data-kind="input"
      data-surface={surface}
      data-disabled={disabled || undefined}
    >
      {icon && (
        <span className={s.icon} aria-hidden="true">
          <Icon name={icon} size={16} />
        </span>
      )}
      <span>{children}</span>
      <button
        type="button"
        className={cx(s.chipRemove, s.hit)}
        aria-label={removeLabel}
        disabled={disabled}
        onClick={onRemove}
        data-state={state}
      >
        <Icon name="close" size={14} />
      </button>
    </span>
  );
}

export interface ChipGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Accessible name of the set, e.g. "Task type". */
  label: string;
  /** `radio` for choice chips (single select, arrow keys move the selection); `group` otherwise. */
  type?: 'radio' | 'group';
}

export function ChipGroup({ children, label, type = 'group', className, onKeyDown, ...rest }: ChipGroupProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (type !== 'radio' || event.defaultPrevented) return;
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
    if (!forward && !back) return;
    const radios = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'),
    );
    const current = radios.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0 || radios.length === 0) return;
    event.preventDefault();
    const next = radios[(current + (forward ? 1 : -1) + radios.length) % radios.length];
    next.focus();
    next.click();
  };

  return (
    <div
      {...rest}
      role={type === 'radio' ? 'radiogroup' : 'group'}
      aria-label={label}
      className={cx(s.chipGroup, className)}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}
