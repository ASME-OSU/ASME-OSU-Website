/* Gearly: deterministic, local site guide with no generative service.
   Analytics receive only whether a question was answered and its topic, never its words. */
(function (root) {
  'use strict';
  var VERSION = '2.1.0';
  var USE_IDF = true;
  var idfCache = new WeakMap();
  function array(value){return Array.isArray(value)?value:[];}
  function normalize(value) { return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function isGreeting(value) {
    var text=normalize(value).replace(/\b(?:gearly|gearley)\b/g,'').replace(/\s+/g,' ').trim();
    return /^(?:(?:hi+|hello+|hey+|yo|howdy|hiya|sup|good morning|good afternoon|good evening)(?: there)?(?: friend| buddy| pal| mate)? ?)+$/.test(text);
  }
  function conversationalText(value) {
    if(isGreeting(value))return 'hello';
    if(/^(?:tysm|thx)$/i.test(String(value || '').trim()))return 'thanks';
    // Remove conversational wrappers without discarding the actual question or its negation.
    return String(value || '').trim()
      .replace(/^(?:(?:hi+|hello+|hey+|yo|howdy|hiya|sup|good morning|good afternoon|good evening)\b[!,.\s]*(?:(?:gearly|gearley)\b[!,.\s]*)?)+/i, '')
      .replace(/^(?:gearly|gearley)\b[!,.\s]+/i, '')
      .replace(/^(?:please|kindly)\s+/i, '')
      // Openers such as "ok so" carry no topic. Leave "and" for follow-ups.
      .replace(/^(?:(?:ok|okay|so|um+|uh+|well|alright|also|btw|actually|wait|oh)\b[,.!\s]+)+(?=\S)/i, '')
      .replace(/\b(?:wanna)\b/gi, 'want to').replace(/\b(?:gonna)\b/gi, 'going to')
      .replace(/\bwhats\b/gi, 'what is').replace(/\b(?:pls|plz)\b/gi, 'please')
      .replace(/\b(?:yall|y’all|y'all)\b/gi, 'you').replace(/\b(?:u)\b/gi, 'you')
      .replace(/[,!\s]+(?:thanks|thank you|thx|ty|please)[!.\s]*$/i, '').trim();
  }
  var creatorNote = 'My creator left me with seven instructions.\n\nMeasure. Align. Tighten. Test. Hope. Everything. Works.\n\nOh, and always keep an Allen key nearby.';
  var praise = [
    'Aw, thanks! That’s going on the fridge in the machine shop.',
    'If you hear a little whirring, that’s me doing a victory lap.',
    'Thanks! I’m adding “runs well on compliments” to my spec sheet.'
  ];
  var reactions = {
    useless: 'Ouch. What were you hoping I’d help with?',
    mistake: 'I can get things wrong. Which part should I take another look at?',
    suck: 'I’m a gear. You might be thinking of a vacuum pump. What went wrong?',
    hate: 'Sounds like this has been frustrating. What happened?',
    looks: 'I was designed for torque. The headshot was an afterthought.',
    quiet: 'Got it. I’ll be here if you need me.',
    boundary: 'Let’s keep it respectful. I’m happy to help if you tell me what you need.'
  };
  var lastWasInsult = false;
  function directedReaction(line) {
    // Only respond to a complete remark aimed at Gearly.
    var insult = line.replace(/^(?:youre|you are|you r|ur|u r) (?:(?:so|really|very|a|an|such|pretty|freaking|fucking) )*/, '');
    var directed = insult !== line;
    var reply = null;
    if (/^(?:shut up|shut the fuck up|stfu|go away|leave me alone)$/.test(line)) reply = reactions.quiet;
    else if (/^(?:fuck you|screw you|f you)$/.test(line)) reply = reactions.boundary;
    else if (/^(?:you|u) (?:really |fucking )?(?:suck|stink)$/.test(line)) reply = reactions.suck;
    else if (/^i (?:really |fucking )?hate (?:you|u)$/.test(line)) reply = reactions.hate;
    else if (directed && /^(?:ugly|hideous)$/.test(insult)) reply = reactions.looks;
    else if ((directed && /^(?:stupid|dumb|idiot|moron|clueless)$/.test(insult)) || /^(?:stupid|dumb) (?:bot|robot)$/.test(line)) reply = reactions.mistake;
    else if ((directed && /^(?:useless|worthless|loser|annoying|terrible|awful|bad|trash|garbage|the worst)$/.test(insult)) || line === 'bad bot') reply = reactions.useless;
    if (lastWasInsult && reply && reply !== reactions.quiet) reply = reactions.boundary;
    lastWasInsult = !!reply && reply !== reactions.quiet;
    return reply;
  }
  var gratitude = 'You’re welcome! Glad I could lend a hand. Or a wrench.';
  var apology = 'We’re good! Ready for a fresh start whenever you are.';
  var feedback = 'Sorry I missed the mark. What part should I try again?';
  var praiseIndex = 0;
  function personalityReply(text) {
    // Only match complete messages. Leave questions and descriptions of other people alone.
    var line = text.toLowerCase().replace(/[’']/g,'').replace(/[.,!?]+/g,' ')
      .replace(/\s+/g,' ').trim().replace(/^(?:hey |hi )?gearly /,'').replace(/ gearly$/,'');
    var reaction = directedReaction(line);
    if (reaction) return reaction;
    if (/^(?:who (?:built|made|created|designed|programmed|coded) you|who(?:s| is) your (?:creator|maker|developer))$/.test(line)) return creatorNote;
    if (/^(?:thanks|thank you|thx|tysm|ty)(?: so much| a lot| for your help)?$/.test(line)) return gratitude;
    if (/^(?:sorry|im sorry|my bad)(?: for (?:that|being (?:mean|rude)))?$/.test(line)) return apology;
    if (/^(?:that (?:didnt help|was wrong|wasnt helpful)|you (?:got it wrong|didnt help)|you(?:re| are) (?:wrong|rude|mean))$/.test(line)) return feedback;
    if (/^(?:(?:thanks|thank you) )?(?:(?:youre|you are|you r|ur|u r) (?:(?:so|really|very|the) )*(?:best|great|amazing|awesome|cool|cute|adorable|smart|kind|nice|helpful|sweet|funny|a legend|a good bot|a lifesaver)|you (?:rock|rule)|i (?:love|like|appreciate) you|good (?:bot|job)|great job|well done)$/.test(line)) {
      var compliment = praise[praiseIndex];
      praiseIndex = (praiseIndex + 1) % praise.length;
      return compliment;
    }
    return null;
  }
  var favoriteTool = 'A metric Allen key. It’s been holding me together since day one.';
  var cheer = 'I-O! Go Bucks! Even my gears are scarlet and gray.';
  var jokes = [
    'Why did the gear bring a résumé to the machine shop? It was looking for a position with more engagement.',
    'My CAD professor asked if I had any constraints. I said, “Just the deadline.”',
    'Why did the beam take a vacation? Too much stress and very little support.'
  ];
  var nextJoke = 0;
  function hiddenReply(text) {
    var personal = personalityReply(text);
    if (personal) return personal;
    var prompt = text.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/^gearly[, ]+/, '').trim();
    if (/^(?:what(?: is|['’]?s) your |your )favou?rite tool(?:,? gearly)?$/.test(prompt)) return favoriteTool;
    if (/^o[\s–—-]*h$/.test(prompt)) return cheer;
    if (/^(?:tell me (?:a joke|an engineering joke|a gear joke)|engineering joke|gear joke)$/.test(prompt)) {
      var joke = jokes[nextJoke];
      nextJoke = (nextJoke + 1) % jokes.length;
      return joke;
    }
    return null;
  }
  function replyPortrait(text) {
    if (praise.includes(text) || text === gratitude || text === apology) return 'gearly-happy-head.webp';
    if (Object.values(reactions).includes(text)) return 'gearly-surprised-head.webp';
    if (text === creatorNote || text === favoriteTool) return 'gearly-winking-head.webp';
    if (text === cheer) return 'gearly-celebrating-jump.webp';
    if (jokes.includes(text)) return 'gearly-laughing-head.webp';
    return 'gearly-neutral-head.webp';
  }
  function socialReply(value) {
    var n=normalize(value).replace(/\b(?:gearly|gearley)\b/g,'').replace(/\s+/g,' ').trim();
    if(isGreeting(value))return 'Hey! 👋 Good to see you. What can I help you find—events, joining ASME, career tools, or something else on the website?';
    n=normalize(conversationalText(value) || value).replace(/\b(?:gearly|gearley)\b/g,'').replace(/\s+/g,' ').trim();
    if(/^(?:how are you(?: doing)?|how (?:is it|s it|it s|its) going|hows it going|whats up|what is up|how have you been|you good)$/.test(n))return 'Hey! I’m ready to help you explore ASME. How’s your day going? You can also ask me about events, getting involved, or career resources.';
    if(/^(?:thanks(?: a lot| so much)?|thank you(?: so much)?|thx|ty|tysm|appreciate (?:it|you)|cheers|you rock|youre the best|that (?:helps|helped))$/.test(n))return 'You’re welcome! Glad I could help. Ask away if anything else comes up.';
    if(/^(?:bye|goodbye|see ya|see you(?: later)?|catch you later|later|gotta go|have a (?:good|nice|great) (?:day|night))$/.test(n))return 'Take care! 👋 Hope to see you at an ASME event.';
    if(/^(?:ok(?:ay)?|cool|awesome|nice|great|sounds good|got it|all good|perfect|sweet|bet|good|im good|doing well|pretty good)$/.test(n))return 'Sounds good! I’m here whenever you need a hand finding something.';
    if(/^(?:im (?:confused|lost)|this is confusing|help|help me|i (?:need help|dont know where to start)|what can you (?:do|help (?:me )?with))$/.test(n))return 'Happy to help! You can ask how to join, what’s coming up, how member points work, who to contact, or where to find career tools and chapter resources. What are you looking for?';
    if(/^(?:im (?:stressed|overwhelmed|having a rough day)|rough day|not great|not so good)$/.test(n))return 'That sounds like a tough day. If finding something on the ASME website would help, we can take it one step at a time. What do you need?';
    return null;
  }
  function safeURL(value) { if (typeof value !== 'string' || !value.trim()) return null; try { var u = new URL(value, root.location ? root.location.href : 'https://org.osu.edu/asme/'); return ['https:', 'http:', 'mailto:'].includes(u.protocol) ? u.href : null; } catch (_) { return null; } }
  function validateData(raw) {
    var errors = []; if (!raw || typeof raw !== 'object' || !raw.meta || typeof raw.meta!=='object' || !Array.isArray(raw.intents) || !Array.isArray(raw.pages)) return {data:null, errors:['Missing meta, intents, or pages']};
    var data = Object.assign({}, raw), ids = new Set();
    function selectorOK(value) { if (!value) return true; try { if (root.document) root.document.querySelector(value); return typeof value === 'string'; } catch (_) { return false; } }
    data.intents = raw.intents.filter(function (i) { var ok = i && typeof i.id === 'string' && !ids.has(i.id) && Array.isArray(i.examples) && i.examples.length>0 && i.examples.every(function(e){return typeof e==='string';}) && i.response && typeof i.response.text === 'string'; if (!ok) { errors.push('Invalid or duplicate intent: ' + (i && i.id)); return false; } ids.add(i.id); i.requires = array(i.requires).filter(function(v){return typeof v==='string';}); i.response.cards = array(i.response.cards).filter(function(v){return v && typeof v==='object' && typeof v.title==='string' && safeURL(v.url);}); i.response.chips = array(i.response.chips).filter(function(v){return typeof v==='string' || (v && typeof v.label==='string');}); i.actions = array(i.actions).filter(function(a) { var ok = a && selectorOK(a.selector); if(ok && a.steps)a.steps=array(a.steps).filter(function(step){return step && typeof step.text==='string' && selectorOK(step.selector);}); if (!ok) errors.push('Invalid action selector: '+i.id); return ok; }); return true; });
    ids.clear(); data.pages = raw.pages.filter(function(p) { var ok = p && p.id && !ids.has(p.id) && typeof p.title === 'string' && safeURL(p.url); if (!ok) { errors.push('Invalid page: '+(p && p.id)); return false; } ids.add(p.id);p.keywords=array(p.keywords).filter(function(k){return typeof k==='string';}); p.sections = array(p.sections).filter(function(s) { return s && s.id && selectorOK(s.selector); }); return true; });
    data.events = array(raw.events).filter(function(e) { var ok = e && e.title && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && !isNaN(Date.parse(e.date)) && new Date(e.date).toISOString().slice(0,10)===e.date; if (!ok) errors.push('Invalid event date'); return ok; });
    data.officers = array(raw.officers).filter(function(o) { return o && o.role && typeof o.name === 'string'; }); data.faqs = array(raw.faqs).filter(function(f) { return f && typeof f.q === 'string' && typeof f.a === 'string'; }); data.entities = raw.entities && typeof raw.entities==='object'?raw.entities:{}; data.synonyms = raw.synonyms && typeof raw.synonyms==='object'?raw.synonyms:{}; data.intents.forEach(function(i){if(!i.keywords || typeof i.keywords!=='object' || Array.isArray(i.keywords))i.keywords={};Object.keys(i.keywords).forEach(function(k){if(typeof i.keywords[k]!=='number' || !Number.isFinite(i.keywords[k]) || i.keywords[k]<=0)delete i.keywords[k];});});data.fallback = Object.assign({clarifyThreshold:.15, lowThreshold:.35, highThreshold:.65}, raw.fallback); return {data:data,errors:errors};
  }
  function createState() { return {topic:null,lastIntent:null,lastEntity:null,slots:{},pendingQuestion:null,history:[],visitedPages:[],unresolvedCount:0,dismissedNudges:[],pendingAction:null}; }
  function contains(text, phrase) { return (' '+text+' ').includes(' '+normalize(phrase)+' '); }
  function distance(a,b) { var row=Array.from({length:b.length+1},function(_,i){return i;});for(var i=1;i<=a.length;i++){var prev=row[0];row[0]=i;for(var j=1;j<=b.length;j++){var old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old;}}return row[b.length]; }
  function expand(text, data) { var out = text; Object.keys(data.synonyms || {}).forEach(function(key) { var terms = [key].concat(array(data.synonyms[key])); if (terms.some(function(t) { return contains(text,t); })) out += ' '+terms.map(normalize).join(' '); }); return out; }
  function entitySlot(kind) {
    if (kind === 'roles') return 'role';
    if (kind === 'companies') return 'company';
    if (kind === 'eventTypes') return 'eventType';
    return 'topic';
  }
  // Whole months, semesters and weekends. "May" and "March" are also ordinary
  // words, so they need a word such as "in" unless they stand alone.
  function namedPeriod(n,base) {
    var year=base.getUTCFullYear(),month=base.getUTCMonth();
    function span(y,start,end,label){return {from:new Date(Date.UTC(y,start,1)),to:new Date(Date.UTC(y,end+1,0)),label:label};}
    if(/\b(?:this|the|next) weekend\b/.test(n)){var saturday=new Date(base);saturday.setUTCDate(base.getUTCDate()+(base.getUTCDay()===0?-1:6-base.getUTCDay())+(/next weekend/.test(n)?7:0));var sunday=new Date(saturday);sunday.setUTCDate(saturday.getUTCDate()+1);return {from:saturday,to:sunday,label:'weekend'};}
    var autumn=month>=7,spring=/\bspring semester\b|\b(?:in|this|next|for) (?:the )?spring\b(?! break)/.test(n),fall=/\b(?:fall|autumn) semester\b|\b(?:in|this|next|for) (?:the )?(?:fall|autumn)\b(?! break)/.test(n);
    if(/\bnext semester\b/.test(n)){spring=autumn;fall=!autumn;}
    else if(/\bthis semester\b/.test(n)){spring=!autumn;fall=autumn;}
    if(spring)return span(autumn?year+1:month>4?year+1:year,0,4,'semester');
    if(fall)return span(year,7,11,'semester');
    var names='jan(?:uary)?|feb(?:ruary)?|apr(?:il)?|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
    var found=n.match(new RegExp('\\b('+names+')(?: (20\\d{2}))?\\b')) || n.match(/\b(?:in|for|during|about|this|next|late|early|mid|through|of|happening|events?) (march|mar|may)(?: (20\d{2}))?\b/) || n.match(/^(march|mar|may)(?: (20\d{2}))?(?: events?)?$/);
    if(!found)return null;
    var index=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(found[1].slice(0,3)),target=Number(found[2] || (index<month?year+1:year));
    return span(target,index,index,'month');
  }
  function extractEntities(text, data, now) { var result = {}, n = normalize(text); Object.keys(data.entities).forEach(function(kind){var best=null;array(data.entities[kind]).forEach(function(e){if(!e || typeof e!=='object')return;[e.id,e.name].concat(array(e.aliases)).filter(function(a){return typeof a==='string' && a;}).forEach(function(alias){if(contains(n,alias) && (!best || normalize(alias).length>best.length))best={id:e.id,length:normalize(alias).length};else if(contains(n,alias) && best && normalize(alias).length===best.length && e.id!==best.id)best.ambiguous=true;});});if(best && !best.ambiguous)result[entitySlot(kind)]=best.id;}); ['company','social','workshop','competition','meeting','volunteering'].forEach(function(t) {if(!result.eventType && (contains(n,t) || contains(n,t+'s')))result.eventType=t;}); if(result.eventType==='meeting'){if(result.company)result.eventType='company';else delete result.eventType;}var instant=new Date(now || Date.now()),parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(instant),calendar={};parts.forEach(function(p){calendar[p.type]=p.value;});var base=new Date(Date.UTC(Number(calendar.year),Number(calendar.month)-1,Number(calendar.day))); var from = new Date(base), to = new Date(base), range;
    if (/tomorrow/.test(n)) {from.setUTCDate(from.getUTCDate()+1);to=new Date(from);range='tomorrow';} else if (/today|tonight/.test(n)) range='today'; else if (/\b(?:next|this) week\b/.test(n)) {from.setUTCDate(from.getUTCDate()-((from.getUTCDay()+6)%7)+(/next week/.test(n)?7:0));to=new Date(from);to.setUTCDate(to.getUTCDate()+6);range=/next/.test(n)?'next-week':'this-week';} else if (/next month|this month/.test(n)) {from.setUTCDate(1);if(/next month/.test(n))from.setUTCMonth(from.getUTCMonth()+1);to=new Date(Date.UTC(from.getUTCFullYear(),from.getUTCMonth()+1,0));range=/next/.test(n)?'next-month':'this-month';}
    if(!range){var weekdays=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];var day=weekdays.findIndex(function(d){return contains(n,d);});if(day>=0){from.setUTCDate(from.getUTCDate()+(day-from.getUTCDay()+7)%7);to=new Date(from);range=weekdays[day];}var explicit=String(text).match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);var named=n.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?) (\d{1,2})(?: (\d{4}))?\b/);if(explicit || named){var months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];var month=explicit?Number(explicit[1])-1:months.indexOf(named[1].slice(0,3)),date=Number((explicit || named)[2]),stated=(explicit || named)[3],year=Number(stated || base.getUTCFullYear());var candidate=new Date(Date.UTC(year,month,date));if(!stated && base-candidate>60*86400000)candidate=new Date(Date.UTC(++year,month,date));if(candidate.getUTCMonth()===month && candidate.getUTCDate()===date){from=candidate;to=new Date(from);range='explicit';}}}
    if(!range){var period=namedPeriod(n,base);if(period){from=period.from;to=period.to;range=period.label;}}if(range)result.dateRange={from:from.toISOString().slice(0,10),to:to.toISOString().slice(0,10),label:range}; return result;
  }
  // Polite scaffolding is not evidence of a topic. Keep domain words and negations.
  var stopwords=new Set('i me my you your we our us a an the do does did can could would will should want wants like please kindly tell show see find get give provide know as reach help information info view assistant updates latest current now there very much just really on at in of for to from with by is are am was were be been it this that these those how what who when where any some about more up have has had need needs access receive invitation registration invitation which chapter new guys student students member members membership team list listed public details address questions real currently among first serves serve handles handle representing represents presenting organizes organize manages manage planned plan happen soon attend opportunities opportunity take part design engineering preparing prepare finding look score posted post newest recently past activities activity archive browse point direct helped lot friend nice day powered use generate answers navigate learn focus explain purpose organization organizations support financially levels level next week month year today tomorrow posts online own earn'.split(' '));
  function contentTokens(text) { return normalize(text).split(' ').filter(function(w){return w && !stopwords.has(w);}); }
  var tokenCache=new WeakMap();
  function topicTokens(data,text) {
    var cache=tokenCache.get(data);if(!cache){cache=new Map();tokenCache.set(data,cache);}var cacheKey=normalize(text);if(cache.has(cacheKey))return cache.get(cacheKey).slice();var n=cacheKey;Object.keys(data.synonyms || {}).forEach(function(key){array(data.synonyms[key]).slice().sort(function(a,b){return String(b).length-String(a).length;}).forEach(function(term){var alias=normalize(term);if(alias && contains(n,alias))n=(' '+n+' ').split(' '+alias+' ').join(' '+normalize(key)+' ').trim();});});
    var protectedWords=new Set();Object.keys(data.synonyms || {}).forEach(function(k){normalize(k).split(' ').forEach(function(w){protectedWords.add(w);});});var tokens=normalize(n).split(' ').filter(function(w){return w && (!stopwords.has(w) || protectedWords.has(w));}).map(function(w){return w.length>4 && /ies$/.test(w)?w.slice(0,-3)+'y':w.length>3 && /s$/.test(w) && !/ss$/.test(w)?w.slice(0,-1):w;});
    if(tokens.some(function(w){return w!=='asme' && w!=='osu';}))tokens=tokens.filter(function(w){return w!=='asme' && w!=='osu';});var result=Array.from(new Set(tokens));if(cache.size>2000)cache.clear();cache.set(cacheKey,result);return result.slice();
  }
  function prepareText(data,text) {
    var n=normalize(text),vocabulary=new Set();data.intents.forEach(function(i){i.examples.concat(Object.keys(i.keywords || {})).forEach(function(e){normalize(e).split(' ').forEach(function(w){vocabulary.add(w);});});});
    Object.keys(data.synonyms || {}).forEach(function(k){[k].concat(array(data.synonyms[k])).forEach(function(t){normalize(t).split(' ').forEach(function(w){vocabulary.add(w);});});});Object.keys(data.entities || {}).forEach(function(kind){array(data.entities[kind]).forEach(function(entity){if(entity && typeof entity==='object')[entity.id,entity.name].concat(array(entity.aliases)).filter(function(v){return typeof v==='string';}).forEach(function(t){normalize(t).split(' ').forEach(function(w){vocabulary.add(w);});});});});var tokens=n.split(' '),merged=[];
    for(var j=0;j<tokens.length;j++){var joined=tokens[j]+(tokens[j+1] || '');if(tokens[j+1] && !vocabulary.has(tokens[j]) && !vocabulary.has(tokens[j+1]) && joined.length>=5 && vocabulary.has(joined)){merged.push(joined);j++;}else merged.push(tokens[j]);}
    return merged.map(function(w){if(w.length<4 || stopwords.has(w) || vocabulary.has(w))return w;var choices=Array.from(vocabulary).filter(function(v){return v.length>=4 && distance(w,v)<=1;});return choices.length===1?choices[0]:w;}).join(' ');
  }
  function scoreIntents(data,text,state) {
    var queryEntities=extractEntities(text,data),n=prepareText(data,conversationalText(text) || text),words=topicTokens(data,n);var slotTokens=new Set();if(queryEntities.company){var company=array(data.entities.companies).find(function(c){return c && c.id===queryEntities.company;});if(company)[company.id,company.name].concat(array(company.aliases)).filter(function(alias){return typeof alias==='string' && contains(n,alias);}).forEach(function(alias){topicTokens(data,alias).forEach(function(w){slotTokens.add(w);});});if(queryEntities.eventType)words=words.filter(function(w){return !slotTokens.has(w);});}if(/\b(?:hi|hello|hey|bye|goodbye|thanks|thank)\b/.test(expand(n,data)))words=words.filter(function(w){return w!=='gearly';});
    var expanded=expand(n,data);if(words.indexOf('gearly')<0)expanded=expanded.replace(/\bgearly\b/g,'');var expandedWords=new Set(topicTokens(data,expanded)),known=new Set();data.intents.forEach(function(intent){Object.keys(intent.keywords || {}).concat(intent.examples).forEach(function(k){topicTokens(data,k).forEach(function(w){known.add(w);});});});var knownWords=words.filter(function(w){return known.has(w);}),unknown=words.filter(function(w){return !known.has(w) && !slotTokens.has(w);});
    return data.intents.map(function(i){
      var examples=i.examples.map(normalize),exact=examples.includes(n) || examples.includes(normalize(text)) || normalize(i.id)===n || (i.label && normalize(i.label)===n),weights=i.keywords || {},matched=new Set(),strongest=0;
      Object.keys(weights).forEach(function(k){if(contains(expanded,k)){strongest=Math.max(strongest,Number(weights[k]) || 1);topicTokens(data,k).forEach(function(w){matched.add(w);});}});
      var explained=words.filter(function(w){return matched.has(w);}).length,keyword=strongest && words.length ? .84*explained/words.length : 0,similarity=0;
      examples.forEach(function(example){var tokens=topicTokens(data,example);if(!tokens.length || !words.length)return;var common=tokens.filter(function(w){return expandedWords.has(w);}).length,precision=words.filter(function(w){return tokens.includes(w) || (matched.has(w) && common>0);}).length/words.length,recall=common/tokens.length;
        if(precision && recall){var value=.92*(2*precision*recall/(precision+recall));if(!strongest && tokens.length===1 && data.intents.some(function(other){return other.id!==i.id && Object.keys(other.keywords || {}).some(function(k){return topicTokens(data,k).length===1 && topicTokens(data,k)[0]===tokens[0];});}))value=Math.min(value,.5);similarity=Math.max(similarity,value);}
      });
      if(strongest && explained>0 && knownWords.length){var supported=knownWords.filter(function(w){return matched.has(w);}).length;keyword=Math.max(keyword,.84);}var score=exact?1:Math.max(keyword,similarity);
      if(USE_IDF && root.GearlyWeighting && !exact && !unknown.length && score>=data.fallback.lowThreshold){
        var idf=idfCache.get(data);if(!idf){idf=root.GearlyWeighting.buildIDF(data,data.searchIndex || []);idfCache.set(data,idf);}
        var rare=Math.max.apply(null,i.examples.map(function(example){return root.GearlyWeighting.signal(idf,n,example);}));
        score=Math.min(.99,score+.04*rare);
      }
if(i.id==='contact' && /\b(?:real|human|person)\b/.test(n) && /\b(?:help|ask|contact|reach|talk)\b/.test(n))score=1;var role=extractEntities(n,data).role;if(!exact && role && i.id===role && !unknown.length)score=1;if(queryEntities.company && queryEntities.eventType==='company' && i.id==='company-sessions' && !unknown.length)score=1;if(!exact && unknown.length)score=Math.min(score,.3);
      // Optional fuzzy suggestions stay below the clarification threshold; lexical matching decides answers.
      if(root.Fuse && score>0 && score<data.fallback.lowThreshold && !exact){try{var f=new root.Fuse(i.examples,{includeScore:true,threshold:.3}).search(text)[0];if(f)score=Math.max(score,Math.min(data.fallback.lowThreshold-.01,(1-f.score)*.34));}catch(_){}}
      if(array(i.negations).some(function(k){return contains(normalize(text),k) || contains(n,k);}) || /\b(?:not|dont|never|no|cancel|quit|leave)\b/.test(n))score=Math.max(0,score-.8);
      if(state && state.lastIntent===i.id && score>0 && /^(what about|and |when |where )/.test(n))score=Math.min(1,score+.1);
      return {intent:i,score:score,evidence:matched};
    }).map(function(candidate,_,all){if(candidate.score===1)return candidate;all.forEach(function(other){if(other===candidate || !candidate.evidence.size || !other.evidence.size)return;var subset=Array.from(candidate.evidence).every(function(w){return other.evidence.has(w);});if(subset && other.evidence.size>candidate.evidence.size)candidate.score=Math.min(candidate.score,.45);if(['join','contact'].includes(candidate.intent.id) && !['join','contact','eligibility','about'].includes(other.intent.id) && other.score>=.8 && /\b(?:register|registration|sign up|contact|email)\b/.test(n))candidate.score=Math.min(candidate.score,.45);if(candidate.intent.id==='events' && other.intent.liveSource==='events' && other.intent.id!=='events' && other.score>=.65)candidate.score=Math.min(candidate.score,.45);});return candidate;}).map(function(candidate){delete candidate.evidence;return candidate;}).sort(function(a,b){return b.score-a.score || a.intent.id.localeCompare(b.intent.id);});
  }
  function extractMemberName(text, state) {
    var value = String(text || '').trim().replace(/[.!?]+$/, '').trim();
    if(personalPoints(value))return null;
    var patterns = [
      /^(?:(?:check|show|look up|find)\s+)?(?:my\s+)?(?:points|rank)\s+for\s+(.+)$/i,
      /^(?:check\s+)?(.+?)[’']s\s+(?:points|rank)[?]?$/i,
      /^how many points does\s+(.+?)\s+have[?]?$/i,
      /^(?:what is|what's)\s+(.+?)[’']s\s+rank[?]?$/i,
      /^where is\s+(.+?)\s+on the leaderboard[?]?$/i,
      /^(?:look up|find|my name is|i'm|i am|this is)\s+(.+?)(?:[’']s points)?[?]?$/i,
      /^(?!(?:who|what|where|when|why|how|which|do|does|did|can|could|should|would|will|is|are|i|we|the|get|earn|need|more|extra|email|ask|about|explain|tell|event|meeting)\b)(.+?)\s+points[?]?$/i
    ];
    var candidate = null;
    if (state && state.pendingSlot === 'memberName') {
      candidate = value.replace(/^(?:it's|its|under|my name is|i'm|i am|that's|the name is)\s+/i, '').replace(/\s*please\s*$/i, '');
    } else {
      patterns.some(function (pattern) {
        var match = value.match(pattern);
        if (match) candidate = match[1];
        return Boolean(match);
      });
    }
    if (!candidate) return null;
    // "I'm new here" or "find a mentor" describe a need, not a leaderboard name.
    if (!(state && state.pendingSlot === 'memberName') && /^(?:look up|find|i['’]?m|i am|this is)\s/i.test(value) && /\b(?:new|nervous|shy|interested|looking|trying|with|from|in|at|on|for|and|to|about|confused|lost|bored|curious|worried|thinking|wondering|majoring|studying|transferring|transfer|graduating|graduate|good|fine|okay|done|here|free|late|internships?|jobs?|friends?|mentors?|help|info|information|cool|great|broken|senior|junior|sophomore|freshman|undecided|exploring|engineer|engineering|recruiter|so|very|really|just|out|events?|people|study|groups?|merch|scott)\b/i.test(candidate)) return null;
    candidate = candidate.trim().replace(/\s+/g, ' ');
    var excluded = /^(?:my|your|me|i|asme|events?|join|contact|photos?|pictures?|gallery|instagram|leaderboard|rank|points?|members?|career resources|upcoming events|the leaderboard|the calendar|calendar|resources|sponsorship|officers?|thanks|hello|help)$/i;
    if (candidate.length < 2 || candidate.length > 60 || !/^[\p{L} .’'\-]+$/u.test(candidate) || !/\p{L}/u.test(candidate) || excluded.test(candidate) || /^(?:my|your|our|the|a|an|not|dont|never)\b/i.test(candidate) || /\b(?:can|could|does|how|what|where|student|students|major|majors|participate|events|resources)\b/i.test(candidate)) return null;
    return candidate;
  }
  function personalPoints(text) {
    var value=normalize(text).replace(/^(?:please|can you|could you|would you)\s+/, '').replace(/\s+please$/, '');
    if(/\b(?:not|dont|never|cancel|quit|leave)\b/.test(value))return false;
    return /^(?:(?:what are|what is|whats|check|show|tell me|look up|find) )?my (?:points|rank|ranking)$/.test(value) || /^(?:how many points do i have|where do i rank)$/.test(value);
  }
  function followupRequest(text) {
    var value=normalize(text);
    if(/^(?:tell me more|when is it|show me that)$/.test(value))return {index:0,kind:value==='tell me more'?'more':'select'};
    var selected=value.match(/^(?:(?:show me|show|open|tell me about) )?(?:the )?(first|second|third|fourth|fifth|1st|2nd|3rd|4th|5th)(?: one| result| photo| event)?$/);
    if(!selected)return null;
    var indices={first:0,'1st':0,second:1,'2nd':1,third:2,'3rd':2,fourth:3,'4th':3,fifth:4,'5th':4};
    return {index:indices[selected[1]],kind:'select'};
  }
  function dateOnlyFollowup(text) {
    var value=normalize(text).replace(/^(?:what about|and) /,'').replace(/^on /,'').replace(/ please$/,'');
    return /^(?:(?:in |during )?(?:(?:this|next) (?:week|month|semester|weekend|spring|fall)|the (?:spring|fall)|(?:january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)(?: 20\d{2})?)|today|tomorrow|tonight|(?:(?:this|next) )?(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday)|\d{1,2} \d{1,2}(?: \d{4})?|(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?) \d{1,2}(?: \d{4})?)$/.test(value);
  }
  function match(data,text,state) {state=state || createState();var entities=extractEntities(text,data), n=normalize(text);
    var follow=!state.pendingQuestion && followupRequest(text);
    var prior=data.intents.find(function(i){return i.id===state.lastIntent;});
    if(follow && prior && (['events','gallery','instagram'].includes(prior.liveSource) || array(prior.actions).some(function(a){return a.type==='scrollTo';})))return {kind:'answer',intent:prior,score:1,candidates:[],entities:entities};
    var name = extractMemberName(text,state);
    var memberIntent = data.intents.find(function(i){return i.id === (n === 'check my points' ? 'member-points' : 'my-points');}) || data.intents.find(function(i){return i.id==='my-points';});
    if(memberIntent && (name || personalPoints(text) || state.pendingSlot === 'memberName')) return {kind:'answer',intent:memberIntent,score:1,candidates:[],entities:entities}; if(state.pendingQuestion && /^(the )?(first|second|third)( one)?$/.test(n)){var idx=/second/.test(n)?1:/third/.test(n)?2:0;text=state.pendingQuestion[idx] || text;n=normalize(text);entities=extractEntities(text,data);}
    if(state.lastEntity && /contact (him|her|them)|their email|his email|her email/.test(n)){return {kind:'answer',intent:{id:'contact-'+state.lastEntity,response:{text:'The Leadership page has current public contact details.',cards:[{title:'Leadership',url:new URL('leadership/',data.meta.siteBase || 'https://org.osu.edu/asme/').href}]}},score:1,candidates:[],entities:entities};}
    var clauseText=normalize(text);array(data.entities.companies).forEach(function(company){if(!company)return;[company.id,company.name].concat(array(company.aliases)).filter(function(alias){return typeof alias==='string' && /\band\b/.test(normalize(alias));}).forEach(function(alias){var brand=normalize(alias);if(contains(clauseText,brand))clauseText=(' '+clauseText+' ').split(' '+brand+' ').join(' company ').trim();});});var clauses=clauseText.split(/\s+(?:and|also|plus)\s+/i);if(clauses.length===2){var first=scoreIntents(data,clauses[0],state),other=scoreIntents(data,clauses[1],state);if(first[0] && other[0] && first[0].score>=data.fallback.highThreshold && other[0].score>=data.fallback.highThreshold && first[0].intent.id!==other[0].intent.id && (!first[1] || first[0].score-first[1].score>=data.fallback.clarifyThreshold || first[0].score===1) && (!other[1] || other[0].score-other[1].score>=data.fallback.clarifyThreshold || other[0].score===1))return {kind:'clarify',intent:first[0].intent,score:first[0].score,candidates:[first[0],other[0]],entities:entities};}var scores=scoreIntents(data,text,state), top=scores[0], second=scores[1], kind='fallback';if(top && top.score>=data.fallback.highThreshold && (!second || (top.score===1 && second.score<1) || top.score-second.score>=data.fallback.clarifyThreshold))kind='answer';else if(top && top.score>=data.fallback.lowThreshold)kind='clarify';
    if(prior && prior.liveSource==='events' && entities.dateRange && dateOnlyFollowup(n)){top={intent:prior,score:1};kind='answer';}return {kind:kind,intent:top && top.intent,score:top?top.score:0,candidates:scores.slice(0,3),entities:entities}; }
  // Only independently confident, supported clauses are combined. Brand names
  // containing "and" stay intact; personal lookups and tours keep their own flow.
  function planQuestions(data, text) {
    var brands=[], protectedText=String(text || '');
    array(data.entities.companies).forEach(function(company){
      [company.name].concat(array(company.aliases)).filter(function(alias){return typeof alias==='string' && /\band\b/i.test(alias);}).sort(function(a,b){return b.length-a.length;}).forEach(function(alias){
        var escaped=alias.replace(/[^a-z0-9 ]/gi,function(character){return String.fromCharCode(92)+character;});
        protectedText=protectedText.replace(new RegExp(String.fromCharCode(92)+'b'+escaped+String.fromCharCode(92)+'b','gi'),function(value){brands.push(value);return 'GEARLYBRAND'+(brands.length-1);});
      });
    });
    var clauses=protectedText.split(/\s*;\s*|\?\s*(?:(?:and|also|plus)[,\s]+)?(?=\S)|\s+(?:and|also|plus)[,\s]+/i).map(function(clause){return clause.replace(/GEARLYBRAND(\d+)/g,function(_,index){return brands[Number(index)];}).trim().replace(/[?!.]+$/,'');}).filter(Boolean);
    if(clauses.length<2 || clauses.length>3)return [];
    var plans=clauses.map(function(clause){var result=match(data,conversationalText(clause),createState());return {text:clause,result:result};});
    if(plans.some(function(plan){var result=plan.result;return result.kind!=='answer' || !result.intent || ['my-points','leaderboard','greeting','thanks','goodbye','identity','tour'].includes(result.intent.id) || personalPoints(plan.text) || extractMemberName(plan.text,createState()) || array(result.intent.requires).length;}))return [];
    plans=plans.filter(function(plan,index){return plans.findIndex(function(other){return other.result.intent.id===plan.result.intent.id;})===index;});return plans.length>1?plans:[];
  }
  function eventRefinement(data,text,state) {
    var prior=data.intents.find(function(intent){return intent.id===state.lastIntent;});
    if(state.lastLiveSource!=='events' && (!prior || prior.liveSource!=='events'))return null;
    var n=normalize(conversationalText(text)), entities=extractEntities(text,data), current=Object.assign({},state.slots);
    delete current.selectedEventId;
    var simple=n.replace(/^(?:(?:what about|how about|and|anything|events|show me|show|only|just) )+/,'').replace(/ please$/,'');
    var time=String(text).toLowerCase().replace(/\./g,'').match(/^(?:(?:(?:(?:are there|is there|do you have|show me)\s+)?(?:any\s+)?(?:anything|events?|something)|what about|how about)\s+)?(after|before)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\??$/);
    if(time){var hour=Number(time[2]),minute=Number(time[3] || 0),period=time[4];if(minute>59 || hour>(period?12:23) || period && hour<1)return null;
      if(!period && hour>=1 && hour<=12)return {clarifyTime:true,direction:time[1],hour:hour,clock:hour+(time[3]?':'+time[3]:'')};
      if(period)hour=hour%12+(period==='pm'?12:0);
      current[time[1]==='after'?'afterMinutes':'beforeMinutes']=hour*60+minute;return {entities:current};
    }
    if(entities.dateRange && dateOnlyFollowup(n)){current.dateRange=entities.dateRange;return {entities:current};}
    if(/^(?:workshops?|socials?|social events?|company events?|company sessions?|volunteering|competitions?)$/.test(simple)){
      current.eventType=/workshop/.test(simple)?'workshop':/social/.test(simple)?'social':/company/.test(simple)?'company':/volunteer/.test(simple)?'volunteering':'competition';return {entities:current};
    }
    if(/^(?:all|any) (?:event )?types$/.test(simple)){delete current.eventType;return {entities:current};}
    if(/^(?:any company|all companies)$/.test(simple)){delete current.company;return {entities:current};}
    if(/^(?:any time|all times)$/.test(simple)){delete current.afterMinutes;delete current.beforeMinutes;return {entities:current};}
    return null;
  }
  function sourceNote(live,media) {
    var parts=[];if(live.sourceLabel && !media)parts.push('Source: '+live.sourceLabel);
    var updated=new Date(live.updatedAt);
    if(live.updatedAt && Number.isFinite(updated.getTime()) && updated.getTime()<=Date.now()+300000)parts.push('Updated '+(media?updated.toLocaleDateString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',year:'numeric'}):updated.toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'})));
    var checked=new Date(live.checkedAt),read=live.checkedAt && Number.isFinite(checked.getTime()) && checked.getTime()<=Date.now()+300000;
    if(!parts.some(function(part){return /^Updated /.test(part);}) && !read)parts.push('Refresh time unavailable');
    if(read)parts.push('Checked '+checked.toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}));
    if((live.stale || live.availability==='stale') && !/out of date|last snapshot/i.test(live.text || ''))parts.push('Older snapshot — confirm with the source');
    return parts.join(' · ')+'.';
  }
  var api={planQuestions:planQuestions,eventRefinement:eventRefinement,sourceNote:sourceNote,conversationalText:conversationalText,socialReply:socialReply,followupRequest:followupRequest,personalPoints:personalPoints,extractMemberName:extractMemberName,normalize:normalize,safeURL:safeURL,validateData:validateData,createState:createState,extractEntities:extractEntities,scoreIntents:scoreIntents,match:match};if(typeof module!=='undefined' && module.exports)module.exports=api;
  if(!root.document)return;
  var script=root.document.currentScript, base=new URL('.',script && script.src || root.location.href).href, data, state=createState(), panel, input, list, chips, launcher, avatar, activity, finishTyping, conversationGeneration = 0, privateTurn = false, memberCandidates = [], clarifyQuestion = null, lastCards = [], pendingEventTime = null, latestReply = null, latestButton, readingEarlier = false, expectedScrollTop = null;
  var assetVersion=script && script.src ? new URL(script.src).searchParams.get('v') || VERSION : VERSION;
  try {var saved=JSON.parse(root.sessionStorage.getItem('gearly_state_v1'));if(saved && Array.isArray(saved.history)){state=Object.assign(state,saved);state.history=state.history.slice(-50);state.slots=state.slots || {};}}catch(_){}
  function persist() {
    var saved = Object.assign({}, state, {slots:Object.assign({}, state.slots)});
    delete saved.slots.memberName;
    delete saved.pendingSlot;
    delete saved.memberCandidates;
    if(['leaderboard','my-points'].includes(saved.lastIntent))saved.lastResult=[];
    try {root.sessionStorage.setItem('gearly_state_v1', JSON.stringify(saved));} catch (_) {}
  }
  function el(tag,cls,text){var e=root.document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
  function button(text,fn){var b=el('button','gearly-chip',text);b.type='button';b.addEventListener('click',fn);return b;}
  var syncLauncherMotion=function(){};
  function setAvatar(stateName){if(!avatar)return;avatar.dataset.state=stateName;var sprites=data.meta.sprites || {};var value=sprites[stateName] || sprites.idle;var path=typeof value==='string'?value:value && (value.path || value.file || value.url);if(path){var url=safeURL(new URL(path,base).href);if(url){avatar.replaceChildren();var img=el('img','gearly-avatar-image');img.src=url;img.alt='';avatar.append(img);}}}

  // Pose reactions share pointer and keyboard behavior; no timer or idle loop.
  function reactPose(control,image,file){
    var original=image.src,active=new URL('sprites/'+file,base).href;
    function update(){image.src=control.matches(':hover') || control.contains(root.document.activeElement)?active:original;}
    control.addEventListener('mouseenter',function(){image.src=active;});
    control.addEventListener('mouseleave',update);control.addEventListener('focusin',function(){image.src=active;});control.addEventListener('focusout',function(){root.setTimeout(update,0);});
  }
  // Wave only in response to hover or keyboard focus; never schedule idle waves.
  var greetOnStart=false;
  function setupLauncherMotion(){
    var still=new URL(data.meta.sprites.launcher || data.meta.sprites.idle,base).href;
    var config=data.meta.launcherAnimation || {},timer,objectURL,blob,epoch=0,lastPlayed=0,playing=false,loading=false;
    var motion=root.matchMedia('(prefers-reduced-motion: reduce)');
    var face=el('img','gearly-avatar-image');face.alt='';face.width=72;face.height=72;face.src=still;launcher.prepend(face);
    function eligible(){var connection=root.navigator.connection;return panel.hidden && !root.document.hidden && !motion.matches && !(connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType))) && !!config.path;}
    function stop(){epoch++;root.clearTimeout(timer);playing=false;loading=false;face.src=still;launcher.dataset.animating='false';launcher.dataset.motion=motion.matches?'reduced-motion':'idle';if(objectURL){root.URL.revokeObjectURL(objectURL);objectURL=null;}}
    async function play(){
      if(!eligible() || playing || loading)return;
      var turn=epoch;loading=true;root.clearTimeout(timer);launcher.dataset.motion='loading';
      try{
        if(!blob){var response=await root.fetch(new URL(config.path,base).href);if(!response.ok)throw Error('Wave unavailable');blob=await response.blob();}
        if(turn!==epoch || !eligible())return;
        // New local URLs restart a single playthrough without another download.
        objectURL=root.URL.createObjectURL(blob);face.src=objectURL;
        if(face.decode)await face.decode();
        if(turn!==epoch || !eligible())return;
        loading=false;playing=true;lastPlayed=Date.now();launcher.dataset.waveCount=String(Number(launcher.dataset.waveCount || 0)+1);launcher.dataset.animating='true';launcher.dataset.motion='playing';
        timer=root.setTimeout(stop,config.durationMs || 6250);
      }catch(_){if(turn!==epoch)return;blob=null;stop();launcher.dataset.motion='idle';}
    }
    face.addEventListener('error',function(){if(face.src!==still){blob=null;stop();launcher.dataset.motion='idle';}});
    function greet(){if(!lastPlayed || Date.now()-lastPlayed>=60000)play();}
    launcher.addEventListener('mouseenter',greet);
    launcher.addEventListener('focusin',function(){if(launcher.matches(':focus-visible'))greet();});
    syncLauncherMotion=stop;
    root.document.addEventListener('visibilitychange',syncLauncherMotion);
    if(motion.addEventListener)motion.addEventListener('change',syncLauncherMotion);
    syncLauncherMotion();
    if(greetOnStart)greet();
  }
  // Counts only. The outcome and a fixed topic id go to the site's existing
  // Google Analytics; the visitor's words and names never do.
  var openCounted=false;
  function count(outcome,topic){
    try {if(typeof root.gaplusu==='function')root.gaplusu('event','gearly_'+outcome,topic?{gearly_topic:topic}:{});}catch(_){}
  }
  var smallTalk=['greeting','thanks','goodbye','identity'];
  function topicLabel(intent){return intent.label || intent.id.replace(/[-_]/g,' ');}
  function setChips(values){chips.replaceChildren();array(values).slice(0,6).forEach(function(v){var label=typeof v==='string'?v:v.label;chips.append(button(label,function(){ask(typeof v==='string'?v:v.query || label);}));});}
  function historyCards(cards) {
    return array(cards).slice(0,5).filter(function(card){return card && typeof card.title==='string' && safeURL(card.url);}).map(function(card){
      var saved={title:card.title.slice(0,180),url:safeURL(card.url)};
      if(typeof card.text==='string')saved.text=card.text.slice(0,1200);
      if(typeof card.detailAvailable==='boolean')saved.detailAvailable=card.detailAvailable;
      if(typeof card.id==='string' && card.gearlyContext?.source==='events')saved.id=card.id.slice(0,500);
      var context=card.gearlyContext,intent=context && data.intents.find(function(i){return i.id===context.intent && (i.liveSource || null)===context.source;});
      if(intent && !['member','leaderboard'].includes(context.source)){
        var entities={};if(context.entities && array(data.entities.roles).some(function(role){return role.id===context.entities.role;}))entities.role=context.entities.role;['company','eventType'].forEach(function(key){if(typeof context.entities?.[key]==='string')entities[key]=context.entities[key].slice(0,100);});
        if(context.entities && context.entities.dateRange && /^\d{4}-\d{2}-\d{2}$/.test(context.entities.dateRange.from) && /^\d{4}-\d{2}-\d{2}$/.test(context.entities.dateRange.to))entities.dateRange={from:context.entities.dateRange.from,to:context.entities.dateRange.to,label:String(context.entities.dateRange.label || '').slice(0,30)};
        ['afterMinutes','beforeMinutes'].forEach(function(key){if(Number.isInteger(context.entities?.[key]) && context.entities[key]>=0 && context.entities[key]<1440)entities[key]=context.entities[key];});
        saved.gearlyContext={intent:intent.id,source:context.source,entities:entities};
      }
      return saved;
    });
  }
  function updateLatestReply() {
    if(!latestButton || !list)return;
    latestButton.hidden=!latestReply || !latestReply.isConnected || latestReply.getBoundingClientRect().top<=list.getBoundingClientRect().bottom-32;
  }
  function scrollFeed(top) {
    list.scrollTop=top;expectedScrollTop=list.scrollTop;updateLatestReply();
  }
  function showLatestReply(focus) {
    if(!latestReply || !latestReply.isConnected)return;
    readingEarlier=false;
    scrollFeed(list.scrollTop+latestReply.getBoundingClientRect().top-list.getBoundingClientRect().top-14);
    if(focus){latestReply.tabIndex=-1;latestReply.focus({preventScroll:true});}
  }
  function trackFeedScroll() {
    var top=list.scrollTop;
    if(expectedScrollTop!==null && Math.abs(top-expectedScrollTop)<=2){updateLatestReply();return;}
    expectedScrollTop=null;readingEarlier=list.scrollHeight-list.clientHeight-top>24;updateLatestReply();
  }
  function message(text,who,cards,note){trackFeedScroll();var imageCount=0;var item=el('div','gearly-message gearly-'+who);if(who==='bot'){var head=el('img','gearly-message-avatar');head.src=new URL('sprites/'+replyPortrait(text),base).href;head.alt='';head.width=28;head.height=28;item.prepend(head);}item.append(el('p','',text));array(cards).slice(0,5).forEach(function(card){if(!card || typeof card!=='object')return;var url=safeURL(card.url);if(!url)return;var a=el('a','gearly-card');a.href=url;
      if(card.image && imageCount < 3){
        var src=safeURL(card.image.src);
        if(src && new URL(src).protocol === 'https:'){
          var image=el('img');image.src=src;image.alt=typeof card.image.alt==='string'?card.image.alt:'';image.loading='lazy';image.decoding='async';
          ['width','height'].forEach(function(key){if(Number.isInteger(card.image[key]) && card.image[key]>0)image.setAttribute(key,String(card.image[key]));});
          if(card.image.width && card.image.height)image.style.aspectRatio=card.image.width+'/'+card.image.height;
          image.addEventListener('error',function(){image.remove();});a.append(image);imageCount++;
        }
      }
      a.append(el('strong','',card.title || 'Open page'));if(card.text)a.append(el('span','',card.text));if(new URL(url).origin!==root.location.origin){a.target='_blank';a.rel='noopener noreferrer';}item.append(a);});if(note && who==='bot')item.append(el('small','gearly-source',note));if(chips && chips.parentNode===list)list.insertBefore(item,chips);else list.append(item);if(who==='bot'){latestReply=item;if(!readingEarlier)showLatestReply(false);else updateLatestReply();}else if(!readingEarlier)scrollFeed(list.scrollHeight);if(!privateTurn)state.history.push({text:text,who:who,note:note && !privateTurn?String(note).slice(0,300):undefined,cards:who==='bot' && !['leaderboard','my-points'].includes(state.lastIntent)?historyCards(cards):[]});state.history=state.history.slice(-50);persist();return item;}
  function currentPage(){var selected=new URLSearchParams(root.location.search).get('page');return data.pages.find(function(p){if(selected)return p.sourceFile===selected;try{return new URL(p.url,root.location.href).pathname.replace(/\/$/,'')===root.location.pathname.replace(/\/$/,'');}catch(_){return false;}}) || (root.location.hostname==='127.0.0.1'?data.pages.find(function(p){return p.id==='home';}):null);}
  function wantsPageHelp(text) {
    return /^(?:what (?:is this page|can i do (?:here|on this page)|is on this page|does this page (?:do|have))|(?:help me (?:with|understand)|explain|show me around) this page)$/.test(normalize(conversationalText(text) || text));
  }
  async function pageHelp(text) {
    var page=currentPage();if(!page)return null;
    var records=[];
    try{if(root.GearlySearch && root.GearlySearch.records)records=await root.GearlySearch.records();}catch(_){}
    var record=array(records).find(function(entry){return entry && entry.id===page.id && entry.url===page.url;});
    var titles=record?array(record.sections).filter(function(section){return section && typeof section.title==='string';}).map(function(section){return section.title;}):array(page.sections).map(function(section){return section.title;});
    titles=Array.from(new Set(titles)).slice(0,5);
    return {text:'You’re on '+page.title+'. '+(titles.length?'This page includes '+titles.join(', ')+'. ':'')+'What would you like to explore?',cards:[{title:page.title,url:page.url}],chips:starterChips()};
  }
  function starterChips(){var page=currentPage();return page && array(page.suggestions).length?page.suggestions:['Events','Join','Careers','Tour'];}
  function reducedMotion(){return root.matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function stopActivity(){if(activity){activity.remove();activity=null;}list.removeAttribute('aria-busy');}
  function startActivity(){trackFeedScroll();stopActivity();activity=el('div','gearly-activity');activity.setAttribute('role','status');var thinking=el('img','gearly-activity-sprite');thinking.src=new URL('sprites/gearly-thinking-chin.webp',base).href;thinking.alt='';activity.append(thinking,el('span','gearly-activity-label','Finding the right page'));var dots=el('span','gearly-dots');dots.setAttribute('aria-hidden','true');for(var n=0;n<3;n++)dots.append(el('i'));activity.append(dots);list.append(activity);list.setAttribute('aria-busy','true');if(!readingEarlier)scrollFeed(list.scrollHeight);}
  function delay(ms){return new Promise(function(resolve){root.setTimeout(resolve,ms);});}
  async function respond(text,cards,generation,started,note){
    if(!reducedMotion())await delay(Math.max(0,280-(Date.now()-started)));
    if(generation!==conversationGeneration)return false;
    trackFeedScroll();stopActivity();setAvatar('typing');
    var item=message(text,'bot',cards,note),p=item.querySelector('p');
    if(reducedMotion())return true;
    // Reserve the final reply height so revealing text cannot move the reader.
    item.style.minHeight=item.getBoundingClientRect().height+'px';
    // Announce a completed answer once, rather than every animated character.
    p.setAttribute('aria-hidden','true');p.textContent='';
    var links=Array.from(item.querySelectorAll('a,.gearly-source'));links.forEach(function(link){link.hidden=true;});
    var label=el('span','gearly-typing-label gearly-sr-only','Gearly is typing');label.setAttribute('role','status');var typist=item.querySelector('.gearly-message-avatar');typist.classList.add('gearly-reply-sprite');item.insertBefore(label,p);
    var complete=function(){trackFeedScroll();p.textContent='';p.removeAttribute('aria-hidden');p.append(el('span','',text));links.forEach(function(link){link.hidden=false;});label.remove();typist.classList.remove('gearly-reply-sprite');item.style.minHeight='';if(latestReply===item && !readingEarlier)showLatestReply(false);else updateLatestReply();if(finishTyping===complete)finishTyping=null;};
    finishTyping=complete;
    var duration=Math.min(1000,Math.max(350,text.length*8)),began=Date.now();
    while(Date.now()-began<duration){if(generation!==conversationGeneration)return false;p.textContent=text.slice(0,Math.ceil(text.length*(Date.now()-began)/duration));await delay(30);}
    if(generation!==conversationGeneration)return false;complete();return true;
  }
  var goals = ['Build skills','Find internships','Meet people','Lead a team'];
  function goalGrid(){
    var grid=el('div','gear-goals');
    goals.forEach(function(label,i){
      var control=button(label,function(){ask(label);});
      control.className='gear-goal';
      control.prepend(el('span','gear-symbol gear-symbol-'+i));
      grid.append(control);
    });
    return grid;
  }
  function refreshGoalSuggestions(){
    var slot=list.querySelector('.gear-page-help'), page=currentPage();
    if(!slot || !page)return;
    slot.replaceChildren();
    var section=array(page.sections).find(function(s){
      if(!s.selector)return false;
      var target=root.document.querySelector(s.selector);
      if(!target)return false;
      var box=target.getBoundingClientRect();
      return box.top<root.innerHeight*.55 && box.bottom>root.innerHeight*.35;
    });
    var topic=section && section.title;
    if(topic)slot.append(button('Explain '+topic,function(){ask(topic);}));
    var options={home:['Guided tours','Earn points'],points:['Earn points','Point values'],resources:['Career tools','Earn points'],sponsorship:['Sponsor tour'],sponsors:['Sponsor tour'],join:['New member tour','GroupMe link']};
    (options[page.id] || array(page.suggestions)).slice(0,2).forEach(function(label){
      if(label!==topic)slot.append(button(label,function(){ask(label);}));
    });
  }
  function goalAnswer(q){
    var packet='https://asme-osu.github.io/ASME-Career-Packet/';
    function tool(title,id){return {title:title,url:packet+'#'+id};}
    function page(id){return data.pages.find(function(p){return p.id===id;});}
    function answer(text,cards,options){return {text:text,cards:cards.filter(Boolean),options:options || ['Career tools','Guided tours','Earn points']};}
    if(q==='build skills')return answer('Pick a project you can explain. Ask an officer how to contribute, then document your design choices and tests.',[page('about'),page('leadership'),tool('Build a project portfolio','portfolio')],['Competitions and projects','Member tour']);
    if(q==='find internships')return answer('Start with one project or class assignment. Write a bullet, practice your introduction and track the roles you apply for.',[tool('Build a résumé bullet','bullets'),tool('Practice a pitch','pitch-builder'),tool('Application tracker','fair-tracker')],['Career tools','Handshake','Resume book']);
    if(q==='meet people')return answer('Join the chapter conversation through GroupMe. Introduce yourself with your major and one thing you want to learn.',[page('join'),page('gallery')],['GroupMe link','New member tour','Earn points']);
    if(q==='lead a team')return answer('Explore officer roles, then ask the officer closest to your interests what you can help organize.',[page('leadership'),{title:'Email the chapter',url:'mailto:asme@osu.edu'}],['Who are the officers?','Member tour']);
    if(/^(earn points|member engagement|how (do|can) i (earn|get) (more |member )?points)$/.test(q))return answer('Check the point values for ways to participate. Ask the organizer how to check in, then verify your total on the leaderboard. If credit is missing, contact the chapter with the activity and date.',[page('points')],['Point values','Leaderboard rankings','Member tour','Email the chapter']);
    if(/^(guided tours|goal tours|choose a tour)$/.test(q))return answer('Choose a tour. New members can explore joining and community, members can find resources and points, and sponsors can review partnership options.',[],['New member tour','Member tour','Sponsor tour','Take a tour']);
    if(/^(career tools|career packet tools|open career packet)$/.test(q))return answer('Choose a tool in the Career Packet. Gearly can also walk you through practice there.',[tool('Résumé bullet builder','bullets'),tool('STAR story builder','star-story-builder'),tool('Pitch builder','pitch-builder'),tool('30-minute fair plan','fair-quick-plan'),tool('Application tracker','fair-tracker')]);
    if(/\b(submit|upload|book|send|share)\b/.test(q))return;
    var destinations=[
      [/\b(resume bullets?|bullet builder|resume help)\b/,'Build a résumé bullet','bullets'],
      [/\b(star (story|builder|method|answer)|behavioral interview)\b/,'Build a STAR story','star-story-builder'],
      [/\b(elevator pitch|pitch builder)\b/,'Practice your introduction','pitch-builder'],
      [/\bapplication tracker\b/,'Get the application tracker','fair-tracker'],
      [/\b(career fair prep|prepare for (?:a |the |an |my )?career fair|(?:prep|get ready) for (?:a |the |my )?career fair|career fair (?:tips|advice|help|plan)|(?:bring|wear|dress|expect|do|say|talk)\b.* career fair)\b/,'Plan for a career fair','start'],
      [/\b(mock interview|interview practice)\b/,'Open interview practice','interviews'],
      [/\bcompare offers\b/,'Compare offers','offer-compare']
    ];
    var match=destinations.find(function(entry){return entry[0].test(q);});
    if(match)return answer('Open this tool in the Career Packet. Your chat stays here.',[tool(match[1],match[2])]);
  }
  function welcome(){
    var greeting=message('Hi! I’m Gearly. How can I help you today?','bot');
    greeting.classList.add('gearly-welcome');
    renderTopicShortcuts();
    var choices=el('div','gear-start');
    var goalsButton=button('Explore my goals',showGoals);
    goalsButton.className='gearly-text-button';
    choices.append(goalsButton);
    list.append(choices);
  }
  function showGoals(){
    list.querySelectorAll('.gearly-shortcuts,.gear-start').forEach(function(node){node.remove();});
    var choices=el('div','gear-start');
    choices.append(goalGrid());
    list.append(choices);
    choices.querySelector('button').focus();
  }
  function renderTopicShortcuts(){
    var shortcuts=el('div','gearly-shortcuts');
    var topics=topicShortcuts();
    if(!topics.length)topics=array(data.pages).slice(0,4).map(function(page){return {label:page.title,query:page.title};});
    topics.forEach(function(shortcut){
      var packet=shortcut.pageId==='resources';
      var label=packet?'Career Packet':shortcut.label;
      var control=packet?el('a'):button(label,function(){
        if(shortcut.tour)startTour();else ask(shortcut.query);
      });
      if(packet){
        control.href='https://asme-osu.github.io/ASME-Career-Packet/';
        control.target='_blank';
        control.rel='noopener noreferrer';
        control.style.textDecoration='none';
      }
      control.className='gearly-shortcut gearly-chip';
      var sprite=el('img','gearly-shortcut-sprite');
      var file=shortcut.tour?'gearly-peeking-thumbs-up.webp':shortcut.query==='Events'?'gearly-calendar-presenting.webp':shortcut.query==='join'?'gearly-double-thumbs-up.webp':'gearly-executive-briefcase.webp';
      sprite.src=new URL('sprites/'+file,base).href;
      sprite.alt='';sprite.width=40;sprite.height=40;
      control.replaceChildren(sprite,el('span','',label));
      control.setAttribute('aria-label',label);
      reactPose(control,sprite,shortcut.tour?'gearly-peeking-banner.webp':shortcut.query==='join'?'gearly-celebrating-jump.webp':shortcut.query==='Events'?file:'gearly-laptop-presenting.webp');
      shortcuts.append(control);
    });
    list.append(shortcuts);
  }
  function browseTopics(){
    list.querySelectorAll('.gearly-shortcuts,.gear-start').forEach(function(node){node.remove();});
    var greeting=list.querySelector('.gearly-welcome');
    if(greeting)greeting.classList.remove('gearly-welcome');
    setChips([]);
    renderTopicShortcuts();
    var options=el('div','gear-start'), help=el('div','gear-page-help');
    options.append(help);
    list.append(options);
    refreshGoalSuggestions();
    var back=button('My goals',showGoals);
    help.append(button('Career resources',function(){ask('career resources');}));
    help.append(back);
    var first=list.querySelector('.gearly-shortcut') || back;
    first.focus();
  }
  function resetChat(){lastWasInsult=false;praiseIndex=nextJoke=0;readingEarlier=false;latestReply=null;expectedScrollTop=null;if(latestButton)latestButton.hidden=true;pendingEventTime=null;lastCards=[];privateTurn=false;memberCandidates=[];conversationGeneration++;if(finishTyping)finishTyping();stopActivity();state=createState();list.replaceChildren(chips);input.value='';persist();welcome();setChips(starterChips());setAvatar('idle');input.focus();}
  function startTour(goal){if(root.GearlyTour){close();root.GearlyTour.start(goal);}}
  function open(){if(!panel)return;var wasHidden=panel.hidden;if(wasHidden && !openCounted){openCounted=true;count('opened');}if(root.GearlyTour && root.GearlyTour.clearSection)root.GearlyTour.clearSection();if(root.GearlyTour && root.GearlyTour.dismissOffer)root.GearlyTour.dismissOffer();panel.hidden=false;launcher.hidden=true;launcher.setAttribute('aria-expanded','true');syncLauncherMotion();if(wasHidden && !readingEarlier)showLatestReply(false);input.focus({preventScroll:true});}
  function close(){if(!panel)return;panel.hidden=true;launcher.hidden=false;launcher.setAttribute('aria-expanded','false');syncLauncherMotion();launcher.focus();}
  function placeSprite(action){var page=action.page || '';return /member-points/.test(page)?'gearly-growth-chart.webp':/calendar/.test(page)?'gearly-calendar-presenting.webp':/member-resources|sponsor/.test(page)?'gearly-executive-briefcase.webp':/join/.test(page)?'gearly-double-thumbs-up.webp':'gearly-pointing-right.webp';}
  function placeCard(action){
    var card=el('button','gearly-place-card');card.type='button';card.setAttribute('aria-label',action.label || 'Show this section');var image=el('img','gearly-place-sprite');image.src=new URL('sprites/gearly-peeking-side.webp',base).href;image.alt='';image.width=72;image.height=72;image.addEventListener('error',function(){image.remove();});var copy=el('span','gearly-place-copy');copy.append(el('strong','',action.title || action.label || 'Explore this section'));if(action.text)copy.append(el('span','',action.text));copy.append(el('span','gearly-place-cta',(action.label || 'Show me')+' →'));card.append(image,copy);card.addEventListener('click',function(){close();if(!root.GearlyTour.showSection(action)){open();message('That section is unavailable here. Try its page link.','bot');}});return card;
  }
  function requestedSection(text,actions,entities){
    // Informational questions stay in chat. Explicit navigation opens a confirmed section.
    var n=normalize(text);if(!/\b(?:show|open|pull up|bring up|take me|go to|jump to|where is|where are|where can|where do|where am i)\b/.test(n))return null;
    if(entities && (entities.dateRange || entities.company || entities.eventType))return null;
    var sections=array(actions).filter(function(a){return a && ['scrollTo','openFaq'].includes(a.type) && a.page && a.selector;});
    if(/\bmy\b.*\b(?:rank|ranking|standing|points)\b|\bwhere am i\b/.test(n)){var personal=sections.find(function(a){return a.selector==='#member-dashboard';});if(personal)return personal;}
    return sections[0] || null;
  }
  function actionButtons(actions){array(actions).forEach(function(a){if(!a || typeof a!=='object')return;if(['scrollTo','openFaq'].includes(a.type) && a.page && root.GearlyTour && root.GearlyTour.showSection){var item=Array.from(list.querySelectorAll('.gearly-bot')).pop();if(item){var firstLink=item.querySelector('a.gearly-card');if(firstLink)item.insertBefore(placeCard(a),firstLink);else item.append(placeCard(a));}return;}chips.append(button(a.label || (a.type==='navigate'||a.type==='openLink'?'Take me there':'Show me'),function(){if(a.type==='tour' && root.GearlyTour){startTour();return;}if(a.type==='tour' && Array.isArray(a.steps)){var index=0;function step(){var st=a.steps[index],node;try{node=st && root.document.querySelector(st.selector);}catch(_){}if(!st)return;message(st.text || 'Explore this section.','bot');if(node){node.scrollIntoView({block:'center',behavior:'auto'});node.classList.add('gearly-highlight');root.setTimeout(function(){node.classList.remove('gearly-highlight');},3000);}setChips([]);chips.append(button('Skip',function(){setChips(['Events','Join','Contact']);}));if(index>0)chips.append(button('Back',function(){index--;step();}));if(index<a.steps.length-1)chips.append(button('Next',function(){index++;step();}));}step();return;}var target;try{target=a.selector && root.document.querySelector(a.selector);}catch(_){}if(a.type==='navigate'||a.type==='openLink'){var url=safeURL(a.url);if(url)root.location.assign(url);return;}if(!target){message("I can't point to that here. Use the page links above.",'bot');return;}if(a.type==='openFaq'){if(target.tagName==='DETAILS')target.open=true;else {var toggle=target.querySelector('button,[aria-expanded]');if(toggle && toggle.getAttribute('aria-expanded')!=='true')toggle.click();}}target.scrollIntoView({block:'center',behavior:'instant'});target.classList.add('gearly-highlight');root.setTimeout(function(){target.classList.remove('gearly-highlight');},3000);}));});}
  async function search(text) {
    var local=root.GearlySearch?await root.GearlySearch.find(text):[];
    var words=contentTokens(text), ranked=data.pages.map(function(page){var value=normalize(page.title+' '+(page.snippet || '')+' '+array(page.keywords).join(' '));return {page:page,hits:words.filter(function(word){return contains(value,word);}).length};}).filter(function(entry){return entry.hits>=Math.min(2,words.length) && entry.hits>0;}).sort(function(a,b){return b.hits-a.hits;}).slice(0,3);
    for(var entry of ranked){
      var card={title:entry.page.title,text:entry.page.snippet,url:entry.page.url};
      if(root.GearlySite){try{var html=await root.GearlySite.loadPage(entry.page.url,{origin:root.location.origin});var extracted=root.GearlySite.extract(text,html);if(extracted.matched)card.text=extracted.text;}catch(_){}}
      if(!local.some(function(item){return item.url===card.url;}))local.push(card);
    }
    return local.slice(0,3);
  }
  function teamCard(question) {
    var email = data.meta.contactEmail;
    if(typeof email !== 'string' || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email))return null;
    var cleaned = String(question || '').replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'[email removed]').replace(/(?:\+?\d[\d ().-]{5,}\d)/g,'[phone removed]').slice(0,300);
    var subject = 'Question for ASME (from the website guide)';
    var body = 'Hello ASME team,\n\nI have a question from the website guide:\n'+cleaned+'\n\nThank you!';
    return {title:'Ask the ASME team',text:email,url:'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)};
  }
  async function leadershipAnswer(text, result) {
    if(!root.GearlyContent || !/\b(?:who|president|treasurer|officers?|board|leadership|administrator|webmaster|chair|contact|email|previous)\b/i.test(text))return null;
    try {
      var snapshot=await root.GearlyContent.loadLeadership({siteBase:data.meta.siteBase,roles:data.entities.roles,snapshotURL:new URL('gearly-officers.json',base).href,origin:root.location.origin});
      var role = result.entities.role || (/\b(?:him|her|them|their|his)\b/i.test(text)?state.lastEntity:null);
      return root.GearlyContent.resolveLeadership(snapshot,text,{roles:data.entities.roles,roleId:role,siteBase:data.meta.siteBase});
    } catch (_) {return null;}
  }
  var siteSnapshot = {companies:[],tiers:[],faqs:[]}, siteSnapshotReady=Promise.resolve();
  function configureLive() {
    if(root.GearlyLive && root.GearlyLive.configure)root.GearlyLive.configure(Object.assign({},data.meta,{baseURL:data.meta.assetBase,companies:data.entities.companies,eventTypes:data.eventTypes,eventRules:data.eventRules}));
  }
  function derivedCompanies(companies) {
    return array(companies).map(function(company){var primary=company.name.split('|')[0].replace(/\b(?:incorporated|inc|llc|corporation|corp|ltd)\b\.?/gi,'');return Object.assign({},company,{id:normalize(primary).replace(/\band\b/g,'').trim().replace(/\s+/g,'-')});});
  }
  async function loadSiteSnapshot() {
    try {var response=await root.fetch(new URL('gearly-site.json',base).href,{signal:AbortSignal.timeout(5000)});if(response.ok){var snapshot=await response.json();if(snapshot && Array.isArray(snapshot.companies) && Array.isArray(snapshot.tiers) && Array.isArray(snapshot.faqs))siteSnapshot=snapshot;}}catch(_){}
  }
  async function refreshSite() {
    if(!root.GearlySite)return;
    await siteSnapshotReady;
    if(siteSnapshot.companies.length){data.entities.companies=derivedCompanies(siteSnapshot.companies);configureLive();}
    try {
      var discovered=await root.GearlySite.discoverPages({siteBase:data.meta.siteBase,excludedSlugs:data.excludedSlugs,enrichment:data.pages,origin:root.location.origin});
      if(discovered.length){data.pages=discovered;tokenCache.delete(data);if(root.GearlyTour)root.GearlyTour.configure({data:data,assetBase:base});}
    }catch(_){}
    try {var html=await root.GearlySite.loadPage(new URL('current-sponsors/',data.meta.siteBase).href,{origin:root.location.origin});var sponsors=root.GearlySite.parseSponsors(html,data.companyAliases);if(sponsors.companies.length){siteSnapshot.companies=sponsors.companies;siteSnapshot.tiers=sponsors.tiers;data.entities.companies=derivedCompanies(sponsors.companies);tokenCache.delete(data);configureLive();}}catch(_){}
  }
  function sponsorshipResponse(options, page) {
    return {text:'Sponsorship options from the Sponsor ASME page. '+(options.intro || ''),cards:options.tiers.map(function(tier){return {title:tier.name+(tier.price?' — '+tier.price:''),text:tier.perks.join('; '),url:page};})};
  }
  async function sourceAnswer(intent, text) {
    if(intent.static === true || !root.GearlySite || !intent.source)return null;
    var source=intent.source, page=data.pages.find(function(p){return p.url===source.page;});
    try {
      var html=await root.GearlySite.loadPage(source.page,{origin:root.location.origin});
      if(intent.id==='sponsorship' && root.GearlySite.parseSponsorship){var options=root.GearlySite.parseSponsorship(html);if(options.tiers.length)return sponsorshipResponse(options,source.page);}
      if(intent.id==='sponsors') {
        var sponsors=root.GearlySite.parseSponsors(html,data.companyAliases);
        if(sponsors.tiers.length)return {text:sponsors.tiers.map(function(tier){return tier.name+': '+tier.companies.map(function(c){return c.name;}).join(', ');}).join('\n'),cards:[{title:'From the '+(page?page.title:'Sponsors')+' page',url:source.page}]};
      }
      if(intent.id==='eligibility')siteSnapshot.faqs=root.GearlySite.parseFAQs(html);
      if(intent.id==='eligibility'){var faq=bestFAQ(text,siteSnapshot.faqs);if(faq)return {text:faq.answer,cards:[{title:'From the Join ASME page',url:source.page}]};}
      var extracted=root.GearlySite.extract(text,html,source.section);
      if(extracted.matched)return {text:extracted.text,cards:[{title:'From the '+(page?page.title:'chapter')+' page',url:source.page}]};
    }catch(_){}
    if(intent.id==='sponsorship' && siteSnapshot.sponsorship && siteSnapshot.sponsorship.tiers.length)return sponsorshipResponse(siteSnapshot.sponsorship,source.page);
    if(intent.id==='sponsors' && siteSnapshot.tiers.length)return {text:siteSnapshot.tiers.map(function(tier){return tier.name+': '+tier.companies.map(function(c){return c.name;}).join(', ');}).join('\n'),cards:[{title:'Sponsors',url:source.page}]};
    return null;
  }
  function bestFAQ(question, faqs) {
    var terms=contentTokens(question);
    if(!terms.length)return null;
    return array(faqs).map(function(faq){var words=contentTokens(faq.question);return {faq:faq,hits:terms.filter(function(term){return words.includes(term);}).length};}).filter(function(entry){return entry.hits>=Math.min(2,terms.length) && entry.hits/terms.length>=.6;}).sort(function(a,b){return b.hits-a.hits;})[0]?.faq || null;
  }
  async function faqAnswer(question) {
    if(!root.GearlySite)return null;
    try {var html=await root.GearlySite.loadPage(new URL('join/',data.meta.siteBase).href,{origin:root.location.origin});siteSnapshot.faqs=root.GearlySite.parseFAQs(html);}catch(_){}
    var faq=bestFAQ(question,siteSnapshot.faqs);
    return faq?{text:faq.answer,cards:[{title:'From the Join ASME page',url:new URL('join/',data.meta.siteBase).href}]}:null;
  }
  function topicShortcuts() {
    return array(data.featuredTopics).filter(function(topic){return topic.tour || data.pages.some(function(page){return page.id===topic.pageId;});});
  }
  function eventQuestionAllowed(text) {
    return !/\b(?:dont|do not|never|cancel|delete|quit|leave|password|secret|private|chemistry|mortgage|bank|nba|another planet|reactor meltdown)\b/.test(normalize(text));
  }
  function eventQuestion(text) {
    var n=normalize(text);
    if(!eventQuestionAllowed(text))return false;
    return /\b(?:events?|meetings?|gbms?|general body|info sessions?|bar social|matlab|competitions?)\b/.test(n) &&
      /\b(?:next|upcoming|when|where|tonight|today|tomorrow|january|jan|february|feb|march|april|apr|may|june|july|august|aug|september|sept|october|oct|november|nov|december|dec|semester|weekend|rsvp|register|registration|sign up|food|bring|laptop|before|under|21|will|can i|happen|this week|next week)\b/.test(n);
  }
  // "Anything in February?" names a period and nothing else.
  var openWords=new Set('to what whats is are there anything something any going on happening coming up happen happens planned scheduled events event stuff things thing do does we you have got in for during the this next at asme how about and of chapter club doing with when show me tell all everything week month weekend semester today tomorrow tonight spring fall autumn sunday monday tuesday wednesday thursday friday saturday january jan february feb march mar april apr may june jun july jul august aug september sept sep october oct november nov december dec'.split(' '));
  function openDateQuestion(text,entities) {
    return Boolean(entities && entities.dateRange) && eventQuestionAllowed(text) && normalize(text).split(' ').every(function(word){return openWords.has(word) || /^\d+$/.test(word);});
  }
  function moreEvents(text) {
    return /^(?:(?:is there|are there|what|whats|show me|show|any|anything|something|do you have|got) )*(?:else|more|others?|(?:more|other) (?:events?|ones)|the rest)(?: (?:coming up|after (?:that|those)|planned|is there|on the calendar|is coming up))?$/.test(normalize(text));
  }
  function pastEvents(text) {
    var n=normalize(text);
    return !/\b(?:photos?|pictures?|pics|recaps?|instagram|points?|officers?|board|years?)\b/.test(n) && (/\b(?:last|previous|past|recent|most recent)\b.*\b(?:events?|meetings?|socials?|gbms?|workshops?)\b/.test(n) || /\bwhat (?:did (?:i|we) miss|have you (?:guys )?(?:done|been doing))\b/.test(n));
  }
  function usualTime(text) {
    var n=normalize(text);
    return /\b(?:usually|normally|typically|generally|every week|weekly|how often|what days?)\b/.test(n) && /\b(?:meetings?|meet|events?|gbms?)\b/.test(n) || /\b(?:when|where) (?:do|does) (?:you|you guys|asme|the club|we|the chapter|everyone)\b.*\bmeet\b/.test(n) || /^where (?:are|is) (?:the |your |all the )?(?:meetings?|events)(?: (?:held|at))?$/.test(n) || /^(?:how do i (?:find|know)|what|which|where is|wheres) (?:what |which |the )?(?:meeting )?room(?: is it(?: in)?| are (?:you|they|meetings) in)?$/.test(n);
  }
  function companyQuestion(text) {
    var n=normalize(text);
    return eventQuestionAllowed(text) && !/\b(?:sponsors?|sponsoring|partners?)\b/.test(n) && /\b(?:coming|come|comes|came|visit|visits|visiting|visited|here|recruit|recruiting|ever|been|sessions?|events?|talks?|when|next)\b/.test(n);
  }
  function eventFollowup(text) {
    return eventQuestionAllowed(text) && /\b(?:it|that|there|they|them|its)\b/.test(normalize(text)) && /\b(?:free|cost|costs|money|tickets?|rsvp|food|pizza|register|registration|bring|laptop|experience|knowledge|age|attend|where|when|location)\b/.test(normalize(text));
  }
  function pointHelp(text) {
    var n=normalize(text),url=new URL('member-points-page/',data.meta.siteBase).href;
    if(!/\bpoints?\b/.test(n) || /\b(?:exam|grades?|chemistry|mortgage|bank|nba|credit score)\b/.test(n))return null;
    if(/\b(?:missing|not showing|didnt get|did not get|incorrect|wrong)\b/.test(n))return {id:'student-missing-points',text:'Check your name and attendance on the Member Points page. If points are missing, ask the ASME team to check the event and attendance record; I cannot change points.',cards:[{title:'Find your points',url:url},teamCard(text)].filter(Boolean)};
    if(/\b(?:earn|earning|point values|how.*get points)\b/.test(n))return {id:'student-point-help',text:'The published point values are listed below. To see your total and attendance, open Member Points and search your name.',cards:[{title:'Find your points',url:url}],liveSource:'points',explainLive:true};
    return null;
  }
  async function ask(text){if(!data)return;if(!panel.hidden)trackFeedScroll();open();text=String(text || '').trim().slice(0,500);if(!text)return;var requestGeneration=++conversationGeneration,started=Date.now();if(finishTyping)finishTyping();list.querySelectorAll('.gearly-shortcuts,.gear-start').forEach(function(node){node.remove();});list.querySelectorAll('.gearly-welcome').forEach(function(node){node.classList.remove('gearly-welcome');});input.value='';
    var specialReply=hiddenReply(text);
    if(/^(?:cancel|never mind|nevermind|forget it|not now|no thanks|stop)(?: please)?$/.test(normalize(text))){
      privateTurn=false;pendingEventTime=null;message(text,'user');stopActivity();memberCandidates=[];clarifyQuestion=null;lastCards=[];
      state.pendingQuestion=null;delete state.pendingSlot;state.slots={};state.lastIntent=null;state.lastEntity=null;state.lastLiveSource=null;state.lastResult=[];delete state.eventContextId;
      if(await respond('No problem. What would you like help finding instead?',[],requestGeneration,started)){setChips(starterChips());persist();}return;
    }
    var qGoal=normalize(text);
    if(['new member tour','member tour','sponsor tour'].includes(qGoal) && root.GearlyTour){
      stopActivity(); startTour(qGoal); return;
    }
    var goal=goalAnswer(qGoal);
    if(goal){
      privateTurn=false;pendingEventTime=null;stopActivity();memberCandidates=[];clarifyQuestion=null;
      state.pendingQuestion=null;delete state.pendingSlot;state.slots={};state.lastIntent=null;state.lastEntity=null;state.lastLiveSource=null;delete state.eventContextId;
      lastCards=goal.cards;state.lastResult=historyCards(lastCards);message(text,'user');
      if(await respond(goal.text,goal.cards,requestGeneration,started)){setChips(goal.options);persist();count('answered','goals');}
      return;
    }
    if(normalize(text)==='browse topics'){privateTurn=false;message(text,'user');stopActivity();browseTopics();return;}
    var pageOverview=wantsPageHelp(text)?await pageHelp(text):null;
    if(requestGeneration!==conversationGeneration)return;
    if(pageOverview){privateTurn=false;message(text,'user');setAvatar('happy');if(await respond(pageOverview.text,pageOverview.cards,requestGeneration,started)){if(!state.pendingQuestion && !state.pendingSlot)setChips(pageOverview.chips);persist();}return;}
    var casual=specialReply || socialReply(text);
    if(casual){privateTurn=false;message(text,'user');setAvatar(Object.values(reactions).includes(casual)?'idle':'happy');if(await respond(casual,[],requestGeneration,started)){if(casual===reactions.quiet)setChips([]);else if(!state.pendingQuestion && !state.pendingSlot)setChips(starterChips());persist();}return;}
    var plans=!state.pendingQuestion && !state.pendingSlot && !array(data.handoffTopics).some(function(topic){return contains(normalize(text),topic);})?planQuestions(data,text):[];
    if(plans.length){pendingEventTime=null;await answerQuestions(plans,text,requestGeneration,started);return;}
    var refinementText=text.replace(/\b(after|before) noon\b/i,'$1 12 pm');var typedTime=refinementText;if(pendingEventTime && pendingEventTime.expires>Date.now() && /^(?:am|pm)$/i.test(text.trim()))refinementText=pendingEventTime.direction+' '+pendingEventTime.clock+' '+text.trim();else if(pendingEventTime && pendingEventTime.expires>Date.now() && /^\d{1,2}(?::\d{2})?\s*(?:am|pm)$/i.test(text.trim()))refinementText=pendingEventTime.direction+' '+text.trim();pendingEventTime=null;
    var timeState=/^(?:(?:are there |is there |do you have |show me )?(?:any )?)?(?:events?|anything|something) (?:after|before) \d/.test(normalize(refinementText)) && state.lastLiveSource!=='events' || refinementText!==typedTime?Object.assign({},state,{lastLiveSource:'events',slots:state.lastLiveSource==='events'?state.slots:{}}):state;
    var refinement=!state.pendingQuestion && !state.pendingSlot?eventRefinement(data,refinementText,timeState):null;
    if(refinement && refinement.clarifyTime){pendingEventTime={direction:refinement.direction,clock:refinement.clock,expires:Date.now()+180000};privateTurn=false;message(text,'user');if(await respond('Do you mean '+refinement.clock+' AM or '+refinement.clock+' PM?',[],requestGeneration,started))setChips([{label:refinement.clock+' AM',query:refinement.direction+' '+refinement.clock+' am'},{label:refinement.clock+' PM',query:refinement.direction+' '+refinement.clock+' pm'}]);return;}
    if(state.pendingSlot==='memberName'){
      var fresh=match(data,conversationalText(text) || text,createState());
      var topicText=normalize(conversationalText(text) || text),explicitTopic=!extractMemberName(text,state) || /^(?:what|where|when|who|how|why|can|could|would|do|does|is|are|show|open|take|bring|find|tell|give|help|join|sign|subscribe)\b/.test(topicText);
      if(fresh.intent)explicitTopic=explicitTopic || topicText===normalize(fresh.intent.id) || topicText===normalize(fresh.intent.label) || fresh.intent.examples.some(function(example){return normalize(example)===topicText;});
      if(explicitTopic && fresh.kind==='answer' && fresh.intent && !['my-points','member-points'].includes(fresh.intent.id)){delete state.pendingSlot;memberCandidates=[];}
    }
    var originalText=text;text=conversationalText(text) || text;
    var followup=!state.pendingQuestion && followupRequest(text),selectedResult=followup?(lastCards[followup.index] || array(state.lastResult)[followup.index]):null;
    memberCandidates=[];privateTurn=Boolean(extractMemberName(text,state) || personalPoints(text) || state.pendingSlot==='memberName');message(originalText,'user');setAvatar('thinking');startActivity();var result=match(data,text,state), response;if(followup && !selectedResult && followup.kind==='select'){await respond(array(state.lastResult).length?'That answer has only '+state.lastResult.length+' result(s). Ask for the list again or select one of those results.':'Ask for events, photos, or resources first so I have a list to select from.',null,requestGeneration,started);return;}var previousIntent=state.lastIntent;var memberName=extractMemberName(text,state),wasPending=state.pendingSlot==='memberName';delete state.pendingSlot;
    var forceHandoff=array(data.handoffTopics).some(function(topic){return contains(normalize(text),topic);});
    if(root.GearlyStudent)await siteSnapshotReady;
    if(requestGeneration!==conversationGeneration)return;
    var student=!forceHandoff && !privateTurn && root.GearlyStudent?root.GearlyStudent.resolve(text,{snapshot:siteSnapshot,siteBase:data.meta.siteBase,contactEmail:data.meta.contactEmail,context:state.lastLiveSource==='events' && state.eventContextId?'events':''}):null;
    student=student || (!forceHandoff && !privateTurn?pointHelp(text):null);
    var eventTurn=!forceHandoff && !privateTurn && (refinement || ((!student && (eventQuestion(text) || eventFollowup(text))) || student && student.id==='student-guarantee' && eventQuestion(text)));
    var eventSuffix=eventTurn && student?student.text:'',eventExtraCards=eventTurn && student?student.cards:[];
    // Calendar questions that name a period, a company, a past event or an event title.
    var calendarTurn=null,askCalendar=!forceHandoff && !privateTurn && !student && !refinement && root.GearlyLive;
    if(askCalendar){
      if(state.lastLiveSource==='events' && moreEvents(text))calendarTurn={entities:state.eventOffset?Object.assign({},state.slots,{selectedEventId:undefined}):{},offset:state.eventOffset || 0,query:''};
      else if(usualTime(text))calendarTurn={entities:{},query:'',lead:/\b(?:where|wheres|room)\b/.test(normalize(text))?'Rooms can change, so check each calendar listing.':'Meeting days can change, so go by the calendar.'};
      else if(result.entities.company && companyQuestion(text)){
        var ever=/\b(?:ever|came|visited|been|last|did)\b/.test(normalize(text)),visitor=siteSnapshot.companies.find(function(company){return company.id===result.entities.company;});
        calendarTurn={entities:ever?{company:result.entities.company}:Object.assign({},result.entities,{eventType:undefined}),past:ever,partner:visitor || null};
      }
      else if(pastEvents(text))calendarTurn={entities:result.entities.eventType?{eventType:result.entities.eventType}:{},past:true,cards:[data.pages.find(function(page){return page.id==='gallery';})]};
      else if(openDateQuestion(text,result.entities) || result.entities.eventType==='general-body' && !eventTurn)calendarTurn={entities:result.entities,lead:/^what(?:s| is| are| does) (?:a |an |the )?(?:gbms?|gb)\b(?!.*\b(?:next|when|where)\b)/.test(normalize(text))?'GBM is short for general body meeting.':''};
      else if(!eventTurn && !followup && root.GearlyLive.findEvents && eventQuestionAllowed(text) && !/\b(?:prep|prepare|preparing|resume|wear|dress|pitch|tips|advice|say|stand out|interview|practice|points?)\b/.test(normalize(text)) && (result.kind!=='answer' || /\b(?:when|where|what time|what day|date|how long|is there|are there)\b/.test(normalize(text)))){
        var named=[];try{named=await root.GearlyLive.findEvents(text);}catch(_){}
        if(requestGeneration!==conversationGeneration)return;
        if(named.length)calendarTurn={entities:named.length===1?{selectedEventId:named[0].id}:{}};
      }
    }
    if(calendarTurn){
      eventTurn=true;
      result={kind:'answer',intent:Object.assign({},data.intents.find(function(intent){return intent.id==='events';}),{actions:[],requires:[],static:true}),entities:calendarTurn.entities,candidates:[]};
      if(!result.intent.id)calendarTurn=null;
    }else if(eventTurn){
      var eventIntent=data.intents.find(function(intent){return intent.id==='events';});
      if(eventIntent){var eventEntities=refinement?refinement.entities:extractEntities(text,data);if(eventFollowup(text) && state.lastLiveSource==='events' && state.eventContextId)eventEntities.selectedEventId=state.eventContextId;
        result={kind:'answer',intent:Object.assign({},eventIntent,{actions:[],requires:[],static:true}),entities:eventEntities,candidates:[]};
        if(eventFollowup(text) && state.lastLiveSource!=='events')result={kind:'answer',intent:{id:'event-clarification',static:true,response:{text:'Which event do you mean? Give its title so I can check the listing.',cards:[{title:'Events Calendar',url:new URL('calendar/',data.meta.siteBase).href}]},actions:[]},entities:{},candidates:[]};}
    }else if(student){result={kind:'answer',intent:{id:student.id,response:{text:student.text,cards:student.cards},liveSource:student.liveSource,actions:[],requires:[],static:true},entities:student.entities || {},candidates:[]};}
    if(!forceHandoff && !student && !eventTurn && followup && selectedResult && ['events','gallery','instagram'].includes(state.lastLiveSource))result={kind:'answer',intent:{id:state.lastIntent,response:{text:'Current public details.'},liveSource:state.lastLiveSource,actions:[],static:true},entities:{},candidates:[]};
    if(!forceHandoff && followup && selectedResult && selectedResult.gearlyContext){var selectedContext=selectedResult.gearlyContext,selectedIntent=data.intents.find(function(intent){return intent.id===selectedContext.intent && (intent.liveSource || null)===selectedContext.source;});if(selectedIntent){state.lastEntity=selectedContext.entities?.role || null;result={kind:'answer',intent:{id:selectedIntent.id,response:{text:'Here is '+selectedResult.title+'.',cards:[selectedResult]},liveSource:selectedContext.source,actions:[],requires:[],static:true},entities:selectedContext.entities || {},candidates:[]};}}
    var leadership=!forceHandoff && !student && !eventTurn && root.GearlyContent?await leadershipAnswer(text,result):null;
    if(forceHandoff)result.kind='fallback';
    if(requestGeneration!==conversationGeneration)return;
    if(leadership && !leadership.matched && /\bwho is\b/i.test(text) && !result.entities.role)result.kind='fallback';
    if(leadership && leadership.matched){result=Object.assign({},result,{kind:'answer',intent:Object.assign({},result.kind==='answer'?result.intent:data.intents.find(function(i){return i.id==='officer';}),{response:{text:leadership.text,cards:leadership.cards}})});}
    if(normalize(text)==='none of these'){result.kind='fallback';text=clarifyQuestion || text;}
    if(result.kind==='clarify' && result.score<data.fallback.highThreshold && root.GearlySearch && root.GearlySearch.findSections){var possible=await root.GearlySearch.findSections(text);if(possible[0] && possible[0].coverage>=.8 && possible[0].score>=6)result.kind='fallback';}
    if(!forceHandoff && result.kind!=='answer' && !(result.intent && result.intent.static) && root.GearlySite){var faq=await faqAnswer(text);if(faq)result={kind:'answer',intent:{id:'faq',response:faq,actions:[]},entities:{},candidates:[]};}
    if(result.kind==='clarify'){result.candidates=result.candidates.filter(function(candidate){return !smallTalk.includes(candidate.intent.id);});if(!result.candidates.length)result.kind='fallback';}
    if(result.kind==='answer'){var i=result.intent;response=Object.assign({},i.response);
      if(i.id==='contact')response={text:'Email the ASME team at '+data.meta.contactEmail+'.',cards:[{title:'Email ASME',url:'mailto:'+data.meta.contactEmail}]};
      if(i.id==='social-media')response={text:'Follow @'+data.meta.instagramHandle+' on Instagram for chapter updates.',cards:[{title:'Chapter Instagram',url:'https://www.instagram.com/'+data.meta.instagramHandle+'/'}]};
      var sourced=root.GearlySite && !leadership?await sourceAnswer(i,text):null;
      if(requestGeneration!==conversationGeneration)return;if(sourced)response=Object.assign({},response,sourced);if(previousIntent===i.id && state.history.length>2 && state.history[state.history.length-3].text===text)response.text+=' The page links below can help you explore further.';state.unresolvedCount=0;state.pendingQuestion=null;if(state.lastIntent!==i.id || i.liveSource==='events' && !eventFollowup(text) && !/^(?:what about|and )/.test(normalize(text)))state.slots={};if(i.liveSource==='events' && !eventFollowup(text))delete state.slots.selectedEventId;if(refinement && refinement.entities)state.slots=Object.assign({},refinement.entities);else Object.assign(state.slots,result.entities);state.lastIntent=i.id;state.topic=i.id;if(result.entities.role)state.lastEntity=result.entities.role;
      var section=privateTurn?null:requestedSection(text,i.actions,result.entities);if(section && root.GearlyTour && root.GearlyTour.showSection && !array(i.requires).some(function(slot){return !state.slots[slot];})){stopActivity();setAvatar('happy');persist();close();if(root.GearlyTour.showSection(section))return;open();startActivity();}
      if((i.liveSource || privateTurn) && root.GearlyLive && (!privateTurn || memberName)){try{var live=await root.GearlyLive.load(privateTurn?'member':i.liveSource,Object.assign({},state.slots,{query:selectedResult?selectedResult.title:calendarTurn && calendarTurn.query!==undefined?calendarTurn.query:text,offset:calendarTurn?calendarTurn.offset:undefined,past:calendarTurn?calendarTurn.past:undefined,name:memberName,selectedEventId:i.liveSource==='events' && selectedResult && selectedResult.id?selectedResult.id:state.slots.selectedEventId}));if(requestGeneration!==conversationGeneration)return;if(live){var priorText=response.text,priorCards=response.cards;response.text=live.text || response.text;response.cards=live.cards || response.cards;
        if(student && (student.explainLive || i.liveSource==='gallery')){response.text=priorText+' '+response.text;response.cards=['gallery','events'].includes(i.liveSource)?array(response.cards).concat(array(priorCards)):array(priorCards).concat(array(response.cards));}
        if(student && student.pointType && i.liveSource==='points'){
          var worth=array(live.cards).filter(function(card){return new RegExp(student.pointType,'i').test(card.title);});
          if(worth.length){response.text=worth.map(function(card){return card.title+': '+card.text+'.';}).join(' ');response.cards=priorCards;}
        }
        if(live.nextEvent && !array(live.cards).length){response.text+=' '+live.nextText;response.cards=[live.nextEvent].concat(array(response.cards));}
        if(calendarTurn){
          if(calendarTurn.lead)response.text=calendarTurn.lead+' '+response.text;
          if(calendarTurn.partner && !array(live.cards).length){response.text=response.text.replace(live.nextText || '\u0000','').trim()+' '+calendarTurn.partner.name.split('|')[0].trim()+' is listed on the Current Sponsors page.'+(live.nextText?' '+live.nextText:'');}
          response.cards=array(response.cards).concat(array(calendarTurn.cards).filter(Boolean));
        }
        if(i.liveSource==='events'){
          state.eventOffset=!(calendarTurn && calendarTurn.past) && !state.slots.selectedEventId && (array(live.cards).length>1 || calendarTurn && calendarTurn.offset)?live.shown || 0:0;
          if(live.remaining>0 && array(live.cards).length>1)response.chips=[{label:'More events',query:'more events'}];
        }
        if(i.liveSource==='events'){state.eventContextId=live.primaryEventId || null;if(eventSuffix){response.text+=' '+eventSuffix;response.cards=array(response.cards).concat(array(eventExtraCards));}}
        if(selectedResult){
        var matchingCards=array(response.cards).filter(function(card){return selectedResult.id?card.id===selectedResult.id:card.title===selectedResult.title;});
        if(matchingCards.length===1){var selectedCard=matchingCards[0];response.cards=[selectedCard];response.text=selectedCard.detailAvailable===false?'Here is '+selectedCard.title+'. The public feed does not provide an additional description; open the source for more context.':'Here are the current details for '+selectedCard.title+'.';}
        else {response.cards=[];response.text='That exact result is no longer uniquely available. Ask for the list again to refresh it.';}
      }memberCandidates=live.candidates || [];if(live.noMatch && teamCard(text))response.cards=response.cards.concat([teamCard(text)]);response.note=sourceNote(live,['instagram','gallery'].includes(i.liveSource));}}catch(_){response.text+=' Live information is unavailable right now; check the linked page for the latest.';}}
      if(privateTurn && !memberName){if(!wasPending)state.pendingSlot='memberName';response={text:wasPending?'Please give the name listed on the public leaderboard.':"What name is on the leaderboard? I'll look it up.",chips:[]};}
      var missing=array(i.requires).find(function(s){return !state.slots[s];});if(missing && missing!=='memberName'){response={text:'Which '+missing.replace(/([A-Z])/g,' $1').toLowerCase()+' do you mean?',chips:missing==='eventType'?['Company events','Social events','Workshops']:['This week','Next week','Next month']};}if(!privateTurn && !['member','leaderboard'].includes(i.liveSource)){if(!followup){lastCards=array(response.cards).slice(0,5);state.lastResult=lastCards.map(function(card){var saved=historyCards([card])[0];if(saved && i.liveSource==='events' && typeof card.id==='string')saved.id=card.id.slice(0,500);return saved;}).filter(Boolean);}}else {lastCards=[];state.lastResult=[];}
      if(!await respond(response.text,response.cards,requestGeneration,started,response.note))return;setChips(response.chips);
      if(memberCandidates.length){memberCandidates.forEach(function(candidate){chips.append(button(candidate.label,function(){chooseMember(candidate);}));});}
      actionButtons(i.actions || response.actions);var latest=Array.from(list.querySelectorAll('.gearly-message')).pop();if(latest && latest.querySelector('.gearly-place-card') && !readingEarlier)showLatestReply(false);updateLatestReply();
    }else if(result.kind==='clarify'){clarifyQuestion=text;state.pendingQuestion=result.candidates.map(function(c){return c.intent.examples[0];});var choices=result.candidates.slice(0,2).map(function(candidate){return topicLabel(candidate.intent);});if(!await respond('Do you mean '+choices.join(' or ')+'? Pick one below, or ask another way.',result.candidates.slice(0,2).flatMap(function(candidate){return array(candidate.intent.response.cards).slice(0,1);}),requestGeneration,started))return;setChips(result.candidates.map(function(c){return {label:topicLabel(c.intent),query:c.intent.examples[0]};}).concat(['None of these']));}
    else {
      state.unresolvedCount++;
      var found=forceHandoff?[]:await search(text), sections=!forceHandoff && root.GearlySearch && root.GearlySearch.findSections?await root.GearlySearch.findSections(text):[];
      var best=sections[0], handoff=teamCard(text);
      response=found.length || best?'I’m not sure about that one. These pages might help, or you can ask the ASME team.':'I don’t have an answer for that yet. The ASME team can help by email.';
      if(handoff)found=found.concat([handoff]);
      if(requestGeneration!==conversationGeneration)return;
      if(!await respond(response,found,requestGeneration,started))return;
      var suggestions=array(result.candidates).filter(function(candidate){return candidate.score>=data.fallback.clarifyThreshold && !smallTalk.includes(candidate.intent.id);}).slice(0,2);setChips(suggestions.length?suggestions.map(function(candidate){return {label:topicLabel(candidate.intent),query:candidate.intent.examples[0]};}).concat(['Browse topics','Contact']):['Browse topics','Events','Contact']);
      if(best && best.coverage>=.8 && best.score>=6)actionButtons([{type:'scrollTo',page:best.page,selector:best.selector,title:best.title,label:'Show '+best.title,text:best.snippet}]);
    }state.lastLiveSource=result.kind==='answer' && result.intent?result.intent.liveSource || null:null;setAvatar(result.kind==='answer'?'happy':'confused');persist();
    var nearest=result.kind==='clarify'?result.candidates[0]:array(result.candidates).find(function(candidate){return candidate.score>=data.fallback.clarifyThreshold && !smallTalk.includes(candidate.intent.id);});
    count(result.kind==='answer'?'answered':result.kind==='clarify'?'unsure':'missed',privateTurn?'member-points':result.kind==='answer'?result.intent.id:nearest?nearest.intent.id:'none');
    if(!privateTurn && new URLSearchParams(root.location.search).get('gearly_debug')==='1'){message(JSON.stringify({scores:result.candidates.map(function(c){return [c.intent.id,c.score];}),entities:result.entities}),'debug');}
  }
  async function answerQuestions(plans,text,generation,started) {
    privateTurn=false;message(text,'user');setAvatar('thinking');startActivity();var answers=[],cards=[],notes=[],last;
    for(var plan of plans){
      var result=plan.result,intent=result.intent,response=Object.assign({},intent.response),student;
      if(root.GearlyStudent){await siteSnapshotReady;if(generation!==conversationGeneration)return;student=root.GearlyStudent.resolve(plan.text,{snapshot:siteSnapshot,siteBase:data.meta.siteBase,contactEmail:data.meta.contactEmail});}
      if(student){
        response={text:student.text,cards:student.cards};
        if(student.liveSource){var effective=intent.liveSource===student.liveSource?intent:data.intents.find(function(candidate){return candidate.id===student.liveSource && candidate.liveSource===student.liveSource;});if(effective){intent=effective;result=Object.assign({},result,{intent:intent,entities:Object.assign({},result.entities,student.entities || {})});}}
      }
      if(intent.id==='contact')response={text:'Email the ASME team at '+data.meta.contactEmail+'.',cards:[{title:'Email ASME',url:'mailto:'+data.meta.contactEmail}]};
      if(intent.id==='social-media')response={text:'Follow @'+data.meta.instagramHandle+' on Instagram for chapter updates.',cards:[{title:'Chapter Instagram',url:'https://www.instagram.com/'+data.meta.instagramHandle+'/'}]};
      if(!student && !['contact','social-media'].includes(intent.id)){var leadership=await leadershipAnswer(plan.text,result);if(generation!==conversationGeneration)return;var sourced=leadership && leadership.matched?leadership:await sourceAnswer(intent,plan.text);if(generation!==conversationGeneration)return;if(sourced)response=Object.assign({},response,sourced);}
      if(intent.liveSource && root.GearlyLive){try{var live=await root.GearlyLive.load(intent.liveSource,Object.assign({},result.entities,{query:plan.text}));if(generation!==conversationGeneration)return;if(live){response={text:(student && student.explainLive?student.text+' ':'')+live.text,cards:student && student.explainLive?array(student.cards).concat(array(live.cards)):live.cards};var note=sourceNote(live,['instagram','gallery'].includes(intent.liveSource));if(!notes.includes(note))notes.push(note);}}catch(_){response.text+=' Live information is unavailable; open the linked source.';}}
      answers.push((answers.length+1)+'. '+plan.text+'\n'+response.text);cards=cards.concat(array(response.cards).map(function(card){return Object.assign({},card,{gearlyContext:{intent:intent.id,source:intent.liveSource || null,entities:result.entities}});}));last=result;
    }
    if(generation!==conversationGeneration)return;
    state.pendingQuestion=null;state.unresolvedCount=0;state.lastIntent=last.intent.id;state.lastLiveSource=last.intent.liveSource || null;state.slots=Object.assign({},last.entities);state.lastEntity=last.entities.role || null;delete state.eventContextId;
    cards=cards.filter(function(card,index){return cards.findIndex(function(other){return other.url===card.url && other.title===card.title;})===index;}).slice(0,5);
    lastCards=cards;state.lastResult=historyCards(cards);if(await respond(answers.join('\n\n'),cards,generation,started,notes.join(' '))){setChips(starterChips());persist();plans.forEach(function(plan){count('answered',plan.result.intent.id);});}
  }
  async function chooseMember(candidate) {
    var generation = ++conversationGeneration;
    privateTurn = true;
    var live = await root.GearlyLive.load('member', {name:candidate.name,selection:candidate.selection});
    if(generation !== conversationGeneration)return;
    if(!await respond(live.text,live.cards,generation,Date.now(),sourceNote(live)) || generation!==conversationGeneration)return;
    memberCandidates = [];
    setChips([]);
    persist();
  }
  async function build(){
    if(root.GearlySearch){root.GearlySearch.configure({assetBase:base});if(root.GearlySearch.sections){var registry=await root.GearlySearch.sections();if(root.GearlySearch.records)data.searchIndex=await root.GearlySearch.records();data.pages.forEach(function(page){page.sections=array(page.sections).concat(registry.filter(function(s){return s.page===page.url;}));});}}
    if(root.GearlyTour)root.GearlyTour.configure({data:data,assetBase:base});if(root.GearlySearch)root.GearlySearch.configure({assetBase:base});configureLive();var host=el('div','gearly-root');launcher=el('button','gearly-launcher');launcher.type='button';launcher.setAttribute('aria-label','Open Gearly, ASME website guide');launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','gearly-panel');launcher.addEventListener('click',open);var greeting=el('span','gearly-launcher-greeting','Hi! Need help?');greeting.setAttribute('aria-hidden','true');launcher.append(greeting);panel=el('section','gearly-panel');panel.id='gearly-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Gearly website guide');var header=el('div','gearly-header');avatar=el('span','gearly-avatar','⚙');avatar.dataset.state='idle';avatar.setAttribute('aria-hidden','true');var replay=button('⌖',startTour);replay.className='gearly-tour-replay';replay.setAttribute('aria-label','Website tour');replay.title='Website tour';if(!root.GearlyTour)replay.hidden=true;var identity=el('div','gearly-identity');identity.append(el('strong','','Gearly ✦'),el('span','gearly-subtitle','Your ASME website guide'));var clear=button('↺',resetChat);clear.className='gearly-icon-button';clear.setAttribute('aria-label','Clear chat');clear.title='Clear chat';var dismiss=button('×',close);dismiss.className='gearly-icon-button';dismiss.setAttribute('aria-label','Close');dismiss.title='Close';header.append(avatar,identity,replay,clear,dismiss);var context=el('div','gearly-context'),page=currentPage();context.append(el('span','','Helping with: '),el('strong','',page?page.title:'ASME'));var topics=button('Browse topics',browseTopics);topics.className='gearly-text-button';context.append(topics);list=el('div','gearly-messages');list.setAttribute('role','log');list.setAttribute('aria-live','polite');list.setAttribute('aria-relevant','additions');list.tabIndex=0;list.setAttribute('aria-label','Conversation with Gearly');list.addEventListener('scroll',trackFeedScroll,{passive:true});list.addEventListener('wheel',function(event){if(event.deltaY<0)readingEarlier=true;},{passive:true});list.addEventListener('keydown',function(event){if(['ArrowUp','PageUp','Home'].includes(event.key))readingEarlier=true;});var feed=el('div','gearly-feed');latestButton=button('Latest reply ↓',function(){showLatestReply(true);});latestButton.className='gearly-latest';latestButton.setAttribute('aria-label','Go to latest reply');latestButton.hidden=true;feed.append(list,latestButton);if(root.ResizeObserver)new root.ResizeObserver(function(){if(!readingEarlier)showLatestReply(false);else updateLatestReply();}).observe(list);chips=el('div','gearly-chips');var form=el('form','gearly-form');input=el('input','gearly-input');input.type='text';input.maxLength=500;input.setAttribute('aria-label','Ask Gearly about ASME');input.placeholder='Ask about events, joining, careers…';var send=el('button','gearly-send','➤');send.type='submit';send.setAttribute('aria-label','Send message');form.append(input,send);form.addEventListener('submit',function(e){e.preventDefault();ask(input.value);});var prompt=el('div','gearly-prompt');prompt.append(el('span','', 'Try: “How do I join ASME?”'));var more=button('See topics ↗',browseTopics);more.className='gearly-text-button';prompt.append(more);list.append(chips);panel.append(header,context,feed,form,el('div','gearly-notice','Site guide · Live public data when available'));panel.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){var nodes=Array.from(panel.querySelectorAll('button,input,a[href],[tabindex="0"]')).filter(function(n){return !n.disabled && !n.closest('[hidden]') && !(n.closest('.gearly-chips') && list.querySelector('.gearly-welcome'));}),first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey && root.document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey && root.document.activeElement===last){e.preventDefault();first.focus();}}});['gearly-smiling-wave.webp','gearly-sitting-wave.webp','gearly-celebrating-jump.webp','gearly-laptop-presenting.webp','gearly-double-pointing.webp','gearly-winking-head.webp','gearly-thinking-chin.webp','gearly-peeking-banner.webp','gearly-peeking-thumbs-up.webp','gearly-peeking-side.webp','gearly-winking-peek.webp'].forEach(function(file){var preload=new root.Image();preload.src=new URL('sprites/'+file,base).href;});host.append(launcher,panel);
    var placeholder = root.document.querySelector('[data-gearly-bootstrap]');
    // The bootstrap button loads this guide when hovered or focused: keep
    // that focus and play the hello wave once this launcher replaces it.
    var placeholderFocused = !!(placeholder && placeholder.contains(root.document.activeElement));
    greetOnStart = !!(placeholder && placeholder.dataset.gearlyHovered === 'true') || placeholderFocused;
    if (placeholder) placeholder.replaceWith(host);
    if (placeholderFocused) launcher.focus({preventScroll:true});
    else root.document.body.append(host);
    launcher.append(el('span','gearly-launcher-text','Ask Gearly'));
    launcher.lastElementChild.setAttribute('aria-hidden','true');
    var prior=state.history.slice(),hasConversation=prior.some(function(m){return m && m.who==='user';});state.history=[];if(hasConversation)prior.forEach(function(m){if(m && typeof m.text==='string')message(m.text,m.who==='user'?'user':'bot',m.who==='user'?[]:historyCards(m.cards),typeof m.note==='string'?m.note:'');});if(!hasConversation)welcome();setChips(starterChips());setAvatar('idle');setupLauncherMotion();root.Gearly={open:open,close:close,ask:ask,version:VERSION};siteSnapshotReady=loadSiteSnapshot();refreshSite();if(root.GearlyTour && data.tour && data.tour.enabled!==false && !(root.document.querySelector('.asme-join-page, .asme-points-page-v2') && root.matchMedia('(max-width: 700px)').matches)){
      function offerAfterReading(){if(root.scrollY<300)return;root.removeEventListener('scroll',offerAfterReading);root.setTimeout(function(){if(panel.hidden)root.GearlyTour.offer();},4000);}
      root.addEventListener('scroll',offerAfterReading,{passive:true});offerAfterReading();
    }
    if (data.meta.sprites && data.meta.sprites.idle) return;
    root.fetch(base+'sprites.json').then(function(r){return r.ok?r.json():null;}).then(function(manifest){if(data.meta.sprites && data.meta.sprites.idle)return;var sprites=manifest && (manifest.sprites || manifest.assets);if(!Array.isArray(sprites))return;var sprite=sprites.find(function(s){return /idle|welcome|happy/i.test(s.state || s.id || s.name || s.label || '');}) || sprites[0];var path=sprite && (sprite.webFile || sprite.path || sprite.file || sprite.url);if(path){var url=safeURL(new URL(path,base).href);if(url){avatar.textContent='';var img=el('img','gearly-avatar-image');img.src=url;img.alt='';avatar.append(img);}}}).catch(function(){});
  }
  root.GearlyInitialization = root.fetch(base+'gearly-data.json?v='+encodeURIComponent(assetVersion),{signal:AbortSignal.timeout(8000)}).then(function(r){if(!r.ok)throw Error('Data unavailable');return r.json();}).then(function(raw){var checked=validateData(raw);if(!checked.data || !checked.data.intents.length)throw Error('Invalid Gearly data');data=checked.data;if(data.meta.enabled===false)return;if(new URLSearchParams(root.location.search).get('gearly_debug')==='1' && checked.errors.length)root.console.warn('Gearly validation:',checked.errors);return build().then(function () { return root.Gearly; });}).catch(function(e){root.console.warn('Gearly unavailable:',e.message);return null;});
})(typeof window !== 'undefined' ? window : globalThis);
