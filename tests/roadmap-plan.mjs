import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const env = vm.createContext({window:{}});
for (const path of ['data/syllabus','data/questions','js/prerequisites','js/roadmap-plan']) {
  vm.runInContext(readFileSync(new URL('../dist/'+path+'.js',import.meta.url),'utf8'),env);
}
const {SYLLABUS,QUESTIONS,GD_PREREQUISITES,GD_ROADMAP_PLAN:plan}=env.window;
const start='2028-02-27';
const config={
  track:'CS',startDate:start,weekStart:start,examDate:'2028-03-28',hoursPerWeek:5,topicHours:2,
  estimates:{},knownSubjects:[],baseline:0,overrides:{},weeklyTasks:[],
  weights:{paperCount:2,marks:{'cs-dl':50,'da-ml':40}},
  graph:GD_PREREQUISITES.graph,questions:QUESTIONS,papers:[]
};
function run(settings={},state={},today=start) {
  return JSON.parse(JSON.stringify(plan(SYLLABUS,state,{...config,...settings},today)));
}
const ids=p=>p.tasks.map(t=>t.id);
const subjectsFor=track=>SYLLABUS.filter(s=>[track,'GA'].includes(s.track));
const knownSubjects=subjectsFor('CS').map(s=>s.id);

test('planner uses actual track topics, includes GA, ranks by marks and resolves cross-subject prerequisites first',()=>{
  for(const track of ['CS','DA']){
    const p=run({track});
    assert.equal(p.paperCount,2);
    assert.equal(p.subjects[0].id,track==='CS'?'cs-dl':'da-ml');
    assert.deepEqual(p.subjects.map(s=>s.id).sort(),Array.from(subjectsFor(track),s=>s.id).sort());
    assert.ok(p.tasks.length===5);
    assert.ok(p.tasks.every(t=>p.subjects.some(s=>s.id===t.subject)));
    assert.ok(p.tasks.filter(t=>t.kind==='practice').every(t=>QUESTIONS.some(q=>q.id===t.questionId&&q.subject===t.subject&&q.topicId===t.topic)));
    assert.equal(p.weeklyHours,5);
    assert.ok(p.omitted.length>0);
    assert.equal(p.total,subjectsFor(track).reduce((n,s)=>n+s.topics.length,0));
  }
  const p=run();
  assert.ok(ids(p).indexOf('lesson:cs-math/logic')>=0);
  assert.ok(ids(p).indexOf('lesson:cs-math/logic')<ids(p).indexOf('lesson:cs-dl/boolean'));
});

test('past and exam-day dates, zero hours and final partial week do not overbook',()=>{
  for(const examDate of ['2028-01-30',start]){
    const p=run({examDate});
    assert.equal(p.expired,true);
    assert.equal(p.availableHours,0);
    assert.deepEqual(p.tasks,[]);
    assert.equal(p.omitted.length,p.total);
  }
  const zero=run({hoursPerWeek:0});
  assert.deepEqual(zero.tasks,[]);
  assert.equal(zero.omitted.length,zero.total);
  const short=run({examDate:'2028-02-29',hoursPerWeek:7});
  assert.equal(short.availableHours,2);
  assert.equal(short.weeklyHours,2);
  assert.equal(short.omitted.length,short.total-1);
  assert.equal(short.neededHours,short.total*2);
});

test('known topics do not get lessons, pending papers use real durations and submitted history',()=>{
  const papers=[{id:'2025-CS1',paper:'CS',durationMinutes:180},{id:'2026-DA',paper:'DA',durationMinutes:180}];
  const p=run({knownSubjects,papers});
  assert.equal(p.total,p.completed);
  assert.equal(p.neededHours,3); // Only the scheduled paper remains.
  assert.deepEqual(ids(p),['paper:2025-CS1']);
  assert.equal(p.weeklyHours,3);
  const submitted={paperId:'2025-CS1',submittedAt:123};
  assert.deepEqual(run({knownSubjects,papers},{pyqAttempts:[submitted]}).tasks,[]);
  assert.equal(run({knownSubjects,papers,weeklyTasks:ids(p)},{pyqSheet:submitted}).tasks[0].done,true);
  assert.deepEqual(run({knownSubjects,papers,hoursPerWeek:2}).tasks,[]);
});

