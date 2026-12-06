'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { cx, type SurfaceContext } from './utils';

export interface SelectOption {
  value: string;
  label: string;
  /** Secondary line under the option label. */
  hint?: string;
  disabled?: boolean;
}

export interface SelectProps {
  label: ReactNode;
  options: SelectOption[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  placeholder?: string;
  helper?: ReactNode;
  /** `true` marks the field invalid; a string also explains the problem. */
  error?: boolean | ReactNode;
  disabled?: boolean;
  /** Controlled open state (the gallery forces it open). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `overlay` floats the listbox over content; `inline` pushes content down (static specimens, sheets). */
  listboxPlacement?: 'overlay' | 'inline';
  surface?: SurfaceContext;
  /** Documentation only: force the focus look. */
  state?: 'focus';
  name?: string;
  id?: string;
  className?: string;
}

/**
 * Select-only combobox (WAI-ARIA APG pattern): focus stays on the trigger and the
 * active option is exposed through aria-activedescendant.
 */
export function Select({
  label,
  options,
  value,
  defaultValue = null,
  onChange,
  placeholder = 'Choose…',
  helper,
  error,
  disabled = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  listboxPlacement = 'overlay',
  surface = 'canvas',
  state,
  name,
  id,
  className,
}: SelectProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const labelId = `${baseId}-label`;
  const valueId = `${baseId}-value`;
  const listId = `${baseId}-listbox`;
  const helperId = `${baseId}-helper`;
  const optionId = (index: number) => `${baseId}-option-${index}`;

  const [innerValue, setInnerValue] = useState<string | null>(defaultValue);
  const selectedValue = value !== undefined ? value : innerValue;
  const selectedIndex = options.findIndex((o) => o.value === selectedValue);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const isOpen = !disabled && (openProp !== undefined ? openProp : innerOpen);
  const [activeIndex, setActiveIndex] = useState(selectedIndex >= 0 ? selectedIndex : 0);

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ text: '', at: 0 });

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  };

  const commit = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    if (value === undefined) setInnerValue(option.value);
    onChange?.(option.value);
    setOpen(false);
  };

  const scrollToOption = (index: number) => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  };

  const moveTo = (index: number) => {
    setActiveIndex(index);
    scrollToOption(index);
  };

  const step = (from: number, delta: 1 | -1) => {
    for (let i = 1; i <= options.length; i += 1) {
      const next = (from + delta * i + options.length) % options.length;
      if (!options[next].disabled) return next;
    }
    return from;
  };

  const openAt = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  // Close when the pointer goes down outside the component.
  useEffect(() => {
    if (!isOpen || openProp !== undefined) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setInnerOpen(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [isOpen, openProp, onOpenChange]);

  const firstEnabled = options.findIndex((o) => !o.disabled);
  const lastEnabled = options.length - 1 - [...options].reverse().findIndex((o) => !o.disabled);
  const startIndex = selectedIndex >= 0 ? selectedIndex : Math.max(firstEnabled, 0);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || options.length === 0) return;
    const { key } = event;

    if (!isOpen) {
      if (key === 'ArrowDown' || key === 'ArrowUp' || key === 'Enter' || key === ' ') {
        event.preventDefault();
        openAt(key === 'ArrowUp' && selectedIndex < 0 ? lastEnabled : startIndex);
      }
      return;
    }

    switch (key) {
      case 'ArrowDown':
        event.preventDefault();
        moveTo(step(activeIndex, 1));
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (event.altKey) {
          commit(activeIndex);
          return;
        }
        moveTo(step(activeIndex, -1));
        return;
      case 'Home':
        event.preventDefault();
        moveTo(firstEnabled);
        return;
      case 'End':
        event.preventDefault();
        moveTo(lastEnabled);
        return;
      case 'Enter':
      case ' ':
        event.preventDefault();
        commit(activeIndex);
        return;
      case 'Escape':
        event.preventDefault();
        setOpen(false);
        return;
      case 'Tab':
        setOpen(false);
        return;
      default:
        break;
    }

    // Type-ahead: jump to the next option starting with the typed characters.
    if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = event.timeStamp;
      const buffer = now - typeahead.current.at > 600 ? key : typeahead.current.text + key;
      typeahead.current = { text: buffer, at: now };
      const needle = buffer.toLocaleLowerCase();
      // One character cycles from the next option; a longer run refines from the current one.
      const offset = buffer.length === 1 ? 1 : 0;
      for (let i = 0; i < options.length; i += 1) {
        const index = (activeIndex + offset + i) % options.length;
        const option = options[index];
        if (!option.disabled && option.label.toLocaleLowerCase().startsWith(needle)) {
          moveTo(index);
          break;
        }
      }
    }
  };

  const invalid = Boolean(error);
  const errorMessage = error !== true && error ? error : null;
  const message = errorMessage ?? helper;

  return (
    <div ref={rootRef} className={cx(s.fieldRoot, className)}>
      <span id={labelId} className={s.label}>
        {label}
      </span>
      <div className={s.selectWrap}>
        <button
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-labelledby={`${labelId} ${valueId}`}
          aria-activedescendant={isOpen && options[activeIndex] ? optionId(activeIndex) : undefined}
          aria-invalid={invalid || undefined}
          aria-describedby={message ? helperId : undefined}
          disabled={disabled}
          className={cx(s.field, s.selectTrigger)}
          data-surface={surface}
          data-invalid={invalid || undefined}
          data-disabled={disabled || undefined}
          data-state={state}
          onClick={() => (isOpen ? setOpen(false) : openAt(startIndex))}
          onKeyDown={onKeyDown}
        >
          <span id={valueId} className={s.selectValue} data-placeholder={!selected || undefined}>
            {selected ? selected.label : placeholder}
          </span>
          <span className={s.selectChevron} aria-hidden="true">
            <Icon name="chevron-down" size={20} />
          </span>
        </button>
        {isOpen && (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={labelId}
            tabIndex={-1}
            className={s.listbox}
            data-inline={listboxPlacement === 'inline' || undefined}
          >
            {options.map((option, index) => (
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={index === selectedIndex}
                aria-disabled={option.disabled || undefined}
                data-index={index}
                data-active={index === activeIndex || undefined}
                className={s.option}
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => !option.disabled && activeIndex !== index && setActiveIndex(index)}
                onClick={() => commit(index)}
              >
                <span className={s.optionText}>
                  <span>{option.label}</span>
                  {option.hint && <span className={s.optionHint}>{option.hint}</span>}
                </span>
                {index === selectedIndex && (
                  <span className={s.icon} aria-hidden="true">
                    <Icon name="check" size={18} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      {name && <input type="hidden" name={name} value={selectedValue ?? ''} />}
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
