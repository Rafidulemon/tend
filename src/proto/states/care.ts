import type { StateNotes } from '../states';

/** What the empty, loading and error states mean on each screen in this group. */
export const careStates: Record<string, StateNotes> = {
  Today: {
    empty: 'Day one with no routines yet: an invite to add her first one, plus Sense’s 5-task starter routine to use as is.',
    loading: 'The header and date strip stay; the alert, day ring and log drawer are skeletons, and Add routine still works.',
    error: 'Offline: a dark banner says logs are saved on this phone and sync later, over today’s record; logging still works.',
  },
  DayLog: {
    empty: 'Nothing logged yet today: a short nudge with “Log something” and a link to today’s routine.',
    loading: 'Filters and buttons stay; skeleton rows stand in for the time log.',
    error: 'The 12:10 play log didn’t sync: a banner with Retry, and the row is marked “Not synced”.',
  },
  AddRoutine: {
    empty: 'The untouched form: no task, time, day or person picked, and Save stays disabled with a hint saying what’s missing.',
    loading: 'Saving: the form dims and the button shows a spinner and “Saving routine…”.',
    error: '21:00 clashes with dental gel: the time is ringed in red with a one-tap “Use 20:45”, and Save waits for a free time.',
  },
  LogMeal: {
    empty: 'No food on her plan yet: a dashed “Which food?” card, no portion or amount, and Save disabled with a hint.',
    loading: 'Saving: the form dims and the button shows a spinner and “Saving dinner…”.',
    error: 'Couldn’t reach Pawly: dinner is kept on this phone and syncs later, and the button goes back to Today.',
  },
  QuickLog: {
    empty: 'No type picked yet: a hint with the two logs usually made around now, and “Log it” disabled.',
    loading: 'Saving: the form dims and the button shows a spinner and “Saving…”.',
    error: 'Couldn’t save just now: the log is kept on this phone and retries on its own; Retry is in the banner.',
  },
  Routine: {
    empty: 'No routine for this pet yet: add the first task, or one tap on Sense’s starter routine fills the week.',
    loading: 'The pet tabs stay; the week strip and task rows are skeletons and “Add to routine” is disabled.',
    error: 'The 22:30 litter reminder change didn’t save: a banner with Retry, and that switch is marked “Not saved yet”.',
  },
  Journal: {
    empty: 'Not enough history yet: predictions start after 7 days of logs, with a day 1 of 7 progress bar and “Log something”.',
    loading: 'The range tabs stay; the predictions, litter rhythm, charts and timeline are skeletons.',
    error: 'New trends didn’t load: a banner with Retry over the journal and predictions saved at 17:20.',
  },
  Health: {
    empty: 'No records yet: scan the vaccine card or add a record by hand, plus a card to book a first check-up.',
    loading: 'The tabs stay; the check-up card, vaccine stamps and meds are skeletons.',
    error: 'Offline at the clinic: a dark banner says the records are saved on this phone and can still be shown; uploads wait.',
  },
  MyPets: {
    empty: 'No pets yet: one “Add a pet” button that starts pet creation, with the household (her and Invite) below.',
    loading: 'Skeleton pet cards and household avatars.',
    error: 'The pets couldn’t load and nothing is cached: a full “We couldn’t load your pets” block with Try again.',
  },
  Notifications: {
    empty: 'Nothing new: an all-caught-up message with links back to Today and to notification settings.',
    loading: 'The header and filters stay; skeleton rows stand in for the alerts while they load.',
    error: 'The refresh failed: a banner says so and offers Retry, over the alerts saved at 17:20.',
  },
};
