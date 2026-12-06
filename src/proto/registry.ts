// Screen registry for the Pawly prototype: flows, per-screen demo notes and the guided tour.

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
  // Welcome, free trial & account
  S('Welcome', 'Welcome', 'light', 'The single onboarding screen: start the 15-day free trial, learn more first, or log in.', ['Tap “Start 15-day free trial”', '“Learn more” opens the detailed tour', '“Log in” is for returning users']),
  S('LearnMore', 'Learn more', 'dark', 'The detailed learning onboarding — five slides on what Pawly does.', ['Tap Next through the slides', '“Skip” jumps to the free trial']),
  S('Trial', 'Free trial · subscription', 'light', 'Shown right after tapping free trial: 15 days with every feature unlocked, then the plan you pick.', ['Switch the plan and billing period', '“Start free trial” creates the account']),
  S('SignUp', 'Sign up · account', 'dark', 'Step 1 of 2: email with a one-time code, phone number and username — or continue with Google.', ['Tap “Send OTP” to reveal the code boxes', '“Continue” goes to step 2']),
  S('SignUpSecure', 'Sign up · security & location', 'dark', 'Step 2 of 2: password and confirmation, a captcha, and country + state — required for vet services.', ['Toggle password visibility', 'Complete the captcha', '“Create account”']),
  S('Login', 'Log in', 'dark', 'Returning users: Google (optional), or email / username and password.', ['“Log in” opens the dashboard']),
  // Add a pet
  S('Onboarding', 'Add a pet · category', 'dark', 'Pet creation, step 1 of 3 — pick from all pet categories.', ['Tap different categories: the selection and button update']),
  S('OnboardBasics', 'Add a pet · basics', 'dark', 'Step 2 of 3 — name and breed are required; age, photo, gender and weight are optional.', ['Pick a gender', 'Adjust age and weight']),
  S('OnboardHealth', 'Add a pet · health', 'dark', 'Step 3 of 3 — vaccines, injuries, diseases, allergies and a note. Sense reads the vaccine card.', ['Toggle allergy chips', '“Save Mishti”']),
  S('PetSaved', 'Pet saved', 'dark', 'After saving: a passport preview, with “Add another pet” right at the bottom.', ['“Add another pet” restarts pet creation', '“Go to dashboard”']),
  S('Passport', 'Pet passport', 'dark', 'Identity, microchip, vitals and vaccine “stamps” in one shareable passport.', ['The Rabies stamp is due in 9 days', '“Share with a vet” opens the vet list']),
  // Daily care
  S('Today', 'Dashboard · today', 'dark', 'The homepage: pick a date to see its record, record alerts, the day ring, a big “Add routine” button and the log drawer.', ['Tap a past day in the date strip — the record changes', '“Add routine” is impossible to miss', 'Tap the log drawer at the bottom']),
  S('DayLog', 'Log drawer', 'light', 'Every time log of the day. Missed entries get a 😿 and a “Log now” button.', ['“Log now” on the missed water refresh', '“+ Add routine”']),
  S('AddRoutine', 'Add routine', 'dark', 'Type, time, repeat, reminder and who’s responsible — or add one of Sense’s suggestions.', ['Pick a type and repeat days', 'Add a Sense suggestion', '“Save routine”']),
  S('LogMeal', 'Log a meal', 'light', 'Two-tap meal logging. Portions feed the shop’s “running low” estimate.', ['Change the portion with − / +', 'Pick how much she ate']),
  S('Notifications', 'Inbox · record alerts', 'dark', 'Record alerts on top, then reminders, Sense insights, vet notes, orders and household activity.', ['The missed water refresh leads the list']),
  S('Routine', 'Routine editor', 'dark', 'The weekly routine, with an owner for every task — Nusrat or Arif.', ['Toggle reminders']),
  S('Journal', 'Journal', 'dark', 'Activity history and trends: litter rhythm, weight and meals, shared with the household.', ['Open “Health records”']),
  S('Health', 'Health records', 'dark', 'Last check-up, vaccines, current medication and documents.', ['“Book” on the rabies row opens booking']),
  S('MyPets', 'Your pets', 'dark', 'Every pet in the household and what’s next for each one.', ['“Add a pet” restarts pet creation']),
  // Sense & vet care
  S('Sense', 'Sense · AI care', 'dark', 'Sense, the AI. It always explains why it suggests something and offers one clear next step.', ['“Book Sat 6 Dec” opens the vet’s calendar', 'Tap a question chip to chat']),
  S('SenseChat', 'Sense · ask', 'dark', 'Answers grounded in the pet’s passport and journal — including local food questions.', ['Read the answer to “What about ilish?”']),
  S('Vets', 'Find a vet', 'dark', 'Vets live now or later. Video consults are included in Plus; clinic visits are priced in ৳.', ['“Start video consult”', 'Tap a vet to open their profile']),
  S('VetProfile', 'Vet profile · booking', 'light', 'Clinic or video, date and time — and the price in ৳ before you confirm.', ['Switch Video / Clinic — the price changes', 'Pick a date and time']),
  S('Booked', 'Booking confirmed', 'dark', 'A ticket, reminders and a “before you go” checklist.', ['“Done” returns to the dashboard']),
  S('WaitingRoom', 'Waiting room', 'light', 'Pre-call check: camera on the pet, what’s shared with the vet, and tips.', ['“Join consult”']),
  S('Live', 'Live consult', 'light', 'Live video with the vet. Their notes appear as they talk and can go straight into the routine.', ['End the call (red button) for the summary']),
  S('ConsultSummary', 'Consult summary', 'dark', 'After the call: diagnosis, plan, the prescribed product and a re-check.', ['“Order gel” adds it to the bag']),
  // Shop
  S('Shop', 'Shop', 'dark', 'A shop that knows the pet: running-low alerts from the meal log and picks that fit her profile.', ['“Reorder” opens the food']),
  S('Category', 'Category · cat food', 'dark', 'A “Fits Mishti” filter hides anything with chicken — her allergy.', ['Toggle “Fits Mishti”']),
  S('Product', 'Product · fit check', 'light', 'A fit check against her passport, and auto-replenish timed to her journal.', ['Change size — price and days per bag update']),
  S('Cart', 'Bag', 'dark', 'Member prices, auto-replenish and Plus savings.', ['Change quantities — totals recompute']),
  S('Checkout', 'Checkout', 'dark', 'Delivery slot and payment: bKash, Nagad, card or cash on delivery.', ['Pick a payment method — the pay button follows']),
  S('OrderTracking', 'Order tracking', 'dark', 'Live order status, the Pawly Express courier and the next auto-delivery.', ['“Done” returns to the dashboard']),
  // Account
  S('Profile', 'Profile', 'dark', 'Household, pets, membership, payment methods, region and currency.', ['Open Notifications or Membership']),
  S('NotificationSettings', 'Notification settings', 'dark', 'Fine-grained notifications with quiet hours.', ['Flip switches and channels']),
  S('Membership', 'Membership', 'light', 'Plans in ৳ after the 15-day trial — monthly or yearly.', ['Switch Monthly / Yearly', 'Pick a plan']),
];

