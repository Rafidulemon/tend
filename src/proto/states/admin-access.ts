import type { StateNotes } from '../states';

/** Pawly Admin Panel and vet web panel (KAN-99): what the empty, loading and error states mean on each screen in this group. */
export const admin_accessStates: Record<string, StateNotes> = {
  AdminSignIn: {
    empty: 'The untouched sign-in: work email and password empty, Continue disabled with a hint; the brand panel explains 2FA, sessions and logging.',
    loading: 'All 6 digits entered: the boxes and Not you are disabled and Sign in shows a spinner while the code is checked.',
    error: 'A wrong code with 1 try left and a tip about phone time; the next try (the 5th) locks sign-in for 30 minutes, with who to ask.',
  },
  AdminDashboard: {
    empty: 'Every queue is clear: Needs people says nothing is waiting and offers a spot-check of this week’s approvals; the sidebar counts go.',
    loading: 'Header and period switch stay (switch disabled); skeleton KPI cards, queue rows, health rows and activity rows.',
    error: 'The metrics refresh failed: a banner with the request ID and Retry, KPI cards greyed and marked as of 17:30; queues and health stay live.',
  },
  AdminAudit: {
    empty: 'Filters that match nobody (Tanzila Rahman, Refunded, Today): the table says why, points to Finance and offers Clear filters.',
    loading: 'Header, views and filters stay (search and filters disabled, Export off); skeleton rows fill the table and the range reads Loading.',
    error: 'The audit service is down: a banner with Retry, entries saved up to 17:43 stay readable, new ones queue, and Export is paused.',
  },
  AdminSettings: {
    empty: 'First run: Mehedi is the only admin, so the team table shows him and an Invite block; roles and settings are still there.',
    loading: 'Header stays; skeleton team rows, permission cells and settings rows, with Invite, Edit and the switches disabled.',
    error: 'The settings service is down: a banner with Retry shows the copy saved at 17:30 and pauses every change, so nothing half-saves.',
  },
};
