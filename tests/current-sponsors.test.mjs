import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const load = () => new JSDOM(fs.readFileSync('Current Sponsors Page.html', 'utf8')).window.document;
// The first track of each belt is the real list; the second is a decorative copy for the seamless loop.
const realPlates = document => [...document.querySelectorAll('.partners-belt > .partners-belt__track:not([aria-hidden]) > .partner-plate')];
const plateName = plate => plate.querySelector('.partner-plate__name').textContent.trim();

test('TSMC appears once in Company Partners with its supplied logo and official destination', () => {
  const matches = realPlates(load()).filter(plate => plateName(plate) === 'TSMC');
  assert.equal(matches.length, 1);
  const plate = matches[0];
  assert.equal(plate.querySelector('img').getAttribute('src'), 'https://org.osu.edu/asme/files/2026/09/TSMC-Logo.png');
  assert.deepEqual([...plate.querySelectorAll('a')].map(a => a.href), ['https://www.tsmc.com/english']);
});

test('Company Partners run on three belts: outer rows one way, middle row the other', () => {
  const document = load();
  const belts = [...document.querySelectorAll('.partners-belts__lanes > .partners-belt')];
  assert.deepEqual(belts.map(b => b.classList.contains('partners-belt--reverse')), [false, true, false]);
  for (const belt of belts) {
    const [real, copy, extra] = belt.querySelectorAll(':scope > .partners-belt__track');
    assert.equal(extra, undefined);
    assert.equal(real.hasAttribute('aria-hidden'), false);
    assert.equal(copy.getAttribute('aria-hidden'), 'true');
    const names = list => [...list.querySelectorAll('.partner-plate__name')].map(n => n.textContent.trim());
    assert.deepEqual(names(copy), names(real), 'the copy repeats the row exactly so the loop is seamless');
    for (const link of copy.querySelectorAll('a')) assert.equal(link.getAttribute('tabindex'), '-1');
  }
  const all = realPlates(document).map(plateName);
  assert.equal(all.length, 18);
  assert.equal(new Set(all).size, all.length, 'each partner appears once in the real lists');
});

test('featured sponsors print the same tier in words as on their badge, with descriptions written open', () => {
  const document = load();
  const cards = [...document.querySelectorAll('.sponsors-lower-tier-row > .sponsor-card')];
  assert.equal(cards.length, 8);
  for (const card of cards) {
    const badge = card.querySelector('.sponsor-card-tier-badge').getAttribute('alt').replace(' tier badge', '');
    assert.equal(card.querySelector('.sponsor-card__tier').textContent, `${badge} sponsor`);
    assert.ok(card.querySelector('details.sponsor-card__about').open);
  }
  assert.equal(document.querySelector('h2#featured-sponsors').textContent, 'Featured Sponsors');
});
