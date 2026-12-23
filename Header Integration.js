(function () {
  'use strict';
  var paths = {
    Home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    About: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
    Join: '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m3-13v6m-3-3h6"/>',
    Events: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>',
    Corporate: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2"/>',
    Gallery: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    Leadership: '<path d="M8 3h8v7a4 4 0 0 1-8 0Zm0 2H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v5m-5 2h10"/>',
    Members: '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m2-17a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 4v3"/>',
    memberResources: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 11h6M9 15h6"/>',
    memberPoints: '<path d="M4 20h16M6 16v-5h3v5M11 16V7h3v9M16 16V4h3v12"/>',
    sponsor: '<path d="M12 21s-8-4.7-8-10.4A4.6 4.6 0 0 1 12 7.5a4.6 4.6 0 0 1 8 3.1C20 16.3 12 21 12 21Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>'
  };
  function icon(name) {
    var wrap = document.createElement('span');
    wrap.innerHTML = '<svg class="asme-hd-icon' + (name === 'chevron' ? ' asme-hd-chevron' : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + paths[name] + '</svg>';
    return wrap.firstElementChild;
  }
  function label(anchor) {
    var copy = anchor.cloneNode(true);
    copy.querySelectorAll('.dropdown-menu-toggle, svg').forEach(function (node) { node.remove(); });
    return copy.textContent.trim();
  }
  function restoreOriginalHeader() {
    var original = document.getElementById('masthead');
    document.documentElement.classList.remove('asme-header-pending');
    if (original) {
      original.hidden = false;
      original.removeAttribute('data-asme-header-replaced');
    }
  }
  function init() {
    if (document.getElementById('asme-site-header')) {
      document.documentElement.classList.remove('asme-header-pending');
      return;
    }
    var original = document.getElementById('masthead');
    var menu = original && original.querySelector('#site-navigation .main-nav > ul');
    var template = document.getElementById('asme-header-template');
    var logo = original && original.querySelector('.site-logo img');
    var home = original && original.querySelector('.site-logo a');
    if (!menu || !template || !logo || !home) { restoreOriginalHeader(); return; }
    var entries = new Map();
    Array.from(menu.children).forEach(function (li) {
      var a = li.querySelector(':scope > a');
      if (a) entries.set(label(a), { li:li, link:a });
    });
    var order = ['Home', 'About', 'Join', 'Events', 'Corporate', 'Gallery', 'Leadership', 'Members'];
    if (!order.every(function (name) { return entries.has(name); })) { restoreOriginalHeader(); return; }
    var header = template.content.firstElementChild.cloneNode(true);
    header.classList.add('asme-compact-header');
    original.before(header);
    // Keep the CMS menu usable while CSS is unavailable. A later stylesheet
    // load can retry without leaving duplicate listeners from a failed attempt.
    if (getComputedStyle(header).getPropertyValue('--asme-header-ready').trim() !== '1') { header.remove(); restoreOriginalHeader(); return; }
    header.querySelector('.asme-hd-title').textContent = 'ASME at Ohio State';
    var subtitle = header.querySelector('.asme-hd-subtitle');
    if (subtitle) subtitle.remove();
    var brand = header.querySelector('.asme-hd-brand');
    brand.href = home.href;
    brand.setAttribute('aria-label', 'ASME at Ohio State, home'); // starts with the words shown
    var image = logo.cloneNode(true);
    image.removeAttribute('class');
    image.alt = 'ASME Ohio State';
    header.querySelector('.asme-hd-logo').appendChild(image);
    var joinButton = header.querySelector('.asme-hd-join');
    joinButton.href = entries.get('Join').link.href;
    var list = header.querySelector('.asme-hd-links');
    var openSubmenu;
    var path = window.location.pathname.replace(/\/$/, '') || '/';
    function isCurrent(link) { return link.getAttribute('aria-current') === 'page' || ((new URL(link.href).pathname.replace(/\/$/, '') || '/') === path && !link.getAttribute('href').startsWith('#')); }
    order.forEach(function (name) {
      var entry = entries.get(name);
      var destination = entry.link;
      if (name === 'Events') destination = Array.from(entry.li.querySelectorAll('ul a')).find(function (a) { return label(a) === 'Calendar'; }) || destination;
      var childList = entry.li.querySelector(':scope > ul');
      var children = (name === 'Corporate' || name === 'Members') && childList ? Array.from(childList.querySelectorAll('a')) : [];
      if (name === 'Members') {
        var memberLinks = new Map(children.map(function (link) { return [label(link), link]; }));
        children = ['Member Resources', 'Member Points Page'].map(function (text) { return memberLinks.get(text); }).filter(Boolean);
      }
      var item = document.createElement('li'); item.className = 'asme-hd-item';
      // The scarlet button already leads to Join, so Header.css hides the plain
      // link in the desktop row. The phone and tablet menu keeps it. Home stays:
      // not everyone knows the logo is a link.
      if (name === 'Join') item.classList.add('asme-hd-item--menu-only');
      var control = document.createElement(children.length ? 'button' : 'a');
      control.className = 'asme-hd-link';
      if (children.length) control.classList.add('asme-hd-dropdown-trigger');
      control.appendChild(icon(name));
      var text = document.createElement('span'); text.className = 'asme-hd-link-label'; text.textContent = name; control.appendChild(text);
      if (children.length) {
        var submenuId = 'asme-header-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        control.type = 'button'; control.setAttribute('aria-expanded', 'false'); control.setAttribute('aria-controls', submenuId); text.appendChild(icon('chevron'));
        var submenu = document.createElement('ul'); submenu.id = submenuId; submenu.className = 'asme-hd-submenu'; submenu.hidden = true;
        submenu.classList.add('asme-hd-dropdown-submenu');
        children.forEach(function (link) {
          var li = document.createElement('li'), a = document.createElement('a');
          a.href = link.href;
          a.className = 'asme-hd-dropdown-link';
          var linkIconName = name === 'Members' ? (label(link) === 'Member Resources' ? 'memberResources' : 'memberPoints') : (label(link) === 'Current Sponsors' ? 'Corporate' : 'sponsor');
          var linkIcon = icon(linkIconName);
          linkIcon.classList.add('asme-hd-dropdown-link-icon');
          var linkText = document.createElement('span'); linkText.textContent = label(link);
          a.append(linkIcon, linkText);
          if (isCurrent(link)) { a.setAttribute('aria-current', 'page'); control.classList.add('is-active'); }
          li.appendChild(a); submenu.appendChild(li);
        });
        (function (control, submenu, item) {
          control.addEventListener('click', function () { setSubmenu(control, submenu, submenu.hidden); });
          control.addEventListener('keydown', function (event) { if(event.key === 'ArrowDown') { event.preventDefault(); setSubmenu(control, submenu, true); submenu.querySelector('a').focus(); } });
          // Tabbing past the last link closes the desktop dropdown. Without a
          // relatedTarget the focus went nowhere (a press in Safari): leave it.
          item.addEventListener('focusout', function (event) {
            if (!narrow.matches && event.relatedTarget && !item.contains(event.relatedTarget)) setSubmenu(control, submenu, false);
          });
        }(control, submenu, item));
      } else {
        control.href = destination.href;
        if (isCurrent(destination)) { control.classList.add('is-active'); control.setAttribute('aria-current', 'page'); }
      }
      item.appendChild(control); if (children.length) item.appendChild(submenu); list.appendChild(item);
    });
    if (isCurrent(entries.get('Home').link)) brand.setAttribute('aria-current', 'page');
    // On the Join page itself the button leads to the sign-up form below.
    var signup = isCurrent(entries.get('Join').link) && document.getElementById('newsletter-signup');
    if (signup) {
      joinButton.href = '#newsletter-signup';
      joinButton.setAttribute('aria-current', 'page');
      joinButton.addEventListener('click', function (event) {
        event.preventDefault();
        setMenu(false); setSearch(false);
        var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // Join Page Integration.js opens the step named in the address, so the
        // form is showing even if another step was open.
        history.replaceState(history.state, '', '#newsletter-signup');
        window.dispatchEvent(new Event('hashchange'));
        if (!signup.hasAttribute('tabindex')) signup.setAttribute('tabindex', '-1');
        signup.focus({ preventScroll: true });
        signup.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      });
    }
    var searchButton = header.querySelector('.asme-hd-search-toggle');
    var search = header.querySelector('.asme-hd-search');
    var searchInput = search.querySelector('input');
    var searchResults = header.querySelector('#asme-header-search-results');
    var menuButton = header.querySelector('.asme-hd-menu-toggle');
    var nav = header.querySelector('.asme-hd-nav');
    var narrow = window.matchMedia('(max-width:1199px)');
    search.action = home.href;
    searchButton.appendChild(icon('search')); menuButton.appendChild(icon('menu'));
    var sharedPages;
    try { sharedPages = JSON.parse(template.getAttribute('data-asme-search-pages')); } catch (_) { sharedPages = null; }
    var pagesById = new Map((Array.isArray(sharedPages) ? sharedPages : []).map(function (page) { return [page.id, page]; }));
    var menuDestinations = new Map(Array.from(menu.querySelectorAll('a[href]'))
      .filter(function (link) { return !link.getAttribute('href').startsWith('#'); })
      .map(function (link) { return [label(link), link.href]; }));

    function searchPage(id, menuLabel, title, copy, fallbackPath, aliases) {
      var shared = pagesById.get(id);
      return {
        title: title || (shared && shared.title) || menuLabel,
        href: menuDestinations.get(menuLabel) || (shared && shared.url) || new URL(fallbackPath, home.href).href,
        copy: copy,
        aliases: (aliases || []).concat((shared && shared.keywords) || []).join(' ')
      };
    }
    var siteSearchIndex = [
      searchPage('home', 'Home', '', 'Chapter news, upcoming events, industry connections, and student community.', ''),
      searchPage('about', 'About', 'About ASME OSU', 'Learn about the chapter, member experience, professional growth, and community.', 'aboutus/'),
      searchPage('join', 'Join', 'Join ASME', 'Sign up for the newsletter and GroupMe for chapter updates.', 'join/', ['signup', 'membership']),
      searchPage('events', 'Calendar', 'Events Calendar', 'Upcoming meetings, company sessions, socials, and competitions.', 'calendar/', ['schedule']),
      searchPage('gallery', 'Gallery', '', 'Photos and recent chapter moments from ASME OSU events and activities.', 'pictures/', ['pictures']),
      searchPage('leadership', 'Leadership', '', 'Meet the executive board and learn about leadership opportunities.', 'leadership/', ['officers']),
      searchPage('resources', 'Member Resources', '', 'National membership, career tools, forms, and professional development.', 'member-resources/'),
      searchPage('points', 'Member Points Page', 'Member Points', 'Find semester points, the leaderboard, attendance totals, and point values.', 'member-points-page/'),
      searchPage('sponsorship', 'Sponsor ASME', '', 'Sponsorship tiers, corporate partnerships, recruiting access, and support options.', 'sponsor-asme/'),
      searchPage('sponsors', 'Current Sponsors', 'Sponsors & Partners', 'Current ASME OSU sponsors, partners, and company supporters.', 'current-sponsors/'),
      searchPage('career-guide', 'Career Guide', '', 'Open the Career Packet for resume, interview, career fair, and internship advice.', 'https://asme-osu.github.io/ASME-Career-Packet/', ['career packet']),
      searchPage('privacy', 'Privacy Policy', 'Privacy & Terms', 'Read the chapter’s privacy policy, data practices, and terms.', 'privacy-policy/', ['cookies']),
      searchPage('blog', 'Blog', 'Chapter News Archive', 'Find past event announcements and recaps from the chapter blog.', 'blog/', ['blog'])
    ];
    function searchTerms(value) { return value.toLowerCase().match(/[a-z0-9]+/g) || []; }
    function clearSearchResults() { searchResults.hidden = true; searchResults.replaceChildren(); }
    function renderSearchResults(value) {
      var terms = searchTerms(value);
      if (!terms.length) { clearSearchResults(); return []; }
      var matches = siteSearchIndex.map(function (entry) {
        var title = entry.title.toLowerCase();
        var aliases = entry.aliases.toLowerCase();
        var copy = entry.copy.toLowerCase();
        var haystack = title + ' ' + aliases + ' ' + copy;
        var score = terms.reduce(function (total, term) {
          return total + (title.includes(term) ? 3 : 0) + (aliases.includes(term) ? 2 : 0) + (copy.includes(term) ? 1 : 0);
        }, 0);
        return { entry:entry, score:score, matches:terms.every(function (term) { return haystack.indexOf(term) !== -1; }) };
      }).filter(function (result) { return result.matches; }).sort(function (a, b) { return b.score - a.score || a.entry.title.localeCompare(b.entry.title); });
      searchResults.replaceChildren();
      if (!matches.length) {
        var empty = document.createElement('p'); empty.textContent = 'No matching ASME OSU pages. Try “events,” “resources,” or “sponsor.”'; searchResults.appendChild(empty);
      } else {
        var list = document.createElement('ul');
        matches.forEach(function (result) {
          var item = document.createElement('li'); var link = document.createElement('a'); var title = document.createElement('strong'); var copy = document.createElement('span');
          link.className = 'asme-hd-search-result'; link.href = result.entry.href; title.textContent = result.entry.title; copy.textContent = result.entry.copy;
          link.append(title, copy); item.appendChild(link); list.appendChild(item);
        });
        searchResults.appendChild(list);
      }
      searchResults.hidden = false;
      return matches;
    }
    function setSubmenu(control, submenu, open) {
      if (!submenu) return;
      if (open && openSubmenu && openSubmenu.submenu !== submenu) {
        openSubmenu.submenu.hidden = true;
        openSubmenu.control.setAttribute('aria-expanded', 'false');
      }
      submenu.hidden = !open;
      control.setAttribute('aria-expanded', String(open));
      openSubmenu = open ? { control:control, submenu:submenu } : (openSubmenu && openSubmenu.submenu === submenu ? null : openSubmenu);
    }
    function closeSubmenus() { if (openSubmenu) setSubmenu(openSubmenu.control, openSubmenu.submenu, false); }
    function setMenu(open) {
      if (open) header.classList.remove('asme-header-hidden');
      header.classList.toggle('is-menu-open', open);
      menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); menuButton.replaceChildren(icon(open ? 'close' : 'menu'));
      if (!open) closeSubmenus();
    }
    function setSearch(open) {
      if (open) header.classList.remove('asme-header-hidden');
      search.hidden = !open; searchButton.setAttribute('aria-expanded', String(open));
      if (open) { setMenu(false); closeSubmenus(); searchInput.focus(); }
      else { searchInput.value = ''; clearSearchResults(); }
    }
    searchInput.addEventListener('input', function () { renderSearchResults(searchInput.value); });
    search.addEventListener('submit', function (event) {
      event.preventDefault();
      var matches = renderSearchResults(searchInput.value);
      if (matches.length === 1) window.location.assign(matches[0].entry.href);
    });
    menuButton.addEventListener('click', function (event) {
      setSearch(false);
      var open = menuButton.getAttribute('aria-expanded') !== 'true';
      setMenu(open);
      // Touch browsers can blur a link focused from a tap, which triggers the
      // focusout cleanup below and closes the newly opened panel. Keep pointer
      // focus on the toggle; keyboard users still enter the navigation directly.
      if (open && event.detail === 0) nav.querySelector('a, button').focus();
    });
    searchButton.addEventListener('click', function () { setSearch(search.hidden); });
    header.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (!search.hidden) { setSearch(false); searchButton.focus(); }
      else if (openSubmenu) { var activeSubmenu = openSubmenu; setSubmenu(activeSubmenu.control, activeSubmenu.submenu, false); activeSubmenu.control.focus(); }
      else if (header.classList.contains('is-menu-open')) { setMenu(false); menuButton.focus(); }
      else return;
      event.preventDefault();
    });
    header.addEventListener('focusout', function () {
      // Moving focus from the menu button to its first link is part of opening
      // the mobile navigation. Check after that handoff completes so a quick
      // tap cannot immediately close the panel again.
      window.setTimeout(function () {
        if (!header.contains(document.activeElement)) { setSearch(false); setMenu(false); closeSubmenus(); }
      }, 0);
    });
    function eventIsInsideHeader(event) {
      return event.composedPath ? event.composedPath().includes(header) : header.contains(event.target);
    }
    document.addEventListener('click', function (event) { if(!eventIsInsideHeader(event)) { setSearch(false); setMenu(false); closeSubmenus(); } });
    narrow.addEventListener('change', function () {
      if (narrow.matches && nav.contains(document.activeElement)) menuButton.focus();
      setMenu(false); setSearch(false);
    });
    // Take over the original header's exact layout space before hiding it. This
    // keeps the document from jumping up and down while the fixed bar initializes.
    var spacer = document.createElement('div');
    spacer.id = 'asme-header-spacer'; spacer.setAttribute('aria-hidden', 'true'); header.before(spacer);
    spacer.style.height = original.getBoundingClientRect().height + 'px';
    original.setAttribute('data-asme-header-replaced', 'true'); original.hidden = true;
    document.documentElement.classList.remove('asme-header-pending');
    // Some legacy page styles set their own wide-screen caps. Keep every
    // primary page aligned to the shared header container after those styles load.
    // The page's parent is already the header's width (40px in from each side),
    // so only the header's own 2100px cap applies.
    var wide = window.matchMedia('(min-width:1920px)');
    var widePages = '.asme-home,.asme-about-page,.asme-join-page,.asme-cal-page,.asme-gallery-page,.asme-sponsors-page,.asme-sponsor-page,.asme-members-page,.leadership-board';
    function syncWidePageContainer() {
      document.querySelectorAll(widePages).forEach(function (page) {
        if (wide.matches) {
          page.style.setProperty('width', '100%', 'important');
          page.style.setProperty('max-width', '2100px', 'important');
          page.style.setProperty('margin-right', 'auto', 'important');
          page.style.setProperty('margin-left', 'auto', 'important');
        } else {
          page.style.removeProperty('width'); page.style.removeProperty('max-width');
          page.style.removeProperty('margin-right'); page.style.removeProperty('margin-left');
        }
      });
      document.querySelectorAll('.asme-cal-page .acp-header,.asme-join-page .join-faq-section').forEach(function (section) {
        if (wide.matches) section.style.setProperty('max-width', 'none', 'important');
        else section.style.removeProperty('max-width');
      });
    }
    syncWidePageContainer();
    wide.addEventListener('change', syncWidePageContainer);
    window.addEventListener('resize', syncWidePageContainer);
    // GeneratePress's overflow containers prevent position:sticky from following
    // the viewport. Keep the reserved space synchronized with the fixed bar.
    function reserveSpace() {
      spacer.style.height = (header.getBoundingClientRect().height + parseFloat(getComputedStyle(header).getPropertyValue('--asme-header-space'))) + 'px';
    }
    reserveSpace(); window.addEventListener('resize', reserveSpace);
    if (window.ResizeObserver) {
      var observer = new ResizeObserver(reserveSpace);
      observer.observe(header);
    }
    // iPad browser shells can finish updating their viewport after the initial
    // rotation event. Re-measure over a short, bounded settling window, and
    // notify existing resize-driven components (including the photo grid).
    var viewportTimers = [];
    var viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    function settleViewport(forceResize) {
      var width = document.documentElement.getBoundingClientRect().width || window.innerWidth;
      var changed = Math.abs(width - viewportWidth) > 1;
      viewportWidth = width;
      if (changed || forceResize) {
        if (nav.contains(document.activeElement) && getComputedStyle(menuButton).display !== 'none') menuButton.focus();
        setMenu(false); setSearch(false);
        header.classList.remove('asme-header-hidden');
        syncWidePageContainer();
        reserveSpace();
        window.dispatchEvent(new Event('resize'));
      } else {
        // Header height can settle after width, for example when fonts reflow.
        reserveSpace();
      }
    }
    function scheduleViewportSettlement() {
      viewportTimers.forEach(function (timer) { window.clearTimeout(timer); });
      viewportTimers = [0, 150, 400, 800].map(function (delay, index) {
        return window.setTimeout(function () { window.requestAnimationFrame(function () { settleViewport(index === 0); }); }, delay);
      });
    }
    window.addEventListener('orientationchange', scheduleViewportSettlement);
    if (window.screen.orientation && window.screen.orientation.addEventListener) {
      window.screen.orientation.addEventListener('change', scheduleViewportSettlement);
    }
    if (window.visualViewport) {
      var visualWidth = window.visualViewport.width;
      window.visualViewport.addEventListener('resize', function () {
        var nextWidth = window.visualViewport.width;
        var widthChanged = Math.abs(nextWidth - visualWidth) > 1;
        visualWidth = nextWidth;
        // Keyboard/browser-bar height changes and pinch zoom do not request a
        // layout reset or dismiss the visitor's open search/navigation panel.
        if (widthChanged && Math.abs(window.visualViewport.scale - 1) < 0.01) scheduleViewportSettlement();
      });
    }
    window.addEventListener('pageshow', function (event) { if (event.persisted) scheduleViewportSettlement(); });
    header.addEventListener('focusin', function () { header.classList.remove('asme-header-hidden'); });
    var lastScroll = window.scrollY || 0;
    var travel = 0;
    var direction = 0;
    var scrollTicking = false;
    function updateScrollState() {
      // Clamp elastic overscroll and accumulate slow trackpad/touch movement.
      var current = Math.max(0, Math.min(window.scrollY || 0, Math.max(0, document.documentElement.scrollHeight - window.innerHeight)));
      var delta = current - lastScroll;
      var nextDirection = Math.sign(delta);
      if (nextDirection && nextDirection !== direction) travel = 0;
      if (nextDirection) direction = nextDirection;
      travel += Math.abs(delta);
      var interacting = header.classList.contains('is-menu-open') || !search.hidden || !!openSubmenu || header.contains(document.activeElement);
      if (current <= 80 || interacting) header.classList.remove('asme-header-hidden');
      else if (travel >= (direction > 0 ? 12 : 6)) header.classList.toggle('asme-header-hidden', direction > 0);
      lastScroll = current;
      scrollTicking = false;
    }
    window.addEventListener('scroll', function () {
      if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(updateScrollState); }
    }, { passive:true });
    var admin = document.getElementById('wpadminbar');
    if (admin) {
      var ticking = false;
      function offset() { header.style.setProperty('--asme-admin-offset', Math.max(0, admin.getBoundingClientRect().bottom) + 'px'); ticking = false; }
      offset(); window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(offset); } }, { passive:true });
      window.addEventListener('resize', offset);
    }
  }
  var stylesheet = document.getElementById('asme-header-styles');
  if (stylesheet) stylesheet.addEventListener('load', init);
  window.addEventListener('load', init, { once:true });
  window.addEventListener('pageshow', function () {
    if (!document.getElementById('asme-site-header')) init();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true }); else init();
})();
