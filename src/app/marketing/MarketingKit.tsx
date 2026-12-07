'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useState, useSyncExternalStore } from 'react';
import { Callout, Section } from '@/kit/DocShell';
import { CopyButton, Segmented, TaskButton } from '@/kit/Controls';
import d from '@/kit/doc.module.css';
import { speciesSrc } from '@/kit/marketing/art';
import { PALETTE, PHOTOS, SPECIES_IDS, SPECIES_LABEL, THEMES, THEME_ORDER, photoInfo, photoUrl, themePairs, type Lang } from '@/kit/marketing/brand';
import { downloadBrandKit, downloadPng, downloadSvg, zipTemplates } from '@/kit/marketing/exporter';
import { contentFor, isEdited, resetTemplate, setField, setSetting, settingsFor, useEdits } from '@/kit/marketing/state';
import type { Warning } from '@/kit/marketing/svg';
import { GROUPS, TEMPLATES, TEMPLATE_BY_ID, sizeLabel, type Group, type Template } from '@/kit/marketing/templates';
import { renderTemplate, TemplateSvg } from '@/kit/marketing/TemplateSvg';
import { useFontsVersion } from '@/kit/marketing/text';
import m from './marketing.module.css';

const LANG_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'bn', label: 'বাংলা' },
] as const;

const ON_OFF = [
  { value: 'on', label: 'Guides on' },
  { value: 'off', label: 'Off' },
] as const;

const noop = () => () => {};
const useMounted = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

/** Every warning a template has, over all pages, in one language. */
function warningsFor(tpl: Template, lang: Lang, edits: ReturnType<typeof useEdits>) {
  const out: (Warning & { page: string })[] = [];
  tpl.pages.forEach((p, page) => {
    const { warnings } = renderTemplate(tpl, { lang, content: contentFor(edits, tpl, lang), settings: settingsFor(edits, tpl), page, uid: 'w' });
    warnings.forEach((w) => out.push({ ...w, page: p }));
  });
  return out;
}

/* ---------- the kit: toolbar, editor, galleries, sizes ---------- */

