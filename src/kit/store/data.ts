// KAN-206: what goes on the App Store and Google Play for the three phone apps.
// Captions are bilingual for the store listings (en-US and bn-BD). The app UI in
// every screenshot stays English: the apps are English only (decided for KAN-96).

export type StoreApp = 'parent' | 'vet' | 'seller';
export type Lang = 'en' | 'bn';
export type Store = 'appstore' | 'play';

export type Bilingual = { en: string; bn: string };

export type Shot = {
  /** Screen name in src/screens (rendered with ScreenView). */
  screen: string;
  /** Short file name, e.g. "today" → 01-today.png. */
  file: string;
  title: Bilingual;
  sub: Bilingual;
  /** Artboard ground and whether the caption sits on a dark ground. */
  bg: string;
  dark?: boolean;
};

export type Scene = {
  screen: string;
  caption: Bilingual;
  /** Seconds on screen, before the crossfade into the next scene. */
  dur: number;
  /** Gentle camera move on the screen. */
  motion: 'push' | 'pull' | 'drift-up' | 'drift-down';
  /** A tap ripple: point on the 390 × 844 screen and the time (s) into the scene. */
  tap?: { x: number; y: number; at: number };
};

export type AppSpec = {
  id: StoreApp;
  name: string;
  /** Store listing name (30 characters max on both stores). */
  listing: Bilingual;
  tagline: Bilingual;
  blurb: Bilingual;
  /** Ground for the feature graphic, intro and outro cards. */
  ground: string;
  groundDark: boolean;
  accent: string;
  shots: Shot[];
  scenes: Scene[];
  release: string;
};

/** Brand colours used on the artboards (names as in tokens/pawly.tokens.json). */
export const C = {
  pineInk: '#10261F',
  pine: '#1D3B30',
  moss: '#2F5A47',
  sage: '#E8ECE4',
  paper: '#FFFFFF',
  marigold: '#F3B33D',
  marigold20: '#FBE7BC',
  lilac20: '#ECE7FC',
  moss20: '#DBE8DF',
  cream: '#FBF3E2',
  frost: '#F1F4EE',
  mist: '#A9BDB3',
  lichen: '#4F5E57',
  coral: '#F26A44',
  sky: '#48BFE3',
  logoMarigold: '#F5B53F',
  logoLilac: '#A897F7',
} as const;

