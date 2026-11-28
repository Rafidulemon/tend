// Screen registry for the prototype: flows, per-screen demo notes and the guided tour.

export type Bar = 'dark' | 'light';

export type ScreenMeta = {
  name: string;
  title: string;
  /** Status-bar icon colour: dark icons on light screens, light icons on dark/photo screens. */
  bar: Bar;
  summary: string;
  tryThis: string[];
};

export type Flow = { id: string; title: string; blurb: string; screens: string[] };

export type TourStep = { screen: string; title: string; caption: string };

export const toSlug = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const S = (name: string, title: string, bar: Bar, summary: string, tryThis: string[]): ScreenMeta => ({
  name,
  title,
  bar,
  summary,
  tryThis,
});

export const SCREEN_LIST: ScreenMeta[] = [
  // Welcome & onboarding
  S('Welcome', 'Welcome', 'light', 'First impression: a warm photo, the brand and an English / বাংলা switch from the very first screen.', ['Tap “Create account”', 'The EN / বাংলা chip shows the app is Bangla-ready']),
  S('SignUp', 'Create account', 'dark', 'Phone-first sign-up with a fixed +880 prefix — the way most Bangladeshi apps onboard people.', ['Tap “Send code” to continue']),
  S('Onboarding', 'Species', 'dark', 'Step 1 of 4 — who are we caring for? Photo tiles for every common pet.', ['Tap different species: the selection and button label update', 'Continue with a cat']),
  S('OnboardBasics', 'Basics', 'dark', 'Name, breed and birthday. Sense (lilac always means AI) detects the breed from the photo.', ['Switch Female / Male — the spay label adapts', 'Toggle “Spayed”']),
  S('OnboardHealth', 'Health', 'dark', 'Weight, allergies and a scanned vaccine card — Sense reads the stamps for you.', ['Use − / + on the weight', 'Toggle allergy chips']),
  S('OnboardRoutine', 'Routine', 'dark', 'Sense drafts a daily routine for a 3-year-old indoor British Shorthair, and the household splits the tasks.', ['Turn reminders on and off — the counter updates', 'Tap “Looks good — create passport”']),
  S('Passport', 'Pet passport', 'dark', 'Identity, microchip, vitals and vaccine “stamps” in one shareable passport a vet can trust.', ['The Rabies stamp is due in 9 days', '“Share with a vet” opens the vet list']),
  // Daily care
  S('Today', 'Today · day ring', 'dark', 'Home. A 24-hour care ring shows what’s done, what’s next and what’s later in one glance.', ['“Mark done” opens the meal log', 'Tap Mishti’s photo for her passport', 'The bell opens the inbox; Nusrat’s photo opens her profile']),
  S('LogMeal', 'Log a meal', 'light', 'Two-tap meal logging. Portions feed the shop’s “running low” estimate.', ['Change the portion with − / +', 'Pick how much she ate', 'Save']),
  S('Notifications', 'Inbox', 'dark', 'One inbox for care reminders, Sense insights, vet notes, orders and household activity.', ['Unread items have a marigold dot', 'A missed walk is flagged in persimmon']),
  S('Routine', 'Routine editor', 'dark', 'The weekly routine, with an owner for every task — Nusrat or Arif.', ['Toggle reminders', 'The 21:00 dental gel task came from the vet consult']),
  S('Journal', 'Journal', 'dark', 'Activity history and trends: litter rhythm, weight and meals, shared with the household.', ['Open “Health records”']),
  S('Health', 'Health records', 'dark', 'Last check-up, vaccines, current medication and documents.', ['“Book” on the rabies row opens booking']),
  S('MyPets', 'Your pets', 'dark', 'Every pet in the household and what’s next for each one.', ['“Add a pet” restarts onboarding']),
  // Sense & vet care
  S('Sense', 'Sense · AI care', 'dark', 'Sense, the AI. It always explains why it suggests something and offers one clear next step.', ['“Book Sat 6 Dec” opens the vet’s calendar', 'Tap a question chip to chat']),
  S('SenseChat', 'Sense · ask', 'dark', 'Ask anything. Answers are grounded in the pet’s passport and journal — including local food questions.', ['Read the answer to “What about ilish?”', '“Ask a vet” hands off to a real vet']),
  S('Vets', 'Find a vet', 'dark', 'Vets live now or later. Video consults are included in Plus; clinic visits are priced in ৳.', ['“Start video consult”', 'Tap a vet to open their profile']),
  S('VetProfile', 'Vet profile · booking', 'light', 'Clinic or video, date and time — and the price in ৳ before you confirm.', ['Switch Video / Clinic — the price changes', 'Pick a date and time — the button follows']),
  S('Booked', 'Booking confirmed', 'dark', 'A ticket, reminders and a “before you go” checklist.', ['“Done” returns to Today']),
  S('WaitingRoom', 'Waiting room', 'light', 'Pre-call check: camera on the pet, what’s shared with the vet, and tips.', ['“Join consult”']),
  S('Live', 'Live consult', 'light', 'Live video with the vet. Their notes appear as they talk and can go straight into the routine.', ['“Add to Mishti’s routine”', 'End the call (red button) for the summary']),
  S('ConsultSummary', 'Consult summary', 'dark', 'After the call: diagnosis, plan, the prescribed product and a re-check.', ['“Order gel” adds it to the bag']),
  // Shop
  S('Shop', 'Shop', 'dark', 'A shop that knows the pet: running-low alerts from the meal log and picks that fit her profile.', ['“Reorder” opens the food', 'Categories open the listing']),
  S('Category', 'Category · cat food', 'dark', 'A “Fits Mishti” filter hides anything with chicken — her allergy.', ['Toggle “Fits Mishti”']),
  S('Product', 'Product · fit check', 'light', 'A fit check against her passport, and auto-replenish timed to her journal.', ['Change size — price, days per bag and interval update', 'Toggle auto-replenish']),
  S('Cart', 'Bag', 'dark', 'Member prices, auto-replenish and Plus savings.', ['Change quantities — totals recompute']),
  S('Checkout', 'Checkout', 'dark', 'Delivery slot and payment: bKash, Nagad, card or cash on delivery.', ['Pick a payment method — the pay button follows']),
  S('OrderTracking', 'Order tracking', 'dark', 'Live order status, the courier and the next auto-delivery.', ['“Done” returns to Today']),
  // Account
  S('Profile', 'Profile', 'dark', 'Household, pets, membership, payment methods and language.', ['Open Notifications or Membership']),
  S('NotificationSettings', 'Notification settings', 'dark', 'Fine-grained notifications with quiet hours.', ['Flip switches and channels']),
  S('Membership', 'Membership', 'light', 'Plans in ৳, monthly or yearly.', ['Switch Monthly / Yearly', 'Pick a plan — the call to action updates']),
];

