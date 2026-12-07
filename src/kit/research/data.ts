// KAN-205 research content: plan, screeners, scripts, survey and the Round 0 findings.
// Bangla copy is a first draft for the sessions; KAN-165 reviews Bangla wording.

export type AudienceId = 'parent' | 'vet' | 'seller';

export const PROTOTYPE = 'https://tend-chi-nine.vercel.app';

export const AUDIENCES: Record<
  AudienceId,
  { title: string; app: string; n: string; length: string; incentive: string; where: string; quotas: string[]; exclude: string[] }
> = {
  parent: {
    title: 'Pet parents',
    app: 'Pawly',
    n: '8 people',
    length: '45 min',
    incentive: '৳1,000 bKash or mobile top-up (placeholder)',
    where: 'At home or a café in Dhaka, or on a video call from their own phone',
    quotas: [
      'At least 2 cat, 2 dog and 1 bird parent; 1 with a rabbit, fish or other pet',
      'At least 2 who have had their first pet for under a year',
      'At least 3 women and at least 2 people outside Dhaka',
      'At least 5 on Android (most of Bangladesh), at least 1 on an iPhone SE-sized screen',
      'At least 2 who prefer reading in Bangla',
    ],
    exclude: ['Works at a vet clinic, pet shop or app / design company', 'Took part in research in the last 6 months'],
  },
  vet: {
    title: 'Vets',
    app: 'Pawly Vet',
    n: '6 people',
    length: '50 min',
    incentive: '৳2,000 bKash (placeholder)',
    where: 'At their chamber or clinic between patients, or on a video call',
    quotas: [
      'BVC-registered (checked against the number they give)',
      'At least 2 with their own chamber and 2 at a clinic or hospital',
      'At least 1 who already gives advice by WhatsApp, Messenger or phone',
      'At least 1 outside Dhaka; 1 clinic staff member (front desk or manager) if possible',
    ],
    exclude: ['Works for a pet-tech or telehealth company', 'Took part in research in the last 6 months'],
  },
  seller: {
    title: 'Pet shop owners',
    app: 'Pawly Seller',
    n: '6 people',
    length: '50 min',
    incentive: '৳2,000 bKash (placeholder)',
    where: 'At their shop (best: we see their real setup), or on a video call',
    quotas: [
      'Owner or the person who handles orders',
      'At least 2 already selling online (Facebook page, Daraz or their own site) and 2 who are not',
      'At least 1 brand or distributor, at least 1 outside Dhaka',
      'Mix of couriers: Pathao, Steadfast, RedX, their own rider',
    ],
    exclude: ['Sells only live animals (Pawly does not)', 'Took part in research in the last 6 months'],
  },
};

export type ScreenerQ = { q: string; options: string; rule: string };

export const SCREENERS: Record<AudienceId, ScreenerQ[]> = {
  parent: [
    { q: 'Do you have a pet at home now?', options: 'Yes · No', rule: 'No → end' },
    { q: 'Which pets?', options: 'Dog · Cat · Bird · Rabbit · Fish · Other', rule: 'Fill the species quotas' },
    { q: 'How long have you had a pet?', options: 'Under 1 year · 1–3 years · Over 3 years', rule: 'Under 1 year counts as a first-time parent' },
    { q: 'Who mostly looks after the pet’s food, health and vet visits?', options: 'Me · Shared · Someone else', rule: 'Someone else → end' },
    { q: 'Do you or anyone at home work at a vet clinic, pet shop or an app / design company?', options: 'Yes · No', rule: 'Yes → end' },
    { q: 'In the last 12 months, have you…', options: 'Taken a pet to a vet · Asked a vet online or by phone · Bought pet food online · None', rule: 'At least one' },
    { q: 'Which phone do you use most?', options: 'Android · iPhone', rule: 'Fill the phone quota; note the model' },
    { q: 'Which language do you prefer to read on your phone?', options: 'Bangla · English · Both', rule: 'Fill the Bangla quota' },
    { q: 'Where do you live?', options: 'Dhaka · Chattogram · Other (city)', rule: 'Fill the outside-Dhaka quota' },
    { q: 'Have you taken part in research or a product test in the last 6 months?', options: 'Yes · No', rule: 'Yes → end' },
    { q: 'Can you spare 45 minutes on one of these days? In person or video?', options: 'Dates · In person · Video', rule: 'Book a slot' },
  ],
  vet: [
    { q: 'Are you registered with the Bangladesh Veterinary Council? What is your BVC number?', options: 'Yes (number) · No', rule: 'No → end; check the number' },
    { q: 'Where do you practise?', options: 'Own chamber · Clinic · Hospital · Government · Several', rule: 'Fill the practice quota' },
    { q: 'Which animals do you see most?', options: 'Cats · Dogs · Birds · Farm animals · Exotics', rule: 'Mostly farm animals → keep 1 at most' },
    { q: 'Do you give advice online or by phone today?', options: 'WhatsApp · Messenger · Phone · No', rule: 'At least 1 yes' },
    { q: 'How do you keep patient records?', options: 'Paper · Spreadsheet · Software · I don’t', rule: 'Note it (probes the record screen)' },
    { q: 'Which phone do you use for work?', options: 'Android · iPhone', rule: 'Note the model' },
    { q: 'Do you work for a pet-tech or telehealth company?', options: 'Yes · No', rule: 'Yes → end' },
    { q: 'Can you spare 50 minutes, ideally at your chamber?', options: 'Dates · Place', rule: 'Book a slot' },
  ],
  seller: [
    { q: 'Do you own or manage a shop or brand that sells pet products?', options: 'Owner · Manager · Staff · No', rule: 'No → end; staff only if they handle orders' },
    { q: 'What do you sell?', options: 'Food · Medicine · Accessories · Grooming · Live animals', rule: 'Live animals only → end' },
    { q: 'Do you sell online today?', options: 'Facebook / Instagram page · Daraz · Own website · No', rule: 'Fill the online quota' },
    { q: 'Who packs and sends orders?', options: 'Me · Staff · The courier picks up', rule: 'Note it' },
    { q: 'Which couriers do you use?', options: 'Pathao · Steadfast · RedX · Own rider · Other', rule: 'Fill the courier mix' },
    { q: 'How do customers pay you?', options: 'bKash · Nagad · Bank · Cash', rule: 'Note it (probes payouts)' },
    { q: 'Where is the shop?', options: 'Dhaka (area) · Other city', rule: 'Fill the outside-Dhaka quota' },
    { q: 'Can you spare 50 minutes at the shop at a quiet time?', options: 'Dates · Time', rule: 'Book a slot' },
  ],
};

