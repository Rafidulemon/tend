// KAN-207 · Default copy for every marketing template, in English and Bangla.
// Product facts come from the README and the specs (KAN-96 to KAN-100). The
// Bangla is a first draft for length checks; KAN-165 reviews it. Brand and
// product names stay Latin: Pawly, Pawly Vet, Pawly Seller, Pet Plus, Sense,
// bKash, Nagad, BVC, App Store, Google Play.
// Anything in [square brackets] or marked "placeholder" is not decided yet.

import type { Lang } from './brand';

export type Field = { key: string; label: string; long?: boolean };
export type Copy = Record<Lang, Record<string, string>>;

/* ---------- field sets ---------- */

const F = {
  eyebrow: { key: 'eyebrow', label: 'Eyebrow' },
  headline: { key: 'headline', label: 'Headline', long: true },
  body: { key: 'body', label: 'Body', long: true },
  cta: { key: 'cta', label: 'Button' },
  foot: { key: 'foot', label: 'Small print / link' },
} satisfies Record<string, Field>;

export const FIELDS_POST: Field[] = [F.eyebrow, F.headline, F.body, F.cta, F.foot];
export const FIELDS_COVER: Field[] = [F.headline, F.body, F.foot];
export const FIELDS_AD: Field[] = [F.headline, F.body, F.cta];
export const FIELDS_LAUNCH: Field[] = [F.eyebrow, F.headline, F.body, F.foot];

export const FIELDS_LEAFLET: Field[] = [
  F.eyebrow,
  F.headline,
  F.body,
  { key: 'b1', label: 'Point 1' },
  { key: 'b2', label: 'Point 2' },
  { key: 'b3', label: 'Point 3' },
  F.cta,
  { key: 'url', label: 'Web address' },
  { key: 'backTitle', label: 'Back: heading', long: true },
  { key: 's1t', label: 'Step 1 title' },
  { key: 's1b', label: 'Step 1 text', long: true },
  { key: 's2t', label: 'Step 2 title' },
  { key: 's2b', label: 'Step 2 text', long: true },
  { key: 's3t', label: 'Step 3 title' },
  { key: 's3b', label: 'Step 3 text', long: true },
  { key: 's4t', label: 'Step 4 title' },
  { key: 's4b', label: 'Step 4 text', long: true },
  { key: 'termsT', label: 'Back: terms heading' },
  { key: 'terms1', label: 'Term 1', long: true },
  { key: 'terms2', label: 'Term 2', long: true },
  { key: 'terms3', label: 'Term 3', long: true },
  { key: 'contactT', label: 'Back: contact heading' },
  { key: 'contact1', label: 'Contact line 1' },
  { key: 'contact2', label: 'Contact line 2' },
  { key: 'contact3', label: 'Contact line 3', long: true },
];

export const FIELDS_ONEPAGER: Field[] = [
  F.eyebrow,
  F.headline,
  F.body,
  { key: 'f1t', label: 'Feature 1 title' },
  { key: 'f1b', label: 'Feature 1 text', long: true },
  { key: 'f2t', label: 'Feature 2 title' },
  { key: 'f2b', label: 'Feature 2 text', long: true },
  { key: 'f3t', label: 'Feature 3 title' },
  { key: 'f3b', label: 'Feature 3 text', long: true },
  { key: 'f4t', label: 'Feature 4 title' },
  { key: 'f4b', label: 'Feature 4 text', long: true },
  { key: 'f5t', label: 'Feature 5 title' },
  { key: 'f5b', label: 'Feature 5 text', long: true },
  { key: 'f6t', label: 'Feature 6 title' },
  { key: 'f6b', label: 'Feature 6 text', long: true },
  { key: 'stepsT', label: 'Steps heading' },
  { key: 's1t', label: 'Step 1' },
  { key: 's2t', label: 'Step 2' },
  { key: 's3t', label: 'Step 3' },
  { key: 's4t', label: 'Step 4' },
  { key: 'termsT', label: 'Terms heading' },
  { key: 'terms1', label: 'Term 1', long: true },
  { key: 'terms2', label: 'Term 2', long: true },
  { key: 'terms3', label: 'Term 3', long: true },
  F.cta,
  { key: 'url', label: 'Web address' },
  { key: 'contact1', label: 'Contact line 1' },
  { key: 'contact2', label: 'Contact line 2' },
  { key: 'contact3', label: 'Contact line 3', long: true },
];

