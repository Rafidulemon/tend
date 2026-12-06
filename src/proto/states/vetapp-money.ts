import type { StateNotes } from '../states';

/** Pawly Vet app (KAN-97): what the empty, loading and error states mean on each screen in this group. */
export const vetApp_moneyStates: Record<string, StateNotes> = {
  VetEarnings: {
    empty:
      'No earnings yet: her first consult (Mishti, Sat 5 Dec 10:30) is still a request, so it explains how she gets paid with that visit as the example — ৳1,200 − 15% = ৳1,020, available Tue 8 Dec, paid Sun 13 Dec to bKash ••482.',
    loading:
      'The header stays; the balance card, November summary, weekly chart and consult rows are skeletons, and Request payout waits with a spinner.',
    error:
      'The Sun 22 Nov payout (৳10,880) bounced because the bKash merchant account is in the clinic’s name: the money is back in Available (৳23,120), payouts are paused, and “Fix payout account” offers an account in her name or the clinic’s trade licence.',
  },
  VetReviews: {
    empty:
      'No reviews yet: it explains who can review and when reviews go public, shows the five tags pet parents pick from, and links to her public profile.',
    loading: 'The header stays; the rating summary, tag chips and three review cards are skeletons in the same layout.',
    error:
      'Her public reply to Nusrat didn’t post: the composer stays open with the draft kept, a short alert and Try again.',
  },
  VetAccount: {
    empty:
      'Just approved, nothing earned or reviewed yet: a “You’re live on Pawly” card points to the Sat 5 Dec request; earnings show ৳0, reviews “No reviews yet” and the clinic “Add your clinic, or join one”.',
    loading: 'The Pawly Vet header, title and tab dock stay; her card, the plan card and the setting rows are skeletons.',
    error:
      'Turning on auto-accept didn’t save: an alert under the title says it is still off (she keeps reviewing each request), the row shows “Not saved — still off”, and Retry applies it.',
  },
};
