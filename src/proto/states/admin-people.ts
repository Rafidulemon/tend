import type { StateNotes } from '../states';

/** Pawly Admin Panel and vet web panel (KAN-99): what the empty, loading and error states mean on each screen in this group. */
export const admin_peopleStates: Record<string, StateNotes> = {
  AdminUsers: {
    empty: 'The filters match nobody: the table says so, explains why, and offers Clear filters; the views and counts stay.',
    loading: 'Header, views and filters stay; skeleton rows fill the table, the search is disabled and the range reads Loading.',
    error: 'The accounts service timed out: a banner with the request ID and Retry, the filters kept, the table empty below it.',
  },
  AdminClinics: {
    empty: 'The search for Sylhet matches no practice: the table says Pawly is Dhaka-only for now and offers Clear filters; views and counts stay.',
    loading: 'Header, views and filters stay; skeleton rows fill the table, the search and filters are disabled and the range reads Loading.',
    error: 'Bookings didn’t refresh: a banner with request ADM-91C4 and Retry, and the list from 17:32 stays usable with the filters kept.',
  },
  AdminVetQueue: {
    empty: 'Nobody is waiting: the queue says every application is decided, notes the 08:00 digest, and links to all 142 vets.',
    loading: 'Tabs and filters stay; the stat tiles and queue rows are skeletons and the search is disabled.',
    error: 'The queue didn’t refresh: a banner with request ADM-5B07 and Retry over the queue as of 17:32; opening one rechecks the lock.',
  },
  AdminVetReview: {
    empty: 'Dr. Nasrin withdrew at 17:31: nothing left to review, with links to the next application and the audit trail.',
    loading: 'Header and steps stay; the viewer, thumbnails and side cards are skeletons and every decision button is disabled.',
    error: 'The documents didn’t open (ADM-3D91): the application and checks still show, nothing is logged as viewed, Approve stays locked.',
  },
  AdminSellerQueue: {
    empty: 'No shop is waiting: the queue says so and links to all 61 sellers; the All sellers tab is unchanged.',
    loading: 'Tabs and filters stay; the stat tiles and rows are skeletons and the search is disabled.',
    error: 'The KYC checks service is down (ADM-2E66): checks read Checks not run and Approve is locked; All sellers shows the 17:32 list.',
  },
  AdminSellerReview: {
    empty: 'Changes were requested at 17:20: the page waits for Happy Tails to resubmit and links to PetNest BD and the audit trail.',
    loading: 'Header and steps stay; documents, checks and commission are skeletons and every decision button is disabled.',
    error: 'System checks didn’t run (ADM-2E66): documents and manual checks still work, the payout name isn’t compared, Approve stays locked.',
  },
};