export const FIELDS_CARD: Field[] = [
  { key: 'tagline', label: 'Front: tagline' },
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Job title' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'web', label: 'Website' },
  { key: 'address', label: 'Address', long: true },
];

/* ---------- copy ---------- */

export const COPY: Record<string, Copy> = {
  'post-square': {
    en: {
      eyebrow: 'Pet care for Bangladesh',
      headline: 'Every meal, walk and booster, on record.',
      body: 'Daily routines and record alerts for dogs, cats, birds, rabbits and fish.',
      cta: 'Try Pet Plus free for 15 days',
      foot: 'pawly.app',
    },
    bn: {
      eyebrow: 'বাংলাদেশের পোষা প্রাণীর যত্ন',
      headline: 'প্রতিটি খাবার, হাঁটা আর বুস্টার, রেকর্ডে।',
      body: 'কুকুর, বিড়াল, পাখি, খরগোশ আর মাছের জন্য প্রতিদিনের রুটিন আর রেকর্ড অ্যালার্ট।',
      cta: '১৫ দিন Pet Plus ফ্রি',
      foot: 'pawly.app',
    },
  },
  'post-portrait': {
    en: {
      eyebrow: 'Vet chat · ৳800',
      headline: 'A BVC-verified vet, the same evening.',
      body: 'The chat opens with your pet’s records, so the vet starts with the facts. Switch to video when they need a closer look.',
      cta: 'Book a chat in Pawly',
      foot: 'pawly.app/vets',
    },
    bn: {
      eyebrow: 'ভেট চ্যাট · ৳৮০০',
      headline: 'BVC-যাচাইকৃত ভেট, সেই সন্ধ্যাতেই।',
      body: 'চ্যাট খোলে আপনার পোষা প্রাণীর রেকর্ডসহ, তাই ভেট শুরু করেন সব তথ্য হাতে নিয়ে। দরকারে ভিডিওতে যান।',
      cta: 'Pawly-তে চ্যাট বুক করুন',
      foot: 'pawly.app/vets',
    },
  },
  story: {
    en: {
      eyebrow: 'Pet Plus',
      headline: '15 days free. Everything unlocked.',
      body: 'Then ৳499 a month or ৳4,990 a year. No payment method needed to start.',
      cta: 'Tap the link to start',
      foot: 'pawly.app',
    },
    bn: {
      eyebrow: 'Pet Plus',
      headline: '১৫ দিন ফ্রি। সব ফিচার খোলা।',
      body: 'তারপর মাসে ৳৪৯৯ বা বছরে ৳৪,৯৯০। শুরু করতে পেমেন্টের তথ্য লাগবে না।',
      cta: 'লিংকে ট্যাপ করে শুরু করুন',
      foot: 'pawly.app',
    },
  },
  'tiktok-cover': {
    en: {
      eyebrow: 'Pawly tips',
      headline: 'Winter care for cats: 5 small habits',
      body: 'Part 1 · A warm bed off the floor',
      cta: 'Follow @pawly.app',
      foot: '',
    },
    bn: {
      eyebrow: 'Pawly টিপস',
      headline: 'শীতে বিড়ালের যত্ন: ৫টি ছোট অভ্যাস',
      body: 'পর্ব ১ · মেঝে থেকে উঁচু উষ্ণ বিছানা',
      cta: 'ফলো করুন @pawly.app',
      foot: '',
    },
  },
  'fb-cover': {
    en: {
      headline: 'Gentle care for every pet.',
      body: 'Routines, health records, verified vets and a pet shop. Made in Dhaka.',
      foot: 'pawly.app',
    },
    bn: {
      headline: 'প্রতিটি পোষা প্রাণীর জন্য কোমল যত্ন।',
      body: 'রুটিন, স্বাস্থ্য রেকর্ড, যাচাইকৃত ভেট আর পেট শপ। ঢাকায় তৈরি।',
      foot: 'pawly.app',
    },
  },
  'link-ad': {
    en: {
      eyebrow: 'Pet shop · Pawly Express',
      headline: 'Food that fits her allergies, at your door.',
      body: 'Verified pet shops and pharmacies. Pay with bKash, Nagad, card or cash on delivery.',
      cta: 'Shop in Pawly',
      foot: 'pawly.app/shop',
    },
    bn: {
      eyebrow: 'পেট শপ · Pawly Express',
      headline: 'ওর অ্যালার্জি মিলিয়ে খাবার, আপনার দরজায়।',
      body: 'যাচাইকৃত পেট শপ আর ফার্মেসি। bKash, Nagad, কার্ড বা ক্যাশ অন ডেলিভারি।',
      cta: 'Pawly-তে কিনুন',
      foot: 'pawly.app/shop',
    },
  },
};

