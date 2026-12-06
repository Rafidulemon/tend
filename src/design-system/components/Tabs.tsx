'use client';

import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import s from './components.module.css';
import { cx, type SurfaceContext } from './utils';

/** Arrow / Home / End navigation shared by both controls (selection follows focus). */
function rovingKeyHandler(selector: string, onPick: (el: HTMLElement) => void) {
  return (event: KeyboardEvent<HTMLElement>) => {
    const keys = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(selector)).filter(
      (el) => !(el as HTMLButtonElement).disabled,
    );
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    let next = current;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % items.length;
    else next = (current - 1 + items.length) % items.length;
    event.preventDefault();
    items[next].focus();
    onPick(items[next]);
  };
}

/* --------------------------------------------------------------- Segmented */

export interface SegmentOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  options: SegmentOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible name of the group, e.g. "Repeat". */
  label: string;
  /** Surface it sits on: `card` (default) uses a sunken track, `canvas` a white track. */
  surface?: SurfaceContext;
  /** Documentation only: show the focus ring on the selected segment. */
  state?: 'focus';
  className?: string;
}

/** Pick one of 2–4 short options (radiogroup). For switching views use `Tabs`. */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onChange,
  label,
  surface = 'card',
  state,
  className,
}: SegmentedControlProps) {
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? inner;
  const hasCurrent = options.some((o) => o.value === current && !o.disabled);
  const firstEnabled = options.find((o) => !o.disabled)?.value;

  const pick = (next: string) => {
    if (value === undefined) setInner(next);
    if (next !== current) onChange?.(next);
  };

  const onKeyDown = rovingKeyHandler('[role="radio"]', (el) => {
    const next = el.dataset.value;
    if (next) pick(next);
  });

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx(s.segmented, className)}
      data-surface={surface}
      onKeyDown={onKeyDown}
    >
      {options.map((option) => {
        const on = option.value === current;
        const tabbable = hasCurrent ? on : option.value === firstEnabled;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={tabbable ? 0 : -1}
            disabled={option.disabled}
            data-value={option.value}
            data-state={on ? state : undefined}
            className={cx(s.segment, s.hit)}
            onClick={() => pick(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------- Underline tabs */

export interface TabItem {
  value: string;
  label: ReactNode;
  /** Small mono count after the label. */
  count?: number | string;
  /** Panel content. When any item has content, the panels are rendered and linked. */
  content?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible name of the tab list, e.g. "Mishti's records". */
  label: string;
  /** Documentation only: show the focus ring on the selected tab. */
  state?: 'focus';
  id?: string;
  className?: string;
}

/** Underline tabs for switching between views of one subject. */
export function Tabs({ items, value, defaultValue, onChange, label, state, id, className }: TabsProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value);
  const current = value ?? inner;
  const withPanels = items.some((item) => item.content !== undefined);

  const pick = (next: string) => {
    if (value === undefined) setInner(next);
    if (next !== current) onChange?.(next);
  };

  const onKeyDown = rovingKeyHandler('[role="tab"]', (el) => {
    const next = el.dataset.value;
    if (next) pick(next);
  });

  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className={s.tablist} onKeyDown={onKeyDown}>
        {items.map((item) => {
          const on = item.value === current;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.value}`}
              aria-selected={on}
              aria-controls={withPanels ? `${baseId}-panel-${item.value}` : undefined}
              tabIndex={on ? 0 : -1}
              disabled={item.disabled}
              data-value={item.value}
              data-state={on ? state : undefined}
              className={s.tab}
              onClick={() => pick(item.value)}
            >
              <span>{item.label}</span>
              {item.count != null && <span className={s.tabCount}>{item.count}</span>}
            </button>
          );
        })}
      </div>
      {withPanels &&
        items.map((item) => (
          <div
            key={item.value}
            role="tabpanel"
            id={`${baseId}-panel-${item.value}`}
            aria-labelledby={`${baseId}-tab-${item.value}`}
            tabIndex={0}
            hidden={item.value !== current}
            className={s.tabpanel}
          >
            {item.content}
          </div>
        ))}
    </div>
  );
}
