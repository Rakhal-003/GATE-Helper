import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
function load(){
  const ctx=vm.createContext({console,Date,Math,crypto:webcrypto});ctx.window=ctx;
  const scripts=['data/syllabus.js','data/questions.js','data/concepts.js','data/concepts-cs.js','data/concepts-da.js','data/concepts-shared.js','data/concepts-merge.js','data/math-formulas.js','data/programming-cs.js','data/programming-algorithms.js','data/programming-da.js','data/cs-hardware.js','data/cs-theory.js','data/cs-systems.js','data/cs-networks.js','data/cs-aptitude.js','data/da-database.js','data/da-machine-learning.js','data/da-artificial-intelligence.js','js/programming-lessons.js','js/concept-lessons.js','js/prerequisites.js','js/issue-reports.js'];
  for(const script of scripts)vm.runInContext(read(script),ctx,{filename:script});
  ctx.GD={state:{notes:{},subject:null,track:'All'},save:()=>true,escape:v=>String(v??'').replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),navigate:page=>ctx.GD.lastPage=page};
  return ctx;
}
test('Every syllabus topic is represented by an exact ID, foundations or same-paper links and no cycles',()=>{
  const c=load(),P=c.GD_PREREQUISITES;
  const topics=new Map(c.SYLLABUS.flatMap(s=>s.topics.map(t=>[s.id+'/'+t.id,{s,t}])));
  assert.equal(Object.keys(P.graph).length,topics.size);
  const visited=new Set(),pending=new Set();
  function visit(id){
    if(visited.has(id))return;
    assert.ok(!pending.has(id),'Prerequisite cycle at '+id);
    pending.add(id);
    const refs=P.graph[id];assert.ok(refs,'Missing topic mapping '+id);
    assert.equal(new Set(refs).size,refs.length);
    for(const ref of refs){assert.ok(topics.has(ref),'Unknown target '+ref);assert.equal(topics.get(ref).s.track,topics.get(id).s.track,'Paper mismatch '+id);visit(ref)}
    pending.delete(id);visited.add(id);
  }
  for(const id of topics.keys())visit(id);
  assert.equal(visited.size,topics.size);
  assert.ok(P.refs('da-ml','svm').some(r=>r.subject==='da-la'&&r.topic==='spaces'));
  assert.equal(P.refs('missing','topic').length,0);
});
test('Specific concept and course edges point to real same-topic lessons, without cycles',()=>{
  const c=load(),P=c.GD_PREREQUISITES;
  for(const [id,target] of Object.entries(P.concepts)){
    assert.ok(c.deepLessons.some(l=>l.id===id));assert.ok(c.deepLessons.some(l=>l.id===target));
    assert.equal(id.split('/').slice(0,2).join('/'),target.split('/').slice(0,2).join('/'));
    assert.ok(P.conceptRefs(id).some(r=>r.concept===target));
  }
  for(const [id,target] of Object.entries(P.courses)){
    const [s,t]=id.split('/'),lessons=c.programmingTopicLessons(s,t);
    assert.ok(lessons.some(l=>l.id===id));assert.ok(lessons.some(l=>l.id===target));
    const first=lessons.find(l=>l.id===id);
    assert.ok(P.chapterRefs(first,0).some(r=>r.course===target&&r.chapter===0));
  }
  for(const table of [P.concepts,P.courses])for(const id of Object.keys(table)){
    const seen=new Set();let source=id;
    while(table[source]){assert.ok(!seen.has(source),'Cycle at '+source);seen.add(source);source=table[source];}
  }
  const svm=c.programmingTopicLessons('da-ml','svm')[0];
  assert.ok(P.chapterRefs(svm,1).some(r=>r.course===svm.id&&r.chapter===0));
});
test('Navigation selects the exact paper, topic, chapter and concept; invalid IDs do not navigate',()=>{
  const c=load(),P=c.GD_PREREQUISITES;
  assert.equal(P.go({subject:'da-la',topic:'spaces',concept:'da-la/spaces/vector-spaces-and-subspaces'}),true);
  assert.equal(c.GD.state.track,'DA');assert.equal(c.GD.state.subject,'da-la');assert.equal(c.GD.openTopic,'spaces');assert.equal(c.GD.openConcept,'da-la/spaces/vector-spaces-and-subspaces');assert.equal(c.GD.lastPage,'library');
  P.go({subject:'cs-ds',topic:'recursion',course:'cs-ds/recursion/recursion',chapter:0});
  assert.equal(c.GD.openChapter.course,'cs-ds/recursion/recursion');assert.equal(c.GD.openChapter.index,0);assert.equal(c.GD.openConcept,null);assert.equal(c.GD.state.track,'CS');
  assert.equal(P.go({subject:'unknown',topic:'nope'}),false);
});
test('Report records persist only deliberately entered content in existing notes; export excludes scratchpad and other notes',()=>{
  const c=load(),R=c.GD_REPORT;
  c.GD.state.notes={private:'SECRET_NOT_EXPORTED','topic:cs-math:logic':'MY_PERSONAL_NOTE'};
  const target=R.forTopic('da-la','spaces','lesson','da-la/spaces/vector-spaces-and-subspaces','Vector spaces');
  const r=R.create(target,'Incorrect explanation','An example assumes a nonzero vector.','Book p. 31');
  assert.ok(r);assert.equal(R.list().length,1);assert.equal(typeof c.GD.state.notes['issue-report:'+r.id],'string');
  const exported=R.markdown(r);assert.match(exported,/da-la\/spaces\/vector-spaces-and-subspaces/);assert.match(exported,/DA/);assert.match(exported,/classic26/);assert.match(exported,/An example assumes a nonzero vector/);assert.match(exported,/Book p\. 31/);
  assert.doesNotMatch(exported,/SECRET_NOT_EXPORTED|MY_PERSONAL_NOTE/);
  assert.equal(R.remove(r.id),true);assert.equal(R.list().length,0);assert.equal(c.GD.state.notes.private,'SECRET_NOT_EXPORTED');
});
test('Report validation, escaping, Markdown fences, and storage failure rollback',()=>{
  const c=load(),R=c.GD_REPORT;
  const target=R.forTopic('cs-math','logic','topic');
  assert.equal(R.create(target,'Incorrect explanation','   '),null);
  assert.equal(R.create(target,'Invalid category','note'),null);
  assert.equal(R.create(target,'Other','a'.repeat(4001)),null);
  c.GD.state.notes['issue-report:broken']='not JSON';assert.equal(R.list().length,0);
  c.GD.save=()=>false;assert.equal(R.create(target,'Other','save fails'),null);assert.equal(R.list().length,0);
  c.GD.save=()=>true;const r=R.create(target,'Other','```\n<script>bad</script>');
  assert.match(R.markdown(r),/````text\n```\n<script>/);
  const markup=R.questionMarkup({id:'x" <script>',track:'CS',subject:'cs-math'});assert.doesNotMatch(markup,/<script>/);assert.match(markup,/&lt;script&gt;/);
  c.GD.save=()=>false;assert.equal(R.remove(r.id),false);assert.equal(R.list().length,1);
});
test('Rendered detailed and programming lessons contain stable location buttons and usable prerequisite destinations',()=>{
  const c=load(),P=c.GD_PREREQUISITES;
  const cs=c.renderConceptLessons('cs-math','sets');
  assert.match(cs,/data-prereq-concept="cs-math\/sets\/relations"/);
  assert.match(cs,/cs-math\/sets\/sets\/diagram\/0/);
  assert.match(cs,/Report lesson issue/);
  const da=c.renderProgrammingTopic('da-ml','svm');
  assert.match(da,/data-prereq-subject="da-la" data-prereq-topic="spaces"/);
  assert.match(da,/da-ml\/svm\/support-vector-machine\/chapter\/0\/diagram/);
  const formula=c.renderFormulaLesson('cs-math','sets');
  assert.match(formula,/cs-math\/sets\/formulas/);
  assert.ok(P.markup([])==='');
});
