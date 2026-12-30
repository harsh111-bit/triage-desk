'use client';

import { useEffect, useState } from 'react';
import type { Verdict } from '@/lib/guardrails';

export type Decision = { kind: 'sent' | 'escalated'; at: string; text?: string };
const KEY = 'triage-desk:decisions';

export function readDecisions(): Record<string, Decision> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}
export function writeDecision(id: string, d: Decision | null) {
  try {
    const all = readDecisions();
    if (d) all[id] = d;
    else delete all[id];
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable: decisions just won't persist */
  }
}

const LABEL: Record<Verdict, string> = { ready: 'Ready to approve', 'needs-edit': 'Needs edit', escalate: 'Escalate' };

export function StatusBadge({ id, verdict }: { id: string; verdict: Verdict }) {
  const [d, setD] = useState<Decision | null>(null);
  useEffect(() => setD(readDecisions()[id] ?? null), [id]);
  if (d?.kind === 'sent') return <span className="badge sent">Sent (simulated)</span>;
  if (d?.kind === 'escalated') return <span className="badge escalate">Escalated</span>;
  return <span className={`badge ${verdict}`}>{LABEL[verdict]}</span>;
}