export const APPS_STORE: AppSpec[] = [
  {
    id: 'parent',
    name: 'Pawly',
    listing: { en: 'Pawly: Pet Care & Vets', bn: 'Pawly: পোষ্যের যত্ন ও ভেট' },
    tagline: { en: 'Gentle care for every pet', bn: 'প্রতিটি পোষা প্রাণীর আদরের যত্ন' },
    blurb: {
      en: 'Routines, health records, AI guidance and verified vets, made for Bangladesh.',
      bn: 'রুটিন, হেলথ রেকর্ড, এআই পরামর্শ আর যাচাই করা ভেট — বাংলাদেশের জন্য তৈরি।',
    },
    ground: C.pineInk,
    groundDark: true,
    accent: C.marigold,
    release: 'KAN-156',
    shots: [
      {
        screen: 'Today',
        file: 'today',
        title: { en: 'Every day of care, on record', bn: 'প্রতিদিনের যত্ন, সব লেখা থাকে' },
        sub: {
          en: 'Meals, water, litter and walks in one daily ring, with alerts for anything missed.',
          bn: 'খাবার, পানি, লিটার আর হাঁটা এক জায়গায় — কিছু বাদ গেলে সাথে সাথে জানাবে।',
        },
        bg: C.pineInk,
        dark: true,
      },
      {
        screen: 'Passport',
        file: 'passport',
        title: { en: 'A health passport any vet can trust', bn: 'যেকোনো ভেটের ভরসার হেলথ পাসপোর্ট' },
        sub: {
          en: 'Vaccines, microchip and weight in one place. Share it in one tap.',
          bn: 'টিকা, মাইক্রোচিপ আর ওজন এক জায়গায়। এক ট্যাপে শেয়ার করুন।',
        },
        bg: C.cream,
      },
      {
        screen: 'Sense',
        file: 'sense',
        title: { en: 'Sense spots what’s due, and says why', bn: 'কী বাকি আর কেন — জানিয়ে দেয় Sense' },
        sub: {
          en: 'AI care tips grounded in her records, with one clear next step.',
          bn: 'ওর রেকর্ড দেখে এআই পরামর্শ, সাথে পরের করণীয় একটাই ধাপে।',
        },
        bg: C.lilac20,
      },
      {
        screen: 'Live',
        file: 'vet-chat',
        title: { en: 'Chat with a verified vet in minutes', bn: 'কয়েক মিনিটে যাচাই করা ভেটের সাথে চ্যাট' },
        sub: {
          en: 'BVC-verified vets. A chat is ৳800, and Pet Plus includes two a month.',
          bn: 'BVC-যাচাই করা ভেট। চ্যাট ৳৮০০, Pet Plus-এ মাসে দুটি চ্যাট থাকে।',
        },
        bg: C.moss,
        dark: true,
      },
      {
        screen: 'Product',
        file: 'shop',
        title: { en: 'A shop that knows your pet', bn: 'আপনার পোষা প্রাণীকে চেনে এমন শপ' },
        sub: {
          en: 'Food that fits her allergies, reordered before it runs out.',
          bn: 'ওর অ্যালার্জি মেনে খাবার, ফুরানোর আগেই আবার অর্ডার।',
        },
        bg: C.marigold20,
      },
      {
        screen: 'Onboarding',
        file: 'every-pet',
        title: { en: 'Made for every kind of pet', bn: 'সব ধরনের পোষা প্রাণীর জন্য' },
        sub: {
          en: 'Cats, dogs, birds, rabbits, fish and more. Try everything free for 15 days.',
          bn: 'বিড়াল, কুকুর, পাখি, খরগোশ, মাছ আর আরও অনেক। ১৫ দিন সব ফিচার ফ্রি।',
        },
        bg: C.sage,
      },
    ],
    scenes: [
      { screen: 'Today', caption: { en: 'Every day of care, on record', bn: 'প্রতিদিনের যত্ন, সব লেখা থাকে' }, dur: 3.4, motion: 'push', tap: { x: 300, y: 610, at: 2.2 } },
      { screen: 'QuickLog', caption: { en: 'Log anything in two taps', bn: 'দুই ট্যাপেই যেকোনো লগ' }, dur: 3.0, motion: 'drift-up', tap: { x: 120, y: 300, at: 1.3 } },
      { screen: 'Sense', caption: { en: 'Sense spots what’s due', bn: 'কী বাকি, জানিয়ে দেয় Sense' }, dur: 3.2, motion: 'pull', tap: { x: 195, y: 520, at: 2.1 } },
      { screen: 'Vets', caption: { en: 'Verified vets, ready to chat', bn: 'যাচাই করা ভেট, চ্যাটের জন্য প্রস্তুত' }, dur: 3.0, motion: 'drift-down', tap: { x: 195, y: 420, at: 1.6 } },
      { screen: 'Live', caption: { en: 'A real vet in minutes', bn: 'কয়েক মিনিটে আসল ভেট' }, dur: 3.2, motion: 'push' },
      { screen: 'Product', caption: { en: 'Food that fits her', bn: 'ওর জন্য মানানসই খাবার' }, dur: 3.0, motion: 'drift-up', tap: { x: 290, y: 770, at: 1.9 } },
    ],
  },
  {
    id: 'vet',
    name: 'Pawly Vet',
    listing: { en: 'Pawly Vet: for Vets & Clinics', bn: 'Pawly Vet: ভেট ও ক্লিনিক' },
    tagline: { en: 'Consult, prescribe and get paid', bn: 'কনসাল্ট করুন, প্রেসক্রাইব করুন, পেমেন্ট পান' },
    blurb: {
      en: 'For BVC-registered vets and clinics in Bangladesh.',
      bn: 'বাংলাদেশের BVC-নিবন্ধিত ভেট ও ক্লিনিকের জন্য।',
    },
    ground: C.cream,
    groundDark: false,
    accent: C.moss,
    release: 'KAN-198',
    shots: [
      {
        screen: 'VetHome',
        file: 'today',
        title: { en: 'Your practice at a glance', bn: 'আপনার প্র্যাকটিস, এক নজরে' },
        sub: {
          en: 'Today’s consults, new requests with a reply timer, and what you’ve earned.',
          bn: 'আজকের কনসাল্ট, নতুন অনুরোধ আর আপনার আয় — সব এক স্ক্রিনে।',
        },
        bg: C.moss,
        dark: true,
      },
      {
        screen: 'VetConsult',
        file: 'consult',
        title: { en: 'Consult with the record pinned', bn: 'রেকর্ড সামনে রেখেই কনসাল্ট' },
        sub: {
          en: 'Allergy, weight and vaccines stay on screen while you chat.',
          bn: 'চ্যাটের সময় অ্যালার্জি, ওজন আর টিকার তথ্য স্ক্রিনেই থাকে।',
        },
        bg: C.moss20,
      },
      {
        screen: 'VetPrescription',
        file: 'prescription',
        title: { en: 'Prescribe safely in seconds', bn: 'নিরাপদে প্রেসক্রিপশন, কয়েক সেকেন্ডে' },
        sub: {
          en: 'A digital prescription with an allergy check, signed with your BVC number.',
          bn: 'অ্যালার্জি চেকসহ ডিজিটাল প্রেসক্রিপশন, আপনার BVC নম্বরে সই করা।',
        },
        bg: C.cream,
      },
      {
        screen: 'VetSchedule',
        file: 'schedule',
        title: { en: 'Your chamber and chat hours', bn: 'চেম্বার আর চ্যাটের সময় আপনার হাতে' },
        sub: {
          en: 'Set weekly hours and leave days. Slots never overlap.',
          bn: 'সাপ্তাহিক সময় আর ছুটি ঠিক করুন। স্লট কখনো একটার ওপর আরেকটা পড়বে না।',
        },
        bg: C.pineInk,
        dark: true,
      },
      {
        screen: 'VetEarnings',
        file: 'earnings',
        title: { en: 'Every taka, accounted for', bn: 'প্রতিটি টাকার হিসাব' },
        sub: {
          en: 'Weekly payouts to bKash, Nagad or bank, with monthly statements.',
          bn: 'bKash, Nagad বা ব্যাংকে সাপ্তাহিক পেআউট, সাথে মাসিক স্টেটমেন্ট।',
        },
        bg: C.marigold20,
      },
      {
        screen: 'VetCredentials',
        file: 'verified',
        title: { en: 'Verified once, trusted by pet parents', bn: 'একবার যাচাই, পোষ্যের অভিভাবকদের ভরসা' },
        sub: {
          en: 'Add your BVC registration once. Pet parents only see verified vets.',
          bn: 'একবার BVC রেজিস্ট্রেশন দিন। অভিভাবকরা শুধু যাচাই করা ভেটদেরই দেখেন।',
        },
        bg: C.sage,
      },
    ],
    scenes: [
      { screen: 'VetHome', caption: { en: 'Your day at a glance', bn: 'আপনার দিন, এক নজরে' }, dur: 3.4, motion: 'push', tap: { x: 300, y: 330, at: 2.2 } },
      { screen: 'VetRequest', caption: { en: 'Accept requests in a tap', bn: 'এক ট্যাপে অনুরোধ গ্রহণ' }, dur: 3.0, motion: 'drift-up', tap: { x: 290, y: 790, at: 1.8 } },
      { screen: 'VetConsult', caption: { en: 'The record stays pinned', bn: 'রেকর্ড সবসময় সামনে' }, dur: 3.2, motion: 'pull' },
      { screen: 'VetPrescription', caption: { en: 'Prescribe with an allergy check', bn: 'অ্যালার্জি চেকসহ প্রেসক্রিপশন' }, dur: 3.2, motion: 'drift-down', tap: { x: 195, y: 790, at: 2.0 } },
      { screen: 'VetSchedule', caption: { en: 'Hours that never overlap', bn: 'সময়সূচি, কোনো জট ছাড়া' }, dur: 3.0, motion: 'push' },
      { screen: 'VetEarnings', caption: { en: 'Weekly payouts', bn: 'সাপ্তাহিক পেআউট' }, dur: 3.0, motion: 'drift-up', tap: { x: 195, y: 360, at: 1.7 } },
    ],
  },
  {
    id: 'seller',
    name: 'Pawly Seller',
    listing: { en: 'Pawly Seller: Pet Shops', bn: 'Pawly Seller: পেট শপের জন্য' },
    tagline: { en: 'Sell to pet parents across Bangladesh', bn: 'সারা দেশের পোষ্যপ্রেমীদের কাছে বিক্রি করুন' },
    blurb: {
      en: 'Products, orders, delivery and payouts for pet shops and brands.',
      bn: 'পেট শপ ও ব্র্যান্ডের জন্য পণ্য, অর্ডার, ডেলিভারি আর পেআউট।',
    },
    ground: C.marigold,
    groundDark: false,
    accent: C.pineInk,
    release: 'KAN-204',
    shots: [
      {
        screen: 'SellerHome',
        file: 'today',
        title: { en: 'Your shop’s day in one view', bn: 'আপনার দোকানের সারাদিন, এক নজরে' },
        sub: {
          en: 'New orders with an accept timer, today’s sales, stock alerts and your next payout.',
          bn: 'নতুন অর্ডার, আজকের বিক্রি, স্টক সতর্কতা আর পরের পেআউট — এক স্ক্রিনে।',
        },
        bg: C.marigold,
      },
      {
        screen: 'SellerAddProduct',
        file: 'add-product',
        title: { en: 'Add a product in under two minutes', bn: 'দুই মিনিটেই নতুন পণ্য' },
        sub: {
          en: 'Photos first, barcode prefill, and sizes, price and stock in one table.',
          bn: 'আগে ছবি, বারকোডে তথ্য পূরণ, আর সাইজ, দাম ও স্টক এক টেবিলে।',
        },
        bg: C.pineInk,
        dark: true,
      },
      {
        screen: 'SellerOrders',
        file: 'orders',
        title: { en: 'Every order, every step', bn: 'প্রতিটি অর্ডার, প্রতিটি ধাপ' },
        sub: {
          en: 'From new to delivered, with returns in the same place.',
          bn: 'নতুন থেকে ডেলিভারি পর্যন্ত, রিটার্নও একই জায়গায়।',
        },
        bg: C.cream,
      },
      {
        screen: 'SellerShip',
        file: 'pickup',
        title: { en: 'Book a pickup in a tap', bn: 'এক ট্যাপে পিকআপ বুক করুন' },
        sub: {
          en: 'Pawly Express collects from your shop, or print a label for your courier.',
          bn: 'Pawly Express দোকান থেকে নিয়ে যাবে, অথবা নিজের কুরিয়ারের লেবেল প্রিন্ট করুন।',
        },
        bg: C.moss20,
      },
      {
        screen: 'SellerInventory',
        file: 'inventory',
        title: { en: 'Never run out of best-sellers', bn: 'বেস্ট-সেলার কখনো ফুরাবে না' },
        sub: {
          en: 'Low-stock alerts and a quick restock for every size.',
          bn: 'স্টক কমলেই সতর্কতা, প্রতিটি সাইজ দ্রুত রিস্টক।',
        },
        bg: C.marigold20,
      },
      {
        screen: 'SellerPayouts',
        file: 'payouts',
        title: { en: 'Payouts you can follow', bn: 'পেআউটের পুরো হিসাব' },
        sub: {
          en: 'Your balance, statements and reports always add up.',
          bn: 'ব্যালেন্স, স্টেটমেন্ট আর রিপোর্ট — সব হিসাব মিলে যায়।',
        },
        bg: C.moss,
        dark: true,
      },
    ],
    scenes: [
      { screen: 'SellerHome', caption: { en: 'Your shop’s day in one view', bn: 'দোকানের সারাদিন, এক নজরে' }, dur: 3.4, motion: 'push', tap: { x: 290, y: 300, at: 2.2 } },
      { screen: 'SellerOrder', caption: { en: 'Accept and pack', bn: 'গ্রহণ করুন, প্যাক করুন' }, dur: 3.0, motion: 'drift-up', tap: { x: 195, y: 790, at: 1.8 } },
      { screen: 'SellerShip', caption: { en: 'Pickup booked in a tap', bn: 'এক ট্যাপে পিকআপ' }, dur: 3.2, motion: 'pull', tap: { x: 195, y: 790, at: 2.0 } },
      { screen: 'SellerAddProduct', caption: { en: 'A product in two minutes', bn: 'দুই মিনিটে নতুন পণ্য' }, dur: 3.2, motion: 'drift-down' },
      { screen: 'SellerInventory', caption: { en: 'Restock before you run out', bn: 'ফুরানোর আগেই রিস্টক' }, dur: 3.0, motion: 'push', tap: { x: 320, y: 330, at: 1.7 } },
      { screen: 'SellerPayouts', caption: { en: 'Payouts that add up', bn: 'হিসাব মেলানো পেআউট' }, dur: 3.0, motion: 'drift-up' },
    ],
  },
];