export const SCREENS: Record<string, ScreenMeta> = Object.fromEntries(SCREEN_LIST.map((m) => [m.name, m]));
export const ORDER = SCREEN_LIST.map((m) => m.name);
export const bySlug: Record<string, string> = Object.fromEntries(ORDER.map((n) => [toSlug(n), n]));

export const FLOWS: Flow[] = [
  { id: 'onboarding', title: 'Welcome & onboarding', blurb: 'From first launch to a finished pet passport in four steps, with Sense filling in the hard parts.', screens: ['Welcome', 'SignUp', 'Onboarding', 'OnboardBasics', 'OnboardHealth', 'OnboardRoutine', 'Passport'] },
  { id: 'care', title: 'Daily care', blurb: 'The day ring, logging, reminders, routines and records — shared by everyone in the household.', screens: ['Today', 'LogMeal', 'Notifications', 'Routine', 'Journal', 'Health', 'MyPets'] },
  { id: 'vet', title: 'Sense AI & vet care', blurb: 'AI guidance that explains itself, then real vets — booked in clinic or live on video.', screens: ['Sense', 'SenseChat', 'Vets', 'VetProfile', 'Booked', 'WaitingRoom', 'Live', 'ConsultSummary'] },
  { id: 'shop', title: 'Shop', blurb: 'Food, medicine and accessories that fit the pet — paid with bKash, Nagad, card or cash.', screens: ['Shop', 'Category', 'Product', 'Cart', 'Checkout', 'OrderTracking'] },
  { id: 'account', title: 'Account & membership', blurb: 'Household, settings and the subscription that unlocks vets and Sense.', screens: ['Profile', 'NotificationSettings', 'Membership'] },
];

