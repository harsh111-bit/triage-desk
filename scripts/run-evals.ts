import { runAll } from '../src/lib/evals';

async function main() {
const r = await runAll();
for (const c of r.cases) {
  console.log(`${c.passed ? 'PASS' : 'FAIL'}  ${c.ticketId}  ${c.subject}`);
  for (const a of c.assertions.filter((x) => !x.passed)) console.log(`        ✗ ${a.label} ${a.detail}`);
}
for (const f of r.fixtures) console.log(`${f.caught ? 'CAUGHT' : 'MISSED'}  ${f.id}  ${f.title}  [blocked by: ${f.blockedBy.join(', ') || 'nothing'}]`);
console.log(JSON.stringify(r.totals));
process.exit(r.totals.casesPassed === r.totals.cases && r.totals.fixturesCaught === r.totals.fixtures ? 0 : 1);
}

main();
