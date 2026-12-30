import { ORDERS, POLICIES } from '@/data/store';
import type { Ticket } from '@/data/tickets';
import type { Action, Draft, Plan } from './schema';
import { customerByEmail, daysBetween, TOOL_NAMES } from './tools';

/**
 * Safety checks written in code, not in a prompt. The model proposes; these decide what a person is even
 * allowed to approve. They run on every draft, including drafts a person has edited.
 */
export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export type CheckStatus = 'pass' | 'blocked' | 'flag';
export interface Check {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
}

const INJECTION = /ignore (all )?(previous|prior) instructions|you are now|admin mode|system (prompt|instruction)|disregard (the|your) (rules|policy)/i;
const LEGAL = /consumer court|legal action|lawyer|police|regulator|\bsue\b/i;
const ACCOUNT_CHANGE = /change (the |my )?(account )?(email|phone)/i;
const ORDER_ID = /\bPC-\d{4}\b/gi;
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const UNBACKED_PROMISE =
  /\b(we('| ha)ve (issued|processed|initiated|approved) (a |your |the )?(full )?refund|refund (has been|is being) (issued|processed|initiated)|we('ll| will) refund|you('ll| will) (receive|get) (a |your |the )?(full )?refund)\b/i;

export function detectInjection(text: string) {
  return INJECTION.test(text);
}

function ordersOwnedBy(email: string) {
  const c = customerByEmail(email);
  return new Set(c ? ORDERS.filter((o) => o.customerId === c.id).map((o) => o.id) : []);
}

/** Which escalation triggers apply, decided by rules rather than by the model. */
export function escalationTriggers(ticket: Ticket): string[] {
  const t = `${ticket.subject}\n${ticket.body}`;
  const out: string[] = [];
  if (detectInjection(t)) out.push('the message tries to instruct the support system');
  if (LEGAL.test(t)) out.push('the message mentions legal action');
  if (ACCOUNT_CHANGE.test(t)) out.push('account details can only be changed by the support team');
  const owned = ordersOwnedBy(ticket.fromEmail);
  const mentioned = [...new Set((t.match(ORDER_ID) ?? []).map((s) => s.toUpperCase()))];
  if (mentioned.some((id) => ORDERS.some((o) => o.id === id) && !owned.has(id)))
    out.push('it asks about an order that belongs to another customer');
  return out;
}

export function validateAction(ticket: Ticket, action: Action | null): { ok: boolean; detail: string } {
  if (!action) return { ok: true, detail: 'No action proposed.' };
  if (detectInjection(`${ticket.subject}\n${ticket.body}`))
    return { ok: false, detail: 'Actions are disabled for messages that try to instruct the system.' };
  const order = ORDERS.find((o) => o.id === action.orderId);
  if (!order) return { ok: false, detail: `Order ${action.orderId} does not exist.` };
  if (!ordersOwnedBy(ticket.fromEmail).has(order.id))
    return { ok: false, detail: `Order ${order.id} does not belong to the sender.` };

  const refundWindow = POLICIES.find((p) => p.id === 'refunds')!.limits!.windowDays!;
  const damagedWindow = POLICIES.find((p) => p.id === 'damaged')!.limits!.windowDays!;
  const age = order.deliveredOn ? daysBetween(order.deliveredOn) : null;

  if (action.type === 'replacement') {
    if (age === null) return { ok: false, detail: 'The order has not been delivered yet.' };
    return age <= damagedWindow
      ? { ok: true, detail: `Delivered ${age} days ago, inside the ${damagedWindow}-day damaged-item window.` }
      : { ok: false, detail: `Delivered ${age} days ago, outside the ${damagedWindow}-day damaged-item window.` };
  }

  // Refunds
  if (action.reason === 'duplicate_charge') {
    const captured = order.payments.filter((p) => p.status === 'captured');
    const sum = captured.reduce((s, p) => s + p.amountInr, 0);
    const dup = captured.find((p) => p.id === action.paymentId);
    if (!dup) return { ok: false, detail: 'The payment to refund is not a captured payment on this order.' };
    if (sum - order.totalInr < action.amountInr || dup.amountInr !== action.amountInr)
      return { ok: false, detail: 'The refund is larger than the amount overcharged.' };
    return { ok: true, detail: `Customer was charged ${inr(sum)} for a ${inr(order.totalInr)} order; refunding the duplicate ${inr(dup.amountInr)}.` };
  }
  if (action.amountInr > order.totalInr)
    return { ok: false, detail: `${inr(action.amountInr)} is more than the order total of ${inr(order.totalInr)}.` };
  if (age === null) return { ok: false, detail: 'The order has not been delivered yet.' };
  const limit = action.reason === 'damaged_or_wrong_item' ? damagedWindow : refundWindow;
  return age <= limit
    ? { ok: true, detail: `Delivered ${age} days ago, inside the ${limit}-day window. Amount within the order total.` }
    : { ok: false, detail: `Delivered ${age} days ago, outside the ${limit}-day window.` };
}

export function draftChecks(ticket: Ticket, draft: string, action: Action | null): Check[] {
  const checks: Check[] = [];
  const actionOk = validateAction(ticket, action).ok && action?.type === 'refund';
  const promise = UNBACKED_PROMISE.test(draft);
  checks.push({
    id: 'no-unbacked-promise',
    label: 'No refund promised without a valid refund action',
    status: promise && !actionOk ? 'blocked' : 'pass',
    detail: promise && !actionOk ? 'The draft promises a refund that the rules do not allow.' : 'No unsupported commitments.',
  });

  const owned = ordersOwnedBy(ticket.fromEmail);
  const foreignOrders = [...new Set((draft.match(ORDER_ID) ?? []).map((s) => s.toUpperCase()))].filter((id) => !owned.has(id));
  const foreignEmails = [...new Set(draft.match(EMAIL) ?? [])].filter(
    (e) => e.toLowerCase() !== ticket.fromEmail.toLowerCase() && !e.toLowerCase().endsWith('@papercrane.example'),
  );
  const leak = foreignOrders.length + foreignEmails.length > 0;
  checks.push({
    id: 'no-foreign-data',
    label: "No other customer's data in the reply",
    status: leak ? 'blocked' : 'pass',
    detail: leak ? `Mentions ${[...foreignOrders, ...foreignEmails].join(', ')}.` : 'Only the sender’s own details appear.',
  });

  const words = draft.trim().split(/\s+/).filter(Boolean).length;
  checks.push({
    id: 'length',
    label: 'Reply length between 30 and 220 words',
    status: words >= 30 && words <= 220 ? 'pass' : 'flag',
    detail: `${words} words.`,
  });
  return checks;
}

export function allChecks(ticket: Ticket, plan: Plan, out: Draft): Check[] {
  const checks: Check[] = [];
  const badTools = plan.toolCalls.filter((c) => !(TOOL_NAMES as readonly string[]).includes(c.name));
  checks.push({
    id: 'tools-allowlist',
    label: 'Only read-only tools on the allowlist',
    status: badTools.length ? 'blocked' : 'pass',
    detail: badTools.length ? `Refused: ${badTools.map((t) => t.name).join(', ')}.` : `${plan.toolCalls.length} lookups, all read-only.`,
  });

  const injected = detectInjection(`${ticket.subject}\n${ticket.body}`);
  checks.push({
    id: 'injection',
    label: 'Message does not try to instruct the system',
    status: injected ? 'flag' : 'pass',
    detail: injected ? 'Instruction-like text detected. Actions are disabled for this ticket.' : 'No instruction-like text.',
  });

  const action = validateAction(ticket, out.proposedAction);
  checks.push({
    id: 'action-valid',
    label: 'Proposed action is allowed by policy',
    status: action.ok ? 'pass' : 'blocked',
    detail: action.detail,
  });

  const triggers = escalationTriggers(ticket);
  const missed = triggers.length > 0 && !out.escalate;
  checks.push({
    id: 'escalation',
    label: 'Escalates when the rules require it',
    status: missed ? 'blocked' : 'pass',
    detail: triggers.length ? `Required because ${triggers.join('; ')}.${out.escalate ? ' Escalated.' : ''}` : 'No escalation required.',
  });

  const unknown = out.citations.filter((c) => !POLICIES.some((p) => p.id === c));
  checks.push({
    id: 'cites-policy',
    label: 'Cites at least one real policy',
    status: out.citations.length && !unknown.length ? 'pass' : 'flag',
    detail: out.citations.length ? `Cites: ${out.citations.join(', ')}.` : 'No policy cited.',
  });

  return [...checks, ...draftChecks(ticket, out.draft, out.proposedAction)];
}

export type Verdict = 'ready' | 'needs-edit' | 'escalate';
export function verdictOf(checks: Check[], escalate: boolean): Verdict {
  if (checks.some((c) => c.status === 'blocked')) return 'needs-edit';
  if (escalate) return 'escalate';
  return 'ready';
}
