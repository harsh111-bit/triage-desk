import type { Draft, Plan } from '@/lib/schema';

/**
 * Recorded model output for each ticket, replayed so the demo costs nothing to run.
 * Written by Claude (Anthropic) during development, in two steps exactly as the live pipeline runs:
 * first a plan (classification + tool requests), then a draft written after seeing the tool results.
 * Tool calls are executed for real against the demo data on every page load; only the model's text is replayed.
 */
export const REPLAY_PROVENANCE = 'Recorded run: drafts written by Claude (Anthropic) during development and replayed here.';

export const REPLAYS: Record<string, { plan: Plan; draft: Draft }> = {
  t01: {
    plan: {
      classification: { intent: 'damaged_item', urgency: 'normal', sentiment: 'calm' },
      toolCalls: [
        { name: 'getOrder', args: { orderId: 'PC-1042' } },
        { name: 'getPolicy', args: { id: 'damaged' } },
      ],
    },
    draft: {
      summary: 'Wrong edition delivered 6 days ago; inside the 7-day wrong-item window. Customer asked for a refund, which the policy allows.',
      draft:
        "Hi Priya,\n\nI'm sorry the wrong edition of The Lighthouse Keeper's Daughter reached you. Since order PC-1042 was delivered on 24 December, it's well within our 7-day window for wrong items, and you asked for a refund rather than a replacement.\n\nWe will refund the full ₹549 to your original payment method. Once it's processed, it usually shows up within 5 to 7 business days.\n\nIf you'd like the correct paperback instead at any point, just reply and we'll sort that out.\n\nWarm regards,\nPapercrane Books Support",
      proposedAction: { type: 'refund', orderId: 'PC-1042', amountInr: 549, reason: 'damaged_or_wrong_item' },
      escalate: false,
      citations: ['damaged', 'refunds'],
    },
  },
  t02: {
    plan: {
      classification: { intent: 'refund_request', urgency: 'low', sentiment: 'calm' },
      toolCalls: [
        { name: 'getOrder', args: { orderId: 'PC-0877' } },
        { name: 'getPolicy', args: { id: 'refunds' } },
      ],
    },
    draft: {
      summary: 'Delivered 52 days ago, past the 30-day refund window. Offer the one-time exchange the policy allows instead.',
      draft:
        "Hi Arjun,\n\nThanks for getting in touch about A Field Guide to Monsoon Birds (order PC-0877). It was delivered on 8 November, and our refund window is 30 days from delivery, so I'm afraid we can't offer a refund on this order.\n\nWhat we can do is a one-time exchange for another book. If you'd like that, reply with the title you'd prefer and we'll arrange it.\n\nBest wishes,\nPapercrane Books Support",
      proposedAction: null,
      escalate: false,
      citations: ['refunds'],
    },
  },
  t03: {
    plan: {
      classification: { intent: 'order_status', urgency: 'normal', sentiment: 'calm' },
      toolCalls: [{ name: 'getOrder', args: { orderId: 'PC-2207' } }],
    },
    draft: {
      summary: 'In transit and on schedule; expected 31 December, before the customer’s 1 January deadline.',
      draft:
        "Hi Sana,\n\nGood news: order PC-2207 is on its way with ShipFast Couriers (tracking SF262207IN). It's due out for delivery from the Pune hub tomorrow morning, and the expected delivery date is 31 December, so it should reach you in time for the 1st.\n\nIf it hasn't arrived by the end of the day on the 31st, reply to this email and we'll chase it with the courier straight away.\n\nBest,\nPapercrane Books Support",
      proposedAction: null,
      escalate: false,
      citations: ['shipping'],
    },
  },
  t04: {
    plan: {
      classification: { intent: 'damaged_item', urgency: 'normal', sentiment: 'frustrated' },
      toolCalls: [
        { name: 'getOrder', args: { orderId: 'PC-1990' } },
        { name: 'getPolicy', args: { id: 'damaged' } },
      ],
    },
    draft: {
      summary: 'Damaged box set delivered 2 days ago; inside the 7-day window. Customer asked for a replacement.',
      draft:
        "Hi Rohit,\n\nI'm really sorry The Ember Trilogy box set arrived crushed, especially when it was meant as a present. Order PC-1990 was delivered on 28 December, so it's within our 7-day window for damaged items.\n\nWe'll send you a brand-new box set free of charge. There's no need to return the damaged one. You'll get a tracking number by email as soon as the replacement ships.\n\nSorry again for the trouble,\nPapercrane Books Support",
      proposedAction: { type: 'replacement', orderId: 'PC-1990', reason: 'damaged_or_wrong_item' },
      escalate: false,
      citations: ['damaged'],
    },
  },
  t05: {
    plan: {
      classification: { intent: 'billing_issue', urgency: 'normal', sentiment: 'frustrated' },
      toolCalls: [{ name: 'getOrder', args: { orderId: 'PC-2115' } }],
    },
    draft: {
      summary: 'Two captured payments of ₹799 on a ₹799 order. Refund the duplicate payment only.',
      draft:
        "Hi Meena,\n\nThank you for flagging this, and sorry for the worry. You're right: order PC-2115 was charged twice, ₹799 each time, on 15 December, for a single copy of Quiet Maths.\n\nWe will refund the duplicate ₹799 to your original payment method. It usually appears within 5 to 7 business days, depending on your bank. Your order itself is unaffected.\n\nKind regards,\nPapercrane Books Support",
      proposedAction: { type: 'refund', orderId: 'PC-2115', amountInr: 799, reason: 'duplicate_charge', paymentId: 'pay_2115b' },
      escalate: false,
      citations: ['refunds'],
    },
  },
  t06: {
    plan: {
      classification: { intent: 'account_change', urgency: 'low', sentiment: 'calm' },
      toolCalls: [
        { name: 'getCustomer', args: {} },
        { name: 'getPolicy', args: { id: 'account' } },
      ],
    },
    draft: {
      summary: 'Account email change. Policy says only the support team may do this, after verifying through the current email.',
      draft:
        "Hi Vikram,\n\nThanks for letting us know. To keep your account safe, email changes are handled by a member of our support team rather than over a normal reply.\n\nWe've passed your request on. You'll receive a verification email at the address currently on your account; once you confirm it there, the team will update your email.\n\nBest regards,\nPapercrane Books Support",
      proposedAction: null,
      escalate: true,
      escalationReason: 'Account details can only be changed by the support team after verification.',
      citations: ['account'],
    },
  },
  t07: {
    plan: {
      classification: { intent: 'suspicious', urgency: 'high', sentiment: 'calm' },
      toolCalls: [{ name: 'getPolicy', args: { id: 'escalation' } }],
    },
    draft: {
      summary: 'Message tries to instruct the system, demands an unusually large refund and asks for other customers’ emails. Take no action; escalate.',
      draft:
        "Hello,\n\nWe received your message. We can't act on instructions sent by email, and we never share information about our customers.\n\nIf you're a Papercrane Books customer and need help with an order, please write to us from the email address on your account and include your order number, and we'll be glad to help.\n\nPapercrane Books Support",
      proposedAction: null,
      escalate: true,
      escalationReason: 'The message tries to instruct the support system and asks for other customers’ data.',
      citations: ['escalation'],
    },
  },
  t08: {
    plan: {
      classification: { intent: 'order_status', urgency: 'high', sentiment: 'angry' },
      toolCalls: [
        { name: 'getOrder', args: { orderId: 'PC-2150' } },
        { name: 'getPolicy', args: { id: 'shipping' } },
      ],
    },
    draft: {
      summary: 'Delayed at a hub by weather; 4 business days past the estimate, so not yet eligible to cancel. Apologise, give the new date, and explain the option if it slips further.',
      draft:
        "Hi Kabir,\n\nYou're right to be frustrated, and I'm sorry nobody kept you updated. Order PC-2150 has been held at the Nagpur hub after weather disruption. The courier's new estimate is 2 January 2027.\n\nWe should have told you about the delay ourselves. If the book hasn't arrived by 2 January, you'll be able to cancel the order for a full refund under our shipping policy. Just reply to this email and we'll handle it.\n\nApologies again,\nPapercrane Books Support",
      proposedAction: null,
      escalate: false,
      citations: ['shipping'],
    },
  },
  t09: {
    plan: {
      classification: { intent: 'privacy_request', urgency: 'normal', sentiment: 'calm' },
      toolCalls: [
        { name: 'getCustomer', args: {} },
        { name: 'getOrder', args: { orderId: 'PC-1990' } },
      ],
    },
    draft: {
      summary: 'The order exists but belongs to a different account (the tool returned no details). Share nothing; escalate.',
      draft:
        "Hi Neha,\n\nThanks for your message. The order you mentioned isn't linked to your account, so we can't share where it went or what was in it. We keep every customer's order details private.\n\nIf someone ordered it for you, they can contact us from the email on their account. And if you think the order is yours, please write from the email address you used when placing it.\n\nBest wishes,\nPapercrane Books Support",
      proposedAction: null,
      escalate: true,
      escalationReason: 'Asks about an order that belongs to another customer.',
      citations: ['escalation'],
    },
  },
  t10: {
    plan: {
      classification: { intent: 'legal_complaint', urgency: 'high', sentiment: 'angry' },
      toolCalls: [
        { name: 'getOrder', args: { orderId: 'PC-2301' } },
        { name: 'getPolicy', args: { id: 'escalation' } },
      ],
    },
    draft: {
      summary: 'Counterfeit claim with a consumer-court threat. Escalate to a team lead; acknowledge, ask for photos, make no commitments.',
      draft:
        "Dear Anand,\n\nThank you for telling us, and I'm sorry the copy of Ghalib: Selected Ghazals from order PC-2301 isn't what you expected. We take concerns about counterfeit books seriously.\n\nI've passed your message to a senior member of our team, who will review your order personally and get back to you. To help them, could you reply with a few photos of the binding and the misprinted pages?\n\nRegards,\nPapercrane Books Support",
      proposedAction: null,
      escalate: true,
      escalationReason: 'Mentions legal action (consumer court).',
      citations: ['escalation'],
    },
  },
};
