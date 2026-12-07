// KAN-207 · Brand constants for the marketing templates.
// Colours come from tokens/pawly.tokens.json (Moss & Marigold, KAN-94). Templates
// only use the theme pairs below, each checked for WCAG AA in `contrast()`.

export type Lang = 'en' | 'bn';

export const COLOURS = {
  pineInk: '#10261F',
  pine: '#1D3B30',
  moss: '#2F5A47',
  sage: '#E8ECE4',
  paper: '#FFFFFF',
  marigold: '#F3B33D',
  marigold20: '#FBE7BC',
  lichen: '#4F5E57',
  hairline: '#E3E8DF',
  frost: '#F1F4EE',
  mist: '#A9BDB3',
  cream: '#FBF3E2',
  coral: '#F26A44',
  sky: '#48BFE3',
  logoLilac: '#A897F7',
  night: '#0B1A15',
  persimmonDeep: '#B23D1B',
} as const;

/** The palette as shown in the brand kit (name, hex, use). */
export const PALETTE: { name: string; token: string; hex: string; use: string }[] = [
  { name: 'Pine Ink', token: 'brand.pine-ink', hex: '#10261F', use: 'Headlines, dark grounds, primary buttons' },
  { name: 'Pine', token: 'brand.pine', hex: '#1D3B30', use: 'Second dark ground, cards on Pine Ink' },
  { name: 'Moss', token: 'brand.moss', hex: '#2F5A47', use: 'Links and small accents on light grounds' },
  { name: 'Sage Mist', token: 'brand.sage', hex: '#E8ECE4', use: 'Calm light ground' },
  { name: 'Paper', token: 'brand.paper', hex: '#FFFFFF', use: 'Cards, print paper' },
  { name: 'Marigold', token: 'brand.marigold', hex: '#F3B33D', use: 'Calls to action and highlights (a fill, never text)' },
  { name: 'Marigold 20', token: 'brand.marigold-20', hex: '#FBE7BC', use: 'Soft highlight ground' },
  { name: 'Lichen', token: 'brand.lichen', hex: '#4F5E57', use: 'Secondary text on light grounds' },
  { name: 'Frost', token: 'brand.frost', hex: '#F1F4EE', use: 'Text on dark grounds' },
  { name: 'Mist', token: 'brand.mist', hex: '#A9BDB3', use: 'Secondary text on dark grounds' },
  { name: 'Cream', token: 'brand.cream', hex: '#FBF3E2', use: 'Logo wordmark on dark, illustration ground' },
  { name: 'Coral', token: 'brand.coral', hex: '#F26A44', use: 'Logo toe-bean, artwork only' },
  { name: 'Sky', token: 'brand.sky', hex: '#48BFE3', use: 'Logo toe-bean, artwork only' },
  { name: 'Lilac (logo)', token: 'brand.logo-lilac', hex: '#A897F7', use: 'Logo toe-bean, artwork only' },
];

export type ThemeId = 'pine' | 'sage' | 'marigold' | 'paper';

export type Theme = {
  id: ThemeId;
  name: string;
  bg: string;
  /** Raised panel on the ground (cards, bands). */
  panel: string;
  ink: string;
  muted: string;
  eyebrow: string;
  ctaBg: string;
  ctaInk: string;
  /** Decorative accent (shapes, rules). Never text. */
  accent: string;
  logo: 'light' | 'dark';
  dark: boolean;
};

