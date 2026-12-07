// Character counting for SMS and push (KAN-208).
// SMS: GSM 03.38 7-bit (160 / 153 per part) unless any character is outside
// it, then UCS-2 (70 / 67 per part). Any Bangla letter, ৳, curly quotes, en and
// em dashes and emoji force UCS-2. Push: visible length varies by device, so we
// keep conservative budgets per language.

const GSM_BASIC =
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
const GSM_EXT = '^{}\\[~]|€\f';

const BASIC = new Set(Array.from(GSM_BASIC));
const EXT = new Set(Array.from(GSM_EXT));

export type Encoding = 'GSM-7' | 'UCS-2';

export type SmsInfo = {
  encoding: Encoding;
  /** Septets (GSM-7, extension characters count 2) or UTF-16 code units (UCS-2). */
  units: number;
  segments: number;
  /** Characters a single part holds, then each part of a long message. */
  single: number;
  multi: number;
  /** Units left before the next part starts. */
  remaining: number;
  /** Distinct characters that forced UCS-2. */
  offenders: string[];
  /** Characters as a reader counts them (grapheme clusters). */
  chars: number;
};

export const graphemes = (s: string) => {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    let n = 0;
    for (const seg of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)) if (seg) n++;
    return n;
  }
  return Array.from(s).length;
};

/** Bangla letters, signs and the danda (।), which sits in the Devanagari block. */
export const BANGLA = /[\u0980-\u09FF\u0964\u0965]/;

export const isGsmChar = (ch: string) => BASIC.has(ch) || EXT.has(ch);

export function smsInfo(text: string): SmsInfo {
  const offenders = new Set<string>();
  let septets = 0;
  for (const ch of Array.from(text)) {
    if (BASIC.has(ch)) septets += 1;
    else if (EXT.has(ch)) septets += 2;
    else offenders.add(ch);
  }
  const chars = graphemes(text);
  if (offenders.size === 0) {
    const segments = septets === 0 ? 0 : septets <= 160 ? 1 : Math.ceil(septets / 153);
    const cap = segments <= 1 ? 160 : segments * 153;
    return { encoding: 'GSM-7', units: septets, segments, single: 160, multi: 153, remaining: cap - septets, offenders: [], chars };
  }
  const units = text.length; // UTF-16 code units: emoji count 2
  const segments = units === 0 ? 0 : units <= 70 ? 1 : Math.ceil(units / 67);
  const cap = segments <= 1 ? 70 : segments * 67;
  return { encoding: 'UCS-2', units, segments, single: 70, multi: 67, remaining: cap - units, offenders: Array.from(offenders), chars };
}

/** Swap the usual smart punctuation (and ৳) for GSM-7 safe characters. Bangla stays UCS-2. */
export function gsmSafe(text: string) {
  return text
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—−]/g, '-')
    .replace(/…/g, '...')
    .replace(/ | | /g, ' ')
    .replace(/৳\s?/g, 'Tk ')
    .replace(/•/g, '*')
    .replace(/×/g, 'x');
}

export const describeChar = (ch: string) => {
  const names: Record<string, string> = {
    '’': 'curly apostrophe ’',
    '‘': 'curly quote ‘',
    '“': 'curly quote “',
    '”': 'curly quote ”',
    '–': 'en dash –',
    '—': 'em dash —',
    '…': 'ellipsis …',
    '৳': 'taka sign ৳',
    ' ': 'non-breaking space',
    '•': 'bullet •',
    '×': 'times sign ×',
  };
  if (names[ch]) return names[ch];
  if (BANGLA.test(ch)) return `Bangla “${ch}”`;
  if (ch.length > 1) return `emoji ${ch}`;
  return `“${ch}” U+${ch.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}`;
};

/** Budgets we design to. Visible length varies by device, font size and OS version. */
export const PUSH_BUDGET = {
  en: { title: 40, body: 100, glance: 50 },
  bn: { title: 32, body: 85, glance: 42 },
} as const;

export const SMS_BUDGET = {
  en: { segments: 1 },
  bn: { segments: 2 },
} as const;

export type Lang = 'en' | 'bn';
export type Verdict = 'pass' | 'tight' | 'fail';

/** pass: fits with the longest values; tight: the sample fits but long values won't; fail: the sample doesn't fit. */
export function verdict(sampleOk: boolean, worstOk: boolean): Verdict {
  if (!sampleOk) return 'fail';
  return worstOk ? 'pass' : 'tight';
}
