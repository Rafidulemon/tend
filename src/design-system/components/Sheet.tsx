'use client';

import { useId, type ReactNode } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { useModalDialog } from './useModalDialog';
import { cx } from './utils';

export interface SheetProps {
  open: boolean;
  /** Called on Escape, backdrop tap and the close button. Omit to hide the close button. */
  onClose?: () => void;
  title: ReactNode;
  /** Mono label above the title, e.g. "Mishti · 4 of 8 done". */
  kicker?: ReactNode;
  /** Short supporting text under the title (linked as the description). */
  description?: ReactNode;
  children?: ReactNode;
  /** Stacked full-width buttons at the bottom. Put the main action first. */
  actions?: ReactNode;
  closeLabel?: string;
  /**
   * Static specimen: renders in flow inside the nearest positioned ancestor
   * (with its own scrim) instead of opening a modal in the top layer.
   */
  inline?: boolean;
  className?: string;
}

/** Bottom sheet for a focused task on top of the current screen (log a meal, pick a time). */
export function Sheet({
  open,
  onClose,
  title,
  kicker,
  description,
  children,
  actions,
  closeLabel = 'Close',
  inline = false,
  className,
}: SheetProps) {
  const id = useId();
  const titleId = `${id}-title`;
  const descId = `${id}-desc`;
  const { ref, handlers } = useModalDialog(open, onClose, !inline);
  // A static specimen sits in the page, so its title must not join the page outline.
  const Title = inline ? 'p' : 'h2';

  const panel = (
    <div
      className={cx(s.sheet, className)}
      role={inline ? 'dialog' : undefined}
      aria-labelledby={inline ? titleId : undefined}
      aria-describedby={inline && description ? descId : undefined}
    >
      <span className={s.sheetHandle} aria-hidden="true" />
      <div className={s.overlayHead}>
        <div className={s.overlayHeadText}>
          {kicker && <p className={s.label}>{kicker}</p>}
          <Title id={titleId} className={s.overlayTitle}>
            {title}
          </Title>
        </div>
        {onClose && (
          <button type="button" className={cx(s.closeBtn, s.hit)} aria-label={closeLabel} onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        )}
      </div>
      {description && (
        <p id={descId} className={s.overlayBody}>
          {description}
        </p>
      )}
      {children}
      {actions && <div className={s.overlayActions}>{actions}</div>}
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
      className={s.modal}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      {...handlers}
    >
      {open && panel}
    </dialog>
  );
}
