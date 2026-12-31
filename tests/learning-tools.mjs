import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
const ctx=vm.createContext({console,Date,URL,Math});ctx.window=ctx;
for(const p of ['data/syllabus.js','data/questions.js','data/math-formulas.js','data/concepts.js','data/concepts-cs.js','data/concepts-da.js','data/concepts-shared.js','data/concepts-merge.js','data/programming-cs.js','data/programming-algorithms.js','data/programming-da.js','data/cs-hardware.js','data/cs-theory.js','data/cs-systems.js','data/cs-networks.js','data/cs-aptitude.js','data/da-database.js','data/da-machine-learning.js','data/da-artificial-intelligence.js','js/programming-lessons.js','js/assessment.js','js/learning-tools.js'])vm.runInContext(read(p),ctx,{filename:p});
const L=ctx.GD_LEARNING,Q=ctx.QUESTIONS,S=ctx.SYLLABUS;
const state=()=>({progress:{},mistakes:[],attempts:[],history:[],notes:{}});
const rows=S.flatMap(s=>s.topics.map(t=>({s,t,key:t.sharedKey||s.id+':'+t.id})));
test('Daily queue keeps due/overdue topics, deduplicates shared progress, filters paper, caps daily new questions',()=>{
 const s=state();const r=rows.find(r=>r.s.track==='CS'),d=rows.find(r=>r.s.track==='DA');s.progress[r.key]={nextRevision:'2026-12-27'};s.progress[d.key]={nextRevision:'2027-01-01'};
 const question=Q.find(q=>q.track==='CS');s.mistakes=[{id:question.id,nextRevision:'2026-12-27'},{id:'gone',nextRevision:'2026-12-27'}];
 const result=L.queue([...rows,r],s,Q,'2026-12-28','CS');
 assert.equal(result.topics.length,1);assert.equal(result.mistakes.length,1);assert.equal(L.queue(rows,s,Q,'2026-12-28').mistakes.length,2);
 assert.ok(result.newQuestions.length<=3);assert.ok(result.newQuestions.every(q=>['CS','GA'].includes(q.track)));
 const clean=state();const first=L.queue(rows,clean,Q,'2026-12-28','CS').newQuestions;
 assert.equal(first.length,3);clean.attempts.push({id:first[0].id,date:new Date(2026,11,28,12).toISOString(),correct:true});
 const after=L.queue(rows,clean,Q,'2026-12-28','CS').newQuestions;
 assert.deepEqual(Array.from(after,q=>q.id),Array.from(first.slice(1),q=>q.id));
});
test('Weak-area report keeps CS and DA separate, calculates lost marks and measured time only',()=>{
 const s=state(),a=Q.find(q=>q.track==='CS'&&q.type==='MCQ'),b=Q.find(q=>q.track==='DA');
 s.attempts=[{id:a.id,correct:true,seconds:40},{id:a.id,correct:false},{id:b.id,correct:false,seconds:120}];
 s.history=[{questions:[{id:a.id,status:'unattempted',seconds:60},{id:a.id,status:'correct',seconds:20}]}];
 const report=L.report(s,Q,S);
 const cs=report.find(r=>r.track==='CS'),da=report.find(r=>r.track==='DA');
 assert.equal(cs.correct,2);assert.equal(cs.incorrect,1);assert.equal(cs.unattempted,1);
 assert.equal(cs.accuracy,200/3);assert.equal(cs.average,30);assert.equal(cs.timed,2);
 assert.ok(Math.abs(cs.lost-(2*a.marks+a.marks/3))<1e-9);
 assert.equal(da.accuracy,0);assert.equal(da.average,120);
 assert.ok(L.report(s,Q,S,'CS').every(r=>r.track!=='DA'));
});
test('Formula sheets draw from every subject with unique source formulas per topic',()=>{
 for(const s of S){const formulas=L.formulas(s);assert.ok(formulas.length,s.id);assert.equal(new Set(formulas.map(f=>f.topicId+'\0'+f.expression)).size,formulas.length);assert.ok(formulas.every(f=>f.expression&&f.meaning&&s.topics.some(t=>t.id===f.topicId)),s.id)}
});
test('Explain checks are paper-specific and escaped; old notes remain valid',()=>{
 ctx.GD={state:state(),escape:v=>String(v??'').replaceAll('<','&lt;').replaceAll('"','&quot;')};
 ctx.GD.state.notes['explain:cs-math/sets/unit']='<script>bad</script>';
 ctx.GD.state.notes['explain:cs-math/sets/unit:check']='[0]';
 const cs=L.explainMarkup('cs-math','sets','unit','Set theory',['Point 1','Point 2']);
 const da=L.explainMarkup('da-prob','sets','unit','Set theory',['Point 1']);
 assert.match(cs,/&lt;script>/);assert.match(cs,/1 \/ 2 points covered/);assert.doesNotMatch(da,/bad/);
});
test('Question pacing is advisory; calculator supports inverse trigonometry without dynamic code',()=>{
 const A=ctx.GD_EXAM;
 assert.equal(A.questionBudget(1),90);assert.equal(A.questionBudget(2),180);
 assert.ok(Math.abs(A.calculate('asin(.5)',true)-30)<1e-9);
 assert.ok(Math.abs(A.calculate('acos(0)',false)-Math.PI/2)<1e-9);
 assert.equal(A.calculate('exp(0)+abs(-3)'),4);
 assert.throws(()=>A.calculate('alert(1)'));
});
test('Cache-only Python verification never fetches from the network and refuses missing or opaque resources',async()=>{
 let online=0;const listeners={};
 const store=new Map([['https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js',new Response('test',{headers:{'content-type':'application/javascript'}})]]);
 const self={location:{href:'https://app.test/service-worker.js',origin:'https://app.test'},addEventListener:(name,fn)=>listeners[name]=fn};
 vm.runInNewContext(read('service-worker.js'),{self,URL,Request,Response,Headers,caches:{open:async()=>({match:async r=>store.get(r.url)?.clone()})},fetch:async()=>{online++;throw Error('must not fetch')}});
 const get=path=>{let r;listeners.fetch({request:new Request('https://app.test/__python_offline__/'+path),respondWith:p=>r=p});return r};
 assert.equal(await (await get('pyodide.js')).text(),'test');
 assert.equal((await get('missing')).type,'error');
 assert.equal((await get('pyodide.js?outside')).type,'error');
 assert.equal(online,0);
});
test('Python verification worker uses a local cache-only base, not the CDN',async()=>{
 let imported,index,output;
 const self={location:{href:'https://app.test/js/python-worker.js'},postMessage:r=>output=r};
 vm.runInNewContext(read('js/python-worker.js'),{self,URL,importScripts:url=>imported=url,loadPyodide:async options=>{index=options.indexURL;return {globals:{set(){}},runPython:()=>JSON.stringify({output:'42\n',error:'',frames:[]})}}});
 await self.onmessage({data:{code:'print(42)',offlineOnly:true}});
 assert.equal(imported,'https://app.test/__python_offline__/pyodide.js');assert.equal(index,'https://app.test/__python_offline__/');assert.equal(output.output,'42\n');
});