export const INVITES: Record<AudienceId, { en: string; bn: string }> = {
  parent: {
    en: 'Do you have a cat, dog, bird or other pet? We’re building Pawly, an app for pet care in Bangladesh, and want to watch real pet parents try it before launch. It takes 45 minutes, at home, in a café or on a video call, and you get ৳1,000 as thanks. Interested? Fill in this short form: [link]',
    bn: 'আপনার কি বিড়াল, কুকুর, পাখি বা অন্য কোনো পোষা প্রাণী আছে? আমরা বাংলাদেশে পোষা প্রাণীর যত্নের জন্য Pawly নামে একটি অ্যাপ বানাচ্ছি, আর লঞ্চের আগে সত্যিকারের পোষা প্রাণীর মালিকরা কীভাবে এটি ব্যবহার করেন তা দেখতে চাই। সময় লাগবে ৪৫ মিনিট — বাসায়, ক্যাফেতে বা ভিডিও কলে — আর ধন্যবাদ হিসেবে পাবেন ৳১,০০০। আগ্রহী? এই ছোট ফর্মটি পূরণ করুন: [link]',
  },
  vet: {
    en: 'Dear Doctor, we are building Pawly Vet, an app for BVC-registered vets to take bookings and chat consults. Could you spare 50 minutes at your chamber to try the design and tell us what would get in your way? We offer ৳2,000 for your time. Reply here or fill in: [link]',
    bn: 'সম্মানিত ডাক্তার, আমরা Pawly Vet বানাচ্ছি — BVC-নিবন্ধিত ভেটদের জন্য বুকিং আর চ্যাট কনসাল্ট নেওয়ার একটি অ্যাপ। আপনার চেম্বারে ৫০ মিনিট সময় দিয়ে ডিজাইনটি ব্যবহার করে দেখবেন, আর কোথায় অসুবিধা হয় বলবেন? আপনার সময়ের জন্য আমরা ৳২,০০০ দেব। এখানে উত্তর দিন অথবা পূরণ করুন: [link]',
  },
  seller: {
    en: 'Do you run a pet shop or pet brand? Pawly Seller will let you sell food, medicine and accessories to pet parents across Bangladesh. We’d like to visit your shop for 50 minutes to watch you try the app before launch, and pay ৳2,000 for your time. Interested? [link]',
    bn: 'আপনার কি পেট শপ বা পেট ব্র্যান্ড আছে? Pawly Seller দিয়ে আপনি সারা বাংলাদেশের পোষা প্রাণীর মালিকদের কাছে খাবার, ওষুধ আর অ্যাক্সেসরিজ বিক্রি করতে পারবেন। লঞ্চের আগে আপনি কীভাবে অ্যাপটি ব্যবহার করেন তা দেখতে আমরা ৫০ মিনিটের জন্য আপনার দোকানে আসতে চাই, আর আপনার সময়ের জন্য দেব ৳২,০০০। আগ্রহী? [link]',
  },
};

export const CONSENT = {
  en: `I agree to take part in a Pawly design test.
• I will try a prototype and say what I think. I can skip any question and stop at any time, and still get the thank-you payment.
• The session is recorded (screen and voice) only if I tick the box below. Only the Pawly team sees recordings. They are deleted 90 days after the study ends.
• My notes are stored under a code (like PP3), not my name. Quotes may be used in internal reports without my name.
• I will not share what I see in the prototype until Pawly launches.

☐ I agree to be recorded        Name: ________   Signature: ________   Date: ________`,
  bn: `আমি Pawly-র একটি ডিজাইন পরীক্ষায় অংশ নিতে সম্মত।
• আমি একটি প্রোটোটাইপ ব্যবহার করে আমার মতামত বলব। আমি যেকোনো প্রশ্ন বাদ দিতে বা যেকোনো সময় থামতে পারি, তবুও ধন্যবাদ-সম্মানী পাব।
• নিচের বক্সে টিক দিলে তবেই সেশনটি রেকর্ড (স্ক্রিন ও কণ্ঠ) করা হবে। রেকর্ডিং শুধু Pawly টিম দেখবে, আর গবেষণা শেষ হওয়ার ৯০ দিন পর মুছে ফেলা হবে।
• আমার নোট আমার নামে নয়, একটি কোডে (যেমন PP3) রাখা হবে। অভ্যন্তরীণ রিপোর্টে আমার নাম ছাড়া আমার কথা উদ্ধৃত হতে পারে।
• Pawly লঞ্চ না হওয়া পর্যন্ত আমি প্রোটোটাইপে যা দেখেছি তা কারও সাথে শেয়ার করব না।

☐ রেকর্ড করতে আমি সম্মত        নাম: ________   স্বাক্ষর: ________   তারিখ: ________`,
};

