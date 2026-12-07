import type { StateNotes } from '../states';

/** Pawly Seller app (KAN-98): what the empty, loading and error states mean on each screen in this group. */
export const sellerApp_moneyStates: Record<string, StateNotes> = {
  SellerPayouts: {
    empty:
      'Approved shop with no sales yet: it explains how he gets paid with a ৳2,450 Salmon & Pea sale as the example (−10% = ৳2,205, delivered Sun 29 Nov, available Sun 6 Dec, paid Tue 8 Dec) and shows bKash ••7741 verified and ready.',
    loading:
      'The Pawly Seller header, title and tab dock stay; the balance card, pending breakdown, November card and payout rows are skeletons, and Request payout waits with a spinner.',
    error:
      'The Tue 24 Nov payout (৳14,902) bounced because bKash has the wallet under “Kamrul Hasan”, not “Paws & Claws Pet Shop”: the money is back in Available (৳28,701), payouts are paused, and “Fix payout account” offers the bKash name or City Bank ••3305.',
  },
  SellerStatement: {
    empty:
      'No orders yet, so no lines: it shows how a line will read (Salmon & Pea ৳2,450 − ৳245 = ৳2,205), keeps the commission rates, and PDF and CSV are greyed out.',
    loading:
      'The header and month switcher stay; the totals card and order lines are skeletons, and the PDF and CSV buttons wait with a spinner.',
    error:
      'The November PDF couldn’t be created: an alert says every line is still here and the CSV works, and the PDF button turns into “Try PDF again”.',
  },
  SellerReports: {
    empty:
      'No sales to report yet: an empty chart outline for the week, a short line on what reports will show, and next steps to check products or start a promotion. The period switch is off.',
    loading:
      'The header and period switch stay (switch disabled); the four figure tiles, the bar chart, the product rows and the customer rows are skeletons.',
    error:
      'Refresh failed: an alert with Retry over the figures saved at 17:35, which already include all 7 orders today, so nothing on screen is wrong, just not live.',
  },
};
