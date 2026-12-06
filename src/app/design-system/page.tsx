import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { ComponentGallery } from '@/design-system/ComponentGallery';
import { ICON_GROUPS, Icon } from '@/design-system/icons';
import { SPECIES } from '@/design-system/species';
import contrast from '../../../tokens/dist/contrast.json';
import { CopyButton } from './CopyButton';
import { children, composite, fmt, group, tokenName } from './tokens';
import s from './page.module.css';

type ContrastRow = {
  theme: string;
  fg: string;
  bg: string;
  fgHex: string;
  bgHex: string;
  ratio: number;
  use: string;
  required?: number;
  enforced?: boolean;
  context?: string;
  note?: string;
  pass: boolean;
  level: string;
};

const SECTIONS = [
  ['overview', 'Overview'],
  ['voice', 'Voice & tone'],
  ['logo', 'Logo'],
  ['app-icon', 'App icon & splash'],
  ['colour', 'Colour'],
  ['contrast', 'Contrast (WCAG)'],
  ['type', 'Typography'],
  ['space', 'Spacing & radius'],
  ['elevation', 'Elevation'],
  ['grid', 'Grid & breakpoints'],
  ['icons', 'Icons'],
  ['illustrations', 'Illustrations'],
  ['components', 'Components'],
  ['tokens', 'Tokens & handoff'],
] as const;

const DOWNLOADS = [
  ['pawly.tokens.json', 'Source tokens (W3C Design Tokens format)'],
  ['expo.json', 'Expo / React Native theme'],
  ['tailwind.json', 'Tailwind theme (v3 theme.extend)'],
  ['tailwind-v4.css', 'Tailwind v4 @theme'],
  ['variables.css', 'CSS variables, light + dark'],
  ['contrast.json', 'WCAG contrast report'],
] as const;

const SAMPLE_EN = 'Mishti’s dinner is at 18:30';
const SAMPLE_BN = 'মিষ্টির রাতের খাবার ৬:৩০-এ';

function Section({ id, eyebrow, title, lead, children: body }: { id: string; eyebrow: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={s.section}>
      <p className={s.eyebrow}>{eyebrow}</p>
      <h2 className={s.h2}>{title}</h2>
      {lead && <p className={s.lead}>{lead}</p>}
      {body}
    </section>
  );
}

