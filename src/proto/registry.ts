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

/** Which phone app a flow belongs to: the Pawly pet-parent app (KAN-96), Pawly Vet (KAN-97) or Pawly Seller (KAN-98). */
export type App = 'parent' | 'vet' | 'seller' | 'admin' | 'vetweb' | 'web';

export type Flow = { id: string; title: string; blurb: string; screens: string[]; app?: App };

export const APPS: Record<App, { title: string; blurb: string; desktop?: boolean; web?: boolean; host?: string }> = {
  parent: { title: 'Pawly', blurb: 'The pet-parent app for iOS and Android.' },
  vet: { title: 'Pawly Vet', blurb: 'The separate app for BVC-verified vets and clinic staff.' },
  seller: { title: 'Pawly Seller', blurb: 'The app for pet shops and brands that sell through the Pawly shop.' },
  admin: { title: 'Pawly Admin', blurb: 'The web panel for Pawly’s operations, finance and support teams. Desktop first.', desktop: true, host: 'admin.pawly.app' },
  vetweb: { title: 'Pawly Vet web', blurb: 'The vet and clinic web panel for the desk: hours, patients, live consults and profile.', desktop: true, host: 'vet.pawly.app' },
  web: { title: 'Pawly website', blurb: 'The public website at pawly.app (KAN-100): every page on desktop, tablet and phone, in English and Bangla.', web: true, host: 'pawly.app' },
};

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
  S('Trial', 'Free trial · subscription', 'light', 'Shown right after tapping free trial: 15 days of Pet Plus with everything unlocked, then Free unless you pick Pet Plus.', ['Switch Monthly / Yearly', 'Pick Free or Pet Plus: the “Trial ends” step updates', '“Start free trial” creates the account']),
  S('SignUp', 'Sign up · account', 'dark', 'Step 1 of 2: email with a one-time code, phone number and username — or continue with Google.', ['Tap “Send OTP” to reveal the code boxes', '“Continue” goes to step 2']),
  S('SignUpSecure', 'Sign up · security & location', 'dark', 'Step 2 of 2: password and confirmation, a captcha, and country + state — required for vet services.', ['Toggle password visibility', 'Slide the paw (human check)', '“Create account”']),
  S('Login', 'Log in', 'dark', 'Returning users: Google (optional), or email / username and password.', ['“Log in” opens the dashboard']),
  // Add a pet
  S('Onboarding', 'Add a pet · category', 'dark', 'Pet creation, step 1 of 4 — who are you caring for? Every pet category.', ['Tap different categories: the selection and button update']),
  S('OnboardBasics', 'Add a pet · basics', 'dark', 'Step 2 of 4 — name and breed are required; age, photo, gender and weight are optional.', ['Pick a gender', 'Adjust age and weight']),
  S('OnboardHealth', 'Add a pet · health', 'dark', 'Step 3 of 4 — vaccines, injuries, diseases, allergies and a note. Sense reads the vaccine card.', ['Toggle allergy chips', '“Next: daily rhythm”']),
  S('OnboardRhythm', 'Add a pet · daily rhythm', 'dark', 'Step 4 of 4 — Sense turns her basics into a first routine: breakfast, water, play, dinner and litter, each with a time, an on/off switch, who does it and a reminder.', ['Tap a time and nudge it ±15 min', 'Switch a routine off', 'Tap an avatar to swap Nusrat / Arif', '“Save Mishti”']),
  S('PetSaved', 'Pet saved', 'dark', 'After saving: a passport preview, with “Add another pet” right at the bottom.', ['“Add another pet” restarts pet creation', '“Go to dashboard”']),
  S('Passport', 'Pet passport', 'dark', 'Identity, microchip, vitals and vaccine “stamps” in one shareable passport.', ['The Rabies stamp is due in 9 days', '“Share with a vet” opens the vet list']),
  // Daily care
  S('Today', 'Dashboard · today', 'dark', 'The homepage: pick a date to see its record, record alerts, the day ring, a big “Add routine” button, “Log something” for everything that isn’t a meal, and the log drawer.', ['Tap a past day in the date strip — the record changes', '“Add routine” is impossible to miss', '“Log something” opens the quick log', 'Tap the log drawer at the bottom']),
  S('DayLog', 'Log drawer', 'light', 'Every time log of the day. Missed entries get a 😿 and a “Log now” button; “Log something else” opens the quick log.', ['“Log now” on the missed water refresh', '“Log something else”', '“Add routine”']),
  S('AddRoutine', 'Add routine', 'dark', 'Type, time, repeat, reminder and who’s responsible — or add one of Sense’s suggestions.', ['Pick a type and repeat days', 'Add a Sense suggestion', 'Set the time to 21:00 to see the clash with dental gel', '“Save routine”']),
  S('LogMeal', 'Log a meal', 'light', 'Two-tap meal logging. Portions feed the shop’s “running low” estimate.', ['Change the portion with − / +', 'Pick how much she ate']),
  S('QuickLog', 'Quick log', 'light', 'Everything that isn’t a meal: water, litter, walk or play, medicine, weight, symptoms and notes — in two taps.', ['Pick a log type — the details change', 'Litter → “Unusual” shows Sense’s photo tip', '“Log it” goes back to Today']),
  S('Notifications', 'Inbox · record alerts', 'dark', 'Record alerts on top, then reminders, Sense insights, vet notes, orders and household activity.', ['The missed water refresh leads the list']),
  S('Routine', 'Routine editor', 'dark', 'The weekly routine, with an owner for every task — Nusrat or Arif.', ['Toggle reminders', '“Add to routine” opens Add routine']),
  S('Journal', 'Journal', 'dark', 'Activity history, trends and predictions: litter rhythm, weight, meals and what Sense expects next.', ['Read what Sense expects — each has a why', '“Reorder” on the food prediction', 'Open “Health records”']),
  S('Health', 'Health records', 'dark', 'Last check-up, vaccines, current medication and documents.', ['“Book” on the rabies row opens booking']),
  S('MyPets', 'Your pets', 'dark', 'Every pet in the household and what’s next for each one.', ['“Add a pet” restarts pet creation']),
  // Sense & vet care
  S('Sense', 'Sense · AI care', 'dark', 'Sense, the AI. It always explains why it suggests something and offers one clear next step.', ['“Book Sat 5 Dec” opens the vet’s calendar', 'Tap a question chip to chat']),
  S('SenseChat', 'Sense · ask', 'dark', 'Answers grounded in the pet’s passport and journal — including local food questions.', ['Read the answer to “What about ilish?”']),
  S('Vets', 'Find a vet', 'dark', 'BVC-verified vets available now or later. Chat consults are ৳800 (two a month in Pet Plus); clinic visits are ৳1,200.', ['“Start chat consult”', 'Switch to the map', 'Tap a vet to open their profile']),
  S('VetsMap', 'Find a vet · map', 'dark', 'Verified vets near Dhanmondi on a map, with the list sliding up from the bottom.', ['Tap a pin', 'Tap the handle to see more of the list', 'Back to the list']),
  S('VetProfile', 'Vet profile · booking', 'light', 'Chat consult or clinic visit, date and time — and the price in ৳ before you continue.', ['Switch Chat / Clinic — the price changes', 'Pick a date and time', 'Tap “BVC verified”']),
  S('BookingPay', 'Review and pay', 'dark', 'The booking summary, the cancellation rule and payment with bKash, Nagad or card.', ['Pick a payment method', '“Pay ৳1,200”']),
  S('Booked', 'Booking confirmed', 'dark', 'Paid and confirmed: a ticket (৳1,200 with bKash), reminders and a “before you go” checklist.', ['“Done” returns to the dashboard']),
  S('WaitingRoom', 'Waiting room', 'dark', 'Before the chat opens: what’s shared with the vet, a connection check and what to have ready.', ['Switch a share on or off', '“Open chat” goes to the live chat']),
  S('Live', 'Live consult · chat', 'dark', 'Real-time chat with the vet: photos, files, typing and read receipts. The vet can offer to switch to video.', ['The paperclip attaches a photo or file', '“Add to Mishti’s routine” on the care plan', '“Join video” or “Not now” on the video offer', '“End” opens the summary']),
  S('LiveVideo', 'Live consult · video', 'light', 'When the vet switches to video: camera on the pet, her notes as she talks, and back to chat any time.', ['Back to chat', 'Add the gel to her routine from the live notes', 'End the consult (red button)']),
  S('ConsultSummary', 'Consult summary', 'dark', 'After the consult: diagnosis, plan, the prescription (PDF), the prescribed product and a follow-up to book.', ['“Order gel” adds it to the bag', '“Book follow-up”', '“How was Dr. Farhana?” opens the review']),
  S('ConsultReview', 'Rate the consult', 'dark', 'Stars, quick tags and an optional note for Dr. Farhana. Reviews show on her profile.', ['Pick a star rating', 'Tap a few tags', '“Send review”', 'In the Empty state, Send unlocks once you pick a star']),
  // Shop
  S('Shop', 'Shop', 'dark', 'A shop that knows the pet: running-low alerts from the meal log and picks that fit her profile.', ['“Reorder” opens the food']),
  S('Category', 'Category · cat food', 'dark', 'A “Fits Mishti” filter hides anything with chicken — her allergy.', ['Toggle “Fits Mishti”', 'Tap “Senior” — nothing fits her']),
  S('Product', 'Product · fit check', 'light', 'A fit check against her passport, and auto-replenish timed to her journal.', ['Change size — price and days per bag update']),
  S('Cart', 'Bag', 'dark', 'Member prices, auto-replenish and Pet Plus savings.', ['Change quantities — totals recompute']),
  S('Checkout', 'Checkout', 'dark', 'Delivery slot and payment: bKash, Nagad, card or cash on delivery.', ['Pick a payment method — the pay button follows']),
  S('OrderTracking', 'Order tracking', 'dark', 'Live order status, the Pawly Express courier and the next auto-delivery.', ['“Done” returns to the dashboard']),
  // Account
  S('Profile', 'Profile', 'dark', 'Household, pets, the Pet Plus trial, payment methods, region and currency.', ['Open Notifications or Membership']),
  S('NotificationSettings', 'Notification settings', 'dark', 'Fine-grained notifications with quiet hours.', ['Flip switches and channels']),
  S('Membership', 'Membership', 'light', 'Free or Pet Plus after the trial ends Sun 13 Dec — ৳499 a month or ৳4,990 a year.', ['Switch Monthly / Yearly', 'Pick Free or Pet Plus — the button and fine print follow']),
  // Pawly Vet app (KAN-97)
  S('VetSignUp', 'Vet · join', 'dark', 'Join Pawly Vet: name as on the BVC certificate, +880 mobile verified with an SMS code, and the email for statements.', ['Tap “Send code” — the code fills in and Continue unlocks', '“Continue” goes to your registration']),
  S('VetCredentials', 'Vet · registration', 'dark', 'BVC number, qualification and speciality, then five documents with their upload status: BVC certificate, DVM degree, NID front and back, and a selfie with the NID.', ['Tap “Take selfie” to watch it upload', '“Submit for review”']),
  S('VetVerify', 'Vet · verification', 'dark', 'Where the review stands. While it runs she can set fees, chambers and hours; her profile goes live on approval.', ['Read the checklist', 'Tap “Refresh status” for the approval', '“Set up your profile”']),
  S('VetHome', 'Vet · today', 'dark', 'Today at a glance: the consult starting now, new booking requests with a reply timer, today’s timeline, earnings and rating.', ['“Open room” for the 18:40 chat', '“Review request”', 'Tap the earnings card']),
  S('VetRequest', 'Vet · booking request', 'dark', 'Nusrat’s clinic-visit request for Mishti with the allergy, passport and what she earns after commission: accept, decline with a reason, or propose another time.', ['“Decline” opens the reasons', '“Propose another time”', '“Accept”']),
  S('VetPatients', 'Vet · patients', 'dark', 'Every pet she has seen, searchable, with what is due next.', ['Search a name or “985 112”', 'Tap “Follow-up due”', 'Open Mishti']),
  S('VetPatient', 'Vet · patient record', 'dark', 'The patient record, readable mid-consult: allergy, weight, vaccines, history and the last 7 days of logs.', ['Switch tabs', 'The allergy band never scrolls away', '“Prescribe” opens the prescription', '“Live chat” goes back to the consult']),
  S('VetSchedule', 'Vet · schedule', 'dark', 'Chamber and chat hours by week, leave days and her Cal.com link.', ['Read the week: booked slots are filled', '“Add block” opens the block editor', 'Open the chat block']),
  S('VetHours', 'Vet · edit hours', 'dark', 'One availability block: type, days, times, slot length and weekly repeat, with a live overlap check.', ['Switch to Chamber: the location appears', 'Set Start to 12:30 to see the overlap', '“Save block”']),
  S('VetInbox', 'Vet · consult inbox', 'dark', 'The 18:40 chat with Mishti now, booking requests with reply-by times, upcoming consults, follow-ups not booked and today’s past consults.', ['Open the 18:40 consult room', 'Filter to Requests or Follow-ups', '“Remind now” on Bella’s re-check']),
  S('VetConsult', 'Vet · live consult', 'dark', 'The live chat from the vet’s side, with the patient record pinned and quick actions to prescribe or offer video.', ['Tap the allergy strip for the record', '“Offer video” or Withdraw', 'Templates insert text', '“End” goes to the prescription']),
  S('VetPrescription', 'Vet · prescription', 'dark', 'The digital prescription: diagnosis, medicine from the list with an allergy check, dose and advice, signed with her BVC number.', ['Preview PDF', '“Send to Nusrat”', 'Error state: “Switch” to the fish flavour']),
  S('VetFollowUp', 'Vet · follow-up', 'dark', 'Suggest or book the re-check, choose the fee and schedule a check-in message.', ['Pick when, how and a time', 'Turn on “Book it for her”', '“Send suggestion”']),
  S('VetEarnings', 'Vet · earnings', 'dark', 'Available and pending money, the next Sunday payout to bKash ••482, November by week, every consult with its 15% commission, payout history and monthly statements.', ['“Request payout” opens the confirmation', 'Download the October statement', 'In the Error state, tap “Fix payout account”']),
  S('VetReviews', 'Vet · reviews', 'dark', 'Her ★ 4.9 across 312 reviews, what pet parents praise, and recent reviews she can answer publicly or report.', ['Filter by stars', '“Reply publicly” on Nusrat’s review', 'The flag reports a review']),
  S('VetAccount', 'Vet · account', 'dark', 'The Me tab: her verified card, plan and billing (prices to be set), payout account, reviews, clinic, consult settings, notifications, help and sign out.', ['Turn on auto-accept — the reply window greys out', 'Open Earnings or Reviews', 'Sign out asks first']),
  S('VetProfileEdit', 'Vet · edit profile', 'dark', 'Photo, locked BVC badge, fees checked live (৳300–৳5,000), chambers with a draggable map pin, speciality, experience, languages, about and Cal.com link.', ['Drag the map pin', 'Type 12000 as the clinic fee', '“Save changes”', 'The eye button opens the preview']),
  S('VetPublicProfile', 'Vet · public profile', 'light', 'Her profile exactly as pet parents see it, marked as a preview.', ['Switch Chat / Clinic — the times change', 'Tap Continue — booking is off in preview', '“Edit profile”']),
  S('VetClinic', 'Vet · clinic team', 'dark', 'Pawly Partner Clinic: vets and staff, what each role can see, and inviting someone new.', ['Invite staff — enter a number and pick a role', 'Read what each role can see', 'Open the clinic calendar']),
  S('VetClinicCalendar', 'Vet · clinic calendar', 'dark', 'The clinic’s day across vets: bookings, rooms and gaps.', ['Tap Mishti’s 10:30 booking', 'Filter to one vet', 'Switch the day (Friday is closed)']),
  // Pawly Seller app (KAN-98)
  S('SellerSignUp', 'Seller · join', 'dark', 'Sell on Pawly: the owner’s phone with a one-time code, business type, shop name, address and pickup area.', ['Change the number and resend', '“Continue” goes to KYC']),
  S('SellerKyc', 'Seller · KYC', 'dark', 'Trade licence, owner NID and the payout account (bKash, Nagad or bank), then submit for Pawly’s review.', ['Switch to Nagad or bank', 'Fix the account name', '“Submit for review”']),
  S('SellerStatus', 'Seller · application', 'dark', 'In review on Sun 4 Oct, what to prepare meanwhile, and the approval at 13:58.', ['“Refresh status”', '“Set up your store”']),
  S('SellerStore', 'Seller · store profile', 'dark', 'Store name, logo, address and pickup point, hours and holiday mode, delivery, returns, categories and contact.', ['Change Friday’s hours', 'Move the pickup pin', '“Save”']),
  S('SellerHome', 'Seller · today', 'dark', 'Sat 28 Nov, 17:45: Tahmina’s new order with its accept timer, today’s 7 orders and ৳18,640 sales, orders by the seven backend states, stock alerts, the Tue 1 Dec payout and the ★ 4.7 rating.', ['“Review and accept”', 'Tap a status', '“Restock in Inventory”']),
  S('SellerProducts', 'Seller · products', 'dark', 'All 10 products with photo, price, sizes, stock and status (Live, In review, Draft, Out of stock), searchable, needs-attention first.', ['Filter to Out of stock', 'Search “whiskas”', '“Add product”']),
  S('SellerAddProduct', 'Seller · add product', 'dark', 'A product in under two minutes: photos first, barcode prefill, category and pet chips, sizes with price, Pet Plus price and stock in one table, required Contains chips and a live “About 1 min left” line.', ['Tap Publish before Contains — it jumps there', 'Pick Fish to unlock Publish', 'In the Empty state, “Scan the barcode”']),
  S('SellerInventory', 'Seller · inventory', 'dark', 'Out of stock, running low and healthy products with quick restock, per-product alert levels, last restocked dates and auto-hide.', ['Restock Whiskas +12', 'Lower its alert level', 'Turn off “Hide when out of stock”']),
  S('SellerOrders', 'Seller · orders', 'dark', 'Orders by the backend states — New, Accepted, Packed, Shipped, Delivered, Cancelled, Returned — with a legend of the flow and payment and time on every row.', ['Tap a status filter', 'Open Tahmina’s new order (14 min left)', 'Open Faisal’s return request']),
  S('SellerOrder', 'Seller · order detail', 'dark', 'Tahmina’s new order: items, what the shop earns after the 10% placeholder commission, customer details that unlock on Accept, and the five-step status with the next action.', ['“Accept order”, tick the checklist, “Mark as packed”', '“Can’t fulfil all of it?” ships the rest', '“Arrange delivery”']),
  S('SellerShip', 'Seller · arrange delivery', 'dark', 'Book a Pawly Express pickup (slot, bike or van, pickup code for the rider) or print an A6 label with the order QR for Pathao, Steadfast or RedX.', ['Pick a slot, “Book pickup”', 'Switch to own courier and tap Scan', 'Error state: Retry shows today is full']),
  S('SellerReturn', 'Seller · return request', 'dark', 'A return within 7 days: damaged bag, 2 photos, who pays the pickup, the refund, then approve, decline or ask support.', ['“Approve return”, then “The bag is back”', '“Decline” opens the reasons', 'Error state: retry the photos']),
  S('SellerPayouts', 'Seller · payouts', 'dark', 'Available and pending money, the next Tuesday payout to bKash ••7741, November so far, payout history and links to the statement and reports.', ['“Request payout” opens the confirmation', '“See all 7 payouts”', 'In the Error state, tap “Fix payout account”']),
  S('SellerStatement', 'Seller · commission statement', 'dark', 'November’s statement: items paid, refunds, 10% / 12% commission (placeholder), delivery excluded, gateway fees paid by Pawly, net and every order line. October is final.', ['Switch to October', 'Download the PDF or CSV']),
  S('SellerReports', 'Seller · sales reports', 'dark', 'Sales by day for 7 days, 30 days or the month, with orders, average order, net, top products, repeat customers, returns rate and Pet Plus share.', ['Switch the period', '“Restock” on Whiskas']),
  S('SellerPromotions', 'Seller · promotions', 'dark', 'Discounts and promo codes the shop pays for: running, scheduled and ended, with a sheet to create one and a preview of what buyers and Pet Plus members pay.', ['“New promotion”: switch the type and watch the preview', 'Pick Donut Bed to see the clash', 'Pause Winter warmers']),
  S('SellerReviews', 'Seller · reviews', 'dark', 'Store ★ 4.7 across 186 reviews, ratings per product, and recent reviews to answer publicly or report.', ['Tap a product to filter', '“Reply publicly” on Nusrat’s review', 'The flag reports a review']),
  S('SellerNotifications', 'Seller · notifications', 'dark', 'New orders with the accept timer, returns, stock alerts, payouts, reviews and approvals in one inbox.', ['Open the new order PWL-20517', 'Filter to Stock', '“Mark all read”']),
  S('SellerAccount', 'Seller · account', 'dark', 'The Me tab: store card, staff and roles, payout account, promotions and reviews, order and notification settings, help and sign out.', ['Invite staff: enter a number and pick a role', 'Turn the reminder off and the times grey out', 'Sign out asks first']),
  // Pawly Admin Panel (KAN-99) — desktop web
  S('AdminSignIn', 'Admin · sign in', 'dark', 'Work email and password, then the 6-digit authenticator code. No remembered devices; 5 wrong codes lock sign-in.', ['Type the last 2 digits', '“Use a backup code”']),
  S('AdminDashboard', 'Admin · dashboard', 'dark', 'KPIs for today, 7 days or the month, the queues that need people, system health and recent admin activity.', ['Switch the period', 'Open the vet queue']),
  S('AdminAudit', 'Admin · audit log', 'dark', 'Every admin action and sign-in, append-only: search, filters, sorting, pagination and export, with before / after in a drawer.', ['Filter by person', 'Search “SEL-00186”', 'Open an entry']),
  S('AdminSettings', 'Admin · roles and settings', 'dark', 'Team, roles and permissions, sign-in and session rules, maintenance mode, force update and support hours.', ['Change Rakib’s role', 'Remove a member — it asks first', 'Turn on maintenance mode']),
  S('AdminUsers', 'Admin · pet parents', 'dark', 'Every pet parent in a data table: search, filters, sorting, pagination and export, with a detail drawer and a confirmed suspend.', ['Search “Nusrat”', 'Sort by joined', 'Suspend an account — it asks first']),
  S('AdminClinics', 'Admin · clinics', 'dark', 'Clinics and independent vets: plan, vets and staff, bookings this month, and a confirmed suspend.', ['Filter by plan', 'Open a clinic', 'Suspend a clinic — it asks first']),
  S('AdminVetQueue', 'Admin · vet verification', 'dark', 'The vet verification queue and all vets: oldest first, with waiting time, automatic checks and a duplicate BVC flag.', ['Open Dr. Nasrin Sultana’s application', 'Check Dr. Rezaul’s duplicate', 'All vets']),
  S('AdminVetReview', 'Admin · vet application', 'dark', 'One application with the document viewer, the BVC register check and approve, request changes or reject — each confirmed.', ['View all five documents', 'Compare selfie with NID', 'Record the BVC check', '“Approve”']),
  S('AdminSellerQueue', 'Admin · seller approval', 'dark', 'The seller approval queue and all sellers, with KYC checks and waiting time.', ['Open Happy Tails Pet Pharmacy', 'All sellers › Paws & Claws']),
  S('AdminSellerReview', 'Admin · seller application', 'dark', 'One seller application: licence, NID and payout-name checks, commission and approve, request changes or reject.', ['Check the payout name', 'Tick the manual checks', '“Approve”']),
  S('AdminCatalogue', 'Admin · catalogue', 'dark', 'Listings waiting for review with policy checks, every product in a data table, the category tree and the shared allergen list.', ['Request changes on the first aid kit', 'Open Categories']),
  S('AdminOrders', 'Admin · orders', 'dark', 'Every order by backend state: search, filters, saved views, sorting, pagination, export and a quick-view drawer with a confirmed cancel.', ['Filter to Returned', 'Open PWL-20437']),
  S('AdminOrder', 'Admin · order and refund', 'dark', 'PWL-20437: return photos, timeline, payment and ledger, and a full or partial refund confirmed with the amount; manual refunds or ones over ৳5,000 go to a second approver.', ['“Refund…”', 'Pick partial']),
  S('AdminBookings', 'Admin · bookings and consults', 'dark', 'Clinic visits, chat consults and reviews: no-shows, refunds and flags, logged transcript access and review moderation.', ['Filter to no-shows', 'Hide a flagged review']),
  S('AdminPayments', 'Admin · payments', 'dark', 'Payments by provider (bKash, Nagad, SSLCommerz, COD), callback health, a searchable payments table and daily reconciliation. No status changes without a verified callback.', ['Query bKash for the missing callback', 'Search a TrxID']),
  S('AdminPayouts', 'Admin · payouts and commissions', 'dark', 'Payout runs for vets (Sundays) and sellers (Tuesdays) with a second approver, failed and held payouts, and commission rates that are never retroactive.', ['Approve Sunday’s vet run', 'Open commission rates']),
  S('AdminPlans', 'Admin · plans and promo codes', 'dark', 'Plans and subscribers (Free, Pet Plus, vet and clinic plans), promo codes and the referral programme.', ['Create a promo code', 'Deactivate a code (it asks first)', 'Pause referrals']),
  S('AdminContent', 'Admin · content', 'dark', 'The content list (pages, app banners, help, legal) and the home banner editor with live phone preview, version history and a confirmed publish.', ['Open “Winter care for cats”', '“Preview”', 'Restore v3 — it asks first']),
  S('AdminCampaigns', 'Admin · notifications and campaigns', 'dark', 'Push, SMS and email campaigns to segments: table with results, and a builder with character count, quiet hours, SMS cost and test send; sending asks first.', ['“Draft an SMS reminder”', 'Schedule for 394 people — it asks first']),
  S('AdminSupport', 'Admin · support and moderation', 'dark', 'Tickets with SLA timers, a conversation panel with macros and internal notes, and the moderation queue with a confirmed Remove.', ['Open Nusrat’s refund ticket', 'Use a macro', 'Remove a review — it asks first']),
  S('AdminReports', 'Admin · reports and exports', 'dark', 'Reports and exports: sales, payouts, consults, signups and refunds with range, filters and chart, scheduled exports, and a logged export history.', ['Switch to Refunds', 'Export a report', 'Delete a schedule — it asks first']),
  // Pawly Vet web panel (KAN-99, KAN-188) — desktop web
  S('VetWebOverview', 'Vet web · overview', 'dark', 'Dr. Farhana’s desk on Sat 28 Nov: today’s schedule, the 18:40 chat with Mishti, booking requests with reply timers, patients due, earnings and rating.', ['Open the 18:40 consult', 'Decline a request — it asks why first', 'Accept, then Undo']),
  S('VetWebHours', 'Vet web · weekly hours', 'dark', 'A week grid of chamber and chat blocks with booked slots, a block editor, leave that asks to move or refund bookings, and the Cal.com link.', ['Set the chat start to 11:30 to see the overlap check', 'Add leave on Mon 30 Nov', 'Look at next week']),
  S('VetWebPatients', 'Vet web · patients', 'dark', 'Patients in a data table (search, filters, sort, pagination, export) with the record beside it, allergy first.', ['Sort by Next due', 'Open Mishti’s Logs tab', 'Search a microchip number']),
  S('VetWebConsult', 'Vet web · live consult', 'dark', 'The live chat in the middle, the full record with the allergy pinned on the left, and the prescription builder on the right.', ['Switch the gel to Poultry', 'Send the prescription', 'End the consult — it asks for an outcome']),
  S('VetWebProfile', 'Vet web · profile', 'dark', 'The profile editor with a live public preview: fees, chamber pin, speciality, about and Cal.com.', ['Type a fee of 12000', 'Drag the chamber pin', 'Edit About and watch the preview']),
  // Pawly website (KAN-100) — responsive web pages in English and Bangla
  S('WebHome', 'Website · home', 'dark', 'The home page, matching the live site: hero, three steps, the six-part feature tour, the details bento, stats, a try-the-app block, species, stories, Pawly Vet, FAQ and the get-the-app call to action.', ['Pick a flow in “Take Pawly for a spin”', 'Switch the vets phone between Pawly and Pawly Vet', 'Open the chat assistant', 'Switch to Bangla with the globe button']),
  S('WebFeatures', 'Website · features', 'dark', 'Nine feature cards, three steps to calmer pet care and how your pet’s data stays yours, as on the live site.', ['Try the tablet and phone sizes', 'Open the live demo from the call to action']),
  S('WebPets', 'Website · pets we support', 'dark', 'Dogs, cats, birds, rabbits, fish and more, each with what Pawly tracks, and how routines learn your pet.', ['Try the phone size: the cards stack']),
  S('WebStories', 'Website · user stories', 'dark', 'Five pet parent stories and two Pawly Vet stories, each with its screens linked into the prototype.', ['Tap a phone to open that screen', 'Play a story with “Play this flow”']),
  S('WebAppScreens', 'Website · app screens and live demo', 'dark', 'Every flow of Pawly, Pawly Vet and Pawly Seller, with a try-the-app block and links into the live demo.', ['Pick a flow in “Take Pawly for a spin”', 'Jump to a flow with the chips']),
  S('WebPricing', 'Website · pricing', 'dark', 'Free and Pet Plus for pet parents, the vet and clinic plans, and the pricing FAQ.', ['Open an FAQ answer', 'Choose Pet Plus to start the trial']),
  S('WebVets', 'Website · for vets and clinics', 'dark', 'Pawly Vet and the vet web panel: how it works, the panel views, a try-it demo and the “Bring your practice to Pawly” form.', ['Click through the web panel views', 'Try the Pawly Vet demo flows', 'Send the form empty to see the errors']),
  S('WebSellers', 'Website · for sellers', 'dark', 'Selling through the Pawly shop: how it works, fees, payouts and the seller interest form.', ['Pick “Pharmacy” in the form', 'Send the form']),
  S('WebVetDirectory', 'Website · find a vet', 'dark', 'The public directory of BVC-verified vets by area and speciality, with a map.', ['Filter to Feline medicine', 'Birds and exotics: nobody is listed yet', 'Open Dr. Farhana Rahman']),
  S('WebVetPublic', 'Website · vet profile', 'dark', 'Dr. Farhana Rahman’s public page: fees, hours, clinic, reviews and “Book in the Pawly app”.', ['Try the phone size: the QR code becomes a button']),
  S('WebDownload', 'Website · download', 'dark', 'Get Pawly, Pawly Vet or Pawly Seller, with store badges and a QR code on desktop.', ['Try the phone size: the QR code makes way for the badges']),
  S('WebWaitlist', 'Website · waitlist (before launch)', 'dark', 'The pre-launch download page: join the waitlist with your area and pets.', ['Send it empty', 'Join the list']),
  S('WebReferral', 'Website · referral landing', 'dark', 'Nusrat’s invite: 30 days of Pet Plus free, the code kept through the install.', ['Copy the code', 'Try another code']),
  S('WebCampaign', 'Website · campaign landing', 'dark', 'The winter offer page for PLUSWINTER: 20% off the first year of Pet Plus.', ['Copy the code']),
  S('WebBlog', 'Website · blog', 'dark', 'Pet care articles reviewed by vets, by species, with an email signup.', ['Filter to Fish (no articles yet)', 'Open the featured article']),
  S('WebArticle', 'Website · article', 'dark', '“Winter care for cats”, reviewed by Dr. Farhana Rahman, with contents, a when-to-call-a-vet box and related posts.', ['Copy the link', 'Open the contents on a phone']),
  S('WebHelp', 'Website · help centre', 'dark', 'Help topics, popular questions and ways to reach the team.', ['Search “refund”', 'Open an answer and say if it helped']),
  S('WebAbout', 'Website · about', 'dark', 'Why Pawly exists, what it builds, how it works and who is behind it.', ['Scroll to the team']),
  S('WebContact', 'Website · contact', 'dark', 'WhatsApp, email and the contact form with its errors and success.', ['Send the form empty', 'Fill it in and send']),
  S('WebPrivacy', 'Website · privacy policy', 'dark', 'The privacy policy (draft wording): summary, contents and sections.', ['Open the contents on a phone']),
  S('WebTerms', 'Website · terms of use', 'dark', 'The terms of use (draft wording), in the shared legal layout.', ['Jump to a section']),
  S('WebRefund', 'Website · refund policy', 'dark', 'The refund policy (draft wording): consults, Pet Plus and shop orders.', ['Jump to shop orders']),
  S('WebNotFound', 'Website · page not found', 'dark', 'The 404 page: a friendly note, search and popular links.', ['Switch to Bangla']),
  S('WebKit', 'Website · components', 'dark', 'The components sheet for handoff: header and menu, footer, buttons, badges, forms, cookie notice, chat, type and colour.', ['Compare the English and Bangla type']),
];

