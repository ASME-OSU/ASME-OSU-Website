import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM, VirtualConsole } from 'jsdom';

const script = fs.readFileSync('Footer Integration.js', 'utf8');
const shell = `<body class="error404"><main id="main"><div class="inside-article">
  <header class="entry-header"><h1 class="entry-title">Oops! That page can’t be found.</h1></header>
  <div class="entry-content"><p>It looks like nothing was found at this location. Maybe try searching?</p>
  <form class="search-form"><input type="search" name="s"></form></div></div></main></body>`;

function load(url, markup = shell) {
  const virtualConsole = new VirtualConsole();
  const navigations = [];
  virtualConsole.on('jsdomError', error => { if (/navigation/i.test(error.message)) navigations.push(error.message); });
  const dom = new JSDOM(markup, { url, runScripts: 'outside-only', virtualConsole });
  dom.window.eval(script);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return { dom, document: dom.window.document, navigations };
}

test('an unknown address gets the branded page-not-found panel with popular links', () => {
  const { dom, document, navigations } = load('https://org.osu.edu/asme/some-old-post/');
  try {
    assert.equal(navigations.length, 0);
    const article = document.querySelector('.inside-article.asme-not-found');
    assert.ok(article);
    assert.equal(document.querySelector('.entry-title').textContent, 'We couldn’t find that page.');
    assert.match(document.querySelector('.asme-not-found-eyebrow').textContent, /404/);
    const links = [...document.querySelectorAll('.asme-not-found-links a')].map(a => a.getAttribute('href'));
    assert.deepEqual(links, ['https://org.osu.edu/asme/', 'https://org.osu.edu/asme/calendar/', 'https://org.osu.edu/asme/join/', 'https://org.osu.edu/asme/pictures/', 'https://org.osu.edu/asme/leadership/', 'https://org.osu.edu/asme/current-sponsors/']);
    assert.ok(document.querySelector('.asme-not-found .search-form'), 'search stays available');
    assert.equal(document.querySelector('.asme-not-found-links').getAttribute('aria-label'), 'Popular pages');
  } finally { dom.window.close(); }
});

test('guessed addresses such as /gallery/ redirect instead of showing the panel', () => {
  for (const path of ['gallery/', 'Gallery', 'events/', 'sponsors/', 'officers/']) {
    const { dom, document, navigations } = load('https://org.osu.edu/asme/' + path);
    try {
      assert.equal(navigations.length, 1, path);
      assert.equal(document.querySelector('.asme-not-found'), null, path);
    } finally { dom.window.close(); }
  }
});

test('ordinary pages are untouched', () => {
  const markup = shell.replace('class="error404"', 'class="page"');
  const { dom, document, navigations } = load('https://org.osu.edu/asme/gallery/', markup);
  try {
    assert.equal(navigations.length, 0);
    assert.equal(document.querySelector('.asme-not-found'), null);
    assert.match(document.querySelector('.entry-title').textContent, /Oops/);
  } finally { dom.window.close(); }
});

test('a search with no results gets the same panel and never redirects', () => {
  const markup = shell.replace('class="error404"', 'class="search search-no-results"').replace(/Oops![^<]*/, 'Nothing Found');
  const { dom, document, navigations } = load('https://org.osu.edu/asme/gallery/?s=zzz', markup);
  try {
    assert.equal(navigations.length, 0);
    assert.equal(document.querySelector('.entry-title').textContent, 'No results for that search.');
    assert.equal(document.querySelectorAll('.asme-not-found-links a').length, 6);
    assert.ok(document.querySelector('.search-form'));
  } finally { dom.window.close(); }
});

test('new-tab links say so once, and a repeated post image is hidden', () => {
  const markup = `<body class="single-post"><main id="main"><article>
    <div class="featured-image"><img src="https://x.test/a/Flyer.png" alt=""></div>
    <div class="entry-content"><img src="https://x.test/a/Flyer-300x300.png" alt="">
      <a id="plain" target="_blank" href="#">Handshake</a>
      <a id="told" target="_blank" href="#">Guide <span class="asme-sr-only">(opens in a new tab)</span></a>
      <a id="labelled" target="_blank" href="#" aria-label="GE Aerospace"><img alt="" src="x.png"></a>
      <a id="same" href="#">Join</a></div></article></main></body>`;
  const { dom, document } = load('https://org.osu.edu/asme/2024/09/11/post/', markup);
  try {
    assert.equal(document.querySelector('#plain').textContent, 'Handshake (opens in a new tab)');
    assert.equal(document.querySelector('#told').textContent.match(/new tab/g).length, 1);
    assert.equal(document.querySelector('#labelled').getAttribute('aria-label'), 'GE Aerospace (opens in a new tab)');
    assert.equal(document.querySelector('#same').textContent, 'Join');
    assert.ok(document.querySelector('.featured-image').classList.contains('is-repeated'));
  } finally { dom.window.close(); }
});
