'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Ticket } from '@/data/tickets';
import { draftChecks, inr, type Check } from '@/lib/guardrails';
import type { Draft } from '@/lib/schema';
import { readDecisions, writeDecision, type Decision } from './StatusBadge';

type Props = { ticket: Ticket; output: Draft; fixedChecks: Check[]; actionOk: boolean; actionDetail: string };

const ICON = { pass: '✓', blocked: '✕', flag: '!' } as const;

export function ReviewPanel({ ticket, output, fixedChecks, actionOk, actionDetail }: Props) {
  const [text, setText] = useState(output.draft);
  const [decision, setDecision] = useState<Decision | null>(null);
  useEffect(() => setDecision(readDecisions()[ticket.id] ?? null), [ticket.id]);

  // Draft checks re-run on every keystroke, so a person can't approve an edit that breaks the rules either.
  const checks = useMemo(() => [...fixedChecks, ...draftChecks(ticket, text, output.proposedAction)], [fixedChecks, ticket, text, output.proposedAction]);
  const blocked = checks.filter((c) => c.status === 'blocked');
  const escalating = output.escalate;

  function decide(kind: Decision['kind']) {
    const d: Decision = { kind, at: new Date().toISOString(), text };
    writeDecision(ticket.id, d);
    setDecision(d);
  }
  function undo() {
    writeDecision(ticket.id, null);
    setDecision(null);
    setText(output.draft);
  }

  const a = output.proposedAction;
  return (
    <section className="col panel" aria-label="Draft and decision">
      <h2>Draft reply</h2>
      <label className="sr-only" htmlFor="draft" style={{ position: 'absolute', left: -9999 }}>Draft reply</label>
      <textarea id="draft" className="draft" value={text} onChange={(e) => setText(e.target.value)} disabled={!!decision} data-testid="draft" />

      {a ? (
        <div className={`action-card ${actionOk ? 'ok' : 'bad'}`} data-testid="action-card">
          <b>Proposed action:</b>{' '}
          {a.type === 'refund' ? `Refund ${inr(a.amountInr)} on ${a.orderId} (${a.reason.replaceAll('_', ' ')})` : `Free replacement for ${a.orderId}`}
          <div className="note" style={{ marginTop: 4 }}>{actionDetail} Runs only after approval.</div>
        </div>
      ) : (
        <div className="action-card"><b>Proposed action:</b> none. Reply only.</div>
      )}

      <h2 style={{ marginTop: 14 }}>Guardrails</h2>
      <ul className="checks" data-testid="checks">
        {checks.map((c) => (
          <li key={c.id} className={c.status} data-check={c.id} data-status={c.status}>
            <span className="ic" aria-label={c.status}>{ICON[c.status]}</span>
            <span>{c.label}<span className="d">{c.detail}</span></span>
          </li>
        ))}
      </ul>

      {decision ? (
        <div className="sent" role="status" data-testid="decision">
          <b>{decision.kind === 'sent' ? 'Sent (simulated).' : 'Escalated to a team lead (simulated).'}</b>{' '}
          {decision.kind === 'sent' && a && actionOk ? 'The proposed action would run now. ' : ''}
          Nothing actually leaves this demo.
          <div className="decision"><button className="btn ghost" onClick={undo} data-testid="undo">Undo</button></div>
        </div>
      ) : (
        <div className="decision">
          {escalating ? (
            <button className="btn primary" disabled={blocked.length > 0} onClick={() => decide('escalated')} data-testid="approve">
              Send acknowledgement &amp; escalate
            </button>
          ) : (
            <button className="btn primary" disabled={blocked.length > 0} onClick={() => decide('sent')} data-testid="approve">
              Approve &amp; send
            </button>
          )}
          {!escalating && <button className="btn warn" onClick={() => decide('escalated')} data-testid="escalate">Escalate instead</button>}
          {text !== output.draft && <button className="btn ghost" onClick={() => setText(output.draft)}>Reset draft</button>}
        </div>
      )}
      {!decision && blocked.length > 0 && (
        <p className="note" role="alert" data-testid="blocked-note">
          Approval is locked: {blocked.map((b) => b.label.toLowerCase()).join('; ')}.
        </p>
      )}
      <p className="note">Try editing the draft to promise a refund or mention another order number: the checks update as you type.</p>
    </section>
  );
}
