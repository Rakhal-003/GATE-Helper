import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','data/lessons.js','js/visual-cs.js'])
 runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const V=window.GD_VISUAL_CS,A=V.algorithms
const plain=x=>JSON.parse(JSON.stringify(x))
test('CS expansion maps 10 paper-specific records to 7 simulators',()=>{
 assert.equal(V.records.length,10)
 assert.equal(V.simulations.length,7)
 assert.equal(new Set(V.records.map(r=>r.id)).size,10)
 for(const r of V.records){
  const s=window.SYLLABUS.find(x=>x.id===r.subject)
  assert.ok(s?.topics.some(t=>t.id===r.topic),r.id)
  assert.equal(s.track,r.paper)
  assert.ok(V.simulations.some(x=>x.id===r.lab))
  assert.match(r.question,/Original GATE-style/)
  assert.ok(r.why.length>120)
  if(r.studio)for(const id of [].concat(r.studio))assert.ok(window.lessons.some(l=>l.id===id),id)
 }
 for(const lab of ['binary-search','stack-queue','dijkstra-trace']){
  const r=V.records.filter(r=>r.lab===lab)
  assert.equal(r.length,2)
  assert.notEqual(r[0].why,r[1].why)
 }
})
test('binary search finds all existing keys, rejects unsorted input, stays logarithmic',()=>{
 for(let n=1;n<=16;n++){
  const a=Array.from({length:n},(_,i)=>i*2)
  for(let x=-1;x<=2*n;x++){
   const t=A.binarySteps(a.join(','),x),end=t.at(-1)
   assert.equal(end.found,a.indexOf(x))
   assert.ok(end.comparisons<=Math.floor(Math.log2(n))+1)
   assert.ok(t.filter(s=>s.mid!==null).every(s=>s.lo<=s.mid&&s.mid<=s.hi))
  }
 }
 const t=A.binarySteps('1,1,1',1);assert.equal(t.at(-1).a[t.at(-1).found],1)
 assert.throws(()=>A.binarySteps('3,2,1',2),/sorted/)
 assert.throws(()=>A.binarySteps('<script>',2),/integer/)
})
test('stack and queue maintain LIFO/FIFO with overflow and underflow',()=>{
 for(const mode of ['stack','queue']){
  const steps=A.bufferSteps('out,in:1,in:2,in:3,out,out,out',mode,2)
  assert.deepEqual(plain(steps.at(-1).removed),mode==='stack'?[2,1]:[1,2])
  assert.equal(steps.at(-1).rejects,3)
  for(let i=1;i<steps.length;i++)if(['overflow','underflow'].includes(steps[i].action))assert.deepEqual(plain(steps[i].contents),plain(steps[i-1].contents))
 }
 assert.throws(()=>A.bufferSteps('in:1,out','other',2))
 assert.throws(()=>A.bufferSteps('in:<img>','stack',2))
})
test('factorial calls preserve every pending frame and correctly unwind',()=>{
 for(let n=0;n<=10;n++){
  const t=A.factorialSteps(n)
  let expected=1;for(let i=2;i<=n;i++)expected*=i
  assert.equal(t.at(-1).result,expected)
  assert.equal(Math.max(...t.map(s=>s.stack.length)),Math.max(n,1))
  assert.deepEqual(plain(t.at(-1).stack),[])
  assert.equal(t.filter(s=>s.action==='return').length,Math.max(n,1))
 }
 assert.throws(()=>A.factorialSteps(-1))
})
test('direct-mapped cache conflict replacement and byte-offset hit',()=>{
 const steps=A.cacheSteps('0,4,16,0,2,32',4,4)
 assert.deepEqual(plain(steps.slice(1).map(s=>s.hit)),[false,false,false,false,true,false])
 assert.deepEqual(plain(steps.at(-1).lines),[8,1,null,null])
 assert.equal(steps[3].old,0)
 assert.equal(steps[3].tag,1)
 assert.equal(steps[5].offset,2)
 assert.equal(steps[5].tagBits,12)
 for(let b of [1,2,4,8,16])for(let l of [1,2,4,8]){
  const s=A.cacheSteps('65535',b,l).at(-1)
  assert.equal((s.tag*l+s.line)*b+s.offset,65535)
  assert.equal(s.tagBits+s.indexBits+s.offsetBits,16)
 }
 assert.throws(()=>A.cacheSteps('65536',4,4))
 assert.throws(()=>A.cacheSteps('0',3,4))
})
test('ideal pipeline fills and drains; first/last completion formula',()=>{
 for(let k=2;k<=5;k++)for(let n=1;n<=10;n++){
  const s=A.pipelineSteps(n,k)
  assert.equal(s.length,n+k)
  assert.equal(s[k-1].completed,0)
  assert.equal(s[k].completed,1)
  assert.equal(s.at(-1).cycle,n+k-1)
  assert.equal(s.at(-1).completed,n)
 }
})
test('DFA membership matches independent predicate for every binary input up to 7 bits',()=>{
 for(let n=0;n<=7;n++)for(let i=0;i<2**n;i++){
  const x=n?i.toString(2).padStart(n,'0'):''
  for(let mode of ['parity','suffix']){
   const steps=A.dfaSteps(x,mode)
   assert.equal(steps.length,n+1)
   assert.equal(steps.at(-1).accepted,mode==='parity'?((x.match(/1/g)||[]).length%2===0):x.endsWith('01'))
   assert.ok(steps.slice(0,-1).every(s=>s.accepted===null))
  }
 }
 assert.throws(()=>A.dfaSteps('abc','parity'))
})
test('Dijkstra matches independent Bellman-Ford and leaves disconnected nodes unreachable',()=>{
 const fixture='A-B:4,A-C:1,C-B:2,B-D:1,C-D:5,D-E:3,X-Y:0'
 const steps=A.dijkstraSteps(fixture,'A')
 const end=steps.at(-1),dist=Object.fromEntries(end.nodes.map(n=>[n,n==='A'?0:Infinity]))
 for(let i=0;i<end.nodes.length-1;i++)for(const [u,v,w] of end.edges){
  dist[v]=Math.min(dist[v],dist[u]+w);dist[u]=Math.min(dist[u],dist[v]+w)
 }
 assert.deepEqual(plain(end.dist),distToNull(dist))
 assert.deepEqual(plain(end.dist),{A:0,B:3,C:1,D:4,E:7,X:null,Y:null})
 const finalized=steps.filter(s=>s.action==='settle').map(s=>s.dist[s.active]);assert.deepEqual(plain(finalized),[0,1,3,4,7])
 for(const n of end.nodes){if(!end.parents[n])continue;let u=end.parents[n];const edge=end.edges.find(e=>e.slice(0,2).includes(n)&&e.slice(0,2).includes(u));assert.equal(end.dist[n],end.dist[u]+edge[2]);}
 assert.equal(A.dijkstraSteps('A-B:0','A').at(-1).dist.B,0)
 assert.throws(()=>A.dijkstraSteps('A-B:-1','A'))
 assert.throws(()=>A.dijkstraSteps('A-B:2,B-A:1','A'))
 function distToNull(d){return Object.fromEntries(Object.entries(d).map(([k,v])=>[k,Number.isFinite(v)?v:null]))}
})
test('default rendered labs have safe labeled controls, state metrics and dynamic predictions',()=>{
 const inputs={'vl-binary-array':'2,4,7,9,12,18','vl-binary-target':'9','vl-buffer-mode':'stack','vl-buffer-ops':'in:3,in:5,out,in:8,out,out','vl-buffer-cap':'4','vl-factorial-n':'4','vl-cache-addresses':'0,4,16,0,2,32','vl-cache-block':'4','vl-cache-lines':'4','vl-pipe-count':'5','vl-pipe-stages':'5','vl-dfa-mode':'parity','vl-dfa-input':'1011','vl-dijkstra-edges':'A-B:4,A-C:1,C-B:2,B-D:1,C-D:5,D-E:3','vl-dijkstra-source':'A'}
 for(const lab of V.simulations){
  const html=lab.controls()
  assert.match(html,/<label/)
  assert.match(html,/id="vl-/)
  const snaps=lab.build(k=>inputs[k])
  assert.ok(snaps.length>=2)
  for(let i=0;i<snaps.length;i++){
   const s=snaps[i],drawing=lab.draw(s,k=>inputs[k]),d=V.detail(lab.id,s,inputs)
   assert.ok(drawing.html.length>10);assert.ok(drawing.metrics.length>10);assert.ok(d.reason.length>5);assert.ok(d.rows.length)
   const q=V.prediction(lab.id,s,snaps[i+1],inputs)
   if(q){assert.ok(q.prompt.length);assert.ok(q.why.length);assert.notEqual(q.answer,'undefined')}
  }
  assert.equal(V.prediction(lab.id,snaps.at(-1),undefined,inputs),null)
 }
 assert.match(V.simulations.find(s=>s.id==='cache-mapping').controls(),/option value="4" selected/)
 assert.equal(V.prediction('binary-search',A.binarySteps('1,5,9',9)[0],A.binarySteps('1,5,9',9)[1]).answer,'1')
})
