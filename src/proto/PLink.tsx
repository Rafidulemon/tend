'use client';

import Link from 'next/link';
import { createContext, useContext, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { toSlug } from './registry';

/** "live" screens navigate; "static" screens (thumbnails, previews) render inert. */
export const ProtoMode = createContext<'live' | 'static'>('live');

type Props = { to: string; children?: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>;

/** Link between prototype screens. Generated screens use it for every href="X.dc.html". */
export function PLink({ to, children, ...rest }: Props) {
  const mode = useContext(ProtoMode);
  if (mode === 'static') {
    return <span {...(rest as AnchorHTMLAttributes<HTMLSpanElement>)}>{children}</span>;
  }
  return (
    <Link href={`/prototype/${toSlug(to)}`} scroll={false} {...rest}>
      {children}
    </Link>
  );
}