export const SCREENS: Record<string, ScreenMeta> = Object.fromEntries(SCREEN_LIST.map((m) => [m.name, m]));
export const ORDER = SCREEN_LIST.map((m) => m.name);
export const bySlug: Record<string, string> = Object.fromEntries(ORDER.map((n) => [toSlug(n), n]));

export const FLOWS: Flow[] = [
  { id: 'welcome', title: 'Welcome, free trial & account', blurb: 'One welcome screen, an optional learning tour, a 15-day free trial with everything unlocked, then sign-up or log-in.', screens: ['Welcome', 'LearnMore', 'Trial', 'SignUp', 'SignUpSecure', 'Login'] },
  { id: 'pet', title: 'Add a pet', blurb: 'Who you care for, the basics, health so far and her daily rhythm — then the passport, with “Add another” as soon as one is saved.', screens: ['Onboarding', 'OnboardBasics', 'OnboardHealth', 'OnboardRhythm', 'PetSaved', 'Passport'] },
  { id: 'care', title: 'Daily care', blurb: 'A dashboard with date-based records, record alerts, a big “Add routine” button and a daily log drawer.', screens: ['Today', 'DayLog', 'AddRoutine', 'LogMeal', 'QuickLog', 'Notifications', 'Routine', 'Journal', 'Health', 'MyPets'] },
  { id: 'vet', title: 'Sense AI & vet care', blurb: 'AI guidance that explains itself, then real vets — booked at the clinic or in a live chat that can switch to video.', screens: ['Sense', 'SenseChat', 'Vets', 'VetsMap', 'VetProfile', 'BookingPay', 'Booked', 'WaitingRoom', 'Live', 'LiveVideo', 'ConsultSummary', 'ConsultReview'] },
  { id: 'shop', title: 'Shop', blurb: 'Food, medicine and accessories that fit the pet — paid with bKash, Nagad, card or cash.', screens: ['Shop', 'Category', 'Product', 'Cart', 'Checkout', 'OrderTracking'] },
  { id: 'account', title: 'Account & membership', blurb: 'Household, settings and Pet Plus, the membership that unlocks vets and Sense.', screens: ['Profile', 'NotificationSettings', 'Membership'] },
  { id: 'vet-join', app: 'vet', title: 'Vet · join and verify', blurb: 'Sign up with a phone code, add the BVC registration and documents, and follow the review.', screens: ['VetSignUp', 'VetCredentials', 'VetVerify'] },
  { id: 'vet-day', app: 'vet', title: 'Vet · today and bookings', blurb: 'The day at a glance, new booking requests and the consult inbox.', screens: ['VetHome', 'VetRequest', 'VetInbox'] },
  { id: 'vet-consult', app: 'vet', title: 'Vet · consult and prescription', blurb: 'The live chat with the record pinned, the digital prescription and the follow-up.', screens: ['VetConsult', 'VetPrescription', 'VetFollowUp'] },
  { id: 'vet-patients', app: 'vet', title: 'Vet · patients and schedule', blurb: 'Patients and their records, chamber and chat hours, and leave.', screens: ['VetPatients', 'VetPatient', 'VetSchedule', 'VetHours'] },
  { id: 'vet-business', app: 'vet', title: 'Vet · earnings, profile and clinic', blurb: 'Earnings and payouts, reviews, the public profile, the clinic team and calendar, and the account.', screens: ['VetEarnings', 'VetReviews', 'VetProfileEdit', 'VetPublicProfile', 'VetClinic', 'VetClinicCalendar', 'VetAccount'] },
  { id: 'seller-join', app: 'seller', title: 'Seller · join and store', blurb: 'Sign up, pass KYC with the trade licence, NID and payout account, get approved and set up the store.', screens: ['SellerSignUp', 'SellerKyc', 'SellerStatus', 'SellerStore'] },
  { id: 'seller-products', app: 'seller', title: 'Seller · today and products', blurb: 'The day at a glance, the product list, adding a product in under two minutes, and inventory alerts.', screens: ['SellerHome', 'SellerProducts', 'SellerAddProduct', 'SellerInventory'] },
  { id: 'seller-orders', app: 'seller', title: 'Seller · orders', blurb: 'Orders through the backend states, the order detail, delivery pickup and labels, and returns.', screens: ['SellerOrders', 'SellerOrder', 'SellerShip', 'SellerReturn'] },
  { id: 'seller-money', app: 'seller', title: 'Seller · payouts and reports', blurb: 'Balance and payouts, the commission statement and sales reports.', screens: ['SellerPayouts', 'SellerStatement', 'SellerReports'] },
  { id: 'seller-grow', app: 'seller', title: 'Seller · growth and account', blurb: 'Promotions, reviews, notifications, and the account with staff and support.', screens: ['SellerPromotions', 'SellerReviews', 'SellerNotifications', 'SellerAccount'] },
  { id: 'admin-access', app: 'admin', title: 'Admin · sign-in and dashboard', blurb: 'Sign in with 2FA, the KPI dashboard, the audit log, and roles and settings.', screens: ['AdminSignIn', 'AdminDashboard', 'AdminAudit', 'AdminSettings'] },
  { id: 'admin-people', app: 'admin', title: 'Admin · people and approvals', blurb: 'Pet parents and clinics, the vet verification and seller approval queues, and their document viewers.', screens: ['AdminUsers', 'AdminClinics', 'AdminVetQueue', 'AdminVetReview', 'AdminSellerQueue', 'AdminSellerReview'] },
  { id: 'admin-commerce', app: 'admin', title: 'Admin · catalogue, orders and bookings', blurb: 'The product catalogue, orders with refunds, and bookings, consults and reviews.', screens: ['AdminCatalogue', 'AdminOrders', 'AdminOrder', 'AdminBookings'] },
  { id: 'admin-money', app: 'admin', title: 'Admin · payments and plans', blurb: 'Payments and reconciliation, payout runs and commissions, plans, promo codes and referrals.', screens: ['AdminPayments', 'AdminPayouts', 'AdminPlans'] },
  { id: 'admin-content', app: 'admin', title: 'Admin · content, support and reports', blurb: 'Website and app content, campaigns, support and moderation, and reports.', screens: ['AdminContent', 'AdminCampaigns', 'AdminSupport', 'AdminReports'] },
  { id: 'vetweb', app: 'vetweb', title: 'Vet web panel', blurb: 'The vet and clinic web panel: overview, weekly hours, patients, live consults and profile.', screens: ['VetWebOverview', 'VetWebHours', 'VetWebPatients', 'VetWebConsult', 'VetWebProfile'] },
  { id: 'web-core', app: 'web', title: 'Website · the product', blurb: 'Home, features, pets we support, user stories, the app screens and live demo, and pricing.', screens: ['WebHome', 'WebFeatures', 'WebPets', 'WebStories', 'WebAppScreens', 'WebPricing'] },
  { id: 'web-partners', app: 'web', title: 'Website · vets, clinics and sellers', blurb: 'Partner pages with lead forms, the public vet directory and a vet’s public page.', screens: ['WebVets', 'WebSellers', 'WebVetDirectory', 'WebVetPublic'] },
  { id: 'web-get', app: 'web', title: 'Website · get the app', blurb: 'Download, the pre-launch waitlist, and the referral and campaign landing pages.', screens: ['WebDownload', 'WebWaitlist', 'WebReferral', 'WebCampaign'] },
  { id: 'web-content', app: 'web', title: 'Website · blog, help and company', blurb: 'The blog and an article, the help centre, about and contact.', screens: ['WebBlog', 'WebArticle', 'WebHelp', 'WebAbout', 'WebContact'] },
  { id: 'web-legal', app: 'web', title: 'Website · legal, 404 and components', blurb: 'Privacy, terms and refunds in one legal layout, the 404 page, and the components sheet for handoff.', screens: ['WebPrivacy', 'WebTerms', 'WebRefund', 'WebNotFound', 'WebKit'] },
];

