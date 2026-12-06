'use client';

import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  BottomNav,
  Button,
  Card,
  Chip,
  ChipGroup,
  Dialog,
  EmptyState,
  InputChip,
  ListGroup,
  ListRow,
  SegmentedControl,
  Select,
  Sheet,
  Skeleton,
  Switch,
  Tabs,
  TextField,
  Toast,
  ToastRegion,
  type BottomNavItem,
  type ButtonVariant,
  type IconName,
  type ToastTone,
} from './components';
import s from './ComponentGallery.module.css';

type Lang = 'en' | 'bn';
type Theme = 'light' | 'dark';

/* ------------------------------------------------------------ sample copy */

const EN = {
  addCare: 'Add care',
  continue: 'Continue',
  remindMe: 'Remind me',
  skip: 'Skip for now',
  deleteRecord: 'Delete record',
  bookVet: 'Book a vet',
  saving: 'Saving…',
  longLabel: 'Book a home visit with Dr. Farhana this Saturday',
  petName: "Pet's name",
  petNamePh: 'e.g. Mishti',
  petNameVal: 'Mishti',
  email: 'Email',
  emailVal: 'nusrat.jahan@example.com',
  phone: 'Phone number',
  phoneHelp: "We'll text a 6-digit code to this number.",
  phoneErr: 'Enter the 10 digits after +880.',
  username: 'Username',
  usernameVal: 'nusrat.j',
  checking: 'Checking if this name is free',
  search: 'Search the shop',
  searchPh: 'Food, toys, medicine',
  clinicId: 'Clinic ID',
  clinicIdVal: 'DHK-0457',
  clinicHelp: 'Set by your clinic',
  breed: 'Breed',
  breedPh: 'Choose a breed',
  breedHelp: 'Not sure? Choose Mixed / Deshi.',
  breedErr: 'Pick a breed to continue.',
  breedHint: 'Detected from photo',
  breeds: ['British Shorthair', 'Persian', 'Bengal', 'Siamese', 'Mixed / Deshi'],
  all: 'All',
  done: 'Done',
  missed: 'Missed',
  later: 'Later',
  filterLog: 'Filter the log',
  taskType: 'Task type',
  meal: 'Meal',
  water: 'Water',
  medicine: 'Medicine',
  walk: 'Walk',
  litter: 'Litter',
  play: 'Play',
  allergy: 'Chicken allergy',
  grainFree: 'Grain-free diet',
  remove: 'Remove',
  reset: 'Reset',
  surfaceKicker: 'Next · 18:30',
  surfaceTitle: 'Dinner',
  surfaceBody: 'In 48 min · 40 g dry food',
  markDone: 'Mark done',
  photoKicker: 'Journal · Yesterday',
  photoTitle: "Lalu's evening walk",
  photoBody: 'Dhanmondi Lake · 32 min · ate all his dinner after.',
  photoAlt: 'Lalu the beagle on a lakeside path',
  senseKicker: 'Sense · due soon',
  senseTitle: 'Rabies booster in 9 days',
  senseBody: 'Due 07 Dec · Dr. Farhana is free Sat 6 Dec.',
  open: 'Open',
  alertKicker: 'Record alert · Today 10:00',
  alertTitle: 'Fresh water not logged yet',
  alertBody: 'Mishti’s water is usually refreshed by 10:00.',
  logNow: 'Log now',
  statKicker: 'Weight',
  statValue: '4.6',
  statUnit: 'kg',
  statDelta: '+0.2 kg this month',
  linkKicker: 'Mishti',
  linkTitle: 'Passport',
  linkBody: 'Vaccines, weight and vet notes in one place.',
  loading: 'Loading',
  vaccines: 'Vaccinations',
  vaccinesSub: 'Next: rabies booster, 07 Dec',
  mishti: 'Mishti',
  mishtiSub: 'British Shorthair · 3 years',
  weightVal: '4.6 kg',
  reminders: 'Dinner reminders',
  remindersSub: 'Every day at 18:30',
  deworming: 'Deworming',
  dewormingSub: '3 days overdue',
  records: 'Vet notes',
  recordsSub: '12 records · last 28 Nov',
  exportRecords: 'Export records',
  exportSub: 'Available with membership',
  owner: 'Nusrat Jahan',
  ownerSub: 'Owner · Dhaka',
  switchLabel: 'Remind me 15 minutes before',
  repeat: 'Repeat',
  daily: 'Daily',
  weekly: 'Weekly',
  custom: 'Custom',
  gender: 'Gender',
  female: 'Female',
  male: 'Male',
  unsure: 'Not sure',
  profileTabs: "Mishti's profile",
  overview: 'Overview',
  health: 'Health',
  history: 'Records',
  overviewBody: 'Mishti is 3 years old, 4.6 kg and lives indoors.',
  healthBody: 'All vaccines are up to date except rabies, due 07 Dec.',
  historyBody: '12 records, the last one added on 28 Nov.',
  today: 'Today',
  journal: 'Journal',
  sense: 'Sense',
  vets: 'Vets',
  shop: 'Shop',
  journalBadge: '3 new',
  newWord: 'new',
  mainNav: 'Main',
  fakeKicker: 'Saturday · 28 Nov',
  fakeTitle: "Mishti's day",
  sheetKicker: 'Mishti · 18:30',
  sheetTitle: 'Log dinner',
  sheetBody: '40 g dry food, as planned. Add a note if she left any.',
  note: 'Note',
  notePh: 'e.g. left a little',
  cancel: 'Cancel',
  close: 'Close',
  dlgTitle: 'Turn on reminders?',
  dlgBody: "We'll nudge you 15 minutes before each task. You can change this any time.",
  turnOn: 'Turn on',
  notNow: 'Not now',
  delTitle: 'Delete this record?',
  delBody: "The rabies booster entry will be removed from Mishti's passport. This can't be undone.",
  del: 'Delete',
  keep: 'Keep it',
  toastSuccess: 'Dinner logged',
  toastSuccessMsg: 'Nice. 5 of 8 done today.',
  undo: 'Undo',
  toastError: "Couldn't save",
  toastErrorMsg: 'Check your connection and try again.',
  retry: 'Retry',
  toastInfo: 'Dr. Farhana joins in 2 min',
  toastInfoMsg: 'Stay on this screen.',
  toastBooked: 'Booster booked for Sat 6 Dec',
  toastDeleted: 'Record deleted',
  toastDeletedMsg: "Removed from Mishti's passport.",
  view: 'View',
  dismiss: 'Dismiss',
  notifications: 'Notifications',
  emptyTitle: 'No routines yet',
  emptyText: "Add a meal, walk or medicine and we'll remind you gently.",
  emptyBirdTitle: 'No records for Tia yet',
  emptyBirdText: 'Add a vet note or vaccine card to start her passport.',
  addRecord: 'Add a record',
  emptyCartTitle: 'Your cart is empty',
  emptyCartText: 'Food and care picks for your pets will show up here.',
  browse: 'Browse the shop',
};

