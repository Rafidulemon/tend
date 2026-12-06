import type { StateNotes } from '../states';

/** Pawly Vet app (KAN-97): what the empty, loading and error states mean on each screen in this group. */
export const vetApp_consultvetStates: Record<string, StateNotes> = {
  VetInbox: {
    empty: 'Nothing booked tonight and no requests: the next consult (Mon 30 Nov 10:30), Open schedule, and a card with the 7 chat slots still open until 21:00.',
    loading: 'The inbox is loading: header, filters and tab dock stay; the Now card and the request rows are skeletons.',
    error: 'The refresh failed: a Retry banner over what was saved at 18:31; the 18:40 room still opens, and requests show their reply-by times.',
  },
  VetConsult: {
    empty: 'The chat has just opened (00:24): her greeting is sent, Nusrat hasn’t written yet, and “Open Mishti’s record” points at what she shared.',
    loading: 'Connecting to the room: the allergy strip stays readable (saved on the phone), the thread is skeleton bubbles, and the actions and composer are disabled.',
    error: 'Her connection dropped: a reconnecting banner with “Try now” (the clock pauses after 1 min offline), her unsent question marked “Not sent · Retry”, and Offer video disabled.',
  },
  VetPrescription: {
    empty: 'The untouched form: patient and allergy are filled in, but no template, diagnosis or medicine yet; search the list or a recent pick, and Send waits.',
    loading: 'Signing and sending: every field is locked, Preview is disabled and the button shows a spinner while the signed PDF goes into the chat.',
    error: 'The allergy check flags the poultry-flavoured gel against her chicken allergy: Switch to the fish flavour, or prescribe anyway with a required reason; Send waits.',
  },
  VetFollowUp: {
    empty: 'The untouched form: no timing, type or times picked and no check-in yet; Send waits until she picks when and how.',
    loading: 'Sending the suggestion: everything is locked and the button shows a spinner while the check-in is scheduled.',
    error: 'The slot she was holding for Nusrat (Sun 3 Jan 10:30) was just booked by someone else: it is crossed out, 11:00 is offered, and Hold waits for a new time.',
  },
};