const AD: Copy = {
  en: {
    headline: 'Gentle care for every pet.',
    body: 'Routines, records and BVC-verified vets in one app.',
    cta: 'Try 15 days free',
  },
  bn: {
    headline: 'প্রতিটি পোষা প্রাণীর জন্য কোমল যত্ন।',
    body: 'রুটিন, রেকর্ড আর BVC-যাচাইকৃত ভেট, এক অ্যাপে।',
    cta: '১৫ দিন ফ্রি',
  },
};

for (const id of ['ad-300x250', 'ad-336x280', 'ad-728x90', 'ad-160x600', 'ad-300x600', 'ad-320x50', 'ad-320x100']) COPY[id] = AD;

const WAITLIST: Copy = {
  en: {
    eyebrow: 'Coming soon · Dhaka first',
    headline: 'Pawly is almost here.',
    body: 'Routines, health records, verified vets and a pet shop. Join the waitlist and we’ll tell you the day it’s live.',
    cta: 'Join the waitlist',
    foot: 'pawly.app/waitlist',
  },
  bn: {
    eyebrow: 'শিগগিরই আসছে · প্রথমে ঢাকায়',
    headline: 'Pawly প্রায় চলে এসেছে।',
    body: 'রুটিন, স্বাস্থ্য রেকর্ড, যাচাইকৃত ভেট আর পেট শপ। ওয়েটলিস্টে যোগ দিন, চালুর দিনই আমরা জানাব।',
    cta: 'ওয়েটলিস্টে যোগ দিন',
    foot: 'pawly.app/waitlist',
  },
};

const LAUNCH: Copy = {
  en: {
    eyebrow: 'Out now · Free on Android and iPhone',
    headline: 'Pawly is here.',
    body: 'Routines, records, BVC-verified vets and a pet shop. Every new account starts with 15 days of Pet Plus.',
    foot: 'Get it at pawly.app',
  },
  bn: {
    eyebrow: 'এখন পাওয়া যাচ্ছে · Android ও iPhone-এ ফ্রি',
    headline: 'Pawly চলে এসেছে।',
    body: 'রুটিন, রেকর্ড, BVC-যাচাইকৃত ভেট আর পেট শপ। প্রতিটি নতুন অ্যাকাউন্ট শুরু হয় ১৫ দিনের Pet Plus দিয়ে।',
    foot: 'pawly.app থেকে নিন',
  },
};

for (const id of ['waitlist-hero', 'waitlist-square', 'waitlist-story']) COPY[id] = WAITLIST;
for (const id of ['launch-hero', 'launch-square', 'launch-story']) COPY[id] = LAUNCH;

const CONTACT_EN = {
  contactT: 'Talk to us',
  contact1: 'partners@pawly.app',
  contact2: '+880 1XXX-XXXXXX [placeholder]',
  contact3: '[Office address, Dhaka — placeholder]',
};
const CONTACT_BN = {
  contactT: 'যোগাযোগ করুন',
  contact1: 'partners@pawly.app',
  contact2: '+৮৮০ ১XXX-XXXXXX [প্লেসহোল্ডার]',
  contact3: '[অফিসের ঠিকানা, ঢাকা — প্লেসহোল্ডার]',
};