export const SCREENS: Record<string, ScreenMeta> = Object.fromEntries(SCREEN_LIST.map((m) => [m.name, m]));
export const ORDER = SCREEN_LIST.map((m) => m.name);
export const bySlug: Record<string, string> = Object.fromEntries(ORDER.map((n) => [toSlug(n), n]));

export const FLOWS: Flow[] = [
  { id: 'welcome', title: 'Welcome, free trial & account', blurb: 'One welcome screen, an optional learning tour, a 15-day free trial with everything unlocked, then sign-up or log-in.', screens: ['Welcome', 'LearnMore', 'Trial', 'SignUp', 'SignUpSecure', 'Login'] },
  { id: 'pet', title: 'Add a pet', blurb: 'Every pet category, then basics and health info in two short screens — and “Add another” as soon as one is saved.', screens: ['Onboarding', 'OnboardBasics', 'OnboardHealth', 'PetSaved', 'Passport'] },
  { id: 'care', title: 'Daily care', blurb: 'A dashboard with date-based records, record alerts, a big “Add routine” button and a daily log drawer.', screens: ['Today', 'DayLog', 'AddRoutine', 'LogMeal', 'Notifications', 'Routine', 'Journal', 'Health', 'MyPets'] },
  { id: 'vet', title: 'Sense AI & vet care', blurb: 'AI guidance that explains itself, then real vets — booked in clinic or live on video.', screens: ['Sense', 'SenseChat', 'Vets', 'VetProfile', 'Booked', 'WaitingRoom', 'Live', 'ConsultSummary'] },
  { id: 'shop', title: 'Shop', blurb: 'Food, medicine and accessories that fit the pet — paid with bKash, Nagad, card or cash.', screens: ['Shop', 'Category', 'Product', 'Cart', 'Checkout', 'OrderTracking'] },
  { id: 'account', title: 'Account & membership', blurb: 'Household, settings and the subscription that unlocks vets and Sense.', screens: ['Profile', 'NotificationSettings', 'Membership'] },
];