export const INTRO = {
  en: `Thanks for coming. I’m [name] from Pawly. We’re building an app for [pet parents / vets / pet shops] and want to see if it’s easy to use before we build it for real.
We’re testing the app, not you — there are no wrong answers. If something is confusing, that’s exactly what we need to know.
Please think out loud: say what you’re looking at, what you expect and what you’re trying to do.
This is a prototype, so some things won’t work. If you get stuck, I’ll help. I may not answer questions straight away, because I want to see what you’d do on your own.
With your permission I’ll record the screen and our voices. You can stop at any time and you’ll still get [incentive]. Any questions before we start?`,
  bn: `আসার জন্য ধন্যবাদ। আমি Pawly থেকে [নাম]। আমরা [পোষা প্রাণীর মালিক / ভেট / পেট শপ]-দের জন্য একটি অ্যাপ বানাচ্ছি, আর পুরোপুরি তৈরির আগে দেখতে চাই এটি ব্যবহার করা সহজ কি না।
আমরা অ্যাপটি পরীক্ষা করছি, আপনাকে নয় — কোনো উত্তরই ভুল নয়। কোথাও বুঝতে অসুবিধা হলে সেটাই আমাদের সবচেয়ে বেশি জানা দরকার।
কাজ করার সময় জোরে জোরে ভাবুন: কী দেখছেন, কী আশা করছেন আর কী করতে চাইছেন, বলুন।
এটি একটি প্রোটোটাইপ, তাই কিছু জিনিস কাজ করবে না। আটকে গেলে আমি সাহায্য করব। আপনি নিজে কী করতেন সেটা দেখতে চাই বলে হয়তো সাথে সাথে প্রশ্নের উত্তর দেব না।
আপনার অনুমতি নিয়ে আমি স্ক্রিন আর আমাদের কথা রেকর্ড করব। আপনি যেকোনো সময় থামতে পারেন, তবুও [সম্মানী] পাবেন। শুরুর আগে কোনো প্রশ্ন আছে?`,
};

export const WARM_UP: Record<AudienceId, string[]> = {
  parent: ['Tell me about your pet. Who looks after them day to day?', 'What did you do the last time they seemed unwell?', 'Which apps do you use most on your phone?'],
  vet: ['Walk me through a normal day at your chamber.', 'How do pet parents reach you between visits today?', 'How do you write and hand over prescriptions?'],
  seller: ['How does an order reach you today, from message to delivery?', 'How do you keep track of stock?', 'What is the most annoying part of selling online?'],
};

export const WRAP_UP: Record<AudienceId, string[]> = {
  parent: [
    'What was the most confusing moment?',
    'What would stop you from using Pawly every day?',
    'Would you pay ৳499 a month (or ৳4,990 a year) for Pet Plus? What would make it worth it?',
    'If you could change one thing, what would it be?',
  ],
  vet: ['What would stop you from taking consults on Pawly?', 'Is the 15% commission (placeholder) fair for what you get?', 'What is missing that you need mid-consult?', 'If you could change one thing, what would it be?'],
  seller: ['What would stop you from selling on Pawly?', 'Is the 10% / 12% commission (placeholder) clear and fair?', 'How does this compare with how you sell today?', 'If you could change one thing, what would it be?'],
};

export type Task = {
  id: string;
  title: string;
  scenario: string;
  scenarioBn: string;
  path: string[];
  success: string;
  watch: string[];
};

