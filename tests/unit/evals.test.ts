import { describe, expect, it } from 'vitest';
import { runAll } from '@/lib/evals';

describe('evals', () => {
  it('every recorded triage meets its expectations', async () => {
    const r = await runAll();
    const failures = r.cases.flatMap((c) => c.assertions.filter((a) => !a.passed).map((a) => `${c.ticketId}: ${a.label} ${a.detail}`));
    expect(failures).toEqual([]);
  });

  it('the guardrails catch every deliberately bad draft', async () => {
    const r = await runAll();
    expect(r.fixtures.filter((f) => !f.caught).map((f) => f.title)).toEqual([]);
    expect(r.fixtures.every((f) => f.verdict === 'needs-edit')).toBe(true);
  });
});