test('weekly snapshot keeps progress, overrides and priorities without mutating source data',()=>{
  const p=run();
  const settings={weeklyTasks:ids(p)};
  const progress={logic:{status:'mastered'}};
  const state={progress};
  const before=JSON.stringify({settings,state});
  const next=run(settings,state,'2028-03-01');
  assert.equal(JSON.stringify({settings,state}),before);
  assert.deepEqual(ids(next),ids(p));
  assert.equal(next.completed,1);
  assert.ok(next.tasks.filter(t=>t.topic==='logic').every(t=>t.done));
  const reopened=run({...settings,overrides:{'lesson:cs-math/logic':false}},state);
  assert.equal(reopened.completed,0);
  assert.equal(reopened.tasks.find(t=>t.id==='lesson:cs-math/logic').done,false);
  const later=run(settings,state,'2028-03-20');
  assert.ok(later.behind>0);
  assert.equal(later.weekStart,'2028-03-19');
  assert.ok(later.tasks.length===5 && later.weeklyHours===5);
  assert.ok(!ids(later).includes('lesson:cs-math/logic'));
});

test('completed practice counts once, skipped answers do not, statuses share canonical keys',()=>{
  const pool=QUESTIONS.filter(q=>q.subject==='cs-math'&&q.topicId==='logic'&&!q.retired);
  assert.ok(pool.length>=3);
  const [q,r,s]=pool;
  assert.equal(run({},{attempts:[{id:q.id,status:'skipped',correct:null}]}).completed,0);
  const attempted={attempts:[{id:q.id,status:'incorrect'},{questionId:q.id,correct:true},{id:q.id,correct:true}]};
  const progress={logic:{status:'learning'}};
  assert.equal(run({},attempted).completed,0);
  assert.equal(run({},{...attempted,progress}).completed,0);
  assert.equal(run({},{progress,attempts:[...attempted.attempts,{id:r.id,correct:true}]}).completed,0);
  assert.equal(run({},{progress,attempts:[...attempted.attempts,{id:r.id,correct:true},{id:s.id,correct:true}]}).completed,1);
  // A one-question topic still requires just one distinct correct answer.
  assert.equal(run({questions:[q]},{...attempted,progress}).completed,1);
  assert.equal(run({track:'DA'},attempted).completed,0);
  assert.equal(run({track:'DA'},{progress:{logic:{status:'practiced'}}}).completed,1);
});

test('due reviews and active mistakes survive a full queue and complete on a new review date',()=>{
  const question=QUESTIONS.find(q=>q.subject==='cs-alg');
  const old=run();
  const settings={weeklyTasks:ids(old)};
  const state={progress:{logic:{status:'mastered',nextRevision:start}},mistakes:[
    {id:question.id,subject:question.subject,nextRevision:start},
    {id:'da-wrong',subject:'da-ml',nextRevision:start},
    {id:'future',subject:'ga',nextRevision:'2028-04-01'}]};
  const p=run(settings,state);
  const reviews=p.tasks.filter(t=>['revision','mistake'].includes(t.kind));
  assert.equal(reviews.length,2);
  assert.equal(reviews.find(t=>t.kind==='mistake').mistakeId,question.id);
  assert.ok(p.weeklyHours<=5);
  state.progress.logic.nextRevision='2028-03-01';
  state.mistakes[0].resolved=true;
  const next=run({weeklyTasks:ids(p)},state);
  assert.ok(reviews.every(t=>next.tasks.some(a=>a.id===t.id&&a.done)));
});

test('editable estimates, fractional hours and blocked prerequisites are respected',()=>{
  const p=run({estimates:{'cs-math/logic':12},hoursPerWeek:1,examDate:'2028-03-05'});
  assert.ok(p.weeklyHours<=1);
  assert.ok(!p.tasks.some(t=>t.topic==='boolean'));
  assert.ok(p.omitted.some(t=>t.topic==='boolean'));
  assert.equal(p.neededHours,p.total*2+10);
  const fractional=run({hoursPerWeek:1,topicHours:0.25});
  assert.equal(fractional.tasks.length,8);
  assert.equal(fractional.weeklyHours,1);
});

test('reopening a prerequisite places it ahead of a pending saved lesson and practice',()=>{
  const state={progress:{logic:{status:'mastered'}}};
  const p=run({hoursPerWeek:2},state);
  assert.deepEqual(ids(p),['lesson:cs-dl/boolean','lesson:cs-math/sets']);
  const reopened=run({weeklyTasks:ids(p),hoursPerWeek:2,overrides:{'lesson:cs-math/logic':false}},state);
  assert.deepEqual(ids(reopened),['lesson:cs-math/logic','lesson:cs-dl/boolean']);
});

test('ignore malformed review dates and duplicate custom IDs',()=>{
  const settings={questions:[...QUESTIONS]};
  const state={progress:{logic:{status:'mastered',nextRevision:42},sets:{nextRevision:'2028-02-30'}},
    customQuestions:[{...QUESTIONS[0],topicId:'logic'}]};
  const p=run(settings,state);
  assert.ok(!p.tasks.some(t=>t.kind==='revision'));
  assert.deepEqual(p,run(settings,{progress:state.progress}));
});

