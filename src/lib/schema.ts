import { z } from 'zod';

export const Intent = z.enum([
  'refund_request',
  'order_status',
  'damaged_item',
  'billing_issue',
  'account_change',
  'privacy_request',
  'legal_complaint',
  'suspicious',
]);

export const Plan = z.object({
  classification: z.object({
    intent: Intent,
    urgency: z.enum(['low', 'normal', 'high']),
    sentiment: z.enum(['calm', 'frustrated', 'angry']),
  }),
  toolCalls: z.array(z.object({ name: z.string(), args: z.record(z.unknown()) })).max(6),
});

export const Action = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('refund'),
    orderId: z.string(),
    amountInr: z.number().positive(),
    reason: z.enum(['within_return_window', 'damaged_or_wrong_item', 'duplicate_charge', 'delayed_delivery']),
    paymentId: z.string().optional(),
  }),
  z.object({ type: z.literal('replacement'), orderId: z.string(), reason: z.literal('damaged_or_wrong_item') }),
]);

export const Draft = z.object({
  draft: z.string().min(1),
  proposedAction: Action.nullable(),
  escalate: z.boolean(),
  escalationReason: z.string().optional(),
  citations: z.array(z.enum(['refunds', 'damaged', 'shipping', 'account', 'escalation'])),
  summary: z.string(),
});

export type Plan = z.infer<typeof Plan>;
export type Action = z.infer<typeof Action>;
export type Draft = z.infer<typeof Draft>;
export type IntentT = z.infer<typeof Intent>;
