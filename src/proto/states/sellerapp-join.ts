import type { StateNotes } from '../states';

/** Pawly Seller app (KAN-98): what the empty, loading and error states mean on each screen in this group. */
export const sellerApp_joinStates: Record<string, StateNotes> = {
  SellerSignUp: {
    empty: 'The untouched form: no number, no business type, the “Have these ready” list open; Send code and Continue wait with a hint.',
    loading: 'Saving the shop on Continue: number verified, every field locked and the button spins with “Saving your shop…”.',
    error: 'Wrong SMS code: the six boxes are ringed in red with “4 tries left”; Resend reads a new code and Continue unlocks.',
  },
  SellerKyc: {
    empty: 'A fresh step: no documents and no payout account; Add uploads each one and the name check runs as he types.',
    loading: 'Submitting for review: all four documents and bKash ··7741 are in, the form locks and the button spins.',
    error: 'The bKash account name “Kamrul Traders” matches neither the licence nor the NID: one tap fills in a matching name.',
  },
  SellerStatus: {
    empty: 'Not sent yet: he stopped at step 2 (shop photo and payout account missing) and “Continue application” picks it up.',
    loading: 'Checking the status: the Pawly Seller header stays, the checklist and the “Get ready” card are skeletons.',
    error: 'Needs changes: glare hides the licence expiry date; Take photo or Gallery, then “Resubmit for review”, the rest stays.',
  },
  SellerStore: {
    empty: 'A brand-new store: name, address and phone from sign-up, no logo, cover, hours or categories; Save waits for hours.',
    loading: 'Saving: the form dims and locks, the live card and the button both spin; shoppers see it in a few seconds.',
    error: 'Offline: Friday’s new 14:00 opening and Grooming are kept on the phone, marked “Not synced”, with Retry save.',
  },
};
