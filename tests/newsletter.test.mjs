import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const html = fs.readFileSync('Join Page.html', 'utf8');
const script = fs.readFileSync('Join Page Integration.js', 'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
function setup(fetch, fastTimeout = false, { hash = '', page = html } = {}) {
  const dom = new JSDOM(page, { url: 'https://org.osu.edu/asme/join/' + hash, runScripts: 'outside-only' });
  const w = dom.window;
  w.fetch = fetch;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (fastTimeout) {
    const setTimeout = w.setTimeout.bind(w);
    w.setTimeout = (fn, ms) => setTimeout(fn, ms === 15000 ? 1 : ms);
  }
  w.eval(script);
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  const form = w.document.querySelector('#asmeNewsletterForm');
  for (const [name, value] of Object.entries({ FIRSTNAME: 'Test', LASTNAME: 'Member', OSU_NUMBER: 'test.1', EMAIL: 'test.1@osu.edu', GRADUATION_YEAR: '2028' })) form.elements.namedItem(name).value = value;
  return { dom, w, form, button: form.querySelector('button'), status: w.document.querySelector('#asmeNewsletterStatus'), submit() { return form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); } };
}
const openSteps = w => [...w.document.querySelectorAll('[data-join-step][data-open="true"]')].map(card => card.dataset.joinStep);
const toggle = (w, step) => w.document.querySelector(`[data-join-step="${step}"] .join-step-toggle`);
test('confirmed acceptance stays inline and advances the existing wrapper once', async () => {
  let calls = 0;
  const s = setup(async (url, options) => {
    calls++;
    assert.equal(new URL(url).searchParams.get('isAjax'), '1');
    assert.equal(options.body.get('EMAIL'), 'test.1@osu.edu');
    assert.equal(options.body.get('OSU_NUMBER'), 'test.1');
    assert.equal(options.body.has('html_type'), false);
    assert.equal(options.credentials, 'omit');
    return { ok: true, json: async () => ({ success: true, redirect: 'https://example.invalid/thank-you' }) };
  });
  s.button.focus();
  assert.equal(s.submit(), false, 'native form navigation is canceled');
  await tick();
  assert.match(s.status.className, /--success/);
  assert.equal(s.status.textContent, 'You have been successfully added to the newsletter list.');
  assert.equal(s.form.elements.EMAIL.value, '');
  assert.equal(s.w.location.href, 'https://org.osu.edu/asme/join/');
  assert.equal(s.form.hasAttribute('target'), false);
  assert.equal(s.w.document.querySelector('#joinNewsletterStep').classList.contains('is-complete'), true);
  assert.equal(s.w.document.activeElement.id, 'joinGroupMeButton');
  assert.deepEqual(openSteps(s.w), ['groupme']);
  assert.equal(s.w.document.querySelector('#joinNewsletterStep small').textContent, 'Signed up');
  assert.match(s.w.document.querySelector('#joinStepsStatus').textContent, /signed up/);
  s.submit();
  assert.equal(calls, 1);
  s.dom.window.close();
});
test('provider rejection preserves input and allows correction and retry', async () => {
  let calls = 0;
  const s = setup(async () => (++calls === 1
    ? { ok: false, json: async () => ({ success: false, errors: { EMAIL: 'Please review your email.' } }) }
    : { ok: true, json: async () => ({ success: true }) }));
  s.submit(); await tick();
  assert.match(s.status.className, /--error/);
  assert.equal(s.form.elements.EMAIL.value, 'test.1@osu.edu');
  assert.equal(s.button.disabled, false);
  assert.equal(s.form.elements.EMAIL.validationMessage, 'Please review your email.');
  s.form.elements.EMAIL.dispatchEvent(new s.w.Event('input', { bubbles: true }));
  s.submit(); await tick();
  assert.equal(calls, 2);
  assert.match(s.status.className, /--success/);
  s.dom.window.close();
});
for (const [name, response] of [
  ['malformed JSON', async () => { throw new SyntaxError('Invalid JSON'); }],
  ['unknown response', async () => ({ status: 'ok' })],
  ['non-boolean success', async () => ({ success: 'false' })]
]) test(name + ' cannot complete signup', async () => {
  const s = setup(async () => ({ ok: true, json: response }));
  s.submit(); await tick();
  assert.match(s.status.className, /--error/);
  assert.equal(s.form.elements.EMAIL.value, 'test.1@osu.edu');
  assert.equal(s.button.disabled, false);
  s.dom.window.close();
});
test('timeout cancels the request, retains details, and does not claim acceptance', async () => {
  const s = setup((url, options) => new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(new Error('Aborted')))), true);
  s.submit();
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.match(s.status.className, /--error/);
  assert.match(s.status.textContent, /could not confirm/);
  assert.equal(s.form.elements.EMAIL.value, 'test.1@osu.edu');
  assert.equal(s.button.disabled, false);
  s.dom.window.close();
});
test('invalid inputs and repeat clicks do not create extra requests', async () => {
  let calls = 0, finish;
  const s = setup(() => { calls++; return new Promise(resolve => { finish = resolve; }); });
  s.form.elements.EMAIL.value = '';
  s.submit(); assert.equal(calls, 0);
  s.form.elements.EMAIL.value = 'test.1@osu.edu';
  s.form.elements.OSU_NUMBER.value = '';
  s.submit();
  assert.equal(calls, 0);
  assert.equal(s.form.elements.OSU_NUMBER.validity.valueMissing, true);
  s.form.elements.OSU_NUMBER.value = 'test.1';
  s.submit(); s.submit(); assert.equal(calls, 1);
  finish({ ok: true, json: async () => ({ success: true }) });
  await tick();
  s.dom.window.close();
});

