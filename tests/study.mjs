// node tests/study.mjs — deterministic scheduling and storage contract checks.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const load=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8')
const KEY='gate-devudu-v1'
function boot(state,data=new Map()){
 const nodes=new Map()
 if(state)data.set(KEY,JSON.stringify(state))
 function el(id){
  if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',dataset:{},classList:{add(){},remove(){},toggle(){}},
    setAttribute(){},removeAttribute(){},addEventListener(){},querySelector:s=>el(id+' '+s),querySelectorAll:()=>[],focus(){}})
  return nodes.get(id)
 }
 const localStorage={
  get length(){return data.size},key:i=>Array.from(data.keys())[i],
  getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),setItem:(k,v)=>data.set(k,v)
 }
 const ctx=vm.createContext({console,Date,URL,Math,Intl,localStorage,setTimeout:()=>0,clearTimeout(){},
  document:{getElementById:el,querySelector:el,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){}},
  location:{protocol:'file:',hash:''},navigator:{},scrollTo(){},addEventListener(){}})
 ctx.window=ctx
 vm.runInContext(load('data/syllabus.js'),ctx)
 // Expose internal backup helpers only in this isolated test context.
 vm.runInContext(load('js/app.js').replace('const nav=document','window.api={makeBackup,readBackup,restoreBackup,render};const nav=document'),ctx)
 return {ctx,data,el,api:ctx.api,gd:ctx.GD}
}
test('GD-103 stores paper references and rejects invalid cross-paper metadata',()=>{
 const {gd,data}=boot()
 const row={paper:'CS',year:2024,session:2,number:17,status:'Revisit',subject:'cs-ds'}
 assert.ok(gd.validPyq(row))
 assert.ok(!gd.validPyq({...row,paper:'DA'}))
 assert.ok(!gd.validPyq({...row,number:-1}))
 gd.state.pyqs.push(row)
 gd.save()
 assert.equal(boot(JSON.parse(data.get(KEY))).gd.state.pyqs[0].status,'Revisit')
})
test('GD-104 topic and mistake intervals use local dates across the year boundary',()=>{
 const {gd}=boot()
 let prev={},now=new Date(2026,11,31,23,55)
 for(const days of [1,3,7,14,30,60,60]){
  prev=gd.nextReview(prev,now)
  now.setDate(now.getDate()+days)
  const expected=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
  assert.equal(prev.nextRevision,expected)
 }
})
test('GD-104 repeated mistakes reset the queue, same-day clicks count once and resolved items are hidden',()=>{
 const {gd,api,el}=boot()
 const item={id:'q1',prompt:'Example mistake',subject:'ga'}
 function dashboard(){api.render('dashboard');return el('main').innerHTML}
 gd.logMistake(item)
 assert.match(dashboard(),/Example mistake/)
 gd.reviewMistake('q1');gd.reviewMistake('q1')
 assert.equal(gd.state.mistakes[0].revisionCount,1)
 assert.doesNotMatch(dashboard(),/Example mistake/)
 gd.logMistake(item)
 assert.equal(gd.state.mistakes[0].revisionCount,0)
 assert.match(dashboard(),/Example mistake/)
 gd.state.mistakes[0].resolved=true
 assert.doesNotMatch(dashboard(),/Example mistake/)
})
test('GD-105 optional backup round trip includes only Studio code, input and checks',()=>{
 const {api,data,gd}=boot()
 const files={'gd.code.Python':'print(1)','gd.code.C.sort.input':'1','gd.checked.v1.C.sort':'1'}
 for(const [k,v] of Object.entries(files))data.set(k,v)
 data.set('other','private')
 assert.equal(api.makeBackup(false).studio,undefined)
 const plain=JSON.parse(JSON.stringify(api.makeBackup(true)))
 assert.deepEqual(plain.studio,files)
 const {candidate,entries}=api.readBackup(plain)
 data.clear()
 api.restoreBackup(candidate,entries)
 for(const [k,v] of Object.entries(files))assert.equal(data.get(k),v)
 assert.equal(api.readBackup(gd.state).candidate.version,1)
 assert.throws(()=>api.readBackup({...plain,version:3}))
 assert.throws(()=>api.readBackup({version:1}))
 assert.throws(()=>api.readBackup({...plain,studio:{'other':'delete'}}))
})
test('GD-105 quota failure rolls back drafts and leaves the active workspace intact',()=>{
 const {api,data,ctx,gd}=boot()
 gd.state.scratch='original'
 gd.save()
 data.set('gd.code.C','original')
 const prior=Array.from(data)
 const originalSet=ctx.localStorage.setItem
 ctx.localStorage.setItem=(k,v)=>{if(k===KEY)throw Error('quota');originalSet(k,v)}
 const candidate={...gd.state,scratch:'replacement'}
 assert.throws(()=>api.restoreBackup(candidate,[['gd.code.C','new'],['gd.code.Python','added']]),/full/)
 assert.deepEqual(Array.from(data),prior)
 assert.equal(gd.state.scratch,'original')
})

