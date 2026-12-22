import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const page = fs.readFileSync(new URL('../Member Points Page.html', import.meta.url), 'utf8');
const script = fs.readFileSync(new URL('../Member Points Integration.js', import.meta.url), 'utf8');
const source = JSON.parse(fs.readFileSync(new URL('../data/points-source.json', import.meta.url), 'utf8'));
const tick = () => new Promise(resolve => setImmediate(resolve));
function setup(oldMarkup = false, stallRank = false, reducedMotion = true) {
  const dom = new JSDOM(page, { runScripts: 'outside-only', url: 'https://example.com/member-points/' });
  const w = dom.window;
  w.matchMedia = () => ({ matches: reducedMotion });
  w.requestAnimationFrame = () => 0;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = async url => stallRank && String(url).includes('leaderboard-rank-snapshots') ? new Promise(() => {}) : ({ ok: true, json: async () => String(url).includes('points-source.json') ? source : {} });
  if (oldMarkup) {
    w.document.querySelector('#asmeLeaderboardRows').textContent = 'Loading leaderboard…';
    w.document.querySelector('#asmeMemberDashboardState').outerHTML = '<p class="asme-member-dashboard-state" id="asmeMemberDashboardState" role="status">Loading dashboard…</p>';
    w.document.querySelector('#asmeMemberSearch').setAttribute('aria-expanded', 'false');
    w.document.querySelector('#asmeMemberSearchResults').removeAttribute('role');
    w.document.querySelector('#asmeMemberSearchStatus').remove();
  }
  w.eval(script);
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  function reply(sheet, rows) {
    const request = [...w.document.head.querySelectorAll('script')].find(el => new URL(el.src).searchParams.get('sheet') === sheet);
    assert.ok(request, `request for ${sheet}`);
    const callback = new URL(request.src).searchParams.get('tqx').split('responseHandler:')[1];
    w[callback]({ table: { rows: rows.map(values => ({ c: values.map(v => ({ v })) })) } });
  }
  return { dom, w, reply };
}

test('member search announces matches, supports keyboard entry, and restores focus after dismissal or selection', async () => {
  const { dom, w, reply } = setup(true);
  try {
    await tick();
    reply('System_Status', [['system_status', 'LIVE']]);
    reply('Point_Values_Public', []);
    await tick();
    reply('Leaderboard_Public', [
      [1, 'Alex A.', 'Fall 2026', 50, 2, 'Active', '2026-10-14'],
      [2, 'Alex B.', 'Fall 2026', 40, 3, 'Active', '2026-10-15']
    ]);
    await tick();
    const d = w.document;
    const input = d.getElementById('asmeMemberSearch');
    const results = d.getElementById('asmeMemberSearchResults');
    const status = d.getElementById('asmeMemberSearchStatus');
    function enterQuery(value) {
      input.focus();
      input.value = value;
      input.dispatchEvent(new w.Event('input', { bubbles: true }));
    }
    function press(key) {
      d.activeElement.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    }

    assert.equal(input.hasAttribute('aria-expanded'), false);
    assert.equal(results.getAttribute('role'), 'region');
    assert.equal(status.getAttribute('role'), 'status');
    enterQuery('missing');
    assert.match(status.textContent, /No public name matches/);
    enterQuery('Alex');
    assert.match(status.textContent, /2 matching members/);
    const first = results.querySelector('button');
    press('ArrowDown');
    assert.equal(d.activeElement, first);
    press('Escape');
    assert.equal(results.hidden, true);
    assert.equal(d.activeElement, input);
    enterQuery('Alex');
    press('ArrowDown');
    d.activeElement.click();
    assert.equal(d.activeElement, input);
    assert.equal(input.value, 'Alex A.');
    assert.match(status.textContent, /Points dashboard updated for Alex A/);
    assert.equal(d.getElementById('asmeDashboardName').textContent, 'Alex A.');
    enterQuery('B.');
    assert.match(status.textContent, /1 matching member\./);
    press('Enter');
    assert.equal(d.getElementById('asmeDashboardName').textContent, 'Alex B.');
  } finally { dom.window.close(); }
});

for (const oldMarkup of [false, true]) {
  test(`skeletons survive status loading and clear when members arrive (${oldMarkup ? 'legacy' : 'current'} markup)`, async () => {
    const { dom, w, reply } = setup(oldMarkup);
    try {
      const d = w.document;
      assert.equal(d.querySelectorAll('.asme-points-skeleton-row').length, 10);
      assert.ok(d.querySelector('.asme-points-summary-skeleton'));
      assert.equal(d.querySelectorAll('.asme-points-skeleton-row[tabindex]').length, 0);
      await tick();
      reply('System_Status', [['system_status', 'LIVE']]);
      reply('Point_Values_Public', []);
      await tick();
      assert.equal(d.querySelector('#asmeMemberSearch').disabled, true);
      assert.ok(d.querySelector('.asme-points-summary-skeleton'));
      reply('Leaderboard_Public', [[1, 'Alex A.', 'Fall 2026', 50, 2, 'Active', '2026-10-14', 2, 0, 0, 0, 0, 0, 0, 'Meetings']]);
      await tick();
      assert.equal(d.querySelectorAll('.asme-points-skeleton-row').length, 0);
      assert.equal(d.querySelector('.asme-points-summary-skeleton'), null);
      assert.equal(d.querySelector('#asmeMemberDashboardState').hidden, false);
      assert.equal(d.querySelector('#asmeMemberDashboardState').getAttribute('aria-busy'), 'false');
      assert.equal(d.querySelector('#asmeMemberSearch').disabled, false);
      d.querySelector('.asme-leaderboard-row').click();
      assert.equal(d.querySelector('#asmeDashboardName').textContent, 'Alex A.');
      assert.equal(d.querySelector('#asmeMemberDashboardPanel').hidden, false);
      assert.equal(d.querySelector('.asme-points-summary-skeleton'), null);
      assert.equal(d.querySelector('#asmeMemberDashboardState').hidden, true);
      const search = d.querySelector('#asmeMemberSearch');
      search.value = ''; search.dispatchEvent(new w.Event('input'));
      assert.equal(d.querySelector('#asmeMemberDashboardPanel').hidden, true);
      assert.match(d.querySelector('#asmeMemberDashboardState').textContent, /Search your name/);
    } finally { dom.window.close(); }
  });
}