test('requires a four-digit year and accepts OSU or BuckeyeMail addresses', async () => {
  let calls = 0;
  const s = setup(async () => {
    calls++;
    return { ok: true, json: async () => ({ success: true }) };
  });
  try {
    s.form.elements.GRADUATION_YEAR.value = 'abcd';
    s.submit();
    assert.equal(calls, 0);
    assert.equal(s.form.elements.GRADUATION_YEAR.validity.patternMismatch, true);
    s.form.elements.GRADUATION_YEAR.value = '2028';
    s.form.elements.EMAIL.value = 'test@example.invalid';
    s.submit();
    assert.equal(calls, 0);
    assert.equal(s.form.elements.EMAIL.validity.patternMismatch, true);
    s.form.elements.EMAIL.value = 'test.1@BuCkEyEmAiL.OSU.EDU';
    s.submit();
    await tick();
    assert.equal(calls, 1);
    assert.match(s.status.className, /--success/);
  } finally { s.dom.window.close(); }
});

test('confirmation keeps focus on another control when users leave the form while waiting', async () => {
  let finish;
  const s = setup(() => new Promise(resolve => { finish = resolve; }));
  try {
    s.button.focus();
    s.submit();
    const movedFocus = s.w.document.querySelector('#asme-groupme-return .join-step-toggle');
    movedFocus.focus();
    finish({ ok: true, json: async () => ({ success: true }) });
    await tick();
    assert.equal(s.w.document.activeElement, movedFocus);
  } finally { s.dom.window.close(); }
});
test('analytics records sign_up only for a confirmed signup, and GroupMe clicks', async () => {
  let accept = false;
  const s = setup(async () => ({ ok: true, json: async () => ({ success: accept }) }));
  const events = [];
  s.w.gaplusu = (...args) => events.push(args);
  s.submit(); await tick();
  assert.deepEqual(events, [], 'a rejected signup sends no event');
  accept = true;
  s.submit(); await tick();
  assert.deepEqual(JSON.parse(JSON.stringify(events)), [['event', 'sign_up', { method: 'newsletter' }]]);
  s.w.document.querySelector('#joinGroupMeButton').addEventListener('click', e => e.preventDefault());
  s.w.document.querySelector('#joinGroupMeButton').click();
  assert.deepEqual(JSON.parse(JSON.stringify(events[1])), ['event', 'join_groupme', { after_newsletter: true }]);
  s.dom.window.close();
});
test('signup still completes when analytics is missing or throws', async () => {
  const s = setup(async () => ({ ok: true, json: async () => ({ success: true }) }));
  s.w.gaplusu = () => { throw new Error('blocked'); };
  s.submit(); await tick();
  assert.match(s.status.className, /--success/);
  s.dom.window.close();
});

test('steps are written open, closed by the script, and never locked shut', () => {
  const before = new JSDOM(html).window.document;
  assert.equal(before.querySelectorAll('.join-step-toggle[aria-expanded="true"]').length, 3);
  assert.equal(before.querySelector('[data-open]'), null);
  for (const card of before.querySelectorAll('[data-join-step]')) {
    assert.equal(card.querySelector('a[href],button,input'), card.querySelector('.join-step-toggle'), 'the row comes first in its card');
  }
  const { w, dom } = setup(async () => {});
  assert.deepEqual(openSteps(w), ['newsletter']);
  toggle(w, 'groupme').click();
  assert.deepEqual(openSteps(w), ['groupme']);
  assert.equal(toggle(w, 'newsletter').getAttribute('aria-expanded'), 'false');
  toggle(w, 'welcome').click();
  assert.deepEqual(openSteps(w), ['welcome']);
  assert.match(toggle(w, 'welcome').textContent, /Unlocks after GroupMe/);
  toggle(w, 'welcome').click();
  assert.deepEqual(openSteps(w), ['welcome'], 'the one card is never left empty');
  dom.window.close();
});
for (const [hash, step] of [['#newsletter-signup', 'newsletter'], ['#joinGroupMeStep', 'groupme'], ['#joinGroupMeButton', 'groupme'], ['#asme-groupme-return', 'welcome'], ['#unknown', 'newsletter']]) {
  test(`an address ending in ${hash} opens the ${step} step`, () => {
    const { w, dom } = setup(async () => {}, false, { hash });
    assert.deepEqual(openSteps(w), [step]);
    dom.window.close();
  });
}
test('the welcome step opens once the celebration script unlocks it', async () => {
  const { w, dom } = setup(async () => {});
  toggle(w, 'groupme').click();
  w.document.querySelector('#joinGroupMeButton').focus();
  const card = w.document.querySelector('#asme-groupme-return');
  card.querySelector('.asme-return-confirm').disabled = false;
  card.classList.add('is-ready');
  // celebration.js redraws this row with its own words
  w.document.querySelector('#joinWelcomeProgress small').textContent = 'Your Buckeye keepsake';
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.deepEqual(openSteps(w), ['welcome']);
  assert.match(toggle(w, 'welcome').textContent, /Ready for you/);
  assert.equal(w.document.activeElement, card.querySelector('.asme-return-confirm'));
  dom.window.close();
});
test('the earlier page markup, without step rows, still signs up', async () => {
  const old = new JSDOM(html);
  old.window.document.querySelectorAll('.join-step-head').forEach(row => row.remove());
  const s = setup(async () => ({ ok: true, json: async () => ({ success: true }) }), false, { page: old.serialize() });
  s.submit(); await tick();
  assert.match(s.status.className, /--success/);
  assert.equal(s.w.document.querySelector('[data-open]'), null);
  s.dom.window.close();
});
