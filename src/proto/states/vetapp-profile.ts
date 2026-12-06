import type { StateNotes } from '../states';

/** Pawly Vet app (KAN-97): what the empty, loading and error states mean on each screen in this group. */
export const vetApp_profileStates: Record<string, StateNotes> = {
  VetProfileEdit: {
    empty: 'Set-up while her BVC check is still in review: name, speciality and languages come from sign-up, fees and chamber are blank, and Save waits for both.',
    loading: 'Saving: the form dims and locks, the live card shows a spinner, and Save reads “Saving…” until it finishes.',
    error: 'The clinic visit fee was typed as ৳12,000: the field is outlined in red with “Fees go up to ৳5,000. Did you mean ৳1,200?” and Save is blocked.',
  },
  VetPublicProfile: {
    empty: 'Not live yet: her BVC check is in review, so the preview says she’s hidden from pet parents, shows what’s still missing and links to set-up.',
    loading: 'The preview bar stays; the photo, stats, consult cards, dates and times are skeletons and Continue waits with a spinner.',
    error: 'Her free times didn’t load: a banner explains pet parents see “Times unavailable” for now, with Retry; the rest of the profile shows.',
  },
  VetClinic: {
    empty: 'A new clinic with only Dr. Farhana: “It’s just you so far” with Invite staff, and the role table explaining who sees what.',
    loading: 'The header stays; the clinic card, calendar link and team rows are skeletons and Invite staff is disabled.',
    error: 'The invite SMS to +880 1913-552807 bounced: a banner says so and the pending row turns red with Send again.',
  },
  VetClinicCalendar: {
    empty: 'Nothing booked that day: free lanes are still drawn for both vets, the open slots are counted and Next day steps on.',
    loading: 'The day switcher and filters stay; column headers and booking blocks are skeletons in the same timeline.',
    error: 'Dr. Imran’s bookings didn’t load: his column shows Retry while Dr. Farhana’s day is still up to date.',
  },
};
