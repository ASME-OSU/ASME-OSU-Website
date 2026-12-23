import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const source = fs.readFileSync('Sponsor Integration.js', 'utf8');
const html = fs.readFileSync('Sponsor ASME Page.html', 'utf8').replace(/<script>[\s\S]*?<\/script>/g, '');

function setup() {
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://org.osu.edu/asme/sponsor-asme/' });
  dom.window.eval(source);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return dom;
}

test('both sponsor forms generate encoded drafts from their own fields', () => {
  const dom = setup();
  const { document, Event } = dom.window;
  const forms = document.querySelectorAll('[data-sponsor-form]');
  assert.equal(forms.length, 2);
  forms.forEach((form, index) => {
    const company = form.querySelector('[data-sponsor-field="company"]');
    company.value = `Company & ${index}`;
    company.dispatchEvent(new Event('input', { bubbles: true }));
    const link = new URL(form.querySelector('.sponsor-form-submit').href);
    assert.equal(link.protocol, 'mailto:');
    assert.equal(link.pathname, 'asme@osu.edu');
    assert.ok(link.searchParams.get('subject').includes(`Company & ${index}`));
    assert.ok(link.searchParams.get('body').includes(`Company: Company & ${index}`));
  });
  dom.window.close();
});

test('tier selection opens and focuses modal; Escape and close button close it', () => {
  const dom = setup();
  const { document, KeyboardEvent } = dom.window;
  const button = document.querySelector('[data-sponsor-tier]');
  const modal = document.getElementById('sponsor-modal');
  button.focus();
  button.click();
  assert.equal(modal.hidden, false);
  assert.equal(modal.querySelector('[data-sponsor-field="tier"]').value, button.getAttribute('data-sponsor-tier'));
  assert.equal(document.activeElement, modal.querySelector('[data-sponsor-field="company"]'));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  assert.equal(modal.hidden, true);
  assert.equal(document.activeElement, button);
  assert.equal(document.documentElement.classList.contains('sponsor-modal-open'), false);
  button.click();
  modal.querySelector('[data-sponsor-modal-close]').click();
  assert.equal(modal.hidden, true);
  dom.window.close();
});

test('loading both inline copies binds only one tier-change handler', () => {
  const dom = setup();
  const { document } = dom.window;
  dom.window.eval(source);
  document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  let changes = 0;
  document.querySelector('#sponsor-modal [data-sponsor-field="tier"]').addEventListener('change', () => changes++);
  document.querySelector('[data-sponsor-tier]').click();
  assert.equal(changes, 1);
  dom.window.close();
});

test('sponsor dialog wraps keyboard focus and restores prior background state',()=>{
 const dom=setup(); const w=dom.window,d=w.document;
 const trigger=d.querySelector('[data-sponsor-tier]'); trigger.focus();trigger.click();
 const modal=d.getElementById('sponsor-modal');
 const first=modal.querySelector('button[data-sponsor-modal-close]'),last=modal.querySelector('.sponsor-form-submit');
 first.focus();first.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Tab',shiftKey:true,bubbles:true,cancelable:true}));assert.equal(d.activeElement,last);
 last.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true}));assert.equal(d.activeElement,first);
 first.click();assert.equal(d.activeElement,trigger);assert.ok(!trigger.closest('[inert]'));dom.window.close();
});

test('each tier button is named for its tier and required fields are marked in both forms', () => {
  const dom = setup();
  const { document } = dom.window;
  for (const card of document.querySelectorAll('.sponsor-tier-card')) {
    const tier = card.querySelector('.sponsor-tier-name').textContent.trim();
    assert.equal(card.querySelector('.sponsor-tier-cta').getAttribute('aria-label'), `Get Started with the ${tier} tier`);
  }
  for (const form of document.querySelectorAll('[data-sponsor-form]')) {
    const fields = [...form.querySelectorAll('[required]')].map(field => [field.dataset.sponsorField, field.getAttribute('autocomplete')]);
    assert.deepEqual(fields, [['company', 'organization'], ['contact', 'name'], ['email', 'email']]);
  }
  dom.window.close();
});

test('tiers are open without the script or on wide screens, and closed rows on phones', () => {
  const page = fs.readFileSync('Sponsor ASME Page.html', 'utf8');
  const script = page.match(/<script>([\s\S]*?sponsor-tier-toggle[\s\S]*?)<\/script>/)[1];
  for (const phone of [false, true]) {
    const dom = setup();
    const { document } = dom.window;
    const cards = [...document.querySelectorAll('.sponsor-tier-card')];
    assert.equal(document.querySelectorAll('.is-closed').length, 0);
    dom.window.matchMedia = () => ({ matches: phone, addEventListener() {} });
    dom.window.eval(script);
    assert.deepEqual(cards.map(card => card.classList.contains('is-closed')), cards.map(() => phone));
    const toggle = cards[0].querySelector('.sponsor-tier-toggle');
    assert.equal(toggle.disabled, !phone, 'the row button only works on phones');
    if (phone) {
      toggle.click();
      assert.equal(toggle.getAttribute('aria-expanded'), 'true');
      assert.equal(cards[0].classList.contains('is-closed'), false);
      assert.equal(cards[1].classList.contains('is-closed'), true);
    }
    dom.window.close();
  }
});