export const flowOf = (name: string) => FLOWS.find((f) => f.screens.includes(name));
export const appOf = (name: string): App => flowOf(name)?.app ?? 'parent';
/** Desktop web panels (KAN-99) render in a browser window instead of a phone. */
export const isDesktopScreen = (name: string) => !!APPS[appOf(name)].desktop;
/** Website pages (KAN-100) render in a desktop, tablet or phone browser and switch language. */
export const isWebScreen = (name: string) => !!APPS[appOf(name)].web;
export const hostOf = (name: string) => APPS[appOf(name)].host ?? 'pawly.app';

/** Public paths of the website pages; Bangla lives under /bn. */
export const WEB_PATHS: Record<string, string> = {
  WebHome: '',
  WebFeatures: '/features',
  WebPets: '/pets',
  WebStories: '/stories',
  WebAppScreens: '/app',
  WebVets: '/business',
  WebSellers: '/sellers',
  WebPricing: '/pricing',
  WebBlog: '/blog',
  WebArticle: '/blog/winter-care-for-cats',
  WebHelp: '/help',
  WebAbout: '/about',
  WebContact: '/contact',
  WebDownload: '/download',
  WebWaitlist: '/download',
  WebPrivacy: '/privacy',
  WebTerms: '/terms',
  WebRefund: '/refunds',
  WebNotFound: '/vets/dr-farhana-rahmann',
  WebVetDirectory: '/vets/dhanmondi',
  WebVetPublic: '/vets/dr-farhana-rahman',
  WebReferral: '/r/NUSRAT-7Q4K',
  WebCampaign: '/offers/winter?utm_source=facebook&utm_campaign=plus-winter',
  WebKit: '/design/components',
};