COPY['vet-leaflet'] = {
  en: {
    eyebrow: 'For vets and clinics',
    headline: 'Bring your practice to Pawly.',
    body: 'Pet parents book inside the hours you open, and arrive with their pet’s records. Pawly Vet is a separate app for BVC-verified vets and clinic staff.',
    b1: 'Patients with full records, allergies pinned',
    b2: 'Chat consults, with video when you need it',
    b3: 'Digital prescriptions signed with your BVC number',
    cta: 'Apply to join',
    url: 'pawly.app/vets',
    backTitle: 'From the form to your first consult, in four steps.',
    s1t: 'Tell us about you',
    s1b: 'Download Pawly Vet and sign up with your phone number and a one-time code.',
    s2t: 'Add your BVC number',
    s2b: 'Enter your registration number, qualification and documents in the app.',
    s3t: 'We check the register',
    s3b: 'Our vet team checks your details against the BVC register, usually within 2 working days.',
    s4t: 'Set up and go live',
    s4b: 'Set your hours, fees and public profile. Pet parents can then find you and book.',
    termsT: 'Good to know',
    terms1: 'Pawly keeps 15% of each consult fee [placeholder].',
    terms2: 'Payouts every Sunday to bKash or your bank, ৳1,000 minimum [placeholder].',
    terms3: 'Vet web panel for the clinic desk at vet.pawly.app.',
    ...CONTACT_EN,
  },
  bn: {
    eyebrow: 'ভেট ও ক্লিনিকের জন্য',
    headline: 'আপনার প্র্যাকটিস নিয়ে আসুন Pawly-তে।',
    body: 'অভিভাবকেরা আপনার খোলা সময়েই বুক করেন, আর আসেন পোষা প্রাণীর রেকর্ড নিয়ে। Pawly Vet হলো BVC-যাচাইকৃত ভেট ও ক্লিনিক কর্মীদের জন্য আলাদা অ্যাপ।',
    b1: 'পুরো রেকর্ডসহ রোগী, অ্যালার্জি ওপরে পিন করা',
    b2: 'চ্যাট কনসাল্ট, দরকারে ভিডিও',
    b3: 'BVC নম্বর দিয়ে সই করা ডিজিটাল প্রেসক্রিপশন',
    cta: 'যোগ দিতে আবেদন করুন',
    url: 'pawly.app/vets',
    backTitle: 'ফর্ম থেকে প্রথম কনসাল্ট, চারটি ধাপে।',
    s1t: 'আপনার কথা জানান',
    s1b: 'Pawly Vet ডাউনলোড করে ফোন নম্বর আর ওয়ান-টাইম কোড দিয়ে সাইন আপ করুন।',
    s2t: 'BVC নম্বর দিন',
    s2b: 'অ্যাপে রেজিস্ট্রেশন নম্বর, যোগ্যতা আর কাগজপত্র দিন।',
    s3t: 'আমরা রেজিস্টার মিলিয়ে দেখি',
    s3b: 'আমাদের ভেট টিম BVC রেজিস্টারের সাথে আপনার তথ্য মেলায়, সাধারণত ২ কর্মদিবসে।',
    s4t: 'সেট আপ করে চালু করুন',
    s4b: 'সময়, ফি আর পাবলিক প্রোফাইল ঠিক করুন। তারপর অভিভাবকেরা আপনাকে খুঁজে বুক করতে পারবেন।',
    termsT: 'জেনে রাখুন',
    terms1: 'প্রতিটি কনসাল্ট ফি থেকে Pawly রাখে ১৫% [প্লেসহোল্ডার]।',
    terms2: 'প্রতি রবিবার bKash বা ব্যাংকে পেমেন্ট, কমপক্ষে ৳১,০০০ [প্লেসহোল্ডার]।',
    terms3: 'ক্লিনিকের ডেস্কের জন্য ভেট ওয়েব প্যানেল: vet.pawly.app',
    ...CONTACT_BN,
  },
};

