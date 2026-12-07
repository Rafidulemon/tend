'use client';

// Print / PDF view for one marketing template (KAN-207). Print templates come
// out at their trim size plus 3 mm bleed, with optional crop marks; screen
// templates come out one page per artboard at their pixel size, for Canva.

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { ensureFonts } from '@/kit/marketing/text';
import { loadAllArt } from '@/kit/marketing/art';
import { SPECIES_IDS, type Lang } from '@/kit/marketing/brand';
import { contentFor, settingsFor, useEdits } from '@/kit/marketing/state';
import { TEMPLATE_BY_ID, sizeLabel } from '@/kit/marketing/templates';
import { TemplateSvg } from '@/kit/marketing/TemplateSvg';
import p from './print.module.css';

const MARK_AREA = 8; // mm around the bleed for crop marks
const MARK_LEN = 5; // mm
const MARK_GAP = 1; // mm between the bleed edge and the mark

const noop = () => () => {};

export function PrintView() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const edits = useEdits();
  const tpl = TEMPLATE_BY_ID[id];
  const lang: Lang = params.get('lang') === 'bn' ? 'bn' : 'en';
  const marks = !!tpl?.print && params.get('marks') !== '0';

  if (!tpl) {
    return (
      <main className={p.screen}>
        <p>
          No template called “{id}”. <Link href="/marketing">Back to the marketing kit</Link>
        </p>
      </main>
    );
  }

  const spec = tpl.print;
  const unit = spec ? 'mm' : 'px';
  const artW = spec ? spec.trimW + 2 * spec.bleed : tpl.w;
  const artH = spec ? spec.trimH + 2 * spec.bleed : tpl.h;
  const pad = marks ? MARK_AREA : 0;
  const pageW = artW + 2 * pad;
  const pageH = artH + 2 * pad;
  const content = contentFor(edits, tpl, lang);
  const settings = settingsFor(edits, tpl);
  const q = (o: Record<string, string>) => {
    const s = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(o)) s.set(k, v);
    return `?${s.toString()}`;
  };

  return (
    <>
      <style>{`
        @page { size: ${pageW}${unit} ${pageH}${unit}; margin: 0; }
        @media print {
          html, body { background: #fff !important; margin: 0 !important; }
          body * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
      <header className={p.bar}>
        <Link href="/marketing#editor" className={p.back}>
          ← Marketing kit
        </Link>
        <div className={p.title}>
          <strong>{tpl.name}</strong>
          <span>
            {sizeLabel(tpl)}
            {spec ? ` · ${spec.bleed} mm bleed${marks ? ' · crop marks' : ''}` : ''} · {lang === 'bn' ? 'Bangla' : 'English'}
          </span>
        </div>
        <nav className={p.opts} aria-label="Print options">
          <Link href={q({ lang: 'en' })} className={lang === 'en' ? p.on : undefined}>
            English
          </Link>
          <Link href={q({ lang: 'bn' })} className={lang === 'bn' ? p.on : undefined}>
            বাংলা
          </Link>
          {spec && (
            <Link href={q({ marks: marks ? '0' : '1' })} className={marks ? p.on : undefined}>
              Crop marks {marks ? 'on' : 'off'}
            </Link>
          )}
        </nav>
        <button
          type="button"
          className={p.print}
          onClick={async () => {
            await Promise.all([ensureFonts(), loadAllArt(SPECIES_IDS), document.fonts.ready]);
            window.print();
          }}
        >
          Print / Save as PDF
        </button>
      </header>
      <p className={p.hint}>
        In the print dialog choose <b>Save as PDF</b>, margins <b>None</b>, scale <b>100%</b> and turn on <b>Background graphics</b>. The page size is set for you
        {spec ? ` (${pageW.toFixed(1)} × ${pageH.toFixed(1)} mm)` : ` (${pageW} × ${pageH} px)`}.
        {spec ? ' Browser PDFs are RGB: the printer converts to CMYK, so ask for a proof.' : ' Upload the PDF to Canva to get editable text boxes.'}
      </p>
      <main className={p.sheets}>
        {mounted &&
          tpl.pages.map((label, page) => (
            <section
              key={page}
              className={p.sheet}
              style={{ width: `${pageW}${unit}`, height: `${pageH}${unit}` }}
              aria-label={label || tpl.name}
            >
              <div className={p.art} style={{ left: `${pad}${unit}`, top: `${pad}${unit}`, width: `${artW}${unit}`, height: `${artH}${unit}` }}>
                <TemplateSvg tpl={tpl} lang={lang} page={page} content={content} settings={settings} uid={`pr-${tpl.id}-${page}`} width="100%" height="100%" />
              </div>
              {marks && spec && <CropMarks w={pageW} h={pageH} pad={pad} bleed={spec.bleed} />}
              {label && <span className={p.pageLabel}>{label}</span>}
            </section>
          ))}
      </main>
    </>
  );
}

/** Corner crop marks at the trim lines, outside the bleed. */
function CropMarks({ w, h, pad, bleed }: { w: number; h: number; pad: number; bleed: number }) {
  const t = pad + bleed; // trim offset from the page edge
  const x1 = t;
  const x2 = w - t;
  const y1 = t;
  const y2 = h - t;
  const o = bleed + MARK_GAP; // mark starts this far outside the trim
  const L = MARK_LEN;
  const lines: [number, number, number, number][] = [];
  for (const x of [x1, x2]) {
    lines.push([x, y1 - o, x, y1 - o - L]);
    lines.push([x, y2 + o, x, y2 + o + L]);
  }
  for (const y of [y1, y2]) {
    lines.push([x1 - o, y, x1 - o - L, y]);
    lines.push([x2 + o, y, x2 + o + L, y]);
  }
  return (
    <svg className={p.marks} width={`${w}mm`} height={`${h}mm`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {lines.map(([a, b, c, dd], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={dd} stroke="#000" strokeWidth={0.1} />
      ))}
    </svg>
  );
}
