import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const window={}
for(const file of ['data/syllabus.js','js/visual-pilot.js','js/visual-legacy-content.js','js/visuals.js'])
 runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const A=window.VisualLabAlgorithms,L=window.GD_VISUAL_LEGACY
const plain=v=>JSON.parse(JSON.stringify(v))
const eq=(actual,expected)=>assert.deepEqual(plain(actual),expected)
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,`Expected ${expected}, got ${actual}`)
const keys=d=>d.rows.map(x=>x[0])
const check=(lab,s,a,expected)=>assert.equal(Object.fromEntries(L.detail(lab,s,a).rows)[expected[0]],expected[1])

test('legacy teaching content has exact syllabus mapping, distinct paper records and complete original examples',()=>{
 assert.equal(L.records.length,9)
 assert.equal(new Set(L.records.map(r=>r.id)).size,L.records.length)
 for(const r of L.records){
  const s=window.SYLLABUS.find(x=>x.id===r.subject)
  assert.equal(s?.track,r.paper,r.id)
  assert.ok(s.topics.some(t=>t.id===r.topic),r.id)
  for(const key of ['title','intro','why','example','question','answer','trap','source'])assert.ok(r[key]?.length>12,r.id+': '+key)
  assert.ok(r.question.startsWith('Original GATE-style'),r.id)
 }
 assert.notEqual(L.records.find(r=>r.lab==='sorting'&&r.paper==='CS').intro,L.records.find(r=>r.lab==='sorting'&&r.paper==='DA').intro)
 assert.deepEqual(plain(L.records.filter(r=>r.lab==='graph').map(r=>r.mode)),['dfs','dfs'])
 assert.equal(L.records.find(r=>r.lab==='gradient').topic,'linear')
})

test('sorting worked examples independently count comparisons, inversions and final order',()=>{
 const fixture=[4,1,3,2], inv=a=>a.reduce((n,x,i)=>n+a.slice(i+1).filter(y=>y<x).length,0)
 const b=A.sortSteps(fixture,'bubble'),sel=A.sortSteps(fixture,'selection')
 eq(b.at(-1).a,[1,2,3,4]);assert.equal(b.at(-1).comp,6)
 assert.equal(b.at(-1).swaps,inv(fixture));assert.equal(b.at(-1).swaps,4)
 assert.equal(sel.at(-1).comp,fixture.length*(fixture.length-1)/2);assert.equal(sel.at(-1).swaps,2)
 const da=[5,2,4,2],i=A.sortSteps(da,'insertion')
 eq(i.at(-1).a,[2,2,4,5]);assert.equal(i.at(-1).swaps,inv(da));assert.equal(i.at(-1).swaps,4)
 for(const [method,steps] of [['bubble',b],['selection',sel],['insertion',i]]) {
  const applied={'vl-algo':method}
  for(let j=0;j<steps.length-1;j++){
   const q=L.prediction('sorting',steps[j],steps[j+1],applied)
   assert.equal(q.numeric,steps[j+1].swaps)
   check('sorting',steps[j],applied,['Array',steps[j].a.join(', ')])
  }
 }
 assert.equal(L.prediction('sorting',b.at(-1),undefined,{'vl-algo':'bubble'}),null)
})

test('DFS worked examples and shortest-path counterexample',()=>{
 const steps=A.graphSteps('A-B,A-C,B-D,B-E,C-F,E-F','A','dfs')
 eq(steps.at(-1).visited,['A','B','D','E','F','C'])
 eq(steps.at(-1).tree,[['A','B'],['B','D'],['B','E'],['E','F'],['F','C']])
 const da=A.graphSteps('U-V,X-Y,Y-Z','X','dfs')
 eq(da.at(-1).visited,['X','Y','Z']);eq(da.at(-1).frontier,[])
 assert.equal(da.at(-1).discovered.includes('U'),false)
})

test('CPU scheduling fixtures: RR and SRTF independently derive completion and waiting',()=>{
 const rr=A.scheduleSteps('0:4,1:2','rr',2)
 eq(rr.at(-1).timeline,['P1','P1','P2','P2','P1','P1'])
 eq(rr.at(-1).ps.map(p=>p.finish-p.arrival-p.burst),[2,1])
 const srtf=A.scheduleSteps('0:5,1:2','srtf',2)
 eq(srtf.at(-1).timeline,['P1','P2','P2','P1','P1','P1','P1'])
 const wait=srtf.at(-1).ps.map(p=>p.finish-p.arrival-p.burst)
 eq(wait,[2,0]);assert.equal(wait.reduce((n,v)=>n+v,0)/wait.length,1)
 const idle=A.scheduleSteps('2:1','fcfs',2)
 for(const trace of [rr,srtf,idle]){
  for(let j=0;j<trace.length-1;j++){
   const [s,n]=trace.slice(j,j+2)
   const q=L.prediction('cpu',s,n,{})
   if(n.t===s.t) assert.equal(q,null)
   else assert.equal(q.answer,n.timeline.at(-1))
  }
 }
 check('cpu',rr[0],{},['Ready queue','P1']);check('cpu',rr.at(-1),{},['P2 waiting (completed)','1'])
})

