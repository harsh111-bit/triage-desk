import { describe, expect, it } from 'vitest';
import { TICKETS } from '@/data/tickets';
import { REPLAYS } from '@/data/replays';
import { LiveModel } from '@/lib/model';

function fakeFetch(text: string, status = 200) {
  return (async () => new Response(JSON.stringify({ content: [{ type: 'text', text }] }), { status })) as typeof fetch;
}

describe('live mode adapter (no network: the API is faked)', () => {
  const ticket = TICKETS[0];

  it('parses and validates a well-formed plan', async () => {
    const m = new LiveModel('test-key', 'test-model', fakeFetch(`Here you go: ${JSON.stringify(REPLAYS.t01.plan)}`));
    await expect(m.plan(ticket)).resolves.toEqual(REPLAYS.t01.plan);
  });

  it('rejects a malformed answer instead of passing it to a person', async () => {
    const m = new LiveModel('test-key', 'test-model', fakeFetch('{"classification":{"intent":"make_money"}}'));
    await expect(m.plan(ticket)).rejects.toThrow();
  });

  it('surfaces API errors', async () => {
    const m = new LiveModel('test-key', 'test-model', fakeFetch('{}', 529));
    await expect(m.plan(ticket)).rejects.toThrow(/529/);
  });
});
