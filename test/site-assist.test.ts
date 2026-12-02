/**
 * vFarm Assist chat bubble (SITF): the reply reading and the link guard, with
 * Node's own test runner. No network: fetch is stood in.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { askAssist, readReply, safeLink, SITE_ASK_URL, SUPPORT_EMAIL } from '../src/lib/siteAssist.ts';

test('an answer from CST is shown with its site links only', () => {
  const r = readReply(200, {
    ok: true,
    turn_id: 'site_1',
    answer: ' vFarm is a vertical farm cabinet. ',
    links: [
      { label: 'The vFarm page', href: '/vfarm' },
      { label: 'Email support', href: `mailto:${SUPPORT_EMAIL}` },
      { label: 'Elsewhere', href: 'https://example.com' },
      { label: 'Protocol-relative', href: '//example.com' },
      { label: 'Other mail', href: 'mailto:someone@example.com' },
    ],
  });
  assert.equal(r.ok, true);
  assert.equal(r.answer, 'vFarm is a vertical farm cabinet.');
  assert.equal(r.turnId, 'site_1');
  assert.deepEqual(r.links.map((l) => l.href), ['/vfarm', `mailto:${SUPPORT_EMAIL}`]);
});

test('every failure says so and offers the support email', () => {
  for (const [status, words] of [
    [429, 'Too many questions'],
    [503, 'not available'],
    [500, 'not available'],
    [403, 'not available'],
    [400, 'characters or fewer'],
  ] as const) {
    const r = readReply(status, { ok: false });
    assert.equal(r.ok, false);
    assert.match(r.answer, new RegExp(words));
    assert.match(r.answer, /support@bhanetwork\.org/);
    assert.equal(r.links[0].href, `mailto:${SUPPORT_EMAIL}`);
  }
  assert.equal(readReply(200, { ok: true, answer: '' }).ok, false);
});

test('a bad link is dropped', () => {
  assert.equal(safeLink({ label: '', href: '/vfarm' }), null);
  assert.equal(safeLink({ label: 'x', href: 'javascript:alert(1)' }), null);
  assert.equal(safeLink(null), null);
});

test('askAssist posts the question to CST and never throws', async () => {
  let sent: { url: string; body: string } | null = null;
  const ok = (async (url: string, init: RequestInit) => {
    sent = { url, body: String(init.body) };
    return new Response(JSON.stringify({ ok: true, answer: 'Hello', links: [] }), { status: 200 });
  }) as unknown as typeof fetch;
  const r = await askAssist('  What is vFarm?  ', ok);
  assert.equal(r.answer, 'Hello');
  assert.equal(sent!.url, SITE_ASK_URL);
  assert.deepEqual(JSON.parse(sent!.body), { question: 'What is vFarm?' });

  const down = (async () => {
    throw new Error('network');
  }) as unknown as typeof fetch;
  const d = await askAssist('hi', down);
  assert.equal(d.ok, false);
  assert.match(d.answer, /support@bhanetwork\.org/);

  assert.equal((await askAssist('   ', ok)).ok, false);
});
