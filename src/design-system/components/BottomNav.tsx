import type { MouseEvent } from 'react';
import { Icon } from '@/design-system/icons';
import s from './components.module.css';
import { cx, type ForcedState, type IconName } from './utils';

export interface BottomNavItem {
  key: string;
  label: string;
  icon: IconName;
  href?: string;
  /** `true` shows a dot, a number shows a count (capped at 99+). */
  badge?: boolean | number;
  /** Spoken with the label when there is a badge, e.g. "3 new". Defaults to "{count} new", or "new" for a dot. */
  badgeLabel?: string;
}

export interface BottomNavProps {
  items: BottomNavItem[];
  /** Key of the current section; it gets the marigold circle. */
  activeKey: string;
  onSelect?: (key: string, event: MouseEvent<HTMLElement>) => void;
  /** Accessible name of the navigation landmark. */
  label?: string;
  /** `fixed` floats above the page bottom; `static` sits in flow (specimens, previews). */
  position?: 'fixed' | 'static';
  /** Documentation only: force a look on one item. */
  forced?: { key: string; state: ForcedState };
  className?: string;
}

/**
 * Floating Pine Ink dock. Every destination is an icon-only 48 px circle with an accessible
 * name (and a tooltip on desktop); the current one is filled Marigold. Icons only keeps the
 * dock compact enough for a sixth destination later (KAN-101).
 */
export function BottomNav({
  items,
  activeKey,
  onSelect,
  label = 'Main',
  position = 'fixed',
  forced,
  className,
}: BottomNavProps) {
  return (
    <nav aria-label={label} className={cx(s.dock, className)} data-position={position}>
      <ul className={s.dockList}>
        {items.map((item) => {
          const active = item.key === activeKey;
          const hasBadge = item.badge !== undefined && item.badge !== false && item.badge !== 0;
          const count = typeof item.badge === 'number' ? (item.badge > 99 ? '99+' : String(item.badge)) : null;
          const badgeText = item.badgeLabel ?? (count ? `${count} new` : 'new');
          const name = hasBadge ? `${item.label}, ${badgeText}` : item.label;
          const common = {
            className: s.dockItem,
            'aria-current': active ? ('page' as const) : undefined,
            'aria-label': name,
            title: item.label,
            'data-state': forced?.key === item.key ? forced.state : undefined,
            onClick: onSelect ? (event: MouseEvent<HTMLElement>) => onSelect(item.key, event) : undefined,
          };
          const inner = (
            <>
              <span className={s.icon} aria-hidden="true">
                <Icon name={item.icon} size={22} />
              </span>
              {hasBadge && (
                <span className={s.dockBadge} data-count={count ? 'true' : undefined} aria-hidden="true">
                  {count}
                </span>
              )}
            </>
          );
          return (
            <li key={item.key} data-active={active || undefined}>
              {item.href ? (
                <a href={item.href} {...common}>
                  {inner}
                </a>
              ) : (
                <button type="button" {...common}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
