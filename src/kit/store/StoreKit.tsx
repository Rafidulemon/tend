'use client';

// KAN-206: the interactive part of /store: screenshot sets, icons, feature
// graphics and the preview-video animatic, each with exact-size exports.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Callout, Section } from '@/kit/DocShell';
import { Scaled, Segmented, TaskButton } from '@/kit/Controls';
import { saveBlob, svgToPng, zipFiles, type ZipEntry } from '@/kit/export';
import d from '@/kit/doc.module.css';
import { SCREENS } from '@/proto/registry';
import { FeatureGraphic, Phone, Screenshot } from './Artboards';
import { capture, imagesReady, loadCanvasFonts, settle } from './capture';
import { APPS_STORE, SIZES, VIDEO, appSpec, type AppSpec, type Lang, type Store, type StoreApp } from './data';
import { ICON_GROUND, ICON_VARIANTS, iconSvg, type IconVariant } from './icons';
import { pngInfo, toRgbPng, type PngInfo } from './png';
import { cutSize, drawFrame, encodeMp4, timeline, videoDuration, type Cut, type EncodeResult, type VideoArt } from './video';
import s from './store.module.css';

const APP_OPTS = APPS_STORE.map((a) => ({ value: a.id, label: a.name }));
const LANG_OPTS = [
  { value: 'en' as Lang, label: 'English' },
  { value: 'bn' as Lang, label: 'বাংলা' },
];
const STORE_OPTS = [
  { value: 'appstore' as Store, label: 'App Store · 1320 × 2868' },
  { value: 'play' as Store, label: 'Google Play · 1080 × 1920' },
];
const CUT_OPTS = [
  { value: 'portrait' as Cut, label: 'App Store · 886 × 1920' },
  { value: 'landscape' as Cut, label: 'YouTube / Play · 1920 × 1080' },
];

const appSlug = (a: AppSpec) => a.name.toLowerCase().replace(/\s+/g, '-');
const pad = (n: number) => String(n).padStart(2, '0');
const kb = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);

/** Offscreen stage: renders one artboard at full size so it can be captured. */
function useStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [node, setNode] = useState<ReactNode>(null);
  const render = async (el: ReactNode) => {
    flushSync(() => setNode(el));
    await settle();
    const root = ref.current?.firstElementChild as HTMLElement | null;
    if (!root) throw new Error('Stage is empty');
    await imagesReady(root);
    await document.fonts.ready;
    return root;
  };
  const stage = (
    <div ref={ref} className={s.stage} aria-hidden="true" inert>
      {node}
    </div>
  );
  return { stage, render, clear: () => setNode(null) };
}

type Render = (el: ReactNode) => Promise<HTMLElement>;

async function shotPng(render: Render, app: AppSpec, store: Store, lang: Lang, i: number) {
  const { w, h } = SIZES[store];
  const node = await render(<Screenshot app={app} shot={app.shots[i]} index={i} store={store} lang={lang} />);
  const raw = await capture(node, { width: w, height: h, fontKey: lang });
  return toRgbPng(raw, w, h, app.shots[i].bg);
}

async function featurePng(render: Render, app: AppSpec, lang: Lang) {
  const { w, h } = SIZES.feature;
  const node = await render(<FeatureGraphic app={app} lang={lang} />);
  const raw = await capture(node, { width: w, height: h, fontKey: lang });
  return toRgbPng(raw, w, h, app.ground);
}

async function iconFile(app: StoreApp, variant: IconVariant): Promise<Blob> {
  const v = ICON_VARIANTS.find((x) => x.id === variant)!;
  const markup = iconSvg(app, variant, v.size);
  if (v.file.endsWith('.svg')) return new Blob([markup], { type: 'image/svg+xml' });
  const png = await svgToPng(markup, v.size, v.size);
  return v.alpha ? png : toRgbPng(png, v.size, v.size, ICON_GROUND[app]);
}

const shotName = (app: AppSpec, store: Store, lang: Lang, i: number) => `${appSlug(app)}/${SIZES[store].folder}/${lang}/${pad(i + 1)}-${app.shots[i].file}.png`;

