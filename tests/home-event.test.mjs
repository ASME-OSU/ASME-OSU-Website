import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const markup = fs.readFileSync('Home Page.html', 'utf8');
const script = fs.readFileSync('Calendar Integration.js', 'utf8');
async function render(events) {
  // Exercise the real feed renderer without browser/network dependencies.
  const ids = ['asmeFeaturedTitle', 'asmeFeaturedDescription', 'asmeFeaturedDate', 'asmeFeaturedLocation'];
  const nodes = Object.fromEntries(ids.map(id => {
    assert.ok(markup.includes('id="' + id + '"'));
    return [id, { textContent: '', hidden: false }];
  }));
  const document = {
    getElementById: id => nodes[id],
    querySelector: selector => {
      assert.equal(selector, '.ah-featured-button');
      return { href: markup.match(/<a href="([^"]+)" class="ah-featured-button"/)[1] };
    }
  };
  const context = vm.createContext({ document, window: { location: { hostname: 'localhost' } } });
  vm.runInContext(script.slice(0, script.indexOf('  function campaignPageFor')) + '\nrenderHome(' + JSON.stringify(events) + ');})();', context);
  return { window: { document, close() {} } };
}
const event = { title: 'Future chapter event', start: '2090-11-19T22:30:00Z', end: '2090-11-19T23:30:00Z', description: '<b>Bring a friend</b>', location: 'Scott E141' };
test('home feature keeps feed data and the calendar destination', async () => {
  const dom = await render([event]);
  try {
    const d = dom.window.document;
    assert.equal(d.getElementById('asmeFeaturedTitle').textContent, event.title);
    assert.equal(d.getElementById('asmeFeaturedDescription').textContent, 'Bring a friend');
    assert.equal(d.getElementById('asmeFeaturedLocation').textContent, event.location);
    assert.match(d.getElementById('asmeFeaturedDate').textContent, /5:30 PM–6:30 PM/);
    assert.equal(d.querySelector('.ah-featured-button').href, 'https://org.osu.edu/asme/calendar/');
  } finally { dom.window.close(); }
});
test('missing optional fields disappear and a missing end time adds no placeholder', async () => {
  const dom = await render([{ ...event, end: undefined, location: undefined, description: undefined }]);
  try {
    const d = dom.window.document;
    for (const id of ['asmeFeaturedDescription', 'asmeFeaturedLocation']) {
      assert.equal(d.getElementById(id).hidden, true);
      assert.equal(d.getElementById(id).textContent, '');
    }
    assert.match(d.getElementById('asmeFeaturedDate').textContent, /5:30 PM$/);
  } finally { dom.window.close(); }
});
test('empty calendar preserves its existing fallback', async () => {
  const dom = await render([]);
  try {
    const d = dom.window.document;
    assert.equal(d.getElementById('asmeFeaturedTitle').textContent, 'Explore the ASME calendar');
    assert.equal(d.getElementById('asmeFeaturedDescription').hidden, false);
    assert.equal(d.getElementById('asmeFeaturedLocation').textContent, 'ASME OSU');
  } finally { dom.window.close(); }
});

function countdownHelpers() {
  // Load the script's helpers up to render() without a browser.
  const context = vm.createContext({ window: { location: { hostname: 'localhost' } }, document: {} });
  vm.runInContext(script.slice(0, script.indexOf('  function render(feed)')) + '\nglobalThis.helpers = { eventWindow, countdownParts, countdownSpeech };})();', context);
  return context.helpers;
}
test('countdown windows use real instants and start all-day events at midnight in Columbus', () => {
  const { eventWindow } = countdownHelpers();
  const timed = eventWindow(event);
  assert.deepEqual([timed.start, timed.end], [Date.parse(event.start), Date.parse(event.end)]);
  // 14 March 2027 is the day clocks spring forward: midnight is still EST (UTC-5).
  const dst = eventWindow({ start: '2027-03-14T12:00:00.000Z', end: '2027-03-15T12:00:00.000Z', allDay: true });
  assert.equal(new Date(dst.start).toISOString(), '2027-03-14T05:00:00.000Z');
  assert.equal(new Date(dst.end).toISOString(), '2027-03-15T04:00:00.000Z');
  const summer = eventWindow({ start: '2027-07-04T12:00:00.000Z', allDay: true });
  assert.equal(new Date(summer.start).toISOString(), '2027-07-04T04:00:00.000Z');
  assert.equal(eventWindow({ start: 'not a date' }), null);
});
test('countdown shows days to minutes until the final day, then hours to seconds', () => {
  const { countdownParts, countdownSpeech } = countdownHelpers();
  const day = 864e5;
  const long = countdownParts(day + 61_000);
  assert.equal(long.mode, 'long');
  assert.deepEqual([long.values.days, long.values.hours, long.values.minutes], [1, 0, 1]);
  const short = countdownParts(day - 1);
  assert.equal(short.mode, 'short');
  assert.deepEqual([short.values.hours, short.values.minutes, short.values.seconds], [23, 59, 59]);
  assert.equal(countdownParts(150 * day).values.days, 150);
  assert.equal(countdownSpeech(long), 'Event starts in 1 day, 0 hours and 1 minute');
  assert.equal(countdownSpeech(countdownParts(30_000)), 'Event starts in less than a minute');
});
test('an all-day event leaves the feature at midnight in Columbus, not at noon UTC', () => {
  const context = vm.createContext({ window: { location: { hostname: 'localhost' } }, document: {}, Date });
  const helpersSource = script.slice(0, script.indexOf('  function render(feed)')) + '\nglobalThis.helpers = { currentChapterEvents };})();';
  vm.runInContext(helpersSource, context);
  const allDay = { id: 'a', title: 'Chapter field day', start: '2027-07-04T12:00:00.000Z', end: '2027-07-05T12:00:00.000Z', allDay: true };
  const next = { id: 'b', title: 'General Body Meeting', start: '2027-07-05T22:00:00.000Z', end: '2027-07-05T23:00:00.000Z' };
  const realNow = Date.now;
  try {
    // 3 AM on 5 July in Columbus (07:00 UTC): the all-day event is over.
    Date.now = () => Date.parse('2027-07-05T07:00:00.000Z');
    assert.deepEqual(context.helpers.currentChapterEvents({ events: [allDay, next] }).map(e => e.id), ['b']);
    // 11 PM on 4 July in Columbus: still on.
    Date.now = () => Date.parse('2027-07-05T03:00:00.000Z');
    assert.deepEqual(context.helpers.currentChapterEvents({ events: [allDay, next] }).map(e => e.id), ['a', 'b']);
  } finally { Date.now = realNow; }
});