for(const version of [1,2])test('GH-001 v'+version+' restores legacy unscheduled learning records without a count',()=>{
 const {gd,api,data}=boot()
 gd.state.progress.topic={status:'learning',nextRevision:null,lastRevised:null}
 gd.state.progress.omitted={status:'learning',nextRevision:null}
 gd.state.progress.zero={status:'practiced',nextRevision:null,revisionCount:0}
 gd.state.notes.topic='keep this note'
 gd.state.scratch='keep my work'
 data.set('gd.code.C','keep my draft')
 const backup=JSON.parse(JSON.stringify(api.makeBackup(false)))
 const {candidate,entries}=api.readBackup(version===1?backup.study:backup)
 api.restoreBackup(candidate,entries)
 const saved=JSON.parse(data.get(KEY))
 assert.equal(saved.progress.topic.status,'learning')
 for(const key of ['topic','omitted','zero']){
  assert.ok(saved.progress[key].nextRevision==null)
  assert.equal(gd.nextReview(saved.progress[key]).revisionCount,1)
 }
 assert.equal(saved.notes.topic,'keep this note')
 assert.equal(saved.scratch,'keep my work')
 assert.equal(data.get('gd.code.C'),'keep my draft')
})

test('GH-001 malformed schedules still fail without changing stored data',()=>{
 const {gd,api,data}=boot()
 gd.state.scratch='original'
 gd.save()
 const prior=Array.from(data)
 const invalid=[
  ...[99,{},'2027-02-29','2026-00-12'].map(nextRevision=>({nextRevision})),
  ...[null,'0',false,-1,1,0.5].map(revisionCount=>({revisionCount})),
  {lastRevised:'2026-01-10'},{lastRevised:'2026-02-30'},{status:'needs-revision'}
 ]
 for(const fields of invalid){
  const backup=JSON.parse(JSON.stringify(api.makeBackup(false)))
  backup.study.progress.topic={status:'learning',nextRevision:null,...fields}
  for(const value of [backup.study,backup])assert.throws(()=>api.readBackup(value),/Invalid progress/)
  assert.deepEqual(Array.from(data),prior)
  assert.equal(gd.state.scratch,'original')
 }
})

