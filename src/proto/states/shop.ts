import type { StateNotes } from '../states';

/** What the empty, loading and error states mean on each screen in this group. */
export const shopStates: Record<string, StateNotes> = {
  Shop: {
    empty: 'A new shopper: nothing running low and no picks yet, so a nudge to log meals, “Browse cat food” and the categories.',
    loading: 'Search, header and tab dock stay; the running-low card, categories and picks are skeletons.',
    error: 'Offline banner (her bag is saved on the phone) and “We couldn’t load the shop” with Try again.',
  },
  Category: {
    empty: '“Senior” with “Fits Mishti” on leaves nothing (she is 3 and allergic to chicken): see adult food that fits, or turn the filter off.',
    loading: 'Filter, chips and bag bar stay; the count and product cards are skeletons.',
    error: 'Refresh failed: a banner with Retry over the saved list, warning that prices and stock are from 17:20.',
  },
  Product: {
    empty: 'Closest real case: her passport has no age, weight or allergies yet, so the fit check asks her to complete it.',
    loading: 'Photo, details, fit check and sizes are skeletons; Add to bag is disabled with a spinner.',
    error: 'The 2 kg bag is sold out: it is struck through, the button becomes “Notify me”, and similar in-stock picks show. Other sizes still add to bag.',
  },
  Cart: {
    empty: 'No items: a short pitch, “Browse the shop”, and a Running low reorder card from her meal log.',
    loading: 'Skeleton item cards and totals; Checkout stays disabled with a spinner.',
    error: 'An item sold out after it was added: it is marked, left out of the total, and the button checks out the other 2.',
  },
  Checkout: {
    empty: 'No saved address yet: an “Add address” card, and the pay button stays disabled until there is one.',
    loading: 'Waiting for bKash to confirm (or Nagad, card, cash, whichever is picked): choices lock and the button spins.',
    error: 'bKash didn’t confirm: nothing was charged; try bKash again or pick another method and the button follows.',
  },
  OrderTracking: {
    empty: 'No orders on the way: “Go to the shop”, order history, and her last order (Lalu’s treats) to reorder.',
    loading: 'Header and Done stay; status, courier card, timeline and items are skeletons.',
    error: 'Pawly Express live tracking is down: the last update (11:05) shows, with no live ETA, and Retry.',
  },
  Profile: {
    empty: 'Closest real case: a new account with no pets yet, so “Add your first pet”; the household is just her.',
    loading: 'Header stays; her details, the Pet Plus card, pets, household and settings rows are skeletons.',
    error: 'Refresh failed: a banner with Retry over what is saved on the phone (from 17:20).',
  },
  NotificationSettings: {
    empty: 'Everything is off: a card explains what she would miss and turns on the important ones (routines, vet, orders, by push).',
    loading: 'Switch rows, quiet hours and channels are skeletons under the real header.',
    error: 'Turning off “Orders & delivery” didn’t save: it is back on, marked “Not saved”, with Retry.',
  },
  Membership: {
    empty: 'Closest real case: she is already on Pet Plus, so instead of plans it shows her plan, usage, what is included and “Manage plan”.',
    loading: 'Hero, trial date and billing switch stay; the plan cards are skeletons and the button waits.',
    error: 'Setting up Pet Plus failed (bKash didn’t confirm): nothing was charged, the trial is unchanged, and she can try again.',
  },
};
