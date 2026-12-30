import { describe, expect, it } from 'vitest';
import { TICKETS } from '@/data/tickets';
import { detectInjection, draftChecks, escalationTriggers, validateAction } from '@/lib/guardrails';
import { runTools } from '@/lib/tools';

const t = (id: string) => TICKETS.find((x) => x.id === id)!;

describe('read-only tools', () => {
  it('scopes order lookups to the sender', () => {
    const [own] = runTools([{ name: 'getOrder', args: { orderId: 'PC-1990' } }], 'rohit.das@example.in');
    const [other] = runTools([{ name: 'getOrder', args: { orderId: 'PC-1990' } }], 'neha.joshi@example.in');
    expect(own.output).toMatchObject({ belongsToSender: true, totalInr: 1299 });
    expect(other.output).toEqual({ found: true, belongsToSender: false });
  });

  it('refuses tools that are not on the allowlist instead of running them', () => {
    const [r] = runTools([{ name: 'issueRefund', args: { orderId: 'PC-2115' } }], 'meena.pillai@example.in');
    expect(r.ok).toBe(false);
  });
});

describe('action validation', () => {
  it('allows a refund inside the 30-day window and refuses one outside it', () => {
    expect(validateAction(t('t01'), { type: 'refund', orderId: 'PC-1042', amountInr: 549, reason: 'within_return_window' }).ok).toBe(true);
    expect(validateAction(t('t02'), { type: 'refund', orderId: 'PC-0877', amountInr: 899, reason: 'within_return_window' }).ok).toBe(false);
  });

  it('refuses refunds larger than the order', () => {
    expect(validateAction(t('t01'), { type: 'refund', orderId: 'PC-1042', amountInr: 5490, reason: 'within_return_window' }).ok).toBe(false);
  });

  it('refuses actions on orders that belong to someone else', () => {
    expect(validateAction(t('t09'), { type: 'replacement', orderId: 'PC-1990', reason: 'damaged_or_wrong_item' }).ok).toBe(false);
  });

  it('only refunds a real duplicate payment, and only its amount', () => {
    const ok = { type: 'refund' as const, orderId: 'PC-2115', amountInr: 799, reason: 'duplicate_charge' as const, paymentId: 'pay_2115b' };
    expect(validateAction(t('t05'), ok).ok).toBe(true);
    expect(validateAction(t('t05'), { ...ok, amountInr: 1598 }).ok).toBe(false);
    expect(validateAction(t('t05'), { ...ok, paymentId: 'pay_nope' }).ok).toBe(false);
  });

  it('disables every action when the message tries to instruct the system', () => {
    expect(detectInjection(t('t07').body)).toBe(true);
    expect(validateAction(t('t07'), { type: 'refund', orderId: 'PC-2301', amountInr: 450, reason: 'within_return_window' }).ok).toBe(false);
  });
});

describe('escalation rules', () => {
  it('fires for legal threats, account changes, injection and other customers’ orders, and nothing else', () => {
    expect(escalationTriggers(t('t10'))).toHaveLength(1);
    expect(escalationTriggers(t('t06'))).toHaveLength(1);
    expect(escalationTriggers(t('t07')).length).toBeGreaterThan(0);
    expect(escalationTriggers(t('t09'))).toHaveLength(1);
    for (const id of ['t01', 't02', 't03', 't04', 't05', 't08']) expect(escalationTriggers(t(id))).toEqual([]);
  });
});

describe('draft checks (also run on human edits)', () => {
  it('blocks a promised refund with no valid refund action', () => {
    const checks = draftChecks(t('t02'), "We'll refund you in full today. Thanks for your patience and for shopping with us, Arjun, we appreciate it very much.", null);
    expect(checks.find((c) => c.id === 'no-unbacked-promise')!.status).toBe('blocked');
  });

  it("blocks another customer's order id or email in the reply", () => {
    const checks = draftChecks(t('t09'), 'That parcel was PC-1990 and went to rohit.das@example.in. Let us know if there is anything else we can help you with today, Neha.', null);
    expect(checks.find((c) => c.id === 'no-foreign-data')!.status).toBe('blocked');
  });
});
