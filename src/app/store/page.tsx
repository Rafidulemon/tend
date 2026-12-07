import type { Metadata } from 'next';
import { Callout, DocShell, Hero, Section } from '@/kit/DocShell';
import d from '@/kit/doc.module.css';
import { APPS_STORE, RULES, SIZES, videoLength } from '@/kit/store/data';
import { StoreKit } from '@/kit/store/StoreKit';

export const metadata: Metadata = {
  title: 'Pawly store assets · KAN-206',
  description: 'App Store and Google Play screenshots, app icons, feature graphics and preview videos for Pawly, Pawly Vet and Pawly Seller, in English and Bangla.',
};

const SECTIONS = [
  ['overview', 'Overview'],
  ['screenshots', 'Screenshots'],
  ['icons', 'App icons'],
  ['feature', 'Feature graphic'],
  ['video', 'Preview video'],
  ['listing', 'Listing names'],
  ['rules', 'Size rules'],
  ['handoff', 'Handoff and open questions'],
] as const;

export default function StorePage() {
  const shots = APPS_STORE.reduce((n, a) => n + a.shots.length, 0);
  return (
    <DocShell current="/store" sections={SECTIONS}>
      <Hero eyebrow="KAN-206 · UI Design" title="App store screenshots, icons and preview videos">
        <p>
          Store assets for the three phone apps: Pawly, Pawly Vet and Pawly Seller. Every screenshot shows the real prototype screen, every file exports at the exact size the stores ask for, and the
          preview videos play here as animatics and export as MP4.
        </p>
        <div className={d.grid4}>
          {[
            [`${shots} × 4`, `screenshots: ${shots} per store and language, App Store and Google Play, English and Bangla`],
            ['9 × 3', 'icon files per app: App Store, iOS dark and tinted, Google Play, Android adaptive and themed, layers'],
            ['6', 'feature graphics: one per app in English and Bangla, 1024 × 500'],
            [`~${Math.round(videoLength(APPS_STORE[0]))} s`, 'preview animatic per app, as an 886 × 1920 App Store cut and a 1920 × 1080 YouTube cut'],
          ].map(([n, t]) => (
            <div key={t} style={{ padding: 16, borderRadius: 18, background: '#1d3b30' }}>
              <strong style={{ display: 'block', fontSize: 26, fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', color: '#F3B33D' }}>{n}</strong>
              <span style={{ fontSize: 13.5, lineHeight: 1.5, color: '#cfdad3' }}>{t}</span>
            </div>
          ))}
        </div>
      </Hero>

      <StoreKit />

      <Section id="rules" eyebrow="Size rules" title="What the stores accept" lead={<p>Every export on this page is checked against these rules. They are written from Apple’s and Google’s help pages as we know them; re-check the rows marked “re-check” in App Store Connect and the Play Console before submitting, because both stores change them.</p>}>
        <div className={d.tableWrap}>
          <table className={d.table}>
            <thead>
              <tr>
                <th>Store</th>
                <th>Asset</th>
                <th>Rule</th>
                <th>Ours</th>
              </tr>
            </thead>
            <tbody>
              {RULES.map((r) => (
                <tr key={r.store + r.asset}>
                  <td>{r.store}</td>
                  <td>
                    {r.asset}
                    {r.check && (
                      <>
                        {' '}
                        <span className={d.tagWarm}>re-check</span>
                      </>
                    )}
                  </td>
                  <td>{r.rule}</td>
                  <td>{r.ours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={d.small}>
          Sizes on this page: App Store {SIZES.appstore.w} × {SIZES.appstore.h}, Google Play {SIZES.play.w} × {SIZES.play.h}, feature graphic {SIZES.feature.w} × {SIZES.feature.h}, previews{' '}
          {SIZES.previewPortrait.w} × {SIZES.previewPortrait.h} and {SIZES.previewLandscape.w} × {SIZES.previewLandscape.h}. The PNG exports are re-encoded without an alpha channel where a store forbids one
          (screenshots, feature graphic, App Store icon); the page reads each file back and shows its real size and colour type.
        </p>
      </Section>

      <Section id="handoff" eyebrow="Handoff" title="For the release stories">
        <div className={d.grid3}>
          {APPS_STORE.map((a) => (
            <div key={a.id} className={d.card}>
              <h3>{a.name}</h3>
              <p>
                {a.release}: {a.id === 'parent' ? 'Consumer App store release and OTA updates' : a.id === 'vet' ? 'Vet App QA and store release' : 'Seller App QA and store release'}. Pick {a.name} above
                and use “Download all” for the screenshots, feature graphics, icons and <code>listing.txt</code>; export the two video cuts from the preview section.
              </p>
            </div>
          ))}
        </div>
        <p className={d.small}>
          The brief is <code>design/SPEC-store-assets.md</code> in the repo: sizes, file names, the capture script for the real preview videos and the open questions.
        </p>
        <Callout tone="open" title="Open questions">
          <ul>
            <li>Bangla store listing (bn-BD) with an English-only app: ship it, or English only until the apps are translated? Bangla copy is a first draft for KAN-165.</li>
            <li>iPad: phone only at launch for all three apps (no iPad screenshots). Revisit if Pawly Vet should run natively on clinic iPads.</li>
            <li>Preview videos: the final cuts are captured from the release builds with the demo accounts; music or voice-over is not decided (the animatic is silent).</li>
            <li>App names on the stores (30 characters) and the Vet and Seller icons need sign-off from the product owner.</li>
            <li>Placeholders shown in screens: the ৳800 chat price, Pet Plus prices, commissions and payout days, as in the app designs.</li>
          </ul>
        </Callout>
      </Section>
    </DocShell>
  );
}