export const flowOf = (name: string) => FLOWS.find((f) => f.screens.includes(name));

export const TOUR: TourStep[] = [
  { screen: 'Welcome', title: 'Meet Nusrat', caption: 'Nusrat lives in Dhanmondi with Mishti the cat, Lalu the beagle and Tia the budgie. Tend opens in English or বাংলা.' },
  { screen: 'SignUp', title: 'Phone-first sign-up', caption: 'A +880 number and a one-time code — no passwords to remember.' },
  { screen: 'Onboarding', title: 'Who are we caring for?', caption: 'Pick a species. Try tapping a few — the selection and the button update.' },
  { screen: 'OnboardBasics', title: 'Sense reads the photo', caption: 'Lilac always means AI: Sense suggests the breed from Mishti’s photo.' },
  { screen: 'OnboardHealth', title: 'Scan the vaccine card', caption: 'Instead of typing dates, Nusrat photographs the card and Sense reads the stamps.' },
  { screen: 'OnboardRoutine', title: 'A routine, drafted for her', caption: 'Feeding, litter and play times for a 3-year-old indoor British Shorthair — split between Nusrat and Arif.' },
  { screen: 'Passport', title: 'Her passport', caption: 'Everything a vet needs, in one place. Note the rabies booster: due in 9 days.' },
  { screen: 'Today', title: 'Every day is a ring', caption: '4 of 7 tasks done, dinner is next at 18:30. One glance, no feed to scroll.' },
  { screen: 'LogMeal', title: 'Two-tap logging', caption: 'Portions feed the shop’s running-low estimate later on.' },
  { screen: 'Notifications', title: 'One calm inbox', caption: 'Reminders, Sense, vet notes, orders and what Arif logged — together.' },
  { screen: 'Sense', title: 'Sense spots what’s due', caption: 'The rabies booster is coming up, Dr. Farhana has Saturday free, and Sense explains why it’s asking.' },
  { screen: 'SenseChat', title: 'Ask anything', caption: 'Grounded in her passport and journal — even “What about ilish?”.' },
  { screen: 'VetProfile', title: 'Book the clinic visit', caption: 'Pick the type, date and time. The price is shown in ৳ before confirming.' },
  { screen: 'Booked', title: 'Booked', caption: 'A ticket, reminders on Friday and Saturday, and a checklist for the day.' },
  { screen: 'Vets', title: 'Meanwhile: her gums look red', caption: 'A video consult is included in Plus. Dr. Farhana is live in about 3 minutes.' },
  { screen: 'WaitingRoom', title: 'Ready to join', caption: 'Camera on Mishti; her passport and journal are shared with the vet automatically.' },
  { screen: 'Live', title: 'Live with the vet', caption: 'Notes appear as they talk. One tap adds the dental gel to her routine.' },
  { screen: 'ConsultSummary', title: 'The plan, written down', caption: 'Diagnosis, plan, a re-check date — and the prescribed gel at member price.' },
  { screen: 'Cart', title: 'Into the bag', caption: 'Plus prices and auto-replenish on her food. Quantities recompute live.' },
  { screen: 'Checkout', title: 'Pay the local way', caption: 'bKash, Nagad, card or cash on delivery. The pay button follows the choice.' },
  { screen: 'OrderTracking', title: 'On its way', caption: 'Tend Express is on the way, and the next auto-delivery is already scheduled.' },
  { screen: 'Shop', title: 'A shop that knows her', caption: 'Running low on food? Tend noticed from the meal log. Picks fit her profile.' },
  { screen: 'Product', title: 'Fit check', caption: 'Adult formula, chicken-free, and how long a bag lasts at her portion. Try changing the size.' },
  { screen: 'Membership', title: 'One membership', caption: 'Live vets, Sense and member prices — ৳499 a month or ৳4,990 a year.' },
];
