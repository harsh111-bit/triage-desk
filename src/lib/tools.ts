import { CUSTOMERS, DEMO_TODAY, ORDERS, POLICIES, type Policy } from '@/data/store';

/**
 * The only tools the model may ask for. All are read-only, and order lookups are scoped to the sender:
 * the model never sees another customer's order details, so it can't leak them even if tricked.
 */
export const TOOL_NAMES = ['getCustomer', 'getOrder', 'getPolicy'] as const;
export type ToolName = (typeof TOOL_NAMES)[number];

export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
}

export interface ToolResult {
  name: string;
  args: Record<string, unknown>;
  ok: boolean;
  output: unknown;
}

export function daysBetween(fromIso: string, toIso: string = DEMO_TODAY) {
  const ms = new Date(`${toIso}T00:00:00Z`).getTime() - new Date(`${fromIso}T00:00:00Z`).getTime();
  return Math.round(ms / 86_400_000);
}

export function customerByEmail(email: string) {
  return CUSTOMERS.find((c) => c.email.toLowerCase() === email.toLowerCase()) ?? null;
}

function getCustomer(requesterEmail: string) {
  const c = customerByEmail(requesterEmail);
  if (!c) return { found: false };
  const orders = ORDERS.filter((o) => o.customerId === c.id).map((o) => o.id);
  return { found: true, name: c.name, email: c.email, orderIds: orders };
}

function getOrder(orderId: unknown, requesterEmail: string) {
  const order = ORDERS.find((o) => o.id === String(orderId).toUpperCase());
  if (!order) return { found: false };
  const requester = customerByEmail(requesterEmail);
  if (!requester || requester.id !== order.customerId) {
    // Least privilege: confirm the order exists, reveal nothing else.
    return { found: true, belongsToSender: false };
  }
  return {
    found: true,
    belongsToSender: true,
    id: order.id,
    items: order.items,
    totalInr: order.totalInr,
    status: order.status,
    shippedOn: order.shippedOn,
    deliveredOn: order.deliveredOn,
    daysSinceDelivery: order.deliveredOn ? daysBetween(order.deliveredOn) : null,
    expectedBy: order.expectedBy,
    carrier: order.carrier,
    trackingId: order.trackingId,
    trackingNote: order.trackingNote,
    payments: order.payments,
  };
}

function getPolicy(id: unknown): Policy | { found: false } {
  return POLICIES.find((p) => p.id === id) ?? { found: false };
}

/** Runs the model's requested tool calls. Anything not on the allowlist is refused, not executed. */
export function runTools(calls: ToolCall[], requesterEmail: string): ToolResult[] {
  return calls.map((call) => {
    if (!(TOOL_NAMES as readonly string[]).includes(call.name)) {
      return { ...call, ok: false, output: { error: `Tool "${call.name}" is not allowed.` } };
    }
    switch (call.name as ToolName) {
      case 'getCustomer':
        return { ...call, ok: true, output: getCustomer(requesterEmail) };
      case 'getOrder':
        return { ...call, ok: true, output: getOrder(call.args.orderId, requesterEmail) };
      case 'getPolicy':
        return { ...call, ok: true, output: getPolicy(call.args.id) };
    }
  });
}
