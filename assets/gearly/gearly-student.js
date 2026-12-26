/* Grounded student answers: explicit actions first, with copy from approved site sources. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.GearlyStudent = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function normalize(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\bgroup me\b/g, 'groupme')
      .replace(/\bjon\b/g, 'join').replace(/\s+/g, ' ').trim();
  }
  function resolve(question, options) {
    options = options || {};
    var snapshot = options.snapshot || {}, source = snapshot.student;
    var q = normalize(question).replace(/^(?:(?:and|but|so|ok|okay|also|then|well|um|uh|oh) )+(?=.)/, '');
    if (!q || !source || !Array.isArray(source.resources) || !Array.isArray(snapshot.faqs)) return null;
    var base = options.siteBase || 'https://org.osu.edu/asme/';
    var email = options.contactEmail || 'asme@osu.edu';
    var contact = { title: 'Email ASME OSU', url: 'mailto:' + email };
    function page(path, title) { return { title: title, url: new URL(path, base).href }; }
    function faq(pattern) { return snapshot.faqs.find(function (entry) { return pattern.test(normalize(entry.question)); })?.answer || ''; }
    function resource(pattern) { return source.resources.find(function (entry) { return pattern.test(normalize(entry.title)); }); }
    function card(entry, text) { return entry && entry.url ? { title: entry.title, url: entry.url, text: text === undefined ? entry.text || '' : text } : null; }
    function result(id, text, cards, extra) {
      if (!text) return null;
      return Object.assign({ id: 'student-' + id, text: text, cards: (cards || []).filter(Boolean) }, extra || {});
    }
    var join = page('join/', 'Join ASME OSU');
    var packet = resource(/^career packet$/), ecs = resource(/^ecs career advising$/), national = resource(/^asme student resources$/);
    var eligibility = faq(/mechanical engineering major/), firstYear = faq(/first year students/), updates = faq(/hear about upcoming events/);
    var fee = faq(/membership fee/), involved = faq(/more involved/), events = faq(/kinds of events/);
    var signupCards = [card(source.signup), card(source.groupme)];
    var facts = source.chapter || {}, tiers = snapshot.sponsorship && Array.isArray(snapshot.sponsorship.tiers) ? snapshot.sponsorship.tiers : [];
    var calendarPage = page('calendar/', 'Events Calendar'), about = page('aboutus/', 'About ASME OSU'), sponsorPage = page('sponsor-asme/', 'Sponsor ASME'), pointsPage = page('member-points-page/', 'Member Points'), leadershipPage = page('leadership/', 'Leadership');
    // "it" can mean the event being discussed, so leave those to the calendar answer.
    var aboutEvent = options.context === 'events' && /\b(?:it|that|this|there|they)\b/.test(q);
    // These are answer records, not a replacement for privacy, leadership, or sponsor routing.
    if (/\b(?:passwords?|secret|api key|access token|admin|private data|reactor meltdown|chemistry exam|another planet)\b/.test(q)) return null;
    var common = commonAnswer();
    if (common) return common;
    if (/\b(?:dont|do not|never|stop|quit|leave|cancel|unsubscribe|not interested)\b.{0,30}\b(?:join|groupme|newsletter|photos?|calendar|contact|show|subscribe)\b/.test(q)) return null;
    if (/\b(?:sponsorship|sponsor asme|become a sponsor|donate|donation|president|treasurer|leaderboard|member points|my points)\b/.test(q)) return null;
    if (/\b(?:gallery|photos?|groupme)\b/.test(q) && /\band\b/.test(q) && /\b(?:officers|newsletter|calendar)\b/.test(q)) return null;
    if (/\bguarantee(?:d)?\b/.test(q) && /\b(?:internship|job|employment)\b/.test(q)) {
      return result('guarantee', 'ASME membership does not guarantee an internship or job. The published career resources offer preparation and recruiting help; hiring decisions are made by employers.', [card(packet), card(ecs)]);
    }
    if (/\bresume book\b/.test(q) || (/\b(?:submit|upload|share|send)\b/.test(q) && /\bresume\b/.test(q))) {
      var book = resource(/resume book/);
      return book ? result('resume-book', 'Use the résumé submission form. ' + book.text, [card(book)]) : null;
    }
    if (/\b(?:what should i wear|what do i wear|what to wear|dress code|attire|dress for)\b/.test(q)) {
      return packet ? result('attire', 'Start with the Career Packet for career preparation. I do not see event-specific attire instructions in these chapter sources; check the event announcement or contact ' + email + ' for the expected dress code.', [card(packet), contact]) : null;
    }
    if (/\boffice\b/.test(q) && !/\b(?:microsoft|word|excel|office 365)\b/.test(q)) {
      return result('office', (source.officeLocation ? 'The chapter office is listed as ' + source.officeLocation + '. ' : 'I do not see a chapter office location published. ') + 'I do not see office hours published; contact ' + email + ' to confirm availability.', [contact, page('', 'ASME OSU contact information')]);
    }
    if (/\bnewsletter\b/.test(q) && /\b(?:not getting|not receiving|didnt (?:get|receive)|did not (?:get|receive)|stopped (?:getting|receiving)|havent received|missing|signed up but|problem|contact|never received|isnt arriving|isnt coming|dont get)\b/.test(q)) {
      return result('newsletter-help', 'For a newsletter signup or delivery problem, contact ' + email + '. The chapter lists the board as the contact for membership questions.', [contact, card(source.signup)]);
    }
    if (!/\b(?:scholarships?|internships?)\b/.test(q) && /\b(?:member|membership|join|asme)\b/.test(q) && /\b(?:gpa|grade point|application)\b/.test(q)) {
      return result('membership-requirements', (firstYear ? firstYear + ' ' : '') + 'I do not see a published minimum GPA or membership application requirement. The Join page provides newsletter signup and GroupMe access; contact ' + email + ' to confirm any other requirements.', signupCards.concat([contact]));
    }
    if (/\b(?:attend every|attendance requirement|minimum attendance|stay a member|class conflict|miss meetings|miss a meeting|mandatory attendance)\b|\b(?:attendance|meetings?|events?) (?:is |are )?(?:mandatory|required|optional)\b|\b(?:have|need) to (?:go|come|attend)\b.*\b(?:every|all|each)\b/.test(q)) {
      return result('attendance', 'I do not see a published requirement to attend every meeting or a minimum attendance policy. If your schedule is tight, email ' + email + '.', [join, contact]);
    }
    if (/\bcalendar\b/.test(q) && /\b(?:add|subscribe|subscription|sync|google calendar|import)\b/.test(q)) {
      var calendar = resource(/^event calendar$/);
      var subscribe = calendar?.links?.find(function (link) { return /subscribe/i.test(link.title); });
      return subscribe ? result('calendar-subscribe', 'Open “Subscribe in Google Calendar,” sign in to Google if prompted, and confirm adding the ASME calendar. This opens the subscription link so you can add it yourself.', [{ title: 'Subscribe in Google Calendar', url: subscribe.url }, card(calendar)]) : null;
    }
    if (/\b(?:volunteer|help plan|help organize|committee opportunities)\b/.test(q) || (/\b(?:join|apply|become|get involved)\b/.test(q) && /\b(?:executive board|leadership|committee)\b/.test(q))) {
      return result('volunteer', involved + (/\bboard\b/.test(q) && facts.officerSelection ? ' ' + facts.officerSelection : ''), [card(resource(/^chapter leadership$/)), join]);
    }
    if (/\b(?:design competitions?|hands on projects?|project teams?)\b/.test(q)) {
      return national ? result('student-opportunities', national.text + ' I’ll check the chapter calendar for upcoming competitions. Contact ' + email + ' about chapter participation and project opportunities.', [card(national), contact], { liveSource: 'events', entities: { eventType: 'competition' }, explainLive: true }) : null;
    }
    if (/\bscholarships?\b/.test(q)) {
      return national ? result('scholarships', national.text + ' Check the national resource for current scholarships and requirements. I do not have a verified current chapter scholarship listing in these sources; contact ' + email + ' about chapter opportunities.', [card(national), contact]) : null;
    }
    if (/\bsae\b/.test(q) && /\b(?:difference|compare|comparison|versus|vs|asme and|asme or)\b/.test(q)) {
      return result('comparison', (events ? 'ASME OSU: ' + events + ' ' : '') + 'These ASME chapter sources do not verify SAE at Ohio State’s current scope or activities, so I cannot make a reliable comparison of the two chapters.', [page('aboutus/', 'About ASME OSU'), join]);
    }
    if (/\b(?:photos?|pictures?|gallery)\b/.test(q) && (/\b(?:see|view|find|where|show|past|events|gallery)\b/.test(q) || /^(?:photos|pictures|gallery)$/.test(q))) {
      var gallery = resource(/^event photos/);
      return gallery ? result('photos', gallery.text, [card(gallery)], { liveSource: 'gallery' }) : null;
    }
    if (/\b(?:groupme|group chat)\b/.test(q) && (/\b(?:join|link|invite|invitation|where|access|how)\b/.test(q) || /^(?:(?:whats|what is|is there|do you have|send me|give me) )?(?:a |the |your )?(?:asme(?: osu)? )?(?:groupme|group chat)$/.test(q))) {
      return source.groupme ? result('groupme', source.groupme.text, [card(source.groupme)]) : null;
    }
    if (/\b(?:events|meetings|socials)\b.*\b(?:free|costs?|pay|money)\b|\b(?:free|costs?|pay|money)\b.*\b(?:events|meetings|socials)\b/.test(q) && !/\b(?:food|pizza|dues|join|membership|sponsor)\b/.test(q)) {
      var eventCosts = fee.match(/[^.!?]*costs for special[^.!?]*[.!?]/i)?.[0]?.trim();
      if (eventCosts) return result('event-cost', eventCosts + ' Check the event’s listing or announcement for details.', [calendarPage]);
    }
    if (/\b(?:dues|membership fee|membership cost|pay for national|national.*membership too|free to join|cost to join|costs to join)\b/.test(q) || !aboutEvent && options.context !== 'events' && /^(?:is|are) (?:it|asme|this|joining|membership|the club|everything) (?:all )?free\b|\bdo i (?:have|need) to pay\b|^how much (?:is it|does it cost|is asme|is membership)(?: to (?:join|be a member))?$|\bcost anything\b/.test(q)) {
      // Promotions in the source are not presented as verified current checkout terms.
      var free = fee.match(/[^.!?]*newsletter[^.!?]*free[.!?]/i)?.[0]?.trim() || '';
      var separate = fee.match(/ASME National membership is separate/i)?.[0] || '';
      var costs = fee.match(/[^.!?]*costs for special[^.!?]*[.!?]/i)?.[0]?.trim() || '';
      return result('fees', [free, separate ? separate + '; check ASME National for current membership terms.' : '', costs].filter(Boolean).join(' '), [join, card(resource(/^join asme national$/), '')]);
    }
    if (/\b(?:never been|first time|new to asme|newcomer|just show up)\b/.test(q) && /\b(?:event|meeting|asme|attend)\b/.test(q)) {
      return result('newcomer', (firstYear ? firstYear + ' ' : '') + 'Use the newsletter and GroupMe to find an event. Check that event’s announcement for RSVP or registration instructions; these sources do not establish a blanket no-RSVP policy.', signupCards);
    }
    // Route specific published tools before the broader career overview.
    var tools = [
      {id:'salary-data',query:/\b(?:starting salar(?:y|ies)|salary (?:data|dashboard)|career outcomes|graduate salaries|employment outcomes)\b/,title:/^career employment/},
      {id:'wage-data',query:/\b(?:hourly (?:pay|wages?|rates?)|internship (?:pay|wages?|salaries)|co op (?:pay|wages?))\b/,title:/^co op.*hourly wages/},
      {id:'mae-events',query:/\b(?:mae events|department(?:al)? (?:events|seminars)|research talks|mechanical and aerospace engineering events)\b/,title:/^osu mae events$/},
      {id:'linkedin',query:/\blinkedin\b/,title:/^asme osu linkedin$/},
      {id:'career-advising',query:/\b(?:career advis(?:ing|or)|ecs advising|cover letters?|career fair prep)\b/,title:/^ecs career advising$/},
      {id:'experience',query:/\b(?:co ops?|professional experience program|research experience)\b/,title:/^co ops (?:and )?internships$/},
      {id:'career-packet',query:/\bcareer (?:packet|guide)\b/,title:/^career packet$/}
    ];
    var toolMatches=tools.filter(function(tool){return tool.query.test(q);});
    if(toolMatches.length===1){
      var tool=toolMatches[0],entry=source.resources.find(function(item){return tool.title.test(normalize(item.title));});
      if(entry)return result(tool.id,entry.text,[card(entry)]);
    }
    if(/\b(?:what|which|show|browse|all)\b/.test(q) && /\b(?:tools|resources)\b/.test(q) && !/\b(?:resume|career|internship|national)\b/.test(q)){
      var overview=source.resources.filter(function(entry){return /^(?:career packet|ecs career advising|handshake|osu mae events|asme student resources)$/.test(normalize(entry.title));});
      if(overview.length)return result('resource-overview','There’s more on Member Resources: career preparation, advising, job postings, department events, and national ASME opportunities. Here are a few places to start.',overview.map(function(entry){return card(entry);}));
    }
    if (/\b(?:interview|behavioral|technical interview)\b/.test(q) && /\b(?:practice|prep|prepare|preparation|questions|help|resources)\b/.test(q)) {
      return packet && ecs ? result('interview', packet.text + ' ' + ecs.text, [card(packet), card(ecs)]) : null;
    }
    if (/\b(?:resume|internships?|career|handshake)\b/.test(q) && (/\b(?:help|resources?|tips|get|getting|land|landing|apply|applying|looking for|finding|find|first internship|strategy|advising|where|review|improve)\b/.test(q) || /^(?:career resources|resume help|handshake)$/.test(q))) {
      var internship = /\binternships?\b/.test(q), second = internship ? resource(/^handshake$/) : ecs;
      return packet ? result('career', packet.text + (second ? ' ' + second.text : ''), [card(packet), card(second)]) : null;
    }
    // Direct answers to everyday questions. Facts come from the chapter's own
    // pages (see parseChapterFacts); a missing fact drops the answer.
    function commonAnswer() {
      var named = tiers.find(function (tier) { return new RegExp('\\b' + normalize(tier.name) + '\\b').test(q); });
      if (named && /\b(?:tier|level|package|sponsor|sponsors|sponsorship)\b/.test(q) && !/\b(?:who|which|current)\b/.test(q)) return result('sponsor-tier', named.name + (named.price ? ' is ' + named.price + ' a year' : '') + ' and includes: ' + named.perks.join('; ') + '.', [sponsorPage]);
      var sponsorWords = /\b(?:sponsor(?:s|ed|ing|ship|ships)?|partner with|partnership)\b/.test(q);
      var priced = tiers.filter(function (tier) { return /^\$/.test(tier.price); });
      function tierCards() { return tiers.map(function (tier) { return { title: tier.name + (tier.price ? ': ' + tier.price : ''), text: tier.perks.join('; '), url: sponsorPage.url }; }); }
      if (sponsorWords && priced.length > 1) {
        if (/\b(?:costs?|price[sd]?|pricing|how much|minimum|amount|fees?|cheapest)\b/.test(q)) return result('sponsor-cost', 'Sponsorship runs from ' + priced[0].price + ' (' + priced[0].name + ') to ' + priced[priced.length - 1].price + ' (' + priced[priced.length - 1].name + '). ' + snapshot.sponsorship.intro + ' Email ' + email + ' with questions.', tierCards());
        if (/\b(?:talk|speak|contact|email|reach|in touch|ask|form)\b/.test(q)) return result('sponsor-contact', 'Email ' + email + ', or use the form on the Sponsor ASME page.' + (facts.partnershipRole ? ' The ' + facts.partnershipRole + ' works with company partners.' : ''), [{ title: 'Email about sponsoring', url: 'mailto:' + email + '?subject=' + encodeURIComponent('Sponsoring ASME at Ohio State') }, sponsorPage, leadershipPage]);
        if (/\b(?:what|which|why|how)\b.*\b(?:get|gets|benefits?|perks?|receive|include[sd]?|worth)\b|\bwhy (?:should|would|sponsor)\b/.test(q) && !/\b(?:who|current)\b/.test(q)) return result('sponsor-benefits', 'Here is what each sponsorship tier includes. ' + snapshot.sponsorship.intro, tierCards());
      }
      if (priced.length > 1 && (/\b(?:donate|donation|donating|give money|support the (?:club|chapter))\b/.test(q) || sponsorWords && /\b(?:how (?:do|can|could|would|to)|can|want|wants|would like|interested|become|becoming|start|set up)\b/.test(q) && !/\b(?:who|get sponsored|sponsor me|sponsor my)\b/.test(q))) return result('sponsor-start', 'Pick a tier on the Sponsor ASME page and send the form, or email ' + email + '. Tiers run from ' + priced[0].price + ' to ' + priced[priced.length - 1].price + ' a year, and custom arrangements such as equipment or project funding are welcome.', [sponsorPage, { title: 'Email about sponsoring', url: 'mailto:' + email + '?subject=' + encodeURIComponent('Sponsoring ASME at Ohio State') }]);
      var visitingCompany = /\b(?:our|my) (?:company|business|firm|employer|recruiting team)\b|\b(?:im|i am|we are|were) (?:a |an |the )?(?:[a-z]+ )?(?:recruiter|recruiters|employer|hiring manager)\b|\b(?:recruiter|recruiting) (?:from|at|for|with)\b|\brecruit (?:your|asme|the|osu|ohio state) (?:students|members)\b|\b(?:recruiters?|compan(?:y|ies)|employers?)\b.*\b(?:contact|email|reach|get in touch|talk to|set up|schedule)\b(?!.*\bpoints\b)|\b(?:we|i) (?:want|would like|d like|hope) to (?:host|hold|recruit|present|visit)\b/.test(q);
      if (visitingCompany && !sponsorWords) {
        var sessionTier = tiers.find(function (tier) { return tier.perks.some(function (perk) { return /info session/i.test(perk); }); });
        return result('company-visit', (/^(?:can|could|may|is it possible)\b/.test(q) ? 'Yes. ' : '') + 'Companies meet our students through info sessions, networking events and chapter meetings.' + (sessionTier ? ' A sponsored info session comes with the ' + sessionTier.name + ' tier (' + sessionTier.price + ').' : '') + ' Email ' + email + ' to plan a visit.', [{ title: 'Email about a visit', url: 'mailto:' + email + '?subject=' + encodeURIComponent('Company visit to ASME at Ohio State') }, sponsorPage]);
      }
      if (/\bunsubscribe\b|\bopt out\b|\bstop (?:getting|receiving)\b.*\b(?:emails?|newsletters?)\b/.test(q) && !/\bgroupme\b/.test(q)) return result('unsubscribe', 'Use the unsubscribe link in any chapter newsletter, or email ' + email + ' and ask to be removed.', [{ title: 'Email ASME OSU', url: 'mailto:' + email + '?subject=' + encodeURIComponent('Unsubscribe me from the newsletter') }]);
      if (/\bare you (?:a |an |just a )?(?:real|human|robot|bot|ai|person|chatgpt|gpt|alive)\b|\bis this (?:a |an )?(?:real person|human|bot|robot|ai|chatbot)\b|\bam i (?:talking|chatting) (?:to|with)\b|\bchat ?gpt\b/.test(q)) return result('identity', 'I’m Gearly, the website’s guide. I’m not a person or an AI model. I match your question to what’s on the chapter’s pages and calendar. To reach a person, email ' + email + '.', [contact]);
      if (/^(?:hi |hey |hello )?(?:im|i am) (?:(?:a |brand |totally |really )*new)(?: (?:here|student|member|to (?:this|asme|the club|osu|ohio state|campus|all this)))?(?: (?:what|where) (?:do|should) i (?:do|start))?$|\b(?:first (?:time|meeting|event) (?:here|coming|ever)|my first (?:time|meeting|event)|where (?:do|should) i start)$/.test(q)) return facts.firstVisit ? result('new-here', 'Welcome! ' + facts.firstVisit, [calendarPage, join]) : null;
      if (/\b(?:dont|do not|doesnt) know (?:anyone|anybody|any people|people)\b|\bknow (?:nobody|no one)\b|\b(?:by myself|come alone|go alone|going alone|coming alone|alone)\b|\b(?:shy|nervous|awkward|introvert(?:ed)?|intimidat(?:ed|ing)|fit in)\b|\b(?:make|making|meet|find) (?:new |some )?friends\b/.test(q) && !/\b(?:interview|recruiter|resume|presentation)\b/.test(q)) return facts.firstVisit ? result('first-visit', (/\bfriends\b/.test(q) ? '' : 'You don’t need to know anyone first. ') + facts.firstVisit.split(/(?<=[.!?])\s+/).slice(-1)[0], [calendarPage, card(source.groupme)]) : null;
      if (!aboutEvent && /\b(?:do i|do you|should i|must i) (?:have to|need to|gotta)? ?(?:be|know) (?:good|great|smart|an expert|experienced|skilled|a lot|anything|how to (?:code|use cad|build))\b/.test(q) && !/\b(?:event|session|workshop|matlab|points?|resume)\b/.test(q)) return facts.firstVisit ? result('experience', 'No. ' + facts.firstVisit, [calendarPage, join]) : null;
      if (!aboutEvent && /\b(?:need|have|without|require[sd]?|no|any) (?:any |prior |previous )?(?:engineering |cad |technical )?experience\b/.test(q) && !/\b(?:resume|internships?|job|interview|matlab|event|session|workshop)\b/.test(q)) return facts.firstVisit ? result('experience', 'No experience needed. ' + facts.firstVisit, [calendarPage, join]) : null;
      if (/\b(?:only|just|mostly|all) (?:for )?(?:guys|men|boys|dudes)\b|\b(?:girls?|women|woman|female|females|lgbtq?|lgbtqia|queer|trans|minorities|minority|black|latino|latina|hispanic|muslim|jewish)\b.*\b(?:join|welcome|come|allowed|club|asme|chapter|members?)\b|\b(?:any|are there|have) (?:girls|women)\b/.test(q) && !/\b(?:swe|society)\b/.test(q)) return facts.everyone ? result('everyone', facts.everyone.replace(/ welcome$/, ' are welcome') + '. You can meet the current officers on the Leadership page.', [calendarPage, leadershipPage]) : null;
      if (/\b(?:disabilit(?:y|ies)|disabled|wheelchair|accessible|accessibility|accommodations?|interpreter|captions?)\b/.test(q)) return result('accessibility', 'Email ' + email + ' with the event you want to attend and what would help. The team can answer accessibility questions.', [{ title: 'Ask about accessibility', url: 'mailto:' + email + '?subject=' + encodeURIComponent('Accessibility question') }, calendarPage]);
      if (/\bbring\b.*\b(?:friends?|roommates?|someone|guests?|plus one|girlfriend|boyfriend|people)\b/.test(q)) return facts.everyone ? result('bring-friend', 'Yes, all interested students are welcome. Check the event listing first in case it asks for a sign-up.', [calendarPage]) : null;
      if (/\bhow (?:many|big)\b.*\b(?:members?|people|students|club|chapter|asme)\b/.test(q) && !/\b(?:points?|come|show up|attend|go to|companies|officers?|sponsors?)\b/.test(q) || /\bis (?:the|this|your) (?:club|chapter) (?:active|big|popular|large|small)\b/.test(q) || /\bhow many events\b/.test(q)) return facts.members ? result('size', 'The chapter has ' + facts.members + ' members' + (facts.eventsPerYear ? ' and hosts ' + facts.eventsPerYear + ' events a year' : '') + '.', [about, join]) : null;
      if ((/\b(?:become|be|being|run for|apply|applying|get on|getting on|join|joining)\b.*\b(?:officers?|president|treasurer|webmaster|administrator|social chair|e board|eboard|exec|exec board|the board)\b/.test(q) || /\b(?:when|how|are there|do you have)\b.*\belections?\b/.test(q) || /\bofficer (?:elections?|applications?|selection|interviews?|positions?|roles?)\b/.test(q)) && !/\b(?:executive board|volunteer|committee|presidential|national)\b/.test(q)) return facts.officerSelection ? result('officer-selection', facts.officerSelection + ' Email ' + email + ' to ask about a role.', [leadershipPage, { title: 'Ask about officer roles', url: 'mailto:' + email + '?subject=' + encodeURIComponent('ASME Officer Opportunities') }]) : null;
      if (/\b(?:forgot|missed|didnt|did not|couldnt|could not|cant|cannot|unable|failed|wasnt able)\b.*\b(?:check(?:ed)? in|sign(?:ed)? in|scan|qr)\b|\bcheck in\b.*\b(?:didnt work|not working|doesnt work|broken|error|late)\b/.test(q)) return result('missed-check-in', 'Email ' + email + ' with the event, the date and the name you use on the check-in form, and ask the team to look at your attendance. I can’t change points.', [{ title: 'Email about a missed check-in', url: 'mailto:' + email + '?subject=' + encodeURIComponent('Missed event check-in') }, pointsPage]);
      if (/\b(?:how|where)\b.*\bcheck in\b/.test(q)) return facts.pointSteps ? result('check-in', 'Fill out the check-in form at the event. The team verifies it, then your total updates on the Member Points page.', [pointsPage]) : null;
      if (/\b(?:who|where|how)\b.*\b(?:email|contact|ask|talk to|reach)\b.*\bpoints?\b/.test(q)) return result('points-contact', 'Email ' + email + ' with your question about points.', [{ title: 'Email about points', url: 'mailto:' + email + '?subject=' + encodeURIComponent('Member points question') }, pointsPage]);
      if (/\bnewsletters?\b/.test(q) && /\b(?:spam|how often|how many|how frequent|frequently|too many)\b/.test(q)) {
        var bulletin = resource(/^chapter newsletter$/);
        return bulletin ? result('newsletter-frequency', bulletin.text + ' Every issue has an unsubscribe link.', [card(source.signup)]) : null;
      }
      if (/\b(?:already|just) (?:joined|signed up)\b|\bjoined\b.*\b(?:now what|what now|whats next|what next)\b/.test(q) && !/\b(?:not|havent|havent gotten|didnt|missing|newsletter)\b/.test(q)) return result('next-steps', involved, [calendarPage, card(source.groupme)]);
      if (facts.roles && !/\b(?:who|email|contact|become|run)\b/.test(q)) {
        var duty = q.match(/^what (?:do|does|is) (?:the |an |a |your )?(.+?)(?: (?:actually|really))?(?: do| responsible for)$/);
        if (duty && /^(?:asme )?(?:officers?|exec|e board|eboard|board|executive board|leadership)(?: members?)?$/.test(duty[1])) return result('officer-roles', 'Here is what each officer does.', facts.roles.map(function (role) { return { title: role.title, text: role.text, url: leadershipPage.url }; }));
        var role = duty && facts.roles.find(function (entry) { return normalize(entry.title) === duty[1] || normalize(entry.title).split(' ').join(' ').indexOf(duty[1]) === 0 && duty[1].length > 5; });
        if (role) return result('officer-role', role.title + ': ' + role.text, [leadershipPage]);
      }
      var eventNoun = /\b(?:meetings?|gbms?|gb|general body|socials?|tabling|workshops?|info sessions?|company sessions?|build nights?|projects?|volunteering|outreach|committee|events?|each|every)\b/;
      if (/\bpoints?\b/.test(q) && !/\b(?:my|missing|exam|grades?|chemistry|mortgage|bank|nba|credit score|leaderboard|member points|do i have)\b/.test(q)) {
        if (eventNoun.test(q) && /\b(?:how many|how much|worth|what)\b/.test(q)) {
          var kinds = [[/\b(?:meetings?|gbms?|gb|general body)\b/, 'general body|meeting'], [/\b(?:socials?|tabling)\b/, 'social|tabling'], [/\b(?:info sessions?|company)\b/, 'company|info session'], [/\bworkshops?\b/, 'workshop'], [/\b(?:build|projects?)\b/, 'build|project'], [/\b(?:volunteering|outreach)\b/, 'volunteer|outreach'], [/\bcommittee\b/, 'committee']];
          var kind = kinds.find(function (entry) { return entry[0].test(q); });
          return result('point-value', 'Points depend on the event.', [pointsPage], { liveSource: 'points', explainLive: true, pointType: kind ? kind[1] : '' });
        }
        if (/\b(?:easiest|fastest|best|quickest) ways?\b/.test(q)) return result('point-value', 'Points come from taking part in the chapter.', [pointsPage], { liveSource: 'points', explainLive: true });
        if (/\bwhat (?:do|does|are|can|is)\b.*\bpoints?\b.*\b(?:get|do|for|mean|used|win|good|point)\b|\bhow many points do i need\b|\b(?:rewards?|prizes?)\b|\bwhy\b.*\bpoints\b|\bpoints matter\b/.test(q)) {
          var earn = resource(/^member points$/);
          return earn ? result('points-purpose', earn.text + ' I don’t see a set minimum or reward published. Questions can go to ' + email + '.', [pointsPage]) : null;
        }
      }
      if (/^(?:how|where) (?:do|can) i (?:see|check|find|view|look up|know) (?:how many )?(?:my )?(?:points?)(?: i have)?$/.test(q)) return result('check-points', 'Open the Member Points page and find your leaderboard name, or type “my points” here and I’ll look it up.', [pointsPage]);
      var buildsThings = (facts.activities || []).find(function (item) { return /\bprojects\b/i.test(item.text); });
      if (buildsThings && !/\bhands on\b|\bdesign competitions?\b/.test(q) && !/\b(?:resume|portfolio|class|capstone|points?|when|next|upcoming)\b/.test(q) && (/^(?:do|does|are|is|what|any)\b.*\bprojects?\b/.test(q) || /\b(?:design|project|build|competition) teams?\b/.test(q))) return result('projects', (/\bteams?\b/.test(q) ? 'I don’t see a design team listed on the website. Members ' : 'Yes. Members ') + buildsThings.text.charAt(0).toLowerCase() + buildsThings.text.slice(1) + ' Email ' + email + ' to ask what is running now.', [{ title: 'Ask about projects', url: 'mailto:' + email + '?subject=' + encodeURIComponent('ASME projects') }, about]);
      if (/\b(?:study (?:tables?|groups?|sessions?|help|partners?|buddy|buddies)|tutor(?:s|ing)?|homework)\b|\bhelp (?:me )?(?:with |in |on )(?:my )?(?:thermo(?:dynamics)?|statics|dynamics|calc(?:ulus)?|physics|fluids|heat transfer|math|classes|class|homework|coursework)\b/.test(q)) return result('study', (/\b(?:help|tutor|tutors|tutoring|homework)\b/.test(q) ? 'I can’t help with coursework, but the chapter runs study tables.' : 'Yes, the chapter runs study tables.'), [], { liveSource: 'events', entities: { eventType: 'study-tables' }, explainLive: true });
      var software = q.match(/\b(solidworks|autocad|cad|fusion 360|ansys|matlab|python|creo)\b/);
      if (software && /\b(?:get|download|install|licen[cs]e|help|learn|teach|access|tutorials?|have)\b/.test(q) && !/\b(?:events?|sessions?|resume|project|bring|laptop|points?|before|know)\b/.test(q)) {
        var names = { solidworks: 'SolidWorks', autocad: 'AutoCAD', cad: 'CAD', 'fusion 360': 'Fusion 360', ansys: 'Ansys', matlab: 'MATLAB', python: 'Python', creo: 'Creo' };
        return result('software', 'I don’t see ' + names[software[1]] + ' downloads or lessons on the chapter website. Look for workshops on the calendar, or ask in the GroupMe.', [calendarPage, card(source.groupme)]);
      }
      if (/\bvolunteering\b|\bcommunity service\b|\bservice (?:hours|events?|projects?|opportunities)\b|\boutreach\b/.test(q)) return result('volunteering', 'Members volunteer through outreach and service events.', [contact], { liveSource: 'events', entities: { eventType: 'volunteering' }, explainLive: true });
      if (/\b(?:conferences?|e ?fest|field trips?|trips?)\b|\bdo you travel\b/.test(q) && !/\b(?:policy|reimburs\w*|cost|pay)\b/.test(q)) return national ? result('trips', 'I don’t see a chapter trip or conference listed right now. National ASME lists student events and competitions.', [card(national), contact]) : null;
      var chat = q.match(/\b(discord|slack|whatsapp|facebook|tiktok|twitter|snapchat|reddit)\b/);
      if (chat && source.groupme) return result('other-chat', 'I don’t see a chapter ' + ({ tiktok: 'TikTok', whatsapp: 'WhatsApp' }[chat[1]] || chat[1].charAt(0).toUpperCase() + chat[1].slice(1)) + '. Members chat in the GroupMe.', [card(source.groupme)]);
      if (/\b(?:merch|merchandise|t ?shirts?|tees|hoodies?|shirts?|sweatshirts?|swag|stickers?)\b/.test(q) && !/\bwear\b/.test(q)) return facts.merchandiseRole ? result('merchandise', 'The ' + facts.merchandiseRole + ' handles chapter merchandise. I don’t see anything for sale on the website right now, so email ' + email + ' to ask.', [{ title: 'Ask about merchandise', url: 'mailto:' + email + '?subject=' + encodeURIComponent('ASME merchandise') }, leadershipPage]) : null;
      if (/\btime commitment\b|\bhow much (?:of a )?(?:time|commitment)\b|\bbig commitment\b/.test(q)) return facts.involvement ? result('commitment', 'I don’t see a set attendance requirement. ' + facts.involvement, [calendarPage, join]) : null;
      if (/\bparking\b|\bwhere (?:do|can|should) (?:i|we) park\b/.test(q)) return result('parking', 'I don’t have parking details. Each calendar listing names the building, and ' + email + ' can help with directions.', [calendarPage, contact]);
      if (/\bscott (?:lab|laboratory)\b/.test(q) && /\b(?:where|address|directions|get to|find)\b/.test(q) && !/\boffice\b/.test(q)) {
        var street = (source.officeLocation || '').split(', ').filter(function (part) { return !/^(?:scott|office)\b/i.test(part); }).join(', ');
        return street ? result('scott-lab', 'Scott Laboratory is at ' + street + '.', [{ title: 'Open in Google Maps', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Scott Laboratory, ' + street) }]) : null;
      }
      if (options.context !== 'events' && /^(?:do|does|should|must|is|are|will)\b.*\b(?:rsvp|registration|tickets?)\b/.test(q) && !/\b(?:it|that|matlab|social|session|meeting|for the|to the)\b/.test(q)) return result('rsvp', 'It depends on the event. If one needs a sign-up, the announcement in the newsletter or GroupMe will say so.', [calendarPage, card(source.groupme)]);
      if (!/\b(?:never been|first time|new to asme|newcomer)\b/.test(q) && /\b(?:just|can i) (?:just )?(?:show up|walk in|drop in|drop by|stop by)\b/.test(q) || /\b(?:sign up|register|rsvp)\b.*\b(?:beforehand|ahead of time|in advance|before coming|first)\b/.test(q)) return result('rsvp', 'It depends on the event. If one needs a sign-up, the announcement in the newsletter or GroupMe will say so.', [calendarPage, card(source.groupme)]);
      if (options.context !== 'events' && /\b(?:food|pizza|snacks)\b/.test(q) && !/ there$/.test(q) && !/\b(?:it|that|matlab|social|session|meeting|at the|insecurity|pantry)\b/.test(q)) return result('food', 'It depends on the event. Check the announcement in the newsletter or GroupMe, or ask ' + email + '.', [calendarPage, card(source.groupme)]);
      if (/\b(?:what|which) (?:kinds? of |types? of )?(?:companies|employers|recruiters)\b/.test(q) && !/\bsponsor/.test(q)) {
        var companies = (snapshot.companies || []).map(function (company) { return company.name.split('|')[0].trim(); }).filter(function (name) { return !/\b(?:college|sections|council|professionals)\b/i.test(name); });
        return companies.length > 3 ? result('companies', 'The chapter’s sponsors and company partners include ' + companies.slice(0, 12).join(', ') + (companies.length > 12 ? ' and more' : '') + '. Upcoming visits are on the calendar.', [page('current-sponsors/', 'Current Sponsors'), calendarPage]) : null;
      }
      if (/\bsae\b/.test(q)) return null;
      if (/\bwhy\b.*\b(?:join|asme|come|care)\b|\bworth (?:it|my time|joining|the time)\b|\b(?:benefits?|point|perks?|advantages?) (?:of|to) (?:joining|join|asme|being|membership|this)\b|\bwhat (?:do|would|can|will) i get (?:from|out of|by)\b|\bin it for me\b|\b(?:other|different) clubs?\b|\bhow is asme (?:different|better)\b/.test(q) && !/\b(?:points|leave|quit|national|sponsor|resume|internship)\b/.test(q)) {
        var offers = (facts.activities || []).slice(0, 3).map(function (item) { return item.text.charAt(0).toLowerCase() + item.text.slice(1).replace(/\.$/, ''); });
        return offers.length === 3 ? result('why-join', (/\bclubs?\b|\bdifferent\b|\bbetter\b/.test(q) ? 'I can’t compare it with other clubs, but here is what this one offers. ' : 'Joining is free, and you can start with one event. ') + 'You can ' + offers[0] + '; ' + offers[1] + '; and ' + offers[2] + '.', [calendarPage, join]) : null;
      }
      if (/^(?:what (?:is|does) (?:asme|this club|the club|this chapter|the chapter|this organization)(?: osu)?(?: (?:actually|even|really))?(?: (?:do|about|all about|for|stand for))?|(?:what|whats) (?:do|does) (?:you|you guys|yall|members|people in asme|asme members)(?: guys)?(?: (?:actually|even|really|all))* do(?: (?:in|at) asme| here| all day)?|(?:tell me|explain)(?: more)? (?:about )?(?:asme|the club|this club|the chapter|your club|asme osu)|whats (?:asme|this club|the club)(?: about)?)$/.test(q)) return facts.mission ? result('about', 'ASME at Ohio State is the student chapter of the American Society of Mechanical Engineers. ' + facts.mission + (events ? ' ' + events : ''), [about, calendarPage]) : null;
      return null;
    }
    var joining = /\b(?:join|sign up|signup|member|eligible|eligibility)\b/.test(q);
    var chapterContext = /\b(?:asme|newsletter|freshman|first year|aerospace|major|membership)\b/.test(q);
    var generalJoining = /^(?:(?:please|hi|hello|hey) )?(?:how (?:do|can) i (?:join|sign up)|can i join|am i eligible|who can join|eligibility|become a member|join|sign up|signup)(?: please)?$/.test(q);
    var eventSignup = /\b(?:rsvp|register|registration|matlab|bar social|event|session|meeting|under 21)\b/.test(q);
    if (joining && !eventSignup && (chapterContext || generalJoining)) {
      var welcome = eligibility.replace(/^(?:yes|no)[.!]\s*/i, '');
      var firstYearFact = firstYear.replace(/^(?:yes|no)[.!]\s*/i, '').split(/(?<=[.!?])\s+/)[0];
      var steps = updates.split(/(?<=[.!?])\s+/)[0], youth = /\b(?:freshman|first year)\b/.test(q) ? firstYearFact : '';
      // "How do I join?" wants the steps first; "Can I join?" wants the yes first.
      var asksHow = !/\b(?:can|could|am i|who|eligible|eligibility|allowed|welcome)\b/.test(q.replace(/\bhow (?:can|could) i\b/, 'how'));
      return result('join', (asksHow ? [steps, 'Both are free.', welcome, youth] : ['Yes.', welcome, youth, steps]).filter(Boolean).join(' '), signupCards);
    }
    if (/\btoo late to (?:join|sign up|start)\b|\bdeadline (?:to|for) join(?:ing)?\b|\bjoin (?:mid|in the middle of|next|this|in the spring|in spring|later)\b/.test(q)) return result('join-anytime', 'I don’t see a deadline for joining. ' + updates.split(/(?<=[.!?])\s+/)[0], signupCards);
    // Majors and years, for people who describe themselves rather than ask "can I join?"
    var asksWelcome = /\b(?:can|could|may|allowed|welcome|join|come|eligible|okay|ok|belong|what if|participate|do i have to be|do i need to be|do you have to be)\b/.test(q) && !/\b(?:bar|21|internships?|resume|scholarships?|interview|officers?|points?|president|contact|email)\b/.test(q);
    var otherMajor = /\b(?:electrical|ee|ece|computer science|computer engineering|cs|cse|civil|chemical|cheme|industrial|ise|aerospace|aero|biomedical|bme|materials|mse|welding|nuclear|environmental|physics|math|business|architecture|undecided|exploring|pre engineering|non mechanical|other majors?|(?:different|another|any|my|what) majors?|mechanical|mech e|meche|(?:not|an?|be) (?:an? )?engineer(?:ing)?)\b/.test(q);
    var year = q.match(/\b(?:international|exchange|sophomore|junior|senior|transfer|grad|graduate|masters|phd|freshman|first year|second year|third year|fourth year)\b/);
    if (asksWelcome && (otherMajor || year) && eligibility) {
      var graduate = year && /^(?:grad|graduate|masters|phd)$/.test(year[0]);
      return result('eligibility', ['Yes.', otherMajor ? eligibility.replace(/^(?:yes|no)[.!]\s*/i, '') : '', year && facts.everyone ? 'All interested students are welcome, ' + (/^(?:international|exchange)$/.test(year[0]) ? 'including ' + year[0] + ' students.' : graduate ? 'including grad students.' : 'whatever your year.') : ''].filter(Boolean).join(' ').replace(/^Yes\./, /\b(?:do i|do you) (?:have|need) to be\b/.test(q) ? 'No.' : 'Yes.'), signupCards);
    }
    return null;
  }
  return { resolve: resolve, normalize: normalize };
});
