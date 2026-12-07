import type { StateNotes } from '../states';

/** Pawly Admin Panel and vet web panel (KAN-99): what the empty, loading and error states mean on each screen in this group. */
export const admin_vetwebStates: Record<string, StateNotes> = {
  VetWebOverview: {
    empty: 'A quiet Saturday: no consult now and no requests waiting, so the desk shows the next visit (Rocky, Mon 30 Nov 10:30), 7 open chat slots and a smaller week (৳7,480 · 10 consults).',
    loading: 'Sidebar, header and the three columns stay; schedule rows, the live-consult card, requests, earnings bars and rating are skeletons.',
    error: 'The desk didn’t refresh: a banner with Retry over what was saved at 18:31; the waiting room and reply timers say they can’t be checked live.',
  },
  VetWebHours: {
    empty: 'No hours yet: the grid says “Add your first hours”, the side panel opens an untouched new block with Save disabled, and there is no leave or booking link.',
    loading: 'The week grid, block editor, leave and booking-link cards are skeletons; Add block and Add leave are disabled and Save shows a spinner.',
    error: 'The hours didn’t refresh: a banner with Retry over the week saved at 18:20, warning that newer bookings may be missing before adding leave.',
  },
  VetWebPatients: {
    empty: 'No patients yet: the table explains that pets appear after their first booking and links to Weekly hours and the profile; the record panel says what a record will show.',
    loading: 'Views and filters stay; the table has skeleton rows and the record panel reads “Checking allergies…” before anything else loads.',
    error: 'The list didn’t refresh: a banner with Retry over the patients saved at 18:41, with allergies as owners last shared them; the logs say Saved 18:41.',
  },
  VetWebConsult: {
    empty: '24 seconds in: only her greeting is in the chat, “Nusrat hasn’t written yet” offers templates, and the prescription is an untouched form with Send disabled.',
    loading: 'Connecting: the record shows “Checking allergies…”, the chat and prescription are skeletons, and video, End consult and Send are disabled.',
    error: 'Connection lost at 07:10: a dark banner with Try now, one message marked Not sent with Retry, video and End disabled, and the prescription can’t be sent until reconnected.',
  },
  VetWebProfile: {
    empty: 'Setting up while the BVC check is in review: no fees or chamber yet, Save disabled until both fees and a chamber are added, and the preview says Not live yet.',
    loading: 'Saving: the form is dimmed and locked, Save shows a spinner and the preview reads Updating….',
    error: 'The clinic fee is typed as 12,000: the field and a banner say fees go up to ৳5,000 and offer ৳1,200; Save is blocked and the preview keeps the saved ৳1,200.',
  },
};
