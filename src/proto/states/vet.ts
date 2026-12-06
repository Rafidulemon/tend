import type { StateNotes } from '../states';

/** What the empty, loading and error states mean on each screen in this group. */
export const vetStates: Record<string, StateNotes> = {
  Sense: {
    empty: 'Not enough logs yet: Sense explains it needs about a week (3 of 7 days so far) and links to Today; asking still works.',
    loading: 'Sense is thinking: a “Reading Mishti’s passport and journal…” line over skeleton cards in the same layout.',
    error: 'Sense can’t be reached: a short note that reminders and logging still work, with Try again and Talk to a vet.',
  },
  SenseChat: {
    empty: 'A new conversation: what Sense can answer and four suggested questions; tapping one asks it and Sense starts typing.',
    loading: 'Sense is typing an answer to “What about ilish?”: three dots in a lilac bubble, and Send waits.',
    error: 'Sense couldn’t be reached, so “What about ilish?” is marked Not sent with a Retry link; the earlier answer stays.',
  },
  Vets: {
    empty: 'No vet matches Available now + Behaviour: “Clear filters” brings the list back, and Dr. Sadia (free tomorrow) is suggested.',
    loading: 'Search, filters and the tab bar stay; a dark skeleton card and three skeleton rows stand in for the vets.',
    error: 'The vet list couldn’t load: a full-screen message with Try again; bookings and the passport are saved on the phone.',
  },
  VetsMap: {
    empty: 'No verified vets within 1 km: the radius is drawn around her, the nearest (Dr. Farhana, 1.1 km) is named, and “Widen to 3 km” shows the pins.',
    loading: 'Map tiles and pins are loading: the map shimmers, pins are grey circles and the bottom sheet shows skeleton rows.',
    error: 'Location is off: no dot and no distances, the map falls back to Dhanmondi (her home area) with Turn on, or she can search an area.',
  },
  VetProfile: {
    empty: 'No free slots this week: the days are greyed out, her next free time (Thu 10 Dec, 10:00) is offered, or Notify me.',
    loading: 'The profile shows at once; the date strip and time slots are skeletons and Continue waits with a spinner.',
    error: 'The 10:30 slot was just taken by someone else: it is crossed out, nothing was charged, and she picks 10:00 or 12:30 to continue.',
  },
  BookingPay: {
    empty: 'No saved payment method yet: nothing is preselected, bKash asks to link a wallet, and Pay waits until she picks one.',
    loading: 'Waiting for bKash to confirm: a sheet asks her to approve ৳1,200 in bKash and not close Pawly; the slot stays held.',
    error: 'The payment was cancelled in bKash: nothing was taken, the slot is still held (7:12), and she can try again or pick another method.',
  },
  Booked: {
    empty: 'A confirmation has nothing to be empty of, so this is the closest real case: an old link to a visit that was cancelled and refunded, with “Book a new time”.',
    loading: 'Confirming the booking after bKash approved it: a spinner, the visit details, a skeleton booking total, and Calendar / Directions wait.',
    error: 'bKash hasn’t confirmed the payment yet: the booking is marked Pending, the slot is held, we’ll notify her, and she shouldn’t pay again.',
  },
};
