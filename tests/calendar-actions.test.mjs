import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';

const script = fs.readFileSync('Calendar Integration.js', 'utf8');
const events = [
  { id: 'a::2090-10-22T21:30:00.000Z', title: 'ASME featured session', start: '2090-10-22T21:30:00.000Z', end: '2090-10-22T22:30:00.000Z', location: 'Scott Laboratory E141', description: 'Pizza, provided' },
  { id: 'b::2090-10-29T21:30:00.000Z', title: 'ASME ice skating', start: '2090-10-29T21:30:00.000Z', end: '2090-10-29T22:30:00.000Z', location: 'Ice Rink' },
  { id: 'c::2090-11-05T12:00:00.000Z', title: 'Volunteering day', start: '2090-11-05T12:00:00.000Z', end: '2090-11-06T12:00:00.000Z', allDay: true },
  { id: 'd::2090-11-12T21:30:00.000Z', title: 'ASME poker night', start: '2090-11-12T21:30:00.000Z' },
  { id: 'e::2090-11-19T21:30:00.000Z', title: 'ASME fifth event', start: '2090-11-19T21:30:00.000Z' },
  { id: 'x::2090-11-20T12:00:00.000Z', title: 'Final exams for autumn', start: '2090-11-20T12:00:00.000Z', allDay: true }
];
const linked = { id: 'asme-session', year: '2090-91', title: events[0].title, start: events[0].start, source: { uid: events[0].id } };

