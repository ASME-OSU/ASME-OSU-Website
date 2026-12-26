(function () {
  'use strict';

  var home = 'https://org.osu.edu/asme/';
  var groupMe = 'https://groupme.com/join_group/95825283/iaBgk5Ld';
  var fallbackLogo = 'https://org.osu.edu/asme/files/2026/05/asme_osu_logo_horizontal_black.png';

  function svg(markup) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + markup + '</svg>';
  }

  function sourceHref(root, label, fallback) {
    var link = Array.prototype.find.call(root.querySelectorAll('a'), function (anchor) {
      return anchor.textContent.trim() === label;
    });
    return link ? link.href : fallback;
  }

  function socialIcon(name, markup) {
    if (name === 'GroupMe') return '<span class="asme-footer-groupme-icon" aria-hidden="true"></span>';
    return svg(markup);
  }

  /* The copyright line is the officers' sign-in link, in place of the padlock.
     Its year follows the calendar, and never goes below the one typed in. */
  function useCopyrightAsSignIn(root) {
    var line = root.querySelector('.asme-footer-bottom > span');
    var padlock = root.querySelector('.asme-footer-bottom > .asme-footer-login');
    if (!line || !padlock) return;
    var link = document.createElement('a');
    link.className = 'asme-footer-signin';
    link.href = padlock.href;
    link.title = 'Officer sign-in';
    link.textContent = line.textContent.trim().replace(/© (\d{4})/, function (match, year) {
      return '© ' + Math.max(Number(year), new Date().getFullYear());
    });
    link.setAttribute('aria-label', link.textContent + ' Officer sign-in');
    line.textContent = '';
    line.appendChild(link);
    padlock.remove();
  }

  function normalizeQuickLinkLabels(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.asme-footer-links li a'), function (anchor) {
      if (Array.prototype.some.call(anchor.children, function (child) { return child.tagName === 'SPAN'; })) return;
      var icon = Array.prototype.find.call(anchor.children, function (child) { return child.tagName.toLowerCase() === 'svg'; });
      if (!icon) return;
      var label = Array.prototype.reduce.call(anchor.childNodes, function (text, node) {
        return text + (node.nodeType === 3 ? node.textContent : '');
      }, '').trim();
      if (!label) return;
      var labelElement = document.createElement('span');
      labelElement.textContent = label;
      anchor.insertBefore(labelElement, icon);
      Array.prototype.forEach.call(anchor.childNodes, function (node) {
        if (node.nodeType === 3) anchor.removeChild(node);
      });
    });
  }

  function start() {
    var root = document.querySelector('.asme-footer-inner');
    if (!root) return;
    if (root.classList.contains('asme-footer-v2')) {
      normalizeQuickLinkLabels(root);
      useCopyrightAsSignIn(root);
      return;
    }

    var headerLogo = document.querySelector('#masthead .site-logo img, #asme-site-header .asme-hd-logo img');
    var logo = root.querySelector('img');
    var logoSrc = (headerLogo && (headerLogo.currentSrc || headerLogo.src)) || (logo && logo.src) || fallbackLogo;
    var quickLinks = [
      ['Join ASME', sourceHref(root, 'Join ASME', home + 'join/')],
      ['Leadership', sourceHref(root, 'Leadership', home + 'leadership/')],
      ['Gallery', sourceHref(root, 'Gallery', home + 'pictures/')],
      ['About Us', sourceHref(root, 'About Us', home + 'aboutus/')],
      ['Sponsor ASME', sourceHref(root, 'Sponsor ASME', home + 'sponsor-asme/')]
    ];
    var socialLinks = [
      ['Instagram', sourceHref(root, 'Instagram', 'https://www.instagram.com/asmeohiostate/'), '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>'],
      ['LinkedIn', sourceHref(root, 'LinkedIn', 'https://www.linkedin.com/company/asme-osu/'), '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>'],
      ['GroupMe', sourceHref(root, 'GroupMe', groupMe), '<path d="M20 15a3 3 0 0 1-3 3H9l-5 3v-14a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z"/><path d="M8 9h8M8 13h5"/>'],
      ['Calendar', sourceHref(root, 'Calendar', home + 'calendar/'), '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18"/>']
    ];

    root.className = 'asme-footer-inner asme-footer-v2';
    root.innerHTML =
      '<div class="asme-footer-grid">' +
        '<section class="asme-footer-col asme-footer-brand" aria-labelledby="asme-footer-brand-title">' +
          '<a class="asme-footer-logo" href="' + home + '" aria-label="ASME Ohio State home"><img src="' + logoSrc + '" alt="ASME at The Ohio State University"></a>' +
          '<h3 id="asme-footer-brand-title">Ohio State ASME</h3>' +
          '<div class="asme-footer-contact">' +
            '<p>' + svg('<path d="M4 21h16M5 21V7l7-4 7 4v14M9 21v-8h6v8M8 9h.01M12 9h.01M16 9h.01"/>') + '<span>American Society of Mechanical Engineers<br>@ The Ohio State University</span></p>' +
            '<p>' + svg('<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>') + '<span>Scott Laboratory<br>Office N147</span></p>' +
            '<p>' + svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>') + '<a href="mailto:asme@osu.edu">asme@osu.edu</a></p>' +
          '</div>' +
        '</section>' +
        '<nav class="asme-footer-col asme-footer-links" aria-labelledby="asme-footer-links-title"><h3 id="asme-footer-links-title">Quick Links</h3><ul>' +
          quickLinks.map(function (link) { return '<li><a href="' + link[1] + '"><span>' + link[0] + '</span>' + svg('<path d="m9 18 6-6-6-6"/>') + '</a></li>'; }).join('') +
        '</ul></nav>' +
        '<nav class="asme-footer-col asme-footer-connect" aria-labelledby="asme-footer-connect-title"><h3 id="asme-footer-connect-title">Connect</h3><ul>' +
          socialLinks.map(function (link) { return '<li><a class="asme-footer-' + link[0].toLowerCase() + '" href="' + link[1] + '"' + (link[0] === 'Calendar' ? '' : ' target="_blank" rel="noopener noreferrer"') + ' aria-label="ASME Ohio State ' + link[0] + '">' + socialIcon(link[0], link[2]) + '<span>' + link[0] + '</span></a></li>'; }).join('') +
        '</ul></nav>' +
      '</div>' +
      '<div class="asme-footer-bottom"><span>© 2026 ASME Ohio State University Chapter. All rights reserved.</span><a href="' + home + 'wp-admin/" class="asme-footer-login" aria-label="Admin Login" title="Admin Login">' + svg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>') + '</a></div>';
    useCopyrightAsSignIn(root);
  }

  /* Scroll reveals. The installed WordPress footer tags its targets on
     DOMContentLoaded; this runs after it, so it can tidy what the footer
     tagged and add the sections the footer list misses.
     - A section and the cards inside it never both animate: the heading
       stays put and the cards rise in.
     - Delays follow what enters together: cards of one grid that appear
       at the same moment ripple left to right, top to bottom; a block that
       appears on its own starts at once. */
  var motionExtraTargets = [
    '.about-photo-strip > .about-photo',
    '.about-stat-item',
    '.about-semester-step',
    '.lb-current-year .team-person',
    '.role-guide-card',
    '.officer-election',
    '.gallery-instagram-post-card',
    '.sponsor-industry-photo',
    '.sponsor-benefit-card',
    '.sponsor-quote-card',
    '.sponsor-tier-card',
    '.sponsor-donation',
    '.sponsors-tier-block',
    '.partners-belts',
    '.asme-member-grid .asme-resource-card'
  ];
  /* Sections the footer reveals as one block whose cards now rise in. */
  var motionDemotedBlocks = '.join-faq-section, .sponsor-section, .about-stats-strip';
  var motionStep = 70;
  var motionMaxDelay = 280;
  var motionObserver = null;
  var motionStarted = false;

  function motionAllowed() {
    return 'IntersectionObserver' in window &&
      !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  /* Sorts by the boxes the observer already measured: reading layout here
     would start the footer's own transitions before the delays are set. */
  function revealBatch(entries) {
    entries.sort(function (a, b) {
      var ra = a.boundingClientRect || { top: 0, left: 0 };
      var rb = b.boundingClientRect || { top: 0, left: 0 };
      return (Math.round(ra.top / 24) - Math.round(rb.top / 24)) || (ra.left - rb.left);
    });
    // Count per parent: cards in one grid ripple; separate sections that
    // happen to enter together each start at once.
    var counts = new Map();
    entries.forEach(function (entry) {
      var parent = entry.target.parentElement;
      // WordPress can wrap each card in its own <p>; group by the grid.
      while (parent && parent.tagName === 'P' && parent.parentElement) parent = parent.parentElement;
      var i = counts.get(parent) || 0;
      counts.set(parent, i + 1);
      entry.target.style.setProperty('--asme-delay', Math.min(i * motionStep, motionMaxDelay) + 'ms');
      entry.target.classList.add('is-visible');
    });
  }
  function watchReveal(el) {
    if (!motionObserver || el.dataset.asmeMotionWatched === 'true') return;
    el.dataset.asmeMotionWatched = 'true';
    if (el.classList.contains('is-visible')) return;
    el.style.setProperty('--asme-delay', '0ms');
    motionObserver.observe(el);
  }
  function normalizePageMotion() {
    if (motionStarted) return;
    motionStarted = true;
    document.documentElement.classList.toggle('asme-motion-static', !('IntersectionObserver' in window));
    var content = document.querySelector('#page .entry-content');
    var allowed = motionAllowed();
    if (content && allowed) {
      Array.prototype.forEach.call(content.querySelectorAll(motionDemotedBlocks), function (el) {
        el.classList.remove('asme-reveal', 'asme-animate', 'is-visible');
        el.style.removeProperty('--asme-delay');
      });
      /* Skip whatever is on screen now (also after a reload partway down
         the page), so nothing already visible blinks out and back in. */
      var fold = window.innerHeight || document.documentElement.clientHeight;
      Array.prototype.forEach.call(content.querySelectorAll(motionExtraTargets.join(',')), function (el) {
        var box = el.getBoundingClientRect();
        if (!box.height || (box.top < fold && box.bottom > 0)) return;
        el.classList.add('asme-animate', 'asme-reveal');
      });
    }
    var targets = document.querySelectorAll('.asme-reveal, .asme-animate');
    // Take a snapshot before removing classes: a parent and its descendants
    // must not both fade/translate, even when nested more than two levels.
    var nested = Array.prototype.filter.call(targets, function (el) {
      return el.parentElement && el.parentElement.closest('.asme-reveal, .asme-animate');
    });
    nested.forEach(function (el) {
      el.classList.remove('asme-reveal', 'asme-animate');
      el.style.removeProperty('--asme-delay');
    });
    if (!allowed) {
      Array.prototype.forEach.call(targets, function (el) {
        el.style.setProperty('--asme-delay', '0ms');
        el.classList.add('is-visible');
      });
      return;
    }
    // Entries that enter in the same frame arrive together: ripple them.
    motionObserver = new IntersectionObserver(function (entries) {
      var entering = entries.filter(function (entry) { return entry.isIntersecting; });
      entering.forEach(function (entry) { motionObserver.unobserve(entry.target); });
      revealBatch(entering);
    }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('.asme-reveal, .asme-animate'), watchReveal);
    window.addEventListener('asme:gallery-items-added', function () {
      window.setTimeout(function () {
        Array.prototype.forEach.call(document.querySelectorAll('.gallery-item.asme-reveal'), watchReveal);
      }, 0);
    });
  }
  /* About stats count up from zero when they come into view, like the
     Home and Sponsor ASME numbers. A year (such as 2026) is left as is. */
  function countUpAboutStats() {
    var strip = document.querySelector('#page .entry-content .about-stats-strip');
    if (!strip || !motionAllowed()) return;
    var numbers = Array.prototype.filter.call(strip.querySelectorAll('.about-stat-num'), function (el) {
      var raw = el.textContent.trim();
      return /^\d+\D*$/.test(raw) && !/^(19|20)\d\d$/.test(raw) && parseInt(raw, 10) > 0;
    });
    if (!numbers.length) return;
    var observer = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      observer.disconnect();
      numbers.forEach(function (el) {
        var raw = el.textContent.trim();
        var target = parseInt(raw, 10);
        var suffix = raw.replace(/^\d+/, '');
        var start = null;
        // Even-width digits, so the number does not jitter while it counts.
        el.style.fontVariantNumeric = 'tabular-nums';
        el.textContent = '0' + suffix;
        function step(time) {
          if (start === null) start = time;
          var progress = Math.min((time - start) / 1200, 1);
          el.textContent = Math.floor((1 - Math.pow(1 - progress, 3)) * target) + suffix;
          if (progress < 1) window.requestAnimationFrame(step);
          else el.textContent = raw;
        }
        window.requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    observer.observe(strip);
  }
  function scheduleMotion() {
    window.setTimeout(function () {
      if (motionStarted) return;
      normalizePageMotion();
      countUpAboutStats();
    }, 0);
  }
  function normalizeFooterSpacing() {
    var footer = document.querySelector('.asme-footer-inner.asme-footer-v2');
    var page = document.getElementById('page');
    if (!footer || !page) return;

    function isSpacer(el) {
      if (el.tagName === 'BR') return true;
      if (el.tagName !== 'P') return false;
      if (el.id || el.hasAttribute('role') || el.hasAttribute('aria-live')) return false;
      var copy = el.cloneNode(true);
      copy.querySelectorAll('script, style, template').forEach(function (node) { node.remove(); });
      return !copy.textContent.trim() && !copy.querySelector('img, iframe, video, audio, svg, canvas, input, select, textarea, button, a[href]');
    }
    function markLastBlock(parent) {
      var children = Array.prototype.slice.call(parent.children).reverse();
      return children.find(function (el) {
        if (isSpacer(el)) { el.classList.add('asme-footer-spacer'); return false; }
        if (/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(el.tagName) || el.hidden) return false;
        var style = window.getComputedStyle(el);
        if (style.display === 'none' || style.position === 'fixed' || style.position === 'absolute') return false;
        el.classList.add('asme-page-last-block');
        return true;
      });
    }

    var content = page.querySelector('.entry-content > :is(.asme-home, .asme-about-page, .asme-join-page, .asme-cal-page, .asme-gallery-page, .asme-sponsors-page, .asme-sponsor-page, .leadership-board, .asme-members-page)');
    if (content) {
      content.classList.add('asme-page-bottom-frame');
      markLastBlock(content);
      markLastBlock(content.parentElement);
      document.body.classList.add('asme-footer-custom-page');
    } else {
      // WordPress Blog posts keep their internal card padding.
      var main = page.querySelector('#main');
      if (main) markLastBlock(main);
      page.querySelectorAll('.inside-right-sidebar, .inside-left-sidebar').forEach(markLastBlock);
    }
    document.querySelectorAll('.site-footer').forEach(function (themeFooter) {
      if (!themeFooter.contains(footer) && Array.prototype.every.call(themeFooter.children, function (el) {
        return window.getComputedStyle(el).display === 'none';
      })) themeFooter.classList.add('asme-empty-theme-footer');
    });
    document.body.classList.add('asme-footer-spacing-ready');
  }

  function setupSkipLink() {
    var skip = document.querySelector('a.skip-link[href^="#"]');
    var main = document.querySelector('main[id]');
    if (!skip || !main) return;
    if (!main.hasAttribute('tabindex')) main.tabIndex = -1;
    skip.hash = main.id;
    skip.addEventListener('click', function (event) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      // Older CMS footers intercept fragment links for scrolling without moving focus.
      main.focus({ preventScroll: true });
    });
  }

  function removeEmptySponsorLinks() {
    document.querySelectorAll('.asme-sponsors-page .sponsor-card').forEach(function (card) {
      var titleLink = card.querySelector('h3 a[href]');
      if (!titleLink) return;
      card.querySelectorAll('a.sponsor-logo-link[href]').forEach(function (link) {
        if (link.href !== titleLink.href || link.children.length || link.textContent.trim() ||
            link.matches('[aria-label], [aria-labelledby], [title]')) return;
        // CampusPress can split a logo anchor into a valid link and an empty duplicate.
        var wrapper = link.parentElement;
        link.remove();
        if (wrapper.tagName === 'P' && !wrapper.attributes.length && !wrapper.children.length && !wrapper.textContent.trim()) {
          wrapper.remove();
        }
      });
    });
  }

  function prepareBlogArchive() {
    var list = document.body.classList;
    var main = (list.contains('blog') || list.contains('search')) && document.querySelector('main');
    if (!main) return;
    if (list.contains('blog') && !main.querySelector('h1')) {
      var intro = document.createElement('header');
      intro.className = 'asme-blog-intro';
      var title = document.createElement('h1');
      title.textContent = 'Chapter news archive';
      var copy = document.createElement('p');
      copy.append('Browse past chapter updates, or ');
      var calendar = document.createElement('a');
      calendar.href = home + 'calendar/';
      calendar.textContent = 'see upcoming events';
      copy.append(calendar, '.');
      intro.append(title, copy);
      main.prepend(intro);
    }
    main.querySelectorAll('article').forEach(function (article) {
      var title = article.querySelector('.entry-title');
      if (!title || !title.textContent.trim()) return;
      article.querySelectorAll(':is(.post-image, .post-thumbnail, .entry-thumbnail) a[href]').forEach(function (link) {
        if (link.textContent.trim() || link.hasAttribute('aria-label') || link.hasAttribute('aria-labelledby') ||
            link.hasAttribute('title') || Array.prototype.some.call(link.querySelectorAll('img[alt]'), function (image) {
              return image.alt.trim();
            })) return;
        link.setAttribute('aria-label', title.textContent.trim());
      });
    });
  }

  // A post's header image is often the same flyer its text shows again.
  // Hide the header copy when both come from one uploaded file.
  function hideRepeatedPostImage() {
    if (!document.body.classList.contains('single-post')) return;
    var header = document.querySelector('article .featured-image');
    var image = header && header.querySelector('img');
    if (!image) return;
    function file(img) { return (img.getAttribute('src') || '').split('?')[0].replace(/-\d+x\d+(?=\.[a-z]+$)/i, ''); }
    var repeated = Array.prototype.some.call(document.querySelectorAll('article .entry-content img'), function (img) {
      return file(img) === file(image);
    });
    header.classList.toggle('is-repeated', repeated);
  }

  // Say when a link opens a new tab. Added here, not in each page, so the
  // phrase stays out of the page text Gearly searches.
  function announceNewTabs() {
    document.querySelectorAll('.entry-content a[target="_blank"]').forEach(function (link) {
      var label = link.getAttribute('aria-label');
      if (/new (tab|window)/i.test(link.textContent + ' ' + (label || ''))) return;
      if (label) {
        link.setAttribute('aria-label', label + ' (opens in a new tab)');
        return;
      }
      var named = link.textContent.trim() || Array.prototype.some.call(link.querySelectorAll('img[alt]'), function (img) { return img.alt.trim(); });
      if (!named) return;
      var note = document.createElement('span');
      note.className = 'asme-sr-only';
      note.textContent = ' (opens in a new tab)';
      link.appendChild(note);
    });
  }

  // Upgrade the existing CMS hero in place. The authored Home template matches
  // these values too; neither delivery path replaces slides or their controls.
  function refineHomeHero() {
    var home = document.querySelector('.asme-home');
    var hero = home && home.querySelector('.ah-hero');
    if (!hero) return;
    home.classList.add('asme-home-refined');
    // WordPress adds empty paragraphs between block elements. In flex/grid
    // containers they become extra tracks and stretch the hero unexpectedly.
    hero.querySelectorAll('p').forEach(function (paragraph) {
      if (!paragraph.textContent.trim() && !paragraph.id && !paragraph.hasAttribute('role') &&
          !paragraph.querySelector('img, svg, iframe, video, button, input, a[href]')) paragraph.remove();
    });
    var eyebrow = hero.querySelector('.ah-hero-left > .ah-eyebrow');
    if (eyebrow) eyebrow.remove();
    var subtitle = hero.querySelector('.ah-sub');
    if (subtitle) subtitle.textContent = 'Ohio State’s student chapter for company talks, workshops, and socials.';
    var events = hero.querySelector('.ah-btns .ah-btn-o');
    if (events) events.textContent = 'See events';
    var awardLabel = hero.querySelector('[data-spotlight-slide="0"] .ah-badge-label');
    if (awardLabel) awardLabel.remove();
  }

  // Page not found, and a search with no results: send common guessed addresses (/gallery/, /events/ …) to
  // the real page, and otherwise replace the theme's bare "Oops!" message
  // with a branded panel of the main destinations.
  var NOT_FOUND_REDIRECTS = {
    gallery: 'pictures', photos: 'pictures', photo: 'pictures', pics: 'pictures', instagram: 'pictures',
    events: 'calendar', event: 'calendar', schedule: 'calendar',
    about: 'aboutus', 'about-us': 'aboutus',
    sponsors: 'current-sponsors', partners: 'current-sponsors',
    sponsor: 'sponsor-asme', sponsorship: 'sponsor-asme', corporate: 'sponsor-asme',
    officers: 'leadership', board: 'leadership', team: 'leadership', exec: 'leadership',
    points: 'member-points-page', 'member-points': 'member-points-page', leaderboard: 'member-points-page',
    resources: 'member-resources', members: 'member-resources',
    signup: 'join', 'sign-up': 'join', newsletter: 'join', membership: 'join',
    privacy: 'privacy-policy'
  };

  function notFoundRedirect() {
    var path = window.location.pathname.toLowerCase().replace(/^\/asme\/?/, '').replace(/\/+$/, '');
    var target = NOT_FOUND_REDIRECTS[path];
    if (!target) return false;
    window.location.replace(home + target + '/' + window.location.search + window.location.hash);
    return true;
  }

  function improveNotFoundPage() {
    var emptySearch = document.body && document.body.classList.contains('search-no-results');
    if (!emptySearch && !(document.body && document.body.classList.contains('error404'))) return;
    if (!emptySearch && notFoundRedirect()) return;
    var article = document.querySelector('#main .inside-article');
    var content = article && article.querySelector('.entry-content');
    if (!article || !content || article.classList.contains('asme-not-found')) return;
    article.classList.add('asme-not-found');
    var heading = article.querySelector('.entry-title');
    if (heading) heading.textContent = emptySearch ? 'No results for that search.' : 'We couldn’t find that page.';
    var eyebrow = document.createElement('span');
    eyebrow.className = 'asme-not-found-eyebrow';
    eyebrow.textContent = emptySearch ? 'Search · Nothing found' : 'Error 404 · Page not found';
    if (heading && heading.parentNode) heading.parentNode.insertBefore(eyebrow, heading);
    var intro = content.querySelector(':scope > p');
    if (intro) intro.textContent = emptySearch ? 'Try a shorter or different word below, or start from one of these pages.' : 'The link may be old or mistyped. Try one of these pages, or search the site below.';
    var links = [
      ['Home', '', 'Start at the chapter homepage', '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>'],
      ['Events', 'calendar/', 'See what is coming up next', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>'],
      ['Join ASME', 'join/', 'Newsletter, GroupMe, and membership', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M19 8v6M16 11h6"/>'],
      ['Gallery', 'pictures/', 'Photos from chapter events', '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/>'],
      ['Leadership', 'leadership/', 'Meet the executive board', '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>'],
      ['Sponsors', 'current-sponsors/', 'Our corporate partners', '<path d="M4 21V5a2 2 0 0 1 2-2h8l6 6v12z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>']
    ];
    var nav = document.createElement('nav');
    nav.className = 'asme-not-found-links';
    nav.setAttribute('aria-label', 'Popular pages');
    links.forEach(function (item) {
      var link = document.createElement('a');
      link.href = home + item[1];
      link.innerHTML = svg(item[3]) + '<span><strong></strong><small></small></span>';
      link.querySelector('strong').textContent = item[0];
      link.querySelector('small').textContent = item[2];
      nav.appendChild(link);
    });
    if (intro) intro.insertAdjacentElement('afterend', nav);
    else content.insertBefore(nav, content.firstChild);
  }

  /* Home: the chapter video. The page holds a still picture, so nothing is lost
     if this cannot run. The video plays muted while it is on screen and stops
     when it is not. It waits for the play button when the visitor asks for less
     motion or less data. Sound starts the video over so the music starts with it,
     plays through once, then goes back to muted. The corner button opens the
     video full screen with the browser's own controls. Android puts a large cast
     icon over any video it can cast, so casting is offered only in full screen. */
  function setupPromoVideo() {
    var frame = document.querySelector('.asme-home .ah-promo[data-promo-video]');
    if (!frame || frame.querySelector('video')) return;
    var poster = frame.querySelector('img');
    var video = document.createElement('video');
    if (!video.canPlayType || !video.canPlayType('video/mp4')) return;
    var connection = navigator.connection;
    var wantsPlay = motionAllowed() && !(connection && connection.saveData);
    var onScreen = false;
    var icons = {
      play: '<path d="M8 5.5v13l10-6.5z" fill="currentColor"/>',
      pause: '<path d="M9 6v12M15 6v12"/>',
      muted: '<path d="M11 5 6.5 9H3v6h3.5l4.5 4z"/><path d="m16 9.5 5 5m0-5-5 5"/>',
      sound: '<path d="M11 5 6.5 9H3v6h3.5l4.5 4z"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.8 6.4a8 8 0 0 1 0 11.2"/>',
      expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5"/>'
    };

    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.playsInline = true;
    video.loop = true;
    video.preload = 'none';
    video.disablePictureInPicture = true;
    allowCasting(false);
    video.tabIndex = -1;
    video.setAttribute('aria-label', 'Chapter video, 34 seconds, music only: career fairs, guest speakers, pickleball, ice cream, game nights, and members together.');
    var smallSource = frame.getAttribute('data-promo-video');
    // Large screens get the sharp 1440p file. Phones, small windows, and slow
    // connections keep the 720p one, and so does anyone the big file fails for.
    // Do not test connection.downlink: Chrome reports under 2 until it has measured.
    var sharpSource = smallSource.replace(/-720\.mp4$/, '-1440.mp4');
    var slow = connection && (connection.saveData || /2g|3g/.test(connection.effectiveType || ''));
    var sharp = !slow && sharpSource !== smallSource && window.innerWidth >= 900 &&
      window.screen.width * (window.devicePixelRatio || 1) >= 1600;
    video.src = sharp ? sharpSource : smallSource;

    function isCasting() {
      return !!video.remote && video.remote.state !== undefined && video.remote.state !== 'disconnected';
    }
    function allowCasting(on) {
      video.disableRemotePlayback = !on;
      video.toggleAttribute('disableremoteplayback', !on);
    }
    function isFullscreen() {
      return document.fullscreenElement === video || document.webkitFullscreenElement === video || video.webkitDisplayingFullscreen === true;
    }
    function makeButton() {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'ah-promo-button';
      return button;
    }
    function label(button, icon, text) {
      if (button.getAttribute('aria-label') === text) return;
      button.innerHTML = '<span>' + svg(icons[icon]) + '</span>';
      button.setAttribute('aria-label', text);
      button.title = text;
    }
    var playButton = makeButton();
    var soundButton = makeButton();
    var controls = document.createElement('div');
    controls.className = 'ah-promo-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Chapter video');
    controls.appendChild(playButton);
    controls.appendChild(soundButton);
    var openFullscreen = video.requestFullscreen || video.webkitRequestFullscreen || video.webkitEnterFullscreen;
    var expandButton = makeButton();
    expandButton.classList.add('ah-promo-expand');
    label(expandButton, 'expand', 'Watch full screen');

    function showState() {
      label(playButton, video.paused ? 'play' : 'pause', video.paused ? 'Play video' : 'Pause video');
      label(soundButton, video.muted ? 'muted' : 'sound', video.muted ? 'Turn sound on' : 'Turn sound off');
    }
    // The poster is the video's first frame, so autoplay starts without a jump.
    // When the video is not going to start by itself, show the finished title card.
    function showTitleCard() {
      if (!poster || frame.classList.contains('has-started')) return;
      if (poster.srcset) poster.srcset = poster.srcset.replace(/asme-promo-poster-/g, 'asme-promo-card-');
      poster.src = poster.src.replace('asme-promo-poster-', 'asme-promo-card-');
    }
    function play() {
      var started = video.play();
      // Browsers may refuse (for example in Low Power Mode): the play button stays.
      if (started && started.catch) started.catch(function (error) {
        if (error && error.name === 'NotAllowedError') showTitleCard();
        showState();
      });
    }
    function setSound(on) {
      video.muted = !on;
      video.loop = !on;
      showState();
    }

    playButton.addEventListener('click', function () {
      wantsPlay = video.paused;
      if (wantsPlay) play();
      else video.pause();
    });
    soundButton.addEventListener('click', function () {
      if (!video.muted) { setSound(false); return; }
      setSound(true);
      if (video.readyState) video.currentTime = 0;
      wantsPlay = true;
      play();
    });
    expandButton.addEventListener('click', function () {
      allowCasting(true);
      video.controls = true;
      wantsPlay = true;
      play();
      function refused() { if (!isFullscreen()) leaveFullscreen(); }
      try {
        var opened = openFullscreen.call(video);
        if (opened && opened.catch) opened.catch(refused);
      } catch (error) { refused(); }
    });
    function leaveFullscreen() {
      video.controls = false;
      // Turning casting off would end a cast the visitor just started.
      if (!isCasting()) allowCasting(false);
      wantsPlay = !video.paused;
      update();
    }
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (name) {
      document.addEventListener(name, function () { if (video.controls && !isFullscreen()) leaveFullscreen(); });
    });
    video.addEventListener('webkitendfullscreen', leaveFullscreen);
    if (video.remote && video.remote.addEventListener) {
      video.remote.addEventListener('disconnect', function () { if (!isFullscreen()) allowCasting(false); });
    }
    // The full-screen controls can change the sound too: with sound it plays once.
    video.addEventListener('volumechange', function () { video.loop = video.muted; });
    video.addEventListener('ended', function () {
      setSound(false);
      if (motionAllowed() && onScreen) play();
      else wantsPlay = false;
    });
    video.addEventListener('playing', function () {
      frame.classList.add('has-started');
      if (poster) poster.setAttribute('aria-hidden', 'true');
    });
    video.addEventListener('error', function () {
      if (sharp) {
        sharp = false;
        video.src = smallSource;
        if (wantsPlay && onScreen) play();
        return;
      }
      video.remove();
      controls.remove();
      expandButton.remove();
      frame.classList.remove('has-started');
      if (poster) poster.removeAttribute('aria-hidden');
    });
    ['play', 'pause', 'volumechange'].forEach(function (name) { video.addEventListener(name, showState); });

    if (!wantsPlay) showTitleCard();
    showState();
    frame.appendChild(video);
    frame.appendChild(controls);
    if (openFullscreen) frame.appendChild(expandButton);

    function update() {
      if (isFullscreen() || isCasting()) return;
      if (onScreen && !document.hidden) {
        if (wantsPlay && video.paused) play();
      } else if (!video.paused) video.pause();
    }
    if (!('IntersectionObserver' in window)) { onScreen = true; return; }
    new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].intersectionRatio >= 0.35;
      update();
    }, { threshold: [0, 0.35] }).observe(frame);
    document.addEventListener('visibilitychange', update);
  }

  function ready() {
    improveNotFoundPage();
    start();
    refineHomeHero();
    setupPromoVideo();
    setupSkipLink();
    removeEmptySponsorLinks();
    prepareBlogArchive();
    hideRepeatedPostImage();
    announceNewTabs();
    window.setTimeout(normalizeFooterSpacing, 0);
    // The footer tags reveals on DOMContentLoaded, which fires after this
    // deferred script runs, so wait for it (or for load, if it has passed).
    if (document.readyState === 'complete') scheduleMotion();
    else {
      document.addEventListener('DOMContentLoaded', scheduleMotion, { once: true });
      window.addEventListener('load', scheduleMotion, { once: true });
    }
    document.addEventListener('focusin', function (event) {
      var target = event.target;
      while (target && target.closest) {
        var reveal = target.closest('.asme-reveal, .asme-animate');
        if (!reveal) break;
        reveal.classList.add('is-visible');
        reveal.style.setProperty('--asme-delay', '0ms');
        target = reveal.parentElement;
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
  else ready();
})();