COPY['seller-leaflet'] = {
  en: {
    eyebrow: 'For pet shops, pharmacies and brands',
    headline: 'Sell to pet parents on Pawly.',
    body: 'List your products in the Pawly shop, take orders on your phone, and ship with Pawly Express or your own courier.',
    b1: 'Shown to the pets they suit: species, age and allergies',
    b2: 'Add a product in under two minutes',
    b3: 'Paid every Tuesday to bKash, Nagad or your bank',
    cta: 'Apply to sell',
    url: 'pawly.app/sellers',
    backTitle: 'From application to your first order.',
    s1t: 'Apply in Pawly Seller',
    s1b: 'Download the app and sign up with your phone number.',
    s2t: 'Send your documents',
    s2b: 'Trade licence, NID and a payout account in your name. Pharmacies add a DGDA licence.',
    s3t: 'We review your shop',
    s3b: 'Usually within 3 working days [placeholder]. We tell you by SMS.',
    s4t: 'List and sell',
    s4b: 'Add products, set stock and start taking orders.',
    termsT: 'Good to know',
    terms1: 'Commission: 10% per order, 12% on toys and accessories [placeholder].',
    terms2: 'Payouts every Tuesday, ৳500 minimum [placeholder].',
    terms3: 'Pawly Express pickup in Dhaka, or your own courier with a printed A6 label.',
    ...CONTACT_EN,
    contact1: 'sellers@pawly.app',
  },
  bn: {
    eyebrow: 'পেট শপ, ফার্মেসি ও ব্র্যান্ডের জন্য',
    headline: 'Pawly-তে পোষা প্রাণীর অভিভাবকদের কাছে বিক্রি করুন।',
    body: 'Pawly শপে পণ্য তুলুন, ফোনেই অর্ডার নিন, আর পাঠান Pawly Express বা নিজের কুরিয়ারে।',
    b1: 'যে পোষা প্রাণীর জন্য মানানসই, তাকেই দেখানো হয়',
    b2: 'দুই মিনিটের কমে একটি পণ্য যোগ করুন',
    b3: 'প্রতি মঙ্গলবার bKash, Nagad বা ব্যাংকে পেমেন্ট',
    cta: 'বিক্রি করতে আবেদন করুন',
    url: 'pawly.app/sellers',
    backTitle: 'আবেদন থেকে প্রথম অর্ডার।',
    s1t: 'Pawly Seller-এ আবেদন',
    s1b: 'অ্যাপটি ডাউনলোড করে ফোন নম্বর দিয়ে সাইন আপ করুন।',
    s2t: 'কাগজপত্র পাঠান',
    s2b: 'ট্রেড লাইসেন্স, NID আর আপনার নামে পেমেন্ট অ্যাকাউন্ট। ফার্মেসির জন্য DGDA লাইসেন্স।',
    s3t: 'আমরা দোকান যাচাই করি',
    s3b: 'সাধারণত ৩ কর্মদিবসে [প্লেসহোল্ডার]। SMS-এ জানিয়ে দেব।',
    s4t: 'পণ্য তুলুন, বিক্রি শুরু',
    s4b: 'পণ্য যোগ করুন, স্টক ঠিক করুন আর অর্ডার নিতে শুরু করুন।',
    termsT: 'জেনে রাখুন',
    terms1: 'কমিশন: প্রতি অর্ডারে ১০%, খেলনা ও অ্যাক্সেসরিজে ১২% [প্লেসহোল্ডার]।',
    terms2: 'প্রতি মঙ্গলবার পেমেন্ট, কমপক্ষে ৳৫০০ [প্লেসহোল্ডার]।',
    terms3: 'ঢাকায় Pawly Express পিকআপ, অথবা প্রিন্ট করা A6 লেবেলে নিজের কুরিয়ার।',
    ...CONTACT_BN,
    contact1: 'sellers@pawly.app',
  },
};