type Strings = typeof EN;
type TextKey = { [K in keyof Strings]: Strings[K] extends string ? K : never }[keyof Strings];

const BN: Strings = {
  addCare: 'পরিচর্যা যোগ করুন',
  continue: 'চালিয়ে যান',
  remindMe: 'মনে করিয়ে দিন',
  skip: 'এখন থাক',
  deleteRecord: 'রেকর্ড মুছুন',
  bookVet: 'ভেট বুক করুন',
  saving: 'সংরক্ষণ হচ্ছে…',
  longLabel: 'এই শনিবার ডা. ফারহানার সাথে বাসায় ভিজিট বুক করুন',
  petName: 'পোষা প্রাণীর নাম',
  petNamePh: 'যেমন: মিষ্টি',
  petNameVal: 'মিষ্টি',
  email: 'ইমেইল',
  emailVal: 'nusrat.jahan@example.com',
  phone: 'ফোন নম্বর',
  phoneHelp: 'এই নম্বরে ৬ সংখ্যার একটি কোড পাঠানো হবে।',
  phoneErr: '+880-এর পরের ১০টি সংখ্যা লিখুন।',
  username: 'ইউজারনেম',
  usernameVal: 'nusrat.j',
  checking: 'নামটি ফাঁকা আছে কি না দেখা হচ্ছে',
  search: 'শপে খুঁজুন',
  searchPh: 'খাবার, খেলনা, ওষুধ',
  clinicId: 'ক্লিনিক আইডি',
  clinicIdVal: 'DHK-0457',
  clinicHelp: 'আপনার ক্লিনিক এটি ঠিক করেছে',
  breed: 'জাত',
  breedPh: 'একটি জাত বেছে নিন',
  breedHelp: 'নিশ্চিত না হলে “মিশ্র / দেশি” বেছে নিন।',
  breedErr: 'চালিয়ে যেতে একটি জাত বেছে নিন।',
  breedHint: 'ছবি থেকে শনাক্ত করা',
  breeds: ['ব্রিটিশ শর্টহেয়ার', 'পার্সিয়ান', 'বেঙ্গল', 'সিয়ামিজ', 'মিশ্র / দেশি'],
  all: 'সব',
  done: 'সম্পন্ন',
  missed: 'বাদ পড়েছে',
  later: 'পরে',
  filterLog: 'লগ ফিল্টার করুন',
  taskType: 'কাজের ধরন',
  meal: 'খাবার',
  water: 'পানি',
  medicine: 'ওষুধ',
  walk: 'হাঁটা',
  litter: 'লিটার',
  play: 'খেলা',
  allergy: 'মুরগিতে অ্যালার্জি',
  grainFree: 'শস্যমুক্ত খাবার',
  remove: 'সরান',
  reset: 'আবার দেখান',
  surfaceKicker: 'পরবর্তী · ১৮:৩০',
  surfaceTitle: 'রাতের খাবার',
  surfaceBody: '৪৮ মিনিট পর · ৪০ গ্রাম শুকনো খাবার',
  markDone: 'সম্পন্ন করুন',
  photoKicker: 'জার্নাল · গতকাল',
  photoTitle: 'লালুর সন্ধ্যার হাঁটা',
  photoBody: 'ধানমন্ডি লেক · ৩২ মিনিট · ফিরে এসে পুরো খাবার খেয়েছে।',
  photoAlt: 'লেকের পাশের পথে বিগল লালু',
  senseKicker: 'সেন্স · শিগগিরই',
  senseTitle: '৯ দিন পর র‍্যাবিস বুস্টার',
  senseBody: 'নির্ধারিত ০৭ ডিসেম্বর · ডা. ফারহানা শনিবার ৬ ডিসেম্বর ফাঁকা আছেন।',
  open: 'খুলুন',
  alertKicker: 'রেকর্ড সতর্কতা · আজ ১০:০০',
  alertTitle: 'তাজা পানি এখনও লগ করা হয়নি',
  alertBody: 'মিষ্টির পানি সাধারণত সকাল ১০টার মধ্যে বদলানো হয়।',
  logNow: 'এখনই লগ করুন',
  statKicker: 'ওজন',
  statValue: '৪.৬',
  statUnit: 'কেজি',
  statDelta: 'এই মাসে +০.২ কেজি',
  linkKicker: 'মিষ্টি',
  linkTitle: 'পাসপোর্ট',
  linkBody: 'টিকা, ওজন আর ভেটের নোট এক জায়গায়।',
  loading: 'লোড হচ্ছে',
  vaccines: 'টিকা',
  vaccinesSub: 'পরবর্তী: র‍্যাবিস বুস্টার, ০৭ ডিসেম্বর',
  mishti: 'মিষ্টি',
  mishtiSub: 'ব্রিটিশ শর্টহেয়ার · ৩ বছর',
  weightVal: '৪.৬ কেজি',
  reminders: 'রাতের খাবারের রিমাইন্ডার',
  remindersSub: 'প্রতিদিন ১৮:৩০-এ',
  deworming: 'কৃমিনাশক',
  dewormingSub: '৩ দিন পেরিয়ে গেছে',
  records: 'ভেটের নোট',
  recordsSub: '১২টি রেকর্ড · শেষ ২৮ নভেম্বর',
  exportRecords: 'রেকর্ড এক্সপোর্ট',
  exportSub: 'সদস্যপদের সাথে পাওয়া যায়',
  owner: 'নুসরাত জাহান',
  ownerSub: 'মালিক · ঢাকা',
  switchLabel: '১৫ মিনিট আগে মনে করিয়ে দিন',
  repeat: 'পুনরাবৃত্তি',
  daily: 'প্রতিদিন',
  weekly: 'সাপ্তাহিক',
  custom: 'নিজের মতো',
  gender: 'লিঙ্গ',
  female: 'মেয়ে',
  male: 'ছেলে',
  unsure: 'নিশ্চিত নই',
  profileTabs: 'মিষ্টির প্রোফাইল',
  overview: 'সারসংক্ষেপ',
  health: 'স্বাস্থ্য',
  history: 'রেকর্ড',
  overviewBody: 'মিষ্টির বয়স ৩ বছর, ওজন ৪.৬ কেজি, ঘরেই থাকে।',
  healthBody: 'র‍্যাবিস ছাড়া সব টিকা হালনাগাদ; র‍্যাবিস ০৭ ডিসেম্বর।',
  historyBody: '১২টি রেকর্ড, শেষটি যোগ হয়েছে ২৮ নভেম্বর।',
  today: 'আজ',
  journal: 'জার্নাল',
  sense: 'সেন্স',
  vets: 'ভেট',
  shop: 'শপ',
  journalBadge: '৩টি নতুন',
  newWord: 'নতুন',
  mainNav: 'প্রধান',
  fakeKicker: 'শনিবার · ২৮ নভেম্বর',
  fakeTitle: 'মিষ্টির দিন',
  sheetKicker: 'মিষ্টি · ১৮:৩০',
  sheetTitle: 'রাতের খাবার লগ করুন',
  sheetBody: 'পরিকল্পনা মতো ৪০ গ্রাম শুকনো খাবার। কিছু রেখে দিলে নোটে লিখুন।',
  note: 'নোট',
  notePh: 'যেমন: একটু রেখে দিয়েছে',
  cancel: 'বাতিল',
  close: 'বন্ধ করুন',
  dlgTitle: 'রিমাইন্ডার চালু করবেন?',
  dlgBody: 'প্রতিটি কাজের ১৫ মিনিট আগে আমরা আলতো করে মনে করিয়ে দেব। যেকোনো সময় বদলাতে পারবেন।',
  turnOn: 'চালু করুন',
  notNow: 'এখন না',
  delTitle: 'এই রেকর্ডটি মুছবেন?',
  delBody: 'মিষ্টির পাসপোর্ট থেকে র‍্যাবিস বুস্টারের এন্ট্রিটি সরিয়ে ফেলা হবে। এটি আর ফেরানো যাবে না।',
  del: 'মুছে ফেলুন',
  keep: 'রেখে দিন',
  toastSuccess: 'রাতের খাবার লগ হয়েছে',
  toastSuccessMsg: 'দারুণ! আজ ৮টির মধ্যে ৫টি সম্পন্ন।',
  undo: 'ফিরিয়ে নিন',
  toastError: 'সংরক্ষণ করা যায়নি',
  toastErrorMsg: 'ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
  retry: 'আবার চেষ্টা',
  toastInfo: 'ডা. ফারহানা ২ মিনিটের মধ্যে যোগ দেবেন',
  toastInfoMsg: 'এই স্ক্রিনেই থাকুন।',
  toastBooked: 'শনিবার ৬ ডিসেম্বর বুস্টার বুক হয়েছে',
  toastDeleted: 'রেকর্ড মুছে ফেলা হয়েছে',
  toastDeletedMsg: 'মিষ্টির পাসপোর্ট থেকে সরানো হয়েছে।',
  view: 'দেখুন',
  dismiss: 'সরিয়ে দিন',
  notifications: 'নোটিফিকেশন',
  emptyTitle: 'এখনও কোনো রুটিন নেই',
  emptyText: 'খাবার, হাঁটা বা ওষুধ যোগ করুন। আমরা আলতো করে মনে করিয়ে দেব।',
  emptyBirdTitle: 'টিয়ার এখনও কোনো রেকর্ড নেই',
  emptyBirdText: 'পাসপোর্ট শুরু করতে ভেটের নোট বা টিকার কার্ড যোগ করুন।',
  addRecord: 'রেকর্ড যোগ করুন',
  emptyCartTitle: 'কার্ট খালি',
  emptyCartText: 'আপনার পোষা প্রাণীর জন্য বাছাই করা খাবার ও যত্নের জিনিস এখানে দেখা যাবে।',
  browse: 'শপে যান',
};