function ColourTable({ theme }: { theme: 'light' | 'dark' }) {
  const tokens = group('color', theme);
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th>Token</th>
            <th>CSS variable</th>
            <th>Value</th>
            <th>Use</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((t) => {
            const value = fmt(t.value);
            const name = tokenName(t, 2);
            return (
              <tr key={t.key}>
                <td>
                  <span className={s.cellSwatch} style={{ background: value }} />
                  <code>{name}</code>
                </td>
                <td>
                  <code>--pw-{name}</code>
                </td>
                <td>
                  <code>{value}</code>
                </td>
                <td className={s.muted}>{t.description ?? ''}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function DesignSystemPage() {
  const brand = group('color', 'brand');
  const allRows = contrast as ContrastRow[];
  const rows = allRows.filter((r) => r.enforced !== false);
  const infoRows = allRows.filter((r) => r.enforced === false);
  const passing = rows.filter((r) => r.pass).length;
  const mobileStyles = children('typography', 'mobile');
  const webStyles = children('typography', 'web');
  const space = group('space');
  const radius = group('radius');
  const shadows = group('shadow').filter((t) => t.path.length === 2);
  const grids = children('grid');
  const breakpoints = group('breakpoint');
  const families = group('font', 'family');

  return (
    <div className={s.page}>
      <header className={s.top}>
        <Link href="/" className={s.brand} aria-label="Pawly home">
          <Logo height={30} />
        </Link>
        <span className={s.topTitle}>Design system</span>
        <nav className={s.topLinks} aria-label="Site">
          <Link href="/">Showcase</Link>
          <Link href="/prototype/today">Prototype</Link>
          <a href="#tokens" className={s.topCta}>
            Download tokens
          </a>
        </nav>
      </header>

      <div className={s.layout}>
        <nav className={s.toc} aria-label="Design system sections">
          <p className={s.tocTitle}>Moss &amp; Marigold · v1.0</p>
          <ul>
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <main className={s.main}>
          <section id="overview" className={s.hero}>
            <p className={s.eyebrowLight}>KAN-94 · Design system and brand foundations</p>
            <h1 className={s.h1}>One calm, warm system for every Pawly app.</h1>
            <p className={s.heroLead}>
              The Moss &amp; Marigold foundations — colour, type, spacing, elevation, grid, icons, illustrations and components — shared by the
              Consumer, Vet and Seller apps, the Admin Panel and the website. Everything here is generated from one token file and exported for
              Expo and Tailwind.
            </p>
            <div className={s.principles}>
              <div>
                <strong>Calm until it matters</strong>
                <span>Neutral pine and sage by default. Marigold marks a care moment; persimmon only when something is overdue.</span>
              </div>
              <div>
                <strong>Lilac means AI</strong>
                <span>Sense, the AI, is always lilac, so its guidance is never mistaken for a vet’s advice.</span>
              </div>
              <div>
                <strong>Accessible &amp; bilingual</strong>
                <span>
                  WCAG 2.1 AA ({passing}/{rows.length} required colour pairs pass), ≥44px touch targets, screen-reader labels, and every layout
                  tested in English and বাংলা.
                </span>
              </div>
            </div>
          </section>

          <Section id="voice" eyebrow="Brand" title="Voice & tone" lead="Gentle, practical, never alarming. Pawly sounds like a calm friend who happens to know a lot about pets.">
            <div className={s.doDont}>
              <div className={s.do}>
                <p className={s.ddLabel}>Do</p>
                <p>“Fresh water isn’t logged yet — Mishti’s water is usually refreshed by 10:00.”</p>
                <p>“Rabies booster in 9 days. Dr. Farhana is free Sat 6 Dec.”</p>
              </div>
              <div className={s.dont}>
                <p className={s.ddLabel}>Don’t</p>
                <p>“WARNING! You forgot to give water!!”</p>
                <p>“Your pet’s vaccination is OVERDUE. Act now.”</p>
              </div>
            </div>
          </Section>

          <Section id="logo" eyebrow="Brand" title="Logo usage" lead="The logo pairs the app icon (four coloured toe-beans on a pine tile) with the lower-case “pawly” wordmark and its marigold dot.">
            <div className={s.logoGrid}>
              <figure className={s.logoLight}>
                <Logo on="light" height={56} />
                <figcaption>On light — pine wordmark · <code>/brand/pawly-logo.svg</code></figcaption>
              </figure>
              <figure className={s.logoDark}>
                <Logo on="dark" height={56} />
                <figcaption>On dark — cream wordmark · <code>/brand/pawly-logo-dark.svg</code></figcaption>
              </figure>
            </div>
            <div className={s.rules}>
              <div>
                <strong>Clear space</strong>
                <span>Keep at least half the icon’s height empty on every side.</span>
              </div>
              <div>
                <strong>Minimum size</strong>
                <span>Full logo 24px tall on screen (icon ≥ 20px). Below that, use the app icon alone.</span>
              </div>
              <div>
                <strong>Backgrounds</strong>
                <span>Pine wordmark on Sage / Paper; cream wordmark on Pine Ink. On photos, sit it on a scrim.</span>
              </div>
            </div>
            <div className={s.donts}>
              <figure>
                <span className={s.dontStretch}>
                  <Logo on="light" height={36} />
                </span>
                <figcaption>Don’t stretch or squash</figcaption>
              </figure>
              <figure>
                <span className={s.dontRecolor}>
                  <Logo on="light" height={36} />
                </span>
                <figcaption>Don’t recolour</figcaption>
              </figure>
              <figure>
                <span className={s.dontBusy}>
                  <Logo on="light" height={36} />
                </span>
                <figcaption>Don’t place on busy photos without a scrim</figcaption>
              </figure>
            </div>
          </Section>

          <Section id="app-icon" eyebrow="Brand" title="App icon & splash screen">
            <div className={s.iconSplash}>
              <div className={s.appIcons}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pawly-icon.svg" alt="Pawly app icon" width={128} height={128} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pawly-icon.svg" alt="" width={64} height={64} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/pawly-icon.svg" alt="" width={32} height={32} />
                <ul className={s.ruleList}>
                  <li>Master: 1024 × 1024, square, no transparency; the OS applies the corner mask on iOS and Android.</li>
                  <li>Android adaptive icon: toe-beans + pad as the foreground inside the 66% safe zone, pine gradient as the background layer.</li>
                  <li>The rounded tile (<code>/brand/pawly-icon.svg</code>) is for the web, favicon and marketing only.</li>
                  <li>Never add text, badges or seasonal decorations to the icon.</li>
                </ul>
              </div>
              <div className={s.splashWrap}>
                <div className={s.splash} aria-label="Splash screen example" role="img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/pawly-icon.svg" alt="" width={88} height={88} />
                  <span className={s.splashTag}>Gentle care for every pet</span>
                </div>
                <ul className={s.ruleList}>
                  <li>Background Pine Ink <code>#10261F</code> (dark mode <code>#0B1813</code>).</li>
                  <li>App icon centred, 88pt; nothing else except the tagline at the bottom safe area.</li>
                  <li>Hold only while the first screen loads; fade 220ms to the app.</li>
                </ul>
                <pre className={s.code}>{`// app.json (Expo)
["expo-splash-screen", {
  "image": "./assets/splash-icon.png",
  "imageWidth": 176,
  "backgroundColor": "#10261F",
  "dark": { "backgroundColor": "#0B1813" }
}]`}</pre>
              </div>
            </div>
          </Section>

          <Section id="colour" eyebrow="Foundations" title="Colour" lead="Brand colours are raw values; apps use the semantic tokens, which switch between light and dark.">
            <div className={s.swatches}>
              {brand.map((t) => {
                const value = fmt(t.value);
                const name = tokenName(t, 2);
                return (
                  <div key={t.key} className={s.swatch}>
                    <span className={s.swatchChip} style={{ background: value }} />
                    <span className={s.swatchName}>{name}</span>
                    <code className={s.swatchHex}>{value}</code>
                    {t.description && <span className={s.swatchUse}>{t.description}</span>}
                  </div>
                );
              })}
            </div>
            <div className={s.ratio} aria-label="Share of a typical screen">
              <span style={{ flex: 58, background: 'var(--pw-brand-sage)' }}>58% ground</span>
              <span style={{ flex: 24, background: 'var(--pw-brand-pine-ink)', color: '#fff' }}>24% ink</span>
              <span style={{ flex: 10, background: 'var(--pw-brand-marigold)' }}>10%</span>
              <span style={{ flex: 5, background: 'var(--pw-brand-lilac)' }} />
              <span style={{ flex: 3, background: 'var(--pw-brand-persimmon)' }} />
            </div>
            <h3 className={s.h3}>Semantic tokens · light</h3>
            <ColourTable theme="light" />
            <h3 className={s.h3}>Semantic tokens · dark (prepared for later)</h3>
            <ColourTable theme="dark" />
          </Section>

          <Section
            id="contrast"
            eyebrow="Accessibility"
            title="Contrast (WCAG 2.1 AA)"
            lead={`Every required text and UI pair, in both themes: ${passing} of ${rows.length} pass. Text needs 4.5:1, large text and UI 3:1.`}
          >
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Theme</th>
                    <th>Pair</th>
                    <th>Sample</th>
                    <th>Ratio</th>
                    <th>Use</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i}>
                      <td>{r.theme}</td>
                      <td>
                        <code>{r.fg}</code> on <code>{r.bg}</code>
                      </td>
                      <td>
                        <span className={s.sample} style={{ color: r.fgHex, background: r.bgHex }}>
                          Aa ব
                        </span>
                      </td>
                      <td>
                        <code>{Number(r.ratio).toFixed(2)}:1</code>
                      </td>
                      <td className={s.muted}>
                        {r.use}
                        {r.required ? ` · ≥ ${r.required}:1` : ''}
                      </td>
                      <td>
                        <span className={r.pass ? s.pass : s.fail}>{r.pass ? r.level : 'Fail'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {infoRows.length > 0 && (
              <>
                <h3 className={s.h3}>Informational pairs — fills only, never text or the only cue</h3>
                <div className={s.tableWrap}>
                  <table className={s.table}>
                    <tbody>
                      {infoRows.map((r, i) => (
                        <tr key={i}>
                          <td>{r.theme}</td>
                          <td>
                            <code>{r.fg}</code> on <code>{r.bg}</code>
                          </td>
                          <td>
                            <code>{Number(r.ratio).toFixed(2)}:1</code>
                          </td>
                          <td className={s.muted}>{r.note ?? r.context ?? r.use}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Section>

          <Section id="type" eyebrow="Foundations" title="Typography" lead="Bricolage Grotesque for names and numbers, Instrument Sans for reading, DM Mono for records. Noto Sans Bengali backs every stack, so বাংলা and ৳ render everywhere.">
            <div className={s.families}>
              {families.map((f) => (
                <div key={f.key} className={s.family}>
                  <span className={s.familyName}>{tokenName(f, 2)}</span>
                  <code>{fmt(f.value)}</code>
                </div>
              ))}
            </div>
            <h3 className={s.h3}>Mobile scale</h3>
            <div className={s.typeList}>
              {mobileStyles.map((name) => {
                const st = composite('typography', 'mobile', name);
                const size = st.fontSize ?? st.size;
                const line = st.lineHeight ?? st.line;
                const weight = st.fontWeight ?? st.weight;
                const rawTrack = st.letterSpacing ?? st.tracking;
                // Letter-spacing is stored as a unitless em value.
                const track = rawTrack && /^-?[\d.]+$/.test(rawTrack) ? `${rawTrack}em` : rawTrack;
                const fam = (st.fontFamily ?? st.family ?? '').toLowerCase();
                const varFont = fam.includes('mono') ? 'var(--pw-font-mono)' : fam.includes('bricolage') || fam.includes('display') ? 'var(--pw-font-display)' : 'var(--pw-font-body)';
                const upper = name === 'label';
                return (
                  <div key={name} className={s.typeRow}>
                    <div className={s.typeMeta}>
                      <strong>{name}</strong>
                      <code>
                        {size} / {line} · {weight}
                        {track && track !== '0' && track !== '0px' && track !== '0em' ? ` · ${track}` : ''}
                      </code>
                    </div>
                    <div
                      className={s.typeSample}
                      style={{ fontFamily: varFont, fontSize: size, lineHeight: line, fontWeight: Number(weight) || weight, letterSpacing: track, textTransform: upper ? 'uppercase' : undefined }}
                    >
                      <span>{SAMPLE_EN}</span>
                      <span>{SAMPLE_BN}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            {webStyles.length > 0 && (
              <>
                <h3 className={s.h3}>Web scale</h3>
                <div className={s.tableWrap}>
                  <table className={s.table}>
                    <thead>
                      <tr>
                        <th>Style</th>
                        <th>Size / line</th>
                        <th>Weight</th>
                        <th>Tracking</th>
                      </tr>
                    </thead>
                    <tbody>
                      {webStyles.map((name) => {
                        const st = composite('typography', 'web', name);
                        return (
                          <tr key={name}>
                            <td>
                              <code>{name}</code>
                            </td>
                            <td>
                              <code>
                                {st.fontSize ?? st.size} / {st.lineHeight ?? st.line}
                              </code>
                            </td>
                            <td>
                              <code>{st.fontWeight ?? st.weight}</code>
                            </td>
                            <td>
                              <code>
                                {(() => {
                                  const t = st.letterSpacing ?? st.tracking ?? '0';
                                  return /^-?[\d.]+$/.test(t) && t !== '0' ? `${t}em` : t;
                                })()}
                              </code>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Section>

          <Section id="space" eyebrow="Foundations" title="Spacing & radius" lead="A 4-point scale with 2-point half steps for tight UI. Radii stay soft: pills for buttons and chips, 20–26 for cards.">
            <div className={s.spaceList}>
              {space.map((t) => {
                const v = fmt(t.value);
                return (
                  <div key={t.key} className={s.spaceRow}>
                    <code>space-{tokenName(t, 1)}</code>
                    <span className={s.spaceBar} style={{ width: v }} />
                    <code className={s.muted}>{v}</code>
                  </div>
                );
              })}
            </div>
            <div className={s.radii}>
              {radius.map((t) => {
                const v = fmt(t.value);
                return (
                  <div key={t.key} className={s.radiusItem}>
                    <span className={s.radiusBox} style={{ borderRadius: v }} />
                    <code>radius-{tokenName(t, 1)}</code>
                    <code className={s.muted}>{v}</code>
                  </div>
                );
              })}
            </div>
          </Section>

          <Section id="elevation" eyebrow="Foundations" title="Elevation" lead="Shadows are tinted with Pine Ink, never pure black. Most surfaces stay flat; elevation is for things that float.">
            <div className={s.shadows}>
              {shadows.map((t) => {
                const v = fmt(t.value);
                return (
                  <div key={t.key} className={s.shadowItem}>
                    <span className={s.shadowBox} style={{ boxShadow: `var(--pw-shadow-${tokenName(t, 1)})` }}>
                      shadow-{tokenName(t, 1)}
                    </span>
                    <code className={s.muted}>{v}</code>
                    {t.description && <span className={s.muted}>{t.description}</span>}
                  </div>
                );
              })}
            </div>
          </Section>

          <Section id="grid" eyebrow="Foundations" title="Grid & breakpoints">
            <div className={s.grids}>
              {grids.map((g) => {
                const st = composite('grid', g);
                const cols = Number(st.columns ?? st.cols ?? 4) || 4;
                return (
                  <div key={g} className={s.gridItem}>
                    <div className={s.gridDemo} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
                      {Array.from({ length: cols }, (_, i) => (
                        <span key={i} />
                      ))}
                    </div>
                    <strong>{g}</strong>
                    <code className={s.muted}>
                      {Object.entries(st)
                        .map(([k, v]) => `${k} ${v}`)
                        .join(' · ')}
                    </code>
                  </div>
                );
              })}
            </div>
            {breakpoints.length > 0 && (
              <div className={s.bps}>
                {breakpoints.map((b) => (
                  <span key={b.key}>
                    <code>{tokenName(b, 1)}</code> {fmt(b.value)}
                  </span>
                ))}
              </div>
            )}
          </Section>

          <Section id="icons" eyebrow="Assets" title="Icons" lead="24 × 24, 1.8 stroke, round caps and joins, drawn in currentColor. Use the React component or the SVG sprite.">
            {Object.entries(ICON_GROUPS).map(([groupName, names]) => (
              <div key={groupName} className={s.iconGroup}>
                <h3 className={s.h3}>{groupName}</h3>
                <div className={s.icons}>
                  {(names as readonly string[]).map((n) => (
                    <div key={n} className={s.iconCell}>
                      <Icon name={n} size={24} />
                      <code>{n}</code>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className={s.inline}>
              <a className={s.copy} href="/design-system/pawly-icons.svg" download>
                Download SVG sprite
              </a>
              <code className={s.muted}>{`<Icon name="paw" size={24} />  ·  <svg><use href="pawly-icons.svg#pw-paw" /></svg>`}</code>
            </div>
          </Section>

          <Section id="illustrations" eyebrow="Assets" title="Pet species illustrations" lead="Friendly, flat and drawn from the logo’s toe-bean palette. Used in empty states, onboarding and species pickers.">
            <div className={s.species}>
              {SPECIES.map((sp) => (
                <figure key={sp.id} className={s.speciesItem}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sp.src} alt={sp.label} width={120} height={120} />
                  <figcaption>
                    {sp.label} · <span lang="bn">{sp.labelBn}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Section>

          <Section id="components" eyebrow="Components" title="Core components" lead="Every component in every state: default, pressed, focus, disabled, error and loading. Switch the language and theme to check Bangla text and dark mode.">
            <ComponentGallery />
          </Section>

          <Section id="tokens" eyebrow="Handoff" title="Tokens & handoff" lead="One source file generates every format. Shared with the mobile team (Expo) and the admin team (Tailwind).">
            <div className={s.downloads}>
              {DOWNLOADS.map(([file, label]) => (
                <a key={file} className={s.download} href={`/tokens/${file}`} download>
                  <Icon name="doc" size={22} />
                  <span>
                    <strong>{file}</strong>
                    <span className={s.muted}>{label}</span>
                  </span>
                </a>
              ))}
            </div>
            <div className={s.snippets}>
              <div>
                <div className={s.snippetHead}>
                  <strong>Expo / React Native</strong>
                  <CopyButton text={`import theme from './tokens/expo.json';\nconst c = theme.colors[useColorScheme() ?? 'light'];\n<Text style={{ color: c.textPrimary, ...theme.typography.body }} />`} />
                </div>
                <pre className={s.code}>{`import theme from './tokens/expo.json';
const c = theme.colors[useColorScheme() ?? 'light'];
<Text style={{ color: c.textPrimary, ...theme.typography.body }} />`}</pre>
              </div>
              <div>
                <div className={s.snippetHead}>
                  <strong>Tailwind (admin, web)</strong>
                  <CopyButton text={`// tailwind.config.js (v3)\nmodule.exports = { theme: { extend: require('./tokens/tailwind.json') } };\n\n/* v4 */\n@import "./tokens/tailwind-v4.css";`} />
                </div>
                <pre className={s.code}>{`// tailwind.config.js (v3)
module.exports = { theme: { extend: require('./tokens/tailwind.json') } };

/* Tailwind v4 */
@import "./tokens/tailwind-v4.css";`}</pre>
              </div>
            </div>
            <p className={s.note}>
              Developers can also open any screen in the <Link href="/prototype/today">prototype</Link> and press <kbd>I</kbd> to inspect its exact CSS.
            </p>
          </Section>
        </main>
      </div>
    </div>
  );
}
