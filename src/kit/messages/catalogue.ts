// Push, SMS and inbox message catalogue, English and Bangla (KAN-208).
// Templates use {{variables}}. Counts run on the sample values and on a
// worst case where every variable is as long as its maximum, so a message that
// only fits with short names shows up as "tight".
// The Bangla copy is a first draft for length checks; KAN-165 reviews it.

import { fill } from './template';
import type { App } from './emails';
import { PUSH_BUDGET, SMS_BUDGET, graphemes, smsInfo, verdict, type Lang, type SmsInfo, type Verdict } from './sms';

export type Channel = 'push' | 'sms' | 'inbox' | 'email';
export type Priority = 'urgent' | 'high' | 'normal';
/** bypass: delivered in quiet hours; hold: waits until quiet hours end; now: follows the user's own action, sent at once. */
export type Quiet = 'bypass' | 'hold' | 'now';
export type InboxCat = 'care' | 'health' | 'sense' | 'booking' | 'consult' | 'order' | 'payment' | 'security' | 'news' | 'household';

export type Copy = { title?: string; body?: string; sms?: string };

export type MsgEvent = {
  id: string;
  app: App;
  group: string;
  name: string;
  trigger: string;
  channels: Channel[];
  priority: Priority;
  quiet: Quiet;
  link: string;
  inbox?: InboxCat;
  email?: string;
  en: Copy;
  bn: Copy;
  samples?: Record<string, [en: string, bn: string]>;
  note?: string;
};

/** Default sample values per variable: [English, Bangla]. */
export const SAMPLES: Record<string, [string, string]> = {
  pet: ['Mishti', 'মিষ্টি'],
  task: ['Dinner', 'রাতের খাবার'],
  detail: ['40 g dry', '৪০ গ্রাম শুকনো খাবার'],
  time: ['18:30', '১৮:৩০'],
  minutes: ['15', '১৫'],
  short_link: ['pawly.app/l/7Kq2', 'pawly.app/l/7Kq2'],
  code: ['482915', '482915'],
  vaccine: ['Rabies booster', 'জলাতঙ্কের বুস্টার'],
  days: ['9', '৯'],
  due_date: ['7 Dec', '৭ ডিসেম্বর'],
  vet: ['Dr. Farhana Rahman', 'ডা. ফারহানা রহমান'],
  vet_short: ['Dr. Farhana', 'ডা. ফারহানা'],
  date: ['Sat 5 Dec', 'শনি, ৫ ডিসেম্বর'],
  clinic: ['Pawly Partner Clinic', 'Pawly Partner Clinic'],
  amount: ['1,200', '১,২০০'],
  booking_id: ['PWL-4F82', 'PWL-4F82'],
  order_id: ['PWL-20481', 'PWL-20481'],
  seller: ['Paws & Claws', 'Paws & Claws'],
  courier: ['Pawly Express', 'Pawly Express'],
  window: ['11:40-12:10', '১১:৪০-১২:১০'],
  rider: ['Rahim', 'রহিম'],
  method: ['bKash', 'বিকাশ'],
  item: ['Cactus Scratching Post', 'ক্যাকটাস স্ক্র্যাচিং পোস্ট'],
  device: ['Chrome on Windows', 'উইন্ডোজে Chrome'],
  city: ['Dhaka', 'ঢাকা'],
  parent: ['Nusrat Jahan', 'নুসরাত জাহান'],
  period: ['22-28 Nov', '২২-২৮ নভেম্বর'],
  last4: ['482', '৪৮২'],
  bvc: ['BVC-04217', 'BVC-04217'],
  doc: ['BVC certificate', 'BVC সার্টিফিকেট'],
  customer: ['Tahmina A.', 'তাহমিনা আ.'],
  items: ['Whiskas 1.2 kg x2, Bone Treats', 'Whiskas ১.২ কেজি x২, Bone Treats'],
  payment: ['cash on delivery', 'ক্যাশ অন ডেলিভারি'],
  stock: ['3', '৩'],
  product: ['Whiskas Adult Ocean Fish 1.2 kg', 'Whiskas Adult Ocean Fish ১.২ কেজি'],
  reason: ['damaged bag', 'ব্যাগ ছেঁড়া'],
  orders: ['16', '১৬'],
  shop: ['Paws & Claws Pet Shop', 'Paws & Claws Pet Shop'],
};