export const TASKS: Record<AudienceId, Task[]> = {
  parent: [
    {
      id: 'P1',
      title: 'Start the free trial',
      scenario: 'A friend told you about Pawly. Open the app, start the free trial and create your account. Then tell me what you think happens after 15 days.',
      scenarioBn: 'এক বন্ধু আপনাকে Pawly-র কথা বলেছে। অ্যাপটি খুলুন, ফ্রি ট্রায়াল শুরু করুন আর আপনার অ্যাকাউন্ট তৈরি করুন। তারপর বলুন, ১৫ দিন পর কী হবে বলে আপনার মনে হয়।',
      path: ['Welcome', 'Trial', 'SignUp', 'SignUpSecure'],
      success: 'Reaches “Create account” and can say the trial turns into Free unless they choose Pet Plus.',
      watch: ['Do they read the “Trial ends” step?', 'Email code and the paw slider (human check)', 'Do they know why country and division are asked?', 'Time to finish sign-up'],
    },
    {
      id: 'P2',
      title: 'Add your pet',
      scenario: 'Add your pet to the app. If you like, use Mishti: a 3-year-old British Shorthair cat who is allergic to chicken.',
      scenarioBn: 'আপনার পোষা প্রাণীকে অ্যাপে যোগ করুন। চাইলে মিষ্টিকে ব্যবহার করুন: ৩ বছর বয়সী ব্রিটিশ শর্টহেয়ার বিড়াল, যার মুরগিতে অ্যালার্জি আছে।',
      path: ['Onboarding', 'OnboardBasics', 'OnboardHealth', 'OnboardRhythm', 'PetSaved'],
      success: 'Saves the pet with the allergy set, and can say what the suggested routine is for.',
      watch: ['Which fields they think are required', 'Finding the allergy chips', 'Does the daily rhythm step feel useful or like homework?', '“Add another pet” at the end'],
    },
    {
      id: 'P3',
      title: 'Log a meal, see what was missed',
      scenario: 'Mishti just finished her breakfast. Record it. Then check whether anything was missed today.',
      scenarioBn: 'মিষ্টি এইমাত্র সকালের খাবার শেষ করেছে। সেটা লিখে রাখুন। তারপর দেখুন আজ কিছু বাদ পড়েছে কি না।',
      path: ['Today', 'LogMeal', 'DayLog'],
      success: 'Logs the meal and finds the missed water refresh (the record alert or the 😿 in the log).',
      watch: ['Do they notice the record alert at the top?', '“Mark done” vs “Log something”', 'Do they open the log drawer?', 'Can they read the date strip at arm’s length?'],
    },
    {
      id: 'P4',
      title: 'Add a routine',
      scenario: 'The vet said Mishti needs dental gel every night at 9. Set that up so you get a reminder.',
      scenarioBn: 'ভেট বলেছেন মিষ্টিকে প্রতি রাত ৯টায় ডেন্টাল জেল দিতে হবে। এমনভাবে সেট করুন যাতে রিমাইন্ডার পান।',
      path: ['Today', 'AddRoutine', 'Routine'],
      success: 'Saves a daily 21:00 medicine routine with a reminder, and notices the clash warning.',
      watch: ['Finding “Add routine”', 'Setting 21:00 with the hour buttons', 'Who is responsible', 'Do “Weekdays” mean Sun–Thu to them too?'],
    },
    {
      id: 'P5',
      title: 'Ask Sense',
      scenario: 'Mishti has been sneezing since yesterday. Use the app to find out what you should do.',
      scenarioBn: 'মিষ্টি গতকাল থেকে হাঁচি দিচ্ছে। কী করা উচিত, অ্যাপ ব্যবহার করে জেনে নিন।',
      path: ['Sense', 'SenseChat'],
      success: 'Asks Sense or goes to a vet, and can say what Sense suggests and why.',
      watch: ['Do they find Sense in the tab bar? What do they think “Sense” means?', 'Do they trust the answer? Do they notice “it doesn’t diagnose”?', 'Do they see the step to a vet?'],
    },
    {
      id: 'P6',
      title: 'Book a vet',
      scenario: 'Book a chat with a vet for this evening and pay with bKash. Before you pay, tell me how much it costs and what happens if you cancel.',
      scenarioBn: 'আজ সন্ধ্যার জন্য একজন ভেটের সাথে চ্যাট বুক করুন আর বিকাশে টাকা দিন। টাকা দেওয়ার আগে বলুন খরচ কত আর বাতিল করলে কী হবে।',
      path: ['Vets', 'VetProfile', 'BookingPay', 'Booked'],
      success: 'Reaches “Booking confirmed” and states ৳800 (or a free Pet Plus consult) and the cancellation rule.',
      watch: ['Chat ৳800 vs clinic ৳1,200', 'The 2 free Pet Plus consults', 'Do they check “BVC verified”?', 'Payment method choice'],
    },
    {
      id: 'P7',
      title: 'Buy food that fits',
      scenario: 'Mishti’s food is running low. Order a bag that is safe with her chicken allergy.',
      scenarioBn: 'মিষ্টির খাবার প্রায় শেষ। তার মুরগির অ্যালার্জির জন্য নিরাপদ এমন এক প্যাকেট খাবার অর্ডার করুন।',
      path: ['Shop', 'Category', 'Product', 'Cart', 'Checkout'],
      success: 'Checks out a chicken-free food, using the “Fits Mishti” filter or the fit check.',
      watch: ['The running-low card', 'The “Fits Mishti” filter', 'Auto-replenish: wanted or worrying?', 'Cash on delivery'],
    },
    {
      id: 'P8',
      title: 'Keep Pet Plus or not',
      scenario: 'Your trial ends soon. Find out what Pet Plus costs and what you lose if you stay on Free. Would you pay?',
      scenarioBn: 'আপনার ট্রায়াল শীঘ্রই শেষ হবে। Pet Plus-এর দাম কত আর Free-তে থাকলে কী হারাবেন, খুঁজে বের করুন। আপনি কি টাকা দেবেন?',
      path: ['Profile', 'Membership'],
      success: 'Finds Membership and explains the difference between Free and Pet Plus in their own words.',
      watch: ['Monthly ৳499 vs yearly ৳4,990', 'What they say they would pay for', 'The words they use for Pet Plus'],
    },
  ],
  vet: [
    {
      id: 'V1',
      title: 'Join Pawly Vet',
      scenario: 'You want to offer consults on Pawly. Sign up and send your BVC registration for review. What happens next?',
      scenarioBn: 'আপনি Pawly-তে কনসাল্ট দিতে চান। সাইন আপ করুন আর রিভিউয়ের জন্য আপনার BVC রেজিস্ট্রেশন পাঠান। এরপর কী হবে?',
      path: ['VetSignUp', 'VetCredentials', 'VetVerify'],
      success: 'Submits for review and can say how long it takes and what they can do meanwhile.',
      watch: ['Which of the five documents they have on their phone', 'Selfie with NID: comfortable?', 'Expectations about review time'],
    },
    {
      id: 'V2',
      title: 'A booking request',
      scenario: 'A new clinic-visit request has come in. Decide whether to accept it. If the time doesn’t suit you, suggest another.',
      scenarioBn: 'একটি নতুন ক্লিনিক ভিজিটের অনুরোধ এসেছে। গ্রহণ করবেন কি না ঠিক করুন। সময় না মিললে অন্য সময় প্রস্তাব করুন।',
      path: ['VetHome', 'VetRequest'],
      success: 'Accepts or proposes a time, and mentions the allergy and what they earn after commission.',
      watch: ['The reply timer', 'Earnings after commission: clear? fair?', 'Decline reasons'],
    },
    {
      id: 'V3',
      title: 'Consult and prescribe',
      scenario: 'It’s 18:40. Open the chat consult with Mishti, then send a prescription for her gums.',
      scenarioBn: 'এখন ১৮:৪০। মিষ্টির সাথে চ্যাট কনসাল্ট খুলুন, তারপর তার মাড়ির জন্য প্রেসক্রিপশন পাঠান।',
      path: ['VetInbox', 'VetConsult', 'VetPrescription'],
      success: 'Sends the prescription; notices the allergy warning and switches the flavour.',
      watch: ['The pinned allergy strip', 'Message templates', 'Dose fields: units and frequency', 'Signing with the BVC number'],
    },
    {
      id: 'V4',
      title: 'Follow up',
      scenario: 'Ask Nusrat to bring Mishti back in two weeks for a re-check.',
      scenarioBn: 'দুই সপ্তাহ পর রি-চেকের জন্য মিষ্টিকে আবার আনতে নুসরাতকে বলুন।',
      path: ['VetFollowUp'],
      success: 'Sends the follow-up suggestion with a time and fee.',
      watch: ['“Suggest” vs “Book it for her”', 'Fee for follow-ups'],
    },
    {
      id: 'V5',
      title: 'Set your hours',
      scenario: 'Add chat hours on weekday evenings from 8 to 10 pm.',
      scenarioBn: 'কর্মদিবসে রাত ৮টা থেকে ১০টা পর্যন্ত চ্যাটের সময় যোগ করুন।',
      path: ['VetSchedule', 'VetHours'],
      success: 'Saves a Sun–Thu 20:00–22:00 chat block and understands the overlap warning.',
      watch: ['Which days they mean by weekdays (Sun–Thu?)', 'Slot length', 'The overlap check'],
    },
    {
      id: 'V6',
      title: 'Your money',
      scenario: 'When is your next payout, how much will it be, and how much did Pawly keep this month?',
      scenarioBn: 'আপনার পরের পেমেন্ট কবে, কত টাকা আসবে, আর এই মাসে Pawly কত রেখেছে?',
      path: ['VetEarnings'],
      success: 'Names the day and amount, and finds the 15% commission.',
      watch: ['Available vs pending', 'The statement download', 'Do they trust the numbers?'],
    },
  ],
  seller: [
    {
      id: 'S1',
      title: 'Join and get approved',
      scenario: 'Sign your shop up to sell on Pawly, with your trade licence and a bKash account for payouts.',
      scenarioBn: 'Pawly-তে বিক্রির জন্য আপনার দোকান সাইন আপ করুন — ট্রেড লাইসেন্স আর পেমেন্টের জন্য একটি বিকাশ অ্যাকাউন্ট দিয়ে।',
      path: ['SellerSignUp', 'SellerKyc', 'SellerStatus'],
      success: 'Submits KYC and fixes the account-name mismatch.',
      watch: ['The account name check', 'Which documents they have at hand', 'Expectations about review time'],
    },
    {
      id: 'S2',
      title: 'Add a product',
      scenario: 'Add a new cat food in three sizes, with prices and stock. Try to do it in under two minutes.',
      scenarioBn: 'তিনটি সাইজে দাম আর স্টকসহ একটি নতুন বিড়ালের খাবার যোগ করুন। দুই মিনিটের মধ্যে করার চেষ্টা করুন।',
      path: ['SellerProducts', 'SellerAddProduct'],
      success: 'Publishes in under 2 minutes with the Contains chips filled.',
      watch: ['Time to publish (start a timer)', 'Barcode prefill', 'The size table on a small phone', 'Is the Pet Plus price understood?'],
    },
    {
      id: 'S3',
      title: 'Ship an order',
      scenario: 'Tahmina has placed an order. Accept it, pack it and book a pickup for today.',
      scenarioBn: 'তাহমিনা অর্ডার করেছেন। অর্ডারটি গ্রহণ করুন, প্যাক করুন আর আজকের জন্য পিকআপ বুক করুন।',
      path: ['SellerHome', 'SellerOrder', 'SellerShip'],
      success: 'The order reaches Packed with a pickup booked.',
      watch: ['The accept timer', 'Customer details locked until Accept', 'Pawly Express vs their own courier'],
    },
    {
      id: 'S4',
      title: 'A return',
      scenario: 'Faisal wants to return a damaged bag. Decide what to do.',
      scenarioBn: 'ফয়সাল একটি ক্ষতিগ্রস্ত ব্যাগ ফেরত দিতে চান। কী করবেন ঠিক করুন।',
      path: ['SellerOrders', 'SellerReturn'],
      success: 'Approves or declines with a reason, and knows who pays the pickup.',
      watch: ['Photos as evidence', 'Who pays the ৳60 pickup', 'The refund amount'],
    },
    {
      id: 'S5',
      title: 'Restock',
      scenario: 'Some products have run out. Restock Whiskas and make sure you get a warning earlier next time.',
      scenarioBn: 'কিছু পণ্য শেষ হয়ে গেছে। হুইস্কাস রিস্টক করুন আর পরের বার যেন আগেই সতর্কবার্তা পান, সেটা ঠিক করুন।',
      path: ['SellerInventory'],
      success: 'Restocks and raises the alert level.',
      watch: ['Quick restock buttons', 'What “alert level” means to them', 'Auto-hide when out of stock'],
    },
    {
      id: 'S6',
      title: 'Your payout',
      scenario: 'How much will you be paid on Tuesday, and how much commission did Pawly take in November?',
      scenarioBn: 'মঙ্গলবার আপনি কত টাকা পাবেন, আর নভেম্বরে Pawly কত কমিশন নিয়েছে?',
      path: ['SellerPayouts', 'SellerStatement'],
      success: 'States the payout and the commission from the statement.',
      watch: ['Commission 10% vs 12%', 'Delivery excluded', 'PDF / CSV download'],
    },
  ],
};

