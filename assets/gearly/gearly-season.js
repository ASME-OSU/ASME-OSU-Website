// Calendar dates are Columbus civil days. All-day feeds use an exclusive end.
(function (root) {
  'use strict';
  const format = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/New_York'});
  const eastern = time => format.format(new Date(time));
  const add = (day,n) => new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10);
  const messages = {
    Welcome:'Welcome to Ohio State!', Graduation:'Congratulations, graduates!',
    Finals:'You’ve got this, Buckeyes!', NewYear:'Happy New Year, Buckeyes!',
    Winter:'Stay warm, Buckeyes!', Summer:'Enjoy the summer, Buckeyes!'
  };
  const brief = name => name==='Winter'||name==='Summer';
  function pick(day,events) {
    const md=day.slice(5), spring=md<'07-01';
    const rules=[
      ['NewYear',/^new year.s day$/i,'01-01','01-01'],
      ['Graduation',/^(?:(?:autumn|spring|winter|summer) )?commencement$|^graduation weekend$/i,spring?'05-08':'12-18',spring?'05-10':'12-20'],
      ['Finals',/^final exams?\b|^finals week$/i,spring?'04-28':'12-08',spring?'05-05':'12-17'],
      ['Welcome',/^welcome week\b|^semester and first-session classes begin/i,spring?'01-08':'08-20',spring?'01-14':'08-26'],
      ['Winter',/^(?:academic )?winter (?:break|recess)/i,spring?'01-01':'12-01',spring?'02-29':'12-31'],
      ['Summer',/^summer break/i,'05-15','08-15']
    ];
    const calendar = events.filter(e=>e && Number.isFinite(Date.parse(e.start)) && Date.parse(e.end)>Date.parse(e.start) && !e.cancelled);
    let fallback;
    for(const [name,pattern,from,to] of rules){
      let scheduled=false;
      for(const e of calendar){
        if(!pattern.test(e.title))continue;
        const start=eastern(e.start);
        let first=start,last=eastern(Date.parse(e.end)-(e.allDay?86400000:1));
        if(name==='Graduation' && first===last){
          const dow=new Date(start).getUTCDay();
          if(dow===0)first=add(start,-2);
          if(dow===6)first=add(start,-1);
          if(dow===5||dow===6)last=add(start,7-dow);
        }
        if(name==='Welcome' && first===last)last=add(start,6);
        if(day>=first && day<=last)return [name,'Calendar · '+e.title];
        // A known academic date supersedes the backup window for that term.
        if(!brief(name) && start.slice(0,4)===day.slice(0,4) &&
          Math.abs(Date.parse(start)-Date.parse(day.slice(0,5)+from))<=28*86400000)scheduled=true;
      }
      if(!scheduled && !fallback && md>=from && md<=to)fallback=name;
    }
    return fallback?[fallback,'Default dates']:['Standard','Outside seasonal dates'];
  }

  function create(asset){
    let button, daily, theme, timer, snow, bubble, image, hovered=false, focused=false;
    let previousDay='', events=[], serial=0, until=0, dismissed=false;
    const media=root.matchMedia('(prefers-reduced-motion: reduce)');
    const key='asme-gearly-last-greeting';
    function seen(day){
      try{return root.localStorage.getItem(key)===day}catch{return daily===day}
    }
    function removeSnow(){if(snow)snow.remove();snow=null}
    function paint(){
      if(!button)return;
      const active=theme && theme!=='Standard' && !button.hidden && !document.hidden;
      const left=until-Date.now();
      const show=active && (!brief(theme)||left>1000||hovered||focused);
      image.hidden=!show;
      button.classList.toggle('gearly-dressed',!!show);
      bubble.hidden=!(active && left>4000 && !dismissed);
      if(!active||left<=0||media.matches||dismissed)removeSnow();
      clearTimeout(timer);
      if(left>0)timer=setTimeout(paint,left>4000?left-4000:left>1000?left-1000:left);
    }
    function begin(){
      const day=eastern(Date.now());
      if(!button || button.hidden || document.hidden || !messages[theme] || seen(day))return;
      daily=day;
      try{root.localStorage.setItem(key,day)}catch{}
      dismissed=false;
      until=Date.now()+10000;
      const hero=document.querySelector('.ah-hero');
      if(theme==='Winter' && hero && !media.matches){
        snow=document.createElement('div');
        snow.className='gearly-snow';
        snow.setAttribute('aria-hidden','true');
        for(let i=0;i<34;i++){
          const dot=document.createElement('i');
          dot.style.left=Math.random()*96+'%';
          dot.style.animationDelay=-Math.random()*9+'s';
          snow.append(dot);
        }
        hero.append(snow);
      }
    }
    function setTheme(name){
      const ticket=++serial;
      function activate(value,url){
        if(ticket!==serial || value===theme)return;
        removeSnow();until=0;
        theme=value;image.hidden=true;
        if(url)image.src=url;
        bubble.textContent=messages[value]||'';
        begin();paint();
      }
      if(!messages[name])return activate('Standard');
      if(theme===name){begin();paint();return;}
      const preload=new Image();
      preload.onload=()=>activate(name,preload.src);
      preload.onerror=()=>activate('Standard');
      preload.src=asset('seasonal/'+name+'.webp');
    }
    async function refresh(){
      const day=eastern(Date.now());
      if(day===previousDay)return;
      previousDay=day;
      try{
        const response=await fetch(new URL('../../data/calendar-events.json',asset('gearly.js')), {signal:AbortSignal.timeout(3500)});
        if(response.ok){
          const data=await response.json();
          if(Array.isArray(data.events))events=data.events;
        }
      }catch{/* The built-in dates work offline. */}
      if(day===previousDay)setTheme(pick(day,events)[0]);
    }
    function attach(next){
      button=next;
      hovered=next.matches(':hover') && root.matchMedia('(hover:hover)').matches;
      focused=next.matches(':focus-visible');
      if(!image){
        image=document.createElement('img');
        image.className='gearly-avatar-image gearly-costume';image.alt='';image.hidden=true;
        bubble=document.createElement('span');
        bubble.className='gearly-season-note';bubble.hidden=true;
        bubble.setAttribute('aria-hidden','true');
      }
      next.append(image,bubble);
      next.addEventListener('pointerenter',e=>{hovered=e.pointerType==='mouse';paint()});
      next.addEventListener('pointerleave',()=>{hovered=false;paint()});
      next.addEventListener('focus',()=>{focused=next.matches(':focus-visible');paint()});
      next.addEventListener('blur',()=>{focused=false;paint()});
      next.addEventListener('click',dismiss);
      paint();refresh();
    }
    function dismiss(){dismissed=true;until=0;paint()}
    document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
    document.addEventListener('focusin',e=>{if(button&&!button.contains(e.target)&&until>Date.now())dismiss()});
    document.addEventListener('visibilitychange',()=>{if(previousDay===eastern(Date.now()))begin();else refresh();paint()});
    media.addEventListener('change',paint);
    setInterval(refresh,30000);
    return {attach,paint,seasonal:()=>!!messages[theme]};
  }
  root.GearlySeason={create,pick,brief,messages,eastern};
})(window);