export const flowOf = (name: string) => FLOWS.find((f) => f.screens.includes(name));

export const TOUR: TourStep[] = [
  { screen: 'Welcome', title: 'Meet Nusrat', caption: 'Nusrat lives in Dhanmondi with Mishti the cat, Lalu the beagle and Tia the budgie. Pawly opens with one welcome screen.' },
  { screen: 'LearnMore', title: 'Learn more first', caption: 'A five-slide tour of what Pawly does — routines, health records, Sense, vets and the shop.' },
  { screen: 'Trial', title: '15 days, everything unlocked', caption: 'Tapping the free trial opens the subscription page: no payment today, and a reminder before the trial ends.' },
  { screen: 'SignUp', title: 'Create the account', caption: 'Email with a one-time code, phone number and username — or continue with Google.' },
  { screen: 'SignUpSecure', title: 'Security & location', caption: 'Password, a captcha, and country + division — needed to match her with vets nearby.' },
  { screen: 'Onboarding', title: 'Every kind of pet', caption: 'Pet creation starts with all pet categories. Try tapping a few.' },
  { screen: 'OnboardBasics', title: 'Just the basics', caption: 'Only name and breed are required. Age, photo, gender and weight are optional.' },
  { screen: 'OnboardHealth', title: 'Health info', caption: 'Vaccines, injuries, diseases, allergies and a note. Sense reads the vaccine card for her.' },
  { screen: 'PetSaved', title: 'Mishti is all set', caption: 'Right after saving, “Add another pet” waits at the bottom — or go straight to the dashboard.' },
  { screen: 'Today', title: 'The dashboard', caption: 'Pick a date to see that day’s record, catch the missed water refresh, and add a routine from the big button.' },
  { screen: 'DayLog', title: 'The day’s log', caption: 'Every logged moment of the day in one drawer. Missed entries get a 😿 and a “Log now”.' },
  { screen: 'AddRoutine', title: 'Add a routine', caption: 'Type, time, repeat days, reminder and who’s responsible — or one tap on a Sense suggestion.' },
  { screen: 'Notifications', title: 'Record alerts', caption: 'Missed records rise to the top of the inbox, above reminders, vet notes and orders.' },
  { screen: 'Sense', title: 'Sense spots what’s due', caption: 'The rabies booster is coming up, Dr. Farhana has Saturday free, and Sense explains why it’s asking.' },
  { screen: 'VetProfile', title: 'Book the clinic visit', caption: 'Pick the type, date and time. The price is shown in ৳ before confirming.' },
  { screen: 'Booked', title: 'Booked', caption: 'A ticket, reminders on Friday and Saturday, and a checklist for the day.' },
  { screen: 'Vets', title: 'Meanwhile: her gums look red', caption: 'A video consult is included in Plus. Dr. Farhana is live in about 3 minutes.' },
  { screen: 'WaitingRoom', title: 'Ready to join', caption: 'Camera on Mishti; her passport and journal are shared with the vet automatically.' },
  { screen: 'Live', title: 'Live with the vet', caption: 'Notes appear as they talk. One tap adds the dental gel to her routine.' },
  { screen: 'ConsultSummary', title: 'The plan, written down', caption: 'Diagnosis, plan, a re-check date — and the prescribed gel at member price.' },
  { screen: 'Cart', title: 'Into the bag', caption: 'Plus prices and auto-replenish on her food. Quantities recompute live.' },
  { screen: 'Checkout', title: 'Pay the local way', caption: 'bKash, Nagad, card or cash on delivery. The pay button follows the choice.' },
  { screen: 'OrderTracking', title: 'On its way', caption: 'Pawly Express is on the way, and the next auto-delivery is already scheduled.' },
  { screen: 'Membership', title: 'After the trial', caption: 'Live vets, Sense and member prices — ৳499 a month or ৳4,990 a year once the 15 days are up.' },
];
