import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const p of ['data/syllabus.js','js/visual-pilot.js','js/visual-ga.js'])runInNewContext(readFileSync(new URL('../dist/'+p,import.meta.url),'utf8'),{window})
const G=window.GD_VISUAL_GA, E=G.engines
test('data chart preserves observations, sum and exact mean, including zero',()=>{
 const final=E.barSteps('4,8,12,0').at(-1)
 assert.equal(final.total,24);assert.equal(final.mean,6);assert.equal(final.max,12)
 assert.throws(()=>E.barSteps(''));assert.throws(()=>E.barSteps('2,-1'));assert.throws(()=>E.barSteps('1,2,3,4,5,6,7,8,9'))
})
test('successive percent uses new base; reversing 25% increase is 20% decrease',()=>{
 assert.equal(E.percentSteps(100,25,-20).at(-1).value,100)
 assert.equal(E.percentSteps(100,10,-10).at(-1).value,99)
 assert.equal(E.percentSteps(80,-100,25).at(-1).value,0)
 assert.throws(()=>E.percentSteps(100,-101,0))
})
test('triangle half the parallelogram and transform coordinates exactly',()=>{
 assert.equal(E.areaSteps(6,4,'triangle').at(-1).area,12)
 assert.equal(E.areaSteps(6,4,'rectangle').at(-1).area,24)
 assert.throws(()=>E.areaSteps(0,4,'triangle'))
 for(const [mode,expected] of [['rotate',[-2,3]],['mirror',[-3,2]],['translate',[4,0]]]){
  const end=E.transformSteps(3,2,mode,1,-2).at(-1)
  assert.deepEqual(Array.from(end.out),expected)
 }
 assert.throws(()=>E.transformSteps(99,1,'rotate',0,0))
})
test('every GA resource maps to GA and predictions match displayed values',()=>{
 for(const r of G.records){assert.equal(r.paper,'GA');assert.ok(window.SYLLABUS.find(s=>s.id==='ga').topics.some(t=>t.id===r.topic))}
 for(const sim of G.simulations){
  const vals={};for(const m of sim.controls().matchAll(/<input id="([^"]+)"[^>]* value="([^"]*)"/g))vals[m[1]]=m[2]
  for(const m of sim.controls().matchAll(/<select id="([^"]+)">\s*<option value="([^"]+)"/g))vals[m[1]]=m[2]
  const steps=sim.build(k=>vals[k]);assert.ok(steps.length>1)
  for(let i=0;i<steps.length;i++){const s=steps[i];assert.ok(G.detail(sim.id,s).rows.length);const d=sim.draw(s);assert.ok(d.html&&d.metrics);assert.doesNotMatch(d.html,/NaN|Infinity/);const q=G.prediction(sim.id,s,steps[i+1]);if(q)assert.ok(window.GD_VISUAL_PILOT.check(q,q.answer))}
 }
})
test('future percentage values are not encoded as bar heights before the prediction',()=>{
 const sim=G.simulations.find(s=>s.id==='ga-percent'),steps=E.percentSteps(100,25,-20)
 assert.equal((sim.draw(steps[0]).html.match(/<rect /g)||[]).length,1)
 assert.equal((sim.draw(steps[1]).html.match(/<rect /g)||[]).length,2)
 assert.equal((sim.draw(steps[2]).html.match(/<rect /g)||[]).length,3)
})
