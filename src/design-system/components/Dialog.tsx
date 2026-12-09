'use client';

import { useId, type ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import { Button } from './Button';
import s from './components.module.css';
import { useModalDialog } from './useModalDialog';
import { cx, type IconName } from './utils';

export interface DialogAction {
  label: ReactNode;
  onClick?: () => void;
  loading?: boolean;
}

export interface DialogProps {
  open: boolean;
  /** Called on Escape and backdrop tap. */
  onClose?: () => void;
  title: ReactNode;
  /** Body copy: say what happens, plainly and calmly. */
  children?: ReactNode;
  icon?: IconName;
  /** `danger` = destructive confirmation: Persimmon primary, alertdialog role, focus starts on the safe action. */
  tone?: 'default' | 'danger';
  primaryAction: DialogAction;
  secondaryAction?: DialogAction;
  /** Static specimen: renders inside the nearest positioned ancestor instead of the top layer. */
  inline?: boolean;
  className?: string;
}

/** Short confirmation that interrupts the flow. Prefer a Sheet for anything with inputs. */
export function Dialog({
  open,
  onClose,
  title,
  children,
  icon,
  tone = 'default',
  primaryAction,
  secondaryAction,
  inline = false,
  className,
}: DialogProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const bodyId = `${id}-body`;
  const { ref, handlers } = useModalDialog(open, onClose, !inline);
  const danger = tone === 'danger';
  const role = danger ? 'alertdialog' : 'dialog';
  // A static specimen sits in the page, so its title must not join the page outline.
  const Title = inline ? 'p' : 'h2';

  const panel = (
    <div
      className={cx(s.dialog, className)}
      data-tone={tone}
      role={inline ? role : undefined}
      aria-labelledby={inline ? titleId : undefined}
      aria-describedby={inline && children ? bodyId : undefined}
    >
      {icon && (
        <span className={s.dialogIcon} aria-hidden="true">
          <Icon name={icon} size={24} />
        </span>
      )}
      <Title id={titleId} className={s.overlayTitle}>
        {title}
      </Title>
      {children && (
        <div id={bodyId} className={s.overlayBody}>
          {children}
        </div>
      )}
      <div className={s.overlayActions}>
        <Button
          variant={danger ? 'danger' : 'primary'}
          size="lg"
          fullWidth
          loading={primaryAction.loading}
          onClick={primaryAction.onClick}
        >
          {primaryAction.label}
        </Button>
        {secondaryAction && (
          <Button
            variant="ghost"
            size="lg"
            fullWidth
            loading={secondaryAction.loading}
            onClick={secondaryAction.onClick ?? onClose}
            data-autofocus={danger || undefined}
          >
            {secondaryAction.label}
          </Button>
        )}
      </div>
    </div>
  );

  if (inline) {
    if (!open) return null;
    return (
      <div className={s.stage}>
        <div className={s.stageOverlay} aria-hidden="true" />
        {panel}
      </div>
    );
  }

  return (
    <dialog
      ref={ref}
      role={danger ? 'alertdialog' : undefined}
      className={s.modal}
      aria-labelledby={titleId}
      aria-describedby={children ? bodyId : undefined}
      {...handlers}
    >
      {open && panel}
    </dialog>
  );
}
