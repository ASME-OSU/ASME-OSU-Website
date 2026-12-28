import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
const html=await readFile(new URL('../Join Page.html',import.meta.url),'utf8');
const source=await readFile(new URL('../assets/celebration/experience.js',import.meta.url),'utf8');
function setup(reduced=false,configure=()=>{},beforePlay=()=>{}){
 const dom=new JSDOM(html,{url:'http://127.0.0.1:8787/',runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;w.innerWidth=1440;w.innerHeight=900;w.matchMedia=()=>({matches:reduced});
 const timers=[];let frame;w.setTimeout=(fn,delay)=>{timers.push({fn,delay});return timers.length};w.clearTimeout=()=>{};w.requestAnimationFrame=fn=>{frame=fn;return 1};w.cancelAnimationFrame=()=>{};
 const drawings=[];const contexts=new Map();
 w.HTMLCanvasElement.prototype.getContext=function(){if(!contexts.has(this)){
  const burst=this.id==='asme-celebration-burst';
  contexts.set(this,new Proxy({getImageData:()=>({data:new Uint8ClampedArray(w.innerWidth*w.innerHeight*4)}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),measureText:text=>({width:String(text).length*8}),translate(x,y){if(burst)drawings.push({x,y})}},{get:(o,k)=>k in o?o[k]:()=>{}}));
 }return contexts.get(this)};
 configure(w);w.eval(source);beforePlay(w);w.document.querySelector('#asme-celebration-again').click();
 return{dom,w,timers,drawings,tick:t=>frame?.(t)};
}
test('side cannons cover both edges and are cleared before the O–H formation',()=>{
 const t=setup();t.timers.find(x=>x.delay===690).fn();t.tick(16);
 assert.ok(t.drawings.length>150);
 const xs=t.drawings.map(p=>p.x);assert.ok(Math.max(...xs)-Math.min(...xs)>t.w.innerWidth*.9);
 t.drawings.length=0;t.timers.find(x=>x.delay===2070).fn();t.tick(32);
 assert.equal(t.drawings.length,0,'No confetti is drawn over the next scene');t.dom.window.close();
});
test('reduced motion goes directly to the card without confetti',()=>{
 const t=setup(true);assert.ok(t.w.document.querySelector('#asme-celebration-final').classList.contains('show'));
 assert.equal(t.drawings.length,0);assert.ok(!t.timers.some(x=>x.delay===690));
 let contexts=0;t.w.AudioContext=class{constructor(){contexts++}};
 t.w.document.querySelector('#asme-celebration-soundBtn').click();
 t.w.document.querySelector('#asme-celebration-again').click();
 assert.equal(contexts,0);t.dom.window.close();
});

test('only the final backdrop closes the celebration; sharing dismissal stays separate',()=>{
 const t=setup();const d=t.w.document;d.querySelector('#asme-celebration-skipBtn').click();
 assert.equal(d.querySelector('.asme-c-topbar .wordmark'),null);
 d.querySelector('.finalinner').click();assert.equal(d.querySelector('#asme-celebration-experience').getAttribute('aria-hidden'),'false');
 d.querySelector('#asme-celebration-linkedInHelper').click();assert.ok(d.querySelector('#asme-celebration-linkedinBackdrop').classList.contains('open'));
 d.querySelector('#asme-celebration-final').click();assert.equal(d.querySelector('#asme-celebration-experience').getAttribute('aria-hidden'),'false');
 d.querySelector('#asme-celebration-linkedinBackdrop').click();assert.ok(!d.querySelector('#asme-celebration-linkedinBackdrop').classList.contains('open'));
 assert.equal(d.querySelector('#asme-celebration-experience').getAttribute('aria-hidden'),'false');
 d.querySelector('#asme-celebration-final').click();assert.equal(d.querySelector('#asme-celebration-experience').getAttribute('aria-hidden'),'true');t.dom.window.close();
});

test('each caption option updates the preview and copies the selected text without em dashes',async()=>{
 const t=setup();const d=t.w.document;d.querySelector('#asme-celebration-skipBtn').click();d.querySelector('#asme-celebration-linkedInHelper').click();let copied='';d.execCommand=()=>{copied=d.querySelector('textarea').value;return true};const variants=new Set();
 for(const option of d.querySelectorAll('#asme-celebration-captionStyle option')){
  const select=d.querySelector('#asme-celebration-captionStyle');select.value=option.value;select.dispatchEvent(new t.w.Event('change'));const preview=d.querySelector('#asme-celebration-captionPreview').textContent;variants.add(preview);assert.ok(preview.length>100);assert.ok(!preview.includes('—'));d.querySelector('#asme-celebration-copyLinkedIn').click();await new Promise(resolve=>setImmediate(resolve));assert.equal(copied,preview);
 }assert.equal(variants.size,3);t.dom.window.close();
});

test('sharing reveals one main action at a time and can return to caption editing',async()=>{
 const t=setup();const w=t.w,d=w.document;d.querySelector('#asme-celebration-skipBtn').click();d.querySelector('#asme-celebration-linkedInHelper').click();
 const actions=()=>[...d.querySelectorAll('.linkedin-steps button')].filter(b=>!b.hidden).map(b=>b.id);
 assert.deepEqual(actions(),['asme-celebration-copyLinkedIn']);d.execCommand=()=>true;
 d.querySelector('#asme-celebration-copyLinkedIn').click();await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(actions(),['asme-celebration-downloadFromPanel']);
 w.HTMLImageElement.prototype.decode=async()=>{};
 const gradients=[];w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({measureText:()=>({width:100}),createLinearGradient:(...args)=>{gradients.push(args);return{addColorStop(){}}},createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 w.HTMLCanvasElement.prototype.toDataURL=()=> 'data:image/png;base64,AA==';w.HTMLCanvasElement.prototype.toBlob=fn=>fn(new w.Blob(['test']));w.URL.createObjectURL=()=> 'blob:test';w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=()=>{};
 d.querySelector('#asme-celebration-downloadFromPanel').click();await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(actions(),['asme-celebration-openLinkedIn']);assert.deepEqual(gradients,[[0,0,1600,1000]],'PNG has only its background gradient, without a diagonal shimmer');
 d.querySelector('#asme-celebration-editCaption').click();assert.deepEqual(actions(),['asme-celebration-copyLinkedIn']);assert.equal(d.querySelector('#asme-celebration-captionPreview').hidden,false);t.dom.window.close();
});

test('Script Ohio finishes fading before the final screen appears',()=>{
 const t=setup();const d=t.w.document;t.timers.find(x=>x.delay===2070).fn();t.timers.find(x=>x.delay===4830).fn();t.timers.find(x=>x.delay===8630).fn();
 assert.equal(d.querySelector('#asme-celebration-final').classList.contains('show'),false);
 assert.equal(d.querySelector('#asme-celebration-formation').classList.contains('script-exit'),true);
 t.timers.find(x=>x.delay===340).fn();
 assert.equal(d.querySelector('#asme-celebration-formation').style.display,'none');
 assert.equal(d.querySelector('#asme-celebration-final').classList.contains('show'),true);
 assert.equal(d.querySelectorAll('.tiny-note,.helper-note').length,0);t.dom.window.close();
});


function mockAudio(w,oscillators,calls){
  const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
  w.AudioContext=class{
   constructor(){this.currentTime=0;this.state='running';this.destination={}}
   resume(){this.state='running'} suspend(){this.state='suspended'}
   createDynamicsCompressor(){return{threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){}}}
   createGain(){return{gain:param(),connect(){}}}
   createBuffer(channels,length){return{length,getChannelData:()=>[]}}
   createBiquadFilter(){return{frequency:param(),Q:param(),connect(){}}}
   createBufferSource(){const o={connect(){},disconnect(){},start(time,offset){o.startTime=time;o.offset=offset},stop(time){if(time===undefined)o.cancelled=true}};calls.push(o);return o}
   createOscillator(){const o={frequency:{setValueAtTime(value){o.pitch=value},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(time){o.startTime=time},stop(time){if(time===undefined)o.cancelled=true;else o.endTime=time}};oscillators.push(o);return o}
  };
}

for(const named of [false,true])test((named?'With name':'Without name')+' — synthesized fallback is opt-in, resumes at the current scene, and cancels on mute, replay, skip and close',()=>{
 const oscillators=[],calls=[];let clock=0;
 const beat=.69,cut=named?0:2,offset=cut-1,script=(8-offset)*beat;
 const t=setup(false,w=>{
  w.performance.now=()=>clock;
  if(named)w.document.getElementById('FIRSTNAME').value='Brutus';
  mockAudio(w,oscillators,calls);
 });
 const d=t.w.document,button=d.querySelector('#asme-celebration-soundBtn');
 assert.equal(oscillators.length,0,'Sound starts off');button.click();
 assert.ok(oscillators.length>32);assert.equal(button.getAttribute('aria-pressed'),'true');
 const lead=oscillators.filter(o=>o.type==='triangle');
 const midi=o=>Math.round(69+12*Math.log2(o.pitch/440));
 assert.deepEqual(lead.map(midi),[68,68,67,68,65,68,63,63,72,73,68,73,70,68,67,68].slice(cut),'Second tenor, Time and change through O-hi-o');
 const onsets=[0,1.5,2,3,4,5,6,7.5,8,8.5,9,10,11,13,15,17,21].slice(cut);
 lead.forEach((note,i)=>{
   assert.ok(Math.abs(note.startTime-(onsets[i]-offset)*beat)<1e-9);
   assert.ok(Math.abs(note.endTime-(onsets[i+1]-offset)*beat)<.01);
 });
 for(const n of [0,2,4,6,8].filter(n=>n>offset)){
   const ms=Math.round(lead[onsets.indexOf(n)].startTime*1000);
   assert.ok(t.timers.some(x=>x.delay===ms),'Formation on beat '+n);
 }
 // The tap first plays a one-sample silent buffer, which is what lets iPad and iPhone make sound.
 const unlock=calls.filter(o=>o.buffer?.length===1);
 assert.equal(unlock.length,1,'Sound button unlocks audio inside the tap');assert.equal(unlock[0].startTime,0);
 const noises=()=>calls.filter(o=>o.buffer?.length!==1);
 assert.deepEqual(noises().map(o=>Math.round(o.startTime*1000)),[4,4,5,5,6,6,7,7].map(n=>(n-offset)*690));
 const ship=lead[onsets.indexOf(11)].startTime;
 assert.ok(Math.abs(ship-(script+2.07))<1e-9&&t.timers.some(x=>x.delay===Math.round(ship*1000)));
 assert.ok(oscillators.some(o=>o.pitch<150),'Independent bass/chord support is present');
 assert.ok(t.timers.some(x=>x.delay===(14-offset)*690-340),'Card arrives on the held O');
 button.click();assert.ok([...oscillators,...noises()].every(o=>o.cancelled));
 clock=3100;const before=oscillators.length;button.click();const resumed=oscillators.slice(before);assert.ok(resumed.length<before);assert.ok(resumed.every(o=>o.startTime>=0)&&Math.min(...resumed.map(o=>o.startTime))<.6,'Unmuting joins the current musical position');
 const current=lead.find(o=>o.startTime<=3.1&&o.endTime>3.1);
 assert.equal(midi(resumed[0]),midi(current));assert.ok(Math.abs(resumed[0].endTime-current.endTime+3.1)<1e-9);
 d.querySelector('#asme-celebration-again').click();assert.ok(resumed.every(o=>o.cancelled));
 d.querySelector('#asme-celebration-skipBtn').click();assert.ok(oscillators.every(o=>o.cancelled));
 d.querySelector('#asme-celebration-again').click();d.querySelector('#asme-celebration-exitBtn').click();assert.ok(oscillators.every(o=>o.cancelled));t.dom.window.close();
});

test('the new member dots the i: their dot lands with a burst before the card',()=>{
 const t=setup(false,w=>{w.document.getElementById('FIRSTNAME').value='Brutus'});const d=t.w.document;
 d.querySelector('#asme-celebration-again').click();
 t.timers.find(x=>x.delay===2070).fn();
 assert.equal(d.querySelector('#asme-celebration-status').textContent,'WELCOME, BRUTUS','The name follows the welcome, before O-H');
 t.timers.find(x=>x.delay===3450).fn();assert.equal(d.querySelector('#asme-celebration-status').textContent,'THE BEST DAMN ENGINEERING COMMUNITY');
 t.timers.find(x=>x.delay===4830).fn();
 assert.ok(!t.timers.some(x=>x.delay===8630),'O-H and I-O move later when the name leads');
 assert.ok(t.timers.some(x=>x.delay===6210),'Name in lights pushes Script Ohio back');
 t.timers.find(x=>x.delay===6210).fn();
 t.drawings.length=0;t.timers.find(x=>x.delay===8280).fn();t.tick(16);
 assert.ok(t.drawings.length>100,'Landing bursts confetti');
 assert.equal(d.querySelector('#asme-celebration-status').textContent,'A BUCKEYE TRADITION');
 t.timers.find(x=>x.delay===6900).fn();assert.equal(d.querySelector('#asme-celebration-status').textContent,'BRUTUS DOTS THE I');
 assert.ok(t.timers.some(x=>x.delay===6210+3800),'Card follows the dot');t.dom.window.close();
});

test('the short celebration announces the dot without a first name',t=>{
 const scene=setup(false,w=>{w.document.getElementById('FIRSTNAME').value=''});
 t.after(()=>scene.dom.window.close());
 scene.timers.find(x=>x.delay===5520).fn();
 assert.equal(scene.w.document.querySelector('#asme-celebration-status').textContent,'YOU DOT THE I');
});

test('name in lights is skipped for long names and can be switched off',()=>{
 const long=setup(false,w=>{w.document.getElementById('FIRSTNAME').value='Maximiliana'});long.w.document.querySelector('#asme-celebration-again').click();
 assert.ok(!long.timers.some(x=>x.delay===6210));long.dom.window.close();
 const off=setup(false,w=>{w.document.getElementById('FIRSTNAME').value='Brutus';w.asmeCelebrationOptions={nameInLights:false}});off.w.document.querySelector('#asme-celebration-again').click();
 assert.ok(!off.timers.some(x=>x.delay===6210));assert.ok(off.timers.some(x=>x.delay===8630));off.dom.window.close();
});

test('phones that can share files get a two-step LinkedIn flow',async()=>{
 const t=setup(false,w=>{w.matchMedia=q=>({matches:q.includes('coarse')});w.navigator.canShare=()=>true;w.File=w.File||class{};});const w=t.w,d=w.document;
 let shared=null;w.navigator.share=async data=>{shared=data};
 w.HTMLImageElement.prototype.decode=async()=>{};
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 w.HTMLCanvasElement.prototype.toDataURL=()=> 'data:image/png;base64,AA==';w.HTMLCanvasElement.prototype.toBlob=fn=>fn(new w.Blob(['png'],{type:'image/png'}));
 d.querySelector('#asme-celebration-skipBtn').click();d.querySelector('#asme-celebration-linkedInHelper').click();
 const actions=()=>[...d.querySelectorAll('.linkedin-steps button')].filter(b=>!b.hidden).map(b=>b.id);
 assert.equal(d.querySelector('#asme-celebration-shareStage').textContent,'Step 1 of 2 · Caption');
 d.execCommand=()=>true;d.querySelector('#asme-celebration-copyLinkedIn').click();await new Promise(resolve=>setImmediate(resolve));
 assert.deepEqual(actions(),['asme-celebration-shareCard']);
 d.querySelector('#asme-celebration-shareCard').click();await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(shared.files.length,1);assert.match(shared.text,/ASME/);
 assert.match(d.querySelector('#asme-celebration-shareNote').textContent,/Shared/);t.dom.window.close();
});

test('the card logo loads from the shared logo file instead of an inline copy',()=>{
 assert.ok(!source.includes('data:image/png;base64'));assert.ok(Buffer.byteLength(source)<84000);
 const t=setup();assert.match(t.w.document.querySelector('.asme-card-chapter-logo').src,/chapter-logo\.webp$/);t.dom.window.close();
});

test('the final screen shows the next chapter event with a calendar link',async()=>{
 const soon=new Date(Date.now()+5*86400000).toISOString(),later=new Date(Date.now()+5*86400000+3600000).toISOString(),earlier=new Date(Date.now()+86400000).toISOString();
 const feed={events:[{title:'Spring Break',start:earlier,end:earlier,allDay:true},{title:'Career Fair',start:earlier,end:earlier,allDay:false},{title:'ASME poker night',start:soon,end:later,allDay:false,location:'Scott Laboratory E141'}]};
 const t=setup(false,w=>{w.fetch=async()=>({ok:true,json:async()=>feed})});const d=t.w.document;await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(d.querySelector('#asme-celebration-nextEvent').hidden,false);assert.equal(d.querySelector('#asme-celebration-seal').hidden,true);
 assert.equal(d.querySelector('#asme-celebration-nextTitle').textContent,'ASME poker night');
 assert.match(d.querySelector('#asme-celebration-nextWhen').textContent,/Scott Laboratory E141/);assert.match(d.querySelector('#asme-celebration-nextDate').textContent,/day, /);
 assert.equal(d.querySelector('#asme-celebration-nextDay').textContent.length>0,true);assert.equal(d.querySelector('.next-kicker'),null,'No separate accent label');
 assert.match(d.querySelector('#asme-celebration-nextAdd').href,/^https:\/\/calendar\.google\.com\/calendar\/render\?action=TEMPLATE/);t.dom.window.close();
 const empty=setup(false,w=>{w.fetch=async()=>({ok:false})});await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(empty.w.document.querySelector('#asme-celebration-nextEvent').hidden,true);assert.equal(empty.w.document.querySelector('#asme-celebration-seal').hidden,false);empty.dom.window.close();
});

test('the dot-the-i scene draws in the canvas without errors, buckeye or scarlet',()=>{
 for(const buckeyeDot of [true,false]){
  let clock=0;const t=setup(false,w=>{w.performance.now=()=>clock;w.document.getElementById('FIRSTNAME').value='Brutus';w.asmeCelebrationOptions={buckeyeDot,nameInLights:false}});
  t.w.document.querySelector('#asme-celebration-again').click();
  t.timers.find(x=>x.delay===2070).fn();t.timers.find(x=>x.delay===3450).fn();t.timers.find(x=>x.delay===4830).fn();
  for(const s of [.1,.5,.9,1.65,1.9,2.2,2.8]){clock=4830+s*1000;t.tick(clock)}
  t.dom.window.close();
 }
});

test('each handoff preserves visible dots and moves them smoothly without trails',()=>{
 let clock=0,visible=[];
 const t=setup(false,w=>{
  w.performance.now=()=>clock;
  w.document.getElementById('FIRSTNAME').value='Brutus';
  const original=w.HTMLCanvasElement.prototype.getContext;
  w.HTMLCanvasElement.prototype.getContext=function(){
   const g=original.call(this);
   if(!this.id){
    // Three overlapping masks with different dot counts exercise both fades.
    g.fillText=word=>{g.word=word};
    g.getImageData=()=>{
     const data=new Uint8ClampedArray(w.innerWidth*w.innerHeight*4);
     const left={'BRUTUS':420,'O-H':480,'I-O':520}[g.word];
     for(let y=410;y<455;y++)for(let x=left;x<800;x++)data[(y*w.innerWidth+x)*4+3]=255;
     return {data};
    };
   }else if(this.id==='asme-celebration-dotcanvas'){
    g.stroke=()=>assert.fail('No stroke trails');
    g.arc=(x,y,r)=>{if(g.globalAlpha>0)visible.push([x,y,r,g.fillStyle])};
   }
   return g;
  };
 });
 const draw=ms=>{clock=ms;visible=[];t.tick(ms);return visible.sort()};
 for(const ms of [2070,3450,4830,6210]){
  const before=draw(ms);
  t.timers.find(x=>x.delay===ms).fn();
  assert.deepEqual(draw(ms),before);
  if(ms>2070){
   const mid=draw(ms+160);
   assert.ok(mid.some(([x,y])=>!before.some(([a,b])=>a===x&&b===y)));
   assert.ok(before.every(([a,b])=>mid.some(([x,y])=>(x-a)**2+(y-b)**2<=60**2)));
  }
  assert.ok(draw(ms+450).length>100);
  if(ms!==6210)assert.deepEqual(draw(ms+580),draw(ms+1380),'At least 800 ms settled');
 }
 t.dom.window.close();
});

test('settled Script Ohio reuses at most 16 paths for the whole formation',()=>{
 let clock=0,arcs=0;
 const fills=[];
 const t=setup(false,w=>{
  w.performance.now=()=>clock;
  w.Path2D=class{moveTo(){} arc(){arcs++}};
  const original=w.HTMLCanvasElement.prototype.getContext;
  w.HTMLCanvasElement.prototype.getContext=function(){
   const g=original.call(this);
   if(this.id==='asme-celebration-dotcanvas')g.fill=path=>{if(path instanceof w.Path2D)fills.push(path)};
   return g;
  };
 });
 for(clock of [2070,3450,4830])t.timers.find(x=>x.delay===clock).fn();
 t.tick(clock+800);
 const paths=fills.splice(0),count=arcs;
 assert.ok(count>500&&paths.length>0&&paths.length<=16);
 t.tick(clock+817);
 assert.equal(arcs,count);
 assert.equal(fills.length,paths.length);
 paths.forEach((path,i)=>assert.equal(fills[i],path));
 t.dom.window.close();
});

test('phone canvases stay idle until play and release their buffers and callbacks on close',()=>{
 let scheduled=false,cancelled=0,before;
 const t=setup(false,w=>{
  w.innerWidth=390;w.innerHeight=844;w.devicePixelRatio=3;
  w.requestAnimationFrame=()=>{scheduled=true;return 1};
  w.cancelAnimationFrame=()=>{scheduled=false};
  w.clearTimeout=()=>cancelled++;
 },w=>{
  w.dispatchEvent(new w.Event('resize'));
  before=w.document.querySelector('#asme-celebration-sky').width;
  assert.equal(scheduled,false);
 });
 const sky=t.w.document.querySelector('#asme-celebration-sky');
 assert.equal(before,300);assert.equal(sky.width,488);assert.equal(scheduled,true);
 t.w.document.querySelector('#asme-celebration-exitBtn').click();
 t.w.dispatchEvent(new t.w.Event('resize'));
 assert.equal(sky.width,0);assert.equal(scheduled,false);
 assert.equal(cancelled,t.timers.length);
 t.dom.window.close();
});

const settle=()=>new Promise(resolve=>setImmediate(resolve));
function recordingFixture(first,{enabled=true,decode,reduced=false}={}){
 const calls=[],oscillators=[],requests=[];
 let now=0;
 const t=setup(reduced,w=>{
  w.document.getElementById('FIRSTNAME').value=first;
  w.asmeCelebrationOptions={nameInLights:enabled};
  w.performance.now=()=>now;
  mockAudio(w,oscillators,calls);
  w.AudioContext.prototype.decodeAudioData=decode|| (async url=>({duration:new URL(url).pathname.endsWith('full.mp3')?15.18:13.8}));
  w.fetch=async (url,options)=>{
   if(!String(url).includes('.mp3'))return {ok:false};
   requests.push([String(url),options.credentials]);
   return {ok:true,arrayBuffer:async()=>String(url)};
  };
 });
 const click=id=>t.w.document.getElementById('asme-celebration-'+id).click();
 return {...t,click,requests,calls,oscillators,tracks:()=>calls.filter(c=>c.buffer?.duration),clock:ms=>now=ms};
}

for(const [first,enabled,file] of [['Zoë',true,'full'],['',true,'short'],['Alexandriana',true,'short'],['Brutus',false,'short']]){
 test('Recorded soundtrack follows the scene selection for '+JSON.stringify(first)+' with lights '+enabled,async t=>{
  const f=recordingFixture(first,{enabled});t.after(()=>f.dom.window.close());
  assert.equal(f.requests.length,0);
  // Even a changed preference after play must not move the in-progress audio to the other timeline.
  f.w.asmeCelebrationOptions.nameInLights=false;
  f.clock(750);f.click('soundBtn');f.clock(1050);await settle();
  assert.deepEqual(f.requests,[['https://asme-osu.github.io/ASME-OSU-Website/assets/celebration/join-'+file+'.mp3?v=20261227-band1','omit']]);
  assert.deepEqual(f.tracks().map(c=>c.offset),[1.05]);
  assert.equal(f.oscillators.length,0);
  assert.deepEqual(f.calls.filter(c=>c.buffer?.length!==1&&!c.buffer.duration).map(c=>Math.round(c.startTime*1000)),
   [0,0,1,1,2,2,3,3].map(n=>(file==='full'?3450:2070)+n*690-750));
  f.click('soundBtn');assert.ok(f.tracks()[0].cancelled);
  f.clock(3300);f.click('soundBtn');await settle();
  assert.deepEqual(f.tracks().map(c=>c.offset),[1.05,3.3]);
  assert.equal(f.requests.length,1);
  f.click('again');await settle();
  assert.ok(f.tracks()[1].cancelled);
  assert.equal(f.tracks()[2].offset,0);
  assert.equal(f.tracks()[2].buffer.duration,13.8);
  f.click('skipBtn');assert.ok(f.tracks().every(c=>c.cancelled));
 });
}

test('A late decode cannot undo mute, skip, close or replay',async t=>{
 for(const action of ['soundBtn','skipBtn','exitBtn','again']){
  const pending=Promise.withResolvers();
  const f=recordingFixture('Brutus',{decode:()=>pending.promise});t.after(()=>f.dom.window.close());
  f.click('soundBtn');await settle();
  f.clock(900);f.click(action);f.clock(1140);
  pending.resolve({duration:15.18});await settle();
  assert.deepEqual(f.tracks().map(c=>c.offset),action==='again'?[.24]:[],action);
  assert.equal(f.oscillators.length,0);
 }
});

test('Blocked or slow media falls back once and never layers two performances',async t=>{
 const pending=Promise.withResolvers();
 const f=recordingFixture('',{decode:()=>pending.promise});t.after(()=>f.dom.window.close());
 f.click('soundBtn');await settle();
 f.clock(1200);f.timers.find(timer=>timer.delay===1200).fn();await settle();
 assert.equal(f.oscillators.filter(o=>o.type==='triangle').length,14);
 pending.resolve({duration:13.8});await settle();
 assert.equal(f.tracks().length,0);
 f.click('again');await settle();
 assert.equal(f.tracks().length,1);
 assert.ok(f.oscillators.every(o=>o.cancelled));
 const blocked=recordingFixture('Jo',{decode:async()=>{throw new Error('decode failed')}});t.after(()=>blocked.dom.window.close());
 blocked.click('soundBtn');await settle();
 assert.equal(blocked.oscillators.filter(o=>o.type==='triangle').length,16);
 assert.equal(blocked.tracks().length,0);
});

test('Reduced motion and an already finished soundtrack never request audio',async t=>{
 for(const reduced of [true,false]){
  const f=recordingFixture('',{reduced});t.after(()=>f.dom.window.close());
  if(!reduced)f.clock(14000);
  f.click('soundBtn');await settle();
  assert.equal(f.requests.length,0);
  assert.equal(f.tracks().length,0);
 }
});