const DEVICES = {
  iphone: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148', platform: 'iPhone', maxTouchPoints: 5 },
  ipad: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', platform: 'MacIntel', maxTouchPoints: 5 },
  mac: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/150 Safari/537.36', platform: 'MacIntel', maxTouchPoints: 0 },
  android: { userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/150 Mobile Safari/537.36', platform: 'Linux armv8l', maxTouchPoints: 5 },
  windows: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/150 Safari/537.36', platform: 'Win32', maxTouchPoints: 0 }
};

async function load(markup, { url = 'https://org.osu.edu/asme/calendar/', feedOk = true, campaigns = [], device = 'windows', saved = null } = {}) {
  const dom = new JSDOM(markup, { url, runScripts: 'outside-only' });
  const { window } = dom;
  if (saved !== null) window.localStorage.setItem('asmeCalendarChoice', saved);
  for (const [key, value] of Object.entries(DEVICES[device])) Object.defineProperty(window.navigator, key, { get: () => value, configurable: true });
  window.matchMedia = () => ({ matches: false });
  window.fetch = async target => {
    if (String(target).includes('/archive-index.json')) return { ok: true, json: async () => ({ campaigns }) };
    if (!feedOk) throw Error('Offline');
    return { ok: true, json: async () => ({ events }) };
  };
  const blobs = [];
  window.URL.createObjectURL = blob => { blobs.push(blob); return 'blob:test'; };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () { blobs.download = this.download; };
  window.eval(script);
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  await new Promise(resolve => setTimeout(resolve, 60));
  return { dom, window, document: window.document, blobs };
}

const calendarPage = fs.readFileSync('Calendar Page.html', 'utf8');

test('unlinked event cards get a corner Add to calendar button; linked cards keep only the event page', async () => {
  const { dom, document } = await load(calendarPage, { campaigns: [linked] });
  try {
    const cards = [...document.querySelectorAll('#asmeCalendarUpcoming .acp-event-card')];
    assert.equal(cards[0].tagName, 'A');
    assert.equal(cards[0].querySelector('.acp-add-cal'), null);
    for (const card of cards.slice(1)) {
      const wrap = card.querySelector('.acp-add-cal');
      assert.ok(wrap, 'unlinked card has an Add to calendar button');
      assert.equal(wrap.parentElement, card, 'the button sits on the card, not in the text column');
      assert.ok(card.classList.contains('acp-event-card--addable'));
      assert.equal(wrap.querySelectorAll('button.acp-add-cal-more').length, 1);
      assert.equal(wrap.querySelector('.acp-add-cal-more').title, 'Add to calendar');
      assert.match(wrap.querySelector('.acp-add-cal-more').getAttribute('aria-label'), /to your calendar$/);
      assert.equal(wrap.querySelector('.acp-add-cal-menu').hidden, true);
    }
    const google = new URL(cards[1].querySelector('[data-calendar="google"]').href);
    assert.equal(google.origin + google.pathname, 'https://calendar.google.com/calendar/render');
    assert.equal(google.searchParams.get('action'), 'TEMPLATE');
    assert.equal(google.searchParams.get('text'), 'ASME ice skating');
    assert.equal(google.searchParams.get('dates'), '20901029T213000Z/20901029T223000Z');
    assert.equal(google.searchParams.get('location'), 'Ice Rink');
    const allDay = new URL(cards[2].querySelector('[data-calendar="google"]').href);
    assert.equal(allDay.searchParams.get('dates'), '20901105/20901106');
    assert.equal(allDay.searchParams.get('ctz'), null);
  } finally { dom.window.close(); }
});

test('the menu lists the device\'s calendar first: Apple on iPhone, iPad and Mac; Google on Android and Windows', async () => {
  const expected = { iphone: 'apple', ipad: 'apple', mac: 'apple', android: 'google', windows: 'google' };
  for (const [device, preferred] of Object.entries(expected)) {
    const { dom, document } = await load(calendarPage, { device });
    try {
      const wrap = document.querySelector('.acp-add-cal');
      assert.equal(wrap.dataset.preferred, preferred, device);
      const options = [...wrap.querySelectorAll('.acp-add-cal-option')];
      assert.deepEqual(options.map(o => o.dataset.calendar), [preferred, ...['apple', 'google', 'outlook'].filter(kind => kind !== preferred)], device);
      assert.ok(options[0].classList.contains('is-preferred'), device);
      assert.equal(wrap.querySelectorAll('.is-preferred').length, 1, device);
    } finally { dom.window.close(); }
  }
});

test('the menu opens, closes on Escape or an outside click, and offers Outlook for OSU email', async () => {
  const { dom, window, document } = await load(calendarPage, { device: 'iphone' });
  try {
    const [first, second] = document.querySelectorAll('.acp-add-cal');
    const toggle = first.querySelector('.acp-add-cal-more');
    assert.equal(toggle.getAttribute('aria-controls'), first.querySelector('.acp-add-cal-menu').id);
    toggle.click();
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(first.querySelector('.acp-add-cal-menu').hidden, false);
    assert.equal(document.activeElement, first.querySelector('.acp-add-cal-option'));
    const outlook = new URL(first.querySelector('[data-calendar="outlook"]').href);
    assert.equal(outlook.origin + outlook.pathname, 'https://outlook.office.com/calendar/0/deeplink/compose');
    assert.equal(outlook.searchParams.get('subject'), 'ASME featured session');
    assert.equal(outlook.searchParams.get('startdt'), '2090-10-22T21:30:00Z');
    assert.equal(outlook.searchParams.get('enddt'), '2090-10-22T22:30:00Z');
    second.querySelector('.acp-add-cal-more').click();
    assert.equal(first.querySelector('.acp-add-cal-menu').hidden, true, 'opening another menu closes the first');
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
    assert.equal(second.querySelector('.acp-add-cal-menu').hidden, true);
    assert.equal(document.activeElement, second.querySelector('.acp-add-cal-more'));
    toggle.click();
    document.body.click();
    assert.equal(first.querySelector('.acp-add-cal-menu').hidden, true);
  } finally { dom.window.close(); }
});

test('Add to Apple Calendar downloads a valid, escaped .ics file', async () => {
  const { dom, document, blobs } = await load(calendarPage, { device: 'iphone' });
  try {
    document.querySelector('#asmeCalendarUpcoming .acp-event-card [data-calendar="apple"]').click();
    assert.equal(blobs.length, 1);
    assert.equal(blobs.download, 'asme-featured-session.ics');
    assert.match(blobs[0].type, /^text\/calendar/);
    const ics = await blobs[0].text();
    assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
    assert.match(ics, /\r\nDTSTART:20901022T213000Z\r\n/);
    assert.match(ics, /\r\nDTEND:20901022T223000Z\r\n/);
    assert.match(ics, /\r\nSUMMARY:ASME featured session\r\n/);
    assert.match(ics, /\r\nDESCRIPTION:Pizza\\, provided\\n\\nASME at Ohio State/);
    assert.match(ics, /\r\nEND:VCALENDAR\r\n$/);
    for (const line of ics.split('\r\n')) assert.ok(line.length <= 75, `folded: ${line}`);
  } finally { dom.window.close(); }
});

test('the Calendar page gets an Apple/Outlook subscribe link exactly once, even on older copies', async () => {
  const older = calendarPage.replace(/<a class="acp-subscribe-alt"[\s\S]*?<\/a>/, '');
  for (const markup of [calendarPage, older]) {
    const { dom, document } = await load(markup);
    try {
      const alt = document.querySelectorAll('.acp-subscribe-alt');
      assert.equal(alt.length, 1);
      assert.match(alt[0].href, /^webcal:\/\/calendar\.google\.com\/calendar\/ical\/.+\/public\/basic\.ics$/);
      assert.match(document.querySelector('.acp-subscribe-note').textContent, /Apple and Outlook/);
    } finally { dom.window.close(); }
  }
});

test('Home What\'s Next lists the three chapter events after the featured one', async () => {
  const { dom, document } = await load(fs.readFileSync('Home Page.html', 'utf8'), { url: 'https://org.osu.edu/asme/' });
  try {
    assert.equal(document.getElementById('asmeFeaturedTitle').textContent, 'ASME featured session');
    const titles = [...document.querySelectorAll('#asmeHomeUpcoming .acp-event-card h3')].map(h => h.textContent);
    assert.deepEqual(titles, ['ASME ice skating', 'Volunteering day', 'ASME poker night']);
    assert.equal(document.querySelector('#asmeHomeUpcoming').getAttribute('aria-busy'), 'false');
    assert.equal(document.querySelectorAll('#asmeHomeUpcoming .acp-event-card--next').length, 0);
  } finally { dom.window.close(); }
});

test('older Home copies swap the Google iframe for cards only after a successful feed', async () => {
  const older = fs.readFileSync('Home Page.html', 'utf8').replace(
    /<div class="ah-upcoming-grid"[\s\S]*?See the full calendar →<\/a>/,
    '<div class="ah-calendar-mini"><iframe loading="lazy" src="https://calendar.google.com/calendar/embed" title="ASME Google Calendar agenda"></iframe></div>'
  );
  const ok = await load(older, { url: 'https://org.osu.edu/asme/' });
  try {
    assert.equal(ok.document.querySelector('.ah-calendar-mini'), null);
    assert.equal(ok.document.querySelectorAll('#asmeHomeUpcoming .acp-event-card').length, 3);
    assert.equal(ok.document.querySelectorAll('.ah-upcoming-more').length, 1);
  } finally { ok.dom.window.close(); }
  const offline = await load(older, { url: 'https://org.osu.edu/asme/', feedOk: false });
  try {
    assert.ok(offline.document.querySelector('.ah-calendar-mini iframe'), 'iframe stays as the fallback');
    assert.equal(offline.document.getElementById('asmeHomeUpcoming'), null);
  } finally { offline.dom.window.close(); }
});

test('upcoming chapter events are published as schema.org Event data', async () => {
  const { dom, document } = await load(calendarPage, { campaigns: [linked] });
  try {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]#asmeEventsStructuredData');
    assert.equal(scripts.length, 1);
    const data = JSON.parse(scripts[0].textContent);
    assert.deepEqual(data.map(e => e.name), ['ASME featured session', 'ASME ice skating', 'Volunteering day', 'ASME poker night', 'ASME fifth event']);
    assert.equal(data[0]['@type'], 'Event');
    assert.equal(data[0].startDate, '2090-10-22T21:30:00.000Z');
    assert.equal(data[0].url, 'https://asme-osu.github.io/ASME-Social-Hub/event.html?year=2090-91&id=asme-session');
    assert.equal(data[0].location.address.streetAddress, '201 W 19th Ave');
    assert.equal(data[1].url, 'https://org.osu.edu/asme/calendar/');
    assert.equal(data[1].location.address.streetAddress, undefined);
    assert.equal(data[2].startDate, '2090-11-05');
    assert.equal(data[3].endDate, undefined);
  } finally { dom.window.close(); }
  const offline = await load(calendarPage, { feedOk: false });
  try { assert.equal(offline.document.getElementById('asmeEventsStructuredData'), null); }
  finally { offline.dom.window.close(); }
});

