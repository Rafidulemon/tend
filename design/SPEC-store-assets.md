# Store assets — App Store and Google Play (KAN-206)

The store listing assets for the three phone apps: **Pawly** (pet parents), **Pawly Vet** and **Pawly
Seller**. Everything is designed and exported on `/store` in the prototype
(https://tend-chi-nine.vercel.app/store). This brief is for the release stories:

| App | Release story |
| --- | --- |
| Pawly | KAN-156 Consumer App: store release and OTA updates |
| Pawly Vet | KAN-198 Vet App: QA and store release |
| Pawly Seller | KAN-204 Seller App: QA and store release |

## What is on /store

- **Screenshots:** 6 per app, per store, per language (72 in all). Each is the real prototype screen in its
  phone (iPhone frame for the App Store, Android frame for Google Play) under a caption.
- **App icons:** 9 files per app: App Store 1024, iOS dark and tinted, Google Play 512, Android adaptive
  background, foreground and monochrome (themed) at 432, and the background and mark layers as SVG.
- **Feature graphic:** 1024 × 500 per app, English and Bangla.
- **Preview video:** a ~23-second storyboard per app that plays as an animatic and exports as MP4, in two
  cuts: 886 × 1920 (App Store) and 1920 × 1080 (YouTube, for Google Play).
- **Listing names and lines**, with character counts, and `listing.txt` in each app's zip.

“Download all for <app>” builds one zip per app (screenshots, feature graphics, icons, listing text). The
videos export separately from the preview section.

```
pawly-vet/
  app-store-6.9in/en/01-today.png … 06-verified.png     1320 × 2868, 24-bit PNG
  app-store-6.9in/bn/…
  google-play-phone/en/01-today.png …                   1080 × 1920, 24-bit PNG
  google-play-phone/bn/…
  google-play/feature-graphic-en.png, -bn.png           1024 × 500, 24-bit PNG
  icons/ios/app-store-1024.png                          no alpha
  icons/ios/dark-1024.png, tinted-1024.png              transparent ground
  icons/android/play-store-512.png                      32-bit PNG, full square
  icons/android/adaptive-background-432.png, adaptive-foreground-432.png, monochrome-432.png
  icons/layers/background.svg, mark.svg                 for Icon Composer
  listing.txt, README.txt
```

## Decisions

- **Screens stay English.** The apps are English only (decided for KAN-96). Bangla is used for the
  captions, the feature graphic and the store listing text, for a bn-BD listing. The Bangla is a first draft
  for the native review in KAN-165.
- **Phone only at launch.** No iPad screenshots: the apps ship with `ios.supportsTablet: false` and run in
  iPhone mode on iPad. If Pawly Vet goes native on iPad, add 13" screenshots (2064 × 2752) and an iPad
  preview (1200 × 1600).
- **One iPhone size.** App Store Connect scales the 6.9" set down to the smaller iPhones, so only
  1320 × 2868 is exported.
- **Icons are one family.** All three keep the Pawly paw. Pawly: pine ground, colour toes, cream pad (the
  existing icon). Pawly Vet: cream ground, colour toes, pine pad, a moss badge with a plus (not red, so it is
  not read as the Red Cross emblem). Pawly Seller: marigold ground, pine paw, a cream badge with a shopping
  bag. The badge sits on the pad's lower right with a clear gap; on Android the whole mark is scaled to fit
  the 66 dp safe circle.
- **No alpha where a store forbids it.** A canvas always exports RGBA, so the screenshots, the feature
  graphic and the App Store icon are re-encoded as 24-bit RGB PNGs (`src/kit/store/png.ts`). The page reads
  every exported PNG back and shows its real size and colour type.

## Store rules we design to

Written from Apple's and Google's help pages as we know them. Rows marked **re-check** must be confirmed
in App Store Connect and the Play Console before submission, because both stores change them.

| Store | Asset | Rule | Ours |
| --- | --- | --- | --- |
| App Store | iPhone screenshots | 6.9": 1320 × 2868 portrait (1290 × 2796 also accepted). 1–10 per localisation. PNG or JPEG, no transparency. | 6 per language, 1320 × 2868, RGB PNG |
| App Store | iPad screenshots | Only for apps that run natively on iPad: 13" 2064 × 2752 or 2048 × 2732 | None (phone only) |
| App Store | App preview (**re-check**) | 15–30 s, up to 3 per localisation, 886 × 1920 portrait for 6.9"/6.5", H.264 or ProRes, .mov/.m4v/.mp4, up to 30 fps, max 500 MB, stereo AAC audio. Footage captured from the app. | 886 × 1920, 30 fps constant, H.264 High, silent stereo AAC 48 kHz, ~23 s |
| App Store | App icon (**re-check**) | 1024 × 1024 PNG, square, no transparency, no rounded corners. iOS 18+ dark and tinted appearances; Xcode 26 Icon Composer builds the iOS 26 icon from layers. | Light 1024 RGB; dark and tinted 1024 with transparent ground; SVG layers |
| Google Play | Phone screenshots | 2–8 per device type. JPEG or 24-bit PNG (no alpha). Sides 320–3840 px, long side ≤ 2× short side. ≥ 1080 px (e.g. 1080 × 1920) to be eligible for promotion. | 6 per language, 1080 × 1920, RGB PNG |
| Google Play | Feature graphic | 1024 × 500, JPEG or 24-bit PNG (no alpha). The play button overlays the centre when a promo video is set. | Text in the left 45%, centre kept quiet |
| Google Play | App icon | 512 × 512, 32-bit PNG, ≤ 1 MB. Full square; Play applies the mask and shadow. | 512 × 512, opaque, ~220 KB |
| Google Play | Promo video | Public or unlisted YouTube URL, no ads, not age-restricted. Landscape is shown best. | 1920 × 1080 H.264 cut for YouTube |
| Android | Adaptive icon | 108 dp layers (432 × 432 px at xxxhdpi): background, foreground, monochrome (Android 13 themed icons). Mark inside the 66 dp safe circle. | All three at 432 × 432, plus SVG |
| Both | App name | 30 characters | Shown with counts on /store |

## Preview videos

The MP4s on `/store` are **design animatics**, not the files to upload: Apple only accepts app previews
captured from the app itself. Each storyboard lists, per scene, the time, the screen, the caption (English
and Bangla), the camera move and where the tap lands.

For the real capture, in each release story:

1. Build the release candidate with the demo data the prototype uses (Nusrat, Mishti, Dr. Farhana,
   Tahmina's order PWL-20517) and the status bar set to a clean state.
2. Record each scene on an iPhone 16 Pro Max (or the 6.9" simulator, `xcrun simctl io booted recordVideo`)
   following the storyboard's taps and timing.
3. Edit with the captions in the brand fonts (Bricolage Grotesque, Anek Bangla for Bangla), the intro and
   end cards and the same crossfades; keep 15–30 s.
4. Export 886 × 1920, 30 fps, H.264, with a stereo AAC track (silent or music), under 500 MB.
5. For Google Play, cut the 1920 × 1080 version (phone right, caption left), upload to YouTube as unlisted
   and paste the URL in the Play Console.

## Files

| Path | What it is |
| --- | --- |
| `src/app/store/page.tsx` | The /store page |
| `src/kit/store/data.ts` | Apps, screenshots and captions (en / bn), storyboards, sizes and the rules table |
| `src/kit/store/Artboards.tsx` | Screenshot and feature graphic artboards at their exact pixel size |
| `src/kit/store/icons.ts` | Icon variants as SVG, built from the Pawly mark |
| `src/kit/store/png.ts` | 24-bit RGB PNG writer and the IHDR check |
| `src/kit/store/video.ts` | The animatic: frame composer and the WebCodecs + mp4-muxer encoder |
| `src/kit/store/StoreKit.tsx` | Exports, the offscreen render stage and the player |

Exports need a desktop Chromium browser (Chrome or Edge): the MP4 uses WebCodecs.

## Open questions

- Ship a bn-BD store listing with Bangla captions over the English-only app, or English only until the apps
  are translated?
- iPad: phone only at launch for all three apps — confirm, especially for Pawly Vet on clinic iPads.
- Preview video sound: silent, music or voice-over?
- Store names (30 characters) and the Pawly Vet and Pawly Seller icons need product-owner sign-off.
- Placeholders in the screens: the ৳800 chat price, Pet Plus prices, commissions and payout days, as in the
  app designs.
