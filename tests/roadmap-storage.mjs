import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
const key = 'gate-devudu-v1';
const plain = x => JSON.parse(JSON.stringify(x));
const saved = study => new Map([[key,JSON.stringify(study)]]);
const legacy = {
  version:1,year:2029,progress:{logic:{status:'practiced',nextRevision:null}},
  notes:{logic:'Keep my notes'},history:[],bookmarks:['topic:logic'],
  roadmaps:Object.fromEntries([2028,2029,2030].map(year=>[year,
    Array.from({length:9},(_,i)=>({date:year+'-01-0'+(i+1),done:i%2===0}))]))
};
const plan = {
  version:1,track:'CS',examDate:'2028-02-29',startDate:'2027-08-01',weekStart:'2027-08-08',
  baseline:10,hoursPerWeek:5.5,topicHours:2,knownSubjects:['ga'],
  estimates:{'cs-math/logic':0.75},weeklyTasks:['lesson:cs-math/logic','practice:cs-math/logic','paper:2024-CS1'],
  overrides:{'lesson:cs-math/logic':true,'practice:cs-math/logic':false}
};

// Exercise the real storage and import routines without starting the browser UI.
function boot(data=new Map()){
  const localStorage={
    get length(){return data.size},key:i=>Array.from(data.keys())[i],
    getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)
  };
  const ctx=vm.createContext({localStorage,console});
  ctx.window=ctx;
  for(const file of ['data/syllabus.js','js/pyq.js'])vm.runInContext(read(file),ctx);
  const source=read('js/app.js').replace('const nav=document',
    'window.backupAPI={makeBackup,readBackup,restoreBackup};return;const nav=document');
  vm.runInContext(source,ctx);
  const api=ctx.backupAPI;
  return {...ctx.GD,export:()=>plain(api.makeBackup(true)),restore:input=>{
    const {candidate,entries}=api.readBackup(plain(input));
    api.restoreBackup(candidate,entries);
  }};
}

test('legacy local data and both backup formats keep all nine dated milestones for every year',()=>{
  const data=saved(legacy);
  const tab=boot(data);
  assert.deepEqual(plain(tab.state.roadmaps),legacy.roadmaps);
  assert.equal(tab.state.studyPlan,null);
  for(const raw of [legacy,{version:2,app:'gate-devudu',study:legacy}]){
    const target=saved({...legacy,studyPlan:plan,roadmaps:{}});
    boot(target).restore(raw);
    const restored=boot(target).state;
    assert.equal(restored.studyPlan,null);
    assert.deepEqual(plain(restored.roadmaps),legacy.roadmaps);
    assert.deepEqual(plain(restored.notes),legacy.notes);
    assert.equal(restored.progress.logic.status,'practiced');
    assert.equal(restored.year,2029);
  }
});

test('a weekly plan survives save, export, restore and reload including both override values',()=>{
  const data=saved(legacy);
  data.set('gd.code.C.factorial','int main(void){return 0;}');
  const tab=boot(data);
  tab.state.studyPlan=plain(plan);
  assert.equal(tab.save(),true);
  const backup=boot(data).export();
  assert.deepEqual(backup.study.studyPlan,plan);
  assert.deepEqual(backup.study.roadmaps,legacy.roadmaps);
  assert.equal(backup.studio['gd.code.C.factorial'],data.get('gd.code.C.factorial'));
  const target=new Map();
  boot(target).restore(backup);
  assert.deepEqual(boot(target).export(),backup);
});

test('invalid plans fail import before any local study or Studio data is replaced',()=>{
  const data=saved({...legacy,studyPlan:plan});
  const tab=boot(data),before=tab.export();
  for(const change of [
    {version:2},{track:'All'},{examDate:'2027-02-29'},{startDate:''},{weekStart:'2027-13-01'},
    {hoursPerWeek:-1},{hoursPerWeek:169},{topicHours:0},{baseline:0.5},
    {knownSubjects:['da-ml']},{estimates:{'cs-math/logic':-1}},{estimates:{unknown:1}},
    {weeklyTasks:['paper:2024-CS1','paper:2024-CS1']},{weeklyTasks:['unknown']},
    {overrides:{'lesson:cs-math/logic':'true'}},{weeklyTasks:['lesson:da-ml/svm']},
    {estimates:{'da-ml/svm':3}},{weeklyTasks:['paper:2024-DA']},{baseline:999},
    {weeklyTasks:['revision:cs-math/logic:2027-02-29']},{weekStart:'2027-01-01'}
  ]){
    const bad=plain(before);
    bad.studio['gd.code.C.factorial']='should not be restored';
    Object.assign(bad.study.studyPlan,change);
    assert.throws(()=>tab.restore(bad),/invalid study plan/i,JSON.stringify(change));
    assert.deepEqual(boot(data).export(),before);
  }
});

test('unrelated writes from other tabs preserve the weekly plan and milestone changes',()=>{
  const data=saved(legacy);
  const study=boot(data),other=boot(data);
  study.state.studyPlan=plain(plan);
  assert.equal(study.save(),true);
  other.state.roadmaps[2029][0].done=false;
  other.state.notes.logic='An edit from a second tab';
  assert.equal(other.save(),true);
  assert.deepEqual(boot(data).export().study.studyPlan,plan);
  study.state.studyPlan.hoursPerWeek=0;
  assert.equal(study.save(),true);
  const latest=boot(data).export().study;
  assert.equal(latest.roadmaps[2029][0].done,false);
  assert.equal(latest.notes.logic,other.state.notes.logic);
  assert.deepEqual(latest.studyPlan,{...plan,hoursPerWeek:0});
});

test('a weekly list over seven tasks survives reload and backup import',()=>{
  const weeklyTasks=['logic','sets','groups','orders','limits'].flatMap(topic=>['lesson','practice'].map(kind=>kind+':cs-math/'+topic));
  const longer={...plan,weeklyTasks};
  const tab=boot(saved({...legacy,studyPlan:longer}));
  assert.deepEqual(plain(tab.state.studyPlan),longer);
  const restored=boot();
  restored.restore(tab.export());
  assert.deepEqual(plain(restored.state.studyPlan),longer);
});
