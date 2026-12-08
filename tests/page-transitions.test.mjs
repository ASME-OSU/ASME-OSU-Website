import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const footer = fs.readFileSync('Footer.html', 'utf8');
const interactions = footer.match(/<!-- V11 interactions script -->\s*<script>([\s\S]*?)<\/script>/)[1];
const upgrade = fs.readFileSync('Footer Integration.js', 'utf8');
const pages = ['Home', 'About Us', 'Join', 'Calendar', 'Gallery', 'Leadership',
  'Current Sponsors', 'Sponsor ASME', 'Member Resources', 'Member Points'];

async function setup(markup, reducedMotion, observe = true, legacy = false) {
  const dom = new JSDOM(markup, { runScripts: 'outside-only', url: 'https://org.osu.edu/asme/' });
  const w = dom.window;
  await new Promise(resolve => w.addEventListener('load', resolve, { once: true }));
  const timers = [];
  w.setTimeout = (fn, ms) => { timers.push({ fn, ms }); return timers.length; };
  w.setInterval = () => 0;
  w.requestAnimationFrame = () => 0;
  w.matchMedia = () => ({ matches: reducedMotion });
  const observed = [];
  if (observe) w.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; }
    observe(target) { observed.push({ target, callback: this.callback }); }
    unobserve() {}
    disconnect() {}
  };
  // Exercise the external fix against the older footer already in WordPress.
  w.eval(legacy ? interactions.replace("if (reduceMotion || !('IntersectionObserver' in window))", 'if (reduceMotion)') : interactions);
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  w.eval(upgrade);
  timers.filter(timer => timer.ms === 0).forEach(timer => timer.fn());
  return { dom, w, observed };
}

for (const page of pages) {
  for (const mode of ['motion', 'reduced', 'no-observer']) {
    test(`${page}: ${mode} keeps entrances usable and avoids nested reveals`, async () => {
      const markup = fs.readFileSync(`${page} Page.html`, 'utf8') + footer;
      const { dom, w, observed } = await setup(markup, mode === 'reduced', mode !== 'no-observer', true);
      try {
        const targets = [...w.document.querySelectorAll('.asme-reveal, .asme-animate')];
        assert.ok(targets.length, 'shared footer targets are present');
        for (const target of targets) {
          assert.equal(target.parentElement.closest('.asme-reveal, .asme-animate'), null);
          assert.ok(parseFloat(target.style.getPropertyValue('--asme-delay')) <= 140);
          if (mode !== 'motion') assert.ok(target.classList.contains('is-visible'));
        }
        if (mode === 'motion') {
          observed.forEach(({ target, callback }) => callback([{ target, isIntersecting: true }]));
          targets.forEach(target => assert.ok(target.classList.contains('is-visible')));
        }
        assert.equal(w.document.documentElement.classList.contains('asme-motion-static'), mode === 'no-observer');
      } finally { dom.window.close(); }
    });
  }
}

test('cards entering together ripple per grid; a lone section starts at once', async () => {
  const markup = '<div class="ah-cards-grid"><div class="ah-card">A</div><div class="ah-card">B</div><div class="ah-card">C</div></div>' +
    '<div class="ah-calendar-section">Calendar</div>';
  const { dom, w, observed } = await setup(markup, false);
  try {
    const box = (top, left) => ({ top, left });
    const cards = [...w.document.querySelectorAll('.ah-card')];
    const lone = w.document.querySelector('.ah-calendar-section');
    // The footer's own observer comes first; the upgrade's is the last one.
    const ours = observed.filter(({ target }) => target === cards[0]).at(-1).callback;
    assert.equal(observed.filter(o => o.callback === ours).length, 4, 'the upgrade watches every reveal');
    // Delivered out of order: the ripple follows the layout, not the list.
    ours([
      { target: lone, isIntersecting: true, boundingClientRect: box(400, 0) },
      { target: cards[2], isIntersecting: true, boundingClientRect: box(100, 600) },
      { target: cards[0], isIntersecting: true, boundingClientRect: box(100, 0) },
      { target: cards[1], isIntersecting: true, boundingClientRect: box(100, 300) }
    ]);
    assert.deepEqual(cards.map(card => card.style.getPropertyValue('--asme-delay')), ['0ms', '70ms', '140ms']);
    assert.equal(lone.style.getPropertyValue('--asme-delay'), '0ms');
    [...cards, lone].forEach(el => assert.ok(el.classList.contains('is-visible')));
  } finally { dom.window.close(); }
});

test('About stats count up from zero when seen, but a year is left alone', async () => {
  const markup = '<main id="page"><div class="entry-content"><div class="about-stats-strip">' +
    '<span class="about-stat-num">466+</span><span class="about-stat-num">2026</span></div></div></main>';
  const { dom, w, observed } = await setup(markup, false);
  try {
    const [count, year] = w.document.querySelectorAll('.about-stat-num');
    const strip = w.document.querySelector('.about-stats-strip');
    assert.equal(count.textContent, '466+', 'nothing changes before the stats are seen');
    observed.filter(o => o.target === strip).forEach(o => o.callback([{ target: strip, isIntersecting: true }]));
    assert.equal(count.textContent, '0+');
    assert.equal(year.textContent, '2026');
  } finally { dom.window.close(); }
});

test('keyboard focus reveals its section without waiting for scroll observation', async () => {
  const { dom, w } = await setup('<section class="ah-card"><a href="/join/">Join</a></section>', false);
  try {
    const card = w.document.querySelector('.ah-card');
    assert.ok(!card.classList.contains('is-visible'));
    card.querySelector('a').focus();
    assert.ok(card.classList.contains('is-visible'));
    assert.equal(card.style.getPropertyValue('--asme-delay'), '0ms');
  } finally { dom.window.close(); }
});

for (const mode of ['motion', 'reduced', 'no-observer']) {
  test(`WordPress Blog: ${mode} keeps posts and sidebar widgets reachable`, async () => {
    const markup = '<body class="blog"><main id="page"><article><a href="/post/">Post</a></article>' +
      '<aside id="secondary"><section class="widget"><a href="/archive/">Archive</a></section></aside></main></body>';
    const { dom, w, observed } = await setup(markup, mode === 'reduced', mode !== 'no-observer', true);
    try {
      const targets = [...w.document.querySelectorAll('article, .widget')];
      assert.equal(targets.length, 2);
      if (mode === 'motion') observed.forEach(({ target, callback }) => callback([{ target, isIntersecting: true }]));
      targets.forEach(target => assert.ok(target.classList.contains('is-visible')));
    } finally { dom.window.close(); }
  });
}