for (const reducedMotion of [true, false]) {
  test(`selecting a member respects reduced motion (${reducedMotion})`, async () => {
    const { dom, w, reply } = setup(false, false, reducedMotion);
    const scrolls = [];
    w.HTMLElement.prototype.scrollIntoView = options => scrolls.push(options);
    try {
      await tick();
      reply('System_Status', [['system_status', 'LIVE']]);
      reply('Point_Values_Public', []);
      await tick();
      reply('Leaderboard_Public', [[1, 'Alex A.', 'Fall 2026', 50, 2, 'Active', '2026-10-14']]);
      await tick();
      w.document.querySelector('.asme-leaderboard-row').click();
      assert.equal(scrolls.at(-1).behavior, reducedMotion ? 'auto' : 'smooth');
    } finally { dom.window.close(); }
  });
}
for (const outcome of ['empty', 'paused', 'error']) {
  test(`${outcome} clears both skeletons and busy states`, async () => {
    const { dom, w, reply } = setup();
    try {
      await tick();
      if (outcome === 'error') w.document.head.querySelector('script').dispatchEvent(new w.Event('error'));
      else {
        reply('System_Status', [['system_status', outcome === 'paused' ? 'PAUSED' : 'LIVE']]);
        reply('Point_Values_Public', []);
        await tick();
        if (outcome === 'empty') reply('Leaderboard_Public', []);
      }
      await tick();
      assert.equal(w.document.querySelectorAll('.asme-points-skeleton-bar').length, 0);
      for (const id of ['asmeLeaderboardRows', 'asmeMemberDashboardState', 'asmeMemberDashboardPanel']) {
        assert.equal(w.document.getElementById(id).getAttribute('aria-busy'), 'false');
      }
    } finally { dom.window.close(); }
  });
}

 test('a stalled optional rank request does not block live totals', async () => {
   const {dom,w,reply}=setup(false,true);
   try { await tick(); reply('System_Status',[['system_status','LIVE']]); reply('Point_Values_Public',[]); await tick();
     reply('Leaderboard_Public',[[1,'Alex A.','Fall 2026',50,2,'Active','2026-10-14']]); await tick();
     assert.match(w.document.querySelector('#asmeLeaderboardRows').textContent,/Alex A/);
     assert.equal(w.document.querySelector('#asmeLeaderboardRows').getAttribute('aria-busy'),'false');
   } finally {dom.window.close();}
 });

test('choosing a row marks it, moves focus to the dashboard, and rows are named by their visible text', async () => {
  const { dom, w, reply } = setup();
  try {
    await tick();
    reply('System_Status', [['system_status', 'LIVE']]);
    reply('Point_Values_Public', []);
    await tick();
    reply('Leaderboard_Public', [
      [1, 'Alex A.', 'Fall 2026', 50, 2, 'Active', '2026-10-14'],
      [2, 'Alex B.', 'Fall 2026', 40, 3, 'Active', '2026-10-15']
    ]);
    await tick();
    const d = w.document;
    const [first, second] = d.querySelectorAll('.asme-leaderboard-row');
    assert.equal(first.hasAttribute('aria-label'), false);
    assert.match(first.textContent, /Rank 1.*Alex A\..*2 events.*50 pts.*View member dashboard/);
    assert.equal(first.querySelector('.asme-leaderboard-chevron').getAttribute('aria-hidden'), 'true');
    first.click();
    second.focus();
    second.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    assert.equal(first.hasAttribute('aria-current'), false);
    assert.equal(second.getAttribute('aria-current'), 'true');
    assert.equal(d.activeElement, d.querySelector('#member-dashboard h2'));
    const search = d.querySelector('#asmeMemberSearch');
    search.value = ''; search.dispatchEvent(new w.Event('input'));
    assert.equal(d.querySelector('.asme-leaderboard-row[aria-current]'), null);
  } finally { dom.window.close(); }
});

test('one status badge remains, beside the leaderboard, with old or new page markup', async () => {
  const { dom, w, reply } = setup();
  try {
    await tick();
    reply('System_Status', [['system_status', 'LIVE']]);
    assert.equal(w.document.querySelector('#asmePointsStatusBadge'), null);
  } finally { dom.window.close(); }
  const old = new JSDOM(page.replace('</h1>', '</h1><span id="asmePointsStatusBadge">Testing</span>'), { runScripts: 'outside-only', url: 'https://example.com/' });
  try {
    old.window.matchMedia = () => ({ matches: true });
    old.window.requestAnimationFrame = () => 0;
    old.window.fetch = () => new Promise(() => {});
    old.window.eval(script);
    old.window.document.dispatchEvent(new old.window.Event('DOMContentLoaded'));
    assert.equal(old.window.document.querySelector('#asmePointsStatusBadge'), null);
    assert.ok(old.window.document.querySelector('#asmeLeaderboardStatus'));
  } finally { old.window.close(); }
});