test('page replacement independently predicts fault counts, frame contents and hits',()=>{
 const refs=[1,2,1,3,1]
 const expected={fifo:4,lru:3,opt:3}
 for(const [policy,faults] of Object.entries(expected)){
  const trace=A.pageSteps(refs,2,policy)
  const a={'vl-policy':policy}
  assert.equal(trace.at(-1).faults,faults)
  assert.equal(trace.at(-1).hits,refs.length-faults)
  for(let j=0;j<trace.length-1;j++){
   const [s,n]=trace.slice(j,j+2)
   assert.equal(L.prediction('paging',s,n,a).answer,s.frames.includes(refs[j])?'hit':'fault')
   check('paging',n,a,['Outcome',n.result])
  }
 }
 const anomaly=[1,2,3,4,1,2,5,1,2,3,4,5]
 assert.equal(A.pageSteps(anomaly,3,'fifo').at(-1).faults,9)
 assert.equal(A.pageSteps(anomaly,4,'fifo').at(-1).faults,10)
})

test('fixed-data gradient independently differentiates loss and checks next-step prediction',()=>{
 const pts=[[-2,-3.1],[-1,-0.8],[0,1],[1,3.2],[2,4.8]]
 const mean=values=>values.reduce((sum,n)=>sum+n,0)/values.length
 const loss=(m,b)=>mean(pts.map(([x,y])=>(m*x+b-y)**2))
 const trace=A.gradientSteps(0,0,.1,100)
 close(trace[0].loss,loss(0,0));close(trace[1].m,.792);close(trace[1].b,.204)
 for(let j=0;j<trace.length-1;j++){
  const [s,n]=trace.slice(j,j+2)
  close(n.m,s.m-.1*2*mean(pts.map(([x,y])=>x*(s.m*x+s.b-y))))
  close(n.b,s.b-.1*2*mean(pts.map(([x,y])=>s.m*x+s.b-y)))
  close(n.loss,loss(n.m,n.b))
  close(L.prediction('gradient',s,n,{}).numeric,n.m)
 }
 close(trace.at(-1).m,1.98)
 assert.ok(Math.abs(trace.at(-1).b-1.02)<1e-8)
})

test('all Boolean gates match independently computed truth tables, output detail gated until stage 2',()=>{
 const expected={AND:[0,0,0,1],OR:[0,1,1,1],XOR:[0,1,1,0],NAND:[1,1,1,0],NOR:[1,0,0,0],XNOR:[1,0,0,1],NOT:[1,1,0,0]}
 for(const [gate,out] of Object.entries(expected))for(let i=0;i<4;i++){
  const trace=A.logicSteps(gate,i>>1,i&1)
  assert.equal(trace[2].output,out[i])
  assert.equal(keys(L.detail('logic',trace[0],{})).includes('Output'),false)
  assert.equal(keys(L.detail('logic',trace[1],{})).includes('Output'),false)
  check('logic',trace[2],{},['Output',String(out[i])])
  assert.equal(L.prediction('logic',trace[1],trace[2],{}).numeric,out[i])
 }
})

test('CIDR model matches independent integer arithmetic for all prefixes, with stage gating',()=>{
 const val=192*2**24+168*2**16+10*2**8+73
 const dotted=x=>[24,16,8,0].map(k=>Math.floor(x/2**k)%256).join('.')
 for(let prefix=0;prefix<=32;prefix++){
  const trace=A.subnetSteps('192.168.10.73',prefix),s=trace[3]
  const size=2**(32-prefix),net=Math.floor(val/size)*size
  assert.equal(s.network,dotted(net));assert.equal(s.mask,dotted(2**32-size))
  assert.equal(s.broadcast,dotted(net+size-1));assert.equal(s.hosts,prefix>=31?size:size-2)
  const a={}
  assert.ok(!keys(L.detail('subnet',trace[0],a)).includes('Subnet mask'))
  assert.ok(!keys(L.detail('subnet',trace[1],a)).includes('Network address'))
  assert.ok(!keys(L.detail('subnet',trace[2],a)).includes('Assignable addresses'))
  assert.equal(L.prediction('subnet',trace[2],s,a).numeric,prefix>=31?size:size-2)
 }
})
