import type { StateNotes } from '../states';

/** Pawly Vet app (KAN-97): what the empty, loading and error states mean on each screen in this group. */
export const vetApp_joinStates: Record<string, StateNotes> = {
  VetSignUp: {
    empty: 'The untouched form from the store (no invite code): nothing filled in, Send code and Continue are disabled with a hint.',
    loading: 'Checking the SMS code: the six digits are in, every field is locked and Continue shows a spinner with “Verifying code…”.',
    error: 'Wrong code: the boxes are ringed in red with “That code doesn’t match — 2 tries left” and a Resend link.',
  },
  VetCredentials: {
    empty: 'A fresh registration step: no BVC number, qualification or speciality, all five documents still to add; Submit waits with a hint.',
    loading: 'Submitting for review: all five documents are uploaded, the fields lock and the button spins with “Sending securely”.',
    error: 'The NID back photo is too blurry: its row is ringed in red with Retake; Submit unlocks once a new photo is in.',
  },
  VetVerify: {
    empty: 'Nothing sent yet: she left halfway, 3 of 5 documents in, and “Continue application” picks up where she stopped.',
    loading: 'Checking the status: the header stays, the checklist and the “While you wait” card are skeletons.',
    error: 'The BVC certificate photo was cut off: the reason, a Retake button and “Resubmit for review”; the other documents stay as they are.',
  },
  VetHome: {
    empty: 'A quiet day: no consults and no requests, tonight’s open chat slots, her next consult (Rocky, Mon 30 Nov 10:30) and this week’s earnings.',
    loading: 'The Pawly Vet header, greeting and tab dock stay; the now card, request card, timeline and earnings are skeletons.',
    error: 'Home couldn’t refresh: a banner with Retry over what was saved at 18:31, and the waiting-room status is shown as unknown.',
  },
  VetRequest: {
    empty: 'No requests waiting: how requests work (2 hours to reply, then confirmed automatically) with Back to Home and Open inbox.',
    loading: 'Skeleton cards for the timer, patient and visit; Accept, Decline and Propose another time are disabled.',
    error: 'Nusrat cancelled while she was reading: a banner explains the refund and the reopened slot, the details dim and the buttons lock.',
  },
};