COPY['vet-onepager'] = {
  en: {
    eyebrow: 'Pawly Vet · for vets and clinics',
    headline: 'Your whole practice, in one app and one panel.',
    body: 'Pawly Vet is a separate app for BVC-verified vets and clinic staff, with a web panel for the clinic desk. Pet parents book inside the hours you open and arrive with their pet’s records.',
    f1t: 'Patients with full records',
    f1b: 'Owner, vaccines, weight, allergies and the owner’s daily logs, before you say hello.',
    f2t: 'Your hours, your leave',
    f2b: 'Set your own chamber and chat hours. Parents can only book inside the times you open.',
    f3t: 'Live chat, video when needed',
    f3b: 'The chat opens at the booked time with the record and allergies pinned on top.',
    f4t: 'Prescriptions and follow-ups',
    f4b: 'Sign a digital prescription with your BVC number. It goes straight to the pet’s timeline.',
    f5t: 'Earnings, paid on Sundays',
    f5b: 'See every fee as it comes in. Payouts go to your bKash or bank account.',
    f6t: 'Clinic team and calendar',
    f6b: 'Add vets, front desk and technicians, and see the whole clinic’s day on one calendar.',
    stepsT: 'How joining works',
    s1t: 'Sign up in Pawly Vet',
    s2t: 'Add your BVC number',
    s3t: 'We check the register (about 2 working days)',
    s4t: 'Set your hours and go live',
    termsT: 'Terms',
    terms1: 'Commission: 15% of each consult fee [placeholder].',
    terms2: 'Payouts every Sunday, ৳1,000 minimum [placeholder].',
    terms3: 'Vet and clinic plans: prices to be confirmed.',
    cta: 'Apply at pawly.app/vets',
    url: 'pawly.app/vets',
    ...CONTACT_EN,
  },
  bn: {
    eyebrow: 'Pawly Vet · ভেট ও ক্লিনিকের জন্য',
    headline: 'পুরো প্র্যাকটিস, একটি অ্যাপ আর একটি প্যানেলে।',
    body: 'Pawly Vet হলো BVC-যাচাইকৃত ভেট ও ক্লিনিক কর্মীদের জন্য আলাদা অ্যাপ, সাথে ক্লিনিকের ডেস্কের জন্য ওয়েব প্যানেল। অভিভাবকেরা আপনার খোলা সময়েই বুক করেন, আর আসেন রেকর্ড নিয়ে।',
    f1t: 'পুরো রেকর্ডসহ রোগী',
    f1b: 'মালিক, টিকা, ওজন, অ্যালার্জি আর মালিকের প্রতিদিনের লগ, দেখা হওয়ার আগেই।',
    f2t: 'আপনার সময়, আপনার ছুটি',
    f2b: 'চেম্বার আর চ্যাটের সময় নিজেই ঠিক করুন। অভিভাবকেরা শুধু সেই সময়েই বুক করতে পারেন।',
    f3t: 'লাইভ চ্যাট, দরকারে ভিডিও',
    f3b: 'বুক করা সময়ে চ্যাট খোলে, ওপরে পিন করা থাকে রেকর্ড আর অ্যালার্জি।',
    f4t: 'প্রেসক্রিপশন ও ফলো-আপ',
    f4b: 'BVC নম্বর দিয়ে ডিজিটাল প্রেসক্রিপশনে সই করুন। সেটি সরাসরি যায় পোষা প্রাণীর টাইমলাইনে।',
    f5t: 'আয়, প্রতি রবিবার পেমেন্ট',
    f5b: 'প্রতিটি ফি আসার সাথে সাথেই দেখুন। টাকা যায় আপনার bKash বা ব্যাংকে।',
    f6t: 'ক্লিনিকের টিম ও ক্যালেন্ডার',
    f6b: 'ভেট, ফ্রন্ট ডেস্ক আর টেকনিশিয়ান যোগ করুন, পুরো ক্লিনিকের দিন দেখুন এক ক্যালেন্ডারে।',
    stepsT: 'যেভাবে যোগ দেবেন',
    s1t: 'Pawly Vet-এ সাইন আপ',
    s2t: 'BVC নম্বর দিন',
    s3t: 'আমরা রেজিস্টার মিলিয়ে দেখি (প্রায় ২ কর্মদিবস)',
    s4t: 'সময় ঠিক করে চালু করুন',
    termsT: 'শর্ত',
    terms1: 'কমিশন: প্রতিটি কনসাল্ট ফির ১৫% [প্লেসহোল্ডার]।',
    terms2: 'প্রতি রবিবার পেমেন্ট, কমপক্ষে ৳১,০০০ [প্লেসহোল্ডার]।',
    terms3: 'ভেট ও ক্লিনিক প্ল্যান: দাম এখনো ঠিক হয়নি।',
    cta: 'আবেদন করুন: pawly.app/vets',
    url: 'pawly.app/vets',
    ...CONTACT_BN,
  },
};