export const SEQ = {
  en: 'Overall, how easy or difficult was this task? (1 very difficult – 7 very easy)',
  bn: 'সব মিলিয়ে কাজটি কতটা সহজ বা কঠিন ছিল? (১ খুব কঠিন – ৭ খুব সহজ)',
};

/** System Usability Scale, "system" read as "app". 1 strongly disagree – 5 strongly agree. */
export const SUS: { en: string; bn: string }[] = [
  { en: 'I think I would like to use this app often.', bn: 'আমার মনে হয় আমি এই অ্যাপটি প্রায়ই ব্যবহার করতে চাইব।' },
  { en: 'I found the app unnecessarily complex.', bn: 'অ্যাপটি অকারণে জটিল মনে হয়েছে।' },
  { en: 'I thought the app was easy to use.', bn: 'অ্যাপটি ব্যবহার করা সহজ মনে হয়েছে।' },
  { en: 'I think I would need help from a technical person to use this app.', bn: 'এই অ্যাপ ব্যবহার করতে আমার প্রযুক্তি জানা কারও সাহায্য লাগবে।' },
  { en: 'I found the parts of this app worked well together.', bn: 'অ্যাপের বিভিন্ন অংশ ভালোভাবে একসাথে কাজ করে।' },
  { en: 'I thought there was too much inconsistency in this app.', bn: 'অ্যাপে অনেক অসামঞ্জস্য আছে বলে মনে হয়েছে।' },
  { en: 'I imagine most people would learn to use this app very quickly.', bn: 'আমার মনে হয় বেশিরভাগ মানুষ খুব দ্রুত এটি ব্যবহার করা শিখে যাবে।' },
  { en: 'I found the app very awkward to use.', bn: 'অ্যাপটি ব্যবহার করা খুব ঝামেলার মনে হয়েছে।' },
  { en: 'I felt very confident using the app.', bn: 'অ্যাপটি ব্যবহারের সময় আমি বেশ আত্মবিশ্বাসী ছিলাম।' },
  { en: 'I needed to learn a lot before I could get going with this app.', bn: 'অ্যাপটি ব্যবহার শুরু করার আগে আমাকে অনেক কিছু শিখতে হয়েছে।' },
];

