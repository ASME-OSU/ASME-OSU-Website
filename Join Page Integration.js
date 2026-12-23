(function () {
  'use strict';

  // Google Analytics is installed by the CampusPress Beehive plugin, which
  // names its gtag function gaplusu. Skip quietly when it is absent or blocked.
  function trackEvent(name, params) {
    try {
      if (typeof window.gaplusu === 'function') window.gaplusu('event', name, params || {});
    } catch (error) { /* analytics must never break the form */ }
  }

  // Which step is open after something happens; '' means all are closed.
  // Only one step is open at a time and no step is ever locked shut.
  function nextOpenStep(open, event, step) {
    if (event === 'toggle') return open === step ? '' : step;
    if (event === 'link') return step || open;
    if (event === 'signed-up') return 'groupme';
    if (event === 'card-ready') return 'welcome';
    return open;
  }

  // The one line under each step's name.
  function stepSummary(step, state) {
    if (step === 'newsletter') return state.complete ? 'Signed up' : 'Full announcements';
    if (step === 'groupme') return state.complete ? 'Joined' : state.visited ? 'Opened' : 'Fast updates';
    if (state.complete) return 'Your card is ready';
    return state.ready ? 'Ready for you' : 'Unlocks after GroupMe';
  }

  // Steps are written open in the page and closed here. Returns null for the
  // earlier page markup, which has no step rows and keeps every step open.
  function initSteps() {
    var area = document.querySelector('.join-process-area');
    var steps = {};
    if (!area) return null;
    Array.prototype.forEach.call(area.querySelectorAll('[data-join-step]'), function (card) {
      var toggle = card.querySelector('.join-step-toggle');
      if (toggle) steps[card.getAttribute('data-join-step')] = { card: card, toggle: toggle };
    });
    if (!steps.newsletter || !steps.groupme || !steps.welcome) return null;

    var open = 'newsletter';
    var arrivedByLink = false;
    var wasReady = false;
    var heldFocus = null;

    function show(next) {
      open = next;
      Object.keys(steps).forEach(function (name) {
        steps[name].card.setAttribute('data-open', String(name === open));
        steps[name].toggle.setAttribute('aria-expanded', String(name === open));
      });
    }

    function stepFromHash() {
      var id = window.location.hash.slice(1);
      var target = id && document.getElementById(id);
      var card = target && target.closest('[data-join-step]');
      return card && area.contains(card) ? card.getAttribute('data-join-step') : '';
    }

    function openLinkedStep() {
      var step = stepFromHash();
      if (!step) return;
      arrivedByLink = true;
      show(nextOpenStep(open, 'link', step));
      // Closing the steps above moves this one after the browser scrolled to it.
      steps[step].card.scrollIntoView({ block: 'start' });
    }

    // celebration.js marks progress with classes and redraws row 3, so read
    // the state from the page instead of keeping a second copy of it here.
    function readPage() {
      // The celebration loads when the GroupMe link gets focus, then re-inserts
      // that link, which drops the focus. Give it back.
      if (heldFocus && document.activeElement === document.body) heldFocus.focus({ preventScroll: true });
      Object.keys(steps).forEach(function (name) {
        var card = steps[name].card;
        var row = steps[name].toggle.querySelector('.join-flow-progress-step');
        var line = row && row.querySelector('small');
        var text = stepSummary(name, {
          complete: row.classList.contains('is-complete') || card.classList.contains('is-complete'),
          visited: card.classList.contains('is-visited'),
          ready: card.classList.contains('is-ready')
        });
        if (line && line.textContent !== text) line.textContent = text;
      });
      var ready = steps.welcome.card.classList.contains('is-ready');
      var becameReady = ready && !wasReady;
      wasReady = ready;
      if (!becameReady || (arrivedByLink && !steps.groupme.card.classList.contains('is-visited'))) return;
      // Wait for the GroupMe link's own click to finish before hiding it.
      window.setTimeout(function () {
        var hadFocus = steps.groupme.card.contains(document.activeElement);
        var confirm = steps.welcome.card.querySelector('.asme-return-confirm');
        show(nextOpenStep(open, 'card-ready'));
        heldFocus = null;
        if (hadFocus && confirm) confirm.focus({ preventScroll: true });
      }, 0);
    }

    Object.keys(steps).forEach(function (name) {
      var head = steps[name].toggle.parentElement;
      steps[name].toggle.addEventListener('click', function () {
        show(nextOpenStep(open, 'toggle', name));
        // Keep the row in view when a taller step above it closes.
        if (open === name) head.scrollIntoView({ block: 'nearest' });
      });
    });

    ['pointerdown', 'keydown'].forEach(function (type) {
      document.addEventListener(type, function () { heldFocus = null; }, true);
    });

    show(open);
    readPage();
    openLinkedStep();
    window.addEventListener('hashchange', openLinkedStep);
    new MutationObserver(readPage).observe(area, {
      subtree: true, childList: true, attributes: true, attributeFilter: ['class']
    });

    return {
      holdFocus: function (element) { heldFocus = element; },
      signedUp: function () {
        var announcement = document.getElementById('joinStepsStatus');
        show(nextOpenStep(open, 'signed-up'));
        if (announcement) announcement.textContent = 'You are signed up for the newsletter. Step 2, GroupMe, is open.';
      }
    };
  }

  function initNewsletterForm() {
    var form = document.getElementById('asmeNewsletterForm');
    var status = document.getElementById('asmeNewsletterStatus');
    var button = form && form.querySelector('.join-submit-button');
    var buttonLabel = button && button.querySelector('span');
    var formCard = document.getElementById('newsletter-signup');
    var newsletterStep = document.getElementById('joinNewsletterStep');
    var groupMeProgress = document.getElementById('joinGroupMeProgress');
    var groupMeStep = document.getElementById('joinGroupMeStep');
    var groupMeButton = document.getElementById('joinGroupMeButton');
    var submitting = false;
    var complete = false;

    if (!form || !status || !button || !buttonLabel || form.dataset.newsletterReady) return;
    form.dataset.newsletterReady = 'true';
    var steps = initSteps();
    // All submissions stay on this page, including when the provider returns JSON.
    form.removeAttribute('target');

    function showStatus(message, state) {
      status.hidden = false;
      status.className = 'join-form-status join-form-status--' + state;
      status.textContent = message;
    }

    form.addEventListener('input', function (event) {
      if (event.target.setCustomValidity) event.target.setCustomValidity('');
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (submitting || complete || !form.reportValidity()) return;
      submitting = true;
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      buttonLabel.textContent = 'Signing you up…';
      showStatus('Submitting your newsletter signup…', 'pending');

      var controller = new AbortController();
      var timeoutId = window.setTimeout(function () { controller.abort(); }, 15000);
      try {
        // Brevo's own HTML embed uses this endpoint and checks response.success.
        var url = new URL(form.action);
        url.searchParams.set('isAjax', '1');
        var data = new FormData(form);
        data.delete('html_type');
        var response = await fetch(url.href, {
          method: 'POST', body: data, mode: 'cors', credentials: 'omit',
          signal: controller.signal
        });
        var result = await response.json();
        if (response.ok && result && result.success === true) {
          complete = true;
          trackEvent('sign_up', { method: 'newsletter' });
          finishSignup();
        } else if (result && result.success === false) {
          var errors = result.errors && typeof result.errors === 'object' ? result.errors : {};
          var firstInvalid;
          Object.keys(errors).forEach(function (name) {
            var field = form.elements.namedItem(name);
            if (field && field.setCustomValidity && typeof errors[name] === 'string') {
              field.setCustomValidity(errors[name]);
              if (!firstInvalid) firstInvalid = field;
            }
          });
          showStatus(firstInvalid
            ? 'Please correct the highlighted field and try again. Your information has been kept.'
            : 'Your signup could not be confirmed. Please check your details and try again, or email asme@osu.edu.', 'error');
          if (firstInvalid) firstInvalid.reportValidity();
        } else {
          throw new Error('Unrecognized newsletter response');
        }
      } catch (error) {
        // A network error or timeout cannot establish whether Brevo accepted it.
        showStatus('We could not confirm your signup. Your details are still here. Please try again, or email asme@osu.edu.', 'error');
      } finally {
        window.clearTimeout(timeoutId);
        submitting = false;
        button.removeAttribute('aria-busy');
        if (!complete) {
          button.disabled = false;
          buttonLabel.textContent = 'Try newsletter signup again';
        }
      }
    });

    function finishSignup() {
      // Disabling the submit button may leave focus on the document body.
      // Keep the user's place if they moved to another control while waiting.
      var moveFocus = form.contains(document.activeElement) || document.activeElement === document.body;
      button.disabled = true;
      button.removeAttribute('aria-busy');
      buttonLabel.textContent = 'Step 1 complete';
      form.reset();
      showStatus('You have been successfully added to the newsletter list.', 'success');
      if (formCard) formCard.classList.add('is-newsletter-complete');
      if (newsletterStep) {
        newsletterStep.classList.remove('is-current');
        newsletterStep.classList.add('is-complete');
      }
      if (groupMeProgress) groupMeProgress.classList.add('is-current');
      if (groupMeStep) {
        groupMeStep.classList.add('is-ready');
        if (steps) steps.signedUp();
        if (moveFocus) {
          if (groupMeButton) groupMeButton.focus({ preventScroll: true });
          if (steps) steps.holdFocus(groupMeButton);
          groupMeStep.scrollIntoView({
            behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'nearest'
          });
        }
      }
    }

    button.disabled = false;

    if (groupMeButton) {
      groupMeButton.addEventListener('click', function () {
        if (groupMeStep) groupMeStep.classList.add('is-visited');
        if (steps) steps.holdFocus(groupMeButton);
        trackEvent('join_groupme', { after_newsletter: complete });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNewsletterForm, { once: true });
  } else {
    initNewsletterForm();
  }
})();