test('P1 alternating tabs retain independent notes and progress even before storage events',()=>{
 const {gd:a,data,api,ctx}=boot()
 const other=boot(null,data),b=other.gd
 const questions=Array.from({length:65},(_,i)=>'q'+i)
 ctx.QUESTIONS=other.ctx.QUESTIONS=questions.map(id=>({id}))
 const draft={id:'active',track:'CS',questions,index:0,answers:{},reviews:{},visited:{},
  seconds:{},deadline:Date.now()+60000,startedAt:Date.now(),activeSince:null}
 a.state.mockDraft=draft
 a.state.notes.first='A'
 a.state.progress.first={status:'learning'}
 assert.ok(a.save())
 b.state.notes.second='B'
 b.state.progress.second={status:'mastered'}
 assert.ok(b.save())
 let saved=JSON.parse(data.get(KEY))
 assert.deepEqual(saved.notes,{first:'A',second:'B'})
 assert.equal(saved.progress.first.status,'learning')
 assert.equal(saved.progress.second.status,'mastered')
 assert.equal(saved.mockDraft.id,'active')
 const backup=api.makeBackup(false)
 assert.deepEqual({...backup.study.notes},{first:'A',second:'B'})
 assert.equal(backup.study.mockDraft,null)
 assert.equal(a.state.mockDraft,draft)
 draft.answers.q0=2
 a.state.notes.first='A2'
 a.save()
 assert.equal(a.state.mockDraft,draft)
 b.state.theme='dark'
 b.save()
 saved=JSON.parse(data.get(KEY))
 assert.deepEqual(saved.notes,{first:'A2',second:'B'})
 assert.equal(saved.mockDraft.answers.q0,2)
})

test('P1 stale tab cannot resurrect deleted or replaced records on an unrelated save',()=>{
 const {gd:a,data,api}=boot({version:1,notes:{first:'A',second:'B'}})
 const {gd:b}=boot(null,data)
 delete a.state.notes.first
 a.save()
 b.state.scratch='later'
 b.save()
 assert.deepEqual(JSON.parse(data.get(KEY)).notes,{second:'B'})
 const {candidate,entries}=api.readBackup({version:1,progress:{},bookmarks:[],history:[],notes:{third:'C'}})
 api.restoreBackup(candidate,entries)
 b.state.progress.second={status:'mastered'}
 b.save()
 a.state.notes.fourth='D'
 a.save()
 const saved=JSON.parse(data.get(KEY))
 assert.deepEqual(saved.notes,{third:'C',fourth:'D'})
 assert.equal(saved.progress.second.status,'mastered')
})

