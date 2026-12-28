
(()=>{'use strict';
if(document.getElementById('asme-celebration-experience'))return;
const trigger=document.getElementById('joinGroupMeButton');if(!trigger)return;
const experienceSrc=document.currentScript?.src||'https://asme-osu.github.io/ASME-OSU-Website/assets/celebration/experience.js';
const chapterLogoSrc=new URL('chapter-logo.webp',experienceSrc).href;
const chapterLogo=new Image();chapterLogo.crossOrigin='anonymous';chapterLogo.src=chapterLogoSrc;

let profile=trigger.asmeCelebrationProfile||{},raf=0,previousOverflow='',returnFocus=null,background=[];
delete trigger.asmeCelebrationProfile;
const host=document.createElement('div');host.innerHTML="<section id=\"asme-celebration-experience\" role=\"dialog\" aria-modal=\"true\" aria-label=\"ASME celebration experience\" tabindex=\"-1\" aria-hidden=\"true\"><div class=\"stadium\"><div class=\"spot a\"></div><div class=\"spot b\"></div></div><canvas id=\"asme-celebration-sky\"></canvas><canvas id=\"asme-celebration-burst\"></canvas><div class=\"asme-c-topbar\"><div class=\"topactions\"><button id=\"asme-celebration-soundBtn\" aria-pressed=\"false\" aria-label=\"Turn sound on\" title=\"Turn sound on\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M11 5 6 9H3v6h3l5 4V5Z\"/><g class=\"sound-waves\"><path d=\"M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14\"/></g><g class=\"sound-muted\"><path d=\"m16 9 6 6m0-6-6 6\"/></g></svg></button><button id=\"asme-celebration-skipBtn\">Skip intro <span aria-hidden=\"true\">\u2192</span></button><button id=\"asme-celebration-exitBtn\" type=\"button\" aria-label=\"Close celebration\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg></button></div></div><div class=\"hud\">ASME OSU // WELCOME PROTOCOL</div><div class=\"counter\" id=\"asme-celebration-status\">SYSTEM READY</div><div class=\"center\"><div class=\"scene\" id=\"asme-celebration-scene0\"></div><div class=\"scene\" id=\"asme-celebration-scene1\"><div class=\"hero-label\">THE OHIO STATE UNIVERSITY \u00b7 ASME</div><div class=\"display\">WELCOME TO THE<br><span class=\"red\">BUCKEYE FAMILY.</span></div><p class=\"scene-desc\">The people you meet. The things you make. The friendships that stay.</p></div><div class=\"scene\" id=\"asme-celebration-scene2\"><div class=\"hero-label\">SCARLET & GRAY \u00b7 TOGETHER</div><div class=\"display\" style=\"font-size:clamp(48px,8vw,120px)\">O\u2013H!</div><p class=\"scene-desc\">You know the response.</p></div></div><div class=\"formation\" id=\"asme-celebration-formation\" style=\"display:none\"><canvas id=\"asme-celebration-dotcanvas\"></canvas></div><div class=\"whiteflash\" id=\"asme-celebration-flash\"></div><div class=\"ticker\"><div class=\"ticker-inner\">&nbsp; \u2022 &nbsp; DESIGN &nbsp; \u2022 &nbsp; BUILD &nbsp; \u2022 &nbsp; CONNECT &nbsp; \u2022 &nbsp; LEAD &nbsp; \u2022 &nbsp; THE OHIO STATE UNIVERSITY &nbsp; \u2022 &nbsp; ASME &nbsp; \u2022 &nbsp; DESIGN &nbsp; \u2022 &nbsp; BUILD &nbsp; \u2022 &nbsp; CONNECT &nbsp; \u2022 &nbsp; LEAD &nbsp; \u2022 &nbsp; THE OHIO STATE UNIVERSITY &nbsp; \u2022 &nbsp; ASME &nbsp;</div></div>\n<div class=\"final\" id=\"asme-celebration-final\"><div class=\"finalinner\"><div class=\"finalcopy\"><div class=\"eyebrow\">\u2726 &nbsp; WELCOME TO THE COMMUNITY</div><h2>You're<br><em>one of us.</em></h2><p>Welcome to ASME at The Ohio State University, <strong id=\"asme-celebration-welcomeName\" style=\"color:white\">Brutus</strong>. Here\u2019s to new friends, shared ideas, and everything you\u2019ll make together.</p><div class=\"next-event\" id=\"asme-celebration-nextEvent\" hidden><div class=\"next-date\" aria-hidden=\"true\"><span id=\"asme-celebration-nextMonth\"></span><strong id=\"asme-celebration-nextDay\"></strong></div><div class=\"next-copy\"><span class=\"next-label\">Your first event</span><strong id=\"asme-celebration-nextTitle\"></strong><span class=\"next-when\"><span class=\"asme-sr-only\" id=\"asme-celebration-nextDate\"></span><span id=\"asme-celebration-nextWhen\"></span></span></div><span class=\"next-links\"><a id=\"asme-celebration-nextAdd\" target=\"_blank\" rel=\"noopener noreferrer\">Add to calendar</a><a href=\"https://org.osu.edu/asme/calendar/\" target=\"_blank\" rel=\"noopener noreferrer\">All events</a></span></div><span class=\"seal\" id=\"asme-celebration-seal\">\u2713 &nbsp; YOUR NEXT CHAPTER STARTS HERE</span><div class=\"finalbuttons final-actions\" aria-label=\"Welcome actions\"><button class=\"primary final-share\" id=\"asme-celebration-linkedInHelper\" type=\"button\" aria-expanded=\"false\" aria-controls=\"asme-celebration-linkedinBackdrop\"><span class=\"action-mark\">in</span><span class=\"action-copy\"><strong>Add to LinkedIn</strong><small>Share your new ASME membership</small></span><span class=\"action-arrow\" aria-hidden=\"true\">\u2197</span></button><div class=\"final-secondary\"><button class=\"primary final-download\" id=\"asme-celebration-downloadCard\" type=\"button\" aria-label=\"Download membership card (PNG)\"><span class=\"download-glyph\" aria-hidden=\"true\">\u2193</span><span>Download card</span></button><button class=\"final-text-action\" id=\"asme-celebration-again\" type=\"button\" aria-label=\"Replay celebration\"><span aria-hidden=\"true\">\u21bb</span><span>Replay<span class=\"final-long\"> celebration</span></span></button></div></div></div><div class=\"credential-scene\"><div class=\"card\" id=\"asme-celebration-card\"><div class=\"cardgear\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><path fill-rule=\"evenodd\" d=\"M20.31 9.43 L22.98 9.77 L22.98 14.23 L20.31 14.57 L19.70 16.06 L21.34 18.19 L18.19 21.34 L16.06 19.70 L14.57 20.31 L14.23 22.98 L9.77 22.98 L9.43 20.31 L7.94 19.70 L5.81 21.34 L2.66 18.19 L4.30 16.06 L3.69 14.57 L1.02 14.23 L1.02 9.77 L3.69 9.43 L4.30 7.94 L2.66 5.81 L5.81 2.66 L7.94 4.30 L9.43 3.69 L9.77 1.02 L14.23 1.02 L14.57 3.69 L16.06 4.30 L18.19 2.66 L21.34 5.81 L19.70 7.94ZM15.6 12a3.6 3.6 0 1 0 -7.2 0a3.6 3.6 0 1 0 7.2 0Z\"/></svg></div><div class=\"cardtop\"><div class=\"cardbrand\"><img class=\"asme-card-chapter-logo\" alt=\"ASME at The Ohio State University\"></div><div class=\"cardchip\">BUCKEYE<br>ENGINEER</div></div><div class=\"cardcenter\"><small>THIS ONE'S GOING PLACES</small><div class=\"cardname\" id=\"asme-celebration-cardName\">BRUTUS BUCKEYE</div></div><div class=\"cardbottom\"><div>COMMUNITY <b>ASME OSU</b></div><div>CLASS <b id=\"asme-celebration-cardYear\">FUTURE ENGINEER</b></div><div class=\"cardstamp\">BUILT TO<br>MAKE AN IMPACT</div></div></div></div></div></div><div class=\"linkedin-backdrop\" id=\"asme-celebration-linkedinBackdrop\" aria-hidden=\"true\"><div class=\"linkedin-panel\" id=\"asme-celebration-linkedinPanel\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"asme-celebration-linkedinTitle\" tabindex=\"-1\"><div class=\"linkedin-panel-top\"><div><div class=\"linkedin-kicker\">ASME \u00d7 LINKEDIN</div><h4 id=\"asme-celebration-linkedinTitle\">Share on LinkedIn</h4></div><button class=\"linkedin-dismiss\" id=\"asme-celebration-closeLinkedIn\" type=\"button\" aria-label=\"Close LinkedIn sharing\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg></button></div><div class=\"share-stage\" id=\"asme-celebration-shareStage\">Step 1 of 3 \u00b7 Caption</div><p class=\"linkedin-intro\">Choose a caption and copy it to get started.</p><div class=\"caption-choices\"><label for=\"asme-celebration-captionStyle\">Caption style</label><select id=\"asme-celebration-captionStyle\"><option value=\"simple\">Simple announcement</option><option value=\"career\">Career focused</option><option value=\"community\">Community focused</option></select></div><div class=\"linkedin-caption-label\">Your post preview</div><div class=\"linkedin-caption\" id=\"asme-celebration-captionPreview\" aria-live=\"polite\" aria-atomic=\"true\"></div><p class=\"share-summary\" id=\"asme-celebration-shareSummary\" hidden></p><div class=\"linkedin-steps\"><button class=\"primary\" id=\"asme-celebration-copyLinkedIn\" type=\"button\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9 8h11v13H9zM15 8V3H4v13h5\"/></svg><span>Copy caption &amp; continue</span></button><button hidden class=\"primary\" id=\"asme-celebration-downloadFromPanel\" type=\"button\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4\"/></svg><span>Download card</span></button><button hidden class=\"primary\" id=\"asme-celebration-shareCard\" type=\"button\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 15V3m-4 4 4-4 4 4M5 11v10h14V11\"/></svg><span>Share card to LinkedIn</span></button><button hidden class=\"primary\" id=\"asme-celebration-openLinkedIn\" type=\"button\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M14 3h7v7M21 3 10 14M10 3H3v18h18v-7\"/></svg><span>Open LinkedIn</span></button></div><button class=\"share-edit\" id=\"asme-celebration-editCaption\" type=\"button\" hidden>Back to caption</button><div class=\"share-note\" id=\"asme-celebration-shareNote\" role=\"status\" aria-live=\"polite\" style=\"display:none\"></div></div></div></section>";document.body.appendChild(host.firstElementChild);document.querySelector('#asme-celebration-experience .asme-card-chapter-logo').src=chapterLogoSrc;
function captureProfile(){profile={first:document.getElementById('FIRSTNAME')?.value.trim()||profile.first||'',last:document.getElementById('LASTNAME')?.value.trim()||profile.last||'',year:document.getElementById('GRADUATION_YEAR')?.value.trim()||profile.year||''}}
const newsletter=document.getElementById('asmeNewsletterForm');newsletter?.addEventListener('input',captureProfile);newsletter?.addEventListener('submit',captureProfile,true);
function focusWithin(event){if(!active)return;const panel=$('linkedinBackdrop').classList.contains('open')?$('linkedinPanel'):exp;if(event.key==='Tab'){const items=[...panel.querySelectorAll('button,a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length);const a=items[0],b=items.at(-1);if(event.shiftKey&&(document.activeElement===a||!panel.contains(document.activeElement))){event.preventDefault();b?.focus()}else if(!event.shiftKey&&(document.activeElement===b||!panel.contains(document.activeElement))){event.preventDefault();a?.focus()}}if(event.key==='Escape'){event.stopImmediatePropagation();if($('linkedinBackdrop').classList.contains('open'))dismissLinkedIn();else close()}}
document.addEventListener('keydown',focusWithin,true);
const $=id=>['first','last','year'].includes(id)?{value:profile[id]||''}:document.getElementById('asme-celebration-'+id),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,exp=$('experience');let W=0,H=0,dpr=1,particles=[],dots=[],active=false,scene=-1,seqStart=0,timers=[],sound=false,ctxAudio=null,last=0;
let sky,fx,dc,glow,lastSky=0,stars=[],burstDirty=false;
const random=(a,b)=>a+Math.random()*(b-a),colors=['#BB0000','#D71920','#ffffff','#dbe7f5','#91acc9','#B8C4CE'];
function size(){
 W=innerWidth;H=innerHeight;dpr=Math.min(W<650?1.25:1.5,devicePixelRatio||1);
 [sky,fx,dc]=['sky','burst','dotcanvas'].map(id=>{
   const c=$(id);c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
   c.style.width=W+'px';c.style.height=H+'px';
   const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);return g;
 });
 if(!stars.length)stars=Array.from({length:105},()=>({x:Math.random(),y:Math.random(),r:random(.3,1.7),a:random(.2,.8),f:random(.6,1.7)}));
 glow=sky.createRadialGradient(W*.5,H*.6,0,W*.5,H*.6,W*.7);
 glow.addColorStop(0,'#df123214');glow.addColorStop(1,'transparent');
 stadiumCache=null;lastSky=0;
}
addEventListener('resize',()=>{
 if(!active||reduced)return;
 size();
 if(scriptMode)beginScript(true);
 else if(dots.length)moveWord(morphKind,true);
 if(!raf)raf=requestAnimationFrame(frame);
});
function pop(x,y,n=110,power=5){if(reduced)return;for(let i=0;i<n;i++){let a=random(0,Math.PI*2),sp=random(.3,1)*power;particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.8,life:random(75,150),max:150,angle:random(0,7),rot:random(-.12,.12),w:random(3,8),h:random(5,14),col:colors[i%colors.length],type:Math.random()>.26?'rect':'spark'})}}function cannon(x,y,dir,n=100,power=7.2,spread=.78){if(reduced)return;for(let i=0;i<n;i++){let a=dir+random(-spread,spread),sp=random(.5,1)*power;particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-.6,life:random(55,80),max:80,fade:24,gravity:.22,angle:random(0,7),rot:random(-.12,.12),w:random(7,13),h:random(11,20),col:colors[i%colors.length],type:Math.random()>.22?'rect':'spark'})}}let skipped=false,audioBus=null,noiseBuffer=null;
const audioSources=new Set();
const recordings=new Map();
let audioRun=0,showTiming;
function trackAudio(source){audioSources.add(source);source.onended=()=>{audioSources.delete(source);source.disconnect()};return source}
function stopAudio(){
 ++audioRun; // A fetch or decode from the previous playback may still finish.
 for(const source of audioSources){source.onended=null;try{source.stop()}catch{}source.disconnect()}
 audioSources.clear();
}
// Carmen Ohio, Ohio State School of Music TTBB, systems 4–5, second tenor
// (down stems or unison in the upper staff), an octave above sounding pitch.
// https://music.osu.edu/sites/default/files/2024-05/carmen-ohio-ttbb.pdf
// [MIDI, onset in quarter notes, length]. Time and change will sure-ly show
// how firm thy friend-ship (fermata extended to two beats), O-hi-o.
const carmenPhrase=[
 [68,0,1.5],[68,1.5,.5],[67,2,1],[68,3,1],[65,4,1],[68,5,1],[63,6,1.5],
 [63,7.5,.5],[72,8,.5],[73,8.5,.5],[68,9,1],[73,10,1],[70,11,2],
 [68,13,2],[67,15,2],[68,17,4]
];
const carmenHarmony=[
 [0,2,[44,51,60]],[2,1,[43,51,58]],[3,1,[44,51,60]],[4,1,[41,48,56]],
 [5,1,[44,51,60]],[6,2,[39,51,55,58]],
 [8,1,[44,51,56,60]],[9,1,[41,53,56,60]],[10,1,[37,53,56,61]],
 [11,2,[38,53,56,58]],[13,2,[39,51,56,60]],[15,2,[39,51,55,58,61]],[17,4,[44,51,56,60]]
];
const BEAT=.69; // About 87 bpm. Without a name, open on "change".
const DOT={dim:.48,walk:BEAT,arrive:1.51,leap:1.71,land:3*BEAT,end:6*BEAT-.34};
function showTimes(lights){
 // The opening sound lasts one beat in both recordings.
 const cut=lights?0:2;
 const at=beat=>(1+beat-cut)*BEAT;
 return {cut,at,welcome:at(cut),name:cut?0:at(2),oh:at(4),io:at(6),script:at(8)};
}
// Keep a quieter, rounded version of the score for slow or blocked audio downloads.
function musicVoice(frequency,duration,type,volume,delay,soft,origin){
 const a=ctxAudio;
 const o=a.createOscillator(),g=a.createGain(),t=origin+delay;
 const attack=Math.min(soft ? .09 : .055,duration*.2),release=Math.min(soft ? .24 : .16,duration*.33);
 o.type=type;o.frequency.setValueAtTime(frequency,t);
 g.gain.setValueAtTime(.0001,t);
 g.gain.exponentialRampToValueAtTime(volume,t+attack);
 g.gain.exponentialRampToValueAtTime(volume*(soft ? .78 : .43),t+Math.max(attack,duration-release));
 g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(audioBus);trackAudio(o);o.start(t);o.stop(t+duration+.015);
}
function fallbackMusic({cut,at},elapsed,origin){
 const schedule=(note,onset,beats,type,volume,soft)=>{
   const start=at(onset)-elapsed,end=start+beats*BEAT;
   if(end<=0)return;
   const delay=Math.max(0,start);
   musicVoice(440*Math.pow(2,(note-69)/12),Math.max(.025,end-delay-.018),type,volume,delay,soft,origin);
 };
 for(const note of [39,51,55,58])schedule(note,cut-1,1,'sine',.014,true);
 for(const [note,onset,beats] of carmenPhrase){
   if(onset<cut)continue;
   schedule(note,onset,beats,'triangle',.066);
 }
 for(const [onset,beats,chord] of carmenHarmony){
   if(onset<cut)continue;
   for(const note of chord)schedule(note,onset,beats,'sine',.017,true);
 }
}
function recording(audio,cut){
 // Both files are static. Neither the name nor the newsletter fields leave the page.
 const file=cut?'join-short.mp3':'join-full.mp3';
 if(!recordings.has(file)){
   const url=new URL(file,experienceSrc);
   url.searchParams.set('v','20261227-band1');
   const request=fetch(url.href,{credentials:'omit'}).then(response=>{
     if(!response.ok)throw new Error('Celebration audio unavailable');
     return response.arrayBuffer();
   }).then(bytes=>audio.decodeAudioData(bytes)).catch(()=>{
     if(recordings.get(file)===request)recordings.delete(file);
     return null;
   });
   recordings.set(file,request);
 }
 return recordings.get(file);
}
async function playMusic(audio,times,run){
 let buffer;
 if(audio.decodeAudioData&&window.fetch){
   let timeout;
   try{
     // A late download can be reused on replay, but must never double the fallback.
     buffer=await Promise.race([recording(audio,times.cut),
       new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),1200)})]);
   }catch{}finally{clearTimeout(timeout)}
 }
 if(run!==audioRun||!active||skipped||!sound)return;
 // Seek after decoding, including time spent muted or waiting for the network.
 const elapsed=Math.max(0,(performance.now()-seqStart)/1000);
 const origin=audio.currentTime;
 if(elapsed>=times.at(21))return;
 if(!buffer||Math.abs(buffer.duration-times.at(21))>.1){
   fallbackMusic(times,elapsed,origin);return;
 }
 if(elapsed>=buffer.duration)return;
 const source=audio.createBufferSource(),level=audio.createGain();
 source.buffer=buffer;
 level.gain.setValueAtTime(.0001,origin);
 level.gain.exponentialRampToValueAtTime(.46,origin+.022);
 source.connect(level);level.connect(audioBus);
 trackAudio(source).start(origin,elapsed);
}
function soundtrack(){
 if(!sound||reduced||!showTiming)return;
 const elapsed=Math.max(0,(performance.now()-seqStart)/1000);
 if(elapsed>=showTiming.at(21))return;
 const audio=soundInit();if(!audio)return;
 const origin=audio.currentTime,{oh,io}=showTiming;
 playMusic(audio,showTiming,audioRun);
 // Calls and the landing cheer remain independent of the music download.
 for(const time of [oh,oh+BEAT,io,io+BEAT]){
   if(time<elapsed)continue;
   noise(.46,.018,650,time-elapsed,origin);noise(.4,.011,1150,time-elapsed,origin);
 }
}
function soundInit(){if(!sound)return null;try{
 // iPhone and iPad: play through silent mode like a video would, and wake a context that is
 // 'suspended' or 'interrupted' (iPadOS reports the latter after rotating or switching apps).
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 ctxAudio??=new (window.AudioContext||window.webkitAudioContext)();
 if(ctxAudio.state!=='running')ctxAudio.resume?.().catch(()=>{});
 if(!audioBus){const comp=ctxAudio.createDynamicsCompressor(),master=ctxAudio.createGain();comp.threshold.value=-24;comp.knee.value=18;comp.ratio.value=3;comp.attack.value=.006;comp.release.value=.22;master.gain.value=.55;comp.connect(master);master.connect(ctxAudio.destination);audioBus=comp}
 return ctxAudio
}catch{return null}}
// Safari (and every browser on iPad and iPhone) only lets a page make sound after it plays
// something inside the tap itself. A one-sample silent buffer started here unlocks the context.
function unlockAudio(){if(reduced)return;const a=soundInit();if(!a?.createBuffer)return;try{const src=a.createBufferSource();src.buffer=a.createBuffer(1,1,a.sampleRate);src.connect(a.destination);src.start(0)}catch{}}
function noise(duration=.5,vol=.1,filter=1000,delay=0,origin){const a=soundInit();if(!a?.createBuffer)return;
 if(!noiseBuffer){
   noiseBuffer=a.createBuffer(1,a.sampleRate*2,a.sampleRate);
   const data=noiseBuffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(),t=(origin??a.currentTime)+delay;
 src.buffer=noiseBuffer;f.type='bandpass';f.frequency.value=filter;f.Q.value=.7;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(vol,.0002),t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 src.connect(f);f.connect(g);g.connect(audioBus);trackAudio(src);src.start(t,random(0,Math.max(0,1.98-duration)));src.stop(t+duration+.01)}
function later(fn,delay){let id=setTimeout(fn,delay);timers.push(id)}function clearTimers(){timers.forEach(clearTimeout);timers=[]}function setScene(n){scene=n;for(let i=0;i<3;i++)$('scene'+i).classList.toggle('visible',i===n);$('formation').style.display='none'}function setStatus(t){$('status').textContent=t}
// The light towers stand at both sides; every formation fits between their poles.
function towers(){const small=W<650,x=small?.085:.1,y=small?.1:.12;return [[x*W,y*H],[(1-x)*W,y*H]]}
function lampHead(g,x,y,side,alpha){
  const head=towerHead(),small=W<650;
  g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(side?-.1:.1);
  g.fillStyle='#22324c';g.fillRect(-head.w/2-3,head.h/2+1,head.w+6,small?2:3);
  const rr=small?2:3;g.fillStyle='#16233a';g.strokeStyle='#33476a';g.lineWidth=1;g.beginPath();
  if(g.roundRect)g.roundRect(-head.w/2,-head.h/2,head.w,head.h,rr);else g.rect(-head.w/2,-head.h/2,head.w,head.h);g.fill();g.stroke();
  const cols=small?5:6,rows=small?2:3,cw=head.w/cols,ch=head.h/rows,lr=Math.min(cw,ch)*.32;
  for(let r=0;r<rows;r++)for(let q=0;q<cols;q++){
    const lx=-head.w/2+cw*(q+.5),ly=-head.h/2+ch*(r+.5);
    g.fillStyle='rgba(255,226,178,.32)';g.beginPath();g.arc(lx,ly,lr*1.7,0,7);g.fill();
    g.fillStyle='#fff8ec';g.beginPath();g.arc(lx,ly,lr,0,7);g.fill();
  }
  g.restore();
}
function towerHead(){return W<650?{w:40,h:18}:{w:64,h:28}}
function stageWidth(){const [l,r]=towers();return r[0]-l[0]-2*(W<650?12:Math.max(28,towerHead().w/2+16))}
let morphKind='',formationStart=0,groups=[];
// Sample the ink on a regular grid. Skipping every nth pixel in reading order
// used to leave diagonal stripes and different densities in O-H and I-O.
function formWord(word,named){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const c=cv.getContext('2d',{willReadFrequently:true}),width=stageWidth(),height=Math.max(80,H-170);
 const family=named?'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif':'Arial,sans-serif';
 const setFont=size=>{
   c.font=`900 ${Math.floor(size)}px ${family}`;
   if(named&&'letterSpacing' in c)c.letterSpacing=`${(-size*.03).toFixed(1)}px`;
 };
 let fs=named?Math.min(250,height*.42,width*.5):Math.min(width/1.92,height*.8,390);
 setFont(fs);
 const wide=c.measureText(word).width;
 if(wide>width){fs*=width/wide;setFont(fs)}
 c.textAlign='center';c.textBaseline='middle';c.fillText(word,W/2,H*.48);
 const data=c.getImageData(0,0,W,H).data;
 const inside=(x,y)=>data[(Math.round(y)*W+Math.round(x))*4+3]>140;
 let ink=0;
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(inside(x,y))ink++;
 const target=named?(W<650?850:1450):(W<650?720:1020);
 const step=Math.max(named?3:W<650?4:6,Math.sqrt(ink*4/target)),pts=[];
 for(let y=step/2;y<H;y+=step)for(let x=step/2;x<W;x+=step)if(inside(x,y))pts.push([x,y]);
 // Centre the dots themselves (not the font's text box, where capitals sit high) on the stage line.
 let top=Infinity,bottom=-Infinity;for(const p of pts){if(p[1]<top)top=p[1];if(p[1]>bottom)bottom=p[1]}
 const shift=pts.length?stageY()-(top+bottom)/2:0;for(const p of pts)p[1]+=shift;
 return {pts,step};
}
function showFormation(word){
 particles.length=0;fx.clearRect(0,0,W,H);setScene(-1);
 $('formation').style.display='block';dots=[];moveWord(word);
}
function moveWord(word,resizing=false){
 morphKind=word;
 const named=word!=='O-H'&&word!=='I-O';
 const {pts,step}=formWord(word,named);
 const radius=named?Math.max(1.25,step*.4):Math.min(step*.43,W<650?Math.max(1.3,W/190):3.1);
 regroup(pts,radius,resizing);
}
// Match in screen space. A nearby dot can split instead of pulling a distant
// spare through another letter. Empty regions fill locally as the old ink fades.
let settleAfter=0;
function regroup(points,r,resizing){
 groups=Array.from({length:16},()=>[]);
 const old=resizing?[]:dots.filter(d=>!d.out),next=[],grid=new Map();
 const reach=Math.min(stageWidth()*.16,150),cell=Math.max(1,reach/2),cols=Math.ceil(W/cell)+6;
 for(const d of old){
   const key=Math.floor(d.y/cell)*cols+Math.floor(d.x/cell);
   if(!grid.has(key))grid.set(key,[]);
   grid.get(key).push(d);
 }
 const nearest=(x,y)=>{
   const cx=Math.floor(x/cell),cy=Math.floor(y/cell);
   let best=null,score=reach*reach;
   for(let row=cy-2;row<=cy+2;row++)for(let col=cx-2;col<=cx+2;col++){
     const pool=grid.get(row*cols+col);if(!pool)continue;
     for(const d of pool){
       if(d.used===2)continue;
       const cost=(d.x-x)**2+(d.y-y)**2+(d.used?cell*cell:0);
       if(cost<score){best=d;score=cost}
     }
   }
   return best;
 };
 const hop=morphKind==='I-O'&&!scriptMode;
 settleAfter=scriptMode?790:580;
 const motion=(x,y,sx,sy)=>{
   const dx=x-sx,dy=y-sy,bend=random(-.17,.17);
   const delay=(scriptMode?110:58)*x/W+random(0,scriptMode?60:42);
   const duration=settleAfter-(scriptMode?170:100)-random(0,hop?85:55);
   return {x,y,sx,sy,delay,duration,arcX:-dy*bend,arcY:dx*bend-random(3,hop?16:10)};
 };
 for(let i=0;i<points.length;i++){
   const [x,y]=points[i],from=old.length?nearest(x,y):null;
   const band=from?.band??((i%19===0?8:0)+i%8);
   const d={...motion(x,y,from?.x??x+random(-15,15),from?.y??y+random(12,32)),
     r,band,sr:from?.r??r,enter:!from,split:!!from?.used};
   if(from)from.used=(from.used||0)+1;
   groups[band].push(d);next.push(d);
 }
 for(const d of old)if(!d.used){
   next.push({...motion(d.x+random(-18,18),d.y-12,d.x,d.y),sr:d.r,r:d.r,band:d.band,out:true});
 }
 dots=next;formationStart=resizing?-1e4:performance.now();
}
function renderFormation(t){
 const elapsed=t-formationStart,settled=elapsed>=settleAfter;
 function draw(d,alpha){
   const u=smooth((elapsed-d.delay)/d.duration);
   const opacity=d.out?1-smooth(u*1.65):d.enter?u:d.split?smooth(u*2):1;
   if(!opacity)return;
   const arc=4*u*(1-u),x=d.sx+(d.x-d.sx)*u+d.arcX*arc,y=d.sy+(d.y-d.sy)*u+d.arcY*arc;
   // A small, late swell returns to the precise grid radius at rest.
   const radius=(d.sr+(d.r-d.sr)*u)*(1+.1*arc*u*u);
   dc.globalAlpha=alpha*opacity;
   dc.beginPath();dc.arc(x,y,radius,0,Math.PI*2);dc.fill();
 }
 for(let i=0;i<groups.length;i++){
   const group=groups[i];if(!group.length)continue;
   const alpha=.915+.085*Math.sin(t*.011+(i%8)*Math.PI/4);
   dc.fillStyle=i<8?'#F4F6F8':'#D71920';
   dc.globalAlpha=alpha;
   if(settled){
     // Keep the gentle shimmer with one fill per phase and color.
     if(!group.path){
       const path=typeof Path2D==='function'?new Path2D():dc;
       if(path===dc)dc.beginPath();
       for(const d of group){path.moveTo(d.x+d.r,d.y);path.arc(d.x,d.y,d.r,0,Math.PI*2)}
       if(path!==dc)group.path=path;
     }
     if(group.path)dc.fill(group.path);else dc.fill();
   }else{
     for(const d of group)draw(d,alpha);
   }
 }
 if(!settled)for(const d of dots)if(d.out){
   dc.fillStyle=d.band<8?'#F4F6F8':'#D71920';
   draw(d,.915+.085*Math.sin(t*.011+(d.band%8)*Math.PI/4));
 }
 dc.globalAlpha=1;
}

// Script Ohio based on the user's reference silhouette, formed by marching dots.
// Original 480 x 245 silhouette coordinates, three hex digits for x and two for y.
// Decode only the points needed for this screen when the script starts.
const SCRIPT_GRID="0004800050000580006000068000700007800080000880009000098000a0000a8001b000240002b800338004c0006300072e0083000838008400084800850008580086000868008700087800880008880089000898008a0008a8008b0008b8008c0008c800a2800cd000f2101020010280103001038010400104801050010580106001068010700107801080010880109001098010a0010a8010b0010b8010c0010c8010d0012d801618017170181801820018280183001838018400184801850018580186001868018700187801880018880189001898018a0018a8018b0018b8018c0018c8018d0018d8019e001f1002010020180202002028020300206502068020700207802080020c0020c8020d0020d8020e002188023e80270b028100281802820028280286e02870028780288002888028cb028d0028d8028e0028e802c0802e07030080301003018030200307403078030800308803090030d8030e0030e8031d2033f00360403808038100381803878038800388803890038d7038d8038e0038e8038f003e02040080401004018040800408804090040e0040e8040f00417b04201042da0480804810048180487d048800488804890048db048e0048e8048f00490004a98050000500805010050180507f05080050880509005098050e0050e8050f0053db0580105808058100581805881058880589005898058e0058e8058f005fd90600206008060100601806082060880609006098060e0060e8060f0061d8066d6068050680806810068180682006882068880689006898068d8068e0068e8068f006ed10700807010070180702007082070880709007098070d0070d8070e0070e807328077c90780c0781007818078200782807882078880789007898078c8078d0078d8078e0078e807a3007ec007f3807fbd080120801808020080280803008038080880809008098080c0080c8080d0080d8080e0082b8083400844808450084580846008468084700847808480084a0084a8084b00881908820088280883008838088400884808850088580886008868088700887808880088880889008898088a0088a8088b0088b8088c0088c8088d0088d809023090280903009038090400904809050090580906009068090700907809080090880909009098090a0090a8090b0090b8090c0090c8090d00983109838098400984809850098580986009868098700987809880098880989009898098a0098a8098b0098b8098c00a0800a0880a0900a47c0a8800a8880a8900ad7a0b0800b0880b0900b4780b8780b8800b8880b8900bf080bf100bf180bf200bf280bf300bf380bf400bf480bf500bf580bf600bf680bf700bf980bfa00bfa80bfb00bfb80bfc00bfc80bfd00bfd80bfe00bfe80c0080c0100c0180c0200c0280c0300c0380c0400c0480c0500c0580c0600c0680c0700c0780c0800c0880c0900c0980c0a00c0a80c0b00c0b80c0c00c0c80c0d00c0d80c0e00c0e80c1f00c6010c8080c8100c8180c8200c8280c8300c8380c8400c8480c8500c8580c8600c8680c8700c8780c8800c8880c8900c8980c8a00c8a80c8b00c8b80c8c00c8c80c8d00c8d80c8e00c8e80c8f00c9000d0000d0080d0100d0180d0200d0280d0300d0380d0400d0480d0500d0580d0600d0680d0700d0780d0800d0880d0900d0980d0a00d0a80d0b00d0b80d0c00d0c80d0d00d0d80d0e00d0e80d0f00d8020d8080d8100d8180d8200d8280d8300d8380d8400d8480d8500d8580d8600d8680d8700d8780d8800d8880d8900d8980d8a00d8aa0d8b00d8b80d8c00d8c80d8d00d8d80d8e00d8e80e0050e0080e0100e0180e0200e0680e0700e0780e0800e0880e0900e0980e5280e6600e75e0e80a0e8100e8180e8200e8280e8600e8680e8700e8780e8800e8880e8900e9300eb580ed380ee400ee500ef480f00f0f0100f0180f0200f0280f0300f0380f0400f0480f0500f0580f0600f0680f0700f0780f0800f0880f0900f8170f8180f8200f8280f8300f8380f8400f8480f8500f8580f8600f8680f8700f87c0f8800f8880f8900fc981002410028100301003810040100481005010058100601007e10080100881009010098104a0106a8107cc107d01084010848108881089010898108a0108a8108b0108b8108c0108c8108d010982109d810de0110881109011098110a0110a8110b0110b8110c0110c8110d0110d8110e0112e81189111898118a0118a8118b0118b8118c0118c8118d0118d8118e0118e811cf0120a8120b0120b8120c0120c8120d0120d8120e0120e8120f0128d9128e0128e8128f0130e0130e8130f0136db138e0138e8138f013cd813fd5140d8140e0140e8140f0142d0143881439014398143a0143a8143b0143b8143c0143c8145801477e14880148881489014898148a0148a8148b0148b8148c0148c8148d0148d8148e0148e81497c1507c15080150881509015098150a0150a8150b0150b8150c0150c8150d0150d8150e0150e81587e15880158881589015898158a0158a8158b0158b8158c0158c8158d0158d8158e0158e8159f0160d5160d8160e0160e8160f0168db168e0168e8168f0170e0170e8170f0176da178e0178e8178f0179d817fcf17fd0180d0180d8180e0180e8180f0181a8181b0181b8181c0181c8183a0185981879218898188a0188a8188b0188b8188c0188c8188d0188d8188e0188e81899018f89190881909019098190a0190a8190b0190b8190c0190c8190d0190d8190e0190e819782198881989019898198a0198a8198b0198b8198c0198c8198d0198d8198e0198e819af019b8019d7f1a0801a0881a0901a0981a0d51a0d81a0e01a0e81a0f01a67c1a8801a8881a8901a8db1a8e01a8e81a8f01ae7b1b07b1b0801b0881b0901b0e01b0e81b0f01b6db1b8801b8881b8901b8e01b8e81b8f01ba7c1bc981bdd81bfd61c07e1c0801c0881c0901c0981c0d81c0e01c0e81c0f01c4a01c4d01c7a81c7b01c7b81c7c01c7c81c8821c8881c8901c8981c8a01c8a81c8b01c8b81c8c01c8c81c8d01c8d81c8e01c8e81d0871d0881d0901d0981d0a01d0a81d0b01d0b81d0c01d0c81d0d01d0d81d0e01d0e81d8901d8981d8a01d8a81d8b01d8b81d8c01d8c81d8d01d8d81d8e01e0a51e0a81e0b01e0b81e0c01e0c8";
const SCRIPT_DOT=[.6988,.3732];
let scriptMode=false,scriptAt=0,scriptScale=1,beamSprite=null;
// Every formation (name, O-H, I-O, Script Ohio) is centred on this one horizontal line.
function stageY(){return H*.485}
// The script silhouette's dots span rows 0-240 of 245; centre that span on the stage line.
function scriptTarget([x,y]){
 return {x:W/2+(x-.5)*480*scriptScale,y:stageY()+(y-120/245)*245*scriptScale};
}
function beginScript(resizing=false){
 scriptMode=true;
 scriptScale=Math.min(stageWidth()/480,Math.max(60,H-180)*.65/245,2.23);
 const n=SCRIPT_GRID.length/5,count=Math.min(W<650?540:920,n);
 const points=Array.from({length:count},(_,i)=>{
   const j=5*Math.round(i*(n-1)/(count-1));
   const pt=scriptTarget([parseInt(SCRIPT_GRID.slice(j,j+3),16)/480,parseInt(SCRIPT_GRID.slice(j+3,j+5),16)/245]);
   return [pt.x,pt.y];
 });
 regroup(points,W<650?Math.max(1.1,W/205):2.75,resizing);
 if(resizing)return;
 setStatus('A BUCKEYE TRADITION');
}
const motes=Array.from({length:44},(_,i)=>({u:.12+Math.random()*.86,v:Math.random()*2-1,r:.6+Math.random()*1.1,s:.4+Math.random()*.9,p:i*1.7}));
function dotLabel(){
  const first=($('first').value.trim()||'').toUpperCase(),last=($('last').value.trim()||'').toUpperCase();
  if(!first)return 'YOU';
  if(first.length<=12)return first;
  return (first[0]+(last[0]||'')).replace(/[^A-Z]/g,'')||'YOU';
}
function displayName(){
  const first=$('first').value.trim(),last=$('last').value.trim();
  if(!first)return 'You';
  if(first.length<=14)return first[0].toUpperCase()+first.slice(1);
  return (first[0]+(last[0]||'')).toUpperCase();
}
function useBuckeye(){return window.asmeCelebrationOptions?.buckeyeDot!==false}
function crowd(){noise(1.9,.027,850);noise(1.5,.015,2300,.08);noise(1.1,.011,420,.15)}
function buzz(pattern){try{navigator.vibrate?.(pattern)}catch(error){}}
function landDot(){
  const t=scriptTarget(SCRIPT_DOT);
  pop(t.x,t.y,W<650?110:170,W<650?6:8);
  const power=Math.min(22,Math.max(W/80,H/50));
  cannon(W*.02,H*.9,-1.05,W<650?45:90,power,.45);cannon(W*.98,H*.9,Math.PI+1.05,W<650?45:90,power,.45);
  crowd();buzz([18,40,70]);crowdFlash(W<650?140:320);
}
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
// Where the dot is, how it is turned (for the buckeye's roll), and where its label sits.
function dotPosition(elapsed){
  const t=scriptTarget(SCRIPT_DOT),s=scriptScale;
  const baseY=scriptTarget([.5,1]).y+26*s,baseX=t.x,r=dotRadius(),settle=.8;
  if(elapsed<DOT.arrive){
    // Rolls in from the right edge with small hops along the bottom of the script.
    const u=Math.max(0,(elapsed-DOT.walk)/(DOT.arrive-DOT.walk)),e=1-Math.pow(1-u,2);
    const x=W+40+(baseX-(W+40))*e,hop=Math.abs(Math.sin(u*Math.PI*5))*11*Math.max(.7,s*.75)*(1-u*.35);
    return {x,y:baseY-hop,ly:baseY,rot:settle+(x-baseX)/r,squash:0};
  }
  if(elapsed<DOT.leap){
    // Settles, crouches, and gathers for the leap.
    const u=(elapsed-DOT.arrive)/(DOT.leap-DOT.arrive),c=Math.sin(u*Math.PI);
    return {x:baseX,y:baseY+c*3*s,ly:baseY,rot:settle,squash:c*.9};
  }
  if(elapsed<DOT.land){
    const u=(elapsed-DOT.leap)/(DOT.land-DOT.leap),e=smooth(u);
    const y=baseY+(t.y-baseY)*e-Math.sin(Math.PI*u)*46*s;
    return {x:baseX+(t.x-baseX)*e,y,ly:y,rot:settle-(1-e)*Math.PI*2,squash:-Math.sin(Math.PI*u)*.35};
  }
  const a=elapsed-DOT.land,wob=Math.exp(-a*5);
  return {x:t.x,y:t.y,ly:t.y,rot:settle+Math.sin(a*17)*.32*wob,squash:Math.sin(a*22)*.5*wob};
}
function dotRadius(){return useBuckeye()?Math.max(9,10.5*scriptScale):Math.max(5.4,7.2*scriptScale)}
// A soft followspot cone, drawn once: narrow at the lamp, wide and brighter at the pool,
// with feathered edges so it reads as light in haze rather than a shape.
function makeBeam(){
  const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
  if(!g?.createLinearGradient)return null;
  for(let y=0;y<512;y++){
    const t=y/511,half=128*(.05+.95*t),a=(.16+.84*Math.pow(t,1.6))*Math.min(1,t/.06)*(t>.72?Math.pow(Math.max(0,(1-t)/.28),1.5):1);
    const grad=g.createLinearGradient(128-half,0,128+half,0);if(!grad)return null;
    grad.addColorStop(0,'rgba(255,243,226,0)');grad.addColorStop(.2,`rgba(255,243,226,${(a*.16).toFixed(3)})`);
    grad.addColorStop(.38,`rgba(255,245,232,${(a*.62).toFixed(3)})`);grad.addColorStop(.5,`rgba(255,247,236,${a.toFixed(3)})`);
    grad.addColorStop(.62,`rgba(255,245,232,${(a*.62).toFixed(3)})`);grad.addColorStop(.8,`rgba(255,243,226,${(a*.16).toFixed(3)})`);grad.addColorStop(1,'rgba(255,243,226,0)');
    g.fillStyle=grad;g.fillRect(0,y,256,1);
  }
  return c;
}
function drawShade(cx,cy,amount){
  if(amount<=0)return;
  // The house lights go down: dark everywhere except a soft circle around the dot.
  const inner=Math.max(70,95*scriptScale);
  const g=dc.createRadialGradient(cx,cy,inner*.55,cx,cy,inner*3.6);
  for(let i=0;i<=8;i++){const k=i/8;g.addColorStop(k,`rgba(2,5,12,${(.66*smooth(k)*amount).toFixed(3)})`)}
  dc.fillStyle=g;dc.fillRect(0,0,W,H);
}
function drawBeams(aim,strength,spread,t){
  if(strength<=0)return;
  beamSprite??=makeBeam();
  const R=Math.max(64,80*scriptScale)*spread;
  dc.save();dc.globalCompositeOperation='lighter';
  for(const [x0,y0] of towers()){
    const head=towerHead(),bloom=dc.createRadialGradient(x0,y0,head.w*.3,x0,y0,head.w*1.15);
    bloom.addColorStop(0,`rgba(255,244,224,${(.24*Math.min(1,strength)).toFixed(3)})`);bloom.addColorStop(1,'rgba(255,244,224,0)');
    dc.globalAlpha=1;dc.fillStyle=bloom;dc.beginPath();dc.arc(x0,y0,head.w*1.15,0,7);dc.fill();
  }
  dc.globalCompositeOperation='source-over';towers().forEach(([x0,y0],side)=>lampHead(dc,x0,y0,side,Math.min(1,strength)));dc.globalCompositeOperation='lighter';
  if(beamSprite)for(const [x0,y0] of towers()){
    const dx=aim.x-x0,dy=aim.y-y0,len=Math.hypot(dx,dy)+R*.9,bw=R*2.4;
    dc.save();dc.translate(x0,y0);dc.rotate(Math.atan2(dy,dx)-Math.PI/2);
    dc.globalAlpha=Math.min(1,.34*strength);dc.drawImage(beamSprite,-bw/2,0,bw,len);
    // Dust drifting through the beam.
    dc.fillStyle='#fff6ea';
    for(const m of motes){
      const u=(m.u+t*.00002*m.s)%1,across=Math.sin(t*.0004*m.s+m.p)*.35+m.v*.5,w=bw*(.05+.95*u)*.5;
      dc.globalAlpha=Math.max(0,(1-Math.abs(across)*1.6))*.5*Math.min(1,strength)*u;
      dc.beginPath();dc.arc(across*w,u*len,m.r,0,7);dc.fill();
    }
    dc.restore();
  }
  // Warm pool of light where the beams meet.
  const pool=dc.createRadialGradient(aim.x,aim.y,0,aim.x,aim.y,R*1.3);
  pool.addColorStop(0,`rgba(255,246,232,${(.26*strength).toFixed(3)})`);pool.addColorStop(.5,`rgba(255,240,220,${(.11*strength).toFixed(3)})`);pool.addColorStop(1,'rgba(255,240,220,0)');
  dc.globalAlpha=1;dc.fillStyle=pool;dc.beginPath();dc.arc(aim.x,aim.y,R*1.3,0,7);dc.fill();
  dc.restore();
}
// Ohio's buckeye, drawn flat in two tones: a chestnut shell and its tan "eye", cut off by the shell's edge.
function drawBuckeye(x,y,r,rot,squash){
  dc.save();dc.translate(x,y);dc.scale(1+squash*.18,1-squash*.18);
  dc.fillStyle='#7a3518';dc.beginPath();dc.arc(0,0,r,0,7);dc.fill();
  dc.save();dc.beginPath();dc.arc(0,0,r,0,7);dc.clip();
  dc.fillStyle='#dcc095';dc.beginPath();dc.arc(Math.cos(rot)*r*.36,Math.sin(rot)*r*.36,r*.52,0,7);dc.fill();
  dc.restore();dc.restore();
}
function drawScarletDot(x,y,r,squash){
  dc.save();dc.translate(x,y);dc.scale(1+squash*.2,1-squash*.2);
  const g=dc.createRadialGradient(-r*.35,-r*.4,r*.05,0,0,r);
  g.addColorStop(0,'#ff6a7c');g.addColorStop(.45,'#D71920');g.addColorStop(1,'#8f0010');
  dc.fillStyle=g;dc.beginPath();dc.arc(0,0,r,0,7);dc.fill();dc.restore();
}
// Letter-spaced caps, drawn one character at a time so every browser spaces them alike.
function trackedText(text,x,y,track){
  const widths=[...text].map(ch=>dc.measureText(ch).width),total=widths.reduce((a,b)=>a+b,0)+track*(text.length-1);
  let cx=x-total/2;dc.textAlign='left';
  [...text].forEach((ch,i)=>{dc.fillText(ch,cx,y);cx+=widths[i]+track});
  return total;
}
// The name floats just under the dot on the way in (clear of the lettering) and just above it once
// it has dotted the i, in the celebration's heavy sans.
// The buckeye's name tag uses Montserrat Black. Fetch just that weight, once, when the show starts.
function loadNameFont(){
  if(document.getElementById('asme-celebration-name-font'))return;
  const link=document.createElement('link');link.id='asme-celebration-name-font';link.rel='stylesheet';
  link.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@900&display=swap';
  link.onload=()=>document.fonts?.load('900 20px Montserrat').catch(()=>{});
  document.head.appendChild(link);
}
function drawLabel(x,y,below,alpha){
  if(alpha<=0)return;
  // Spaced Montserrat capitals, like the back of a band jersey, small enough not to compete with Script Ohio.
  // Until Montserrat arrives (or if it never does) the system font stands in.
  const small=W<650,nameSize=small?13:Math.round(Math.min(20,14+scriptScale*2.2)),name=displayName().toUpperCase(),track=Math.round(nameSize*.2);
  dc.save();dc.font=`900 ${nameSize}px Montserrat,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif`;
  const spaced='letterSpacing' in dc;if(spaced)dc.letterSpacing=track+'px';
  // Letter spacing also trails the last letter; nudge right by half of it so the name stays centred.
  x+=spaced?track/2:0;
  const half=dc.measureText(name).width/2+10,lx=Math.min(W-half,Math.max(half,x)),gap=small?9:12;
  dc.globalAlpha=alpha;dc.shadowColor='rgba(0,0,0,.7)';dc.shadowBlur=12;dc.fillStyle='#ffffff';dc.textAlign='center';
  dc.textBaseline=below?'top':'alphabetic';dc.fillText(name,lx,below?y+gap:y-gap);
  dc.restore();
}
function drawLockup(pos,r,elapsed){
  const appear=smooth((elapsed-DOT.walk-.1)/.4),leaving=1-smooth((elapsed-DOT.leap)/.18),arriving=smooth((elapsed-DOT.land-.05)/.35);
  drawLabel(pos.x,pos.ly+r,true,appear*leaving);
  if(elapsed>=DOT.land)drawLabel(pos.x,pos.y-r-smooth((elapsed-DOT.land)/.5)*6,false,arriving);
}
function renderDot(t,elapsed){
  if(elapsed<DOT.dim)return;
  const pos=dotPosition(elapsed),r=dotRadius(),landed=elapsed>=DOT.land,since=elapsed-DOT.land;
  const aim=pos;
  // Lamps strike up, flare as the dot lands, then the stadium lights come back up.
  const strike=smooth((elapsed-DOT.dim)/.5),flare=landed?.8*Math.exp(-since*7):0,release=landed?1-smooth((since-.3)/.85):1;
  drawShade(aim.x,aim.y,strike*(landed?1-smooth((since-.05)/.65):1));
  drawBeams(aim,(strike+flare)*release,landed?1+smooth(since/.9)*.7:1,t);
  if(landed){
    const z=Math.min(1,since/.8);dc.save();dc.strokeStyle='#D71920';
    for(const [k,lag] of [[1,0],[.6,.14]]){const q=Math.max(0,Math.min(1,(z-lag)/(1-lag)));if(q<=0||q>=1)continue;dc.globalAlpha=(1-q)*k;dc.lineWidth=2.5;dc.beginPath();dc.arc(pos.x,pos.y,r+130*scriptScale*q,0,7);dc.stroke()}
    dc.restore();
  }
  dc.globalAlpha=1;
  if(useBuckeye())drawBuckeye(pos.x,pos.y,r,pos.rot,pos.squash);
  else drawScarletDot(pos.x,pos.y,r,pos.squash);
  drawLockup(pos,r,elapsed);
  dc.globalAlpha=1;
}
function finish(){
 if(!active)return;clearTimers();
 for(let i=0;i<3;i++)$('scene'+i).classList.remove('visible');scene=-1;$('flash').classList.remove('go');particles.length=0;
 setStatus('WELCOME, BUCKEYE');
 const first=$('first').value.trim()||'Buckeye',lastName=$('last').value.trim(),year=$('year').value.trim();
 $('welcomeName').textContent=first;$('cardName').textContent=(first+' '+lastName).toUpperCase();
 $('cardYear').textContent=/^20\d{2}$/.test(year)?year:'FUTURE ENGINEER';
 $('linkedinPanel').classList.remove('show');$('linkedinBackdrop').classList.remove('open');$('linkedinBackdrop').setAttribute('aria-hidden','true');$('linkedInHelper').setAttribute('aria-expanded','false');$('shareNote').style.display='none';
 // Finish the lettering fade before revealing the final card.
 const formation=$('formation');formation.classList.remove('script-exit');
 const revealFinal=()=>{
  if(!active)return;
  scriptMode=false;dots=[];groups=[];formation.style.display='none';formation.classList.remove('script-exit');dc?.clearRect(0,0,W,H);
  $('final').classList.add('show');$('skipBtn').style.display='none';$('exitBtn').style.display='inline-flex';$('linkedInHelper').focus();
  if(!reduced)cardFinale();
 };
 if(!reduced&&formation.style.display!=='none'){
  void formation.offsetWidth;formation.classList.add('script-exit');later(revealFinal,340);
 }else revealFinal();
}
// Night-game backdrop: a curved bowl of stands with a faint crowd, a scarlet ribbon on the rim,
// light towers in the top corners (where the followspots hang) and phone flashes in the seats.
let stadiumCache=null,crowdSeats=[],flashes=[],flashClock=0,flashBurst=0;
// The Horseshoe seen from the field: the stands rise from the bottom of the screen and curve up both
// sides, leaving the middle open for the formations.
function bowl(){return {cx:W/2,cy:H*.3,rx:W*.62,ry:H*.58}}
function arcY(cx,cy,rx,ry,x){const k=(x-cx)/rx;return Math.abs(k)>=1?null:cy+ry*Math.sqrt(1-k*k)}
function makeStadium(){
  const c=document.createElement('canvas');c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
  const g=c.getContext('2d');if(!g?.createLinearGradient||!g.ellipse)return null;g.setTransform(dpr,0,0,dpr,0,0);
  const b=bowl(),small=W<650;crowdSeats=[];
  // Stands: everything outside the bowl's opening, a little lighter at the rim where the field lights reach.
  const stands=g.createLinearGradient(0,H*.6,0,H);stands.addColorStop(0,'#101d31');stands.addColorStop(1,'#080f1b');
  g.fillStyle=stands;g.beginPath();g.rect(-50,-50,W+100,H+100);g.ellipse(b.cx,b.cy,b.rx,b.ry,0,0,Math.PI*2);g.fill('evenodd');
  // Crowd: rows of small dots following the curve of the stands, like the lettering's dots.
  const row=small?6:7.5,gap=small?5:6.5,size=small?1.5:1.9;let n=0;
  for(let r=1;r<80;r++){
    const rx=b.rx+r*row*b.rx/b.ry,ry=b.ry+r*row,depth=r/30;
    if((arcY(b.cx,b.cy,rx,ry,0)??H+1)>H+4&&(arcY(b.cx,b.cy,rx,ry,b.cx)??H+1)>H+4)break;
    if(r%6===0){g.strokeStyle='rgba(140,168,206,.09)';g.lineWidth=1;g.beginPath();g.ellipse(b.cx,b.cy,rx-row/2*b.rx/b.ry,ry-row/2,0,0,Math.PI);g.stroke();continue}
    const offset=(r%2)*gap/2;
    for(let x=offset;x<=W;x+=gap){
      const y=arcY(b.cx,b.cy,rx,ry,x);if(y==null||y>H+2||Math.random()<.1)continue;
      const pick=Math.random(),a=Math.max(.16,.62-depth*.35);
      g.fillStyle=pick<.17?`rgba(196,38,56,${a.toFixed(2)})`:pick<.27?`rgba(226,233,243,${(a*.8).toFixed(2)})`:`rgba(92,114,146,${a.toFixed(2)})`;
      g.fillRect(x-size/2,y-size/2,size,size);if((n++)%2===0)crowdSeats.push([x,y]);
    }
  }
  // Rim of the bowl with a scarlet ribbon along it.
  g.strokeStyle='rgba(160,186,220,.26)';g.lineWidth=1.5;g.beginPath();g.ellipse(b.cx,b.cy,b.rx,b.ry,0,0,Math.PI);g.stroke();
  g.strokeStyle='rgba(187,0,0,.5)';g.lineWidth=small?2:3;g.beginPath();g.ellipse(b.cx,b.cy,b.rx+(small?3:4)*b.rx/b.ry,b.ry+(small?3:4),0,0,Math.PI);g.stroke();
  // Light towers, flat like the buckeye: a braced lattice mast rising from the stands, a catwalk and
  // a lamp head angled toward the field with round lamps, each with a warm halo.
  const head=towerHead();
  towers().forEach(([x,y],side)=>{
    const base=arcY(b.cx,b.cy,b.rx,b.ry,x)??H,top=y+head.h/2+3,wb=small?5:8,wt=small?2.5:4;
    const at=(k,dir)=>[x+dir*(wt+(wb-wt)*k),top+(base-top)*k];
    // Solid all the way up: lighter steel rails with a lit edge facing the field, so the mast never
    // fades into the night sky and the lamps never look like they are floating.
    for(const dir of [-1,1]){const [ax,ay]=at(0,dir),[bx,by]=at(1,dir);
      g.strokeStyle='#43587a';g.lineWidth=small?1.8:2.6;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();
      if(dir===(side?-1:1)){g.strokeStyle='rgba(190,210,236,.35)';g.lineWidth=small?.7:1;g.beginPath();g.moveTo(ax+dir*.6,ay);g.lineTo(bx+dir*.6,by);g.stroke()}}
    g.strokeStyle='#34476a';g.lineWidth=small?1:1.3;const rungs=Math.max(4,Math.round((base-top)/(small?14:20)));
    g.beginPath();for(let i=0;i<rungs;i++){const [ax,ay]=at(i/rungs,i%2?1:-1),[bx,by]=at((i+1)/rungs,i%2?-1:1);g.moveTo(ax,ay);g.lineTo(bx,by)}g.stroke();
    const glow=g.createRadialGradient(x,y,0,x,y,head.w*1.9);glow.addColorStop(0,'rgba(255,240,214,.2)');glow.addColorStop(1,'rgba(255,240,214,0)');
    g.fillStyle=glow;g.beginPath();g.arc(x,y,head.w*1.9,0,7);g.fill();
    lampHead(g,x,y,side,1);
  });
  return c;
}
function crowdFlash(n){flashBurst+=n}
function addFlash(){if(!crowdSeats.length)return;const s=crowdSeats[(Math.random()*crowdSeats.length)|0];const life=random(90,230);flashes.push({x:s[0],y:s[1],life,max:life})}
function drawStadium(delta){
  try{
    if(!stadiumCache)stadiumCache={img:makeStadium()};
    if(!stadiumCache.img)return;
    sky.drawImage(stadiumCache.img,0,0,W,H);
    // A steady trickle of camera flashes, plus bursts at the big moments.
    flashClock+=delta/1000*(W<650?9:20);while(flashClock>=1){flashClock--;addFlash()}
    if(flashBurst>0){const n=Math.min(flashBurst,Math.ceil(flashBurst*delta/260));flashBurst-=n;for(let i=0;i<n;i++)addFlash()}
    sky.fillStyle='#ffffff';
    for(let i=flashes.length-1;i>=0;i--){const f=flashes[i];f.life-=delta;if(f.life<=0){flashes.splice(i,1);continue}
      const a=f.life/f.max;sky.globalAlpha=a*.3;sky.beginPath();sky.arc(f.x,f.y,4.5,0,7);sky.fill();sky.globalAlpha=a;sky.beginPath();sky.arc(f.x,f.y,1.5,0,7);sky.fill()}
    sky.globalAlpha=1;
  }catch(error){stadiumCache={img:null}}
}
// Fireworks behind the card as it is stamped into place.
function cardFinale(){
  const box=$('card').closest('.credential-scene')?.getBoundingClientRect();
  // On phones the card can start below the fold: then the fireworks fill the top of the screen.
  const visible=box&&box.width&&box.top<H*.75&&box.bottom>0;
  const cx=visible?box.left+box.width/2:W/2,cy=visible?box.top+box.height/2:H*.32,rx=visible?box.width*.62:W*.36,ry=visible?box.height*.7:H*.16;
  const spots=[[-1,-.8],[1,-.9],[-.2,-1.25],[-1.1,.5],[1.1,.4]];
  exp.classList.add('finale');later(()=>exp.classList.remove('finale'),3400);
  spots.forEach(([dx,dy],i)=>later(()=>{pop(cx+dx*rx,cy+dy*ry,W<650?60:95,random(4,7))},300+i*200));
  later(()=>buzz([12,30,24]),620);crowdFlash(W<650?70:160);
}
function play(){
 loadNextEvent();
 exp.classList.remove('finale');flashes.length=0;flashBurst=0;if(!active){
   captureProfile();
 returnFocus=document.activeElement;previousOverflow=document.body.style.overflow;
 background=[...document.body.children].filter(el=>el!==exp).map(el=>[el,el.inert]);
 background.forEach(([el])=>el.inert=true);
 }
 cancelAnimationFrame(raf);stopAudio();skipped=false;dots=[];groups=[];if(!reduced)size();
 exp.setAttribute('aria-hidden','false');
 clearTimers();
 scriptMode=false;active=true;particles=[];
 exp.classList.add('active');document.body.style.overflow='hidden';$('final').scrollTop=0;$('card').style.transform='';
 $('final').classList.remove('show');$('formation').classList.remove('script-exit');$('flash').classList.remove('go');
 $('skipBtn').style.display='inline-flex';$('exitBtn').style.display='none';
 $('linkedinBackdrop').classList.remove('open');$('linkedinBackdrop').setAttribute('aria-hidden','true');
 // The show opens on one quiet beat: the stadium lights come up, then the welcome lands on the downbeat.
 exp.classList.remove('lights-up');void exp.offsetWidth;exp.classList.add('lights-up');
 loadNameFont();exp.focus();setScene(0);seqStart=performance.now();setStatus('INITIALIZING');
 if(reduced){finish();return}
 last=seqStart;raf=requestAnimationFrame(frame);
 const lights=nameInLights(),times=showTimes(lights);
 showTiming=times;
 const at=(time,fn)=>later(fn,Math.round(time*1000));
 at(times.welcome,()=>{
   setScene(1);setStatus('WELCOME TO THE BUCKEYE FAMILY');
   const power=Math.min(26,Math.max(W/72,H/45));cannon(W*.015,H*.82,-.85,W<650?85:155,power,.62);cannon(W*.985,H*.82,Math.PI+.85,W<650?85:155,power,.62);
 });
 if(lights)at(times.name,()=>{showFormation(lights);setStatus('WELCOME, '+lights)});
 at(times.oh,()=>{
   if(lights)moveWord('O-H');else showFormation('O-H');
   setStatus('THE BEST DAMN ENGINEERING COMMUNITY');
 });
 at(times.io,()=>moveWord('I-O'));
 scriptAt=seqStart+times.script*1000;
 at(times.script,beginScript);
 at(times.script+DOT.walk,()=>{
   const label=dotLabel();
   setStatus(label==='YOU'?'YOU DOT THE I':label+' DOTS THE I');
 });
 at(times.script+DOT.land,landDot);
 at(times.script+DOT.end,finish);
 soundtrack();
}

function nameInLights(){
  if(window.asmeCelebrationOptions?.nameInLights===false)return '';
  const name=($('first').value.trim()||'').toUpperCase();
  // Letters in any Latin script (José, Zoë), plus straight or curly apostrophes and hyphens; 2-10 characters.
  return /^\p{Lu}[\p{Lu}'\u2019\-]{1,9}$/u.test(name)?name:'';
}
function close(){
 exp.classList.remove('finale');cancelAnimationFrame(raf);
 exp.setAttribute('aria-hidden','true');
 background.forEach(([el,state])=>el.inert=state);background=[];
 clearTimers();stopAudio();if(ctxAudio)ctxAudio.suspend();noiseBuffer=null;recordings.clear();showTiming=null;
 scriptMode=false;active=false;exp.classList.remove('active');
 document.body.style.overflow=previousOverflow;returnFocus?.focus();
 $('final').classList.remove('show');$('formation').classList.remove('script-exit');$('formation').style.display='none';
 $('linkedinBackdrop').classList.remove('open');$('linkedinBackdrop').setAttribute('aria-hidden','true');
 particles=[];dots=[];groups=[];flashes=[];crowdSeats=[];stadiumCache=null;
 if(sky)for(const id of ['sky','burst','dotcanvas'])$(id).width=0;
}
function frame(t){
 if(!active||reduced)return;
 const delta=Math.max(0,Math.min(32,t-last||16));last=t;
 // Crowd and star changes are slow. Keep the foreground at display speed.
 if(!lastSky||t-lastSky>=32){
   sky.clearRect(0,0,W,H);sky.fillStyle=glow;sky.fillRect(0,0,W,H);
   for(let s of stars){sky.globalAlpha=s.a*(.7+.3*Math.sin(t*.001*s.f));sky.fillStyle='#cddff3';sky.beginPath();sky.arc(s.x*W,s.y*H,s.r,0,7);sky.fill()}sky.globalAlpha=1;drawStadium(lastSky?Math.min(64,t-lastSky):delta);lastSky=t;
 }
 
 if($('formation').style.display!=='none'){
   dc.clearRect(0,0,W,H);renderFormation(t);
   if(scriptMode)renderDot(t,(t-scriptAt)/1000);
 }
 if(burstDirty)fx.clearRect(0,0,W,H);
 burstDirty=particles.length>0;
 const step=delta/16,drag=Math.pow(.993,step);
 for(let i=particles.length-1;i>=0;i--){
   const p=particles[i];
   p.x+=p.vx*step;p.y+=p.vy*step;p.vy+=(p.gravity??.055)*step;
   p.vx*=drag;p.angle+=p.rot*step;p.life-=step;
   if(p.life<0||(p.y>H+24&&p.vy>0)||(p.x< -24&&p.vx<0)||(p.x>W+24&&p.vx>0)){
     particles.splice(i,1);continue;
   }
   fx.save();fx.translate(p.x,p.y);fx.rotate(p.angle);
   fx.globalAlpha=Math.min(1,p.life/(p.fade||35));fx.fillStyle=p.col;
   if(p.type==='rect')fx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
   else{fx.beginPath();fx.arc(0,0,p.w/2,0,7);fx.fill()}
   fx.restore();
 }
 if(!$('final').classList.contains('show')||particles.length||burstDirty||exp.classList.contains('finale'))raf=requestAnimationFrame(frame);
 else raf=0;
}

// Draws the shareable card. Resolves to {blob,filename}, or null when it cannot be made.
async function renderCardBlob(){
  try{await chapterLogo.decode()}catch(error){return null}

  // Actual landscape member-card artwork, not a square post containing a second card.
  const c=document.createElement('canvas'); c.width=1600;c.height=1000;
  const g=c.getContext('2d'), w=c.width,h=c.height;
  const base=g.createLinearGradient(0,0,w,h);
  base.addColorStop(0,'#C6142D');base.addColorStop(.47,'#A30022');base.addColorStop(1,'#520012');
  g.fillStyle=base;g.fillRect(0,0,w,h);
  // Subtle machined-metal lines and dimensional highlights
  g.save();g.strokeStyle='rgba(255,255,255,.065)';g.lineWidth=1;
  for(let i=-900;i<2400;i+=18){g.beginPath();g.moveTo(i,0);g.lineTo(i+650,h);g.stroke()}
  g.restore();
  const glow=g.createRadialGradient(1450,80,20,1450,80,850);
  glow.addColorStop(0,'rgba(255,196,208,.29)');glow.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=glow;g.fillRect(0,0,w,h);
  // Large precision gear watermark, with vector teeth (rather than a font emoji).
  g.save();g.translate(1340,660);g.rotate(-.12);
  g.fillStyle='rgba(255,255,255,.07)';g.beginPath();
  for(let k=0;k<96;k++){const a=k*Math.PI*2/96,r=(k%8<4?300:272);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
  g.closePath();g.moveTo(155,0);g.arc(0,0,155,0,Math.PI*2,true);g.fill('evenodd');
  g.restore();
  // Use the chapter's actual logo, rendered in white against scarlet.
  const logoWidth=780,logoHeight=logoWidth*chapterLogo.naturalHeight/chapterLogo.naturalWidth;
  g.save();g.filter='brightness(0) invert(1)';g.drawImage(chapterLogo,90,90,logoWidth,logoHeight);g.restore();
  // Buckeye mark / border box at top right
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;
  g.strokeRect(1190,107,302,112);
  g.fillStyle='#fff';g.font='800 26px Arial, sans-serif';g.fillText('SCARLET & GRAY',1216,151);
  g.font='700 19px Arial, sans-serif';g.fillText('BUCKEYE ENGINEERS',1220,185);
  // Personal name—on one line where possible, with intentional baseline
  const name=(($('first').value.trim()+' '+$('last').value.trim()).trim()||'FUTURE BUCKEYE').toUpperCase();
  g.fillStyle='rgba(255,255,255,.78)';g.font='700 23px Arial, sans-serif';
  g.fillText('WELCOME TO THE COMMUNITY',105,552);
  let fs=116;g.font=`900 ${fs}px Arial, sans-serif`;
  while(g.measureText(name).width>1370 && fs>46){fs-=2;g.font=`900 ${fs}px Arial, sans-serif`}
  g.fillStyle='#fff';g.fillText(name,96,688);
  g.fillStyle='rgba(255,255,255,.68)';g.fillRect(104,741,1390,2);
  // Footer takes the same hierarchy as the preview card.
  g.fillStyle='#fff';g.font='800 27px Arial, sans-serif';g.fillText('COMMUNITY',105,818);
  g.fillText('CLASS',570,818);
  g.fillStyle='rgba(255,255,255,.92)';g.font='700 34px Arial, sans-serif';g.fillText('ASME OSU',105,862);
  const year=$('year').value.trim();
  g.fillText(/^20\d{2}$/.test(year)?year:'FUTURE ENGINEER',570,862);
  g.save();g.translate(1260,831);g.rotate(-.11);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=4;g.strokeRect(-8,-47,264,92);
  g.fillStyle='#fff';g.font='bold 23px Arial, sans-serif';g.fillText('BUILT TO',33,-6);g.fillText('MAKE AN IMPACT',10,25);g.restore();
  // fine edge details
  g.strokeStyle='rgba(255,255,255,.38)';g.lineWidth=3;g.strokeRect(20,20,1560,960);
  const safe=name.replace(/[^a-z0-9]+/gi,'-');
  const filename='ASME-Ohio-State-Card-'+safe+'.png';
  const png=c.toDataURL('image/png');
  window.dispatchEvent(new CustomEvent('asme:card-export',{detail:{png}}));
  return new Promise(resolve=>c.toBlob(blob=>resolve(blob?{blob,filename}:null),'image/png'));
}
async function downloadWelcomeGraphic(){
  const card=await renderCardBlob();if(!card)return false;
  const a=document.createElement('a');a.download=card.filename;
  const url=URL.createObjectURL(card.blob);a.href=url;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  return true;
}
// Phones that can share image files get a two-step flow: copy the caption, then
// share the card straight into the LinkedIn app from the phone's share menu.
function phoneShare(){
  try{return !!navigator.canShare&&matchMedia('(pointer: coarse)').matches&&navigator.canShare({files:[new File([''],'card.png',{type:'image/png'})]})}catch(error){return false}
}
let preparedCard=null;
function prepareCard(){preparedCard=renderCardBlob().catch(()=>null);return preparedCard}
function round(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
$('downloadCard').addEventListener('click',downloadWelcomeGraphic);
async function copyLinkedInText(value){
 if(navigator.clipboard&&window.isSecureContext){try{await navigator.clipboard.writeText(value);return true}catch(error){}}
 const field=document.createElement('textarea');field.value=value;field.style.position='fixed';field.style.left='-9999px';document.body.appendChild(field);field.select();let ok=false;try{ok=document.execCommand('copy')}catch(error){}field.remove();return ok;
}
let captionStyle='simple';
const captionOptions={
 simple:`I'm joining ASME at The Ohio State University!

Looking forward to meeting fellow engineering students, learning from industry speakers, and getting involved in chapter events this year.

#ASME #OhioState #MechanicalEngineering`,
 career:`I'm excited to join ASME at The Ohio State University.

I'm looking forward to hearing from engineers about their work, exploring different career paths, and connecting what I'm learning in class with the challenges engineers tackle every day.

Excited to learn from this community and contribute as I go.

#ASME #OhioState #MechanicalEngineering`,
 community:`I'm joining the ASME community at The Ohio State University!

I'm looking forward to meeting students across class years, sharing ideas, and getting involved in the chapter's technical talks, career events, and socials.

Excited to make new connections and help build a welcoming engineering community on campus.

#ASME #OhioState #MechanicalEngineering`
};
function linkedInPrompt(){return captionOptions[captionStyle]||captionOptions.simple}
let shareStep=1,manualCopy=false,sharePhone=false;
function renderShareStep(step){
 shareStep=step;
 const first=step===1,phone=sharePhone;
 $('captionStyle').closest('.caption-choices').hidden=!first;
 exp.querySelector('.linkedin-caption-label').hidden=!first;$('captionPreview').hidden=!first;
 $('copyLinkedIn').hidden=!first;$('shareCard').hidden=!(phone&&step===2);$('downloadFromPanel').hidden=phone||step!==2;$('openLinkedIn').hidden=phone||step!==3;
 $('editCaption').hidden=first;$('shareSummary').hidden=first;
 $('shareStage').textContent=phone?['','Step 1 of 2 · Caption','Step 2 of 2 · Share'][step]:['','Step 1 of 3 · Caption','Step 2 of 3 · Your card','Step 3 of 3 · LinkedIn'][step];
 exp.querySelector('.linkedin-intro').textContent=phone?['','Choose a caption and copy it to get started.','Your caption is copied. Share your card next.'][step]:['','Choose a caption and copy it to get started.','Your caption is copied. Save your card next.','You’re ready to finish your post on LinkedIn.'][step];
 $('shareSummary').textContent=phone?'Tap the button below, then pick LinkedIn from your phone’s share menu. If the caption is not filled in, paste it into your post.':step===2?'Download your ASME card so you can attach it to your post.':'Your caption is copied and your card download has started. Open a new LinkedIn post, paste the caption, and attach your card.';
 $('shareNote').style.display='none';
}
$('captionStyle').addEventListener('change',event=>{captionStyle=event.target.value;$('captionPreview').textContent=linkedInPrompt();manualCopy=false;$('copyLinkedIn').querySelector('span').textContent='Copy caption & continue';renderShareStep(1)});
$('editCaption').addEventListener('click',()=>{manualCopy=false;$('copyLinkedIn').querySelector('span').textContent='Copy caption & continue';renderShareStep(1);$('captionStyle').focus()});

function showPromptMessage(title,text,footer){
  const safe=text.replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
  $('shareNote').style.display='block';
  $('shareNote').innerHTML=`<strong>${title}</strong><span class="prompt-preview">${safe}</span>${footer}`;
}
function dismissLinkedIn(){
 $('linkedinBackdrop').classList.remove('open');$('linkedinBackdrop').setAttribute('aria-hidden','true');
 $('linkedInHelper').setAttribute('aria-expanded','false');$('linkedInHelper').focus();
}
$('linkedInHelper').addEventListener('click',()=>{
 $('linkedinBackdrop').classList.add('open');$('linkedinBackdrop').setAttribute('aria-hidden','false');
 $('linkedinPanel').classList.add('show');$('linkedInHelper').setAttribute('aria-expanded','true');
 $('captionPreview').textContent=linkedInPrompt();sharePhone=phoneShare();if(sharePhone)prepareCard();renderShareStep(sharePhone?Math.min(shareStep,2):shareStep);
 $('closeLinkedIn').focus();
});
$('closeLinkedIn').addEventListener('click',dismissLinkedIn);
$('final').addEventListener('click',event=>{if(event.target===$('final')&&!$('linkedinBackdrop').classList.contains('open'))close()});
$('linkedinBackdrop').addEventListener('click',e=>{if(e.target===$('linkedinBackdrop'))dismissLinkedIn()});

$('downloadFromPanel').addEventListener('click',async()=>{
 $('downloadFromPanel').disabled=true;
 try{if(await downloadWelcomeGraphic()){renderShareStep(3);$('openLinkedIn').focus()}else{$('shareNote').style.display='block';$('shareNote').textContent='The card could not be downloaded. Please try again.'}}
 catch(error){$('shareNote').style.display='block';$('shareNote').textContent='The card could not be downloaded. Please try again.'}
 finally{$('downloadFromPanel').disabled=false}
});
$('copyLinkedIn').addEventListener('click',async()=>{
 $('copyLinkedIn').disabled=true;
 try{
  if(manualCopy||await copyLinkedInText(linkedInPrompt())){manualCopy=false;renderShareStep(2);$(sharePhone?'shareCard':'downloadFromPanel').focus()}
  else{manualCopy=true;$('copyLinkedIn').querySelector('span').textContent='I’ve copied it · Continue';$('shareNote').style.display='block';$('shareNote').textContent='Automatic copying was blocked. Select the caption above and copy it, then continue.';$('copyLinkedIn').focus()}
 }finally{$('copyLinkedIn').disabled=false}
});
$('shareCard').addEventListener('click',async()=>{
 $('shareCard').disabled=true;
 try{
  const card=await(preparedCard||prepareCard());
  if(!card)throw new Error('card');
  const file=new File([card.blob],card.filename,{type:'image/png'});
  await navigator.share({files:[file],title:'My ASME OSU card',text:linkedInPrompt()});
  $('shareNote').style.display='block';$('shareNote').textContent='Shared. If LinkedIn did not fill in your caption, paste it into your post.';
 }catch(error){
  if(error?.name==='AbortError')return;
  // Sharing is not available after all: fall back to download, then open LinkedIn.
  sharePhone=false;renderShareStep(2);$('downloadFromPanel').focus();
  $('shareNote').style.display='block';$('shareNote').textContent='Sharing did not open. Download your card instead, then add it to a LinkedIn post.';
 }finally{$('shareCard').disabled=false}
});
$('openLinkedIn').addEventListener('click',()=>{
  window.open('https://www.linkedin.com/feed/','_blank','noopener,noreferrer');
  $('linkedinPanel').classList.add('show');
  $('shareNote').style.display='block';
  $('shareNote').textContent='LinkedIn opened in a new tab. Paste your caption into a new post and attach your downloaded card.';
});


// GroupMe comes first. Confirmation after returning starts the full timeline.
const pendingKey='asme-groupme-pending-v1';
let pending=false,away=false;
const existingReturnPanel=document.getElementById('asme-groupme-return');
const returnPanel=existingReturnPanel||document.createElement('section');
returnPanel.id='asme-groupme-return';
returnPanel.className='join-welcome-card';
returnPanel.setAttribute('aria-labelledby','asme-groupme-return-title');
if(!existingReturnPanel)returnPanel.innerHTML=`<div class="join-welcome-visual" aria-hidden="true"><div class="join-welcome-keepsake"><img class="join-keepsake-logo" alt="" src="${chapterLogoSrc}"><span class="join-keepsake-name">YOUR NEXT CHAPTER</span></div></div><div class="join-eyebrow">Step 3 · Welcome card</div><h3 id="asme-groupme-return-title">Get your welcome card.</h3><p id="asme-groupme-return-message" role="status">Return after joining GroupMe to get your card and celebrate.</p><button type="button" class="asme-return-confirm" disabled>Join GroupMe first</button><a class="asme-return-reopen" target="_blank" rel="noopener noreferrer" hidden>Reopen GroupMe →</a>`;
(trigger.closest('.join-groupme-step')||trigger).insertAdjacentElement('afterend',returnPanel);
const joinPage=document.querySelector('.asme-join-page');
joinPage.classList.add('asme-join-three-step');
const award=joinPage.querySelector('.join-proof-award');
if(award)award.innerHTML='<span class="join-proof-award-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 13v5M9 18h6v3H9zM7 21h10"/></svg></span><span class="join-award-copy"><strong>2026 Chapter Achievement Award</strong><small>ASME recognition</small></span>';

const intro=joinPage.querySelector('.join-intro');
intro.querySelector(':scope > p').textContent='Meet employers, build friendships, and find your next opportunity with ASME OSU.';
const formHeading=joinPage.querySelector('.join-form-heading');
formHeading.querySelector('h2').textContent='Join the newsletter.';
const groupCopy=trigger.closest('.join-groupme-step-copy');
trigger.closest('.join-groupme-step').querySelector('.join-groupme-step-number')?.remove();
// Put helper text before actions, so every card ends with its primary button.
const groupHelper=groupCopy.querySelector('small');
if(groupHelper)groupCopy.appendChild(groupHelper);
groupCopy.appendChild(trigger);
for(const child of [...groupCopy.children]){
  if(child.tagName==='BR'||(child.tagName==='P'&&!child.textContent.trim()&&![...child.children].some(el=>el.tagName!=='BR')))child.remove();
}
const signupForm=joinPage.querySelector('#asmeNewsletterForm');
const signupStatus=joinPage.querySelector('#asmeNewsletterStatus');
const submitWrap=signupForm.querySelector('.join-submit-wrap');if(signupStatus&&submitWrap)submitWrap.before(signupStatus);
returnPanel.append(returnPanel.querySelector('.asme-return-reopen'),returnPanel.querySelector('.asme-return-confirm'));
for(const child of [...returnPanel.children]){
  if(child.tagName==='BR'||(child.tagName==='P'&&!child.textContent.trim()&&!child.id&&![...child.children].some(el=>el.tagName!=='BR')))child.remove();
}

groupCopy.querySelector('h3').textContent='Quick updates.';
groupCopy.querySelector('p').textContent='Event reminders and chapter conversation, all in one place.';
groupCopy.querySelector('small').textContent='Join, then come back for Step 3.';
const progress=joinPage.querySelector('.join-flow-progress');
for(const station of [...progress.querySelectorAll('.join-flow-progress-step,.join-flow-progress-line')])progress.appendChild(station);
for(const child of [...progress.children]){
  if(child.tagName==='BR'||(child.tagName==='P'&&!child.textContent.trim()&&![...child.children].some(el=>el.tagName!=='BR')))child.remove();
}

progress.setAttribute('aria-label','Three steps to join the ASME OSU community');
const existingWelcomeProgress=document.getElementById('joinWelcomeProgress');
const thirdProgress=existingWelcomeProgress||document.createElement('div');
thirdProgress.className='join-flow-progress-step join-flow-progress-step--welcome';
thirdProgress.id='joinWelcomeProgress';
thirdProgress.innerHTML='<span class="join-flow-progress-number">3</span><span><strong>Welcome card</strong><small>Your Buckeye keepsake</small></span>';
const progressLine=document.createElement('span');progressLine.className='join-flow-progress-line';progressLine.setAttribute('aria-hidden','true');
if(!existingWelcomeProgress)progress.append(progressLine,thirdProgress);
let welcomed=false;
const confirmJoin=returnPanel.querySelector('.asme-return-confirm');
const reopenGroup=returnPanel.querySelector('.asme-return-reopen');
reopenGroup.href=trigger.href;
function savePending(value){try{if(value)sessionStorage.setItem(pendingKey,String(Date.now()));else sessionStorage.removeItem(pendingKey)}catch(error){/* The in-memory flow also works when storage is unavailable. */}}
function showReturnPanel(){
  returnPanel.classList.add('is-ready');confirmJoin.disabled=false;confirmJoin.textContent="I've joined — get my card";
  reopenGroup.hidden=false;document.getElementById('joinGroupMeProgress').classList.remove('is-current');thirdProgress.classList.add('is-current');
  document.getElementById('asme-groupme-return-title').textContent='Your card is waiting.';
  document.getElementById('asme-groupme-return-message').textContent="Finish joining in GroupMe, then confirm below. We'll start your celebration from the very beginning.";

}
function beginGroupMe(event){
  if(!event.isTrusted||event.defaultPrevented)return;
  captureProfile();pending=true;away=false;savePending(true);showReturnPanel();
  document.getElementById('asme-groupme-return-title').textContent='Your card is waiting.';
  document.getElementById('asme-groupme-return-message').textContent="Finish joining in GroupMe, then return to Step 3 for your welcome celebration and card.";
  // Leave navigation to the anchor so popup blockers do not intercept it.
}
function returnedFromGroupMe(){
  if(!pending||active||document.visibilityState==='hidden')return;
  showReturnPanel();
  if(away){
    document.getElementById('asme-groupme-return-title').textContent='Ready for your card?';
    document.getElementById('asme-groupme-return-message').textContent="If you've finished joining, confirm below to start your welcome from the beginning. Still need to join? Reopen GroupMe.";
    returnPanel.scrollIntoView({block:'nearest',behavior:'auto'});
  }
}
for(const link of document.querySelectorAll('.asme-join-page a[href]')){
  if(link.href!==trigger.href)continue;
  link.target='_blank';link.rel='noopener noreferrer';link.addEventListener('click',beginGroupMe);
}
reopenGroup.addEventListener('click',beginGroupMe);
window.addEventListener('blur',()=>{if(pending)away=true});
window.addEventListener('focus',returnedFromGroupMe);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&pending)away=true;else returnedFromGroupMe()});
confirmJoin.addEventListener('click',event=>{
  if(!event.isTrusted||(!pending&&!welcomed)||active)return;
  pending=false;welcomed=true;savePending(false);
  returnPanel.classList.add('is-complete');thirdProgress.classList.remove('is-current');thirdProgress.classList.add('is-complete');
  document.getElementById('joinGroupMeProgress').classList.add('is-complete');
  confirmJoin.textContent='Replay celebration';reopenGroup.hidden=true;
  document.getElementById('asme-groupme-return-title').textContent='Your ASME OSU card.';
  document.getElementById('asme-groupme-return-message').textContent='Replay the celebration or download your personalized card.';
  play();
  // Closing the experience should return to the permanent GroupMe link.
  returnFocus=confirmJoin;
});

try{const saved=Number(document.currentScript?.dataset.groupmePending||sessionStorage.getItem(pendingKey));if(saved&&Date.now()-saved<30*60*1000){pending=true;away=true;showReturnPanel();returnedFromGroupMe()}else savePending(false)}catch(error){}
// The next timed chapter event from the public calendar feed, shown on the final screen.
const NON_CHAPTER=/classes begin|census date|last day of regularly|final exams?|break\b|winter recess|commencement|fee due|new year|no classes|offices (?:closed|open)/i;
function eventParts(event){
  const start=new Date(event.start),zone='America/New_York',fmt=o=>start.toLocaleString('en-US',{...o,timeZone:zone});
  const where=(event.location||'').trim();
  return {month:fmt({month:'short'}),day:fmt({day:'numeric'}),date:fmt({weekday:'long',month:'long',day:'numeric'})+', ',when:[fmt({weekday:'short'})+' '+fmt({hour:'numeric',minute:'2-digit'}),where].filter(Boolean).join(' · ')};
}
function googleCalendarLink(event){
  const compact=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const start=new Date(event.start);let end=new Date(event.end);if(!(end>start))end=new Date(start.getTime()+3600000);
  const url=new URL('https://calendar.google.com/calendar/render');
  url.searchParams.set('action','TEMPLATE');url.searchParams.set('text',event.title);url.searchParams.set('dates',compact(start)+'/'+compact(end));url.searchParams.set('ctz','America/New_York');
  if(event.location)url.searchParams.set('location',event.location);
  url.searchParams.set('details',(event.description?event.description+'\n\n':'')+'ASME at Ohio State · https://org.osu.edu/asme/calendar/');
  return url.href;
}
function pickNextEvent(feed){
  const now=Date.now(),limit=now+75*86400000;
  const upcoming=(feed?.events||[]).filter(e=>e&&e.title&&!e.allDay&&!NON_CHAPTER.test(e.title)&&new Date(e.start).getTime()>now&&new Date(e.start).getTime()<limit).sort((a,b)=>new Date(a.start)-new Date(b.start));
  return upcoming.find(e=>/\bASME\b/i.test(e.title))||upcoming[0]||null;
}
let eventRequested=false;
function loadNextEvent(){
 if(eventRequested||typeof window.fetch!=='function')return;
 eventRequested=true;
 window.fetch(new URL('../../data/calendar-events.json',experienceSrc)).then(r=>r.ok?r.json():null).then(feed=>{
  const event=pickNextEvent(feed);if(!event)return;
  const parts=eventParts(event);$('nextMonth').textContent=parts.month;$('nextDay').textContent=parts.day;
  $('nextTitle').textContent=event.title.trim();$('nextDate').textContent=parts.date;$('nextWhen').textContent=parts.when;$('nextWhen').title=parts.when;$('nextAdd').href=googleCalendarLink(event);
  $('nextEvent').hidden=false;$('seal').hidden=true;
}).catch(()=>{eventRequested=false});
}
$('again').addEventListener('click',play);$('skipBtn').addEventListener('click',()=>{skipped=true;stopAudio();finish()});$('exitBtn').addEventListener('click',close);$('soundBtn').addEventListener('click',()=>{sound=!sound;if(sound)unlockAudio();$('soundBtn').setAttribute('aria-label',sound?'Mute sound':'Turn sound on');$('soundBtn').title=sound?'Mute sound':'Turn sound on';$('soundBtn').setAttribute('aria-pressed',String(sound));if(sound){if(active&&!skipped)soundtrack()}else stopAudio()});const card=$('card');card.addEventListener('pointermove',e=>{if(reduced)return;const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(1100px) rotateY(${x*23-7}deg) rotateX(${-y*18+3}deg) scale(1.035)`});card.addEventListener('pointerleave',()=>card.style.transform='rotateY(-12deg) rotateX(5deg)');})();