const COPY: Record<Lang, Strings> = { en: EN, bn: BN };

const BREED_VALUES = ['british-shorthair', 'persian', 'bengal', 'siamese', 'mixed'];

const SECTIONS: Array<[id: string, name: string]> = [
  ['button', 'Button'],
  ['text-field', 'TextField'],
  ['select', 'Select'],
  ['chip', 'Chip'],
  ['card', 'Card'],
  ['list-row', 'ListRow'],
  ['switch', 'Switch'],
  ['tabs', 'Tabs'],
  ['bottom-nav', 'BottomNav'],
  ['sheet', 'Sheet'],
  ['dialog', 'Dialog'],
  ['toast', 'Toast'],
  ['empty-state', 'EmptyState'],
  ['skeleton', 'Skeleton'],
];

const BUTTON_ROWS: Array<{ variant: ButtonVariant; title: string; note: string; text: TextKey; icon?: IconName }> = [
  { variant: 'primary', title: 'Primary', note: 'Pine Ink. The main action on a screen.', text: 'continue' },
  { variant: 'accent', title: 'Accent', note: 'Marigold. The one care moment per screen.', text: 'addCare', icon: 'plus' },
  { variant: 'secondary', title: 'Secondary', note: 'Outline partner to a primary.', text: 'remindMe' },
  { variant: 'ghost', title: 'Ghost', note: 'Low emphasis: skip, cancel, tertiary links.', text: 'skip' },
  { variant: 'danger', title: 'Danger', note: 'Persimmon. Delete or end, nothing else.', text: 'deleteRecord', icon: 'trash' },
];

const noop = () => {};

/* ------------------------------------------------------------ layout bits */

