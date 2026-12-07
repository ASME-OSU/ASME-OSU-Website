(function () {
  'use strict';

  var IS_LOCAL = window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
  var FEED_URL = IS_LOCAL ? '/data/calendar-events.json' : 'https://asme-osu.github.io/ASME-OSU-Website/data/calendar-events.json';
  var SOCIAL_HUB_URL = 'https://asme-osu.github.io/ASME-Social-Hub';
  var campaigns = [];
  var currentFeed = null;
  var feedNotice = '';
  var feedUnavailable = false;
  var CACHE_MAX_AGE = 24 * 60 * 60 * 1000;
  var cacheSavedAt = 0;
  var CACHE_KEY = 'asmeCalendarEventsV4';
  var TIME_ZONE = 'America/New_York';
  var NON_CHAPTER_EVENT_TITLE_PATTERNS = [
    /\bclasses begin\b/i,
    /\benrollment census date\b/i,
    /\blast day of regularly scheduled\b/i,
    /\bfinal exams?\b/i,
    /^(?:autumn|spring|thanksgiving) break\b/i,
    /\bacademic winter recess\b/i,
    /\bcommencement\b/i,
    /\binitial fee due date\b/i,
    /\bnew year'?s day\b/i,
    /\bno classes\b/i,
    /\boffices (?:closed|open)\b/i
  ];

  function cleanText(value) {
    if (typeof value !== 'string') return '';
    return value
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function safeDate(value) {
    var date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function upcomingEvents(feed) {
    var now = new Date();
    if (!feed || !Array.isArray(feed.events)) return [];
    return feed.events.filter(function (event) {
      var start = safeDate(event.start);
      var end = safeDate(event.end);
      return start && ((end && end > now) || start >= now);
    }).sort(function (a, b) {
      return safeDate(a.start) - safeDate(b.start);
    });
  }

  function isChapterEvent(event) {
    var title = cleanText(event && event.title);
    if (!title) return false;
    return !NON_CHAPTER_EVENT_TITLE_PATTERNS.some(function (pattern) {
      return pattern.test(title);
    });
  }

  function monthLabel(date, allDay) {
    return date.toLocaleDateString('en-US', { month: 'short', timeZone: allDay ? 'UTC' : TIME_ZONE });
  }

  function dayLabel(date, allDay) {
    return date.toLocaleDateString('en-US', { day: 'numeric', timeZone: allDay ? 'UTC' : TIME_ZONE });
  }

  function formatEventDate(event) {
    var start = safeDate(event.start);
    var end = safeDate(event.end);
    if (!start) return 'Date to be announced';

    var dateText = start.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: event.allDay ? 'UTC' : TIME_ZONE
    });
    if (event.allDay) return dateText + ' · All day';

    var startTime = start.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: TIME_ZONE
    });
    var endTime = end ? end.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: TIME_ZONE
    }) : '';
    return dateText + ' · ' + startTime + (endTime ? '–' + endTime : '');
  }

  function renderHome(events) {
    var title = document.getElementById('asmeFeaturedTitle');
    var description = document.getElementById('asmeFeaturedDescription');
    var date = document.getElementById('asmeFeaturedDate');
    var location = document.getElementById('asmeFeaturedLocation');
    if (!title || !description || !date || !location) return;

    var action = document.getElementById('asmeFeaturedAction');
    if (action) {
      var details = events.length ? campaignPageFor(events[0]) : '';
      action.href = details || 'https://org.osu.edu/asme/calendar/';
      action.textContent = details ? 'View Event Details ↗' : 'View Calendar →';
      if (details) {
        action.target = '_blank';
        action.rel = 'noopener noreferrer';
        action.setAttribute('aria-label', 'View event details for ' + cleanText(events[0].title) + ' (opens in a new tab)');
      } else {
        action.removeAttribute('target');
        action.removeAttribute('rel');
        action.removeAttribute('aria-label');
      }
    }

    if (!events.length) {
      description.hidden = false;
      location.hidden = false;
      title.textContent = 'Explore the ASME calendar';
      description.textContent = 'New meetings, company sessions, socials, and competitions are added throughout the semester.';
      date.textContent = 'Calendar available';
      location.textContent = 'ASME OSU';
      return;
    }

    var event = events[0];
    title.textContent = cleanText(event.title) || 'Upcoming ASME Event';
    description.textContent = cleanText(event.description);
    description.hidden = !description.textContent;
    date.textContent = formatEventDate(event);
    location.textContent = cleanText(event.location);
    location.hidden = !location.textContent;
  }

  function campaignPageFor(event) {
    var start = safeDate(event.start);
    if (!start) return '';
    var matches = campaigns.filter(function (campaign) {
      if (!campaign || campaign.demo || campaign.deletedAt || campaign.cancelled) return false;
      if (!/^\d{4}-\d{2}$/.test(campaign.year || '') || !/^[a-z0-9][a-z0-9_-]{0,179}$/i.test(campaign.id || '')) return false;
      var campaignStart = safeDate(campaign.start);
      if (!campaignStart || campaignStart.getTime() !== start.getTime() || Boolean(campaign.allDay) !== Boolean(event.allDay)) return false;
      var source = campaign.source || {};
      if (source.uid) return source.uid === event.id;
      if (source.calendarUid) return event.id === source.calendarUid + '::' + start.toISOString();
      // Manually created campaigns have no calendar identity. Require both the
      // exact start time and title; never guess from a recurring title alone.
      return cleanText(campaign.title).toLowerCase() === cleanText(event.title).toLowerCase();
    });
    if (matches.length !== 1) return '';
    var page = new URL(SOCIAL_HUB_URL + '/event.html');
    page.searchParams.set('year', matches[0].year);
    page.searchParams.set('id', matches[0].id);
    return page.href;
  }

  function loadCampaigns() {
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = window.setTimeout(function () { if (controller) controller.abort(); }, 4500);
    fetch(SOCIAL_HUB_URL + '/data/archive-index.json', {
      cache: 'no-store', credentials: 'omit', signal: controller ? controller.signal : undefined
    }).then(function (response) {
      if (!response.ok) throw new Error('Campaign archive request failed');
      return response.json();
    }).then(function (archive) {
      if (!archive || !Array.isArray(archive.campaigns)) throw new Error('Malformed campaign archive');
      campaigns = archive.campaigns;
      if (currentFeed) render(currentFeed);
    }).catch(function () {
      // Missing/unavailable campaign data leaves calendar cards informational.
    }).finally(function () { window.clearTimeout(timer); });
  }

  // ---- Add to calendar -------------------------------------------------
  // Unlinked event cards offer a Google Calendar template link and an .ics
  // file (Apple Calendar, Outlook). Linked cards open the Social Hub event
  // page, which already has its own calendar buttons.
  function compactUtc(date) {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  function compactDay(date) {
    return date.toISOString().slice(0, 10).replace(/-/g, '');
  }

  function eventRange(event) {
    var start = safeDate(event.start);
    if (!start) return null;
    var end = safeDate(event.end);
    if (event.allDay) {
      // All-day feed dates are stored at noon UTC; ends are already exclusive.
      if (!end || end <= start) end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
      return { start: compactDay(start), end: compactDay(end), allDay: true };
    }
    if (!end || end <= start) end = new Date(start.getTime() + 60 * 60 * 1000);
    return { start: compactUtc(start), end: compactUtc(end), allDay: false };
  }

  function googleCalendarUrl(event) {
    var range = eventRange(event);
    if (!range) return '';
    var url = new URL('https://calendar.google.com/calendar/render');
    url.searchParams.set('action', 'TEMPLATE');
    url.searchParams.set('text', cleanText(event.title) || 'ASME OSU event');
    url.searchParams.set('dates', range.start + '/' + range.end);
    if (!range.allDay) url.searchParams.set('ctz', TIME_ZONE);
    var location = cleanText(event.location);
    if (location) url.searchParams.set('location', location);
    var details = cleanText(event.description);
    url.searchParams.set('details', (details ? details + '\n\n' : '') + 'ASME at Ohio State · https://org.osu.edu/asme/calendar/');
    return url.href;
  }

  function icsEscape(value) {
    return String(value || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }

  // RFC 5545 lines are folded at 75 characters (continuations start with a space).
  function foldIcsLine(line) {
    var out = [];
    while (line.length > 74) {
      out.push(line.slice(0, 74));
      line = ' ' + line.slice(74);
    }
    out.push(line);
    return out.join('\r\n');
  }

  function icsFor(event) {
    var range = eventRange(event);
    if (!range) return '';
    var uid = String(event.id || event.start).replace(/[^A-Za-z0-9@._-]/g, '-') + '@org.osu.edu-asme';
    var dateProp = range.allDay ? ';VALUE=DATE:' : ':';
    var details = cleanText(event.description);
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ASME at Ohio State//Website//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + uid,
      'DTSTAMP:' + compactUtc(new Date()),
      'DTSTART' + dateProp + range.start,
      'DTEND' + dateProp + range.end,
      'SUMMARY:' + icsEscape(cleanText(event.title) || 'ASME OSU event'),
      'DESCRIPTION:' + icsEscape((details ? details + '\n\n' : '') + 'ASME at Ohio State · https://org.osu.edu/asme/calendar/'),
      'URL:https://org.osu.edu/asme/calendar/'
    ];
    var location = cleanText(event.location);
    if (location) lines.push('LOCATION:' + icsEscape(location));
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.map(foldIcsLine).join('\r\n') + '\r\n';
  }

  function icsFileName(event) {
    var slug = (cleanText(event.title) || 'asme-event').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    return (slug || 'asme-event') + '.ics';
  }

  function downloadIcs(event) {
    var body = icsFor(event);
    if (!body || typeof Blob !== 'function' || !window.URL || typeof window.URL.createObjectURL !== 'function') return false;
    var blobUrl = window.URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
    var link = document.createElement('a');
    link.href = blobUrl;
    link.download = icsFileName(event);
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { window.URL.revokeObjectURL(blobUrl); }, 1000);
    return true;
  }

  // Outlook on the web (OSU email runs on Microsoft 365).
  function outlookCalendarUrl(event) {
    var start = safeDate(event.start);
    if (!start) return '';
    var end = safeDate(event.end);
    var url = new URL('https://outlook.office.com/calendar/0/deeplink/compose');
    url.searchParams.set('path', '/calendar/action/compose');
    url.searchParams.set('rru', 'addevent');
    url.searchParams.set('subject', cleanText(event.title) || 'ASME OSU event');
    if (event.allDay) {
      if (!end || end <= start) end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
      url.searchParams.set('startdt', start.toISOString().slice(0, 10));
      url.searchParams.set('enddt', end.toISOString().slice(0, 10));
      url.searchParams.set('allday', 'true');
    } else {
      if (!end || end <= start) end = new Date(start.getTime() + 60 * 60 * 1000);
      url.searchParams.set('startdt', start.toISOString().replace(/\.\d{3}Z$/, 'Z'));
      url.searchParams.set('enddt', end.toISOString().replace(/\.\d{3}Z$/, 'Z'));
    }
    var location = cleanText(event.location);
    if (location) url.searchParams.set('location', location);
    var details = cleanText(event.description);
    url.searchParams.set('body', (details ? details + '\n\n' : '') + 'ASME at Ohio State · https://org.osu.edu/asme/calendar/');
    return url.href;
  }

  // The one calendar each device most likely uses: Apple Calendar on iPhone,
  // iPad and Mac; Google Calendar on Android, Windows and everything else.
  // iPadOS reports itself as a Mac, so a touch-capable "Mac" is an iPad.
  // A calendar the visitor picked before wins over the device guess. Stored
  // only in their own browser (one word: apple, google or outlook).
  var CALENDAR_CHOICE_KEY = 'asmeCalendarChoice';

  function savedCalendar() {
    try {
      var saved = window.localStorage.getItem(CALENDAR_CHOICE_KEY);
      return Object.prototype.hasOwnProperty.call(CALENDAR_OPTIONS, saved) ? saved : '';
    } catch (error) {
      return '';
    }
  }

  function rememberCalendar(kind) {
    try { window.localStorage.setItem(CALENDAR_CHOICE_KEY, kind); } catch (error) {}
    // Re-order every card's menu now, so the next card already matches.
    Array.prototype.forEach.call(document.querySelectorAll('.acp-add-cal'), function (wrap) {
      wrap.setAttribute('data-preferred', kind);
      var menu = wrap.querySelector('.acp-add-cal-menu');
      var option = menu && menu.querySelector('[data-calendar="' + kind + '"]');
      var label = menu && menu.querySelector('.acp-add-cal-menu-label');
      if (!option || !label) return;
      label.insertAdjacentElement('afterend', option);
      Array.prototype.forEach.call(menu.querySelectorAll('.acp-add-cal-option'), function (candidate) {
        candidate.classList.toggle('is-preferred', candidate === option);
      });
    });
  }

  function preferredCalendar() {
    var saved = savedCalendar();
    if (saved) return saved;
    var nav = window.navigator || {};
    var ua = nav.userAgent || '';
    var platform = (nav.userAgentData && nav.userAgentData.platform) || nav.platform || '';
    if (/iPhone|iPad|iPod/i.test(ua) || /iPhone|iPad|iPod/i.test(platform)) return 'apple';
    if (/Android/i.test(ua) || /Android/i.test(platform)) return 'google';
    if (/Mac/i.test(platform) || /Macintosh/i.test(ua)) return 'apple';
    return 'google';
  }

  var CALENDAR_OPTIONS = {
    apple: { label: 'Apple Calendar', note: 'or your device’s calendar app' },
    google: { label: 'Google Calendar', note: '' },
    outlook: { label: 'Outlook (OSU email)', note: '' }
  };
  var CALENDAR_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M12 13v5M9.5 15.5h5"/></svg>';
  var calendarMenuCount = 0;
  var calendarMenusReady = false;

  function calendarChoice(kind, event, className, text, title) {
    var element;
    if (kind === 'apple') {
      element = document.createElement('button');
      element.type = 'button';
      element.addEventListener('click', function () { downloadIcs(event); });
      element.setAttribute('aria-label', text + ' or your device’s calendar app — download ' + title + ' as a calendar file');
    } else {
      element = document.createElement('a');
      element.href = kind === 'google' ? googleCalendarUrl(event) : outlookCalendarUrl(event);
      element.target = '_blank';
      element.rel = 'noopener noreferrer';
      element.setAttribute('aria-label', text + ' — add ' + title + ' (opens in a new tab)');
    }
    element.className = className;
    element.setAttribute('data-calendar', kind);
    return element;
  }

  function closeCalendarMenus(except) {
    Array.prototype.forEach.call(document.querySelectorAll('.acp-add-cal.is-open'), function (wrap) {
      if (wrap === except) return;
      wrap.classList.remove('is-open');
      var toggle = wrap.querySelector('.acp-add-cal-more');
      var menu = wrap.querySelector('.acp-add-cal-menu');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      if (menu) menu.hidden = true;
    });
  }

  function initCalendarMenus() {
    if (calendarMenusReady) return;
    calendarMenusReady = true;
    document.addEventListener('click', function (clickEvent) {
      var target = clickEvent.target;
      closeCalendarMenus(target && target.closest ? target.closest('.acp-add-cal') : null);
    });
    document.addEventListener('keydown', function (keyEvent) {
      if (keyEvent.key !== 'Escape') return;
      var open = document.querySelector('.acp-add-cal.is-open');
      if (!open) return;
      closeCalendarMenus();
      var toggle = open.querySelector('.acp-add-cal-more');
      if (toggle) toggle.focus();
    });
  }

  // A small calendar-plus button in the card's corner (no extra row). It
  // opens a short menu that lists the visitor's likely calendar first: Apple
  // on iPhone, iPad and Mac; Google on Android and Windows; Outlook (OSU
  // email) is always offered.
  function buildCalendarActions(event) {
    if (!googleCalendarUrl(event)) return null;
    initCalendarMenus();
    var title = cleanText(event.title) || 'this event';
    var preferred = preferredCalendar();
    var order = [preferred].concat(['apple', 'google', 'outlook'].filter(function (kind) { return kind !== preferred; }));
    var wrap = document.createElement('div');
    wrap.className = 'acp-add-cal';
    wrap.setAttribute('data-preferred', preferred);

    var menuId = 'asmeCalendarMenu' + (++calendarMenuCount);
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'acp-add-cal-more';
    toggle.innerHTML = CALENDAR_ICON;
    toggle.title = 'Add to calendar';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', menuId);
    toggle.setAttribute('aria-label', 'Add ' + title + ' to your calendar');

    var menu = document.createElement('div');
    menu.className = 'acp-add-cal-menu';
    menu.id = menuId;
    menu.hidden = true;
    var heading = document.createElement('span');
    heading.className = 'acp-add-cal-menu-label';
    heading.textContent = 'Add to calendar';
    menu.appendChild(heading);
    order.forEach(function (kind, index) {
      var option = calendarChoice(kind, event, 'acp-add-cal-option' + (index === 0 ? ' is-preferred' : ''), CALENDAR_OPTIONS[kind].label, title);
      var name = document.createElement('span');
      name.className = 'acp-add-cal-option-name';
      name.textContent = CALENDAR_OPTIONS[kind].label;
      option.appendChild(name);
      if (CALENDAR_OPTIONS[kind].note) {
        var note = document.createElement('span');
        note.className = 'acp-add-cal-option-note';
        note.textContent = CALENDAR_OPTIONS[kind].note;
        option.appendChild(note);
      }
      option.addEventListener('click', function () {
        rememberCalendar(kind);
        closeCalendarMenus();
      });
      menu.appendChild(option);
    });

    toggle.addEventListener('click', function () {
      var open = !wrap.classList.contains('is-open');
      closeCalendarMenus(wrap);
      wrap.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.hidden = !open;
      if (open) {
        var first = menu.querySelector('.acp-add-cal-option');
        if (first) first.focus();
      }
    });

    wrap.appendChild(toggle);
    wrap.appendChild(menu);
    return wrap;
  }

  function buildEventCard(event, index) {
    var start = safeDate(event.start);
    var campaignPage = campaignPageFor(event);
    var card = document.createElement(campaignPage ? 'a' : 'article');
    var dateBlock = document.createElement('div');
    var month = document.createElement('span');
    var day = document.createElement('strong');
    var copy = document.createElement('div');
    var title = document.createElement('h3');
    var meta = document.createElement('p');
    var location = document.createElement('p');

    card.className = 'acp-event-card' + (index === 0 ? ' acp-event-card--next' : '');
    if (campaignPage) {
      card.href = campaignPage;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.style.color = 'inherit';
      card.style.textDecoration = 'none';
      card.setAttribute('aria-label', cleanText(event.title) + ' — view event details (opens in a new tab)');
    }
    dateBlock.className = 'acp-event-date';
    month.textContent = start ? monthLabel(start, event.allDay) : 'TBA';
    day.textContent = start ? dayLabel(start, event.allDay) : '—';
    dateBlock.appendChild(month);
    dateBlock.appendChild(day);

    copy.className = 'acp-event-copy';
    title.textContent = cleanText(event.title) || 'Upcoming ASME event';
    meta.className = 'acp-event-meta';
    meta.textContent = formatEventDate(event);
    location.className = 'acp-event-location';
    location.textContent = cleanText(event.location) || 'Location TBA';
    copy.appendChild(title);
    copy.appendChild(meta);
    copy.appendChild(location);
    if (campaignPage) {
      var hint = document.createElement('p');
      hint.className = 'acp-event-more';
      hint.textContent = 'View event details ↗';
      copy.appendChild(hint);
    }

    card.appendChild(dateBlock);
    card.appendChild(copy);
    if (!campaignPage) {
      var actions = buildCalendarActions(event);
      if (actions) {
        card.classList.add('acp-event-card--addable');
        card.appendChild(actions);
      }
    }
    return card;
  }

  function renderCalendarPage(events) {
    var grid = document.getElementById('asmeCalendarUpcoming');
    if (!grid) return;
    grid.replaceChildren();
    grid.setAttribute('aria-busy', 'false');

    if (feedUnavailable) {
      var unavailable = document.createElement('p');
      unavailable.className = 'acp-event-empty';
      unavailable.textContent = 'Upcoming event previews are temporarily unavailable. Please check the full calendar below for the latest schedule.';
      grid.appendChild(unavailable);
      var retry = document.createElement('button');
      retry.type = 'button'; retry.textContent = 'Retry event previews';
      retry.addEventListener('click', function () { retry.disabled = true; retry.textContent = 'Refreshing…'; loadFeed(); });
      grid.appendChild(retry);
      var full = document.querySelector('.acp-subscribe-btn');
      if (full) { var fallback = document.createElement('a'); fallback.href = full.href; fallback.target = '_blank'; fallback.rel = 'noopener noreferrer'; fallback.textContent = 'Open Google Calendar'; grid.appendChild(fallback); }
      return;
    }
    if (!events.length) {
      var empty = document.createElement('div');
      empty.className = 'acp-event-empty';
      empty.innerHTML = '<strong>No upcoming events are published yet.</strong><span>Subscribe or check the full calendar below for the latest schedule.</span>';
      grid.appendChild(empty);
      return;
    }

    events.slice(0, 3).forEach(function (event, index) {
      grid.appendChild(buildEventCard(event, index));
    });
  }

  // ---- Home "What's Next" -------------------------------------------------
  // Replaces the Google agenda iframe with the same event cards the Calendar
  // page uses. The featured event already shows events[0], so this lists the
  // next three after it. Older Home copies that still hold the iframe are
  // upgraded only after a successful feed, so the iframe stays as a fallback.
  function homeUpcomingGrid() {
    var grid = document.getElementById('asmeHomeUpcoming');
    if (grid) return grid;
    var mini = document.querySelector('.asme-home .ah-calendar-mini');
    if (!mini || feedUnavailable || !currentFeed) return null;
    grid = document.createElement('div');
    grid.id = 'asmeHomeUpcoming';
    grid.className = 'ah-upcoming-grid';
    grid.setAttribute('aria-live', 'polite');
    var more = document.createElement('a');
    more.className = 'ah-upcoming-more';
    more.href = 'https://org.osu.edu/asme/calendar/';
    more.textContent = 'See the full calendar →';
    mini.replaceWith(grid);
    grid.insertAdjacentElement('afterend', more);
    return grid;
  }

  function renderHomeUpcoming(events) {
    var grid = homeUpcomingGrid();
    if (!grid) return;
    grid.replaceChildren();
    grid.setAttribute('aria-busy', 'false');
    var later = events.slice(1, 4);
    if (feedUnavailable || !later.length) {
      var empty = document.createElement('div');
      empty.className = 'acp-event-empty';
      var strong = document.createElement('strong');
      strong.textContent = feedUnavailable ? 'Event previews are temporarily unavailable.' : 'More events are on the way.';
      var span = document.createElement('span');
      span.textContent = feedUnavailable ? 'Open the calendar for the latest schedule.' : 'New meetings, company sessions, and socials are added throughout the semester.';
      empty.appendChild(strong);
      empty.appendChild(span);
      grid.appendChild(empty);
      return;
    }
    later.forEach(function (event) {
      grid.appendChild(buildEventCard(event, -1));
    });
  }

  // ---- Apple / Outlook subscription --------------------------------------
  // Google's subscribe link only helps Google Calendar users. Add a webcal
  // link next to it (also patches older Calendar page copies in WordPress).
  var WEBCAL_URL = 'webcal://calendar.google.com/calendar/ical/c93730cdacb567b0f010d1367080e3028ec5c7657d9713b675ac9e5c437b9fba%40group.calendar.google.com/public/basic.ics';

  function addAppleSubscribe() {
    var google = document.querySelector('.asme-cal-page .acp-subscribe-btn');
    if (!google || document.querySelector('.asme-cal-page .acp-subscribe-alt')) return;
    var alt = document.createElement('a');
    alt.className = 'acp-subscribe-alt';
    alt.href = WEBCAL_URL;
    alt.textContent = 'Apple Calendar / Outlook';
    alt.setAttribute('aria-label', 'Subscribe in Apple Calendar or Outlook');
    google.insertAdjacentElement('afterend', alt);
    var note = document.querySelector('.asme-cal-page .acp-subscribe-note');
    if (note) note.textContent = 'Google opens in your browser. Apple and Outlook open your calendar app.';
  }

  // ---- Structured data -----------------------------------------------------
  // schema.org Event data lets search engines list chapter events.
  // Most chapter events are in Scott Laboratory; other rooms get the city only.
  function placeAddress(location) {
    var address = { '@type': 'PostalAddress', addressLocality: 'Columbus', addressRegion: 'OH', postalCode: '43210', addressCountry: 'US' };
    if (/\bscott (?:lab|laboratory)\b/i.test(location || '')) address.streetAddress = '201 W 19th Ave';
    return address;
  }

  function renderStructuredData(events) {
    var existing = document.getElementById('asmeEventsStructuredData');
    if (!events.length || feedUnavailable) {
      if (existing) existing.remove();
      return;
    }
    var data = events.slice(0, 12).map(function (event) {
      var start = safeDate(event.start);
      var end = safeDate(event.end);
      var location = cleanText(event.location);
      var item = {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: cleanText(event.title) || 'ASME OSU event',
        startDate: event.allDay ? start.toISOString().slice(0, 10) : start.toISOString(),
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        isAccessibleForFree: true,
        description: cleanText(event.description) || 'An ASME at Ohio State student chapter event.',
        url: campaignPageFor(event) || 'https://org.osu.edu/asme/calendar/',
        image: 'https://asme-osu.github.io/ASME-OSU-Website/assets/social/asme-osu-share.jpg',
        location: {
          '@type': 'Place',
          name: location || 'The Ohio State University',
          address: placeAddress(location)
        },
        organizer: { '@type': 'Organization', '@id': 'https://org.osu.edu/asme/#organization', name: 'ASME at Ohio State', url: 'https://org.osu.edu/asme/' }
      };
      if (end && end > start) item.endDate = event.allDay ? end.toISOString().slice(0, 10) : end.toISOString();
      return item;
    });
    var script = existing || document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'asmeEventsStructuredData';
    script.textContent = JSON.stringify(data);
    if (!existing) document.head.appendChild(script);
  }

  function render(feed) {
    currentFeed = feed;
    var events = upcomingEvents(feed).filter(isChapterEvent);
    renderHome(events);
    renderHomeUpcoming(events);
    renderCalendarPage(events);
    renderStructuredData(events);
    if (feedUnavailable) {
      var description = document.getElementById('asmeFeaturedDescription');
      if (description) description.textContent = 'Event previews are temporarily unavailable. Open the calendar for the latest schedule.';
    }
    var grid = document.getElementById('asmeCalendarUpcoming');
    if (grid && feedNotice) {
      var notice = document.createElement('p');
      notice.className = 'acp-feed-notice';
      notice.setAttribute('role', 'status');
      notice.textContent = feedNotice;
      grid.appendChild(notice);
    }
  }

  // Older WordPress page copies still contain the rehearsal panel. Remove it
  // when loading the shared script so production stays clean before a CMS edit.
  function removePreviewInterface() {
    var page = document.querySelector('.asme-cal-page');
    if (!page) return;
    page.querySelectorAll('.acp-preview-controls, #asmeCalendarPreviewHelp, #asmeCalendarStatus').forEach(function (element) { element.remove(); });
    var badge = page.querySelector('.acp-live-badge');
    if (badge) badge.replaceChildren('Chapter events');
  }

  function readCache() {
    try {
      var cached = JSON.parse(window.localStorage.getItem(CACHE_KEY));
      cacheSavedAt = Number(cached && cached.savedAt) || 0;
      var age = cached && Date.now() - cacheSavedAt;
      return cached && cached.feed && Array.isArray(cached.feed.events) && Number.isFinite(age) && age >= 0 && age <= CACHE_MAX_AGE ? cached.feed : null;
    } catch (error) {
      return null;
    }
  }

  function writeCache(feed) {
    try {
      window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), feed: feed }));
    } catch (error) {}
  }

  function loadFeed() {
    var cached = readCache();
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = window.setTimeout(function () {
      if (controller) controller.abort();
    }, 4500);

    if (cached) {
      feedNotice = 'Showing saved events while checking for schedule updates.';
      render(cached);
    }

    fetch(FEED_URL + '?hour=' + Math.floor(Date.now() / 3600000), {
      cache: 'no-store',
      credentials: 'omit',
      signal: controller ? controller.signal : undefined
    }).then(function (response) {
      if (!response.ok) throw new Error('Calendar feed request failed');
      return response.json();
    }).then(function (feed) {
      window.clearTimeout(timer);
      if (!feed || !Array.isArray(feed.events)) throw new Error('Malformed calendar feed');
      writeCache(feed);
      feedNotice = '';
      feedUnavailable = false;
      render(feed);
    }).catch(function () {
      window.clearTimeout(timer);
      feedUnavailable = !cached;
      feedNotice = cached ? 'Showing events saved ' + new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(cacheSavedAt)) + ' ET. Check the full calendar for schedule changes.' : '';
      render(cached || { events: [] });
    });
  }

  function initViewSwitch() {
    var frame = document.getElementById('asmeCalendarFrame');
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-calendar-mode]'));
    if (!frame || !buttons.length) return;

    function setView(mode) {
      var url = new URL(frame.src);
      if (url.searchParams.get('mode') !== mode) {
        url.searchParams.set('mode', mode);
        frame.src = url.toString();
      }
      frame.title = mode === 'MONTH' ? 'ASME OSU monthly events calendar' : 'ASME OSU upcoming events calendar';
      buttons.forEach(function (candidate) {
        var active = candidate.getAttribute('data-calendar-mode') === mode;
        candidate.classList.toggle('is-active', active);
        candidate.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    setView(window.matchMedia('(max-width: 700px)').matches ? 'AGENDA' : 'MONTH');

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var mode = button.getAttribute('data-calendar-mode') || 'AGENDA';
        setView(mode);
      });
    });
  }

  function removeBlogFromNavigation() {
    Array.prototype.slice.call(document.querySelectorAll('.main-navigation a[href]')).forEach(function (link) {
      try {
        var url = new URL(link.href, window.location.href);
        if (url.pathname.replace(/\/+$/, '') === '/asme/blog') {
          var item = link.closest('li');
          if (item) item.remove();
        }
      } catch (error) {}
    });
  }

  function removeWordPressInfoArtifacts() {
    /* wpautop can place blank paragraphs beside or inside the copy wrapper.
       Do not touch paragraphs with text or meaningful descendants such as the
       email/link. A whitespace-only or br-only paragraph is formatting only. */
    Array.prototype.slice.call(document.querySelectorAll('.asme-cal-page .acp-info-item p')).forEach(function (paragraph) {
      if (!paragraph.textContent.trim() && !paragraph.querySelector('a, button, input, select, textarea, img, svg, iframe')) {
        paragraph.hidden = true;
        // The live WordPress markup wraps copy in an extra div; its empty p
        // retains a theme margin unless display is explicitly reset.
        paragraph.style.setProperty('display', 'none', 'important');
      }
    });
  }

  function init() {
    if (document.documentElement.getAttribute('data-asme-calendar-ready') === 'true') return;
    document.documentElement.setAttribute('data-asme-calendar-ready', 'true');
    removeBlogFromNavigation();
    removeWordPressInfoArtifacts();
    initViewSwitch();
    removePreviewInterface();
    addAppleSubscribe();
    if (document.getElementById('asmeCalendarUpcoming') || document.getElementById('asmeFeaturedAction') || document.getElementById('asmeHomeUpcoming')) loadCampaigns();
    if (document.getElementById('asmeFeaturedTitle') || document.getElementById('asmeCalendarUpcoming') || document.getElementById('asmeHomeUpcoming')) loadFeed();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
