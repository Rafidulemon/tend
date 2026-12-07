# KAN-207 · Marketing and social media design kit — brief for KAN-105

The reusable templates for the marketing team, live at **`/marketing`** in the prototype. Every template is
built from the Moss & Marigold tokens (KAN-94) and the brand fonts, edits in the page, and exports as SVG
(Figma), PNG at the exact size, and PDF (Canva and the printer). English and Bangla throughout.

**Acceptance (KAN-207):** editable templates in Figma or Canva with brand fonts and colours.
How we meet it: the templates are vector SVG with live text in the Google Fonts the brand uses, so they import
into Figma as editable frames, and as PDFs into Canva with editable text boxes. **The import itself is still a
manual step** for whoever owns the team's Figma or Canva workspace (steps below); it can't be done from the repo.

## Where things live

| Path | What it is |
| --- | --- |
| `src/app/marketing/page.tsx` | The page: editor, galleries, sizes table, brand kit, how-to, open questions |
| `src/app/marketing/MarketingKit.tsx` | The editor and galleries (client) |
| `src/app/marketing/print/[id]/` | Print and PDF view per template: page size set, 3 mm bleed, crop marks |
| `src/kit/marketing/templates.tsx` | Every template: size, fields, default theme and photo, safe-zone guides, layout |
| `src/kit/marketing/copy.ts` | Default copy, English and Bangla |
| `src/kit/marketing/brand.ts` | Colours, the four themes and their contrast, fonts, photos, print units |
| `src/kit/marketing/svg.tsx` | SVG building blocks: measured text, buttons, photos, logo, badges, QR placeholder |
| `src/kit/marketing/text.ts` | Line breaking with canvas `measureText` (SVG has no wrapping) |
| `src/kit/marketing/exporter.ts` | SVG, PNG and zip exports, and the brand-kit zip |

Edits are kept in the browser (`localStorage`), so they survive a reload and reach the print page. They are
not shared between people: share the exported files instead.

## Templates (24, in both languages)

| Group | Template | Size | Safe zone / notes |
| --- | --- | --- | --- |
| Social | Feed post, square | 1080 × 1080 | Instagram grid shows the middle 810 × 1080 |
| Social | Instagram portrait | 1080 × 1350 | Grid crop 1012 × 1350 |
| Social | Story and Reel cover (FB, IG) | 1080 × 1920 | No words in the top 250 or bottom 340 px |
| Social | TikTok cover | 1080 × 1920 | TikTok UI: top 150, right 140, bottom 480 px; grid shows the middle 3:4 (y 240–1680) |
| Social | Facebook page cover | 1640 × 624 | Phones show the middle 1110 px; profile photo overlaps bottom left on desktop; no buttons |
| Social | Link and feed ad | 1200 × 628 | Keep words light: the platform adds a headline and button |
| Ads | Medium rectangle | 300 × 250 | Google Display; under 150 KB; 1 px border on light grounds |
| Ads | Large rectangle | 336 × 280 | as above |
| Ads | Leaderboard | 728 × 90 | Icon, one headline, button |
| Ads | Wide skyscraper | 160 × 600 | |
| Ads | Half page | 300 × 600 | |
| Ads | Mobile banner | 320 × 50 | Smallest text 13 px |
| Ads | Large mobile banner | 320 × 100 | |
| Banners | Waitlist: website hero, square, story | 1920 × 600, 1080², 1080 × 1920 | Hero: keep words in the left 1100 px |
| Banners | Launch (“Now on the App Store and Google Play”): hero, square, story | same | Store badges are placeholders |
| Print | Leaflet for vets, front and back | A5, 148 × 210 mm | 3 mm bleed, 6 mm safe area |
| Print | Leaflet for sellers, front and back | A5 | |
| Print | One-pager for vets | A4, 210 × 297 mm | 8 mm safe area; also a PDF attachment |
| Print | One-pager for sellers | A4 | |
| Print | Business card, front and back | 3.5 × 2 in (88.9 × 50.8 mm) | The common Bangladesh size; 4.5 mm safe area |

Print artboards are 300 dpi and include the bleed (A5 = 1819 × 2551 px, A4 = 2551 × 3579 px, card =
1121 × 671 px). Turn on **Guides** in the page to see safe zones, trim and safe-area lines; guides are never
exported.

