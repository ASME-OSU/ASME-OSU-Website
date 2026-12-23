import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
const integration=fs.readFileSync('Footer Integration.js','utf8');
const home=fs.readFileSync('Home Page.html','utf8');

test('legacy CMS hero is updated without replacing assets, destinations, or carousel nodes',async()=>{
  const dom=new JSDOM(home,{runScripts:'outside-only'});const w=dom.window,d=w.document;
  await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
  const hero=d.querySelector('.ah-hero');
  const originalHero=hero.innerHTML;
  const subtitle=hero.querySelector('.ah-sub').textContent;
  const eventsLabel=hero.querySelector('.ah-btn-o').textContent;
  assert.equal(eventsLabel,'See events');
  const belowFold=d.querySelector('.ah-featured-event').outerHTML;
  // Reproduce the previous CMS copy and WordPress's injected empty blocks.
  d.querySelector('.asme-home').classList.remove('asme-home-refined');
  d.querySelector('.ah-hero-left').insertAdjacentHTML('afterbegin','<div class="ah-eyebrow">Ohio State University · Student Chapter</div><p> </p>');
  d.querySelector('.ah-sub').textContent='Previous description';
  d.querySelector('.ah-btn-o').textContent='Latest Events';
  d.querySelector('[data-spotlight-slide="0"]').insertAdjacentHTML('beforeend','<div class="ah-badge-label">Award Winner</div><p> </p>');
  const award=d.querySelector('.ah-badge img'),awardSource=award.src;
  const slides=d.querySelector('#ahSlides'),dots=d.querySelector('#ahDots');
  const control=d.querySelector('[data-spotlight-dot="1"]');let clicks=0;
  control.addEventListener('click',()=>clicks++);
  const destinations=[...hero.querySelectorAll('a')].map(a=>a.href);
  try {
    w.eval(integration);
    await new Promise(resolve=>setTimeout(resolve,10));
    assert.equal(d.querySelector('.ah-eyebrow'),null);
    assert.equal(d.querySelector('.ah-sub').textContent,subtitle);
    assert.equal(d.querySelector('.ah-btn-o').textContent,eventsLabel);
    assert.equal(d.querySelector('[data-spotlight-slide="0"] .ah-badge-label'),null);
    assert.equal(d.querySelector('.ah-badge img'),award);
    assert.equal(award.src,awardSource);
    assert.equal(d.querySelector('#ahSlides'),slides);assert.equal(d.querySelector('#ahDots'),dots);
    assert.equal(d.querySelector('[data-spotlight-dot="1"]'),control);
    control.click();assert.equal(clicks,1);
    assert.deepEqual([...hero.querySelectorAll('a')].map(a=>a.href),destinations);
    assert.equal(d.querySelector('.ah-featured-event').outerHTML,belowFold);
    assert.equal(hero.innerHTML,originalHero);
  } finally {w.close();}
});

test('homepage hero upgrade does not alter another page',async()=>{
  const dom=new JSDOM('<section class="asme-about-page"><h1>About</h1><p>Unchanged.</p></section>',{runScripts:'outside-only'});
  await new Promise(resolve=>dom.window.addEventListener('load',resolve,{once:true}));
  try {const before=dom.window.document.body.innerHTML;dom.window.eval(integration);
    await new Promise(resolve=>setTimeout(resolve,10));assert.equal(dom.window.document.body.innerHTML,before);
  } finally {dom.window.close();}
});

test('keyboard order in the hero reaches the two buttons before the photo dots',()=>{
  const {window}=new JSDOM(home);
  const d=window.document;
  const order=[...d.querySelectorAll('.ah-btn-p,.ah-btn-o,#ahDots,#ahSpotlight')].map(e=>e.id||e.className);
  assert.deepEqual(order,['ah-btn-p','ah-btn-o','ahDots','ahSpotlight']);
  window.close();
});

test('the page has one scarlet card button, Join ASME',()=>{
  const {window}=new JSDOM(home);
  const solid=[...window.document.querySelectorAll('.ah-card-button:not(.ah-card-button--outline)')];
  assert.deepEqual(solid.map(a=>a.textContent),['Join ASME →']);
  window.close();
});

test('Home styles find elements by class or id, not by counting positions',()=>{
  const css=fs.readFileSync('styles/pages/home.css','utf8');
  assert.doesNotMatch(css,/>[a-z0-9]+:nth-child\(\d+\)/);
});
