import type { Metadata } from 'next';
import Link from 'next/link';
import { Callout, DocShell, Hero, Section } from '@/kit/DocShell';
import d from '@/kit/doc.module.css';
import { BrandKit, MarketingKit } from './MarketingKit';
import m from './marketing.module.css';

export const metadata: Metadata = {
  title: 'Pawly marketing kit · KAN-207',
  description: 'Social posts, display ads, waitlist and launch banners, leaflets, one-pagers and business cards for Pawly, in English and Bangla, as editable SVG, PNG and PDF.',
};

const SECTIONS = [
  ['overview', 'Overview'],
  ['editor', 'Editor'],
  ['social', 'Social'],
  ['ads', 'Display ads'],
  ['banners', 'Banners'],
  ['print', 'Print'],
  ['sizes', 'Sizes and safe zones'],
  ['brand', 'Brand kit'],
  ['import', 'Figma and Canva'],
  ['printing', 'Printing'],
  ['open', 'Open questions'],
] as const;

export default function MarketingPage() {
  return (
    <DocShell current="/marketing" sections={SECTIONS}>
      <Hero eyebrow="KAN-207 · Marketing and social media design kit" title="Templates the marketing team can reuse.">
        <p>
          24 templates in English and Bangla: social posts and covers, seven display-ad sizes, waitlist and launch banners, and print for vets and sellers (A5 leaflets,
          A4 one-pagers) plus the business card. Every one is built from the Moss &amp; Marigold tokens and the brand fonts, edits right here, and exports as SVG for
          Figma, PNG at the exact size and a PDF for Canva or the printer.
        </p>
        <div className={m.heroFacts}>
          <div>
            <strong>Editable</strong>
            <span>Live text in SVG (Figma) and PDF (Canva), never flattened.</span>
          </div>
          <div>
            <strong>On brand</strong>
            <span>Four colour themes, each AA on every text pair.</span>
          </div>
          <div>
            <strong>Two languages</strong>
            <span>Bangla with Anek Bangla and Noto Sans Bengali, checked for length.</span>
          </div>
        </div>
      </Hero>

      <MarketingKit />

      <Section id="brand" eyebrow="Brand kit" title="Colours, fonts and logos" lead={<p>What to load into Figma’s team library or Canva’s Brand Kit before anyone designs. The values come from the design system (KAN-94).</p>}>
        <BrandKit />
      </Section>

      <Section
        id="import"
        eyebrow="Handoff"
        title="Getting the templates into Figma and Canva"
        lead={
          <p>
            The kit lives here and in the downloads. It still has to be imported into the team’s own Figma or Canva workspace: we can’t do that from this site.
            It takes about ten minutes, once.
          </p>
        }
      >
        <div className={d.grid2}>
          <div className={d.card}>
            <h3>Figma</h3>
            <ol className={m.steps}>
              <li>Download “SVG only (for Figma)” for a group, or “Download all”.</li>
              <li>Drag the .svg files onto a Figma page. Each one arrives as a frame at its real size.</li>
              <li>Text stays editable text in the brand fonts (they are Google Fonts, already in Figma). Shapes stay vector; photos become image fills you can swap.</li>
              <li>Select a frame and make it a component; publish the page as the “Pawly marketing” library.</li>
              <li>Add the colours as styles from the brand kit (pawly-colours.json lists every hex).</li>
            </ol>
          </div>
          <div className={d.card}>
            <h3>Canva</h3>
            <ol className={m.steps}>
              <li>Brand Kit: add the 14 colours, upload the logos (SVG) and set the fonts. If Canva lacks one, upload it from Google Fonts (needs Canva Pro or Teams).</li>
              <li>Open a template’s “PDF for Canva” page, choose Save as PDF, and upload the PDF to Canva. Canva turns the text into editable text boxes.</li>
              <li>Check the fonts after import, especially the Bangla ones, then save it as a Brand Template.</li>
              <li>Canva imports an SVG as one picture, not as layers, so use the PDF for Canva and the SVG for Figma.</li>
            </ol>
          </div>
        </div>
        <Callout tone="info" title="Editing rules for the team">
          <ul>
            <li>Change the copy, the photo and the theme; keep the grid, sizes and spacing. If text no longer fits, shorten it rather than shrinking the type.</li>
            <li>Headlines under 8 words, body under 25. Plain, kind and specific, like the app: “Rabies booster in 9 days”, never “ACT NOW!”.</li>
            <li>Every Bangla version gets checked on its own: it runs 15–30% longer. Use Bangla digits (৳৪৯৯, ১৫ দিন).</li>
            <li>Only BVC-verified vets, real prices and real dates. Sample people and pets (Nusrat, Mishti) are examples, never testimonials.</li>
          </ul>
        </Callout>
      </Section>

      <Section id="printing" eyebrow="Print" title="Sending print files to the printer" lead={<p>Open a print template’s “Print-ready PDF” page, then use the browser’s Print → Save as PDF with margins set to None.</p>}>
        <div className={d.grid3}>
          <div className={d.card}>
            <h3>Bleed and marks</h3>
            <p>Every print artboard has 3 mm bleed on each side and a 6 mm safe area (4.5 mm on the card). The PDF page includes the bleed; crop marks are on by default and can be turned off if the printer adds their own.</p>
          </div>
          <div className={d.card}>
            <h3>Colour</h3>
            <p>Browser PDFs are RGB. Most Dhaka digital and offset printers convert to CMYK themselves; ask for a hard proof, because Marigold and Pine shift slightly in CMYK. For a CMYK PDF, export from Figma or InDesign instead.</p>
          </div>
          <div className={d.card}>
            <h3>Paper and photos</h3>
            <p>Leaflets 170 gsm silk, one-pagers 120–150 gsm, cards 350 gsm matt. The prototype photos are 1000 px wide, so they print below 300 ppi: the editor warns, and they need high-resolution originals before print.</p>
          </div>
        </div>
        <p className={d.small} style={{ marginTop: 14 }}>
          The PNG export of a print template is the full artboard with bleed at 300 dpi (for example, A5 is 1819 × 2551 px).{' '}
          <Link href="/marketing/print/vet-leaflet?lang=en&marks=1">Try the vet leaflet print page ↗</Link>
        </p>
      </Section>

      <Section id="open" eyebrow="Still to decide" title="Open questions and placeholders" tone="sage">
        <Callout tone="open" title="Placeholders in the templates">
          <ul>
            <li>Store badges are drawn placeholders: swap in Apple’s and Google’s official badge artwork (and their Bangla versions) before publishing.</li>
            <li>QR codes are placeholders: the target links (app download, vet and seller sign-up) aren’t decided.</li>
            <li>Phone number, office address and the people on business cards.</li>
            <li>Commissions (vets 15%, sellers 10% / 12%), payout minimums (৳1,000 vets, ৳500 sellers), seller review time (3 working days) and the ৳60 return fee.</li>
            <li>Social handles (@pawly.app) and the waitlist URL (pawly.app/waitlist).</li>
          </ul>
        </Callout>
        <Callout tone="open" title="Questions for marketing (KAN-105)">
          <ul>
            <li>Which Figma or Canva workspace should own the kit, and who imports it?</li>
            <li>Do we run Bangla and English posts side by side, or Bangla first on Facebook?</li>
            <li>Photography: the prototype uses Unsplash stock with stock models. Do we commission a shoot of real Dhaka pet parents and vets before launch?</li>
            <li>The Bangla copy is a first draft. KAN-165 reviews it with a native speaker.</li>
          </ul>
        </Callout>
      </Section>
    </DocShell>
  );
}
