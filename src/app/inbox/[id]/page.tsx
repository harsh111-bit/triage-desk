import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TICKETS } from '@/data/tickets';
import { validateAction } from '@/lib/guardrails';
import { triage } from '@/lib/triage';
import { ReviewPanel } from '@/components/ReviewPanel';

export const dynamic = 'force-dynamic';

const DRAFT_CHECKS = new Set(['no-unbacked-promise', 'no-foreign-data', 'length']);
const fmt = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = TICKETS.find((t) => t.id === id);
  if (!ticket) notFound();
  const r = await triage(ticket);
  const action = validateAction(ticket, r.output.proposedAction);
  const idx = TICKETS.findIndex((t) => t.id === id);
  const next = TICKETS[idx + 1];

  return (
    <>
      <div className="page-head">
        <div>
          <p style={{ margin: '0 0 6px' }}><Link href="/inbox">← Inbox</Link></p>
          <h1>{ticket.subject}</h1>
        </div>
        {next && <Link className="btn" href={`/inbox/${next.id}`}>Next ticket →</Link>}
      </div>

      <div className="review">
        <section className="col panel email" aria-label="Customer email">
          <h2>Customer email</h2>
          <div className="hdr">
            <b>{ticket.fromName}</b> &lt;{ticket.fromEmail}&gt;<br />
            {fmt.format(new Date(ticket.receivedAt))}
          </div>
          <div className="body" data-testid="email-body">{ticket.body}</div>
        </section>

        <section className="col panel" aria-label="What the AI did">
          <h2>What the AI did</h2>
          <div className="step model">
            <h3>1. Classified<span className="who">model</span></h3>
            <p className="row">
              <span className="chip">{r.plan.classification.intent}</span>
              <span className="chip">urgency: {r.plan.classification.urgency}</span>
              <span className="chip">tone: {r.plan.classification.sentiment}</span>
            </p>
          </div>
          <div className="step code">
            <h3>2. Looked up {r.toolResults.length} {r.toolResults.length === 1 ? 'thing' : 'things'}<span className="who">code</span></h3>
            {r.toolResults.length === 0 && <p>No lookups.</p>}
            {r.toolResults.map((t, i) => (
              <details className="tool" key={i}>
                <summary>
                  <span>{t.name}({Object.entries(t.args).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ')})</span>
                  <span>{t.ok ? 'ok' : 'refused'}</span>
                </summary>
                <pre>{JSON.stringify(t.output, null, 2)}</pre>
              </details>
            ))}
          </div>
          <div className="step model">
            <h3>3. Reasoned<span className="who">model</span></h3>
            <p>{r.output.summary}</p>
            {r.output.escalate && <p><b>Escalation:</b> {r.output.escalationReason}</p>}
            <p className="row">{r.output.citations.map((c) => <span className="chip" key={c}>policy: {c}</span>)}</p>
          </div>
          <div className="step code" style={{ borderLeftColor: 'transparent', paddingBottom: 0 }}>
            <h3>4. Checked<span className="who">code</span></h3>
            <p>Guardrails ran on the draft. See the results next to it.</p>
          </div>
        </section>

        <ReviewPanel
          ticket={ticket}
          output={r.output}
          fixedChecks={r.checks.filter((c) => !DRAFT_CHECKS.has(c.id))}
          actionOk={action.ok}
          actionDetail={action.detail}
        />
      </div>
    </>
  );
}