test('Explicit skip counts as today’s decision, not a prior answered attempt or a wrong answer',()=>{
 const st=state(),today='2026-12-28',first=L.queue(rows,st,Q,today).newQuestions[0];
 st.attempts=[{id:first.id,status:'skipped',decision:'skip',answer:null,correct:null,date:new Date(2026,11,28,12).toISOString(),seconds:32}];
 assert.ok(!L.queue(rows,st,Q,today).newQuestions.some(q=>q.id===first.id));
 assert.ok(L.queue(rows,st,Q,'2026-12-29').newQuestions.some(q=>q.id===first.id));
 const row=L.report(st,Q,S).find(r=>r.questionId===first.id);
 assert.equal(row.skipped,1);assert.equal(row.incorrect,0);assert.equal(row.accuracy,null);assert.equal(row.lost,0);assert.equal(row.average,null);
});

test('retired GA variants are never new daily assignments, but historical mistakes remain reviewable',()=>{
 const archived=Q.find(q=>q.subject==='ga'&&q.retired),active=Q.find(q=>q.subject==='ga'&&!q.retired);
 const s=state();
 s.mistakes=[{id:archived.id,nextRevision:'2026-12-28'}];
 s.attempts=[{id:archived.id,correct:true,seconds:30}];
 const r=L.queue(rows,s,[archived,active],'2026-12-28','GA');
 assert.deepEqual(Array.from(r.newQuestions,q=>q.id),[active.id]);
 assert.deepEqual(Array.from(r.mistakes,m=>m.id),[archived.id]);
 assert.equal(L.report(s,Q,S,'GA').find(r=>r.topicId===archived.topicId).correct,1);
});
