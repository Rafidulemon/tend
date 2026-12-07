import type { StateNotes } from '../states';

/** Pawly Seller app (KAN-98): what the empty, loading and error states mean on each screen in this group. */
export const sellerApp_ordersStates: Record<string, StateNotes> = {
  SellerOrders: {
    empty: 'Nothing open and no counts: how new orders reach you (loud sound, SMS after 5 min, 30 min to accept), Check low stock, and the last Delivered order.',
    loading: 'Orders are loading: header, status filters, the flow legend and the tab dock stay; the order rows are skeletons and the filters wait.',
    error: 'The refresh failed: a Retry banner over the list saved at 17:38; Tahmina’s timer is greyed (“as of 17:38”) and new orders still arrive by SMS.',
  },
  SellerOrder: {
    empty: 'No order is waiting: a reminder that new orders ring and must be accepted within 30 minutes, with Back to orders and Check low stock.',
    loading: 'The order is loading: deadline, status steps, items and money are skeletons; Decline and Accept are disabled, Accept with a spinner.',
    error: 'The Accept didn’t reach Pawly (no connection): 12 minutes left, customer details stay locked, and “Try Accept again” sits next to Decline.',
  },
  SellerShip: {
    empty: 'The untouched form: no delivery method, slot or parcel size picked yet; Book waits with a hint until the choices are made.',
    loading: 'Booking a rider: the Pawly Express choices are locked and dimmed, and the button shows a spinner while Pawly Express answers.',
    error: 'Pawly Express can’t be reached, so no pickup slots load; Retry shows today’s pickups are full (tomorrow 11:00–13:00 is open), and own courier still works.',
  },
  SellerReturn: {
    empty: 'No return requests: the 7-day window and 48-hour reply rule, Back to orders, and the last completed return (Returned).',
    loading: 'The request is loading: deadline, item, photos and refund are skeletons; Decline and Approve are disabled.',
    error: 'Faisal’s photos didn’t load: a Retry banner and broken photo tiles; Approve still works, but Decline waits until the photos are seen.',
  },
};
