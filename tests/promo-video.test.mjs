import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const script = fs.readFileSync('Footer Integration.js', 'utf8');
const home = fs.readFileSync('Home Page.html', 'utf8');

function open({ reduced = false, width = 1024, screenWidth = 0, connection } = {}) {
  const dom = new JSDOM(`<div id="page"><div class="entry-content">${home}</div></div>`, { url: 'https://org.osu.edu/asme/', runScripts: 'outside-only' });
  const { window } = dom;
  window.innerWidth = width;
  Object.defineProperty(window.screen, 'width', { configurable: true, get: () => screenWidth });
  if (connection) Object.defineProperty(window.navigator, 'connection', { configurable: true, value: connection });
  const observers = [];
  window.IntersectionObserver = class {
    constructor(run) { this.run = run; this.targets = []; observers.push(this); }
    observe(el) { this.targets.push(el); }
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia = query => ({ matches: reduced && /reduce/.test(query), addEventListener() {} });
  const media = window.HTMLMediaElement.prototype;
  media.canPlayType = () => 'maybe';
  Object.defineProperty(media, 'paused', { configurable: true, get() { return this._playing !== true; } });
  media.play = function () { this._playing = true; this.dispatchEvent(new window.Event('play')); this.dispatchEvent(new window.Event('playing')); return Promise.resolve(); };
  media.requestFullscreen = function () { window.document.testFullscreen = this; window.document.dispatchEvent(new window.Event('fullscreenchange')); return Promise.resolve(); };
  Object.defineProperty(window.document, 'fullscreenElement', { configurable: true, get() { return this.testFullscreen || null; } });
  media.pause = function () { this._playing = false; this.dispatchEvent(new window.Event('pause')); };
  // jsdom reports the document as hidden unless it is told otherwise.
  Object.defineProperty(window.document, 'hidden', { configurable: true, get: () => false });
  window.eval(script);
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  const frame = window.document.querySelector('.ah-promo');
  const observer = observers.find(item => item.targets.includes(frame));
  return {
    window, frame, video: frame.querySelector('video'),
    buttons: [...frame.querySelectorAll('button')],
    see: ratio => observer.run([{ target: frame, intersectionRatio: ratio }])
  };
}

test('the Home page keeps a described still picture for the video slot', () => {
  const frame = new JSDOM(home).window.document.querySelector('.ah-about > .ah-promo');
  assert.match(frame.dataset.promoVideo, /asme-promo-720\.mp4$/);
  assert.ok(frame.querySelector('img').alt);
  assert.equal(frame.querySelector('video'), null, 'the script adds the video');
});

test('the video is muted, waits for the screen, and stops off screen', () => {
  const { video, buttons, see, window } = open();
  assert.equal(video.muted, true);
  assert.equal(video.preload, 'none');
  assert.ok(video.hasAttribute('playsinline'));
  assert.equal(video.paused, true);
  see(1);
  assert.equal(video.paused, false);
  assert.deepEqual(buttons.map(button => button.getAttribute('aria-label')), ['Pause video', 'Turn sound on', 'Watch full screen']);
  see(0);
  assert.equal(video.paused, true);
  see(1);
  buttons[0].click();
  see(0);
  see(1);
  assert.equal(video.paused, true, 'a visitor’s pause is kept');
  window.close();
});

test('sound plays through once, then the video goes back to muted', () => {
  const { video, buttons, see, window } = open();
  see(1);
  buttons[1].click();
  assert.equal(video.muted, false);
  assert.equal(video.loop, false);
  assert.equal(buttons[1].getAttribute('aria-label'), 'Turn sound off');
  video._playing = false;
  video.dispatchEvent(new window.Event('ended'));
  assert.equal(video.muted, true);
  assert.equal(video.loop, true);
  assert.equal(video.paused, false);
  window.close();
});

test('visitors who ask for less motion get the play button instead', () => {
  const { video, buttons, see, window } = open({ reduced: true });
  see(1);
  assert.equal(video.paused, true);
  assert.equal(buttons[0].getAttribute('aria-label'), 'Play video');
  buttons[0].click();
  assert.equal(video.paused, false);
  window.close();
});

test('a video that cannot load leaves the still picture', () => {
  const { frame, video, window } = open();
  video.dispatchEvent(new window.Event('error'));
  assert.equal(frame.querySelector('video, button'), null);
  assert.ok(frame.querySelector('img'));
  window.close();
});

test('casting is offered only in full screen, where the browser controls take over', () => {
  const { video, buttons, see, window } = open();
  see(1);
  assert.equal(video.hasAttribute('disableremoteplayback'), true, 'no large cast icon on the page');
  buttons[2].click();
  assert.equal(window.document.fullscreenElement, video);
  assert.equal(video.controls, true);
  assert.equal(video.hasAttribute('disableremoteplayback'), false);
  see(0);
  assert.equal(video.paused, false, 'keeps playing while full screen');
  window.document.testFullscreen = null;
  window.document.dispatchEvent(new window.Event('fullscreenchange'));
  assert.equal(video.controls, false);
  assert.equal(video.hasAttribute('disableremoteplayback'), true);
  assert.equal(video.paused, true, 'back to the page rule: stopped while off screen');
  window.close();
});

test('the still is the first frame, and the title card shows when nothing will play', () => {
  assert.match(open().frame.querySelector('img').src, /asme-promo-poster-1280\.webp$/);
  const still = open({ reduced: true }).frame.querySelector('img');
  assert.match(still.src, /asme-promo-card-1280\.webp$/);
  assert.doesNotMatch(still.srcset, /poster/);
});

test('large screens get the sharp video; phones and slow connections do not', () => {
  const source = options => open(options).video.src.match(/asme-promo-(\d+)\.mp4$/)[1];
  assert.equal(source({ width: 1440, screenWidth: 1920 }), '1440');
  assert.equal(source({ width: 390, screenWidth: 390 }), '720');
  assert.equal(source({ width: 800, screenWidth: 1920 }), '720');
  assert.equal(source({ width: 1440, screenWidth: 1920, connection: { effectiveType: '3g' } }), '720');
  assert.equal(source({ width: 1440, screenWidth: 1920, connection: { effectiveType: '4g', saveData: true } }), '720');
  assert.equal(source({ width: 1440, screenWidth: 1920, connection: { effectiveType: '4g', downlink: 1.7 } }), '1440', 'an unmeasured connection is not slow');
  assert.ok(fs.existsSync('assets/video/asme-promo-1440.mp4'));
});

test('if the sharp video fails, the smaller one plays instead', () => {
  const { frame, video, see, window } = open({ width: 1440, screenWidth: 1920 });
  see(1);
  video.dispatchEvent(new window.Event('error'));
  assert.match(video.src, /asme-promo-720\.mp4$/);
  assert.equal(video.paused, false);
  assert.equal(frame.querySelectorAll('button').length, 3);
  video.dispatchEvent(new window.Event('error'));
  assert.equal(frame.querySelector('video'), null, 'the still picture stays');
});

test('full screen keeps the whole picture in its own shape', () => {
  const css = fs.readFileSync('ASME Custom CSS.min.css', 'utf8');
  for (const state of [':fullscreen', ':-webkit-full-screen']) {
    const rule = css.match(new RegExp(`\\.ah-promo video${state}\\{([^}]*)\\}`));
    assert.ok(rule, `${state} has its own rule`);
    assert.match(rule[1], /object-fit:contain/);
  }
});