/** The address shown in the browser bar, e.g. admin.pawly.app/vet-queue or pawly.app/bn/pricing. */
export const addressOf = (name: string, lang: 'en' | 'bn' = 'en') => {
  if (isWebScreen(name)) return `pawly.app${lang === 'bn' ? '/bn' : ''}${WEB_PATHS[name] ?? ''}`;
  return `${hostOf(name)}/${toSlug(name).replace(/^(admin|vet-web)-/, '')}`;
};

export const TOUR: TourStep[] = [
  { screen: 'Welcome', title: 'Meet Nusrat', caption: 'Nusrat lives in Dhanmondi with Mishti the cat, Lalu the beagle and Tia the budgie. Pawly opens with one welcome screen.' },
  { screen: 'LearnMore', title: 'Learn more first', caption: 'A five-slide tour of what Pawly does — routines, health records, Sense, vets and the shop.' },
  { screen: 'Trial', title: '15 days, everything unlocked', caption: 'Tapping the free trial opens the subscription page: no payment today, and a reminder before the trial ends.' },
  { screen: 'SignUp', title: 'Create the account', caption: 'Email with a one-time code, phone number and username — or continue with Google.' },
  { screen: 'SignUpSecure', title: 'Security & location', caption: 'Password, a captcha, and country + division — needed to match her with vets nearby.' },
  { screen: 'Onboarding', title: 'Every kind of pet', caption: 'Pet creation starts with all pet categories. Try tapping a few.' },
  { screen: 'OnboardBasics', title: 'Just the basics', caption: 'Only name and breed are required. Age, photo, gender and weight are optional.' },
  { screen: 'OnboardHealth', title: 'Health info', caption: 'Vaccines, injuries, diseases, allergies and a note. Sense reads the vaccine card for her.' },
  { screen: 'OnboardRhythm', title: 'Her daily rhythm', caption: 'Breakfast at 07:30, water at 10:00, dinner at 18:30: her day becomes a routine, with reminders and who does each task.' },
  { screen: 'PetSaved', title: 'Mishti is all set', caption: 'Right after saving, “Add another pet” waits at the bottom — or go straight to the dashboard.' },
  { screen: 'Today', title: 'The dashboard', caption: 'Pick a date to see that day’s record, catch the missed water refresh, and add a routine from the big button.' },
  { screen: 'DayLog', title: 'The day’s log', caption: 'Every logged moment of the day in one drawer. Missed entries get a 😿 and a “Log now”.' },
  { screen: 'AddRoutine', title: 'Add a routine', caption: 'Type, time, repeat days, reminder and who’s responsible — or one tap on a Sense suggestion.' },
  { screen: 'Notifications', title: 'Record alerts', caption: 'Missed records rise to the top of the inbox, above reminders, vet notes and orders.' },
  { screen: 'Sense', title: 'Sense spots what’s due', caption: 'The rabies booster is coming up, Dr. Farhana has Saturday free, and Sense explains why it’s asking.' },
  { screen: 'VetProfile', title: 'Book the clinic visit', caption: 'Pick the type, date and time. The price is shown in ৳ before continuing.' },
  { screen: 'BookingPay', title: 'Pay the local way', caption: 'bKash, Nagad or card — with the cancellation rule up front. The slot is held while she pays.' },
  { screen: 'Booked', title: 'Booked', caption: 'A ticket, reminders on Friday and Saturday, and a checklist for the day.' },
  { screen: 'Vets', title: 'Meanwhile: her gums look red', caption: 'A chat consult is included in Pet Plus. Dr. Farhana is free in about 3 minutes.' },
  { screen: 'WaitingRoom', title: 'Ready to chat', caption: 'Her passport and journal are shared with the vet automatically. The chat opens when Dr. Farhana joins.' },
  { screen: 'Live', title: 'Live with the vet', caption: 'Nusrat sends photos of her gums. Dr. Farhana offers video for a closer look, and one tap adds the dental gel to her routine.' },
  { screen: 'ConsultSummary', title: 'The plan, written down', caption: 'Diagnosis, plan, the signed prescription PDF, a re-check on Sun 3 Jan — and the prescribed gel at member price.' },
  { screen: 'Cart', title: 'Into the bag', caption: 'Pet Plus prices and auto-replenish on her food. Quantities recompute live.' },
  { screen: 'Checkout', title: 'Checkout', caption: 'bKash, Nagad, card or cash on delivery. The pay button follows the choice.' },
  { screen: 'OrderTracking', title: 'On its way', caption: 'Pawly Express is on the way, and the next auto-delivery is already scheduled.' },
  { screen: 'Membership', title: 'After the trial', caption: 'Her trial ends Sun 13 Dec. Pet Plus keeps two vet chats a month, Sense and member prices for ৳499 a month or ৳4,990 a year — or she moves to Free.' },
];