test('a calendar the visitor picked is remembered and listed first from then on', async () => {
  const { dom, document, window } = await load(calendarPage, { device: 'iphone' });
  try {
    const [first, second] = document.querySelectorAll('.acp-add-cal');
    first.querySelector('.acp-add-cal-more').click();
    const outlook = first.querySelector('[data-calendar="outlook"]');
    outlook.addEventListener('click', event => event.preventDefault()); // keep jsdom from opening a tab
    outlook.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
    assert.equal(window.localStorage.getItem('asmeCalendarChoice'), 'outlook');
    assert.equal(first.querySelector('.acp-add-cal-menu').hidden, true);
    for (const wrap of [first, second]) {
      assert.equal(wrap.dataset.preferred, 'outlook');
      const options = [...wrap.querySelectorAll('.acp-add-cal-option')];
      assert.equal(options[0].dataset.calendar, 'outlook', 'other cards re-order right away');
      assert.ok(options[0].classList.contains('is-preferred'));
      assert.equal(wrap.querySelectorAll('.is-preferred').length, 1);
    }
  } finally { dom.window.close(); }
  for (const [saved, device, expected] of [['google', 'iphone', 'google'], ['apple', 'windows', 'apple'], ['nonsense', 'windows', 'google']]) {
    const next = await load(calendarPage, { device, saved });
    try { assert.equal(next.document.querySelector('.acp-add-cal').dataset.preferred, expected, saved); }
    finally { next.dom.window.close(); }
  }
});

