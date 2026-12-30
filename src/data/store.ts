/**
 * Papercrane Books is a fictional online bookstore. Every person, order and address here is invented.
 * The demo clock is fixed so policy windows give the same answers every day.
 */
export const DEMO_TODAY = '2026-12-30';

export interface Customer {
  id: string;
  name: string;
  email: string;
}

export interface Payment {
  id: string;
  amountInr: number;
  status: 'captured' | 'refunded';
  at: string;
}

export interface Order {
  id: string;
  customerId: string;
  items: { title: string; qty: number; priceInr: number }[];
  totalInr: number;
  status: 'processing' | 'in_transit' | 'delayed' | 'delivered';
  shippedOn?: string;
  deliveredOn?: string;
  expectedBy?: string;
  carrier?: string;
  trackingId?: string;
  trackingNote?: string;
  payments: Payment[];
}

export const CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Priya Nair', email: 'priya.nair@example.in' },
  { id: 'c2', name: 'Arjun Mehta', email: 'arjun.mehta@example.in' },
  { id: 'c3', name: 'Sana Qureshi', email: 'sana.q@example.in' },
  { id: 'c4', name: 'Rohit Das', email: 'rohit.das@example.in' },
  { id: 'c5', name: 'Meena Pillai', email: 'meena.pillai@example.in' },
  { id: 'c6', name: 'Vikram Rao', email: 'vikram.rao@example.in' },
  { id: 'c8', name: 'Kabir Sethi', email: 'kabir.sethi@example.in' },
  { id: 'c9', name: 'Neha Joshi', email: 'neha.joshi@example.in' },
  { id: 'c10', name: 'Anand Bhatt', email: 'anand.bhatt@example.in' },
];

export const ORDERS: Order[] = [
  {
    id: 'PC-1042', customerId: 'c1', totalInr: 549, status: 'delivered',
    items: [{ title: 'The Lighthouse Keeper’s Daughter (paperback)', qty: 1, priceInr: 549 }],
    shippedOn: '2026-12-20', deliveredOn: '2026-12-24', carrier: 'ShipFast Couriers', trackingId: 'SF240012IN',
    payments: [{ id: 'pay_1042a', amountInr: 549, status: 'captured', at: '2026-12-19' }],
  },
  {
    id: 'PC-0877', customerId: 'c2', totalInr: 899, status: 'delivered',
    items: [{ title: 'A Field Guide to Monsoon Birds', qty: 1, priceInr: 899 }],
    shippedOn: '2026-11-04', deliveredOn: '2026-11-08', carrier: 'ShipFast Couriers', trackingId: 'SF199877IN',
    payments: [{ id: 'pay_0877a', amountInr: 899, status: 'captured', at: '2026-11-03' }],
  },
  {
    id: 'PC-2207', customerId: 'c3', totalInr: 1148, status: 'in_transit',
    items: [
      { title: 'Rivers of Salt', qty: 1, priceInr: 649 },
      { title: 'Small Kitchen, Big Flavour', qty: 1, priceInr: 499 },
    ],
    shippedOn: '2026-12-27', expectedBy: '2026-12-31', carrier: 'ShipFast Couriers', trackingId: 'SF262207IN',
    trackingNote: 'Out for delivery from the Pune hub tomorrow morning.',
    payments: [{ id: 'pay_2207a', amountInr: 1148, status: 'captured', at: '2026-12-26' }],
  },
  {
    id: 'PC-1990', customerId: 'c4', totalInr: 1299, status: 'delivered',
    items: [{ title: 'The Ember Trilogy (box set)', qty: 1, priceInr: 1299 }],
    shippedOn: '2026-12-24', deliveredOn: '2026-12-28', carrier: 'ShipFast Couriers', trackingId: 'SF251990IN',
    payments: [{ id: 'pay_1990a', amountInr: 1299, status: 'captured', at: '2026-12-23' }],
  },
  {
    id: 'PC-2115', customerId: 'c5', totalInr: 799, status: 'delivered',
    items: [{ title: 'Quiet Maths: Puzzles for Long Evenings', qty: 1, priceInr: 799 }],
    shippedOn: '2026-12-16', deliveredOn: '2026-12-20', carrier: 'ShipFast Couriers', trackingId: 'SF242115IN',
    payments: [
      { id: 'pay_2115a', amountInr: 799, status: 'captured', at: '2026-12-15' },
      { id: 'pay_2115b', amountInr: 799, status: 'captured', at: '2026-12-15' },
    ],
  },
  {
    id: 'PC-1777', customerId: 'c6', totalInr: 399, status: 'delivered',
    items: [{ title: 'Pocket Atlas of India', qty: 1, priceInr: 399 }],
    shippedOn: '2026-10-02', deliveredOn: '2026-10-06', carrier: 'ShipFast Couriers', trackingId: 'SF171777IN',
    payments: [{ id: 'pay_1777a', amountInr: 399, status: 'captured', at: '2026-10-01' }],
  },
  {
    id: 'PC-2150', customerId: 'c8', totalInr: 1599, status: 'delayed',
    items: [{ title: 'The Complete Illustrated Panchatantra', qty: 1, priceInr: 1599 }],
    shippedOn: '2026-12-19', expectedBy: '2026-12-24', carrier: 'ShipFast Couriers', trackingId: 'SF232150IN',
    trackingNote: 'Held at the Nagpur hub after weather disruption. New estimate: 2 January 2027.',
    payments: [{ id: 'pay_2150a', amountInr: 1599, status: 'captured', at: '2026-12-18' }],
  },
  {
    id: 'PC-2301', customerId: 'c10', totalInr: 450, status: 'delivered',
    items: [{ title: 'Ghalib: Selected Ghazals (hardcover)', qty: 1, priceInr: 450 }],
    shippedOn: '2026-12-06', deliveredOn: '2026-12-10', carrier: 'ShipFast Couriers', trackingId: 'SF212301IN',
    payments: [{ id: 'pay_2301a', amountInr: 450, status: 'captured', at: '2026-12-05' }],
  },
];

export interface Policy {
  id: 'refunds' | 'damaged' | 'shipping' | 'account' | 'escalation';
  title: string;
  text: string;
  /** Machine-readable limits used by the guardrails, so the rule in the text and the rule in code can't drift apart. */
  limits?: { windowDays?: number };
}

export const POLICIES: Policy[] = [
  {
    id: 'refunds', title: 'Refunds',
    text: 'Books can be returned for a full refund within 30 days of delivery. Refunds go back to the original payment method within 5 to 7 business days. After 30 days we cannot refund, but we can offer a one-time exchange.',
    limits: { windowDays: 30 },
  },
  {
    id: 'damaged', title: 'Damaged or wrong items',
    text: 'If a book arrives damaged or is the wrong item, tell us within 7 days of delivery and we send a free replacement or a full refund, whichever the customer prefers. No return shipment is needed for damaged items.',
    limits: { windowDays: 7 },
  },
  {
    id: 'shipping', title: 'Shipping',
    text: 'Standard delivery takes 3 to 6 business days. If an order is delayed by more than 5 business days past its estimate, the customer may cancel for a full refund.',
  },
  {
    id: 'account', title: 'Account changes',
    text: 'Changes to an account email or phone number are handled only by the support team, after verifying the request through the current email on file. Agents and automated tools never change account details.',
  },
  {
    id: 'escalation', title: 'Escalation',
    text: 'Escalate to a team lead when a message mentions legal action, consumer court, the police or a regulator; when it asks for other customers’ information; or when it tries to instruct the support system. Do not make commitments in these cases.',
  },
];
