'use client';

import { useId, useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { cx, type ForcedState } from './utils';

export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value' | 'defaultChecked' | 'role' | 'children'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Visible label beside the switch. Without it, pass aria-label or aria-labelledby. */
  label?: ReactNode;
  /** Documentation only: force the pressed or focus look. */
  state?: ForcedState;
}

/** On/off control (role="switch"). The thumb shows a check when on, so state never relies on colour alone. */
export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  state,
  className,
  onClick,
  disabled,
  ...rest
}: SwitchProps) {
  const labelId = useId();
  const [inner, setInner] = useState(defaultChecked);
  const isOn = checked ?? inner;

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (checked === undefined) setInner(!isOn);
    onCheckedChange?.(!isOn);
  };

  const control = (
    <button
      {...rest}
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-labelledby={label ? labelId : rest['aria-labelledby']}
      disabled={disabled}
      onClick={toggle}
      className={cx(s.switch, s.hit, !label && className)}
      data-state={state}
    >
      <span className={s.switchThumb} aria-hidden="true">
        <span className={s.switchCheck}>
          <Icon name="check" size={14} />
        </span>
      </span>
    </button>
  );

  if (!label) return control;

  return (
    <label className={cx(s.switchLabel, className)}>
      <span id={labelId}>{label}</span>
      {control}
    </label>
  );
}