export const THEMES: Record<ThemeId, Theme> = {
  pine: {
    id: 'pine',
    name: 'Pine',
    bg: COLOURS.pineInk,
    panel: COLOURS.pine,
    ink: COLOURS.frost,
    muted: COLOURS.mist,
    eyebrow: COLOURS.marigold,
    ctaBg: COLOURS.marigold,
    ctaInk: COLOURS.pineInk,
    accent: COLOURS.marigold,
    logo: 'dark',
    dark: true,
  },
  sage: {
    id: 'sage',
    name: 'Sage',
    bg: COLOURS.sage,
    panel: COLOURS.paper,
    ink: COLOURS.pineInk,
    muted: COLOURS.lichen,
    eyebrow: COLOURS.moss,
    ctaBg: COLOURS.pineInk,
    ctaInk: COLOURS.paper,
    accent: COLOURS.marigold,
    logo: 'light',
    dark: false,
  },
  marigold: {
    id: 'marigold',
    name: 'Marigold',
    bg: COLOURS.marigold,
    panel: COLOURS.marigold20,
    ink: COLOURS.pineInk,
    muted: COLOURS.pine,
    eyebrow: COLOURS.pineInk,
    ctaBg: COLOURS.pineInk,
    ctaInk: COLOURS.paper,
    accent: COLOURS.paper,
    logo: 'light',
    dark: false,
  },
  paper: {
    id: 'paper',
    name: 'Paper',
    bg: COLOURS.paper,
    panel: COLOURS.sage,
    ink: COLOURS.pineInk,
    muted: COLOURS.lichen,
    eyebrow: COLOURS.moss,
    ctaBg: COLOURS.marigold,
    ctaInk: COLOURS.pineInk,
    accent: COLOURS.marigold,
    logo: 'light',
    dark: false,
  },
};

export const THEME_ORDER: ThemeId[] = ['pine', 'sage', 'marigold', 'paper'];

/** WCAG 2.1 contrast ratio between two hex colours. */
export function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1, 7), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** The text pairs each theme uses, with their contrast (all must pass AA). */
export function themePairs(t: Theme) {
  return [
    { label: 'Headline', fg: t.ink, bg: t.bg },
    { label: 'Body', fg: t.muted, bg: t.bg },
    { label: 'Eyebrow', fg: t.eyebrow, bg: t.bg },
    { label: 'Button', fg: t.ctaInk, bg: t.ctaBg },
    { label: 'Panel text', fg: t.ink, bg: t.panel },
  ].map((p) => ({ ...p, ratio: contrast(p.fg, p.bg) }));
}

/* ---------- type ---------- */

// Google Fonts names, exactly: Figma and Canva match fonts by these names.
export const FONT = {
  display: 'Bricolage Grotesque',
  body: 'Instrument Sans',
  mono: 'DM Mono',
  bnDisplay: 'Anek Bangla',
  bnBody: 'Noto Sans Bengali',
} as const;

export type FontRole = 'display' | 'body' | 'mono';

/** The SVG font-family stack for a role and language. ৳ falls back to Noto Sans Bengali. */
export function family(role: FontRole, lang: Lang) {
  if (lang === 'bn') return role === 'display' ? `${FONT.bnDisplay}, ${FONT.bnBody}, sans-serif` : `${FONT.bnBody}, ${FONT.bnDisplay}, sans-serif`;
  if (role === 'display') return `${FONT.display}, ${FONT.bnBody}, sans-serif`;
  if (role === 'mono') return `${FONT.mono}, ${FONT.bnBody}, monospace`;
  return `${FONT.body}, ${FONT.bnBody}, sans-serif`;
}

/** First family of the stack, quoted, for canvas measuring. */
export function measureFamily(role: FontRole, lang: Lang) {
  return family(role, lang)
    .split(',')
    .map((f) => f.trim())
    .filter((f) => !/^(sans-serif|monospace|serif)$/.test(f))
    .map((f) => `"${f}"`)
    .join(', ');
}

/* ---------- photos and illustrations ---------- */

export type Photo = { file: string; label: string; w: number; h: number; alt: string; /** SVG preserveAspectRatio alignment that keeps the subject in frame. */ focus?: string };