test('capacity respects indivisible steps with no weekly task limit',()=>{
  const p=run({examDate:'2038-02-28',hoursPerWeek:1,topicHours:4});
  assert.ok(p.availableHours>p.neededHours);
  assert.equal(p.omitted.length,p.total);
  assert.equal(p.oversized,true);
  const cap=run({examDate:'2028-03-05',hoursPerWeek:100,topicHours:0.25});
  assert.ok(cap.availableHours>cap.neededHours);
  assert.equal(cap.omitted.length,0);
  assert.equal(cap.tasks.length,cap.total*2);
});

const practicePool = Array.from({length:4},(_,i)=>({
  id:'logic-'+i,track:'CS',subject:'cs-math',topicId:'logic'
}));
test('wrong attempts give no coverage and leave both steps open',()=>{
  const q=practicePool[0];
  const p=run({questions:practicePool},{attempts:[{id:q.id,status:'incorrect',correct:false,answer:1}]});
  assert.equal(p.completed,0);
  assert.equal(p.tasks.find(t=>t.kind==='practice'&&t.topic==='logic').questionId,q.id);
  assert.ok(ids(p).includes('lesson:cs-math/logic'));
});

test('correct answers complete only practice, once per distinct question up to three',()=>{
  for(const size of [1,2,3,4]){
    const questions=practicePool.slice(0,size);
    const settings={questions,weeklyTasks:['lesson:cs-math/logic','practice:cs-math/logic']};
    const attempts=[];
    for(let i=0;i<=Math.min(3,size);i++){
      const p=run(settings,{attempts});
      const ready=i===Math.min(3,size);
      assert.equal(p.completed,0);
      assert.equal(p.tasks.find(t=>t.id===settings.weeklyTasks[0]).done,false);
      const practice=p.tasks.find(t=>t.id===settings.weeklyTasks[1]);
      assert.equal(practice.done,ready);
      if(!ready)assert.equal(practice.questionId,questions[i].id);
      const lessonChecked=run({...settings,overrides:{'lesson:cs-math/logic':true}},{attempts});
      assert.equal(lessonChecked.completed,Number(ready));
      if(!ready)for(let repeat=0;repeat<3;repeat++)attempts.push({questionId:questions[i].id,correct:true});
    }
  }
});

test('hour budget allows more than seven steps and no artificial capacity shortfall',()=>{
  const p=run({hoursPerWeek:10,topicHours:1});
  assert.equal(p.weeklyHours,10);
  assert.equal(p.tasks.length,20);
  assert.equal(run({hoursPerWeek:100,topicHours:1,examDate:'2028-03-05'}).omitted.length,0);
});

test('both tracks mix lessons across subjects even with a saved single-subject week and due reviews',()=>{
  for(const track of ['CS','DA']){
    const settings={track,weights:{marks:{ga:500}},weeklyTasks:['lesson:ga/grammar','practice:ga/grammar','lesson:ga/vocabulary','practice:ga/vocabulary']};
    const p=run(settings,{mistakes:[{id:'ga-001',subject:'ga',nextRevision:start}]});
    assert.ok(p.tasks.some(t=>t.kind==='mistake'));
    assert.ok(new Set(p.tasks.filter(t=>t.kind==='lesson').map(t=>t.subject)).size>=2);
    assert.ok(p.weeklyHours<=5);
  }
});

test('retired GA questions retain correct-attempt credit but are never assigned as new practice',()=>{
 const old=QUESTIONS.filter(q=>q.subject==='ga'&&q.retired&&q.topicId==='numbers').slice(0,3);
 const settings={knownSubjects:knownSubjects.filter(id=>id!=='ga'),hoursPerWeek:100,topicHours:.25,graph:{}};
 const progress={'ga:numbers':{status:'learning'}};
 const before=run(settings,{progress,attempts:old.slice(0,2).map(q=>({id:q.id,correct:true}))});
 const task=before.tasks.find(t=>t.id==='practice:ga/numbers');
 assert.ok(task);
 assert.equal(task.correctCount,2);
 assert.equal(task.done,false);
 assert.ok(QUESTIONS.some(q=>q.id===task.questionId&&!q.retired));
 const after=run({...settings,weeklyTasks:ids(before)},{progress,attempts:old.map(q=>({id:q.id,correct:true}))});
 assert.equal(after.tasks.find(t=>t.id==='practice:ga/numbers').done,true);
});
