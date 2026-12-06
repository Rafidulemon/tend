import type { StateNotes } from '../states';

/** Pawly Vet app (KAN-97): what the empty, loading and error states mean on each screen in this group. */
export const vetApp_patientsStates: Record<string, StateNotes> = {
  VetPatients: {
    empty: 'A newly approved vet with no patients yet: pets appear after the first booking, with Set your hours and Preview your profile as next steps.',
    loading: 'Header, search, filters and the dock stay; five skeleton rows stand in for the patients and the filters wait.',
    error: 'Refresh failed: a banner with Retry over the list saved at 18:20, warning that what’s due may be out of date.',
  },
  VetPatient: {
    empty: 'Nusrat shared only the basics: the allergy band and key facts still show, the tabs explain there are no records yet, and she can ask Nusrat to share.',
    loading: 'The allergy band reads “Checking allergies…” and Prescribe waits with a spinner until it loads; the facts and tabs are skeletons.',
    error: 'Refresh failed mid-consult: a banner with Retry over the record saved at 18:41; the allergy, plan and vaccines stay readable.',
  },
  VetSchedule: {
    empty: 'No hours yet: Add your first hours explains her profile shows “No open slots yet” and opens a new block; the Cal.com link is offered as optional.',
    loading: 'Header and dock stay; the week grid, block cards and leave are skeletons and Add block waits with a spinner.',
    error: 'Refresh failed: a banner with Retry over the week saved at 18:20, warning that newer bookings may be missing.',
  },
  VetHours: {
    empty: 'Add block with an untouched form: no type, days or hours yet, and Save waits with a hint saying what to pick.',
    loading: 'Saving the chat block: the form is dimmed and locked, and the button shows “Saving block…” with a spinner.',
    error: 'A new Sat, Mon, Wed 12:00–14:00 chat block overlaps the chamber 10:00–13:00: banner, red Start field and clashing days, with “Start at 13:00 instead”.',
  },
};
