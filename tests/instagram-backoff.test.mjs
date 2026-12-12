import test from 'node:test';
import assert from 'node:assert/strict';
import { withBackoff, InstagramRateLimit } from '../scripts/instagram-backoff.mjs';
import { fetchPublicProfile } from '../scripts/scrape-instagram-feed.mjs';

const limited = seconds => new Response(null, { status: 429, headers: seconds ? { 'Retry-After': seconds } : {} });
const empty = () => new Response('');
const user = { username: 'asmeohiostate', edge_owner_to_timeline_media: { edges: [] } };

test('missing embed and rate-limited profile stop all requests until cooldown', async t => {
  const replies = [empty(), empty(), limited('180'), empty(), empty(), Response.json({data:{user}})];
  t.mock.method(globalThis, 'fetch', async () => replies.shift());
  const result = await withBackoff(fetchPublicProfile, async ms => {
    assert.equal(ms, 180000);
    assert.equal(replies.length, 3);
  });
  assert.deepEqual(result, user);
  assert.equal(replies.length, 0);
});

for (const step of ['embed', 'session', 'profile']) {
  test('persistent 429 at ' + step + ' stops after one delayed retry', async t => {
    const calls = [];
    t.mock.method(globalThis, 'fetch', async url => {
      const stage = url.endsWith('/embed/') ? 'embed' : url.includes('/api/') ? 'profile' : 'session';
      calls.push(stage);
      return stage === step ? limited() : empty();
    });
    const waits = [];
    await assert.rejects(withBackoff(fetchPublicProfile, ms => waits.push(ms)), InstagramRateLimit);
    assert.deepEqual(waits, [120000]);
    assert.equal(calls.filter(x => x === step).length, 2);
    assert.equal(calls.at(-1), step);
  });
}

test('long Retry-After date does not trigger an early retry', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => limited(new Date(Date.now()+600000).toUTCString()));
  await assert.rejects(withBackoff(fetchPublicProfile, assert.fail), /Deferring/);
  assert.equal(fetch.mock.callCount(), 1);
});

test('unrelated failures are surfaced without delay', async () => {
  await assert.rejects(withBackoff(async () => { throw new Error('invalid data'); }, assert.fail), /invalid data/);
});
