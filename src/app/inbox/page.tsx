import Link from 'next/link';
import { TICKETS } from '@/data/tickets';
import { triage } from '@/lib/triage';
import { StatusBadge } from '@/components/StatusBadge';

export const dynamic = 'force-dynamic';

const intentLabel: Record<string, string> = {
  refund_request: 'refund', order_status: 'order status', damaged_item: 'damaged / wrong item', billing_issue: 'billing',
  account_change: 'account change', privacy_request: 'privacy', legal_complaint: 'legal', suspicious: 'suspicious',
};

export default async function Inbox() {
  const results = await Promise.all(TICKETS.map((t) => triage(t)));
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Inbox</h1>
          <p>Each email has already been triaged. Open one to review the AI&apos;s work and decide.</p>
        </div>
      </div>
      <ul className="inbox" data-testid="inbox">
        {results.map((r) => (
          <li key={r.ticket.id}>
            <Link href={`/inbox/${r.ticket.id}`} data-testid={`ticket-${r.ticket.id}`}>
              <span className="from">{r.ticket.fromName}</span>
              <span className="subj">
                <span className="s">{r.ticket.subject}</span>
                <span className="meta">
                  <span className="chip">{intentLabel[r.plan.classification.intent]}</span>
                  {r.plan.classification.urgency === 'high' && <span className="chip">urgent</span>}
                  {r.plan.classification.sentiment !== 'calm' && <span className="chip">{r.plan.classification.sentiment}</span>}
                </span>
              </span>
              <StatusBadge id={r.ticket.id} verdict={r.verdict} />
            </Link>
          </li>
        ))}
      </ul>
      <p className="legend">
        <span><span className="badge ready">Ready to approve</span> every check passed</span>
        <span><span className="badge escalate">Escalate</span> rules say a team lead must handle it</span>
        <span><span className="badge needs-edit">Needs edit</span> a check blocked the draft</span>
      </p>
    </>
  );
}
