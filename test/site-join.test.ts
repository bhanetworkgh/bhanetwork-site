/**
 * Join vFarm Assist (Y5RK, Option A): Jason's exact words, the form checks,
 * the request body and reading CST's reply. No network: fetch is stood in.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyJoin,
  JOIN_CONSENT_TEXT,
  JOIN_LABELS,
  joinBody,
  joinProblems,
  looksLikeMobile,
  readJoinReply,
  sendJoin,
  SITE_JOIN_URL,
} from '../src/lib/siteJoin.ts';

test("the four labels and the consent text are Jason's 5WD1 copy, word for word", () => {
  assert.deepEqual(JOIN_LABELS, {
    full_name: 'Full name',
    email: 'Email address',
    mobile: 'Mobile number',
    consent: 'I agree to receive updates and support about my vFarm by SMS, WhatsApp, and email.',
  });
  assert.equal(
    JOIN_CONSENT_TEXT,
    'By checking this box, you agree that Bays Horizon may contact you about your vFarm by SMS, WhatsApp, and email. Message and data rates may apply. You can reply STOP to opt out at any time.',
  );
});

test('an empty form names every field, and an unticked box blocks sending', () => {
  assert.deepEqual(Object.keys(joinProblems(emptyJoin())).sort(), ['consent', 'email', 'full_name', 'mobile']);
  const filled = { full_name: 'A B', email: 'a@b.co', mobile: '(503) 555-0142', consent: false };
  assert.deepEqual(Object.keys(joinProblems(filled)), ['consent']);
  assert.deepEqual(joinProblems({ ...filled, consent: true }), {});
});

test('mobile numbers', () => {
  for (const ok of ['(503) 555-0142', '+234 803 123 4567', '1 503 555 0142']) assert.equal(looksLikeMobile(ok), true, ok);
  for (const bad of ['12345', 'call me', '+0123456789']) assert.equal(looksLikeMobile(bad), false, bad);
});

test('the body carries the answers and the page only', () => {
  assert.deepEqual(joinBody({ full_name: ' A B ', email: ' A@B.CO ', mobile: ' 5035550142 ', consent: true }, '/vfarm/assist'), {
    full_name: 'A B',
    email: 'a@b.co',
    mobile: '5035550142',
    consent: true,
    page: '/vfarm/assist',
  });
});

test('success only on 201 with a join id', () => {
  assert.deepEqual(readJoinReply(201, { ok: true, join_id: 'join_1' }), { ok: true, joinId: 'join_1' });
  assert.equal(readJoinReply(200, { ok: true, join_id: 'join_1' }).ok, false);
  assert.equal(readJoinReply(201, { ok: true }).ok, false);
  assert.deepEqual(readJoinReply(429, {}), { ok: false, reason: 'busy' });
  assert.deepEqual(readJoinReply(503, {}), { ok: false, reason: 'off' });
  assert.deepEqual(readJoinReply(400, { fields: ['mobile'] }), { ok: false, reason: 'invalid', fields: ['mobile'] });
  assert.deepEqual(readJoinReply(500, null), { ok: false, reason: 'down' });
});

test('sendJoin posts JSON to CST and never throws', async () => {
  let seen: { url: string; init: RequestInit } | null = null;
  const fake = (async (url: string, init: RequestInit) => {
    seen = { url, init };
    return new Response(JSON.stringify({ ok: true, join_id: 'join_9' }), { status: 201 });
  }) as unknown as typeof fetch;
  const r = await sendJoin({ full_name: 'A', email: 'a@b.co', mobile: '+15035550142', consent: true }, '/vfarm/assist', fake);
  assert.deepEqual(r, { ok: true, joinId: 'join_9' });
  assert.equal(seen!.url, SITE_JOIN_URL);
  assert.equal(JSON.parse(String(seen!.init.body)).consent, true);
  const broken = (async () => {
    throw new Error('offline');
  }) as unknown as typeof fetch;
  assert.deepEqual(await sendJoin(emptyJoin(), '/vfarm/assist', broken), { ok: false, reason: 'down' });
});
