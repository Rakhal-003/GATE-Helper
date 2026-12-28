import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','js/visual-pilot.js','js/visuals.js'])
 runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const A=window.VisualLabAlgorithms,P=window.GD_VISUAL_PILOT
const plain=v=>JSON.parse(JSON.stringify(v))
test('pilot maps exact distinct CS and DA topics',()=>{
 assert.equal(P.records.length,4)
 for(const r of P.records){
  const s=window.SYLLABUS.find(x=>x.id===r.subject)
  assert.ok(s?.topics.some(t=>t.id===r.topic))
  assert.equal(s.track,r.paper)
  assert.equal(P.find(r.subject,r.topic),r)
 }
 assert.notEqual(P.find('cs-alg','traversal').intro,P.find('da-ds','traversal').intro)
 assert.equal(P.find('da-ai','uninformed'),undefined)
})
test('BFS step contract: mark on discovery, queue frontier and shortest distances',()=>{
 const steps=A.graphSteps('A-B,A-C,B-D,B-E,C-F,E-F,X-Y','A','bfs')
 assert.deepEqual(plain(steps.at(-1).visited),['A','B','C','D','E','F'])
 assert.deepEqual(plain(steps.at(-1).distance),{A:0,B:1,C:1,D:2,E:2,F:2})
 assert.deepEqual(plain(steps[0].frontier),['A'])
 assert.equal(steps[0].action,'source')
 assert.equal(steps.at(-1).action,'finish')
 for(let i=1;i<steps.length;i++){
  const a=steps[i-1],b=steps[i]
  if(b.action==='discover'){
   assert.equal(b.distance[b.active],b.distance[b.from]+1)
   assert.equal(b.frontier.at(-1),b.active)
   assert.ok(!a.discovered.includes(b.active))
  }
  if(b.action==='visit')assert.equal(a.frontier[0],b.active)
 }
 assert.throws(()=>A.graphSteps('A-B','A','invalid'))
})
test('Bayes arithmetic, stage gating and undefined evidence',()=>{
 const steps=A.probabilitySteps(.3,.8,.2), final=steps.at(-1)
 assert.ok(Math.abs(final.positive-.38)<1e-12)
 assert.ok(Math.abs(final.post-24/38)<1e-12)
 assert.throws(()=>A.probabilitySteps(.2,0,0))
 assert.throws(()=>A.probabilitySteps(1.01,.8,.2))
 assert.equal(P.detail('bayes',steps[0]).rows.some(x=>x[0]==='Posterior'),false)
 assert.equal(P.detail('bayes',steps[1]).rows.some(x=>x[0]==='Evidence'),false)
 assert.equal(P.detail('bayes',steps[3]).rows.find(x=>x[0]==='Posterior')[1],'0.631579')
})
test('prediction answers come from actual next snapshot, not fixed preset',()=>{
 const steps=A.graphSteps('X-Y,Y-Z','X','bfs')
 const q=P.prediction('graph',steps[0],steps[1])
 assert.equal(q.answer,'X')
 assert.equal(P.check(q,'x'),true)
 assert.equal(P.check(q,'Y'),false)
 const bs=A.probabilitySteps(.5,.6,.4)
 const b=P.prediction('bayes',bs[2],bs[3])
 assert.equal(P.check(b,'0.6'),true)
 assert.equal(P.check(b,'0.5'),false)
 assert.equal(P.prediction('bayes',bs[3],undefined),null)
})
