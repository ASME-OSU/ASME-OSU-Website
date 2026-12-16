import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const window={};
runInNewContext(readFileSync('assets/gearly/gearly-season.js','utf8'),{window});
const {pick,eastern,brief}=window.GearlySeason;
const feed=JSON.parse(readFileSync('data/calendar-events.json','utf8'));
const event=(title,day,end)=>({title,start:day+'T12:00:00Z',end:end+'T12:00:00Z',allDay:true});
test('OSU day boundaries and long seasons',()=>{
 assert.equal(eastern('2027-01-01T04:59:00Z'),'2026-12-31');
 assert.equal(eastern('2027-01-01T05:00:00Z'),'2027-01-01');
 for(const [date,name] of [['01-01','NewYear'],['02-12','Winter'],['06-10','Summer'],['08-22','Welcome'],['10-31','Standard'],['12-12','Finals']])assert.equal(pick('2027-'+date,[])[0],name);
 assert(brief('Summer')&&brief('Winter')&&!brief('Welcome'));
 assert(Array.isArray(feed.events));
});
test('calendar overrides defaults and respects exclusive end',()=>{
 const events=[event('Final exams for semester','2026-12-11','2026-12-18'), event('Autumn Commencement','2026-12-20','2026-12-21')];
 assert.equal(pick('2026-12-09',events)[0],'Winter');
 assert.equal(pick('2026-12-17',events)[0],'Finals');
 assert.equal(pick('2026-12-18',events)[0],'Graduation');
 assert.equal(pick('2026-12-21',events)[0],'Winter');
});
test('first class day triggers seven days, skipping cancelled events',()=>{
 const events=[event('Semester and first-session classes begin','2027-01-11','2027-01-12')];
 assert.equal(pick('2027-01-17',events)[0],'Welcome');
 assert.equal(pick('2027-01-18',events)[0],'Winter');
 assert.equal(pick('2027-01-17',[{...events[0],cancelled:true}])[0],'Winter');
});
