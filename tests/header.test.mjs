import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
const fixture=fs.readFileSync('tests/fixtures/wordpress-header.html','utf8');
const template=fs.readFileSync('Header.html','utf8');
const css=fs.readFileSync('Header.css','utf8');
const script=fs.readFileSync('Header Integration.js','utf8');
test('ultra-wide header cap matches the inner WordPress content frame',()=>{
  assert.match(css,/width:calc\(100% - 80px\);\s*\/\*[^*]*\*\/\s*max-width:2100px;/);
});
test('wide desktop rules preserve the shared header frame',()=>{
  const document = new JSDOM('<style>'+css+'</style>').window.document;
  for (const rule of document.styleSheets[0].cssRules) {
    if (rule.conditionText && /min-width:\s*(1600|1800)px/.test(rule.conditionText)) {
      for (const child of rule.cssRules) {
        if (child.selectorText === 'html body #asme-site-header') {
          assert.equal(child.style.getPropertyValue('width'), '', 'wide layouts inherit the shared width');
          assert.equal(child.style.getPropertyValue('max-width'), '', 'wide layouts inherit the shared cap');
        }
      }
    }
  }
});
test('desktop dropdown colors follow the light and dark header palettes',()=>{
  assert.match(css,/--hd-dropdown-surface:#fff;/);
  assert.match(css,/\.asme-hd-dropdown-submenu \{[^}]*background:var\(--hd-dropdown-surface\)/);
  assert.match(css,/\.asme-hd-dropdown-submenu::before \{[^}]*background:var\(--hd-dropdown-surface\)/);
  assert.match(css,/@media \(prefers-color-scheme:dark\) \{[\s\S]*?--hd-dropdown-surface:#132238;/);
  assert.match(css,/@media \(prefers-color-scheme:dark\) \{[\s\S]*?--hd-dropdown-text:#f8fafc;/);
  assert.match(css,/@media \(prefers-color-scheme:dark\) \{[\s\S]*?--hd-dropdown-border:#3a516e;/);
});
function setup({url='https://org.osu.edu/asme/',styles=true,prepare=()=>{}}={}) {
  const dom=new JSDOM('<!doctype html><html><head>'+(styles?'<style>'+css+'</style>':'')+'</head><body>'+fixture+'<main id="content"><h1>Existing page</h1><p>Preserved content.</p></main>'+template+'</body></html>',{url,runScripts:'outside-only'});
  const w=dom.window;w.requestAnimationFrame=cb=>{cb();};w.matchMedia=()=>({matches:true,addEventListener(){}});prepare(w.document);
  w.eval(script);w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  return {dom,w,d:w.document,close:()=>w.close()};
}
function rotationSetup() {
  const pending = new Map();
  let nextTimer = 0, height = 86, width = 1032, resizeCount = 0;
  const s = setup({prepare(d) {
    const w = d.defaultView;
    w.setTimeout = callback => { pending.set(++nextTimer, callback); return nextTimer; };
    w.clearTimeout = id => pending.delete(id);
    d.documentElement.getBoundingClientRect = () => ({width});
    Object.defineProperty(w, 'visualViewport', {value: Object.assign(new w.EventTarget(), {width, scale: 1})});
    w.addEventListener('resize', () => resizeCount++);
    const originalRect = w.HTMLElement.prototype.getBoundingClientRect;
    w.HTMLElement.prototype.getBoundingClientRect = function () {
      return this.id === 'asme-site-header' ? {height} : originalRect.call(this);
    };
  }});
  return {...s, pending,
    dimensions(nextWidth, nextHeight) { width = nextWidth; height = nextHeight; },
    flush() { const callbacks = [...pending.values()]; pending.clear(); callbacks.forEach(callback => callback()); },
    resizes() { return resizeCount; }
  };
}
test('rotation remeasures late viewport dimensions without reloading or losing form values',()=>{
  const s = rotationSetup();
  try {
    const input = s.d.createElement('input'); input.value = 'Preserved signup value'; s.d.querySelector('main').append(input);
    s.d.querySelector('.asme-hd-menu-toggle').click();
    s.w.dispatchEvent(new s.w.Event('orientationchange'));
    const callbacks = [...s.pending.values()];
    s.pending.clear();
    callbacks.shift()();
    s.dimensions(1376, 100);
    callbacks.forEach(callback => callback());
    assert.equal(s.d.querySelector('#asme-header-spacer').style.height, '112px');
    assert.equal(s.d.querySelector('.asme-hd-menu-toggle').getAttribute('aria-expanded'), 'false');
    assert.equal(input.value, 'Preserved signup value');
    assert.equal(s.resizes(), 2, 'initial rotation and late width each notify resize-driven components');
    s.dimensions(1032, 86);
    s.w.dispatchEvent(new s.w.Event('orientationchange')); s.flush();
    assert.equal(s.d.querySelector('#asme-header-spacer').style.height, '98px');
    assert.equal(input.value, 'Preserved signup value');
  } finally { s.close(); }
});
test('visual viewport width changes resync while keyboard height changes and pinch zoom preserve open panels',()=>{
  const s = rotationSetup();
  try {
    const toggle = s.d.querySelector('.asme-hd-menu-toggle'); toggle.click();
    const vv = s.w.visualViewport;
    vv.dispatchEvent(new s.w.Event('resize')); s.flush();
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(s.resizes(), 0);
    vv.width = 700; vv.scale = 1.5; vv.dispatchEvent(new s.w.Event('resize')); s.flush();
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(s.resizes(), 0);
    vv.width = 1376; vv.scale = 1; s.dimensions(1376, 100);
    vv.dispatchEvent(new s.w.Event('resize')); s.flush();
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(s.d.querySelector('#asme-header-spacer').style.height, '112px');
    assert.equal(s.resizes(), 1);
  } finally { s.close(); }
});
test('shared brand is compact on Home and inner pages without changing the logo',()=>{
  const home=setup();const about=setup({url:'https://org.osu.edu/asme/aboutus/',prepare(d){
    const legacy=d.querySelector('#asme-header-template').content;
    legacy.querySelector('.asme-hd-title').textContent='American Society of Mechanical Engineers';
    legacy.querySelector('.asme-hd-brand-copy').insertAdjacentHTML('beforeend','<span class="asme-hd-subtitle">At the Ohio State University</span>');
  }});
  try {
    assert.equal(home.d.querySelector('.asme-hd-title').textContent,'ASME at Ohio State');
    assert.equal(home.d.querySelector('.asme-hd-subtitle'),null);
    assert.ok(home.d.querySelector('#asme-site-header').classList.contains('asme-compact-header'));
    assert.equal(home.d.querySelector('.asme-hd-logo img').src,about.d.querySelector('.asme-hd-logo img').src);
    assert.equal(about.d.querySelector('.asme-hd-title').textContent,'ASME at Ohio State');
    assert.equal(about.d.querySelector('.asme-hd-subtitle'),null);
    assert.equal(about.d.querySelector('#asme-site-header').classList.contains('asme-compact-header'),true);
  } finally {home.close();about.close();}
});
test('renders ordered CMS links, active Home, and unchanged page content',()=>{
  const s=setup();const links=[...s.d.querySelectorAll('.asme-hd-link')];
  assert.deepEqual(links.map(x=>x.textContent),['Home','About','Join','Events','Corporate','Gallery','Leadership','Members']);
  assert.equal(links[0].getAttribute('aria-current'),'page');
  assert.equal(s.d.querySelectorAll('.asme-hd-link.is-active').length,1);
  assert.equal(links[3].href,'https://org.osu.edu/asme/calendar/');
  const corporate=[...s.d.querySelectorAll('#asme-header-corporate a')];
  assert.deepEqual(corporate.map(a=>a.textContent),['Current Sponsors','Sponsor ASME']);
  assert.deepEqual(corporate.map(a=>a.href),['https://org.osu.edu/asme/current-sponsors/','https://org.osu.edu/asme/sponsor-asme/']);
  assert.equal(s.d.querySelector('#content').innerHTML,'<h1>Existing page</h1><p>Preserved content.</p>');
  assert.equal(s.d.querySelector('#masthead').hidden,true);
  assert.equal(s.d.querySelector('#asme-header-spacer').nextElementSibling.id,'asme-site-header');
  assert.equal(s.d.querySelector('.asme-hd-join-mobile').textContent,'Join');
  s.w.eval(script);assert.equal(s.d.querySelectorAll('#asme-site-header').length,1);s.close();
});
test('uses CMS destinations for Join while excluding unrelated member submenu entries',()=>{
  const s=setup({prepare(d){d.querySelector('#menu-item-579 > a').href='https://org.osu.edu/asme/custom-join/';const a=d.createElement('a');a.href='https://org.osu.edu/asme/member-guide/';a.textContent='Member guide';const li=d.createElement('li');li.append(a);d.querySelector('#menu-item-1036 > ul').append(li);}});
  assert.equal(s.d.querySelector('.asme-hd-join').href,'https://org.osu.edu/asme/custom-join/');
  assert.deepEqual([...s.d.querySelectorAll('#asme-header-members a')].map(a=>a.textContent),['Member Resources','Member Points Page']);s.close();
});
test('Members dropdown keeps only its two existing CMS links with leading icons',()=>{
  const s=setup({prepare(d){
    const submenu=d.querySelector('#menu-item-1036 > ul');
    const extra=d.createElement('li');extra.innerHTML='<a href="https://org.osu.edu/asme/unrelated/">Unrelated</a>';submenu.append(extra);
  }});
  const links=[...s.d.querySelectorAll('#asme-header-members > li > a')];
  assert.deepEqual(links.map(a=>a.textContent),['Member Resources','Member Points Page']);
  assert.deepEqual(links.map(a=>a.href),['https://org.osu.edu/asme/member-resources/','https://org.osu.edu/asme/member-points-page/']);
  assert.equal(links.every(a=>a.querySelector('svg.asme-hd-dropdown-link-icon[aria-hidden="true"]')),true);
  assert.match(css,/@media \(min-width:1200px\) \{[\s\S]*?\.asme-hd-dropdown-submenu \{[^}]*width:232px/);
  assert.match(css,/@media \(max-width:1199px\) \{[\s\S]*?\.asme-hd-submenu \{[^}]*border-radius:12px/);
  assert.match(css,/@media \(max-width:1199px\) \{[\s\S]*?\.asme-hd-submenu \{[^}]*margin:4px 0 10px;/);
  assert.match(css,/@media \(max-width:1199px\) \{[\s\S]*?\.asme-hd-submenu \.asme-hd-dropdown-link \{[^}]*min-height:46px/);
  assert.doesNotMatch(css,/\.asme-hd-dropdown-link-icon \{display:none;\}/);
  s.close();
});
test('Corporate uses the same compact dropdown without changing its CMS links',()=>{
  const s=setup({prepare(d){
    d.querySelector('#menu-item-652 > ul > li > a').href='https://org.osu.edu/asme/custom-sponsors/';
  }});
  const links=[...s.d.querySelectorAll('#asme-header-corporate > li > a')];
  assert.deepEqual(links.map(a=>a.textContent),['Current Sponsors','Sponsor ASME']);
  assert.deepEqual(links.map(a=>a.href),['https://org.osu.edu/asme/custom-sponsors/','https://org.osu.edu/asme/sponsor-asme/']);
  assert.equal(links.every(a=>a.querySelector('svg.asme-hd-dropdown-link-icon[aria-hidden="true"]')),true);
  assert.equal(s.d.querySelector('#asme-header-corporate').classList.contains('asme-hd-dropdown-submenu'),true);
  assert.equal(s.d.querySelector('[aria-controls="asme-header-corporate"]').classList.contains('asme-hd-dropdown-trigger'),true);
  s.close();
});
test('Members click opens the dropdown and an outside click closes it',()=>{
  const s=setup();const trigger=s.d.querySelector('[aria-controls="asme-header-members"]');const submenu=s.d.querySelector('#asme-header-members');
  trigger.click();assert.equal(trigger.getAttribute('aria-expanded'),'true');assert.equal(submenu.hidden,false);
  s.d.querySelector('#content').click();assert.equal(trigger.getAttribute('aria-expanded'),'false');assert.equal(submenu.hidden,true);
  s.close();
});
test('Members disclosure supports keyboard entry and Escape with focus return',()=>{
  const s=setup();
  s.d.querySelector('.asme-hd-menu-toggle').click();
  const button=s.d.querySelector('[aria-controls="asme-header-members"]');button.focus();button.dispatchEvent(new s.w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
  assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(s.d.activeElement.textContent,'Member Resources');
  s.d.activeElement.dispatchEvent(new s.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(s.d.querySelector('#asme-header-members').hidden,true);assert.equal(s.d.activeElement,button);s.close();
});
test('Corporate disclosure exposes both destinations and supports keyboard entry and Escape',()=>{
  const s=setup();
  s.d.querySelector('.asme-hd-menu-toggle').click();
  const button=s.d.querySelector('[aria-controls="asme-header-corporate"]');button.focus();button.dispatchEvent(new s.w.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
  assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(s.d.activeElement.textContent,'Current Sponsors');
  s.d.activeElement.dispatchEvent(new s.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(s.d.querySelector('#asme-header-corporate').hidden,true);assert.equal(s.d.activeElement,button);s.close();
});
test('mobile toggle focuses navigation and Escape closes it',()=>{
  const s=setup();const button=s.d.querySelector('.asme-hd-menu-toggle');button.click();
  assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(s.d.activeElement.textContent,'Home');
  s.d.activeElement.dispatchEvent(new s.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(button.getAttribute('aria-expanded'),'false');assert.equal(s.d.activeElement,button);s.close();
});
test('crossing the tablet navigation breakpoint closes panels and restores visible focus',()=>{
  const media = new Map();
  const s = setup({prepare(d) {
    d.defaultView.matchMedia = query => {
      const state = {matches: query === '(max-width:1199px)', addEventListener(type, callback) { this.changed = callback; }};
      media.set(query, state);
      return state;
    };
  }});
  try {
    const header = s.d.querySelector('#asme-site-header');
    const toggle = s.d.querySelector('.asme-hd-menu-toggle');
    const tablet = media.get('(max-width:1199px)');
    assert.ok(tablet, 'script uses the same tablet boundary as the stylesheet');
    toggle.click();
    assert.ok(header.classList.contains('is-menu-open'));
    tablet.matches = false;
    tablet.changed();
    assert.equal(header.classList.contains('is-menu-open'), false);
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    s.d.querySelector('.asme-hd-link').focus();
    tablet.matches = true;
    tablet.changed();
    assert.equal(s.d.activeElement, toggle, 'desktop navigation focus moves to the visible tablet toggle');
  } finally { s.close(); }
});
test('mobile submenus remain independently expandable with keyboard dismissal',()=>{
  const s=setup();s.d.querySelector('.asme-hd-menu-toggle').click();
  const corporate=s.d.querySelector('[aria-controls="asme-header-corporate"]');
  const members=s.d.querySelector('[aria-controls="asme-header-members"]');
  corporate.click();assert.equal(s.d.querySelector('#asme-header-corporate').hidden,false);
  members.click();assert.equal(s.d.querySelector('#asme-header-corporate').hidden,true);
  assert.equal(s.d.querySelector('#asme-header-members').hidden,false);
  members.dispatchEvent(new s.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(s.d.querySelector('#asme-header-members').hidden,true);
  assert.equal(s.d.activeElement,members);s.close();
});
test('pointer activation keeps focus on the mobile toggle while the menu remains open',()=>{
  const s=setup();const button=s.d.querySelector('.asme-hd-menu-toggle');button.focus();
  button.dispatchEvent(new s.w.MouseEvent('click',{bubbles:true,detail:1}));
  assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(s.d.activeElement,button);
  assert.equal(s.d.querySelector('#asme-site-header').classList.contains('is-menu-open'),true);s.close();
});
test('site search focuses input, returns public pages, and closes on Escape',()=>{
  const s=setup();const button=s.d.querySelector('.asme-hd-search-toggle');button.click();const form=s.d.querySelector('#asme-header-search');
  assert.equal(form.hidden,false);assert.equal(form.action,'https://org.osu.edu/asme/');assert.equal(form.method,'get');assert.equal(s.d.activeElement.name,'s');
  s.d.activeElement.value='points';s.d.activeElement.dispatchEvent(new s.w.Event('input',{bubbles:true}));
  assert.deepEqual([...s.d.querySelectorAll('.asme-hd-search-result strong')].map(x=>x.textContent),['Member Points']);
  s.d.activeElement.dispatchEvent(new s.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));assert.equal(form.hidden,true);assert.equal(s.d.activeElement,button);s.close();
});
test('header search includes career guide aliases, privacy, and the news archive with older CMS markup', () => {
  const s = setup();
  try {
    s.d.querySelector('.asme-hd-search-toggle').click();
    const input = s.d.querySelector('#asme-header-query');
    for (const [query, href] of [
      ['career guide', 'https://asme-osu.github.io/ASME-Career-Packet/'],
      ['career packet', 'https://asme-osu.github.io/ASME-Career-Packet/'],
      ['privacy policy', 'https://org.osu.edu/asme/privacy-policy/'],
      ['blog', 'https://org.osu.edu/asme/blog/']
    ]) {
      input.value = query;
      input.dispatchEvent(new s.w.Event('input', { bubbles: true }));
      assert.equal(s.d.querySelector('.asme-hd-search-result').href, href, query);
    }
  } finally { s.close(); }
});

test('header search uses shared keywords and the CMS navigation destination', () => {
  const s = setup({ prepare(d) {
    d.getElementById('asme-header-template').setAttribute('data-asme-search-pages', JSON.stringify([
      { id: 'resources', title: 'Member Resources', url: 'https://org.osu.edu/asme/member-resources/', keywords: ['toolbox'] }
    ]));
    d.querySelector('#menu-item-1036 a[href$="/member-resources/"]').href = 'https://org.osu.edu/asme/custom-resources/';
  } });
  try {
    s.d.querySelector('.asme-hd-search-toggle').click();
    const input = s.d.querySelector('#asme-header-query');
    input.value = 'toolbox!';
    input.dispatchEvent(new s.w.Event('input', { bubbles: true }));
    assert.equal(s.d.querySelector('.asme-hd-search-result').href, 'https://org.osu.edu/asme/custom-resources/');
  } finally { s.close(); }
});
test('keeps the original CMS header usable if component CSS is unavailable',()=>{
  const s=setup({styles:false});assert.equal(s.d.querySelector('#asme-site-header'),null);assert.equal(s.d.querySelector('#masthead').hidden,false);s.close();
});
test('restores the original header when an early bootstrap has hidden it and component CSS is unavailable',()=>{
  const s=setup({styles:false,prepare(d){d.documentElement.classList.add('asme-header-pending');}});assert.equal(s.d.querySelector('#asme-site-header'),null);assert.equal(s.d.documentElement.classList.contains('asme-header-pending'),false);assert.equal(s.d.querySelector('#masthead').hidden,false);s.close();
});
test('highlights Members on a member page instead of Home',()=>{
  const s=setup({url:'https://org.osu.edu/asme/member-points-page/',prepare(d){d.querySelector('[aria-current="page"]').removeAttribute('aria-current');}});
  assert.deepEqual([...s.d.querySelectorAll('.asme-hd-link.is-active')].map(a=>a.textContent),['Members']);assert.equal(s.d.querySelector('#asme-header-members [aria-current="page"]').textContent,'Member Points Page');s.close();
});

test('slow scrolling hides the header, reversal shows it, and keyboard focus reveals it',()=>{
  const s=setup();const header=s.d.querySelector('#asme-site-header');
  Object.defineProperty(s.d.documentElement,'scrollHeight',{value:4000});
  const scroll=y=>{s.w.scrollY=y;s.w.dispatchEvent(new s.w.Event('scroll'));};
  for(let y=0;y<=120;y+=2) scroll(y);
  assert.equal(header.classList.contains('asme-header-hidden'),true);
  scroll(118);assert.equal(header.classList.contains('asme-header-hidden'),true);
  scroll(114);assert.equal(header.classList.contains('asme-header-hidden'),false);
  scroll(140);assert.equal(header.classList.contains('asme-header-hidden'),true);
  s.d.querySelector('.asme-hd-brand').focus();
  assert.equal(header.classList.contains('asme-header-hidden'),false);
  scroll(180);assert.equal(header.classList.contains('asme-header-hidden'),false);
  s.close();
});

test('late header CSS recovers the CMS fallback without reloading or duplicating controls',()=>{
  const s=setup({styles:false,prepare(d){
    const link=d.createElement('link');link.id='asme-header-styles';link.rel='stylesheet';d.head.append(link);
  }});
  try {
    assert.equal(s.d.querySelector('#asme-site-header'),null);
    assert.equal(s.d.querySelector('#masthead').hidden,false);
    const input=s.d.createElement('input');input.value='Keep my draft';s.d.querySelector('main').append(input);
    const style=s.d.createElement('style');style.textContent=css;s.d.head.append(style);
    s.d.querySelector('#asme-header-styles').dispatchEvent(new s.w.Event('load'));
    assert.equal(s.d.querySelector('#masthead').hidden,true);
    assert.equal(s.d.querySelectorAll('#asme-site-header').length,1);
    assert.equal(input.value,'Keep my draft');
    s.w.dispatchEvent(new s.w.Event('load'));s.w.dispatchEvent(new s.w.Event('pageshow'));
    assert.equal(s.d.querySelectorAll('#asme-site-header').length,1);
    s.d.querySelector('.asme-hd-menu-toggle').click();
    assert.equal(s.d.querySelector('.asme-hd-menu-toggle').getAttribute('aria-expanded'),'true');
  } finally {s.close();}
});

test('only Join leaves the desktop row, and the logo is named by its visible words',()=>{
  const s=setup();
  try {
    assert.deepEqual([...s.d.querySelectorAll('.asme-hd-item--menu-only')].map(x=>x.textContent),['Join']);
    assert.match(css,/@media \(min-width:1200px\) \{[^@]*\.asme-hd-item--menu-only \{display:none;\}/);
    const brand=s.d.querySelector('.asme-hd-brand');
    assert.equal(brand.getAttribute('aria-label'),'ASME at Ohio State, home');
    assert.equal(brand.getAttribute('aria-current'),'page');
    assert.equal(s.d.querySelector('.asme-hd-join').hasAttribute('aria-current'),false);
  } finally {s.close();}
});
test('on the Join page the Join button marks the page and goes to the form',()=>{
  const s=setup({url:'https://org.osu.edu/asme/join/',prepare(d){
    d.querySelector('[aria-current="page"]').removeAttribute('aria-current');
    const form=d.createElement('div');form.id='newsletter-signup';form.scrollIntoView=()=>{form.dataset.scrolled='true';};d.querySelector('main').append(form);
  }});
  try {
    const join=s.d.querySelector('.asme-hd-join');
    assert.equal(join.getAttribute('href'),'#newsletter-signup');
    assert.equal(join.getAttribute('aria-current'),'page');
    // Join Page Integration.js opens the linked step on hashchange.
    let opened='';s.d.defaultView.addEventListener('hashchange',()=>{opened=s.d.defaultView.location.hash;});
    join.click();
    assert.equal(opened,'#newsletter-signup');
    assert.equal(s.d.activeElement.id,'newsletter-signup');
    assert.equal(s.d.activeElement.dataset.scrolled,'true');
  } finally {s.close();}
});
test('a desktop dropdown closes when focus moves past its last link',()=>{
  const s=setup({prepare(d){d.defaultView.matchMedia=()=>({matches:false,addEventListener(){}});}});
  try {
    s.d.querySelector('.asme-hd-menu-toggle').click(); // jsdom shows the links only with the menu open
    const trigger=s.d.querySelector('[aria-controls="asme-header-corporate"]');
    trigger.click();
    const links=s.d.querySelectorAll('#asme-header-corporate a');
    links[0].focus();links[1].focus();
    assert.equal(trigger.getAttribute('aria-expanded'),'true');
    s.d.querySelector('.asme-hd-brand').focus();
    assert.equal(trigger.getAttribute('aria-expanded'),'false');
  } finally {s.close();}
});
