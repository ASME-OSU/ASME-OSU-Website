// Whole-chat checks for everyday questions: event names, months, sponsors,
// common student questions, and the privacy of the hit-and-miss counts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const instant=Date.parse('2026-12-26T16:00:00Z');
class FixedDate extends Date {constructor(...args){super(...(args.length?args:[instant]));} static now(){return instant;}}
const event=(id,title,start,extra={})=>({id,title,start,end:new Date(+new Date(start)+3600000).toISOString(),...extra});
// Independent of the hourly production calendar.
const calendar={checkedAt:new Date(instant).toISOString(),windowStart:'2026-12-19T00:00:00Z',events:[
 event('skate','ASME ice skating event','2027-01-20T22:30:00Z',{location:'Scott Laboratory E141'}),
 event('cocoa','ASME hot chocolate event','2027-02-03T22:30:00Z',{location:'Scott Laboratory E141'}),
 {id:'bunny',title:'Bunny Volunteering',start:'2027-02-13',end:'2027-02-14',allDay:true},
 event('poker','ASME poker night','2027-02-17T22:30:00Z',{location:'Scott Laboratory E141'}),
 event('pups',"ASME Pups n' Study",'2027-03-03T22:30:00Z',{location:'Scott Laboratory E141'}),
 event('fair','Career Fair','2027-03-30T18:00:00Z'),
 event('gb','ASME GB','2027-03-31T21:30:00Z',{location:'Scott Laboratory E141'}),
 event('derby','ASME Racecar Derby','2027-04-14T21:30:00Z',{location:'Scott Laboratory E141'})
]};
const history={checkedAt:new Date(instant).toISOString(),windowStart:'2026-08-15T00:00:00Z',events:[event('old-honeywell','ASME x Honeywell Info Session','2026-10-07T21:30:00Z'),event('old-study','ASME Study Tables','2026-12-10T22:30:00Z')]};
const gviz=rows=>'google.visualization.Query.setResponse('+JSON.stringify({status:'ok',table:{rows:rows.map(row=>({c:row.map(v=>({v}))}))}})+');';
async function start(options={}){
 const dom=new JSDOM('<main>Chapter website</main>',{url:'https://org.osu.edu/asme/',runScripts:'outside-only'}),w=dom.window,counts=[];
 w.Date=FixedDate;w.AbortSignal=AbortSignal;w.matchMedia=()=>({matches:true});
 if(options.analytics!==false)w.gaplusu=(...args)=>{if(options.analytics==='broken')throw Error('blocked');counts.push(args);};
 if(options.saved)w.sessionStorage.setItem('gearly_state_v1',options.saved);
 w.fetch=async value=>{
  const url=new URL(String(value));let body;
  if(url.pathname.endsWith('/gviz/tq'))body=gviz(url.searchParams.get('sheet')==='Point_Values_Public'?[['gbm','General Body Meeting',5,'','General Body Meeting'],['social','Social / Tabling',4,'','Social / Tabling']]:[['system_status','TESTING']]);
  else if(url.pathname.endsWith('/calendar-events.json'))body=calendar;
  else if(url.pathname.endsWith('/calendar-history.json'))body=history;
  else if(url.pathname.includes('/data/') || url.pathname.includes('/wp-json/') || url.pathname.endsWith('/sprites.json'))body=[];
  else if(/gearly-(data|site|index|officers)\.json$/.test(url.pathname))body=read('assets/gearly/'+url.pathname.split('/').pop());
  else body='<main></main>';
  const text=typeof body==='string'?body:JSON.stringify(body);
  return {ok:true,headers:{get:()=>null},text:async()=>text,json:async()=>JSON.parse(text)};
 };
 for(const file of ['gearly-weighting.js','gearly-search.js','gearly-site.js','gearly-student.js','gearly-live.js','gearly.js'])w.eval(read('assets/gearly/'+file));
 for(let n=0;n<100&&!w.Gearly;n++)await new Promise(resolve=>setTimeout(resolve,2));assert.ok(w.Gearly);
 const latest=()=>[...w.document.querySelectorAll('.gearly-bot')].at(-1);
 return {dom,w,counts,latest,ask:async text=>{await w.Gearly.ask(text);return latest().querySelector('p')?.textContent || latest().textContent;},cards:()=>[...latest().querySelectorAll('a.gearly-card strong')].map(node=>node.textContent),chips:()=>[...w.document.querySelectorAll('.gearly-chip')].map(node=>node.textContent)};
}
// Each entry is one conversation: [question, expected answer, what it must not say].
const conversations=[
 [['when is poker night',/ASME poker night is on Wednesday, February 17 at 5:30 PM\. Location: Scott Laboratory E141/]],
 [['when is the career fair',/Career Fair is on Tuesday, March 30 at 2:00 PM/],['is it free',/Career Fair.*does not specify a cost/]],
 [['when\'s the next general body meeting',/ASME GB is on Wednesday, March 31/]],
 [['what is a gbm',/^GBM is short for general body meeting\. ASME GB is on/]],
 [['is there a hot chocolate thing coming up',/hot chocolate event is on Wednesday, February 3/]],
 [['events in february',/coming up in February/]],
 [['anything in march',/coming up in March/],['anything else?',/everything on the calendar in March/]],
 [['is there anything next semester',/There are 5 more/],['what else',/comes after that.*There are 2 more/],['more',/comes after that/]],
 [['whats going on in may',/don't see a chapter event listed in May\. Next up: ASME ice skating event on Wednesday, January 20/]],
 [["what's happening this weekend",/listed from December 26 to December 27/]],
 [['is there anything after 5',/5 AM or 5 PM/],['pm',/starts after 5:00 PM Eastern/]],
 [['when do you guys usually meet',/^Meeting days can change/]],
 [['where are the meetings',/^Rooms can change/]],
 [['what was the last event',/most recent chapter event on the calendar was ASME Study Tables on Thursday, December 10/]],
 [['has honeywell ever come',/most recent Honeywell event.*October 7/]],
 [['has spacex ever come',/don't see a SpaceX event on the chapter calendar since August 2026.*Current Sponsors/]],
 [['is pratt and whitney coming',/don't see an upcoming Pratt & Whitney event.*Current Sponsors/]],
 [['when is the next company info session',/don't see a company session on the calendar yet/]],
 [['who do i email about points',/^Email asme@osu\.edu/]],
 [['do you need to know how to play poker',/poker night.*does not specify whether prior knowledge/]],
 [['do i need to bring anything to ice skating',/What to bring: The listing does not specify/]],
 [['what does brutus tier include',/^Brutus is \$5,000 a year/]],
 [['who should a recruiter contact',/plan a visit/]],
 [['what do officers do',/what each officer does/]],
 [['what does the treasurer do',/^Treasurer: Keeps chapter finances organized/]],
 [['upcoming events',/coming up/],['tell me about the first one',/ASME ice skating event/],['do i need experience for it',/ice skating.*does not specify/],['what about february',/coming up in February/],['ok how do i join',/^Sign up for the email newsletter/],['and is it free',/free/]],
 [['company info sessions',/don't see a company session on the calendar yet\. Career Fair is on/]],
 [['how much does it cost to sponsor',/\$250.*\$5,000/,/newsletter and GroupMe is free/]],
 [['how do i sponsor',/Pick a tier.*asme@osu\.edu/,/Pratt/]],
 [['what do sponsors get',/what each sponsorship tier includes/]],
 [['can our company host an info session',/^Yes\..*Buckeye tier \(\$1,000\)/]],
 [["i'm a recruiter from GE",/plan a visit/,/leaderboard/]],
 [['my company wants to donate',/Pick a tier/]],
 [['what does asme do',/student chapter of the American Society of Mechanical Engineers.*Our mission/,/About page/]],
 [['why should i join asme',/^Joining is free/]],
 [['how do i join',/^Sign up for the email newsletter/,/^Yes/]],
 [["i'm new here",/^Welcome!/,/leaderboard/]],
 [['im a sophomore in EE can i come',/^Yes\..*related engineering majors/]],
 [["i'm a grad student can I join",/^Yes\..*grad students/]],
 [['do i have to be an engineer',/^No\./]],
 [["i don't know anyone, is it awkward",/don’t need to know anyone/]],
 [['is asme only for guys',/All interested students are welcome/]],
 [['how do i become an officer',/takes place each spring/]],
 [['i forgot to check in',/I can’t change points/]],
 [['how many points is a meeting worth',/^General Body Meeting: 5 points\.$/]],
 [['how many members do you have',/466\+ members/]],
 [['do you have a discord',/don’t see a chapter Discord.*GroupMe/]],
 [['any study groups',/^Yes, the chapter runs study tables/]],
 [['are you a real person',/not a person or an AI model/]],
 [['are events free',/costs for special events/i]],
 [['prepare for the career fair',/Career Packet/,/March 30/]],
 [['what should i bring to the career fair',/Career Packet/]]
];
for(const conversation of conversations)test('everyday question: '+conversation.map(turn=>turn[0]).join(' → '),async()=>{
 const page=await start();
 try {for(const [question,expected,forbidden] of conversation){const answer=await page.ask(question);assert.match(answer,expected,question);if(forbidden)assert.doesNotMatch(answer,forbidden,question);}}finally{page.dom.window.close();}
});
test('a list offers more events, and an empty date still links the next one',async()=>{
 const page=await start();
 try {
  await page.ask('is there anything next semester');assert.deepEqual(page.cards(),['ASME ice skating event','ASME hot chocolate event','Bunny Volunteering']);assert.deepEqual(page.chips().slice(0,1),['More events']);
  await page.ask('more events');assert.deepEqual(page.cards(),['ASME poker night',"ASME Pups n' Study",'Career Fair']);
  await page.ask('anything in may');assert.deepEqual(page.cards(),['ASME ice skating event']);
 }finally{page.dom.window.close();}
});
test('unrelated questions still get an honest miss instead of an event or a guess',async()=>{
 const page=await start();
 try {for(const question of ['write me an essay','who won the night game','what is torque','i lost my student id']){assert.match(await page.ask(question),/don’t have an answer for that yet|not sure about that one/,question);assert.ok(page.latest().querySelector('a[href^="mailto:asme@osu.edu"]'),question);}}finally{page.dom.window.close();}
});
test('counts report only an outcome and a fixed topic, never typed words or names',async()=>{
 const page=await start(),known=new Set(JSON.parse(read('assets/gearly/gearly-data.json')).intents.map(intent=>intent.id));
 try {
  for(const question of ['when is poker night','purple zebra secret plans','career events or something','my points','Avery Example','how much does it cost to sponsor'])await page.ask(question);
  assert.ok(page.counts.some(args=>args[1]==='gearly_answered' && args[2].gearly_topic==='events'));
  assert.ok(page.counts.some(args=>args[1]==='gearly_missed'));
  for(const args of page.counts){
   assert.equal(args.length,3);assert.equal(args[0],'event');assert.match(args[1],/^gearly_(opened|answered|unsure|missed)$/);
   const keys=Object.keys(args[2]);assert.ok(keys.length===0 || keys.length===1 && keys[0]==='gearly_topic');
   const topic=args[2].gearly_topic;if(topic)assert.ok(known.has(topic) || /^(?:student-[a-z-]+|none|goals|faq|event-clarification|member-points)$/.test(topic),topic);
  }
  assert.doesNotMatch(JSON.stringify(page.counts),/avery|example|zebra|purple|poker/i);
 }finally{page.dom.window.close();}
});
test('missing or failing analytics never affects an answer',async()=>{
 for(const analytics of [false,'broken']){const page=await start({analytics});try{assert.match(await page.ask('when is poker night'),/February 17/);}finally{page.dom.window.close();}}
});
test('the source sits below the answer and its links, and survives a reload',async()=>{
 const page=await start();const answer=await page.ask('when is poker night');
 assert.doesNotMatch(answer,/Source:|Google Calendar/);
 const note=page.latest().querySelector('.gearly-source'),card=page.latest().querySelector('a.gearly-card');
 assert.match(note.textContent,/^Source: Google Calendar · Updated Dec 26, 2026/);assert.ok(card.compareDocumentPosition(note)&4);
 const saved=page.w.sessionStorage.getItem('gearly_state_v1');page.dom.window.close();
 const again=await start({saved});try{assert.match(again.latest().querySelector('.gearly-source').textContent,/Google Calendar/);}finally{again.dom.window.close();}
});
test('months, semesters and weekends resolve to Eastern dates and roll into the next year',async()=>{
 const module={exports:{}};new Function('module','window',read('assets/gearly/gearly.js')+';')(module,undefined);
 const engine=module.exports,data=engine.validateData(JSON.parse(read('assets/gearly/gearly-data.json'))).data,now=new Date(instant);
 const range=text=>{const found=engine.extractEntities(text,data,now).dateRange;return found?[found.from,found.to]:null;};
 assert.deepEqual(range('events in february'),['2027-02-01','2027-02-28']);
 assert.deepEqual(range('events in december'),['2026-12-01','2026-12-31']);
 assert.deepEqual(range('anything in february 2028'),['2028-02-01','2028-02-29']);
 assert.deepEqual(range('January 20'),['2027-01-20','2027-01-20']);
 assert.deepEqual(range('December 20'),['2026-12-20','2026-12-20']);
 assert.deepEqual(range('next semester'),['2027-01-01','2027-05-31']);
 assert.deepEqual(range('this semester'),['2026-08-01','2026-12-31']);
 assert.deepEqual(range('this weekend'),['2026-12-26','2026-12-27']);
 assert.deepEqual(range('next weekend'),['2027-01-02','2027-01-03']);
 for(const text of ['may i join','can we march in the parade','spring break ideas'])assert.equal(range(text),null,text);
});
