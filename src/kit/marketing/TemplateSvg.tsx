'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { THEMES, mm, type Lang } from './brand';
import { useArtVersion } from './art';
import { useFontsVersion } from './text';
import type { Content, Ctx, Settings, Warning } from './svg';
import type { Template } from './templates';

/** Builds the render context and runs the template's layout. */
export function renderTemplate(tpl: Template, o: { lang: Lang; content: Content; settings: Settings; page: number; uid: string }) {
  const warnings: Warning[] = [];
  let n = 0;
  const ctx: Ctx = {
    lang: o.lang,
    t: THEMES[o.settings.theme],
    c: o.content,
    s: o.settings,
    uid: o.uid,
    page: o.page,
    W: tpl.w,
    H: tpl.h,
    bleed: tpl.print ? mm(tpl.print.bleed) : 0,
    warn: (field, message) => {
      if (!warnings.some((w) => w.field === field && w.message === message)) warnings.push({ field, message });
    },
    n: () => n++,
  };
  const body = tpl.render(ctx);
  return { ctx, body, warnings };
}

/**
 * One template page as an <svg> at its real pixel size. `guides` adds the
 * safe-zone overlay (preview only; exports render with guides off).
 */
export function TemplateSvg({
  tpl,
  lang,
  content,
  settings,
  page = 0,
  guides = false,
  uid,
  onWarnings,
  className,
  style,
  width,
  height,
}: {
  tpl: Template;
  lang: Lang;
  content: Content;
  settings: Settings;
  page?: number;
  guides?: boolean;
  uid: string;
  onWarnings?: (w: Warning[]) => void;
  className?: string;
  style?: CSSProperties;
  width?: number | string;
  height?: number | string;
}) {
  useFontsVersion();
  useArtVersion();
  const { ctx, body, warnings } = renderTemplate(tpl, { lang, content, settings, page, uid });
  const key = JSON.stringify(warnings);
  const last = useRef('');
  useEffect(() => {
    if (!onWarnings || last.current === key) return;
    last.current = key;
    onWarnings(JSON.parse(key));
  }, [key, onWarnings]);
  const title = `Pawly · ${tpl.name}${tpl.pages[page] ? ` · ${tpl.pages[page]}` : ''} · ${lang === 'bn' ? 'Bangla' : 'English'}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width ?? tpl.w}
      height={height ?? tpl.h}
      viewBox={`0 0 ${tpl.w} ${tpl.h}`}
      className={className}
      style={style}
      role="img"
      aria-label={title}
      lang={lang}
    >
      <title>{title}</title>
      <rect width={tpl.w} height={tpl.h} fill={tpl.ground?.(ctx) ?? ctx.t.bg} />
      {body}
      {guides && tpl.overlay && <g data-guides="">{tpl.overlay(ctx)}</g>}
    </svg>
  );
}