function Section({
  id,
  title,
  usage,
  actions,
  children,
}: {
  id: string;
  title: string;
  usage: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={`cmp-${id}`} className={s.section} aria-labelledby={`cmp-${id}-title`}>
      <header className={s.sectionHead}>
        <div className={s.sectionText}>
          <h3 id={`cmp-${id}-title`} className={s.sectionTitle}>
            {title}
          </h3>
          <p className={s.usage}>{usage}</p>
        </div>
        {actions && <div className={s.sectionActions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}

function Subhead({ title, note }: { title: string; note: string }) {
  return (
    <div className={s.subhead}>
      <h4 className={s.subTitle}>{title}</h4>
      <p className={s.subNote}>{note}</p>
    </div>
  );
}

/** Specimen grid. Sample content inside takes the preview language. */
function Grid({ lang, min = 210, children }: { lang: Lang; min?: number; children: ReactNode }) {
  return (
    <div className={s.grid} lang={lang} style={{ '--tile-min': `${min}px` } as CSSProperties}>
      {children}
    </div>
  );
}

function Specimen({
  label,
  children,
  span,
  align = 'center',
}: {
  label: string;
  children: ReactNode;
  span?: 'full';
  align?: 'center' | 'stretch';
}) {
  return (
    <figure className={s.tile} data-span={span}>
      <div className={s.stage} data-align={align}>
        {children}
      </div>
      <figcaption className={s.tileLabel} lang="en">
        {label}
      </figcaption>
    </figure>
  );
}

/** Phone-sized frame with a decorative screen behind, for overlay specimens. */
function Phone({ t, children }: { t: Strings; children: ReactNode }) {
  return (
    <div className={s.phone}>
      <div className={s.screen}>
        <div className={s.fake} aria-hidden="true">
          <span className={s.fakeKicker}>{t.fakeKicker}</span>
          <span className={s.fakeTitle}>{t.fakeTitle}</span>
          <span className={s.fakeRing} />
          <span className={s.fakeBar} />
          <span className={s.fakeBar} data-short="true" />
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- gallery */

type LiveToastKind = 'logged' | 'deleted' | 'error' | 'joining';

interface LiveToast {
  id: number;
  kind: LiveToastKind;
}

const DEMO_ORDER: LiveToastKind[] = ['logged', 'error', 'joining'];

export function ComponentGallery() {
  const [lang, setLang] = useState<Lang>('en');
  const [theme, setTheme] = useState<Theme>('light');
  const t = COPY[lang];

  // Interactive specimens
  const [filters, setFilters] = useState<Record<'done' | 'missed' | 'later', boolean>>({
    done: true,
    missed: false,
    later: false,
  });
  const [task, setTask] = useState('meal');
  const [tags, setTags] = useState<Array<'allergy' | 'grainFree'>>(['allergy', 'grainFree']);
  const [dockActive, setDockActive] = useState('today');

  // Live overlays
  const [liveSheet, setLiveSheet] = useState(false);
  const [liveDialog, setLiveDialog] = useState(false);
  const [toasts, setToasts] = useState<LiveToast[]>([]);
  const toastSeq = useRef(0);

  const pushToast = (kind: LiveToastKind) => {
    toastSeq.current += 1;
    const id = toastSeq.current;
    setToasts((list) => [...list.slice(-2), { id, kind }]);
    window.setTimeout(() => setToasts((list) => list.filter((item) => item.id !== id)), 5000);
  };
  const dropToast = (id: number) => setToasts((list) => list.filter((item) => item.id !== id));

  const breedOptions = t.breeds.map((label, i) => ({
    value: BREED_VALUES[i],
    label,
    hint: i === 0 ? t.breedHint : undefined,
  }));

  const navItems: BottomNavItem[] = [
    { key: 'today', label: t.today, icon: 'today' },
    { key: 'journal', label: t.journal, icon: 'journal', badge: 3, badgeLabel: t.journalBadge },
    { key: 'sense', label: t.sense, icon: 'sense' },
    { key: 'vets', label: t.vets, icon: 'vets' },
    { key: 'shop', label: t.shop, icon: 'shop', badge: true, badgeLabel: t.newWord },
  ];

  const taskChips: Array<{ value: string; text: TextKey; icon: IconName }> = [
    { value: 'meal', text: 'meal', icon: 'food' },
    { value: 'water', text: 'water', icon: 'water' },
    { value: 'medicine', text: 'medicine', icon: 'pill' },
    { value: 'walk', text: 'walk', icon: 'paw' },
    { value: 'litter', text: 'litter', icon: 'litter' },
    { value: 'play', text: 'play', icon: 'play' },
  ];

  const toastCopy: Record<LiveToastKind, { tone: ToastTone; title: string; message: string; action: string }> = {
    logged: { tone: 'success', title: t.toastSuccess, message: t.toastSuccessMsg, action: t.undo },
    deleted: { tone: 'success', title: t.toastDeleted, message: t.toastDeletedMsg, action: t.undo },
    error: { tone: 'error', title: t.toastError, message: t.toastErrorMsg, action: t.retry },
    joining: { tone: 'info', title: t.toastInfo, message: t.toastInfoMsg, action: t.view },
  };

  const staticSheetActions = (
    <>
      <Button variant="accent" size="lg" fullWidth iconLeft="check">
        {t.markDone}
      </Button>
      <Button variant="ghost" size="lg" fullWidth>
        {t.cancel}
      </Button>
    </>
  );

  return (
    <div className={s.root} data-theme={theme}>
      <div className={s.toolbar}>
        <div className={s.toolbarText}>
          <p className={s.eyebrow}>Preview</p>
          <p className={s.toolbarHint}>Sample copy switches to Bangla; the theme swaps every token to its dark value.</p>
        </div>
        <div className={s.controls}>
          <div className={s.control}>
            <span className={s.controlLabel} aria-hidden="true">
              Language
            </span>
            <SegmentedControl
              className={s.controlSeg}
              label="Language"
              surface="card"
              value={lang}
              onChange={(v) => setLang(v as Lang)}
              options={[
                { value: 'en', label: 'EN' },
                { value: 'bn', label: <span lang="bn">বাংলা</span> },
              ]}
            />
          </div>
          <div className={s.control}>
            <span className={s.controlLabel} aria-hidden="true">
              Theme
            </span>
            <SegmentedControl
              className={s.controlSeg}
              label="Theme"
              surface="card"
              value={theme}
              onChange={(v) => setTheme(v as Theme)}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
          </div>
        </div>
      </div>

      <nav className={s.index} aria-label="Components on this page">
        {SECTIONS.map(([id, name]) => (
          <a key={id} href={`#cmp-${id}`} className={s.indexLink}>
            {name}
          </a>
        ))}
      </nav>

      {/* Remount on language change so uncontrolled sample values pick up the new copy. */}
      <div key={lang} className={s.sections}>
        {/* ------------------------------------------------------------ Button */}
        <Section
          id="button"
          title="Button"
          usage="Pill buttons. One Pine Ink primary per view; Marigold only for the single care moment (log, add routine). Labels are verbs and wrap instead of truncating. sm keeps a 44px hit area; loading keeps focus and sets aria-busy."
        >
          {BUTTON_ROWS.map((row) => (
            <div key={row.variant} className={s.block}>
              <Subhead title={row.title} note={row.note} />
              <Grid lang={lang} min={170}>
                <Specimen label="Default">
                  <Button variant={row.variant} iconLeft={row.icon}>
                    {t[row.text]}
                  </Button>
                </Specimen>
                <Specimen label="Pressed">
                  <Button variant={row.variant} iconLeft={row.icon} state="pressed">
                    {t[row.text]}
                  </Button>
                </Specimen>
                <Specimen label="Focus">
                  <Button variant={row.variant} iconLeft={row.icon} state="focus">
                    {t[row.text]}
                  </Button>
                </Specimen>
                <Specimen label="Disabled">
                  <Button variant={row.variant} iconLeft={row.icon} disabled>
                    {t[row.text]}
                  </Button>
                </Specimen>
                <Specimen label="Loading">
                  <Button variant={row.variant} iconLeft={row.icon} loading loadingLabel={t.saving}>
                    {t[row.text]}
                  </Button>
                </Specimen>
              </Grid>
            </div>
          ))}
          <div className={s.block}>
            <Subhead title="Sizes and options" note="lg 56 · md 48 · sm 36. Icons sit left for actions, right for forward motion." />
            <Grid lang={lang} min={200}>
              <Specimen label="Size lg">
                <Button size="lg">{t.bookVet}</Button>
              </Specimen>
              <Specimen label="Size md">
                <Button size="md">{t.bookVet}</Button>
              </Specimen>
              <Specimen label="Size sm">
                <Button size="sm">{t.bookVet}</Button>
              </Specimen>
              <Specimen label="Icon left">
                <Button variant="accent" iconLeft="plus">
                  {t.addCare}
                </Button>
              </Specimen>
              <Specimen label="Icon right">
                <Button variant="secondary" iconRight="chevron-right">
                  {t.continue}
                </Button>
              </Specimen>
              <Specimen label="Full width" align="stretch">
                <Button size="lg" fullWidth iconRight="chevron-right">
                  {t.continue}
                </Button>
              </Specimen>
              <Specimen label="Long label wraps" align="stretch">
                <Button variant="secondary" fullWidth>
                  {t.longLabel}
                </Button>
              </Specimen>
            </Grid>
          </div>
        </Section>

        {/* --------------------------------------------------------- TextField */}
        <Section
          id="text-field"
          title="TextField"
          usage="Mono label above a white field on sage (sunken fill on a white card). Helper text explains; an error says how to fix it, in Persimmon with an icon, and sets aria-invalid. Input text is 16px so iOS never zooms."
        >
          <Grid lang={lang} min={240}>
            <Specimen label="Default" align="stretch">
              <TextField label={t.petName} placeholder={t.petNamePh} />
            </Specimen>
            <Specimen label="Focus" align="stretch">
              <TextField label={t.petName} placeholder={t.petNamePh} state="focus" />
            </Specimen>
            <Specimen label="Filled" align="stretch">
              <TextField label={t.email} type="email" autoComplete="off" defaultValue={t.emailVal} />
            </Specimen>
            <Specimen label="Error" align="stretch">
              <TextField label={t.phone} prefix="+880" type="tel" inputMode="numeric" defaultValue="1711-23" error={t.phoneErr} />
            </Specimen>
            <Specimen label="Disabled" align="stretch">
              <TextField label={t.clinicId} defaultValue={t.clinicIdVal} helper={t.clinicHelp} disabled />
            </Specimen>
            <Specimen label="Loading" align="stretch">
              <TextField label={t.username} prefix="@" autoComplete="off" defaultValue={t.usernameVal} loading loadingLabel={t.checking} />
            </Specimen>
            <Specimen label="Prefix · helper" align="stretch">
              <TextField label={t.phone} prefix="+880" type="tel" inputMode="numeric" placeholder="17XX-XXXXXX" helper={t.phoneHelp} />
            </Specimen>
            <Specimen label="Trailing icon" align="stretch">
              <TextField label={t.search} type="search" placeholder={t.searchPh} trailingIcon="search" />
            </Specimen>
            <Specimen label="On a card" align="stretch">
              <div className={s.miniCard}>
                <TextField label={t.petName} surface="card" defaultValue={t.petNameVal} />
              </div>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------ Select */}
        <Section
          id="select"
          title="Select"
          usage="Select-only combobox for five or more options: arrow keys, Home/End, type-ahead, Enter to pick, Esc to close; focus never leaves the field. Fewer options: use a SegmentedControl or choice chips."
        >
          <Grid lang={lang} min={240}>
            <Specimen label="Closed · placeholder" align="stretch">
              <Select label={t.breed} options={breedOptions} placeholder={t.breedPh} helper={t.breedHelp} />
            </Specimen>
            <Specimen label="Selected · try it" align="stretch">
              <Select label={t.breed} options={breedOptions} placeholder={t.breedPh} defaultValue="british-shorthair" />
            </Specimen>
            <Specimen label="Open · listbox" align="stretch">
              <Select
                label={t.breed}
                options={breedOptions}
                placeholder={t.breedPh}
                defaultValue="british-shorthair"
                open
                listboxPlacement="inline"
              />
            </Specimen>
            <Specimen label="Disabled" align="stretch">
              <Select label={t.breed} options={breedOptions} defaultValue="persian" disabled />
            </Specimen>
            <Specimen label="Error" align="stretch">
              <Select label={t.breed} options={breedOptions} placeholder={t.breedPh} error={t.breedErr} />
            </Specimen>
          </Grid>
        </Section>

        {/* -------------------------------------------------------------- Chip */}
        <Section
          id="chip"
          title="Chip"
          usage="Filter chips toggle on their own (aria-pressed). Choice chips pick one inside a radiogroup (arrow keys move the choice). Input chips hold values the person entered, each with a labelled remove button. 36px tall, 44px hit area."
        >
          <Grid lang={lang} min={190}>
            <Specimen label="Filter · default">
              <Chip>{t.later}</Chip>
            </Specimen>
            <Specimen label="Filter · selected · count">
              <Chip selected count={5}>
                {t.done}
              </Chip>
            </Specimen>
            <Specimen label="Filter · pressed">
              <Chip state="pressed" count={1}>
                {t.missed}
              </Chip>
            </Specimen>
            <Specimen label="Filter · focus">
              <Chip state="focus" count={1}>
                {t.missed}
              </Chip>
            </Specimen>
            <Specimen label="Filter · disabled">
              <Chip disabled count={0}>
                {t.later}
              </Chip>
            </Specimen>
            <Specimen label="With icon">
              <Chip icon="water" selected>
                {t.water}
              </Chip>
            </Specimen>
            <Specimen label="Input · pressed remove">
              <InputChip removeLabel={`${t.remove}: ${t.allergy}`} state="pressed">
                {t.allergy}
              </InputChip>
            </Specimen>
            <Specimen label="On a card">
              <div className={s.miniCard}>
                <div className={s.row}>
                  <Chip surface="card">{t.later}</Chip>
                  <Chip surface="card" selected count={5}>
                    {t.done}
                  </Chip>
                </div>
              </div>
            </Specimen>
          </Grid>
          <Grid lang={lang} min={300}>
            <Specimen label="Filter group · try it" align="stretch">
              <ChipGroup label={t.filterLog}>
                {(['done', 'missed', 'later'] as const).map((key) => (
                  <Chip
                    key={key}
                    selected={filters[key]}
                    count={key === 'done' ? 5 : key === 'missed' ? 1 : 2}
                    onClick={() => setFilters((f) => ({ ...f, [key]: !f[key] }))}
                  >
                    {t[key]}
                  </Chip>
                ))}
              </ChipGroup>
            </Specimen>
            <Specimen label="Choice · radiogroup · try it" align="stretch">
              <ChipGroup label={t.taskType} type="radio">
                {taskChips.map((chip) => (
                  <Chip
                    key={chip.value}
                    kind="choice"
                    icon={chip.icon}
                    selected={task === chip.value}
                    onClick={() => setTask(chip.value)}
                  >
                    {t[chip.text]}
                  </Chip>
                ))}
              </ChipGroup>
            </Specimen>
            <Specimen label="Input · removable · try it" align="stretch">
              <ChipGroup label={t.allergy}>
                {tags.map((tag) => (
                  <InputChip
                    key={tag}
                    removeLabel={`${t.remove}: ${t[tag]}`}
                    onRemove={() => setTags((list) => list.filter((x) => x !== tag))}
                  >
                    {t[tag]}
                  </InputChip>
                ))}
                {tags.length === 0 && (
                  <Button variant="ghost" size="sm" iconLeft="refresh" onClick={() => setTags(['allergy', 'grainFree'])}>
                    {t.reset}
                  </Button>
                )}
              </ChipGroup>
            </Specimen>
          </Grid>
        </Section>

        {/* -------------------------------------------------------------- Card */}
        <Section
          id="card"
          title="Card"
          usage="White on sage. Lilac belongs to Sense (AI) only; a Persimmon edge marks an overdue record and nothing else. Link cards put the link on the title and stretch it over the card, so a button inside still works on its own."
        >
          <Grid lang={lang} min={260}>
            <Specimen label="Surface · action" align="stretch">
              <Card
                kicker={t.surfaceKicker}
                kickerIcon="clock"
                title={t.surfaceTitle}
                action={
                  <Button size="sm" iconLeft="check">
                    {t.markDone}
                  </Button>
                }
              >
                {t.surfaceBody}
              </Card>
            </Specimen>
            <Specimen label="Photo" align="stretch">
              <Card variant="photo" media={{ src: '/photos/pet-lalu.jpg', alt: t.photoAlt }} kicker={t.photoKicker} title={t.photoTitle}>
                {t.photoBody}
              </Card>
            </Specimen>
            <Specimen label="Sense · AI" align="stretch">
              <Card
                variant="sense"
                kicker={t.senseKicker}
                title={t.senseTitle}
                action={
                  <Button size="sm" iconRight="chevron-right">
                    {t.open}
                  </Button>
                }
              >
                {t.senseBody}
              </Card>
            </Specimen>
            <Specimen label="Record alert" align="stretch">
              <Card
                variant="alert"
                kicker={t.alertKicker}
                title={t.alertTitle}
                action={
                  <Button size="sm" iconLeft="plus">
                    {t.logNow}
                  </Button>
                }
              >
                {t.alertBody}
              </Card>
            </Specimen>
            <Specimen label="Stat" align="stretch">
              <Card
                variant="stat"
                kicker={t.statKicker}
                kickerIcon="weight"
                stat={{ value: t.statValue, unit: t.statUnit, delta: t.statDelta }}
              />
            </Specimen>
            <Specimen label="Link · try it" align="stretch">
              <Card href="#cmp-card" kicker={t.linkKicker} kickerIcon="passport" title={t.linkTitle}>
                {t.linkBody}
              </Card>
            </Specimen>
            <Specimen label="Pressed" align="stretch">
              <Card href="#cmp-card" kicker={t.linkKicker} kickerIcon="passport" title={t.linkTitle} state="pressed">
                {t.linkBody}
              </Card>
            </Specimen>
            <Specimen label="Focus" align="stretch">
              <Card href="#cmp-card" kicker={t.linkKicker} kickerIcon="passport" title={t.linkTitle} state="focus">
                {t.linkBody}
              </Card>
            </Specimen>
            <Specimen label="Loading" align="stretch">
              <Card kicker={t.surfaceKicker} title={t.surfaceTitle} loading loadingLabel={t.loading} />
            </Specimen>
          </Grid>
        </Section>

        {/* ----------------------------------------------------------- ListRow */}
        <Section
          id="list-row"
          title="ListRow"
          usage="Records, settings and people inside a white ListGroup. The whole row is the target (60px); switch rows toggle from anywhere on the row. Trailing values use the mono record voice."
        >
          <Grid lang={lang} min={280}>
            <Specimen label="Icon · chevron" align="stretch">
              <ListGroup>
                <ListRow icon="syringe" iconTone="care" title={t.vaccines} subtitle={t.vaccinesSub} onClick={noop} />
              </ListGroup>
            </Specimen>
            <Specimen label="Avatar · value" align="stretch">
              <ListGroup>
                <ListRow avatar={{ src: '/photos/pet-mishti.jpg' }} title={t.mishti} subtitle={t.mishtiSub} value={t.weightVal} />
              </ListGroup>
            </Specimen>
            <Specimen label="Switch · try it" align="stretch">
              <ListGroup>
                <ListRow icon="bell" title={t.reminders} subtitle={t.remindersSub} trailing="switch" defaultChecked />
              </ListGroup>
            </Specimen>
            <Specimen label="Overdue tone" align="stretch">
              <ListGroup>
                <ListRow icon="pill" iconTone="danger" title={t.deworming} subtitle={t.dewormingSub} onClick={noop} />
              </ListGroup>
            </Specimen>
            <Specimen label="Pressed" align="stretch">
              <ListGroup>
                <ListRow icon="doc" title={t.records} subtitle={t.recordsSub} onClick={noop} state="pressed" />
              </ListGroup>
            </Specimen>
            <Specimen label="Focus" align="stretch">
              <ListGroup>
                <ListRow icon="doc" title={t.records} subtitle={t.recordsSub} onClick={noop} state="focus" />
              </ListGroup>
            </Specimen>
            <Specimen label="Disabled" align="stretch">
              <ListGroup>
                <ListRow icon="lock" title={t.exportRecords} subtitle={t.exportSub} onClick={noop} disabled />
              </ListGroup>
            </Specimen>
            <Specimen label="Grouped" align="stretch">
              <ListGroup>
                <ListRow avatar={{ src: '/photos/owner-nusrat.jpg' }} title={t.owner} subtitle={t.ownerSub} onClick={noop} />
                <ListRow icon="syringe" iconTone="care" title={t.vaccines} subtitle={t.vaccinesSub} onClick={noop} />
                <ListRow icon="bell" title={t.reminders} trailing="switch" />
              </ListGroup>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------ Switch */}
        <Section
          id="switch"
          title="Switch"
          usage="Immediate on/off settings (role=switch). The thumb shows a check when on, so the state never depends on colour alone. Pair it with a visible label or a ListRow."
        >
          <Grid lang={lang} min={150}>
            <Specimen label="Off">
              <Switch aria-label={t.switchLabel} />
            </Specimen>
            <Specimen label="On">
              <Switch aria-label={t.switchLabel} defaultChecked />
            </Specimen>
            <Specimen label="Pressed">
              <Switch aria-label={t.switchLabel} defaultChecked state="pressed" />
            </Specimen>
            <Specimen label="Focus">
              <Switch aria-label={t.switchLabel} state="focus" />
            </Specimen>
            <Specimen label="Disabled · off">
              <Switch aria-label={t.switchLabel} disabled />
            </Specimen>
            <Specimen label="Disabled · on">
              <Switch aria-label={t.switchLabel} defaultChecked disabled />
            </Specimen>
          </Grid>
          <Grid lang={lang} min={300}>
            <Specimen label="With label · try it">
              <Switch label={t.switchLabel} defaultChecked />
            </Specimen>
          </Grid>
        </Section>

        {/* -------------------------------------------------------------- Tabs */}
        <Section
          id="tabs"
          title="Tabs"
          usage="Segmented control picks one of two to four short options (radiogroup; sunken track on a card, white on sage). Underline tabs switch between views of one subject (tablist; arrow keys, Home/End)."
        >
          <Grid lang={lang} min={280}>
            <Specimen label="Segmented · on a card · try it" align="stretch">
              <div className={s.miniCard}>
                <div className={s.labelRow}>
                  <span className={s.rowLabel}>{t.repeat}</span>
                  <SegmentedControl
                    label={t.repeat}
                    defaultValue="daily"
                    options={[
                      { value: 'daily', label: t.daily },
                      { value: 'weekly', label: t.weekly },
                      { value: 'custom', label: t.custom },
                    ]}
                  />
                </div>
              </div>
            </Specimen>
            <Specimen label="Segmented · focus" align="stretch">
              <div className={s.miniCard}>
                <SegmentedControl
                  label={t.repeat}
                  defaultValue="weekly"
                  state="focus"
                  options={[
                    { value: 'daily', label: t.daily },
                    { value: 'weekly', label: t.weekly },
                    { value: 'custom', label: t.custom },
                  ]}
                />
              </div>
            </Specimen>
            <Specimen label="Segmented · on canvas" align="stretch">
              <SegmentedControl
                label={t.gender}
                surface="canvas"
                defaultValue="female"
                options={[
                  { value: 'female', label: t.female },
                  { value: 'male', label: t.male },
                  { value: 'unsure', label: t.unsure },
                ]}
              />
            </Specimen>
            <Specimen label="Underline · panels · try it" align="stretch">
              <Tabs
                label={t.profileTabs}
                items={[
                  { value: 'overview', label: t.overview, content: <p className={s.panelText}>{t.overviewBody}</p> },
                  { value: 'health', label: t.health, count: 1, content: <p className={s.panelText}>{t.healthBody}</p> },
                  { value: 'records', label: t.history, count: 12, content: <p className={s.panelText}>{t.historyBody}</p> },
                ]}
              />
            </Specimen>
            <Specimen label="Underline · focus" align="stretch">
              <Tabs
                label={t.profileTabs}
                defaultValue="health"
                state="focus"
                items={[
                  { value: 'overview', label: t.overview },
                  { value: 'health', label: t.health, count: 1 },
                  { value: 'records', label: t.history, count: 12 },
                ]}
              />
            </Specimen>
          </Grid>
        </Section>

        {/* --------------------------------------------------------- BottomNav */}
        <Section
          id="bottom-nav"
          title="BottomNav"
          usage="Floating Pine Ink dock with five destinations. The current one gets the Marigold pill and its label; the others are icon-only with an accessible name. Badges are Persimmon and spoken as part of the name."
        >
          <Grid lang={lang} min={360}>
            <Specimen label="Today active · badges · try it">
              <div className={s.dockStage}>
                <BottomNav
                  items={navItems}
                  activeKey={dockActive}
                  onSelect={(key) => setDockActive(key)}
                  position="static"
                  label={t.mainNav}
                />
              </div>
            </Specimen>
            <Specimen label="Sense active · focus on Shop">
              <div className={s.dockStage}>
                <BottomNav
                  items={navItems}
                  activeKey="sense"
                  position="static"
                  label={t.mainNav}
                  forced={{ key: 'shop', state: 'focus' }}
                />
              </div>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------- Sheet */}
        <Section
          id="sheet"
          title="Sheet"
          usage="Bottom sheet for a focused task over the current screen. Built on the native dialog element: focus is contained, Esc and the scrim close it, focus returns to the trigger. Main action first, stacked full width."
          actions={
            <Button variant="secondary" size="sm" iconLeft="play" onClick={() => setLiveSheet(true)}>
              Open live sheet
            </Button>
          }
        >
          <Grid lang={lang} min={360}>
            <Specimen label="Inline specimen · open">
              <Phone t={t}>
                <Sheet
                  inline
                  open
                  onClose={noop}
                  kicker={t.sheetKicker}
                  title={t.sheetTitle}
                  description={t.sheetBody}
                  closeLabel={t.close}
                  actions={staticSheetActions}
                >
                  <TextField label={t.note} surface="card" placeholder={t.notePh} />
                </Sheet>
              </Phone>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------ Dialog */}
        <Section
          id="dialog"
          title="Dialog"
          usage="Short confirmations only; anything with inputs belongs in a Sheet. Destructive dialogs use the Persimmon button and role alertdialog, and start focus on the safe choice."
          actions={
            <Button variant="secondary" size="sm" iconLeft="play" onClick={() => setLiveDialog(true)}>
              Open live dialog
            </Button>
          }
        >
          <Grid lang={lang} min={360}>
            <Specimen label="Default">
              <Phone t={t}>
                <Dialog
                  inline
                  open
                  icon="bell"
                  title={t.dlgTitle}
                  primaryAction={{ label: t.turnOn }}
                  secondaryAction={{ label: t.notNow }}
                >
                  {t.dlgBody}
                </Dialog>
              </Phone>
            </Specimen>
            <Specimen label="Destructive">
              <Phone t={t}>
                <Dialog
                  inline
                  open
                  tone="danger"
                  icon="trash"
                  title={t.delTitle}
                  primaryAction={{ label: t.del }}
                  secondaryAction={{ label: t.keep }}
                >
                  {t.delBody}
                </Dialog>
              </Phone>
            </Specimen>
          </Grid>
        </Section>

        {/* ------------------------------------------------------------- Toast */}
        <Section
          id="toast"
          title="Toast"
          usage="Brief, calm feedback on the inverse surface, just above the dock. Success and info are announced politely, errors assertively. One action at most; never the only place an error is explained."
          actions={
            <Button variant="secondary" size="sm" iconLeft="play" onClick={() => pushToast(DEMO_ORDER[toastSeq.current % DEMO_ORDER.length])}>
              Show live toast
            </Button>
          }
        >
          <Grid lang={lang} min={320}>
            <Specimen label="Success · action" align="stretch">
              <Toast tone="success" live="off" animate={false} title={t.toastSuccess} message={t.toastSuccessMsg} action={{ label: t.undo }} />
            </Specimen>
            <Specimen label="Error · retry" align="stretch">
              <Toast tone="error" live="off" animate={false} title={t.toastError} message={t.toastErrorMsg} action={{ label: t.retry }} />
            </Specimen>
            <Specimen label="Info" align="stretch">
              <Toast tone="info" live="off" animate={false} title={t.toastInfo} message={t.toastInfoMsg} />
            </Specimen>
            <Specimen label="Action · dismiss" align="stretch">
              <Toast
                tone="success"
                live="off"
                animate={false}
                title={t.toastBooked}
                action={{ label: t.view }}
                onDismiss={noop}
                dismissLabel={t.dismiss}
              />
            </Specimen>
          </Grid>
          <Grid lang={lang} min={360}>
            <Specimen label="In context · above the dock">
              <Phone t={t}>
                <ToastRegion position="absolute" style={{ bottom: 100 }} label={t.notifications}>
                  <Toast tone="success" live="off" animate={false} title={t.toastSuccess} message={t.toastSuccessMsg} action={{ label: t.undo }} />
                </ToastRegion>
                <div className={s.phoneDock}>
                  <BottomNav items={navItems} activeKey="today" position="static" label={t.mainNav} />
                </div>
              </Phone>
            </Specimen>
          </Grid>
        </Section>

        {/* -------------------------------------------------------- EmptyState */}
        <Section
          id="empty-state"
          title="EmptyState"
          usage="A species illustration, one sentence and one next step. The illustration is decorative; the title carries the meaning. Pick the species of the pet in view."
        >
          <Grid lang={lang} min={260}>
            <Specimen label="Dog · CTA">
              <EmptyState
                src="/design-system/species/dog.svg"
                title={t.emptyTitle}
                titleAs="p"
                text={t.emptyText}
                action={
                  <Button variant="accent" iconLeft="plus">
                    {t.addCare}
                  </Button>
                }
              />
            </Specimen>
            <Specimen label="Bird · secondary CTA">
              <EmptyState
                src="/design-system/species/bird.svg"
                title={t.emptyBirdTitle}
                titleAs="p"
                text={t.emptyBirdText}
                action={
                  <Button variant="secondary" iconLeft="doc-add">
                    {t.addRecord}
                  </Button>
                }
              />
            </Specimen>
            <Specimen label="Fish · framed">
              <EmptyState
                framed
                src="/design-system/species/fish.svg"
                title={t.emptyCartTitle}
                titleAs="p"
                text={t.emptyCartText}
                action={
                  <Button variant="ghost" iconRight="chevron-right">
                    {t.browse}
                  </Button>
                }
              />
            </Specimen>
          </Grid>
        </Section>

        {/* ---------------------------------------------------------- Skeleton */}
        <Section
          id="skeleton"
          title="Skeleton"
          usage="Placeholders shaped like the content they replace, on the sunken fill. The shimmer stops entirely under prefers-reduced-motion; screen readers hear a single Loading status."
        >
          <Grid lang={lang} min={260}>
            <Specimen label="Row" align="stretch">
              <ListGroup>
                <Skeleton variant="row" label={t.loading} />
                <Skeleton variant="row" label={t.loading} />
              </ListGroup>
            </Specimen>
            <Specimen label="Card" align="stretch">
              <Skeleton variant="card" lines={2} label={t.loading} />
            </Specimen>
            <Specimen label="Text lines" align="stretch">
              <div className={s.stack} role="status">
                <span className={s.srOnly}>{t.loading}</span>
                <Skeleton variant="text" width="80%" />
                <Skeleton variant="text" width="100%" />
                <Skeleton variant="text" width="56%" />
              </div>
            </Specimen>
            <Specimen label="Primitives">
              <div className={s.row}>
                <Skeleton variant="circle" width={48} height={48} />
                <Skeleton variant="block" width={120} height={72} />
              </div>
            </Specimen>
          </Grid>
        </Section>
      </div>

      {/* Live overlays: real modals and a real live region, in the preview language. */}
      <div lang={lang}>
        <Sheet
          open={liveSheet}
          onClose={() => setLiveSheet(false)}
          kicker={t.sheetKicker}
          title={t.sheetTitle}
          description={t.sheetBody}
          closeLabel={t.close}
          actions={
            <>
              <Button
                variant="accent"
                size="lg"
                fullWidth
                iconLeft="check"
                onClick={() => {
                  setLiveSheet(false);
                  pushToast('logged');
                }}
              >
                {t.markDone}
              </Button>
              <Button variant="ghost" size="lg" fullWidth onClick={() => setLiveSheet(false)}>
                {t.cancel}
              </Button>
            </>
          }
        >
          <TextField label={t.note} surface="card" placeholder={t.notePh} />
        </Sheet>
        <Dialog
          open={liveDialog}
          onClose={() => setLiveDialog(false)}
          tone="danger"
          icon="trash"
          title={t.delTitle}
          primaryAction={{
            label: t.del,
            onClick: () => {
              setLiveDialog(false);
              pushToast('deleted');
            },
          }}
          secondaryAction={{ label: t.keep, onClick: () => setLiveDialog(false) }}
        >
          {t.delBody}
        </Dialog>
        <ToastRegion label={t.notifications}>
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              tone={toastCopy[toast.kind].tone}
              live="off"
              title={toastCopy[toast.kind].title}
              message={toastCopy[toast.kind].message}
              action={{ label: toastCopy[toast.kind].action, onClick: () => dropToast(toast.id) }}
              onDismiss={() => dropToast(toast.id)}
              dismissLabel={t.dismiss}
            />
          ))}
        </ToastRegion>
      </div>
    </div>
  );
}