/** Longest value each variable may take, in characters. The server truncates names to these. */
export const VAR_MAX: Record<string, number> = {
  pet: 12,
  task: 18,
  detail: 22,
  time: 5,
  minutes: 3,
  short_link: 18,
  code: 6,
  vaccine: 20,
  days: 2,
  due_date: 12,
  vet: 26,
  vet_short: 18,
  date: 17,
  clinic: 26,
  amount: 6,
  booking_id: 8,
  order_id: 9,
  seller: 20,
  courier: 13,
  window: 11,
  rider: 12,
  method: 6,
  item: 28,
  device: 22,
  city: 14,
  parent: 20,
  period: 15,
  last4: 4,
  bvc: 9,
  doc: 20,
  customer: 14,
  items: 34,
  payment: 18,
  stock: 3,
  product: 34,
  reason: 22,
  orders: 3,
  shop: 24,
};

const P: App = 'Pawly';
const V: App = 'Pawly Vet';
const S: App = 'Pawly Seller';

export const EVENTS: MsgEvent[] = [
  /* ---------------- Pawly (pet parents) ---------------- */
  {
    id: 'parent.phone-code',
    app: P,
    group: 'Account',
    name: 'Phone code',
    trigger: 'Confirming a phone number in Settings (sign-up itself uses the email code).',
    channels: ['sms'],
    priority: 'urgent',
    quiet: 'bypass',
    link: '—',
    en: { sms: 'Pawly: {{code}} is your code to confirm this phone. It expires in 10 min. Never share it, not even with Pawly staff.\n\n@pawly.app #{{code}}' },
    bn: { sms: 'Pawly: আপনার ফোন নিশ্চিত করার কোড {{code}}। ১০ মিনিট কাজ করবে। কাউকে বলবেন না, Pawly-র কর্মীকেও না।\n\n@pawly.app #{{code}}' },
    note: 'No push: codes never go in push previews. The last line lets iOS offer the code above the keyboard; add the Android SMS Retriever hash once the app has one.',
  },
  {
    id: 'parent.new-sign-in',
    app: P,
    group: 'Account',
    name: 'New sign-in',
    trigger: 'A sign-in from a device not seen on this account before.',
    channels: ['push', 'email', 'inbox'],
    priority: 'urgent',
    quiet: 'bypass',
    link: 'pawly://settings/security',
    inbox: 'security',
    email: 'parent.new-sign-in',
    samples: { time: ['21:14', '২১:১৪'] },
    en: { title: 'New sign-in to Pawly', body: '{{device}} near {{city}}, {{time}}. Not you? Tap to secure your account.' },
    bn: { title: 'Pawly-তে নতুন সাইন-ইন', body: '{{city}}-এর কাছে {{device}}, {{time}}। আপনি না হলে ট্যাপ করে অ্যাকাউন্ট সুরক্ষিত করুন।' },
  },
  {
    id: 'parent.routine-reminder',
    app: P,
    group: 'Care',
    name: 'Routine reminder',
    trigger: '15 minutes before a routine task (the user can change the lead time). SMS only on Pet Plus, when the user turns it on.',
    channels: ['push', 'sms', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawly://today?task={{task_id}}',
    inbox: 'care',
    en: {
      title: '{{task}} in {{minutes}} min',
      body: '{{pet}} · {{detail}} at {{time}}. Tap to log it when it’s done.',
      sms: "Pawly: {{task}} for {{pet}} at {{time}} ({{detail}}). Log it when it's done: {{short_link}}",
    },
    bn: {
      title: '{{minutes}} মিনিট পর: {{task}}',
      body: '{{pet}} · {{time}}-এ {{detail}}। হয়ে গেলে লগ করতে ট্যাপ করুন।',
      sms: 'Pawly: {{time}}-এ {{pet}}-এর {{task}} ({{detail}})। হয়ে গেলে লগ করুন: {{short_link}}',
    },
    note: 'Three or more reminders within 10 minutes are grouped into one: “3 tasks for Mishti and Lalu at 18:30”.',
  },
  {
    id: 'parent.routine-missed',
    app: P,
    group: 'Care',
    name: 'Missed task',
    trigger: 'A task is still not logged by anyone 30 minutes after its time.',
    channels: ['push', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawly://day-log?date={{date_iso}}',
    inbox: 'health',
    samples: { pet: ['Lalu', 'লালু'], task: ['Evening walk', 'সন্ধ্যার হাঁটা'], time: ['18:00', '১৮:০০'] },
    en: { title: 'Missed: {{task}}', body: '{{pet}} · {{time}}, not logged by anyone. Log it if it happened.' },
    bn: { title: 'বাদ পড়েছে: {{task}}', body: '{{pet}} · {{time}}, কেউ লগ করেননি। হয়ে থাকলে লগ করে রাখুন।' },
    note: 'Dropped if someone logs it before quiet hours end. Never say “you forgot”.',
  },
  {
    id: 'parent.vaccine-due',
    app: P,
    group: 'Health',
    name: 'Vaccine due',
    trigger: '9 days and 2 days before a vaccine on the passport is due, at 10:00.',
    channels: ['push', 'sms', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawly://pets/{{pet_id}}/passport',
    inbox: 'sense',
    en: {
      title: '{{vaccine}} in {{days}} days',
      body: '{{pet}} · {{vet_short}} is free {{date}}. Tap to book a visit.',
      sms: 'Pawly: {{vaccine}} for {{pet}} is due {{due_date}}. {{vet_short}} is free {{date}}. Book: {{short_link}}',
    },
    bn: {
      title: '{{days}} দিন পর {{vaccine}}',
      body: '{{pet}} · {{date}}-এ {{vet_short}}-এর সময় খালি আছে। বুক করতে ট্যাপ করুন।',
      sms: 'Pawly: {{due_date}} {{pet}}-এর {{vaccine}}। ভিজিট বুক করুন: {{short_link}}',
    },
  },
  {
    id: 'parent.booking-confirmed',
    app: P,
    group: 'Bookings',
    name: 'Booking confirmed',
    trigger: 'A clinic visit or chat consult is paid and confirmed.',
    channels: ['push', 'sms', 'email', 'inbox'],
    priority: 'high',
    quiet: 'now',
    link: 'pawly://bookings/{{booking_id}}',
    inbox: 'booking',
    email: 'parent.booking-clinic',
    samples: { time: ['10:30', '১০:৩০'] },
    en: {
      title: 'Visit booked with {{vet_short}}',
      body: '{{pet}} · {{date}}, {{time}} at {{clinic}}.',
      sms: 'Pawly: Booked. {{pet}} sees {{vet}} on {{date}} at {{time}}, {{clinic}}. Paid Tk {{amount}}. Booking {{booking_id}}.',
    },
    bn: {
      title: '{{vet_short}}-এর সাথে ভিজিট',
      body: 'বুক হয়েছে: {{pet}}, {{date}} {{time}}, {{clinic}}।',
      sms: 'Pawly: বুকিং নিশ্চিত। {{pet}}, {{date}} {{time}}, {{clinic}}। পরিশোধ ৳{{amount}}। বুকিং {{booking_id}}',
    },
  },
  {
    id: 'parent.booking-reminder',
    app: P,
    group: 'Bookings',
    name: 'Visit reminder',
    trigger: 'At 19:00 the evening before a clinic visit, and at 09:00 on the day.',
    channels: ['push', 'sms'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawly://bookings/{{booking_id}}',
    samples: { time: ['10:30', '১০:৩০'] },
    en: {
      title: 'Tomorrow at {{time}}: {{pet}}’s visit',
      body: '{{vet_short}} at {{clinic}}. Leave the carrier out tonight.',
      sms: 'Pawly: Reminder: {{pet}} sees {{vet_short}} tomorrow at {{time}}, {{clinic}}. Directions: {{short_link}}',
    },
    bn: {
      title: 'আগামীকাল {{time}}-এ ভিজিট',
      body: '{{pet}} · {{clinic}}-এ {{vet_short}}। ক্যারিয়ার আজ রাতে বের করে রাখুন।',
      sms: 'Pawly: আগামীকাল {{time}}-এ {{clinic}}-এ {{pet}}-এর ভিজিট। পথ দেখুন: {{short_link}}',
    },
  },
  {
    id: 'parent.vet-ready',
    app: P,
    group: 'Vet care',
    name: 'Vet is ready',
    trigger: 'The vet opens the consult room. SMS only if the push isn’t opened within 2 minutes.',
    channels: ['push', 'sms', 'inbox'],
    priority: 'urgent',
    quiet: 'bypass',
    link: 'pawly://consults/{{booking_id}}/room',
    inbox: 'consult',
    en: {
      title: '{{vet_short}} is ready',
      body: '{{pet}}’s chat consult starts now. Tap to join.',
      sms: "Pawly: {{vet_short}} is ready for {{pet}}'s chat consult. Join now: {{short_link}}",
    },
    bn: {
      title: '{{vet_short}} প্রস্তুত',
      body: '{{pet}}-এর চ্যাট কনসাল্ট এখন শুরু। যোগ দিতে ট্যাপ করুন।',
      sms: 'Pawly: {{vet_short}} {{pet}}-এর চ্যাট কনসাল্টের জন্য প্রস্তুত। এখনই যোগ দিন: {{short_link}}',
    },
  },
  {
    id: 'parent.consult-message',
    app: P,
    group: 'Vet care',
    name: 'Vet message',
    trigger: 'The vet sends a message, photo or note outside the open consult screen.',
    channels: ['push', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawly://consults/{{booking_id}}',
    inbox: 'consult',
    en: { title: '{{vet}}', body: 'New message about {{pet}}.' },
    bn: { title: '{{vet}}', body: '{{pet}}-এর ব্যাপারে নতুন মেসেজ।' },
    note: 'Never put the message, a photo or a diagnosis in the preview: it shows on the lock screen. During a live consult it is sent at once.',
  },
  {
    id: 'parent.prescription-ready',
    app: P,
    group: 'Vet care',
    name: 'Prescription ready',
    trigger: 'The vet signs the prescription and care plan after a consult.',
    channels: ['push', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawly://pets/{{pet_id}}/prescriptions/{{rx_id}}',
    inbox: 'consult',
    en: { title: 'Prescription ready', body: '{{vet_short}} signed {{pet}}’s care plan. Open it in Pawly.' },
    bn: { title: 'প্রেসক্রিপশন তৈরি', body: '{{vet_short}} {{pet}}-এর কেয়ার প্ল্যানে সই করেছেন। Pawly-তে খুলে দেখুন।' },
  },
  {
    id: 'parent.order-accepted',
    app: P,
    group: 'Shop',
    name: 'Order accepted',
    trigger: 'The seller accepts the order (backend state New → Accepted).',
    channels: ['push', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawly://orders/{{order_id}}',
    inbox: 'order',
    en: { title: 'Order accepted', body: '{{seller}} is packing {{order_id}}.' },
    bn: { title: 'অর্ডার গ্রহণ হয়েছে', body: '{{seller}} {{order_id}} প্যাক করছে।' },
  },
  {
    id: 'parent.out-for-delivery',
    app: P,
    group: 'Shop',
    name: 'Out for delivery',
    trigger: 'Pawly Express picks the order up for delivery (Packed → Shipped).',
    channels: ['push', 'sms', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawly://orders/{{order_id}}/track',
    inbox: 'order',
    en: {
      title: 'Out for delivery',
      body: '{{courier}} is bringing {{order_id}} today, {{window}}.',
      sms: 'Pawly: {{order_id}} is out for delivery today, {{window}}. Rider: {{rider}}. Track: {{short_link}}',
    },
    bn: {
      title: 'ডেলিভারির পথে',
      body: '{{courier}} আজ {{window}}-এর মধ্যে {{order_id}} নিয়ে আসছে।',
      sms: 'Pawly: {{order_id}} আজ {{window}}-এর মধ্যে পৌঁছাবে। রাইডার: {{rider}}। ট্র্যাক করুন: {{short_link}}',
    },
    note: 'The server formats {{window}} with a plain hyphen, so the English SMS stays GSM-7.',
  },
  {
    id: 'parent.order-delivered',
    app: P,
    group: 'Shop',
    name: 'Delivered',
    trigger: 'The rider confirms delivery (Shipped → Delivered).',
    channels: ['push', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawly://orders/{{order_id}}/rate',
    inbox: 'order',
    en: { title: 'Delivered', body: '{{order_id}} has arrived. How was it? Tap to rate.' },
    bn: { title: 'ডেলিভারি হয়েছে', body: '{{order_id}} পৌঁছে গেছে। কেমন লাগল? রেটিং দিতে ট্যাপ করুন।' },
  },
  {
    id: 'parent.order-cancelled',
    app: P,
    group: 'Shop',
    name: 'Order cancelled',
    trigger: 'The seller declines or doesn’t accept within 30 minutes (New → Cancelled). Prepaid orders are refunded.',
    channels: ['push', 'sms', 'email', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawly://orders/{{order_id}}',
    inbox: 'payment',
    email: 'parent.refund-issued',
    samples: { order_id: ['PWL-20533', 'PWL-20533'], amount: ['1,150', '১,১৫০'] },
    en: {
      title: 'Order cancelled',
      body: '{{seller}} couldn’t accept {{order_id}}. ৳{{amount}} is going back to your {{method}}.',
      sms: "Pawly: {{order_id}} was cancelled: {{seller}} couldn't accept it. Tk {{amount}} goes back to your {{method}} within 3 working days.",
    },
    bn: {
      title: 'অর্ডার বাতিল হয়েছে',
      body: '{{seller}} {{order_id}} গ্রহণ করতে পারেনি। ৳{{amount}} আপনার {{method}}-এ ফেরত যাচ্ছে।',
      sms: 'Pawly: {{order_id}} বাতিল হয়েছে, {{seller}} গ্রহণ করতে পারেনি। ৳{{amount}} ৩ কর্মদিবসে আপনার {{method}}-এ ফেরত যাবে।',
    },
  },
  {
    id: 'parent.refund-sent',
    app: P,
    group: 'Shop',
    name: 'Refund sent',
    trigger: 'A refund is sent: an item out of stock, a cancelled booking or an approved return.',
    channels: ['push', 'email', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawly://orders/{{order_id}}',
    inbox: 'payment',
    email: 'parent.refund-issued',
    samples: { amount: ['1,950', '১,৯৫০'] },
    en: { title: 'Refund sent · ৳{{amount}}', body: 'For the {{item}} on {{order_id}}, back to your {{method}}.' },
    bn: { title: 'রিফান্ড পাঠানো হয়েছে · ৳{{amount}}', body: '{{order_id}}-এর {{item}}-এর টাকা আপনার {{method}}-এ ফেরত গেছে।' },
  },
  {
    id: 'parent.payment-failed',
    app: P,
    group: 'Membership',
    name: 'Payment failed',
    trigger: 'A Pet Plus renewal fails. Pet Plus stays on for a 3-day grace period (placeholder).',
    channels: ['push', 'sms', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawly://membership/payment',
    inbox: 'payment',
    samples: { amount: ['499', '৪৯৯'], date: ['Sat 16 Jan', 'শনি, ১৬ জানুয়ারি'] },
    en: {
      title: 'Payment didn’t go through',
      body: 'Your ৳{{amount}} Pet Plus renewal failed. Update {{method}} by {{date}} to keep Pet Plus.',
      sms: "Pawly: Your Tk {{amount}} Pet Plus renewal didn't go through and nothing was charged. Update your payment by {{date}}: {{short_link}}",
    },
    bn: {
      title: 'পেমেন্ট হয়নি',
      body: '৳{{amount}}-এর Pet Plus নবায়ন হয়নি। Pet Plus রাখতে {{date}}-এর মধ্যে {{method}} আপডেট করুন।',
      sms: 'Pawly: ৳{{amount}}-এর Pet Plus নবায়ন হয়নি, টাকা কাটা হয়নি। {{date}}-এর মধ্যে পেমেন্ট আপডেট করুন: {{short_link}}',
    },
  },
  {
    id: 'parent.trial-ending',
    app: P,
    group: 'Membership',
    name: 'Trial ending',
    trigger: 'Trial day 13 at 10:00 (Fri 11 Dec for a trial that ends Sun 13 Dec).',
    channels: ['push', 'email', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawly://membership',
    inbox: 'news',
    email: 'parent.trial-ending',
    samples: { date: ['Sun 13 Dec', 'রবি, ১৩ ডিসেম্বর'] },
    en: { title: 'Your free trial ends {{date}}', body: 'Keep Pet Plus for ৳499 a month, or stay on Free. Nothing is charged unless you choose.' },
    bn: { title: 'ফ্রি ট্রায়াল শেষ হবে {{date}}', body: 'মাসে ৳৪৯৯-এ Pet Plus রাখুন, নয়তো Free-তে থাকুন। আপনি না চাইলে টাকা কাটা হবে না।' },
  },

  /* ---------------- Pawly Vet ---------------- */
  {
    id: 'vet.booking-request',
    app: V,
    group: 'Bookings',
    name: 'New booking request',
    trigger: 'A pet parent books a clinic visit or follow-up. It confirms itself after 2 hours.',
    channels: ['push', 'sms', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawlyvet://requests/{{booking_id}}',
    inbox: 'booking',
    samples: { time: ['10:30', '১০:৩০'] },
    en: {
      title: 'New request · {{pet}}',
      body: 'Clinic visit {{date}}, {{time}} · {{parent}}. Reply within 2 hours.',
      sms: 'Pawly Vet: New request: {{pet}}, clinic visit {{date}} {{time}} ({{parent}}). Reply within 2 h or it auto-confirms: {{short_link}}',
    },
    bn: {
      title: 'নতুন অনুরোধ · {{pet}}',
      body: '{{date}}, {{time}}-এ ক্লিনিক ভিজিট · {{parent}}। ২ ঘণ্টার মধ্যে উত্তর দিন।',
      sms: 'Pawly Vet: নতুন অনুরোধ: {{pet}}, {{date}} {{time}}। ২ ঘণ্টায় উত্তর না দিলে নিশ্চিত হবে: {{short_link}}',
    },
    note: 'Follows the vet’s own quiet hours; the 2-hour window starts when the request is delivered (placeholder rule, KAN-95).',
  },
  {
    id: 'vet.consult-soon',
    app: V,
    group: 'Consults',
    name: 'Consult in 10 minutes',
    trigger: '10 minutes before a booked chat consult.',
    channels: ['push'],
    priority: 'high',
    quiet: 'bypass',
    link: 'pawlyvet://consults/{{booking_id}}',
    samples: { time: ['18:40', '১৮:৪০'] },
    en: { title: 'Consult in 10 minutes', body: '{{time}} · {{pet}} · chat with {{parent}}. The room opens 5 minutes early.' },
    bn: { title: '১০ মিনিট পর কনসাল্ট', body: '{{time}} · {{pet}} · {{parent}}-এর সাথে চ্যাট। রুম ৫ মিনিট আগে খুলবে।' },
    note: 'Only inside the vet’s own consult hours, so it never wakes anyone.',
  },
  {
    id: 'vet.payout-sent',
    app: V,
    group: 'Payouts',
    name: 'Payout sent',
    trigger: 'The Sunday payout is sent (balance at least ৳1,000, placeholder).',
    channels: ['push', 'email', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawlyvet://earnings',
    inbox: 'payment',
    email: 'vet.payout-sent',
    samples: { amount: ['9,520', '৯,৫২০'] },
    en: { title: 'Payout sent · ৳{{amount}}', body: 'To bKash merchant ••{{last4}}, for {{period}}.' },
    bn: { title: 'পেআউট পাঠানো হয়েছে · ৳{{amount}}', body: '{{period}}-এর জন্য, বিকাশ মার্চেন্ট ••{{last4}}-এ।' },
  },
  {
    id: 'vet.verified',
    app: V,
    group: 'Verification',
    name: 'Verified',
    trigger: 'Pawly’s team approves the BVC registration and documents.',
    channels: ['push', 'sms', 'email', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawlyvet://hours',
    inbox: 'security',
    email: 'vet.verified',
    en: {
      title: 'You’re verified',
      body: '{{bvc}} checks out. Set your hours to start taking bookings.',
      sms: "Pawly Vet: You're verified. {{bvc}} checks out and pet parents can now book you. Set your hours: {{short_link}}",
    },
    bn: {
      title: 'আপনি ভেরিফায়েড',
      body: '{{bvc}} যাচাই হয়েছে। বুকিং নিতে আপনার সময়সূচি ঠিক করুন।',
      sms: 'Pawly Vet: আপনি ভেরিফায়েড। {{bvc}} যাচাই হয়েছে। সময়সূচি ঠিক করুন: {{short_link}}',
    },
  },
  {
    id: 'vet.needs-changes',
    app: V,
    group: 'Verification',
    name: 'Needs changes',
    trigger: 'Pawly’s team sends the application back with what to fix.',
    channels: ['push', 'email', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawlyvet://verify',
    inbox: 'security',
    email: 'vet.needs-changes',
    en: { title: 'One thing to fix', body: 'Your {{doc}} photo is hard to read. Upload a clearer one to finish verification.' },
    bn: { title: 'একটি জিনিস ঠিক করতে হবে', body: 'আপনার {{doc}}-এর ছবি পড়া যাচ্ছে না। যাচাই শেষ করতে আরও পরিষ্কার ছবি দিন।' },
  },

  /* ---------------- Pawly Seller ---------------- */
  {
    id: 'seller.new-order',
    app: S,
    group: 'Orders',
    name: 'New order',
    trigger: 'A customer places an order. It is cancelled and refunded if not accepted within 30 minutes.',
    channels: ['push', 'sms', 'inbox'],
    priority: 'urgent',
    quiet: 'bypass',
    link: 'pawlyseller://orders/{{order_id}}',
    inbox: 'order',
    samples: { order_id: ['PWL-20517', 'PWL-20517'], amount: ['2,950', '২,৯৫০'] },
    en: {
      title: 'New order · ৳{{amount}}',
      body: '{{order_id}} · {{customer}}: {{items}}. Accept within 30 min.',
      sms: "Pawly Seller: New order {{order_id}}, Tk {{amount}} ({{payment}}). Accept within 30 min or it's cancelled: {{short_link}}",
    },
    bn: {
      title: 'নতুন অর্ডার · ৳{{amount}}',
      body: '{{order_id}} · {{customer}}: {{items}}। ৩০ মিনিটের মধ্যে গ্রহণ করুন।',
      sms: 'Pawly Seller: নতুন অর্ডার {{order_id}}, ৳{{amount}} ({{payment}})। ৩০ মিনিটে গ্রহণ না করলে বাতিল হবে: {{short_link}}',
    },
    note: 'Can’t be muted. SMS goes out when the push isn’t opened within 5 minutes, during shop hours.',
  },
  {
    id: 'seller.low-stock',
    app: S,
    group: 'Stock',
    name: 'Low stock',
    trigger: 'Stock drops to 3 or fewer (the seller can change the level).',
    channels: ['push', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawlyseller://products/{{product_id}}/stock',
    inbox: 'order',
    en: { title: 'Only {{stock}} left', body: '{{product}}. Restock to keep it in the shop.' },
    bn: { title: 'আর মাত্র {{stock}}টি আছে', body: '{{product}}। শপে রাখতে স্টক বাড়ান।' },
  },
  {
    id: 'seller.return-request',
    app: S,
    group: 'Orders',
    name: 'Return request',
    trigger: 'A customer asks to return an item within 7 days of delivery.',
    channels: ['push', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawlyseller://returns/{{order_id}}',
    inbox: 'order',
    samples: { order_id: ['PWL-20437', 'PWL-20437'], customer: ['Faisal A.', 'ফয়সাল আ.'], date: ['Mon 30 Nov', 'সোম, ৩০ নভেম্বর'] },
    en: { title: 'Return request · {{order_id}}', body: '{{customer}}: {{reason}}. Reply by {{date}}, or it’s accepted.' },
    bn: { title: 'রিটার্নের অনুরোধ · {{order_id}}', body: '{{customer}}: {{reason}}। {{date}}-এর মধ্যে উত্তর না দিলে গ্রহণ হবে।' },
  },
  {
    id: 'seller.payout-sent',
    app: S,
    group: 'Payouts',
    name: 'Payout sent',
    trigger: 'The Tuesday payout is sent (balance at least ৳500, placeholder).',
    channels: ['push', 'email', 'inbox'],
    priority: 'normal',
    quiet: 'hold',
    link: 'pawlyseller://payouts',
    inbox: 'payment',
    email: 'seller.payout-sent',
    samples: { amount: ['14,226', '১৪,২২৬'], last4: ['7741', '৭৭৪১'] },
    en: { title: 'Payout sent · ৳{{amount}}', body: 'To bKash merchant ••{{last4}}, for {{orders}} orders.' },
    bn: { title: 'পেআউট পাঠানো হয়েছে · ৳{{amount}}', body: '{{orders}}টি অর্ডারের জন্য, বিকাশ মার্চেন্ট ••{{last4}}-এ।' },
  },
  {
    id: 'seller.approved',
    app: S,
    group: 'Verification',
    name: 'Shop approved',
    trigger: 'Pawly’s team approves the trade licence, NID and payout account.',
    channels: ['push', 'sms', 'email', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawlyseller://products/new',
    inbox: 'security',
    email: 'seller.approved',
    en: {
      title: 'Your shop is live',
      body: '{{shop}} passed the checks. Add your first products.',
      sms: 'Pawly Seller: {{shop}} is live on Pawly. Add your first products: {{short_link}}',
    },
    bn: {
      title: 'আপনার শপ চালু হয়েছে',
      body: '{{shop}} সব যাচাই পেরিয়েছে। প্রথম পণ্যগুলো যোগ করুন।',
      sms: 'Pawly Seller: {{shop}} এখন Pawly-তে চালু। প্রথম পণ্য যোগ করুন: {{short_link}}',
    },
  },
  {
    id: 'seller.needs-changes',
    app: S,
    group: 'Verification',
    name: 'Needs changes',
    trigger: 'Pawly’s team sends the application back with what to fix.',
    channels: ['push', 'email', 'inbox'],
    priority: 'high',
    quiet: 'hold',
    link: 'pawlyseller://payout-account',
    inbox: 'security',
    email: 'seller.needs-changes',
    en: { title: 'One thing to fix', body: 'The name on your payout account doesn’t match your shop. Fix it to go live.' },
    bn: { title: 'একটি জিনিস ঠিক করতে হবে', body: 'পেআউট অ্যাকাউন্টের নাম আপনার শপের নামের সাথে মিলছে না। চালু করতে ঠিক করুন।' },
  },
];

/* ---------- counting ---------- */

const PAD: Record<Lang, string> = { en: 'x', bn: 'ক' };

function sampleFor(ev: MsgEvent, lang: Lang, worst: boolean) {
  const out: Record<string, string> = {};
  const i = lang === 'en' ? 0 : 1;
  const keys = new Set([...Object.keys(SAMPLES), ...Object.keys(ev.samples ?? {})]);
  for (const k of keys) {
    const v = (ev.samples?.[k] ?? SAMPLES[k])[i];
    const max = VAR_MAX[k];
    out[k] = worst && max && graphemes(v) < max ? v + PAD[lang].repeat(max - graphemes(v)) : v;
  }
  return out;
}

export const render = (ev: MsgEvent, lang: Lang, part: keyof Copy, worst = false) => {
  const tpl = ev[lang][part];
  return tpl ? fill(tpl, sampleFor(ev, lang, worst)) : '';
};

export type PushCheck = { text: string; chars: number; worst: number; budget: number; verdict: Verdict };
export type SmsCheck = { text: string; info: SmsInfo; worst: SmsInfo; budget: number; verdict: Verdict };

export function checkPush(ev: MsgEvent, lang: Lang, part: 'title' | 'body'): PushCheck | null {
  if (!ev[lang][part]) return null;
  const text = render(ev, lang, part);
  const chars = graphemes(text);
  const worst = graphemes(render(ev, lang, part, true));
  const budget = PUSH_BUDGET[lang][part];
  return { text, chars, worst, budget, verdict: verdict(chars <= budget, worst <= budget) };
}

export function checkSms(ev: MsgEvent, lang: Lang): SmsCheck | null {
  if (!ev[lang].sms) return null;
  const text = render(ev, lang, 'sms');
  const info = smsInfo(text);
  const worst = smsInfo(render(ev, lang, 'sms', true));
  const budget = SMS_BUDGET[lang].segments;
  // English SMS must also stay GSM-7: one stray curly quote doubles the cost.
  const ok = info.segments <= budget && (lang === 'bn' || info.encoding === 'GSM-7');
  const worstOk = worst.segments <= budget && (lang === 'bn' || worst.encoding === 'GSM-7');
  return { text, info, worst, budget, verdict: verdict(ok, worstOk) };
}

export const QUIET_LABEL: Record<Quiet, string> = {
  bypass: 'Delivered in quiet hours',
  hold: 'Held until quiet hours end',
  now: 'Sent at once (the user just acted)',
};

export const EVENT_APPS: App[] = ['Pawly', 'Pawly Vet', 'Pawly Seller'];

/** Catalogue rows for the providers story (JSON and CSV). */
export function catalogueRows() {
  const rows: Record<string, string | number>[] = [];
  for (const ev of EVENTS) {
    for (const lang of ['en', 'bn'] as const) {
      const c = ev[lang];
      const title = checkPush(ev, lang, 'title');
      const body = checkPush(ev, lang, 'body');
      const sms = checkSms(ev, lang);
      rows.push({
        id: ev.id,
        app: ev.app,
        group: ev.group,
        name: ev.name,
        language: lang,
        channels: ev.channels.join(' '),
        priority: ev.priority,
        quiet_hours: ev.quiet,
        deep_link: ev.link,
        inbox_category: ev.inbox ?? '',
        email_template: ev.email ?? '',
        trigger: ev.trigger,
        push_title: c.title ?? '',
        push_body: c.body ?? '',
        sms: c.sms ?? '',
        push_title_sample_chars: title?.chars ?? '',
        push_body_sample_chars: body?.chars ?? '',
        sms_encoding: sms?.info.encoding ?? '',
        sms_sample_units: sms?.info.units ?? '',
        sms_sample_parts: sms?.info.segments ?? '',
        sms_worst_parts: sms?.worst.segments ?? '',
        check: [title?.verdict, body?.verdict, sms?.verdict].filter(Boolean).join(' '),
        note: ev.note ?? '',
      });
    }
  }
  return rows;
}

export function toCsv(rows: Record<string, string | number>[]) {
  const cols = Object.keys(rows[0] ?? {});
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  // BOM so Excel opens the Bangla as UTF-8.
  return '﻿' + [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c] ?? '')).join(','))].join('\n');
}
