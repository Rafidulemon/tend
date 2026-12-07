import type { StateNotes } from '../states';

/** Pawly Seller app (KAN-98): what the empty, loading and error states mean on each screen in this group. */
export const sellerApp_productsStates: Record<string, StateNotes> = {
  SellerHome: {
    empty: 'A quiet day with no orders yet: Start a promotion and Add a product as next steps; stock alerts, the Tuesday payout and the rating still show.',
    loading: 'Header, greeting and dock stay; the new-order card, today’s numbers, the status grid and stock alerts are skeletons.',
    error: 'Refresh failed: a banner with Retry over Home saved at 17:38, and the new order says it may already be accepted (Sumi can accept too).',
  },
  SellerProducts: {
    empty: 'A newly approved store with no products: Add your first product (about 2 minutes) plus a tip to scan the barcode; search and filters wait.',
    loading: 'Header, Add product and the dock stay; six skeleton rows stand in for the products while search and filters wait.',
    error: 'Refresh failed: a banner with Retry over the list saved at 17:32, warning that stock may have changed since.',
  },
  SellerAddProduct: {
    empty: 'The untouched form: no photos or values, “About 2 min · 0 of 5 done”, Publish and Save draft disabled; Scan the barcode fills in name, category and sizes.',
    loading: 'Publishing while the last photo uploads (68%): the form is dimmed and locked and Publish shows “Publishing…” with a spinner.',
    error: 'Publish tapped with no photo and no 4 kg price: a banner with jump-to buttons, red Photos and price fields, and “2 things to fix · 3 of 5 done”.',
  },
  SellerInventory: {
    empty: 'Nothing to restock: every product is above its alert level, with the healthy list, the auto-hide switch and the default alert level.',
    loading: 'Header stays; the summary tiles, alert cards and healthy list are skeletons.',
    error: 'The Whiskas restock didn’t save on a weak connection: a banner with Retry, a red stepper and “Try again”; the shop still shows 3 left.',
  },
};
