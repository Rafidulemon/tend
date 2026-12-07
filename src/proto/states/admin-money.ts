import type { StateNotes } from '../states';

/** Pawly Admin Panel and vet web panel (KAN-99): what the empty, loading and error states mean on each screen in this group. */
export const admin_moneyStates: Record<string, StateNotes> = {
  AdminPayments: {
    empty: 'A TrxID search finds no customer payment: 9J8TR4C2NB is Dr. Farhana’s 15 Nov payout, so it points to Payouts; reconciliation is all matched.',
    loading: 'Provider tiles, reconciliation and payment rows show as skeletons; search and filters wait.',
    error: 'Nagad callbacks stopped at 17:12, so 6 Nagad payments stay pending until Pawly queries Nagad; nothing is marked paid without a verified answer.',
  },
  AdminPayouts: {
    empty: 'Nothing waits for Rakib’s approval: Sunday’s vet run is already approved by him and Mehedi Hasan.',
    loading: 'Run tiles, the runs table and run lines show as skeletons; Approve waits.',
    error: 'Name checks for Sunday’s vet run stopped with 23 of 115 left, so Approve is blocked until they finish; Retry runs them again.',
  },
  AdminPlans: {
    empty: 'Launch week: plans are listed but there are no promo codes yet and referrals haven’t started; each has a first-step button.',
    loading: 'Tiles, plans, promo codes and referral results show as skeletons; New promo code waits.',
    error: 'The billing service didn’t answer, so figures are from 17:20 and new codes wait, because every code is checked for duplicates.',
  },
};
