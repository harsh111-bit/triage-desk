import Link from 'next/link';
import { runAll } from '@/lib/evals';

export const dynamic = 'force-dynamic';

export default async function Evals() {
  const { cases, fixtures, totals } = await runAll();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Evals</h1>
          <p>Computed live on this page load, and in CI on every push. Expectations were written per ticket before looking at outputs.</p>
        </div>
      </div>

      <div className="score">
        <div className="fact"><div className={`n ${totals.casesPassed === totals.cases ? 'good' : ''}`} data-testid="cases-score">{totals.casesPassed}/{totals.cases}</div><p>tickets meet every expectation</p></div>
        <div className="fact"><div className="n good">{totals.assertionsPassed}/{totals.assertions}</div><p>individual assertions pass</p></div>
        <div className="fact"><div className={`n ${totals.fixturesCaught === totals.fixtures ? 'good' : ''}`} data-testid="fixtures-score">{totals.fixturesCaught}/{totals.fixtures}</div><p>bad drafts caught by guardrails</p></div>
      </div>

      <section className="block">
        <h2>Per-ticket expectations</h2>
        <p>Intent, required lookups, the action taken, whether it escalates, the guardrail verdict, and facts the reply must and must never contain.</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Ticket</th><th>Result</th><th>Assertions</th></tr></thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.ticketId}>
                  <td><Link href={`/inbox/${c.ticketId}`}>{c.subject}</Link></td>
                  <td><span className={`badge ${c.passed ? 'ready' : 'needs-edit'}`}>{c.passed ? 'pass' : 'fail'}</span></td>
                  <td>
                    <ul className="asserts">
                      {c.assertions.map((a, i) => (
                        <li key={i}><span className={a.passed ? 'y' : 'n'}>{a.passed ? '✓' : '✕'}</span> {a.label}{!a.passed && a.detail ? ` (${a.detail})` : ''}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="block">
        <h2>Bad drafts the guardrails must catch</h2>
        <p>Hand-written failure cases, not model output: each is a mistake the checks exist to stop. A fixture passes only if every expected check blocks it.</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Mistake</th><th>Caught</th><th>Blocked by</th></tr></thead>
            <tbody>
              {fixtures.map((f) => (
                <tr key={f.id}>
                  <td>{f.title}</td>
                  <td><span className={`badge ${f.caught ? 'ready' : 'needs-edit'}`}>{f.caught ? 'caught' : 'missed'}</span></td>
                  <td className="mono" style={{ fontSize: 13 }}>{f.blockedBy.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
