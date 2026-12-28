import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','js/visual-pilot.js','js/visual-da-intelligence.js'])runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const D=window.GD_VISUAL_DA_INTELLIGENCE
const cases={tree:{labels:'0,0,1,0,1,1'},cv:{labels:'0,0,1,0,1,1',k:3},nb:{x:1,y:1,alpha:1},astar:{heuristic:'distance'},clustering:{data:'0,1,4,6',link:'single'},mlp:{x:1,y:2,activation:'relu',u:1,v:-1,b:.5}}
const get=(id,values)=>key=>String(values[key.replace('vl-dai-'+id+'-','')]??'')
const lab=id=>D.simulations.find(s=>s.id==='da-int-'+id)
const run=(id,args=cases[id])=>lab(id).build(get(id,args))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`)
const copy=x=>JSON.parse(JSON.stringify(x))
test('correct current DA syllabus mappings and unique resource identities',()=>{
 assert.equal(D.records.length,6);assert.equal(D.simulations.length,6)
 for(const r of D.records){
  const s=window.SYLLABUS.find(x=>x.id===r.subject);assert.equal(s.track,'DA')
  assert.ok(s.topics.some(t=>t.id===r.topic)); assert.ok(D.simulations.some(x=>x.id===r.lab))
  for(const f of ['intro','why','math','algorithm','example','question','answer','trap','source'])assert.ok(r[f].length>10)
  assert.match(r.question,/Original GATE-style/)
 }
})
test('Gini split enumerates candidate thresholds and handles pure nodes',()=>{
 const s=run('tree').at(-1);close(s.parent,.5);close(s.best.threshold,2.5);close(s.best.weighted,.25);close(s.best.gain,.25)
 assert.equal(run('tree',{labels:'1,1,1,1,1,1'}).at(-1).best,null)
 assert.throws(()=>run('tree',{labels:'1,1,2,0,1,1'}))
})
test('K-fold is disjoint, every row held out once and actual model trained anew',()=>{
 for(let k=2;k<=6;k++){
  const s=run('cv',{...cases.cv,k}).at(-1),all=s.folds.flatMap(f=>f.test)
  assert.deepEqual(copy(all.sort((a,b)=>a-b)),[0,1,2,3,4,5])
  for(const fold of s.folds){assert.ok(fold.train.every(i=>!fold.test.includes(i)));const ones=fold.train.filter(i=>s.labels[i]===1).length;assert.equal(fold.pred,ones*2>fold.train.length?1:0);assert.equal(fold.correct,fold.test.filter(i=>s.labels[i]===fold.pred).length)}
  close(s.accuracy,s.folds.reduce((v,f)=>v+f.correct,0)/6)
 }
 assert.throws(()=>run('cv',{...cases.cv,k:7}))
})
test('Naive Bayes smoothing and normalization independently derived',()=>{
 const s=run('nb').at(-1);close(s.scores[0],.04);close(s.scores[1],.24);close(s.posterior[1],6/7);assert.equal(s.result,'1')
 const t=run('nb',{x:1,y:0,alpha:0}).at(-1);assert.equal(t.posterior[0],0);close(t.posterior[1],1)
 assert.throws(()=>run('nb',{x:2,y:1,alpha:1}))
})
test('A* and uniform cost reach same optimum, exact heuristic expands no more',()=>{
 const a=run('astar').at(-1),b=run('astar',{heuristic:'zero'}).at(-1)
 close(a.cost,6);close(b.cost,6);assert.deepEqual(copy(a.path),['S','B','C','G']);assert.ok(a.expanded.length<=b.expanded.length)
 assert.throws(()=>run('astar',{heuristic:'bogus'}))
})
test('single/complete linkage merge distances and stable ties',()=>{
 const s=run('clustering').at(-1),t=run('clustering',{data:'0,1,4,6',link:'complete'}).at(-1)
 assert.deepEqual(copy(s.merges.map(m=>m.distance)),[1,2,3]);assert.deepEqual(copy(t.merges.map(m=>m.distance)),[1,2,6])
 assert.equal(run('clustering',{data:'1,1,1',link:'single'}).at(-1).merges[0].distance,0)
 assert.throws(()=>run('clustering',{data:'1,,2',link:'single'}))
})
test('feed-forward hidden and output activation arithmetic',()=>{
 const s=run('mlp').at(-1);assert.deepEqual(copy(s.hidden),[3,2]);close(s.score,1.5);close(s.prob,1/(1+Math.exp(-1.5)))
 const neg=run('mlp',{...cases.mlp,x:-2,y:-1}).at(-1);assert.deepEqual(copy(neg.hidden),[0,0]);close(neg.score,.5)
 const sigmoid=run('mlp',{...cases.mlp,activation:'sigmoid'}).at(-1);close(sigmoid.hidden[0],1/(1+Math.exp(-3)))
 assert.throws(()=>run('mlp',{...cases.mlp,activation:'other'}))
})
test('every bounded default snapshot renders and actual prediction checker accepts dynamic answer',()=>{
 for(const [id,args] of Object.entries(cases)){
  const sim=lab(id),steps=run(id),before=copy(steps);assert.ok(steps.length>1)
  for(let i=0;i<steps.length;i++){
   const out=sim.draw(steps[i],get(id,args));assert.match(out.html,/aria-label=|<caption/);assert.doesNotMatch(out.html,/NaN|Infinity|undefined/);assert.ok(out.metrics)
   const detail=D.detail(sim.id,steps[i]);assert.ok(detail.reason&&detail.rows.length)
   const q=D.prediction(sim.id,steps[i],steps[i+1]);if(i===steps.length-1)assert.equal(q,null);else{assert.ok(q.prompt&&q.why);assert.ok(window.GD_VISUAL_PILOT.check(q,q.answer),q.prompt);assert.equal(window.GD_VISUAL_PILOT.check(q,'nonsense'),false)}
  }
  assert.deepEqual(copy(steps),before);assert.deepEqual(copy(run(id)),before)
 }
})
test('dendrogram axis aligns with merge-height scale and MLP weights do not overlap',()=>{
 const tree=lab('clustering').draw(run('clustering').at(-1)).html
 assert.match(tree,/<line x1="33" y1="49" x2="33" y2="247"/)
 const mlp=lab('mlp').draw(run('mlp').at(-1)).html
 const labels=[...mlp.matchAll(/<text[^>]*x="([^"]+)"[^>]*y="([^"]+)"[^>]*>(-?\d+(?:\.\d+)?)<\/text>/g)]
 assert.ok(labels.length>=6)
 assert.equal(new Set(labels.slice(0,6).map(m=>m[1]+','+m[2])).size,6)
})
