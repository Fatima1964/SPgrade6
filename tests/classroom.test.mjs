import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import {handle} from '../server/classroom.mjs';
test('review, revision, feedback, account edits and per-student mission gates',async()=>{
 const sql=await readFile(new URL('../database/schema.sql',import.meta.url),'utf8');
 const db=new DatabaseSync(':memory:');db.exec(sql);
 const query=async(s,p=[])=>db.prepare(s).all(...p);
 const setupCode=crypto.randomUUID(), cre=()=>crypto.randomUUID();
 const teacherPass=cre(), studentPass=cre(), nextPass=cre(), otherPass=cre();
 async function call(action,data,session=''){
  const get=typeof data==='undefined';
  const url='https://classroom.example/api/studio'+(get?'?'+(typeof action==='object'?new URLSearchParams(action):new URLSearchParams({action})): '');
  const res=await handle(new Request(url,{method:get?'GET':'POST',headers:{'content-type':'application/json',origin:'https://classroom.example',cookie:session},body:get?undefined:JSON.stringify({...data,action})}),query,{setupCode,client:'test'});
  return {status:res.status,cookie:res.headers.get('set-cookie')?.split(';')[0],body:await res.json()};
 }
 assert.equal((await call('setup',{username:'mentor',passcode:teacherPass,name:'Test teacher',setupCode:'wrong'})).status,403);
 const mentor=await call('setup',{username:'mentor',passcode:teacherPass,name:'Test teacher',setupCode});assert.equal(mentor.status,200);
 const tc=mentor.cookie;assert.ok(tc);assert.equal((await call('setup',{username:'mentor2',passcode:teacherPass,name:'Other',setupCode})).status,409);
 for(const [username,passcode] of [['reader1',studentPass],['reader2',otherPass]])assert.equal((await call('saveAccount',{username,passcode,name:username},tc)).status,200);
 assert.equal((await call('saveAccount',{username:'reader1',passcode:studentPass,name:'duplicate'},tc)).status,409);
 const a=await call('login',{username:'reader1',passcode:studentPass,role:'student'}),c=a.cookie, id=a.body.user.id;
 const c2=(await call('login',{username:'reader2',passcode:otherPass,role:'student'})).cookie;
 const download=(cookie,id=1)=>call({action:'exportLesson',id},undefined,cookie);
 assert.equal((await download()).status,403);
 assert.equal((await download(c)).status,403);
 assert.equal((await download(tc,99)).status,404);
 const exported=await download(tc,20);
 assert.equal(exported.status,200);
 assert.equal(exported.body.practice.length,2);
 assert.equal(exported.body.exitCriteria.length,3);
 assert.ok(exported.body.visual);
 assert.equal(exported.body.missionPassage,undefined);
 const mission=(cookie,id=1)=>call({action:'mission',id},undefined,cookie);
 assert.equal((await mission(c)).status,403);assert.equal((await call('roster',undefined,c)).status,403);
 assert.equal((await call({action:'lesson',id:2})).status,401);
 assert.equal((await call({action:'lesson',id:1})).body.missionPassage,undefined);
 assert.equal((await call('submitMission',{lesson:1,answer:'early',version:0},c)).status,409);
 const answer={lesson:1,practice:[1,0],answer:'Lina raised the lantern to guide the boat.',version:0};
 assert.equal((await call('exit',answer,c)).status,200);
 const assess={student:id,lesson:1,phase:'exit',checks:['Met','Met','Developing'],feedback:'Use the boat turning as evidence.',decision:'revise',version:1};
 assert.equal((await call('review',assess,c)).status,403);
 assert.equal((await call('review',{...assess,feedback:'  '},tc)).status,400);
 assert.equal((await call('review',{...assess,checks:['Met']},tc)).status,400);
 assert.equal((await call('review',assess,tc)).status,200);assert.equal((await mission(c)).status,403);
 assert.equal((await call('exit',{...answer,version:2},c)).status,200);
 assert.equal((await call('review',{...assess,decision:'accept',version:3},tc)).status,200);
 assert.equal((await call('review',{...assess,version:3},tc)).status,409);
 assert.equal((await mission(c)).status,200);assert.equal((await mission(c2)).status,403);assert.equal((await mission(c,2)).status,403);
 assert.equal((await call('mine',undefined,c2)).body.length,0);
 assert.equal((await call('submitMission',{lesson:1,answer:'Tala held the screen with clips.',version:4},c)).status,200);
 assert.equal((await call('review',{...assess,phase:'mission',version:5},tc)).status,200);
 assert.equal((await call('submitMission',{lesson:1,answer:'Clips kept the wind from lifting the screen.',version:6},c)).status,200);
 assert.equal((await call('review',{...assess,phase:'mission',decision:'accept',version:7},tc)).status,200);
 const final=(await call('mine',undefined,c)).body[0];assert.equal(final.status,'complete');assert.deepEqual(final.mission_checks,assess.checks);
 assert.equal((await call('saveAccount',{id,name:'Reader',username:'newreader',passcode:nextPass},tc)).status,200);
 assert.equal((await call('session',undefined,c)).body.user,null);
 assert.equal((await call('login',{username:'reader1',passcode:studentPass,role:'student'})).status,401);
 const again=await call('login',{username:'newreader',passcode:nextPass,role:'student'});
 assert.equal(again.status,200);assert.equal((await call('mine',undefined,again.cookie)).body[0].status,'complete');
 assert.equal((await call('signout',{},again.cookie)).status,200);assert.equal((await call('mine',undefined,again.cookie)).status,403);
 db.close();
});
test('all 28 lesson decks contain working practice, a separate mission, and marking criteria',async()=>{
 const lessons=JSON.parse(await readFile(new URL('../server/lessons.json',import.meta.url),'utf8'));
 assert.equal(lessons.length,28);
 for(const [i,d] of lessons.entries()){
  assert.equal(d.id,i+1);assert.equal(d.practice.length,2);assert.equal(d.steps.length,3);assert.equal(d.lookFor.length,3);assert.equal(d.exitCriteria.length,3);
  assert.ok(d.passage.includes(d.modelClue));assert.notEqual(d.passage,d.missionPassage);
  for(const item of d.practice){assert.equal(item.options.length,3);assert.ok(item.options[item.correct]);assert.ok(item.hint&&item.why)}
  const img=await readFile(new URL('../public/art/'+String(d.id).padStart(2,'0')+'.webp',import.meta.url));
  assert.equal(img.toString('ascii',8,12),'WEBP');
 }
});

test('Story elements has eight explanations and a quiz immediately after its exit ticket',async()=>{
 const {getExpansion,slideCount,exitIndex}=await import('../public/lesson-expansions.js');
 const story=getExpansion(1);
 assert.equal(story.explanations.length,8);
 assert.equal(story.quiz.questions.length,4);
 assert.equal(slideCount(1),15);
 assert.equal(exitIndex(1),13);
 for(const item of story.explanations) {
  assert.ok(item.idea && item.example && item.ask && item.answer);
  if(item.scene) assert.ok((await readFile(new URL('../public/art/lighthouse-'+item.scene+'.jpg',import.meta.url))).length);
 }
 for(const id of [2,28]) {assert.equal(slideCount(id),6);assert.equal(exitIndex(id),5);}
});
