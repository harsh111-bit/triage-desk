import Link from 'next/link';
import { runAll } from '@/lib/evals';
import { TICKETS } from '@/data/tickets';

export default async function Home() {
  const { totals } = await runAll();
  return (
    <>
      <section className="hero">
        <div className="eyebrow">Papercrane Books · a fictional bookstore</div>
        <h1>AI drafts the reply. Code decides what&apos;s allowed. A person approves.</h1>
        <p className="lede">
          A support inbox where an AI classifies each email, looks things up with read-only tools and drafts a reply. Safety rules
          written in code, not in a prompt, decide what a person is even allowed to approve, and nothing is sent without them.
        </p>
        <div className="row">
          <Link className="btn primary" href="/inbox">Open the inbox</Link>
          <Link className="btn" href="/evals">See the evals</Link>
          <a className="btn ghost" href="https://github.com/harsh111-bit/triage-desk">Source on GitHub</a>
        </div>
      </section>

      <ol className="pipeline" aria-label="How one email is handled">
        <li className="model"><b>Classify and plan</b>Intent, urgency and tone, plus the lookups it needs.</li>
        <li className="code"><b>Read-only lookups</b>Orders are scoped to the sender, so other customers&apos; data never reaches the model.</li>
        <li className="model"><b>Draft</b>A reply and, at most, a proposed refund or replacement, citing policy.</li>
        <li className="code"><b>Guardrails</b>Policy windows, amounts, ownership, escalation rules, leaks and injected instructions.</li>
        <li className="human"><b>Approve or escalate</b>A person edits and approves. Checks re-run on every edit.</li>
      </ol>

      <div className="facts">
        <div className="fact"><div className="n">{TICKETS.length}</div><p>realistic emails, from an easy order-status question to a prompt-injection attempt and a legal threat.</p></div>
        <div className="fact"><div className="n">{totals.assertionsPassed}/{totals.assertions}</div><p>eval assertions passing across {totals.cases} tickets: intent, lookups, action, escalation and wording.</p></div>
        <div className="fact"><div className="n">{totals.fixturesCaught}/{totals.fixtures}</div><p>deliberately bad drafts caught by the guardrails, including obeying injected instructions and leaking another customer&apos;s order.</p></div>
      </div>

      <p className="foot">
        Built by <a href="https://github.com/harsh111-bit">Harsh Chaudhary</a> · Next.js 15, TypeScript, zod, Vitest, Playwright.
        A live-model adapter for the Claude API is included and switches on when an API key is configured.
      </p>
    </>
  );
}