function teachingContext(){
 const ctx=vm.createContext({})
 ctx.window=ctx
 for(const name of ['lessons','extra-lessons','teaching','questions','syllabus'])
  vm.runInContext(load('data/'+name+'.js'),ctx)
 return ctx
}
test('Every lesson pairs C and Python statements with a real C checkpoint and prediction',()=>{
 const {lessons,studioTeaching,studioCheckpoints}=teachingContext()
 assert.equal(lessons.length,39)
 for(const l of lessons){
  const [c,py,...text]=studioTeaching[l.id]
  assert.equal(text.length,4)
  assert.ok(text.every(v=>v.trim().length>8),l.id)
  for(const [program,n] of [[l.C,c],[l.Python,py]])
   assert.match(program.split('\n')[n-1].trim(),/[a-z]/i,l.id)
  assert.match(l.C.split('\n')[studioCheckpoints[l.id]-1],/TRACE\(|ARRAY\(/,l.id)
 }
})
test('Teaching links cover CS and DA without confusing AI or database trees with BSTs',()=>{
 const {SYLLABUS,QUESTIONS,studioLinks}=teachingContext()
 assert.ok(SYLLABUS.flatMap(s=>s.topics.filter(t=>studioLinks(s.id,t.title).length)).length>=28)
 assert.ok(QUESTIONS.filter(q=>studioLinks(q.subject,q.topic).length).length>=52)
 assert.equal(studioLinks('cs-ds','Binary search trees')[0].id,'bst')
 assert.equal(studioLinks('da-ds','Stacks & queues')[1].id,'queue')
 assert.equal(studioLinks('da-ml','Decision trees').length,0)
 assert.equal(studioLinks('cs-db','Trees').length,0)
})

test('Guided examples match the expected results and point to both reference programs',()=>{
 const ctx=teachingContext()
 vm.runInContext(load('js/walkthrough.js'),ctx)
 for(const l of ctx.lessons) for(const t of l.tests){
  const w=ctx.lessonWalk(l.id,t.input)
  assert.equal(w.output,t.expected.trim(),l.id)
  assert.ok(w.steps.length,l.id)
  for(const s of w.steps){
   assert.ok(s.action && s.reason && (s.rows.length || s.graph),l.id)
   for(const [src,n] of [[l.C,s.c],[l.Python,s.py]]){
    const line=src.split('\n')[n-1]?.trim()
    assert.ok(line && line!=='}',l.id+' line '+n)
   }
  }
 }
})

test('Detailed lessons use unique paper-specific IDs and meaningful complete example data',()=>{
 const ctx=teachingContext()
 for(const file of ['concepts','concepts-cs','concepts-da','concepts-shared','concepts-merge'])vm.runInContext(load('data/'+file+'.js'),ctx)
 const ids=new Set()
 for(const l of ctx.deepLessons){
  assert.ok(!ids.has(l.id),l.id);ids.add(l.id)
  const [subject,topic,child]=l.id.split('/')
  assert.ok(child && ctx.SYLLABUS.find(s=>s.id===subject)?.topics.some(t=>t.id===topic),l.id)
  assert.ok(l.idea.length>100 && l.reasoning.length>=3 && l.worked.steps.length>=3 && l.practice.length>=3,l.id)
  assert.ok(l.visual.rows.every(r=>r.length===l.visual.headers.length),l.id)
  for(const [q,a] of l.practice)assert.ok(q && a,l.id)
  assert.ok(l.formulas?.length>=2 && l.formulas.every(f=>f.expression&&f.meaning),l.id)
  assert.ok(l.exam?.type && l.exam?.skill && l.exam?.question && l.exam.steps?.length>=3 && l.exam.answer && l.exam.trap,l.id)
  if(!['cs-math/sets/sets','cs-math/sets/functions'].includes(l.id))assert.ok(l.diagram?.kind && l.diagram.caption,l.id)
  for(const d of [l.diagram,...(l.extraDiagrams||[])].filter(Boolean)){
   assert.ok(['graph','plot','bars','flow'].includes(d.kind)&&d.caption,l.id)
   if(d.kind==='graph'){
    const ids=new Set(d.nodes.map(n=>n.id))
    assert.ok(d.nodes.every(n=>Number.isFinite(n.x)&&Number.isFinite(n.y)&&n.x>=0&&n.x<=320&&n.y>=0&&n.y<=200),l.id)
    assert.ok(d.edges.every(e=>ids.has(e.from)&&ids.has(e.to)),l.id)
   }
   if(d.kind==='plot')assert.ok(d.points.length && d.points.every(p=>p.length===2&&p.every(Number.isFinite)),l.id)
   if(d.kind==='bars')assert.ok(d.labels.length===d.values.length && d.values.every(Number.isFinite),l.id)
   if(d.kind==='flow')assert.ok(d.labels.length>=2,l.id)
  }
 }
 assert.deepEqual([...ids].sort(),["cs-math/logic/propositional-logic", "cs-math/logic/first-order-logic", "cs-math/sets/sets", "cs-math/sets/relations", "cs-math/sets/functions", "cs-math/orders/partial-orders", "cs-math/orders/lattices", "cs-math/groups/monoids", "cs-math/groups/groups", "cs-math/graph-theory/connectivity", "cs-math/graph-theory/matching", "cs-math/graph-theory/colouring", "cs-math/combinatorics/counting", "cs-math/recurrences/recurrence-relations", "cs-math/recurrences/generating-functions", "cs-math/matrices/matrices-and-determinants", "cs-math/matrices/system-of-linear-equations", "cs-math/eigen/eigenvalues-and-eigenvectors", "cs-math/eigen/lu-decomposition", "cs-math/limits/limits-continuity-differentiability", "cs-math/extrema/maxima-and-minima", "cs-math/mvt/mean-value-theorem", "cs-math/mvt/integration", "cs-math/rv/random-variables", "cs-math/rv/uniform-normal-exponential-poisson-binomial", "cs-math/stats/mean-median-mode-standard-deviation", "cs-math/prob/conditional-probability-and-bayes", "da-prob/count/counting", "da-prob/count/probability-axioms-sample-space-and-events", "da-prob/count/independent-and-mutually-exclusive-events", "da-prob/joint/marginal-conditional-and-joint-probability", "da-prob/prob/conditional-probability-and-bayes", "da-prob/condmom/conditional-expectation-and-variance", "da-prob/stats/mean-median-mode-and-standard-deviation", "da-prob/condmom/correlation-and-covariance", "da-prob/rv/random-variables", "da-prob/pmf-pdf/pmf-pdf-and-cdf", "da-prob/rv/discrete-uniform-and-binomial", "da-prob/extra-dist/discrete-bernoulli", "da-prob/rv/continuous-uniform-exponential-poisson-normal-standard-normal", "da-prob/extra-dist/t-distribution-and-chi-squared", "da-prob/pmf-pdf/conditional-pdf", "da-prob/clt/central-limit-theorem", "da-prob/clt/confidence-intervals", "da-prob/tests/z-t-and-chi-squared-tests", "da-la/spaces/vector-spaces-and-subspaces", "da-la/dependence/linear-dependence-and-independence", "da-la/matrices/matrices", "da-la/special/projection-matrix", "da-la/special/orthogonal-matrix", "da-la/special/idempotent-matrix", "da-la/special/partitioned-matrices", "da-la/quadratic/quadratic-forms", "da-la/matrices/systems-of-linear-equations-and-solutions", "da-la/gaussian/gaussian-elimination", "da-la/eigen/eigenvalues-eigenvectors-and-determinant", "da-la/dependence/rank-and-nullity", "da-la/special/projections", "da-la/eigen/lu-decomposition", "da-la/svd/singular-value-decomposition", "da-opt/functions/functions-of-a-single-variable", "da-opt/limits/limit-continuity-and-differentiability", "da-opt/taylor/taylor-series", "da-opt/extrema/maxima-and-minima", "da-opt/optimize/single-variable-optimization", "da-ai/logic/propositional-logic", "da-ai/logic/predicate-logic"].sort())
 assert.equal(ids.size,67)
 const cs=ctx.deepLessons.find(l=>l.id==='cs-math/prob/conditional-probability-and-bayes')
 const da=ctx.deepLessons.find(l=>l.id==='da-prob/prob/conditional-probability-and-bayes')
 assert.notEqual(cs.worked.question,da.worked.question)
 ctx.GD={escape:s=>String(s)}
 vm.runInContext(load('js/concept-lessons.js'),ctx)
 assert.match(ctx.renderConceptLessons('cs-math','sets'),/Sets and set operations/)
 assert.doesNotMatch(ctx.renderConceptLessons('cs-math','prob'),/spam/i)
 assert.match(ctx.renderConceptLessons('da-prob','prob'),/spam/i)
 assert.equal(ctx.renderConceptLessons('cs-os','cpu'),'')
})

test('Every CS and DA mathematics parent has paper-specific symbolic formulas and an original solved question',()=>{
 const ctx=teachingContext()
 vm.runInContext(load('data/math-formulas.js'),ctx)
 const expected=ctx.SYLLABUS.filter(s=>['cs-math','da-prob','da-la','da-opt'].includes(s.id)).flatMap(s=>s.topics.map(t=>s.id+'/'+t.id))
 assert.deepEqual(Object.keys(ctx.formulaLessons).sort(),Array.from(expected).sort())
 assert.equal(expected.length,38)
 for(const [id,f] of Object.entries(ctx.formulaLessons)){
  assert.ok(f.formulas.length>=2 && f.formulas.every(([eq,meaning])=>eq.length>3&&meaning.length>10),id)
  assert.ok(f.question && f.steps.length>=3 && f.answer && f.trap,id)
 }
 ctx.GD={escape:s=>String(s)}
 vm.runInContext(load('js/concept-lessons.js'),ctx)
 assert.match(ctx.renderFormulaLesson('cs-math','prob'),/62\.5/)
 assert.match(ctx.renderFormulaLesson('da-prob','prob'),/class A/)
 assert.match(ctx.renderFormulaLesson('cs-math','sets'),/2ⁿ/)
 assert.equal(ctx.renderFormulaLesson('cs-os','cpu'),'')
})