export const appSpec = (id: StoreApp) => APPS_STORE.find((a) => a.id === id)!;

/** Artboard sizes. Every exported file is exactly this size. */
export const SIZES = {
  appstore: { w: 1320, h: 2868, label: 'App Store · iPhone 6.9"', folder: 'app-store-6.9in', device: 'iphone-15' as const },
  play: { w: 1080, h: 1920, label: 'Google Play · phone', folder: 'google-play-phone', device: 'android-large' as const },
  feature: { w: 1024, h: 500, label: 'Google Play feature graphic' },
  previewPortrait: { w: 886, h: 1920, label: 'App Store app preview (6.9" and 6.5")' },
  previewLandscape: { w: 1920, h: 1080, label: 'Google Play promo video (YouTube)' },
} as const;

export const LANG_LABEL: Record<Lang, string> = { en: 'English', bn: 'বাংলা' };

/** Intro and outro card lengths in the preview video (seconds), and the crossfade. */
export const VIDEO = { intro: 2.0, outro: 2.4, fade: 0.45, fps: 30 } as const;

export const videoLength = (app: AppSpec) => VIDEO.intro + app.scenes.reduce((n, s) => n + s.dur, 0) + VIDEO.outro;

/** Store rules (checked against Apple's and Google's help pages from memory: re-check before submission). */
export const RULES: { store: string; asset: string; rule: string; ours: string; check?: boolean }[] = [
  { store: 'App Store', asset: 'iPhone screenshots', rule: '6.9" display: 1320 × 2868 portrait (1290 × 2796 also accepted). 1–10 per localisation. PNG or JPEG, no transparency. Smaller iPhones reuse the 6.9" set.', ours: '6 per app per language, 1320 × 2868, 24-bit PNG (no alpha).' },
  { store: 'App Store', asset: 'iPad screenshots', rule: 'Only if the app runs natively on iPad: 13" 2064 × 2752 (or 2048 × 2732).', ours: 'None. Phone-only at launch (supportsTablet: false). Open question.' },
  { store: 'App Store', asset: 'App preview video', rule: '15–30 s, up to 3 per localisation. 886 × 1920 portrait (6.9" and 6.5"). H.264 or ProRes, .mov / .m4v / .mp4, up to 30 fps, max 500 MB. Stereo AAC audio track. Footage must be captured from the app itself.', ours: '886 × 1920, 30 fps constant, H.264 High, silent stereo AAC 48 kHz, ~24 s. A design animatic: the final cut is captured from the release build.', check: true },
  { store: 'App Store', asset: 'App icon', rule: '1024 × 1024 PNG, square, no transparency, no rounded corners (the system masks it). iOS 18+ adds dark and tinted appearances; Xcode 26 Icon Composer builds the iOS 26 icon from layers.', ours: 'Light 1024 (no alpha), dark and tinted 1024 (transparent ground), plus background and mark layers as SVG.', check: true },
  { store: 'Google Play', asset: 'Phone screenshots', rule: '2–8 per device type. JPEG or 24-bit PNG (no alpha). Each side 320–3840 px, long side at most 2× the short side. At least 1080 px (portrait 1080 × 1920) to be eligible for promotion.', ours: '6 per app per language, 1080 × 1920, 24-bit PNG.' },
  { store: 'Google Play', asset: 'Feature graphic', rule: '1024 × 500, JPEG or 24-bit PNG (no alpha). Required. The play button sits in the middle when a promo video is set, and text may be cropped on some surfaces.', ours: 'One per app per language, key text in the left 45%, centre kept quiet.' },
  { store: 'Google Play', asset: 'App icon', rule: '512 × 512, 32-bit PNG, max 1 MB. Full square: Google Play applies the rounded mask and shadow.', ours: '512 × 512 PNG, opaque full square.' },
  { store: 'Google Play', asset: 'Promo video', rule: 'A public or unlisted YouTube URL, no ads, not age-restricted. Landscape is shown best.', ours: '1920 × 1080 H.264 cut to upload to YouTube.' },
  { store: 'Android', asset: 'Adaptive icon', rule: '108 × 108 dp layers (432 × 432 px at xxxhdpi): background, foreground and monochrome (Android 13 themed icons). Keep the mark inside the 66 dp safe circle.', ours: 'Background, foreground and monochrome at 432 × 432 (and SVG).' },
];
