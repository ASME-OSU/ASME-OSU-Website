(function (root) {
  'use strict';
  var doc = root.document, config = {}, memory = {}, active = null, offerNode = null, offerClosing = null, offerExitTimer = null, generation = 0;

  var spriteFiles = ["gearly-peeking-thumbs-up.webp", "gearly-executive-briefcase.webp", "gearly-peeking-banner.webp", "gearly-peeking-side.webp", "gearly-smiling-wave.webp", "gearly-surprised-head.webp", "gearly-laptop-presenting.webp", "gearly-open-eyes-wave.webp", "gearly-growth-chart.webp", "gearly-double-pointing.webp", "gearly-winking-peek.webp", "gearly-winking-head.webp", "gearly-neutral-head.webp", "gearly-double-thumbs-up.webp", "gearly-laughing-head.webp", "gearly-sitting-wave.webp", "gearly-presenting-open-arms.webp", "gearly-celebrating-jump.webp", "gearly-happy-head.webp", "gearly-thinking-chin.webp", "gearly-pointing-right.webp", "gearly-calendar-presenting.webp"];
  // Section requests use registered actions, never selectors or routes from storage.
  var guide = null, guideToken = 0, guideKey = 'asme-gearly-section-v1';
  function clearSectionPending(){try{root.sessionStorage.removeItem(guideKey);}catch(_){}}
  function registered(action){
    var found=null;(config.data && config.data.intents || []).some(function(intent){return (intent.actions || []).some(function(a,index){if(a && ['scrollTo','openFaq'].includes(a.type) && a.page && a.selector && a.type===action.type && a.page===action.page && a.selector===action.selector && destination({page:a.page})){found={action:a,intent:intent.id,index:index};return true;}return false;});});if(!found)(config.data.pages || []).some(function(page){return (page.sections || []).some(function(section,index){if(action.type==='scrollTo' && action.page===page.url && action.selector===section.selector && destination({page:page.url})){found={action:action,intent:'@section:'+section.id,index:index};return true;}return false;});});return found;
  }
  function stopGuide(){guideToken++;if(!guide)return;guide.element.classList.remove('gearly-section-focus');doc.removeEventListener('keydown',guide.keyboard);guide.card.remove();guide=null;}
  function sectionSprite(action){var page=action.page || '';return /member-points/.test(page)?'gearly-growth-chart.webp':/calendar/.test(page)?'gearly-calendar-presenting.webp':/member-resources|sponsor/.test(page)?'gearly-executive-briefcase.webp':/join/.test(page)?'gearly-double-thumbs-up.webp':'gearly-pointing-right.webp';}
  function scrollTarget(element){
    if(element.scrollIntoView){element.scrollIntoView({block:'start',behavior:'instant'});if(typeof root.scrollBy==='function')root.scrollBy({top:-96,left:0,behavior:'instant'});}
  }
  function focusSection(element){var control=element.querySelector('input:not([type=hidden]):not(:disabled),button:not(:disabled),a[href],summary') || element.querySelector('h1,h2,h3') || element;var old=control.getAttribute('tabindex');if(!control.matches('input,button,a[href],summary,[tabindex]')){control.setAttribute('tabindex','-1');control.addEventListener('blur',function(){if(old===null)control.removeAttribute('tabindex');else control.setAttribute('tabindex',old);},{once:true});}control.focus({preventScroll:true});}
  function revealSection(entry){
    stopGuide();finish();var token=guideToken,attempts=0,action=entry.action;
    function wait(){
      if(token!==guideToken)return;var element=target(action);if(!element && attempts++<12){setTimeout(wait,250);return;}
      if(action.type==='openFaq' && element && element.tagName==='DETAILS')element.open=true;
      var card=doc.createElement('aside');card.className='gearly-section-card';card.setAttribute('aria-label','Gearly section guide');
      var image=doc.createElement('img');image.src=new URL('sprites/'+sectionSprite(action),config.assetBase).href;image.alt='';image.width=72;image.height=72;image.className='gearly-section-sprite';image.addEventListener('error',function(){image.remove();});
      var copy=doc.createElement('div');copy.className='gearly-section-copy';var eyebrow=doc.createElement('p');eyebrow.className='gearly-section-eyebrow';eyebrow.textContent=element?'Found it':'Section unavailable';var title=doc.createElement('h2');title.textContent=action.title || action.label || 'Your ASME section';var description=doc.createElement('p');description.setAttribute('role','status');description.textContent=element?(action.text || 'You can explore this section or ask me another question.'):'This section could not be found. You can still explore this page.';copy.append(eyebrow,title,description);card.append(image,copy);
      var controls=doc.createElement('div');controls.className='gearly-section-controls';if(element)controls.append(button('Explore section',function(){var selected=guide.element;stopGuide();focusSection(selected);}));controls.append(button('Ask Gearly',function(){stopGuide();if(root.Gearly)root.Gearly.open();}));var dismiss=button('Close section guide',function(){stopGuide();var launcher=doc.querySelector('.gearly-launcher');if(launcher)launcher.focus({preventScroll:true});});dismiss.textContent='×';dismiss.className='gearly-section-dismiss';card.append(controls,dismiss);doc.body.append(card);
      // A native outline follows layout immediately, including changing chart height.
      if(element){element.classList.add('gearly-section-focus');scrollTarget(element);}guide={card:card,element:element || doc.body,keyboard:function(event){if(event.key==='Escape'){event.preventDefault();stopGuide();var launcher=doc.querySelector('.gearly-launcher');if(launcher)launcher.focus({preventScroll:true});}}};doc.addEventListener('keydown',guide.keyboard);
    }
    wait();
  }
  function showSection(action){
    var entry=registered(action);if(!entry)return false;var url=destination({page:entry.action.page});if(current(url)){clearSectionPending();revealSection(entry);return true;}
    try{root.sessionStorage.setItem(guideKey,JSON.stringify({intent:entry.intent,index:entry.index,to:url,expires:Date.now()+180000}));}catch(_){} // Denied storage still opens the approved page.
    stopGuide();finish();try{root.location.assign(url);return true;}catch(_){clearSectionPending();return false;}
  }
  function resumeSection(){
    try{var pending=JSON.parse(root.sessionStorage.getItem(guideKey));if(!pending)return;clearSectionPending();var intent=(config.data.intents || []).find(function(i){return i.id===pending.intent;});var action=intent && Number.isInteger(pending.index) && (intent.actions || [])[pending.index];if(!action && typeof pending.intent==='string' && pending.intent.startsWith('@section:'))(config.data.pages || []).some(function(page){var section=(page.sections || []).find(function(s){return '@section:'+s.id===pending.intent;});if(section){action={type:'scrollTo',page:page.url,selector:section.selector,title:section.title,label:'Show '+section.title,text:section.snippet};return true;}return false;});var entry=action && registered(action);if(entry && pending.expires>Date.now() && pending.expires<=Date.now()+180000 && pending.to===destination({page:action.page}) && current(pending.to))revealSection(entry);}catch(_){clearSectionPending();}
  }
  function sessionKey() { return key() + '-session'; }
  function clearPending() { try {root.sessionStorage.removeItem(sessionKey());}catch(_){} }
  function destination(step) {
    if (!step.page) return null;
    try {
      var u=new URL(step.page,root.location.href);
      if(u.protocol!=='https:' || u.origin!=='https://org.osu.edu' || !u.pathname.startsWith('/asme/') || u.search || u.hash || u.username || u.password) return null;
      var page=(config.data.pages || []).find(function(p){return p.url === u.href;});
      if(!page) return null;
      if (/^(localhost|127\.0\.0\.1)$/.test(root.location.hostname)) { if(typeof page.sourceFile!=='string' || !/^[A-Za-z0-9 &-]+\.html$/.test(page.sourceFile)) return null; var preview=new URL('/',root.location.href);preview.searchParams.set('page',page.sourceFile);var scheme=new URL(root.location.href).searchParams.get('scheme');if(scheme)preview.searchParams.set('scheme',scheme);return preview.href; }
      return u.origin === root.location.origin ? u.href : null;
    } catch(_){return null;}
  }
  function current(url) { if(!url)return true;var a=new URL(url),b=new URL(root.location.href);return a.origin===b.origin && a.pathname===b.pathname && a.searchParams.get('page')===b.searchParams.get('page'); }
  function navigate(index,direction) {
    var url=destination(active.steps[index]);
    try {root.sessionStorage.setItem(sessionKey(),JSON.stringify({goal:tourGoal,index:index,direction:direction,to:url,expires:Date.now()+1800000}));}
    catch(_) {return false;}
    transition(active.steps[index]);
    try {root.location.assign(url);}catch(_){clearPending();show(active.index,1);return false;}
    return true;
  }
  function transition(step) {
    if(!active)return;
    var page=(config.data.pages || []).find(function(p){return p.url===step.page;}),tip=active.tip;
    if(!tip.querySelector('#gearly-tour-title')){
      // Starting the tour from another page still needs the complete dock shell.
      var count=doc.createElement('p');count.className='gearly-tour-count';count.id='gearly-tour-progress';count.textContent='Step 1 of '+active.steps.length;
      var heading=doc.createElement('h2');heading.id='gearly-tour-title';var description=doc.createElement('p');description.id='gearly-tour-description';
      var sprite=typeof step.sprite==='string'?step.sprite.replace(/\.png$/,'.webp'):'';
      if(spriteFiles.includes(sprite) && config.assetBase){var image=doc.createElement('img');image.className='gearly-tour-sprite';image.alt='';image.width=96;image.height=110;image.src=new URL('sprites/'+sprite,config.assetBase).href;tip.append(image);}
      var progress=doc.createElement('div');progress.className='gearly-tour-progress';progress.setAttribute('aria-hidden','true');var fill=doc.createElement('span');fill.style.width=(100/active.steps.length)+'%';progress.append(fill);
      var controls=doc.createElement('div');controls.className='gearly-tour-controls';controls.append(button('Skip',function(){finish('dismissed');}),button('Next',function(){}));
      tip.append(count,heading,description,progress,controls);positionTip();
    }
    // Keep the same avatar, grid, progress, and controls while navigation is pending.
    // Rebuilding a partial card here placed the loading copy in the wrong grid cells.
    tip.style.minHeight=tip.getBoundingClientRect().height+'px';
    active.element=null;active.ring.hidden=true;
    tip.querySelector('#gearly-tour-title').textContent='Opening '+(page && page.title || step.title)+'…';
    var status=tip.querySelector('#gearly-tour-description');status.setAttribute('role','status');status.textContent='Gearly is taking you to the next stop.';
    tip.querySelectorAll('.gearly-tour-controls button').forEach(function(control){control.disabled=control.getAttribute('aria-label')!=='Skip tour';});
    tip.setAttribute('aria-busy','true');
    tip.querySelector('[aria-label="Skip tour"]').focus({preventScroll:true});
  }
  function complete() {
    var url=destination({page:config.data && config.data.tour && config.data.tour.returnPage});
    finish('completed');
    if(url && !current(url)){try{root.location.assign(url);}catch(_){}}
  }
  function validSteps() {var t=config.data && config.data.tour;return t && Array.isArray(t.steps) ? t.steps.filter(function(s){return s && typeof s.selector==='string' && typeof s.title==='string' && typeof s.text==='string' && (!s.page || destination(s));}).slice(0,Number(t.maxSteps)||8) : [];}
  var tourGoal;
  function routeSteps(goal){
    var steps=validSteps(), pages=config.data.pages || [];
    var routes={'new member tour':['join','gallery','leadership'],'member tour':['resources','points','leadership'],'sponsor tour':['sponsorship','leadership']};
    if(!Object.prototype.hasOwnProperty.call(routes,goal))return steps;
    return routes[goal].map(function(id){
      var page=pages.find(function(p){return p.id===id;});
      if(!page)return;
      if(id==='sponsorship'){
        var tiers=page.sections.find(function(s){return s.id==='tiers';});
        if(tiers)return {page:page.url,selector:tiers.selector,title:tiers.title,text:'Compare partnership levels and find the inquiry form below. Next, meet the chapter leadership.',sprite:'gearly-executive-briefcase.webp'};
      }
      return steps.find(function(s){return s.page===page.url;});
    }).filter(Boolean);
  }
  function begin(index,direction,goal) {
    stopGuide();finish();tourGoal=goal;var steps=routeSteps(goal);if(!steps.length)return;var token=++generation,attempts=0;
    function wait(){if(token!==generation)return;var step=steps[index];if(!step)return;launch(steps,index,direction);}
    wait();
  }
  function key() { return 'asme-gearly-tour-' + ((config.data && config.data.tour && config.data.tour.version) || 1); }
  // An explicit dismissal is a lasting preference, independent of tour revisions.
  var dismissedKey = 'asme-gearly-tour-dismissed';
  function stored(name) {
    if(memory[name])return memory[name];
    var value;
    try{value=root.localStorage.getItem(name);}catch(_){}
    if(!value){try{value=root.sessionStorage.getItem(name);}catch(_){}}
    return value;
  }
  function save(name,value) {
    memory[name]=value;
    try{root.localStorage.setItem(name,value);}catch(_){}
    try{root.sessionStorage.setItem(name,value);}catch(_){}
  }
  function read() {
    if(stored(dismissedKey))return 'dismissed';
    var value=stored(key());
    // Preserve opt-outs made before persistent preferences were introduced.
    if(value==='dismissed')save(dismissedKey,'1');
    return value;
  }
  function persist(value) { save(key(),value);if(value==='dismissed')save(dismissedKey,'1'); }
  function remember(value) { persist(value); }
  function button(text, fn) { var b = doc.createElement('button'); b.type = 'button'; b.textContent = ({Skip:'×',Back:'← Back',Next:'Next →',Done:'Finish','Not now':'×'})[text] || text; b.setAttribute('aria-label',text === 'Skip' ? 'Skip tour' : text); b.addEventListener('click', fn); return b; }
  function position(rect, width, height, viewport) {
    var pad = 12, w = Math.min(width, Math.max(0, viewport.width - pad * 2));
    var left = Math.max(pad, Math.min(rect.left, viewport.width - w - pad));
    var top = rect.bottom + pad;
    if (top + height > viewport.height - pad) top = rect.top - height - pad;
    top = Math.max(pad, Math.min(top, Math.max(pad, viewport.height - height - pad)));
    return { left: left, top: top, width: w };
  }
  function visible(el) { if (!el || el.closest('[hidden], [aria-hidden="true"]')) return false; var r = el.getBoundingClientRect(), s = root.getComputedStyle(el); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden'; }
  function target(step) { try { return Array.from(doc.querySelectorAll(step.selector)).find(visible); } catch (_) { return null; } }
  function dismissOffer(animate) {
    if(offerExitTimer)clearTimeout(offerExitTimer);
    if(offerClosing)offerClosing.remove();offerClosing=null;
    var node=offerNode;offerNode=null;if(!node)return;
    var focused=node.contains(doc.activeElement);
    if(animate && root.matchMedia && !root.matchMedia('(prefers-reduced-motion: reduce)').matches){
      offerClosing=node;node.classList.add('is-leaving');node.setAttribute('aria-hidden','true');node.setAttribute('inert','');
      offerExitTimer=setTimeout(function(){node.remove();if(offerClosing===node)offerClosing=null;},180);
    }else node.remove();
    if(animate && focused){var launcher=doc.querySelector('.gearly-launcher');if(launcher)launcher.focus({preventScroll:true});}
  }
  function finish(value) {
    generation++; dismissOffer(); if(value)clearPending();
    if (!active) return;
    var old = active; active = null;if(old.observer)old.observer.disconnect();if(old.frame && root.cancelAnimationFrame)root.cancelAnimationFrame(old.frame);root.removeEventListener('resize', old.reposition); root.removeEventListener('scroll', old.reposition, true); doc.removeEventListener('keydown', old.keyboard, true); doc.removeEventListener('click', old.blockClick, true); doc.removeEventListener('focusin', old.blockFocus, true); old.inert.forEach(function(saved){if(saved.value === null) saved.element.removeAttribute('inert'); else saved.element.setAttribute('inert',saved.value);}); old.container.remove();if(old.spacer)old.spacer.remove();doc.removeEventListener('wheel',old.stopAuto,true);doc.removeEventListener('touchstart',old.stopAuto,true);doc.removeEventListener('pointerdown',old.stopAuto,true);if(root.visualViewport)root.visualViewport.removeEventListener('resize',old.reposition);
    if (value) remember(value);
    var restore=old.previous;if(!restore || !restore.isConnected || /^(BODY|HTML)$/.test(restore.tagName))restore=doc.querySelector('.gearly-launcher');if(restore && typeof restore.focus === 'function')restore.focus({preventScroll:true});
  }
  function tourViewport(){var v=root.visualViewport;return {width:v?v.width:root.innerWidth,height:v?v.height:root.innerHeight,left:v?v.offsetLeft:0,top:v?v.offsetTop:0};}
  function mobileTour(){return tourViewport().width<=600;}
  function contentTop(element){
    var v=tourViewport(),top=v.top+12;
    if(element && root.getComputedStyle(element).position==='fixed')return v.top;
    Array.from(doc.querySelectorAll('#asme-site-header,#site-navigation,#wpadminbar')).forEach(function(header){
      if(header===element || (element && element.contains(header)))return;
      var r=header.getBoundingClientRect(),style=root.getComputedStyle(header);
      if(['fixed','sticky'].includes(style.position) && r.height>0 && r.top<v.top+160 && r.bottom>v.top && style.display!=='none' && style.visibility!=='hidden')top=Math.max(top,r.bottom+12);
    });return top;
  }
  function update() {
    if (!active) return;
    positionTip();if(!active.element)return;
    var v=tourViewport(),mobile=mobileTour(),r=active.element.getBoundingClientRect(),top=contentTop(active.element);
    if(active.viewport && (active.viewport.width!==v.width || active.viewport.height!==v.height)){active.autoUntil=Date.now()+1000;active.lastAlign=null;}active.viewport={width:v.width,height:v.height};
    // Ignore CSS scroll margins: they otherwise add a second header offset.
    // Re-align late loading content only during arrival, and stop as soon as the user interacts.
    if((mobile || v.height<=500) && Date.now()<active.autoUntil && typeof root.scrollTo==='function' && root.getComputedStyle(active.element).position!=='fixed'){
      var delta=r.top-top,last=active.lastAlign;if(Math.abs(delta)>2 && (!last || Math.abs(r.top-last.top)>2 || (root.scrollY || 0)!==last.scroll)){root.scrollTo({top:Math.max(0,(root.scrollY || 0)+delta),left:root.scrollX || 0,behavior:'instant'});r=active.element.getBoundingClientRect();active.lastAlign={top:r.top,scroll:root.scrollY || 0};}
    }
    // The outline always represents the entire section, including off-screen content.
    // Never close a false edge at the guide or viewport boundary.
    active.ring.dataset.label=r.top>v.top+24?'true':'false';
    active.ring.hidden=r.bottom<=v.top || r.top>=v.top+v.height || r.right<=v.left || r.left>=v.left+v.width;
    active.ring.style.left=(r.left-5)+'px';active.ring.style.top=(r.top-5)+'px';
    active.ring.style.width=(r.width+10)+'px';active.ring.style.height=(r.height+10)+'px';
  }
  function positionTip(){
    var v=tourViewport(),mobile=v.width<=600;
    // The guide always stays in the same bottom dock, independent of the target.
    active.tip.dataset.layout=mobile?'mobile-dock':'dock';
    var width=mobile?v.width-24:Math.min(1200,v.width-32);
    active.tip.style.width=Math.max(0,width)+'px';
    var heightLimit=mobile?Math.min(340,Math.max(140,v.height*.5)):Math.max(160,v.height*(v.height<=500?.65:.5));
    active.tip.style.maxHeight=heightLimit+'px';
    if(active.tip.getAttribute('aria-busy')==='true')active.tip.style.minHeight=Math.min(parseFloat(active.tip.style.minHeight) || 0,heightLimit)+'px';
    var height=active.tip.getBoundingClientRect().height || 220;
    active.tip.style.left=(v.left+(v.width-width)/2)+'px';
    active.tip.style.top=(v.top+Math.max(12,v.height-height-(mobile?12:16)))+'px';
    if(!active.spacer){active.spacer=doc.createElement('div');active.spacer.className='gearly-tour-scroll-room';active.spacer.setAttribute('aria-hidden','true');active.spacer.setAttribute('inert','');doc.body.append(active.spacer);}
    var room=height+36+'px';if(active.spacer.style.height!==room)active.spacer.style.height=room;
  }
  function scrollTourPage(amount){if(!active || !mobileTour())return;active.autoUntil=0;if(typeof root.scrollBy==='function')root.scrollBy({top:amount,left:0,behavior:'instant'});update();}
  function scheduleUpdate(){if(!active || active.frame)return;if(!root.requestAnimationFrame){update();return;}active.frame=root.requestAnimationFrame(function(){if(!active)return;active.frame=null;update();scheduleUpdate();});}
  function show(index, direction) {
    if (!active) return;
    var steps = active.steps, el;
    while (index >= 0 && index < steps.length) { var route=destination(steps[index]);if(route && !current(route)){if(navigate(index,direction||1))return;} else {el = target(steps[index]);if(el)break;} index += direction || 1; }
    if (!el) { complete(); return; }
    active.ring.hidden=false;active.tip.style.minHeight='';active.tip.removeAttribute('aria-busy');active.tip.setAttribute('aria-describedby','gearly-tour-progress gearly-tour-description');active.index = index; active.element = el; var step = steps[index], tip = active.tip; tip.textContent = '';
    var count = doc.createElement('p'); count.className = 'gearly-tour-count'; count.id = 'gearly-tour-progress'; count.textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
    var title = doc.createElement('h2'); title.id = 'gearly-tour-title'; title.textContent = step.title;
    var body = doc.createElement('p'); body.id = 'gearly-tour-description'; body.textContent = step.text;
    tip.append(count,title,body);
    // A fresh halo animates once on arrival; the tracking ring itself never lags.
    var halo=doc.createElement('span');halo.className='gearly-tour-halo';active.ring.replaceChildren(halo);
    ['top-left','top-right','bottom-left','bottom-right'].forEach(function(corner){var accent=doc.createElement('span');accent.className='gearly-tour-corner '+corner;active.ring.append(accent);});
    var badge=doc.createElement('span');badge.className='gearly-tour-section-badge';badge.textContent=(index+1)+' / '+steps.length+' · '+step.title;active.ring.append(badge);
    var progress=doc.createElement('div');progress.className='gearly-tour-progress';progress.setAttribute('aria-hidden','true');
    var fill=doc.createElement('span');fill.style.width=((index+1)/steps.length*100)+'%';progress.append(fill);tip.append(progress);
    var sprite=typeof step.sprite==='string'?step.sprite.replace(/\.png$/,'.webp'):'';
    if(spriteFiles.includes(sprite) && config.assetBase){try{var image=doc.createElement('img');image.src=new URL('sprites/'+sprite,config.assetBase).href;image.alt='';image.className='gearly-tour-sprite';image.width=72;image.height=72;image.addEventListener('error',function(){image.remove();});tip.insertBefore(image,count);}catch(_){}}
    var nextRoute=steps.slice(index+1).map(destination).find(function(url){return url && !current(url);});
    if(nextRoute){try{root.sessionStorage.setItem(sessionKey()+'-probe','1');root.sessionStorage.removeItem(sessionKey()+'-probe');}catch(_){var note=doc.createElement('p');note.textContent='Browser storage is unavailable. This tour stays on this page; explore the next section here:';var fallback=doc.createElement('a');fallback.href=nextRoute;fallback.textContent='Open next tour page';tip.append(note,fallback);}}
    if (step.url) { try { var u = new URL(step.url, root.location.href); if (u.protocol === 'https:' && u.hostname === 'org.osu.edu') { var link = doc.createElement('a'); link.href = u.href; link.textContent = 'Open this page'; tip.appendChild(link); } } catch (_) {} }
    var controls = doc.createElement('div'); controls.className = 'gearly-tour-controls';
    controls.appendChild(button('Skip', function () { finish('dismissed'); }));
    if (index > 0) controls.appendChild(button('Back', function () { show(active.index - 1, -1); }));
    var next = button(index === steps.length - 1 ? 'Done' : 'Next', function () { if (active.index === steps.length - 1) complete(); else show(active.index + 1, 1); }); controls.appendChild(next); tip.appendChild(controls);
    if(index < steps.length-1){var following=steps[index+1],page=(config.data.pages || []).find(function(p){return p.url===following.page;}),cue=doc.createElement('p');cue.className='gearly-tour-destination';cue.textContent='Next: '+(!current(destination(following)) && page && page.title || following.title);tip.appendChild(cue);next.title=cue.textContent;}
    active.lastAlign=null;active.autoUntil=Date.now()+8000;
    if(active.observer){active.observer.disconnect();active.observer.observe(el);active.observer.observe(tip);}if(!mobileTour())scrollTarget(el);
    update(); scheduleUpdate(); next.focus({preventScroll:true});
  }
  function launch(steps,index,direction) {
    if(!steps.some(function(s){return s.page;})) steps = steps.filter(function(s){return target(s);});
    if (!steps.length) return;
    var container = doc.createElement('div'); container.className = 'gearly-tour';
    var ring = doc.createElement('div'); ring.className = 'gearly-tour-ring'; ring.setAttribute('aria-hidden','true');
    var tip = doc.createElement('section'); tip.className = 'gearly-tour-tip'; tip.setAttribute('role','dialog'); tip.setAttribute('aria-modal','true'); tip.setAttribute('aria-labelledby','gearly-tour-title'); tip.setAttribute('aria-describedby','gearly-tour-progress gearly-tour-description');
    container.append(ring,tip); doc.body.appendChild(container);
    var inert = Array.from(doc.body.children).filter(function(el){return el !== container && !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName);}).map(function(el){var saved={element:el,value:el.getAttribute('inert')};el.setAttribute('inert','');return saved;});
    active = {inert:inert,blockClick:function(event){if(!tip.contains(event.target)){event.preventDefault();event.stopImmediatePropagation();}},blockFocus:function(event){if(!tip.contains(event.target)){var control=tip.querySelector('button,a[href]');if(control)control.focus({preventScroll:true});}},container:container,ring:ring,tip:tip,steps:steps,index:0,previous:doc.activeElement,reposition:scheduleUpdate,keyboard:function (event) {
      if(active && ['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(event.key))active.autoUntil=0;
      if(active && mobileTour() && active.element && ['PageDown','PageUp','Home','End'].includes(event.key)){event.preventDefault();var r=active.element.getBoundingClientRect(),top=contentTop(active.element),bottom=parseFloat(tip.style.top)-12,amount=event.key==='Home'?r.top-top:event.key==='End'?r.bottom-bottom:(event.key==='PageDown'?1:-1)*Math.max(80,(bottom-top)*.8);scrollTourPage(amount);return;}
      if (event.key === 'Escape') { event.preventDefault(); finish('dismissed'); }
      if (event.key === 'Tab' && active) { var controls = Array.from(tip.querySelectorAll('button,a[href]')).filter(function(control){return !control.disabled && !control.hidden;}); var first=controls[0],last=controls[controls.length-1]; if (event.shiftKey && (doc.activeElement===first || !tip.contains(doc.activeElement))) {event.preventDefault();last.focus();} else if (!event.shiftKey && (doc.activeElement===last || !tip.contains(doc.activeElement))) {event.preventDefault();first.focus();} }
    }};
    // The inert background cannot receive touch input; forward page gestures outside the guide.
    var touchY=null;
    container.addEventListener('wheel',function(event){if(mobileTour() && !tip.contains(event.target)){event.preventDefault();scrollTourPage(event.deltaY);}},{passive:false});
    container.addEventListener('touchstart',function(event){touchY=mobileTour() && !tip.contains(event.target) && event.touches.length===1?event.touches[0].clientY:null;},{passive:true});
    container.addEventListener('touchmove',function(event){if(touchY===null || event.touches.length!==1)return;var y=event.touches[0].clientY,amount=touchY-y;touchY=y;event.preventDefault();scrollTourPage(amount);},{passive:false});
    container.addEventListener('touchend',function(){touchY=null;});container.addEventListener('touchcancel',function(){touchY=null;});
    active.stopAuto=function(){if(active)active.autoUntil=0;};doc.addEventListener('wheel',active.stopAuto,{capture:true,passive:true});doc.addEventListener('touchstart',active.stopAuto,{capture:true,passive:true});doc.addEventListener('pointerdown',active.stopAuto,true);if(root.visualViewport)root.visualViewport.addEventListener('resize',scheduleUpdate);
    if(root.ResizeObserver)active.observer=new root.ResizeObserver(scheduleUpdate);
    root.addEventListener('resize',scheduleUpdate); root.addEventListener('scroll',scheduleUpdate,true); doc.addEventListener('keydown',active.keyboard,true); doc.addEventListener('click',active.blockClick,true); doc.addEventListener('focusin',active.blockFocus,true); show(index || 0,direction || 1);
  }
  root.GearlyTour = {
    configure:function (options) { config = options || {};resumeSection();try {var saved=JSON.parse(root.sessionStorage.getItem(sessionKey()));if(saved && saved.expires>Date.now() && Number.isInteger(saved.index) && saved.index>=0 && saved.index<routeSteps(saved.goal).length && saved.to===destination(routeSteps(saved.goal)[saved.index]) && current(saved.to)){clearPending();begin(saved.index,saved.direction===-1?-1:1,saved.goal);}else clearPending();}catch(_){clearPending();} },
    showSection:showSection,
    clearSection:function(){clearSectionPending();stopGuide();},
    start:function (goal) {clearPending();begin(0,1,typeof goal==='string'?goal:null);},
    offer:function () {
      if (read() || offerNode || active || guide || !config.data || !config.data.tour) return;
      // Do not offer a second invitation beside an already-open conversation.
      var chat=doc.querySelector('.gearly-panel');if(chat && !chat.hidden)return;
      if(doc.querySelector('#asme-site-header [aria-expanded="true"]'))return;
      var nav=doc.getElementById('asme-site-header');
      if(nav && root.MutationObserver){var menuWatch=new root.MutationObserver(function(){if(doc.querySelector('#asme-site-header [aria-expanded="true"]')){dismissOffer(false);menuWatch.disconnect();}});menuWatch.observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-expanded']});}
      offerNode=doc.createElement('aside');offerNode.className='gearly-tour-offer';offerNode.setAttribute('aria-label','Website tour invitation');
      var mascot=doc.createElement('div');mascot.className='gearly-tour-offer-mascot';mascot.setAttribute('aria-hidden','true');
      for(var i=0;i<4;i++){var circle=doc.createElement('span');circle.className='gearly-tour-offer-circle';mascot.append(circle);}
      if(config.assetBase){var image=doc.createElement('img');image.src=new URL('sprites/gearly-open-eyes-wave.webp',config.assetBase).href;image.alt='';image.width=96;image.height=110;mascot.append(image);}
      var copy=doc.createElement('div');copy.className='gearly-tour-offer-copy';
      var title=doc.createElement('h2');title.textContent='Take a tour';
      var subtitle=doc.createElement('p');subtitle.textContent='Let Gearly show you around!';
      var actions=doc.createElement('div');actions.className='gearly-tour-offer-actions';
      var startButton=button('Start tour',function(){root.GearlyTour.start();});startButton.className='gearly-tour-offer-start';var desktopLabel=doc.createElement('span');desktopLabel.className='gearly-tour-offer-start-desktop';desktopLabel.textContent='Start tour →';var mobileLabel=doc.createElement('span');mobileLabel.className='gearly-tour-offer-start-mobile';mobileLabel.textContent='Start →';startButton.replaceChildren(desktopLabel,mobileLabel);
      function decline(){remember('dismissed');dismissOffer(true);}
      var later=button('Maybe later',decline);later.className='gearly-tour-offer-later';
      var close=button('Dismiss tour invitation',decline);close.className='gearly-tour-offer-close';close.textContent='×';
      actions.append(startButton,later);copy.append(title,subtitle,actions);offerNode.append(mascot,copy,close);doc.body.appendChild(offerNode);

    },
    dismissOffer:dismissOffer,
    close:function () {finish('dismissed');},
    position:position
  };
})(typeof window !== 'undefined' ? window : globalThis);