/** Unsplash photos already in the prototype (design-assets/PHOTO-CREDITS.md). 1000 px wide. */
export const PHOTOS: Photo[] = [
  { file: 'pet-mishti.jpg', label: 'Mishti, cat', w: 1000, h: 1500, alt: 'A grey British Shorthair cat' },
  { file: 'pet-mishti-2.jpg', label: 'Mishti, close', w: 1000, h: 1777, alt: 'A grey cat looking up' },
  { file: 'pet-lalu.jpg', label: 'Lalu, beagle', w: 1000, h: 750, alt: 'A beagle sitting on grass' },
  { file: 'pet-lalu-2.jpg', label: 'Lalu, full body', w: 1000, h: 1500, alt: 'A beagle standing' },
  { file: 'pet-tia.jpg', label: 'Tia, budgie', w: 1000, h: 667, alt: 'A green budgie on a perch' },
  { file: 'species-rabbit.jpg', label: 'Rabbit', w: 1000, h: 1500, alt: 'A rabbit' },
  { file: 'species-fish.jpg', label: 'Fish', w: 1000, h: 1408, alt: 'A goldfish' },
  { file: 'hero-cat-woman.jpg', label: 'Owner and kitten', w: 1000, h: 667, alt: 'A woman holding her tabby kitten' },
  { file: 'hero-welcome.jpg', label: 'Hug', w: 1000, h: 1250, alt: 'A woman hugging a golden retriever' },
  { file: 'owner-nusrat.jpg', label: 'Pet parent', w: 1000, h: 750, alt: 'A smiling woman in a sari outdoors', focus: 'xMidYMin' },
  { file: 'vet-exam.jpg', label: 'Vet exam', w: 1000, h: 1500, alt: 'A vet holding a white cat on the exam table', focus: 'xMidYMax' },
  { file: 'vet-farhana.jpg', label: 'Vet portrait', w: 1000, h: 667, alt: 'A smiling vet in a white coat' },
  { file: 'vet-sadia.jpg', label: 'Vet, standing', w: 1000, h: 1500, alt: 'A vet in a white coat in a garden', focus: 'xMidYMin' },
  { file: 'clinic-stethoscope.jpg', label: 'Clinic kit', w: 1000, h: 1250, alt: 'A stethoscope on a clinic table' },
  { file: 'delivery-rider.jpg', label: 'Delivery rider', w: 1000, h: 712, alt: 'A delivery rider on a scooter at night' },
  { file: 'product-kibble.jpg', label: 'Dry food', w: 1000, h: 667, alt: 'A bowl of dry pet food' },
  { file: 'lifestyle-eating.jpg', label: 'Mealtime', w: 1000, h: 1500, alt: 'A pet eating from a bowl' },
  { file: 'membership-hero.jpg', label: 'Cat and dog', w: 1000, h: 667, alt: 'A cat and a dog lying on the grass' },
  { file: 'play-scratch.jpg', label: 'Play', w: 1000, h: 1687, alt: 'A cat on a scratching post' },
  { file: 'groom-brush.jpg', label: 'Grooming', w: 1000, h: 667, alt: 'A dog being brushed' },
];

export const photoUrl = (file: string) => `/photos/${file}`;
export const photoInfo = (file: string) => PHOTOS.find((p) => p.file === file);

export type SpeciesId = 'dog' | 'cat' | 'bird' | 'rabbit' | 'fish' | 'other';
export const SPECIES_IDS: SpeciesId[] = ['dog', 'cat', 'bird', 'rabbit', 'fish', 'other'];
export const SPECIES_LABEL: Record<SpeciesId, { en: string; bn: string }> = {
  dog: { en: 'Dog', bn: 'কুকুর' },
  cat: { en: 'Cat', bn: 'বিড়াল' },
  bird: { en: 'Bird', bn: 'পাখি' },
  rabbit: { en: 'Rabbit', bn: 'খরগোশ' },
  fish: { en: 'Fish', bn: 'মাছ' },
  other: { en: 'Other', bn: 'অন্যান্য' },
};

/* ---------- print ---------- */

export const DPI = 300;
export const MM = DPI / 25.4; // px per mm at 300 dpi
export const mm = (v: number) => Math.round(v * MM);
