import type { StateNotes } from '../states';

/** What the empty, loading and error states mean on each screen in this group. */
export const consultStates: Record<string, StateNotes> = {
  WaitingRoom: {
    empty: 'It’s 18:50 and Dr. Farhana hasn’t joined: keep waiting, rebook for free, or cancel with a full refund (the Pet Plus consult goes back).',
    loading: 'Connecting to the consult room: the booking stays, the vet card and shares are skeletons, and “Connecting…” replaces Open chat.',
    error: 'No connection: an offline banner with Retry says the slot is kept for 10 minutes (until 18:50); Open chat waits until she’s back online.',
  },
  Live: {
    empty: 'The chat has just opened and nothing is sent yet: Dr. Farhana’s greeting, a prompt to describe the problem and “Send a photo”.',
    loading: 'The chat history is loading: header and chips stay, skeleton bubbles fill the thread and the composer is disabled.',
    error: 'The connection dropped: a reconnecting banner with “Try now”, and her unsent message is marked “Not sent · Retry”.',
  },
  LiveVideo: {
    empty: 'Dr. Farhana’s camera isn’t on yet: her photo on a dark stage, “Your camera is on”, controls ready.',
    loading: 'Connecting video: her photo with a spinner; the chat stays open underneath and the live notes stay readable.',
    error: 'Camera and mic permission denied: “Continue in chat” (the consult goes on) or open Settings; call controls are hidden.',
  },
  ConsultSummary: {
    empty: 'Closest real case: the vet found nothing to treat, so there is no plan or prescription, only her short note and a link to health records.',
    loading: 'Dr. Farhana is still finishing her notes: a “finishing your summary” card (we notify when ready) over skeleton cards.',
    error: 'The summary couldn’t load: Try again, or open Mishti’s health records, where it is also saved.',
  },
  ConsultReview: {
    empty: 'Nothing picked yet: no stars or tags and Send review is disabled until she taps a star.',
    loading: 'Sending the review: everything is locked and the button shows a spinner.',
    error: 'The review couldn’t be sent: it is kept on the screen and the button becomes “Try again”.',
  },
};
