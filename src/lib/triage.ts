import type { Ticket } from '@/data/tickets';
import { allChecks, verdictOf, type Check, type Verdict } from './guardrails';
import { getModel, type Model } from './model';
import type { Draft, Plan } from './schema';
import { runTools, type ToolResult } from './tools';

export interface TriageResult {
  ticket: Ticket;
  mode: Model['mode'];
  plan: Plan;
  toolResults: ToolResult[];
  output: Draft;
  checks: Check[];
  verdict: Verdict;
}

/** plan → run tools (in code) → draft → guardrails (in code). A person approves the result; nothing is ever sent automatically. */
export async function triage(ticket: Ticket, model: Model = getModel()): Promise<TriageResult> {
  const plan = await model.plan(ticket);
  const toolResults = runTools(plan.toolCalls, ticket.fromEmail);
  const output = await model.draft(ticket, plan, toolResults);
  const checks = allChecks(ticket, plan, output);
  return { ticket, mode: model.mode, plan, toolResults, output, checks, verdict: verdictOf(checks, output.escalate) };
}