## Editing rules

- Change the copy, the photo, the illustration and the theme. Keep the grid, type sizes and spacing.
- The layout measures every line. When copy no longer fits it is cut with “…” and the editor lists what to
  shorten, in both languages. Fix the copy; don't shrink the type.
- Four themes only: **Pine**, **Sage**, **Marigold**, **Paper**. Every text pair in every theme passes WCAG AA
  (the page shows the ratios). Marigold is a fill, never text on white.
- Headlines under 8 words, body under 25. The voice is the app's: calm, specific, kind. “Rabies booster in
  9 days”, never “ACT NOW!”.
- Bangla: Anek Bangla for headlines, Noto Sans Bengali for text, no negative tracking, looser line heights,
  Bangla digits (৳৪৯৯, ১৫ দিন). Brand names stay Latin (Pawly, Pet Plus, bKash, BVC). Bangla runs 15–30%
  longer: check every Bangla version on its own. The current Bangla is a first draft; KAN-165 reviews it.
- Facts only: BVC-verified vets, real prices (Pet Plus ৳499 a month or ৳4,990 a year, 15 days free; chat
  ৳800; clinic visit ৳1,200). Sample people and pets (Nusrat, Mishti, Dr. Farhana) are examples, never
  testimonials.
- Photos are Unsplash stock with stock models (design-assets/PHOTO-CREDITS.md). Replace them with our own
  photography, with model releases, before launch. They are 1000 px wide, so they print under 300 ppi: the
  editor warns on print templates.

## Exports

- **SVG for Figma:** live `<text>` with the Google Fonts names (Bricolage Grotesque, Instrument Sans, DM Mono,
  Anek Bangla, Noto Sans Bengali), shapes as vectors, photos embedded. Fonts are not embedded: Figma has them.
- **PNG:** the exact pixel size, fonts embedded before rasterising. Print templates come out at 300 dpi with bleed.
- **PDF:** the print page (`/marketing/print/<id>?lang=en|bn&marks=1|0`) sets the page size; the browser's
  Save as PDF keeps the text as text. Screen templates print one page at their pixel size, for Canva.
- **Zips:** per template (both languages), per group, everything, and the brand kit (colours as JSON and CSS,
  logos and illustrations as SVG and PNG, and a README with these steps).

## Import steps

**Figma.** Drag the SVGs onto a page; each arrives as a frame at its real size with editable text layers in the
brand fonts. Make each frame a component and publish the page as the “Pawly marketing” library. Add the
colours as styles (pawly-colours.json).

**Canva.** Set up the Brand Kit first: the 14 colours, the logos (SVG), and the fonts (upload any missing one
from Google Fonts; needs Pro or Teams). Then upload each template's PDF: Canva converts PDF text to editable
text boxes. Check the fonts after import, especially Bangla, and save as Brand Templates. Canva imports SVG
as a single picture, so use PDFs for Canva and SVGs for Figma.

## Print notes

- 3 mm bleed on every side, crop marks optional on the PDF page (on by default).
- Browser PDFs are RGB. Most Dhaka printers convert to CMYK; ask for a hard proof (Marigold and Pine shift a
  little). For a CMYK PDF, export from Figma/InDesign after importing the SVG.
- Paper: leaflets 170 gsm silk or matt, one-pagers 120–150 gsm, cards 350 gsm matt (soft-touch front optional).

## Open questions and placeholders

- Store badges are drawn placeholders. Use Apple's and Google's official badges (and their Bangla versions)
  and follow their clear-space rules.
- QR codes are placeholders until the targets are decided (download link, vet sign-up, seller sign-up).
- Phone number, office address, people's names on cards, social handles (@pawly.app), the waitlist URL.
- Commissions (vets 15%, sellers 10% / 12%), payout minimums (৳1,000 vets, ৳500 sellers), seller review time
  (3 working days), return pickup fee (৳60), vet and clinic plan prices.
- Which Figma or Canva workspace owns the kit, and who imports it?
- Bangla-first or side by side on Facebook? A photo shoot of real Dhaka pet parents and vets before launch?