test('the calendar-file option says it also opens the device\'s own calendar app', async () => {
  const { dom, document } = await load(calendarPage, { device: 'android' });
  try {
    const apple = document.querySelector('.acp-add-cal [data-calendar="apple"]');
    assert.equal(apple.querySelector('.acp-add-cal-option-name').textContent, 'Apple Calendar');
    assert.equal(apple.querySelector('.acp-add-cal-option-note').textContent, 'or your device’s calendar app');
    assert.match(apple.getAttribute('aria-label'), /or your device’s calendar app/);
    assert.equal(document.querySelector('.acp-add-cal [data-calendar="google"] .acp-add-cal-option-note'), null);
  } finally { dom.window.close(); }
});

test('tabbing out of an open menu closes it; opening another menu keeps that one open', async () => {
  const { dom, document } = await load(calendarPage);
  try {
    const [first, second] = document.querySelectorAll('.acp-add-cal');
    first.querySelector('.acp-add-cal-more').click();
    first.querySelectorAll('.acp-add-cal-option')[1].focus();
    assert.equal(first.querySelector('.acp-add-cal-more').getAttribute('aria-expanded'), 'true', 'moving inside the menu keeps it open');
    second.querySelector('.acp-add-cal-more').focus();
    assert.equal(first.querySelector('.acp-add-cal-more').getAttribute('aria-expanded'), 'false');
    assert.equal(first.querySelector('.acp-add-cal-menu').hidden, true);
    first.querySelector('.acp-add-cal-more').click();
    second.querySelector('.acp-add-cal-more').click();
    assert.equal(second.querySelector('.acp-add-cal-menu').hidden, false);
  } finally { dom.window.close(); }
});

test('the full calendar starts closed behind the first control in its card', async () => {
  const { dom, document } = await load(calendarPage);
  try {
    const card = document.querySelector('.acp-cal-card');
    const button = card.querySelector('.acp-cal-open');
    assert.equal(card.querySelector('a, button, summary'), button, 'Gearly focuses the first control');
    assert.equal(card.classList.contains('is-calendar-closed'), true);
    assert.equal(button.getAttribute('aria-expanded'), 'false');
    button.click();
    assert.equal(card.classList.contains('is-calendar-closed'), false);
    assert.equal(button.getAttribute('aria-expanded'), 'true');
  } finally { dom.window.close(); }
});

test('Home hides a featured description that only repeats the title', async () => {
  const markup = ['asmeFeaturedTitle', 'asmeFeaturedDescription', 'asmeFeaturedDate', 'asmeFeaturedLocation'].map(id => `<p id="${id}"></p>`).join('');
  const original = { title: events[0].title, description: events[0].description };
  try {
    for (const [title, description, hidden] of [['ASME ice skating event', 'Ice Skating', true], ['ASME ice skating event', 'Ice skating at 5 PM', false]]) {
      Object.assign(events[0], { title, description });
      const { dom, document } = await load(markup, { url: 'https://org.osu.edu/asme/' });
      assert.equal(document.getElementById('asmeFeaturedDescription').hidden, hidden, description);
      dom.window.close();
    }
  } finally { Object.assign(events[0], original); }
});
