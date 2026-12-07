import type { StateNotes } from '../states';

/** Pawly Admin Panel and vet web panel (KAN-99): what the empty, loading and error states mean on each screen in this group. */
export const admin_contentStates: Record<string, StateNotes> = {
  AdminContent: {
    empty: 'No app banners yet: the App banners view says the home shows routines only, and New banner opens a blank editor with Publish disabled until it is complete.',
    loading: 'Header, content-type views and filters stay; skeleton rows fill the table, search, Export and New banner are disabled.',
    error: 'The list didn’t refresh: a banner with the request ID and Retry over the cached list; in the editor, a HEIC photo upload is refused and the old photo kept.',
  },
  AdminCampaigns: {
    empty: 'No campaigns yet: zeroed KPIs, the “412 trials end this week” suggestion and a New campaign button in the empty table.',
    loading: 'Header, views and filters stay; skeleton KPI numbers and table rows, New campaign and Export disabled.',
    error: 'The SMS provider stopped answering: a banner says SMS waits and quiet hours still apply, push and email still send; the builder repeats it for SMS.',
  },
  AdminSupport: {
    empty: 'No open tickets and nothing to moderate: an all-caught-up block with the day’s reply time and a link to solved tickets.',
    loading: 'Tabs, views and filters stay; skeleton KPIs and ticket and moderation rows while the queues load.',
    error: 'New chat messages aren’t arriving: a banner over tickets as of 17:40, and replies in the conversation panel are queued to send later.',
  },
  AdminReports: {
    empty: 'The refunds report for today filtered to Nagad has nothing: the report says so and offers Show all providers; schedules and history stay.',
    loading: 'Header, report picker, range and filters stay; skeleton numbers, bars and rows in the report, schedules and export history.',
    error: 'Figures are 25 minutes behind: a banner with Retry, numbers up to 17:20, and a failed export at the top of the history.',
  },
};