function listingText(app: AppSpec) {
  const lines = [`${app.name} — store listing text (KAN-206)`, ''];
  for (const lang of ['en', 'bn'] as Lang[]) {
    lines.push(`[${lang === 'en' ? 'en-US' : 'bn-BD'}]`);
    lines.push(`App name (${[...app.listing[lang]].length}/30): ${app.listing[lang]}`);
    lines.push(`Short line: ${app.tagline[lang]}`);
    lines.push(`Blurb: ${app.blurb[lang]}`);
    app.shots.forEach((sh, i) => lines.push(`Screenshot ${i + 1} (${sh.screen}): ${sh.title[lang]} — ${sh.sub[lang]}`));
    lines.push('');
  }
  lines.push('Screens show the English app UI: the apps are English only. Bangla is for the bn-BD store listing (first draft for review in KAN-165).');
  return lines.join('\n');
}

/* ---------------- sections ---------------- */

export function StoreKit() {
  const [appId, setAppId] = useState<StoreApp>('parent');
  const [lang, setLang] = useState<Lang>('en');
  const app = appSpec(appId);
  const { stage, render, clear } = useStage();

  const downloadAll = async (progress: (t: string) => void) => {
    const entries: ZipEntry[] = [];
    const jobs: (() => Promise<void>)[] = [];
    for (const store of ['appstore', 'play'] as Store[])
      for (const lg of ['en', 'bn'] as Lang[])
        app.shots.forEach((_, i) =>
          jobs.push(async () => {
            entries.push({ name: shotName(app, store, lg, i), data: await shotPng(render, app, store, lg, i) });
          }),
        );
    for (const lg of ['en', 'bn'] as Lang[])
      jobs.push(async () => {
        entries.push({ name: `${appSlug(app)}/google-play/feature-graphic-${lg}.png`, data: await featurePng(render, app, lg) });
      });
    for (const v of ICON_VARIANTS)
      jobs.push(async () => {
        entries.push({ name: `${appSlug(app)}/icons/${v.file}`, data: await iconFile(app.id, v.id) });
      });
    let n = 0;
    for (const job of jobs) {
      progress(`${++n} / ${jobs.length}`);
      await job();
    }
    clear();
    entries.push({ name: `${appSlug(app)}/listing.txt`, data: listingText(app) });
    entries.push({
      name: `${appSlug(app)}/README.txt`,
      data: `${app.name} store assets (KAN-206)\n\napp-store-6.9in/  App Store iPhone 6.9" screenshots, 1320 x 2868, 24-bit PNG\ngoogle-play-phone/  Google Play phone screenshots, 1080 x 1920, 24-bit PNG\ngoogle-play/  Feature graphic 1024 x 500, 24-bit PNG\nicons/ios/  App Store 1024 (no alpha), dark and tinted 1024\nicons/android/  Play Store 512, adaptive background, foreground and monochrome 432\nicons/layers/  SVG layers for Icon Composer\n\nPreview videos are exported separately from https://tend-chi-nine.vercel.app/store#video\n`,
    });
    saveBlob(await zipFiles(entries), `${appSlug(app)}-store-assets.zip`);
  };

  return (
    <>
      <div className={d.toolbar} role="group" aria-label="Asset options">
        <Segmented label="App" value={appId} options={APP_OPTS} onChange={setAppId} />
        <Segmented label="Language" value={lang} options={LANG_OPTS} onChange={setLang} />
        <span className={s.toolbarGap} />
        <TaskButton variant="accent" label={`Download all for ${app.name} (zip)`} run={downloadAll} title="Screenshots, feature graphics and icons in both languages. Takes about a minute." />
      </div>

      <Screenshots app={app} lang={lang} render={render} clear={clear} />
      <Icons app={app} />
      <Feature app={app} lang={lang} render={render} clear={clear} />
      <Video app={app} lang={lang} render={render} clear={clear} />
      <Listing />
      {stage}
    </>
  );
}