COPY['seller-onepager'] = {
  en: {
    eyebrow: 'Pawly Seller · for pet shops and brands',
    headline: 'Orders from people who know what their pet needs.',
    body: 'Pawly Seller is the app for pet shops, pharmacies and pet brands. Pawly already knows each pet’s species, age, diet and allergies, so the shop shows your products to the pets they suit.',
    f1t: 'Shown to the right pets',
    f1b: 'Products are matched to each pet’s species and age, and allergies are taken into account.',
    f2t: 'Repeat orders with Pet Plus',
    f2b: 'Members can turn on auto-replenish, so monthly food and medicine is reordered on time.',
    f3t: 'Delivery your way',
    f3b: 'Book a Pawly Express pickup in Dhaka, or ship with Pathao, Steadfast or RedX with a printed label.',
    f4t: 'Products in under two minutes',
    f4b: 'Photos first, barcode prefill, and sizes, prices and stock in one table.',
    f5t: 'Paid every Tuesday',
    f5b: 'Your balance goes to bKash, Nagad or your bank, after Pawly’s commission.',
    f6t: 'Your shop in your pocket',
    f6b: 'Orders, stock alerts, payouts, promotions and reviews, all in Pawly Seller.',
    stepsT: 'How selling starts',
    s1t: 'Apply in Pawly Seller',
    s2t: 'Send your trade licence and NID',
    s3t: 'We review your shop (about 3 working days)',
    s4t: 'List products and take orders',
    termsT: 'Terms',
    terms1: 'Commission: 10% per order, 12% on toys and accessories [placeholder].',
    terms2: 'Payouts every Tuesday, ৳500 minimum [placeholder].',
    terms3: 'Return pickup fee ৳60 [placeholder].',
    cta: 'Apply at pawly.app/sellers',
    url: 'pawly.app/sellers',
    ...CONTACT_EN,
    contact1: 'sellers@pawly.app',
  },
  bn: {
    eyebrow: 'Pawly Seller · পেট শপ ও ব্র্যান্ডের জন্য',
    headline: 'যাঁরা জানেন পোষা প্রাণীর কী দরকার, তাঁদের অর্ডার।',
    body: 'Pawly Seller হলো পেট শপ, ফার্মেসি আর পেট ব্র্যান্ডের অ্যাপ। Pawly আগে থেকেই জানে প্রতিটি পোষা প্রাণীর প্রজাতি, বয়স, খাবার আর অ্যালার্জি, তাই শপ আপনার পণ্য দেখায় মানানসই প্রাণীকে।',
    f1t: 'সঠিক প্রাণীর কাছে',
    f1b: 'পণ্য মেলানো হয় প্রজাতি আর বয়সের সাথে, অ্যালার্জিও হিসাবে ধরা হয়।',
    f2t: 'Pet Plus-এ বারবার অর্ডার',
    f2b: 'সদস্যরা অটো-রিপ্লেনিশ চালু করতে পারেন, তাই মাসের খাবার আর ওষুধ সময়মতো আবার অর্ডার হয়।',
    f3t: 'যেভাবে খুশি ডেলিভারি',
    f3b: 'ঢাকায় Pawly Express পিকআপ, অথবা প্রিন্ট করা লেবেলে Pathao, Steadfast বা RedX।',
    f4t: 'দুই মিনিটের কমে পণ্য',
    f4b: 'আগে ছবি, বারকোড থেকে তথ্য, আর সাইজ, দাম ও স্টক এক টেবিলে।',
    f5t: 'প্রতি মঙ্গলবার পেমেন্ট',
    f5b: 'Pawly-র কমিশন বাদে আপনার ব্যালান্স যায় bKash, Nagad বা ব্যাংকে।',
    f6t: 'পকেটে আপনার দোকান',
    f6b: 'অর্ডার, স্টক অ্যালার্ট, পেমেন্ট, প্রোমোশন আর রিভিউ, সব Pawly Seller-এ।',
    stepsT: 'যেভাবে বিক্রি শুরু',
    s1t: 'Pawly Seller-এ আবেদন',
    s2t: 'ট্রেড লাইসেন্স আর NID পাঠান',
    s3t: 'আমরা দোকান যাচাই করি (প্রায় ৩ কর্মদিবস)',
    s4t: 'পণ্য তুলুন, অর্ডার নিন',
    termsT: 'শর্ত',
    terms1: 'কমিশন: প্রতি অর্ডারে ১০%, খেলনা ও অ্যাক্সেসরিজে ১২% [প্লেসহোল্ডার]।',
    terms2: 'প্রতি মঙ্গলবার পেমেন্ট, কমপক্ষে ৳৫০০ [প্লেসহোল্ডার]।',
    terms3: 'রিটার্ন পিকআপ ফি ৳৬০ [প্লেসহোল্ডার]।',
    cta: 'আবেদন করুন: pawly.app/sellers',
    url: 'pawly.app/sellers',
    ...CONTACT_BN,
    contact1: 'sellers@pawly.app',
  },
};

COPY['business-card'] = {
  en: {
    tagline: 'Gentle care for every pet.',
    name: 'Full Name',
    role: 'Partnerships lead',
    phone: '+880 1XXX-XXXXXX',
    email: 'name@pawly.app',
    web: 'pawly.app',
    address: '[Office address], Dhaka, Bangladesh',
  },
  bn: {
    tagline: 'প্রতিটি পোষা প্রাণীর জন্য কোমল যত্ন।',
    name: 'পুরো নাম',
    role: 'পার্টনারশিপ লিড',
    phone: '+৮৮০ ১XXX-XXXXXX',
    email: 'name@pawly.app',
    web: 'pawly.app',
    address: '[অফিসের ঠিকানা], ঢাকা, বাংলাদেশ',
  },
};
