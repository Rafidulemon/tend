import type { StateNotes } from '../states';

/** Pawly Seller app (KAN-98): what the empty, loading and error states mean on each screen in this group. */
export const sellerApp_growStates: Record<string, StateNotes> = {
  SellerPromotions: {
    empty: 'No promotion yet: what a promotion is and who pays for it, New promotion, and a suggestion card (10% off beds until Sun 13 Dec) that opens the sheet filled in.',
    loading: 'The header and filter tabs stay; the November summary and promotion cards are skeletons, and New promotion waits with a spinner.',
    error: 'The New promotion sheet opens with Donut Bed medium picked, which is already in Winter warmers: the product list is outlined in red with the clash, and Start stays off until it is removed.',
  },
  SellerReviews: {
    empty: 'No reviews yet: buyers can rate a product once it is delivered, a link to orders, the tags buyers can praise, and the first delivery (PWL-20481) on its way.',
    loading: 'The header stays; the rating summary, product ratings, star filters and review cards are skeletons in the same layout.',
    error: 'The public reply to Nusrat didn’t post: the composer stays open with the draft kept, a banner explains, and the button reads Try again.',
  },
  SellerNotifications: {
    empty: 'All caught up: what lands here, that new orders also come by SMS, and links back to Home and to notification settings.',
    loading: 'The header and filters stay; a “needs action” card and the rows below are skeletons.',
    error: 'The refresh failed, so the inbox is the copy saved at 17:20: the 17:29 new order and stock alert are missing, the banner says orders still come by SMS, and Retry brings them in.',
  },
  SellerAccount: {
    empty: 'Just approved with nothing listed: no rating yet, “You’re live on Pawly” with Add your first product, only Kamrul on staff with a nudge to invite a packer, and no promotions or reviews.',
    loading: 'The brand header, title and tab dock stay; the store card, staff list and settings groups are skeletons.',
    error: 'Turning off auto-hide out of stock didn’t save: a banner explains the scratching post stays hidden from the shop, the switch stays on with “Not saved”, and Retry turns it off.',
  },
};