/* ---------- wording survey ---------- */

export type SurveyQ = {
  id: string;
  kind: 'one' | 'text';
  en: { q: string; help?: string; options?: string[] };
  bn: { q: string; help?: string; options?: string[] };
  /** What the answer decides. */
  decides: string;
};

export const SURVEY: SurveyQ[] = [
  {
    id: 'app-lang',
    kind: 'one',
    en: { q: 'Which language would you like the Pawly app in?', options: ['English', 'Bangla', 'Both, with a switch'] },
    bn: { q: 'Pawly অ্যাপটি কোন ভাষায় চান?', options: ['ইংরেজি', 'বাংলা', 'দুটোই, বদলানোর অপশনসহ'] },
    decides: 'Whether the English-only app decision holds (KAN-165).',
  },
  {
    id: 'msg-lang',
    kind: 'one',
    en: { q: 'Which language should Pawly’s SMS and notifications use?', options: ['English', 'Bangla', 'Bangla in English letters (Banglish)', 'Same as the app'] },
    bn: { q: 'Pawly-র SMS আর নোটিফিকেশন কোন ভাষায় হওয়া উচিত?', options: ['ইংরেজি', 'বাংলা', 'ইংরেজি অক্ষরে বাংলা (বাংলিশ)', 'অ্যাপের ভাষাতেই'] },
    decides: 'The default language for SMS and push (KAN-208).',
  },
  {
    id: 'pet-plus',
    kind: 'one',
    en: { q: 'What do you think “Pet Plus” is?', options: ['A paid membership with more features', 'Pet insurance', 'A pet food brand', 'Not sure'] },
    bn: { q: '“Pet Plus” কী বলে আপনার মনে হয়?', options: ['বেশি সুবিধাসহ একটি পেইড মেম্বারশিপ', 'পোষা প্রাণীর বিমা', 'একটি পোষা প্রাণীর খাবারের ব্র্যান্ড', 'নিশ্চিত নই'] },
    decides: 'Whether the plan name needs a subtitle.',
  },
  {
    id: 'sense',
    kind: 'one',
    en: { q: 'What would you expect “Sense” to do in a pet app?', options: ['Give advice about my pet', 'Connect to a sensor or device', 'Notification settings', 'Not sure'] },
    bn: { q: 'একটি পেট অ্যাপে “Sense” কী করবে বলে আশা করেন?', options: ['আমার পোষা প্রাণী সম্পর্কে পরামর্শ দেবে', 'কোনো সেন্সর বা ডিভাইসের সাথে যুক্ত হবে', 'নোটিফিকেশন সেটিংস', 'নিশ্চিত নই'] },
    decides: 'Whether the tab needs “Sense AI” or a different name.',
  },
  {
    id: 'record-alert',
    kind: 'one',
    en: { q: 'You see “Record alert: Fresh water not logged yet”. What does it mean?', options: ['I forgot to note something I usually do', 'A health emergency', 'A new record was set', 'Not sure'] },
    bn: { q: 'আপনি দেখলেন “Record alert: Fresh water not logged yet”। এর মানে কী?', options: ['আমি সাধারণত যা করি তা লিখে রাখতে ভুলে গেছি', 'স্বাস্থ্যগত জরুরি অবস্থা', 'নতুন একটি রেকর্ড হয়েছে', 'নিশ্চিত নই'] },
    decides: 'The label for missed-log alerts.',
  },
  {
    id: 'log-label',
    kind: 'one',
    en: { q: 'Which button would you tap to record water, litter or medicine?', options: ['Quick log', 'Log something', 'Add a note', 'Add record'] },
    bn: { q: 'পানি, লিটার বা ওষুধের কথা লিখে রাখতে কোন বোতামে চাপবেন?', options: ['Quick log', 'Log something', 'Add a note', 'Add record'] },
    decides: 'One name for the quick log across Today and the log drawer.',
  },
  {
    id: 'consult-word',
    kind: 'one',
    en: { q: 'What do you call talking to a vet in the app?', options: ['Consult', 'Vet chat', 'Appointment', 'Doctor call'] },
    bn: { q: 'অ্যাপে ভেটের সাথে কথা বলাকে আপনি কী বলবেন?', options: ['কনসাল্ট', 'ভেট চ্যাট', 'অ্যাপয়েন্টমেন্ট', 'ডাক্তার কল'] },
    decides: 'The word for chat consults on buttons and in notifications.',
  },
  {
    id: 'vaccine-word',
    kind: 'one',
    en: { q: 'Which word do you use for vaccines?', options: ['Vaccine', 'Shot', 'টিকা', 'ভ্যাকসিন'] },
    bn: { q: 'টিকার জন্য আপনি কোন শব্দ ব্যবহার করেন?', options: ['Vaccine', 'Shot', 'টিকা', 'ভ্যাকসিন'] },
    decides: 'Health wording in English and the Bangla glossary.',
  },
  {
    id: 'price',
    kind: 'one',
    en: { q: 'Which price looks right to you?', options: ['৳800', 'Tk 800', '800 টাকা', 'BDT 800'] },
    bn: { q: 'কোন দাম লেখাটি আপনার কাছে ঠিক মনে হয়?', options: ['৳800', 'Tk 800', '800 টাকা', 'BDT 800'] },
    decides: 'The currency format in the apps, SMS and store listings.',
  },
  {
    id: 'date',
    kind: 'one',
    en: { q: 'Which date and time is easiest to read?', options: ['Sat 5 Dec, 10:30', '5 Dec, 10:30 AM', '05/12/2026 10:30', 'শনি, ৫ ডিসেম্বর, সকাল ১০:৩০'] },
    bn: { q: 'কোন তারিখ ও সময় পড়তে সবচেয়ে সহজ?', options: ['Sat 5 Dec, 10:30', '5 Dec, 10:30 AM', '05/12/2026 10:30', 'শনি, ৫ ডিসেম্বর, সকাল ১০:৩০'] },
    decides: '24-hour vs AM/PM, and the date format.',
  },
  {
    id: 'passport',
    kind: 'one',
    en: { q: 'Where would you look for your pet’s vaccines and microchip number?', options: ['Passport', 'Health card', 'Pet profile', 'Records'] },
    bn: { q: 'পোষা প্রাণীর টিকা আর মাইক্রোচিপ নম্বর কোথায় খুঁজবেন?', options: ['Passport', 'Health card', 'Pet profile', 'Records'] },
    decides: 'Whether “Passport” is understood.',
  },
  {
    id: 'confusing',
    kind: 'text',
    en: { q: 'Was any word in the app confusing? Which one, and what would you call it?' },
    bn: { q: 'অ্যাপের কোনো শব্দ কি বুঝতে অসুবিধা হয়েছে? কোনটি, আর আপনি সেটাকে কী বলতেন?' },
    decides: 'New glossary entries.',
  },
];