function Screenshots({ app, lang, render, clear }: { app: AppSpec; lang: Lang; render: Render; clear: () => void }) {
  const [store, setStore] = useState<Store>('appstore');
  const [info, setInfo] = useState<PngInfo | null>(null);
  const size = SIZES[store];
  const one = async (i: number) => {
    const blob = await shotPng(render, app, store, lang, i);
    clear();
    setInfo(await pngInfo(blob));
    saveBlob(blob, shotName(app, store, lang, i).replace(/\//g, '_'));
  };
  const set = async (progress: (t: string) => void) => {
    const entries: ZipEntry[] = [];
    for (let i = 0; i < app.shots.length; i++) {
      progress(`${i + 1} / ${app.shots.length}`);
      entries.push({ name: shotName(app, store, lang, i), data: await shotPng(render, app, store, lang, i) });
    }
    clear();
    setInfo(await pngInfo(entries[0].data as Blob));
    saveBlob(await zipFiles(entries), `${appSlug(app)}-${size.folder}-${lang}.zip`);
  };
  return (
    <Section
      id="screenshots"
      eyebrow="Screenshots"
      title={`${app.name}: six screenshots per store`}
      lead={
        <p>
          Each one is the real prototype screen in its phone, with a caption in {lang === 'bn' ? 'Bangla' : 'English'}. The App Store set uses the iPhone frame at the 6.9&quot; size; the Google
          Play set uses the Android frame at 1080 × 1920. Exports are 24-bit PNG, no alpha.
        </p>
      }
    >
      <div className={s.row}>
        <Segmented label="Store" value={store} options={STORE_OPTS} onChange={setStore} />
        <TaskButton label={`Download this set (${lang.toUpperCase()}, zip)`} run={set} />
        {info && (
          <span className={d.small} role="status">
            Last export checked: {info.width} × {info.height}, {info.colourType === 2 ? '24-bit RGB, no alpha' : `colour type ${info.colourType}`}, {kb(info.bytes)}
          </span>
        )}
      </div>
      <ol className={store === 'appstore' ? s.shotsTall : s.shots}>
        {app.shots.map((shot, i) => (
          <li key={`${store}-${shot.screen}`} className={s.shot}>
            <Scaled width={size.w} height={size.h} maxWidth={store === 'appstore' ? 190 : 200}>
              <Screenshot app={app} shot={shot} index={i} store={store} lang={lang} />
            </Scaled>
            <div className={s.shotMeta}>
              <span className={d.tag}>{pad(i + 1)}</span>
              <span className={s.shotScreen}>{SCREENS[shot.screen]?.title ?? shot.screen}</span>
            </div>
            <TaskButton variant="ghost" label="PNG" run={() => one(i)} title={`${size.w} × ${size.h}`} />
          </li>
        ))}
      </ol>
      <Callout tone="open" title="Open: Bangla captions over an English app">
        The apps are English only, so every screen stays English. The Bangla set is for a bn-BD store listing; Bangla captions over English screens may read oddly. Ship the bn-BD listing, or keep
        English only until the apps are translated? The Bangla copy is a first draft for the native review in KAN-165.
      </Callout>
      <Callout tone="open" title="Open: iPad">
        Decided for now: phone only at launch (Expo <code>ios.supportsTablet: false</code>), so no iPad set is needed and the apps run in iPhone mode on iPad. If the Vet app ships for iPad (clinic desks),
        add 13&quot; screenshots at 2064 × 2752 and an iPad preview at 1200 × 1600.
      </Callout>
    </Section>
  );
}

function Icons({ app }: { app: AppSpec }) {
  const [info, setInfo] = useState<Record<string, string>>({});
  const get = async (variant: IconVariant) => {
    const v = ICON_VARIANTS.find((x) => x.id === variant)!;
    const blob = await iconFile(app.id, variant);
    if (blob.type === 'image/png') {
      const pi = await pngInfo(blob);
      setInfo((m) => ({ ...m, [variant]: `${pi.width} × ${pi.height} · ${pi.alpha ? 'RGBA' : 'RGB, no alpha'} · ${kb(pi.bytes)}` }));
    }
    saveBlob(blob, `${appSlug(app)}-${v.file.replace(/\//g, '-')}`);
  };
  return (
    <Section
      id="icons"
      eyebrow="App icons"
      title="One family, three grounds"
      lead={
        <p>
          All three apps keep the Pawly paw. Pawly sits on pine, Pawly Vet on cream with a moss plus badge, and Pawly Seller on marigold with a shopping-bag badge, so a vet or shop owner who also has
          the pet app can tell them apart on one home screen.
        </p>
      }
    >
      <div className={s.family}>
        {APPS_STORE.map((a) => (
          <figure key={a.id} className={a.id === app.id ? s.familyOn : s.familyItem}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/svg+xml;utf8,${encodeURIComponent(iconSvg(a.id, 'store', 180))}`} alt={`${a.name} app icon`} width={90} height={90} />
            <figcaption>{a.name}</figcaption>
          </figure>
        ))}
      </div>
      <div className={s.icons}>
        {ICON_VARIANTS.map((v) => (
          <div key={v.id} className={s.iconCard}>
            <div className={v.dark ? s.iconWellDark : v.alpha ? s.iconWellCheck : s.iconWell}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`data:image/svg+xml;utf8,${encodeURIComponent(iconSvg(app.id, v.id, 256))}`}
                alt={`${app.name} ${v.label}`}
                width={112}
                height={112}
                className={v.id === 'adaptive-fg' || v.id === 'mono' ? s.iconSafe : undefined}
              />
            </div>
            <strong>{v.label}</strong>
            <span className={d.small}>{v.file.endsWith('.svg') ? `SVG · ${v.note}` : `${v.size} × ${v.size} · ${v.note}`}</span>
            {info[v.id] && <span className={s.check}>✓ {info[v.id]}</span>}
            <TaskButton variant="ghost" label={v.file.endsWith('.svg') ? 'SVG' : 'PNG'} run={() => get(v.id)} />
          </div>
        ))}
      </div>
      <p className={d.small}>
        The dashed circle on the adaptive foreground and themed icon is the 66 dp safe zone. iOS dark and tinted icons have a transparent ground: the system draws the backdrop and applies the tint.
      </p>
    </Section>
  );
}

function Feature({ app, lang, render, clear }: { app: AppSpec; lang: Lang; render: Render; clear: () => void }) {
  const [overlay, setOverlay] = useState(true);
  const [info, setInfo] = useState<PngInfo | null>(null);
  const { w, h } = SIZES.feature;
  return (
    <Section
      id="feature"
      eyebrow="Google Play"
      title="Feature graphic"
      lead={
        <p>
          1024 × 500, no alpha, one per app and language. The name and promise sit in the left 45%; the middle stays quiet because Google Play puts the video play button there, and the phone on the
          right can be cropped on small surfaces without losing anything.
        </p>
      }
    >
      <div className={s.row}>
        <label className={s.check2}>
          <input type="checkbox" checked={overlay} onChange={(e) => setOverlay(e.target.checked)} /> Show the play button and keep-clear zone
        </label>
        <TaskButton
          label={`PNG (${lang.toUpperCase()})`}
          run={async () => {
            const blob = await featurePng(render, app, lang);
            clear();
            setInfo(await pngInfo(blob));
            saveBlob(blob, `${appSlug(app)}-feature-graphic-${lang}.png`);
          }}
        />
        {info && (
          <span className={d.small} role="status">
            Checked: {info.width} × {info.height}, {info.colourType === 2 ? '24-bit RGB, no alpha' : `colour type ${info.colourType}`}, {kb(info.bytes)}
          </span>
        )}
      </div>
      <div className={s.feature}>
        <Scaled width={w} height={h} maxWidth={880}>
          <FeatureGraphic app={app} lang={lang} />
          {overlay && (
            <div className={s.featureOverlay} aria-hidden="true">
              <span className={s.keepClear} />
              <span className={s.play} />
            </div>
          )}
        </Scaled>
      </div>
    </Section>
  );
}

/* ---------------- video ---------------- */

function Video({ app, lang, render, clear }: { app: AppSpec; lang: Lang; render: Render; clear: () => void }) {
  const [cut, setCut] = useState<Cut>('portrait');
  const [art, setArt] = useState<{ id: StoreApp; art: VideoArt } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [result, setResult] = useState<(EncodeResult & { url: string; name: string; cut: Cut; app: StoreApp }) | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const ready = art?.id === app.id ? art.art : null;
  const total = videoDuration(app);
  const { w, h } = cutSize(cut);

  // Draw the current frame whenever something changes; animate while playing.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !ready) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (playing) {
        timeRef.current = (timeRef.current + (now - last) / 1000) % total;
        setTime(timeRef.current);
      }
      last = now;
      drawFrame(ctx, app, ready, lang, cut, timeRef.current);
      if (playing) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, playing, app, lang, cut, total]);

  useEffect(() => () => (result ? URL.revokeObjectURL(result.url) : undefined), [result]);

  const prepare = async (progress: (t: string) => void): Promise<VideoArt> => {
    const fonts = await loadCanvasFonts();
    const scenes: VideoArt['scenes'] = [];
    for (let i = 0; i < app.scenes.length; i++) {
      progress(`screen ${i + 1} / ${app.scenes.length}`);
      const node = await render(<Phone screen={app.scenes[i].screen} device="iphone-15" width={414} style={{ position: 'relative' }} />);
      const frameEl = node.querySelector('[data-device]') as HTMLElement;
      const screenEl = frameEl.firstElementChild as HTMLElement;
      const framed = await capture(frameEl, { width: 414, height: 868, pixelRatio: 1.25, fontKey: 'en' });
      const screen = await capture(screenEl, { width: 390, height: 844, pixelRatio: 2, fontKey: 'en', style: { borderRadius: '0' } });
      scenes.push({ framed: await createImageBitmap(framed), screen: await createImageBitmap(screen) });
    }
    clear();
    const iconPng = await svgToPng(iconSvg(app.id, 'store', 512), 512, 512);
    const made: VideoArt = { scenes, icon: await createImageBitmap(iconPng), fonts };
    setArt({ id: app.id, art: made });
    // Start on the intro card once it has faded in.
    timeRef.current = 1.2;
    setTime(1.2);
    return made;
  };

  const exportMp4 = async (progress: (t: string) => void) => {
    const a = ready ?? (await prepare(progress));
    setPlaying(false);
    const res = await encodeMp4(app, a, lang, cut, (p) => progress(`${Math.round(p * 100)}%`));
    const name = `${appSlug(app)}-preview-${cut === 'portrait' ? 'app-store-886x1920' : 'youtube-1920x1080'}-${lang}.mp4`;
    setResult({ ...res, url: URL.createObjectURL(res.blob), name, cut, app: app.id });
    saveBlob(res.blob, name);
  };

  const segs = timeline(app);
  return (
    <Section
      id="video"
      eyebrow="Preview video"
      title={`${app.name}: a ${Math.round(total)}-second preview`}
      lead={
        <p>
          The storyboard below plays as an animatic built from the prototype screens, and exports as an MP4: H.264 at a constant 30 fps with a silent stereo AAC track. Apple only accepts previews
          captured from the app itself, so this is the brief for the final capture with the release build ({app.release}), not the file to upload.
        </p>
      }
    >
      <div className={s.row}>
        <Segmented label="Cut" value={cut} options={CUT_OPTS} onChange={setCut} />
        {!ready && (
          <TaskButton
            label="Load the animatic"
            run={async (p) => {
              await prepare(p);
              setPlaying(true);
            }}
          />
        )}
        {ready && (
          <button type="button" className={d.btnGhost} onClick={() => setPlaying((p) => !p)}>
            {playing ? 'Pause' : 'Play'}
          </button>
        )}
        <TaskButton variant="accent" label={`Export MP4 (${lang.toUpperCase()})`} run={exportMp4} title="Encodes every frame offline: about 20–40 seconds" />
      </div>
      <div className={cut === 'portrait' ? s.player : s.playerWide}>
        <div className={cut === 'portrait' ? s.canvasPortrait : s.canvasLandscape}>
          <canvas ref={canvasRef} width={w} height={h} aria-label={`${app.name} preview animatic, ${cut}`} />
          {!ready && <div className={s.canvasEmpty}>Press “Load the animatic” to capture the {app.scenes.length} screens (about 10 seconds).</div>}
        </div>
        <div className={s.playerSide}>
          <input
            type="range"
            min={0}
            max={total}
            step={1 / VIDEO.fps}
            value={time}
            disabled={!ready}
            aria-label="Scrub the animatic"
            className={s.scrub}
            onChange={(e) => {
              setPlaying(false);
              timeRef.current = Number(e.target.value);
              setTime(timeRef.current);
            }}
          />
          <p className={d.small}>
            {time.toFixed(1)} s of {total.toFixed(1)} s · {w} × {h}
          </p>
          {result?.app === app.id && (
            <div className={s.result} role="status">
              <strong>{result.name}</strong>
              <span>
                {result.seconds.toFixed(1)} s · {result.frames} frames at 30 fps · {kb(result.blob.size)} · {result.codec}
                {result.audio ? ' · silent stereo AAC 48 kHz' : ' · no audio track (this browser cannot encode AAC: add silent audio before upload)'}
              </span>
              <video src={result.url} controls muted playsInline className={result.cut === 'portrait' ? s.videoPortrait : s.videoLandscape} />
            </div>
          )}
        </div>
      </div>
      <h3 className={d.h3}>Storyboard</h3>
      <div className={d.tableWrap}>
        <table className={d.table}>
          <thead>
            <tr>
              <th>Time</th>
              <th>Shot</th>
              <th>Caption</th>
              <th>Camera</th>
              <th>Tap</th>
            </tr>
          </thead>
          <tbody>
            {segs.map((seg) => {
              const range = `${seg.start.toFixed(1)}–${seg.end.toFixed(1)} s`;
              if (seg.kind !== 'scene')
                return (
                  <tr key={seg.kind}>
                    <td>{range}</td>
                    <td>{seg.kind === 'intro' ? 'Intro card' : 'End card'}</td>
                    <td>
                      {app.name} · {app.tagline.en}
                      <br />
                      <span className={d.bn}>{app.tagline.bn}</span>
                    </td>
                    <td>Icon scales in, name and line rise</td>
                    <td>—</td>
                  </tr>
                );
              const sc = app.scenes[seg.i];
              return (
                <tr key={seg.i}>
                  <td>{range}</td>
                  <td>{SCREENS[sc.screen]?.title ?? sc.screen}</td>
                  <td>
                    {sc.caption.en}
                    <br />
                    <span className={d.bn}>{sc.caption.bn}</span>
                  </td>
                  <td>{sc.motion}</td>
                  <td>{sc.tap ? `(${sc.tap.x}, ${sc.tap.y}) at ${sc.tap.at.toFixed(1)} s` : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className={d.small}>
        Scenes crossfade over {VIDEO.fade} s. For the real capture: record each scene on an iPhone 16 Pro Max (or the simulator at 6.9&quot;) with demo data matching the prototype (Nusrat, Mishti,
        Dr. Farhana, Tahmina’s order), add the captions in the edit, keep the same timing, and export 886 × 1920 at 30 fps with a stereo AAC track. The landscape cut goes to YouTube as unlisted
        for the Google Play listing.
      </p>
    </Section>
  );
}

function Listing() {
  return (
    <Section id="listing" eyebrow="Listing" title="Names and lines" lead={<p>Both stores allow 30 characters for the app name. Counts are characters as the stores count them.</p>}>
      <div className={d.tableWrap}>
        <table className={d.table}>
          <thead>
            <tr>
              <th>App</th>
              <th>Name (en-US)</th>
              <th>Name (bn-BD)</th>
              <th>Line</th>
            </tr>
          </thead>
          <tbody>
            {APPS_STORE.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td>
                  {a.listing.en} <span className={d.tagCool}>{[...a.listing.en].length}/30</span>
                </td>
                <td>
                  <span className={d.bn}>{a.listing.bn}</span> <span className={[...a.listing.bn].length > 30 ? d.tagHot : d.tagCool}>{[...a.listing.bn].length}/30</span>
                </td>
                <td>
                  {a.tagline.en}
                  <br />
                  <span className={d.bn}>{a.tagline.bn}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={d.small}>
        Every app’s zip includes <code>listing.txt</code> with these lines and all screenshot captions in both languages, for pasting into App Store Connect and the Play Console.
      </p>
    </Section>
  );
}