export function MarketingKit() {
  const mounted = useMounted();
  const [lang, setLang] = useState<Lang>('en');
  const [guides, setGuides] = useState<'on' | 'off'>('on');
  const [sel, setSel] = useState('post-square');
  const [page, setPage] = useState(0);
  const edits = useEdits();
  useFontsVersion();

  const select = useCallback((id: string) => {
    setSel(id);
    setPage(0);
    document.getElementById('editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const tpl = TEMPLATE_BY_ID[sel];

  return (
    <>
      <div className={d.toolbar} role="toolbar" aria-label="Kit options">
        <Segmented label="Language" value={lang} options={LANG_OPTIONS} onChange={(v) => setLang(v)} />
        <Segmented label="Safe-zone guides" value={guides} options={ON_OFF} onChange={(v) => setGuides(v)} />
        <span className={m.toolbarNote}>Guides show in the preview only. They are never exported.</span>
        <span className={m.toolbarEnd}>
          <TaskButton
            variant="accent"
            label="Download all (SVG + PNG)"
            title="Every template, both languages, every page: about 40 MB, and it takes a minute or two."
            run={(p) => zipTemplates(TEMPLATES, { svg: true, png: true, name: 'pawly-marketing-kit.zip' }, p)}
          />
        </span>
      </div>

      <Section
        id="editor"
        eyebrow="Edit and export"
        title={tpl.name}
        lead={
          <p>
            {sizeLabel(tpl)} · {tpl.where}. Change the copy, photo and colours on the right; the preview wraps the text for you and says when something no longer fits.
            Edits are saved in this browser and are used by every export and by the print page.
          </p>
        }
      >
        {mounted ? <Editor tpl={tpl} lang={lang} guides={guides === 'on'} page={page} setPage={setPage} /> : <div className={m.loading}>Loading the editor…</div>}
      </Section>

      {GROUPS.map((g) => (
        <Gallery key={g.id} group={g.id} lang={lang} guides={guides === 'on'} sel={sel} onSelect={select} mounted={mounted} edits={edits} />
      ))}

      <Section id="sizes" eyebrow="Reference" title="Sizes and safe zones" lead={<p>Every template, its exact size, where it’s used, and what to keep clear.</p>}>
        <div className={d.tableWrap}>
          <table className={d.table}>
            <thead>
              <tr>
                <th>Template</th>
                <th>Size</th>
                <th>Where</th>
                <th>Keep in mind</th>
              </tr>
            </thead>
            <tbody>
              {TEMPLATES.map((t) => (
                <tr key={t.id}>
                  <td>
                    <button type="button" className={m.linkBtn} onClick={() => select(t.id)}>
                      {t.name}
                    </button>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {sizeLabel(t)}
                    {t.print && (
                      <>
                        <br />
                        <span className={d.small}>
                          {t.w} × {t.h} px at 300 dpi with bleed
                        </span>
                      </>
                    )}
                  </td>
                  <td>{t.where}</td>
                  <td>{t.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}

/* ---------- editor ---------- */

function Editor({ tpl, lang, guides, page, setPage }: { tpl: Template; lang: Lang; guides: boolean; page: number; setPage: (p: number) => void }) {
  const edits = useEdits();
  const content = contentFor(edits, tpl, lang);
  const settings = settingsFor(edits, tpl);
  const all = warningsFor(tpl, lang, edits);
  const other = warningsFor(tpl, lang === 'en' ? 'bn' : 'en', edits);
  const fieldWarn = (key: string) => all.filter((w) => w.field === key);
  const wide = tpl.w / tpl.h > 1.6;
  const edited = isEdited(edits, tpl.id);
  const pg = Math.min(page, tpl.pages.length - 1);

  return (
    <div className={wide ? m.editorWide : m.editor}>
      <div className={m.stage}>
        {tpl.pages.length > 1 && (
          <Segmented
            label="Page"
            value={String(pg)}
            options={tpl.pages.map((p, i) => ({ value: String(i), label: p }))}
            onChange={(v) => setPage(Number(v))}
          />
        )}
        <div className={m.stageBox} style={{ aspectRatio: `${tpl.w} / ${tpl.h}`, ['--ar' as string]: tpl.w / tpl.h }}>
          <TemplateSvg tpl={tpl} lang={lang} content={content} settings={settings} page={pg} guides={guides} uid={`e-${tpl.id}`} width="100%" height="100%" />
        </div>
        <p className={d.small}>{tpl.notes}</p>
        <div className={d.actions}>
          <TaskButton label="SVG for Figma" run={() => downloadSvg(tpl, lang, pg)} />
          <TaskButton label={`PNG ${tpl.w} × ${tpl.h}`} variant="ghost" run={() => downloadPng(tpl, lang, pg)} />
          <Link className={d.btnGhost} href={`/marketing/print/${tpl.id}?lang=${lang}${tpl.print ? '&marks=1' : ''}`} target="_blank">
            {tpl.print ? 'Print-ready PDF ↗' : 'PDF for Canva ↗'}
          </Link>
          <TaskButton
            label="Both languages (zip)"
            variant="ghost"
            run={(p) => zipTemplates([tpl], { svg: true, png: true, name: `pawly-${tpl.id}.zip` }, p)}
          />
        </div>
        {(all.length > 0 || other.length > 0) && (
          <div className={m.warnings} role="status">
            <strong>{all.length + other.length} to fix before export</strong>
            <ul>
              {all.map((w, i) => (
                <li key={`a${i}`}>
                  {w.page ? `${w.page}: ` : ''}
                  {w.message}
                </li>
              ))}
              {other.map((w, i) => (
                <li key={`b${i}`}>
                  {lang === 'en' ? 'Bangla' : 'English'}
                  {w.page ? ` · ${w.page}` : ''}: {w.message}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className={m.panel}>
        <fieldset className={m.group}>
          <legend>Colours</legend>
          <div className={m.themes}>
            {tpl.themes.map((id) => {
              const t = THEMES[id];
              const worst = Math.min(...themePairs(t).map((p) => p.ratio));
              return (
                <button
                  key={id}
                  type="button"
                  className={settings.theme === id ? m.themeOn : m.theme}
                  aria-pressed={settings.theme === id}
                  onClick={() => setSetting(tpl.id, { theme: id })}
                  title={`Lowest text contrast ${worst.toFixed(1)}:1`}
                >
                  <span className={m.themeChip} style={{ background: t.bg, color: t.ink, boxShadow: t.dark ? 'none' : 'inset 0 0 0 1px #C9D2C5' }}>
                    Aa<i style={{ background: t.ctaBg }} />
                  </span>
                  <span>{t.name}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {tpl.photo && (
          <fieldset className={m.group}>
            <legend>Photo</legend>
            <div className={m.photos}>
              {PHOTOS.map((p) => (
                <button
                  key={p.file}
                  type="button"
                  className={settings.photo === p.file ? m.photoOn : m.photo}
                  aria-pressed={settings.photo === p.file}
                  onClick={() => setSetting(tpl.id, { photo: p.file })}
                  title={p.label}
                >
                  <Image src={photoUrl(p.file)} alt={p.label} width={64} height={64} unoptimized />
                </button>
              ))}
            </div>
            {fieldWarn('photo').map((w, i) => (
              <p key={i} className={m.fieldWarn}>
                {w.message}
              </p>
            ))}
            <p className={d.small}>
              {photoInfo(settings.photo)?.alt}. Unsplash licence, see design-assets/PHOTO-CREDITS.md. People pictured are stock models: replace before launch.
            </p>
          </fieldset>
        )}

        {tpl.species && (
          <fieldset className={m.group}>
            <legend>Illustration</legend>
            <div className={m.photos}>
              {SPECIES_IDS.map((s) => (
                <button key={s} type="button" className={settings.species === s ? m.photoOn : m.photo} aria-pressed={settings.species === s} onClick={() => setSetting(tpl.id, { species: s })} title={SPECIES_LABEL[s].en}>
                  <Image src={speciesSrc(s)} alt={SPECIES_LABEL[s].en} width={64} height={64} unoptimized />
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className={m.group}>
          <legend>Copy · {lang === 'bn' ? 'বাংলা' : 'English'}</legend>
          {lang === 'bn' && <p className={d.small}>First draft for length checks. KAN-165 reviews the Bangla.</p>}
          {tpl.fields.map((f) => {
            const value = content[f.key] ?? '';
            const warns = fieldWarn(f.key);
            const id = `fld-${tpl.id}-${f.key}`;
            return (
              <div key={f.key} className={m.field}>
                <label htmlFor={id}>
                  {f.label} <span className={m.count}>{[...value].length}</span>
                </label>
                {f.long ? (
                  <textarea id={id} lang={lang} className={lang === 'bn' ? m.inputBn : m.input} rows={value.length > 70 ? 3 : 2} value={value} onChange={(e) => setField(tpl.id, lang, f.key, e.target.value)} aria-invalid={warns.length > 0} />
                ) : (
                  <input id={id} lang={lang} className={lang === 'bn' ? m.inputBn : m.input} value={value} onChange={(e) => setField(tpl.id, lang, f.key, e.target.value)} aria-invalid={warns.length > 0} />
                )}
                {warns.map((w, i) => (
                  <p key={i} className={m.fieldWarn}>
                    {w.page ? `${w.page}: ` : ''}
                    {w.message}
                  </p>
                ))}
              </div>
            );
          })}
        </fieldset>
        <div className={d.actions}>
          <button type="button" className={d.btnGhost} disabled={!edited} onClick={() => resetTemplate(tpl.id)}>
            Reset to the default copy
          </button>
          {edited && <span className={d.tagWarm}>Edited</span>}
        </div>
      </div>
    </div>
  );
}

/* ---------- galleries ---------- */

function Gallery({
  group,
  lang,
  guides,
  sel,
  onSelect,
  mounted,
  edits,
}: {
  group: Group;
  lang: Lang;
  guides: boolean;
  sel: string;
  onSelect: (id: string) => void;
  mounted: boolean;
  edits: ReturnType<typeof useEdits>;
}) {
  const g = GROUPS.find((x) => x.id === group)!;
  const list = TEMPLATES.filter((t) => t.group === group);
  return (
    <Section id={group} eyebrow={`${list.length} templates`} title={g.title} lead={<p>{g.lead}</p>}>
      <div className={d.actions} style={{ marginTop: 14 }}>
        <TaskButton label="Download this group (SVG + PNG)" variant="ghost" run={(p) => zipTemplates(list, { svg: true, png: true, name: `pawly-marketing-${group}.zip` }, p)} />
        <TaskButton label="SVG only (for Figma)" variant="ghost" run={(p) => zipTemplates(list, { svg: true, png: false, name: `pawly-marketing-${group}-svg.zip` }, p)} />
      </div>
      <div className={group === 'ads' ? m.gridAds : group === 'print' ? m.gridPrint : m.grid}>
        {list.map((t) => {
          const warn = mounted ? warningsFor(t, lang, edits).length : 0;
          return (
            <article key={t.id} className={t.id === sel ? m.cardOn : m.card}>
              <button type="button" className={m.thumb} onClick={() => onSelect(t.id)} aria-label={`Edit ${t.name}`}>
                {mounted &&
                  t.pages.map((_, page) => (
                    <span key={page} className={m.thumbPage} style={{ aspectRatio: `${t.w} / ${t.h}` }}>
                      <TemplateSvg tpl={t} lang={lang} page={page} content={contentFor(edits, t, lang)} settings={settingsFor(edits, t)} guides={guides} uid={`g-${t.id}-${page}`} width="100%" height="100%" />
                    </span>
                  ))}
              </button>
              <div className={m.cardMeta}>
                <h3>{t.name}</h3>
                <p>{sizeLabel(t)}</p>
                <div className={m.tags}>
                  {mounted && isEdited(edits, t.id) && <span className={d.tagWarm}>Edited</span>}
                  {warn > 0 && <span className={d.tagHot}>{warn} to fix</span>}
                </div>
              </div>
              <div className={d.actions}>
                <button type="button" className={d.btn} onClick={() => onSelect(t.id)}>
                  Edit
                </button>
                <TaskButton label="PNG" variant="ghost" run={async () => { for (let p = 0; p < t.pages.length; p++) await downloadPng(t, lang, p); }} />
                <TaskButton label="SVG" variant="ghost" run={async () => { for (let p = 0; p < t.pages.length; p++) await downloadSvg(t, lang, p); }} />
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- brand kit ---------- */

export function BrandKit() {
  return (
    <>
      <h3 className={d.h3}>Colours</h3>
      <div className={m.swatches}>
        {PALETTE.map((c) => (
          <div key={c.hex + c.name} className={m.swatch}>
            <span className={m.swatchChip} style={{ background: c.hex }} />
            <strong>{c.name}</strong>
            <code>{c.hex}</code>
            <span className={d.small}>{c.use}</span>
            <CopyButton value={c.hex} label="Copy hex" />
          </div>
        ))}
      </div>

      <h3 className={d.h3}>Colour pairs the templates use</h3>
      <p className={d.small}>Each theme only puts text on grounds it passes WCAG AA on (4.5:1 for text; the headline sizes need 3:1).</p>
      <div className={d.tableWrap}>
        <table className={d.table}>
          <thead>
            <tr>
              <th>Theme</th>
              <th>Headline</th>
              <th>Body</th>
              <th>Eyebrow</th>
              <th>Button</th>
              <th>Panel text</th>
            </tr>
          </thead>
          <tbody>
            {THEME_ORDER.map((id) => (
              <tr key={id}>
                <td>
                  <span className={m.pairChip} style={{ background: THEMES[id].bg, color: THEMES[id].ink, boxShadow: 'inset 0 0 0 1px #C9D2C5' }}>
                    {THEMES[id].name}
                  </span>
                </td>
                {themePairs(THEMES[id]).map((p) => (
                  <td key={p.label}>
                    <span className={m.pairChip} style={{ background: p.bg, color: p.fg, boxShadow: 'inset 0 0 0 1px #C9D2C5' }}>
                      Aa
                    </span>{' '}
                    {p.ratio.toFixed(2)}:1 {p.ratio >= 4.5 ? '✓ AA' : '✗'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className={d.h3}>Fonts</h3>
      <div className={d.grid2}>
        <div className={d.card}>
          <span className={d.tag}>English</span>
          <p className={m.specDisplay}>Gentle care for every pet.</p>
          <p className={m.specBody}>Instrument Sans for text: routines, records and BVC-verified vets in one calm app.</p>
          <p className={m.specMono}>DM MONO · EYEBROWS AND LABELS</p>
          <p className={d.small}>Bricolage Grotesque 700–800 for headlines (tight, −3% tracking), Instrument Sans 400–700 for text, DM Mono 500 for eyebrows.</p>
        </div>
        <div className={d.card}>
          <span className={d.tag}>Bangla</span>
          <p className={m.specDisplayBn}>প্রতিটি পোষা প্রাণীর জন্য কোমল যত্ন।</p>
          <p className={m.specBodyBn}>Noto Sans Bengali দিয়ে লেখা: রুটিন, রেকর্ড আর BVC-যাচাইকৃত ভেট, এক অ্যাপে।</p>
          <p className={d.small}>Anek Bangla for headlines, Noto Sans Bengali for text and labels. No negative tracking, looser line heights (1.3 headlines, 1.6 text), Bangla digits (৳৪৯৯).</p>
        </div>
      </div>

      <h3 className={d.h3}>Logos and illustrations</h3>
      <div className={m.logos}>
        <div className={m.logoLight}>
          <Image src="/brand/pawly-logo.svg" alt="Pawly logo on light" width={223} height={48} unoptimized />
          <span>On Sage, Paper or Marigold</span>
        </div>
        <div className={m.logoDark}>
          <Image src="/brand/pawly-logo-dark.svg" alt="Pawly logo on dark" width={223} height={48} unoptimized />
          <span>On Pine Ink</span>
        </div>
        <div className={m.logoLight}>
          <Image src="/brand/pawly-icon.svg" alt="Pawly app icon" width={56} height={56} unoptimized />
          <span>Icon alone, under 24 px</span>
        </div>
      </div>
      <div className={d.actions} style={{ marginTop: 16 }}>
        <TaskButton variant="accent" label="Download the brand kit (zip)" run={downloadBrandKit} />
        <span className={d.small}>Colours (JSON, CSS), logos and illustrations (SVG and PNG), and a README with the Figma and Canva steps.</span>
      </div>
      <Callout tone="info" title="Logo rules (from the design system)">
        Keep half the icon’s height clear on every side. Full logo at least 24 px tall on screen and 10 mm in print. Never stretch, recolour or put it on a busy photo without a scrim.
      </Callout>
    </>
  );
}