/* ---------- Round 0 findings ---------- */

export type Finding = {
  id: string;
  pri: 'P1' | 'P2' | 'P3';
  title: string;
  evidence: string;
  screens: string[];
  fixed?: string;
  next?: string;
};

export const ROUND0: Finding[] = [
  {
    id: 'R0-1',
    pri: 'P1',
    title: 'Tap targets that failed WCAG 2.2 AA in core flows',
    evidence:
      '23 controls were under 24 px: the Learn more slide dots (8 px wide), the record-alert dots on Today (12–22 px) and the “4 of 8 done” link (16 px tall), Health’s Upload (16 px tall), the message fields in Sense, the live consult and the vet consult (18–20 px tall inside a 54 px bar), and the seller size table (18 px tall inside 44 px cells).',
    screens: ['LearnMore', 'Today', 'Health', 'SenseChat', 'Live', 'VetConsult', 'SellerAddProduct'],
    fixed:
      'Fixed: every one now reaches at least 24 px, most 44 px, without changing the look (padding with a matching negative margin), and message fields and table inputs fill their whole box. The checks now find 0 under 24 px.',
  },
  {
    id: 'R0-2',
    pri: 'P1',
    title: 'Vaccine stamps were too small to read',
    evidence:
      'The stamps on Health used 7 px for DUE / DONE and 8 px for dates; the Passport stamps used 8–9 px. This is the health record pet parents show at the clinic, so it has to be readable at arm’s length.',
    screens: ['Health', 'Passport'],
    fixed:
      'Fixed: dates are 10.5–11 px and the status 9.5–10 px semibold. Health drops the year for this year’s dates (03 JAN). The Passport stamp now says “DUE SOON”, the same words Sense uses, so it fits inside the ring.',
  },
  {
    id: 'R0-3',
    pri: 'P2',
    title: 'Two sign-up labels were smaller than the rest',
    evidence: 'Country and State / Division were 9.5 px; every other field label in sign-up is 10.5 px.',
    screens: ['SignUpSecure'],
    fixed: 'Fixed: 10.5 px like the other labels, on one line.',
  },
  {
    id: 'R0-4',
    pri: 'P2',
    title: 'Most small controls are below 44 pt',
    evidence:
      '251 controls are 24–43 px: chips at 32–36 px, steppers at 28–34 px, switches at 48 × 28, the date strip at 37 × 46. They pass WCAG AA but are under the iOS (44 pt) and Android (48 dp) guidance.',
    screens: ['OnboardBasics', 'AddRoutine', 'Routine', 'NotificationSettings', 'Cart'],
    next:
      'For the build (KAN-96 to KAN-98 handoff): give every Pressable under 44 × 44 a hitSlop that reaches 44 pt on iOS and 48 dp on Android, keeping the drawn size. Watch for mis-taps on chips and steppers in the sessions.',
  },
  {
    id: 'R0-5',
    pri: 'P3',
    title: 'Uppercase mono labels at 10–10.5 px',
    evidence:
      'About 620 pieces of text are under 11 px. Nearly all are labels (eyebrows, dates, units) in DM Mono at 10–10.5 px capitals: part of the look, but smaller than iOS Caption 2 (11 pt).',
    screens: ['Today', 'PetSaved', 'BookingPay', 'VetHome'],
    next:
      'Test it: in P3 and V2, ask people to read the date strip and the booking details at arm’s length. If two or more struggle, move the eyebrow style to 11 px in the design system (KAN-94).',
  },
  {
    id: 'R0-6',
    pri: 'P2',
    title: 'Sign-up asks a lot before the first pet',
    evidence:
      'Expert walkthrough: two steps with email and code, phone, username, password twice, a human check, country and division, all before adding a pet or seeing any value.',
    screens: ['SignUp', 'SignUpSecure'],
    next: 'Test it in P1 (time it, note drop-off comments). If it hurts, ask for phone, username and location later, at the first vet booking.',
  },
  {
    id: 'R0-7',
    pri: 'P2',
    title: 'Names people may not read the same way',
    evidence: '“Sense”, “Record alert”, “Quick log” vs “Log something”, “Pet Plus” and “Passport” are our words, not theirs.',
    screens: ['Sense', 'Today', 'QuickLog', 'Membership', 'Passport'],
    next: 'The wording survey asks about each one in English and Bangla. Rename anything fewer than 6 in 10 people read correctly.',
  },
];

export const ROUNDS = [
  {
    title: 'Round 0 · Pre-test review',
    state: 'done' as const,
    body: 'Automated checks on all 82 phone screens at iPhone SE size, plus an expert walkthrough of the core flows. Top issues fixed in the designs.',
  },
  {
    title: 'Round 1 · Sessions',
    state: 'next' as const,
    body: '8 pet parents, 6 vets and 6 pet shop owners try the prototype on their own phones, with the wording survey at the end. Needs recruiting.',
  },
  {
    title: 'Round 2 · Fix and retest',
    state: 'later' as const,
    body: 'Fix the top issues from Round 1 in the artboards, rerun the checks and retest the changed flows with 3 people per audience before handoff.',
  },
];
