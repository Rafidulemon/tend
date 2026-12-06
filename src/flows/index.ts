import { parentCommerceFlows } from './data/parent-commerce';
import { parentCoreFlows } from './data/parent-core';
import { sellerAdminFlows } from './data/seller-admin';
import { vetFlows } from './data/vet';
import type { Flow, OpenQuestion, Role } from './types';
import { validateFlows } from './validate';

export type { Flow, OpenQuestion, Role } from './types';

export const ROLES: { id: Role; title: string; app: string; blurb: string }[] = [
  { id: 'parent', title: 'Pet parent', app: 'Pawly app · iOS and Android', blurb: 'Nusrat signs up, adds Mishti, logs her day, books a vet and shops.' },
  { id: 'vet', title: 'Vet', app: 'Pawly Vet app · iOS and Android', blurb: 'Dr. Farhana gets verified, opens her hours, consults and gets paid.' },
  { id: 'seller', title: 'Seller', app: 'Pawly Seller app · iOS and Android', blurb: 'A Dhanmondi pet shop passes KYC, lists products, ships orders and gets paid.' },
  { id: 'admin', title: 'Admin', app: 'Pawly Admin Panel · web, desktop-first', blurb: 'The ops team verifies vets, approves sellers and refunds orders.' },
];

/** Display order for the 23 KAN-95 flows. */
export const FLOW_ORDER = [
  'parent-signup',
  'parent-add-pet',
  'parent-daily-log',
  'parent-reminders',
  'parent-health-records',
  'parent-book-vet',
  'parent-consult',
  'parent-shop-checkout',
  'parent-membership',
  'vet-signup',
  'vet-hours',
  'vet-accept-booking',
  'vet-consult',
  'vet-prescription',
  'vet-follow-up',
  'vet-payouts',
  'seller-onboarding',
  'seller-add-product',
  'seller-fulfil-order',
  'seller-payouts',
  'admin-verify-vet',
  'admin-approve-seller',
  'admin-refund-order',
];

const all: Flow[] = [...parentCoreFlows, ...parentCommerceFlows, ...vetFlows, ...sellerAdminFlows];
const rank = (id: string) => {
  const i = FLOW_ORDER.indexOf(id);
  return i < 0 ? FLOW_ORDER.length : i;
};

export const FLOWS: Flow[] = [...all].sort((a, b) => rank(a.id) - rank(b.id));
export const FLOW_ERRORS: string[] = validateFlows(FLOWS);
export const MISSING_FLOWS = FLOW_ORDER.filter((id) => !FLOWS.some((f) => f.id === id));

export const flowById = (id: string) => FLOWS.find((f) => f.id === id);
export const flowsByRole = (role: Role) => FLOWS.filter((f) => f.role === role);

/** A question still waiting for an answer (no `decision` yet). */
export const isOpen = (q: OpenQuestion) => !q.decision;
