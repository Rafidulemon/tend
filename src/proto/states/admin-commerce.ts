import type { StateNotes } from '../states';

/** Pawly Admin Panel and vet web panel (KAN-99): what the empty, loading and error states mean on each screen in this group. */
export const admin_commerceStates: Record<string, StateNotes> = {
  AdminCatalogue: {
    empty: 'No listings wait for review: the panel reads All caught up and links to all products; on All products, Bark & Bowl + Litter matches nothing and offers Clear filters.',
    loading: 'Header and tabs stay; the queue card, listing, product rows, category tree and allergen rows are skeletons, and search, filters and Export are disabled.',
    error: 'The listing’s auto-check didn’t finish (ADM-3D19): checks read Not run, Approve stays off until Retry, Request changes and Reject still work; other tabs keep the 17:38 data under a banner.',
  },
  AdminOrders: {
    empty: 'Returned + Purrfect Pets + Today matches no order: the table says so and offers Clear filters; the views and state counts stay.',
    loading: 'Header, views and filters stay; skeleton rows fill the table, search, filters and Export are disabled and the range reads Loading.',
    error: 'The orders service timed out (ADM-9C41): a banner with Retry, and the 17:38 rows stay dimmed but usable with the filters kept.',
  },
  AdminOrder: {
    empty: 'Order PWL-24037 doesn’t exist (a typo of PWL-20437): the page says so and offers Back to orders or Open PWL-20437.',
    loading: 'Header and back link stay; every card is a skeleton and Refund shows a spinner, disabled.',
    error: 'The ledger didn’t load (ADM-4B7E): the order, return and timeline show, the ledger card has an inline error, and Refund stays off until Retry.',
  },
  AdminBookings: {
    empty: 'Bookings filtered to no-shows for Dr. Sadia Karim: she only does chat, so there are no clinic visits; offers Show all bookings or Open Consults.',
    loading: 'Header, tabs and filters stay (counts read …); skeleton rows fill the table, and search, filters and Export are disabled.',
    error: 'The bookings service timed out (ADM-7E52): a banner with Retry; the 17:38 rows stay dimmed, and drawers, transcripts and moderation still work.',
  },
};
