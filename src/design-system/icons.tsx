import type { CSSProperties } from 'react';
import {
  ICON_DATA,
  ICON_GROUP_ORDER,
  ICON_NAME_LIST,
  type IconGroup,
  type IconName,
} from './icons.generated';

export type { IconGroup, IconName };

/** Every icon name, ordered by group. */
export const ICON_NAMES: readonly IconName[] = ICON_NAME_LIST;

/** Group → icon names, in display order (navigation, care, health, vet, shop, actions, status, form). */
export const ICON_GROUPS: Readonly<Record<IconGroup, readonly IconName[]>> = (() => {
  const groups = {} as Record<IconGroup, IconName[]>;
  for (const group of ICON_GROUP_ORDER) groups[group] = [];
  for (const name of ICON_NAME_LIST) groups[ICON_DATA[name].group].push(name);
  return groups;
})();

export function isIconName(name: string): name is IconName {
  return Object.prototype.hasOwnProperty.call(ICON_DATA, name);
}

export interface IconProps {
  /** Icon name from the Pawly set. Unknown names render an empty, correctly sized box. */
  name: IconName | (string & {});
  /** Width and height (px number or any CSS length). */
  size?: number | string;
  strokeWidth?: number;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Pawly line icon: 24×24 grid, 1.8 stroke, round caps and joins, `currentColor`.
 * `<Icon name="paw" />` is decorative; `<Icon name="bell" label="Notifications" />` is announced.
 */
export function Icon({ name, size = 24, strokeWidth = 1.8, label, className, style }: IconProps) {
  const markup = isIconName(name) ? ICON_DATA[name].svg : '';
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      data-icon={name}
      className={className}
      style={style}
      {...a11y}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
