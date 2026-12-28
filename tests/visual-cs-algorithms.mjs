import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','data/lessons.js','data/extra-lessons.js','js/visual-pilot.js','js/visual-cs-algorithms.js'])
 runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const V=window.GD_VISUAL_CS_ALGORITHMS,A=V.algorithms
const plain=x=>JSON.parse(JSON.stringify(x))
test('array addressing agrees with independently enumerated packed row/column-major offsets',()=>{
 for(let r=1;r<=4;r++)for(let c=1;c<=5;c++)for(const mode of ['row','col']){
  const t=A.arraySteps(r,c,1000,4,r-1,c-1,mode)
  assert.equal(t.at(-1).address,1000+4*(r*c-1))
  for(let i=0;i<r;i++)for(let j=0;j<c;j++){
   const cells=t[0].cells, idx=mode==='row'?i*c+j:j*r+i
   assert.equal(cells.find(x=>x.row===i&&x.col===j).address,1000+4*idx)
  }
 }
 assert.throws(()=>A.arraySteps(2,2,0,4,2,0,'row'))
 assert.throws(()=>A.arraySteps(2,2,0,4,0,0,'other'))
})
test('singly linked operations preserve identities and next-chain after reverse/delete',()=>{
 const t=A.linkedSteps('3,8,3','push:9,delete:3,reverse,push:2,delete:99')
 const end=t.at(-1)
 assert.deepEqual(plain(end.nodes.map(n=>n.value)),[2,3,8,9])
 assert.equal(end.nodes.at(-1).next,null)
 for(const s of t){assert.equal(new Set(s.nodes.map(n=>n.id)).size,s.nodes.length);for(let i=0;i<s.nodes.length-1;i++)assert.equal(s.nodes[i].next,s.nodes[i+1].id)}
 assert.deepEqual(plain(t[0].nodes.map(n=>n.value)),[3,8,3])
 assert.throws(()=>A.linkedSteps('3,8','push:<x>'))
})
test('BST insertion ignores duplicate keys; inorder sorted, traversals distinguish root order',()=>{
 const t=A.bstSteps('8,3,10,1,6,14,4,7,13,6'),s=t.at(-1)
 assert.deepEqual(plain(s.orders.inorder),[1,3,4,6,7,8,10,13,14])
 assert.equal(s.orders.preorder[0],8);assert.equal(s.orders.postorder.at(-1),8)
 assert.equal(s.count,9)
 for(const x of s.nodes){if(x.left!==null)assert.ok(x.left<x.value);if(x.right!==null)assert.ok(x.right>x.value)}
 assert.throws(()=>A.bstSteps('8,foo'))
})
test('max-heap insertion retains heap property at end and preserves all keys',()=>{
 for(const a of [[4,7,2,3,9,9],[-1,-8,-2],[1],[9,8,7,6]]){
  const t=A.heapSteps(a.join(',')),h=plain(t.at(-1).heap)
  assert.deepEqual(h.slice().sort((a,b)=>a-b),a.slice().sort((a,b)=>a-b))
  for(let i=1;i<h.length;i++)assert.ok(h[Math.floor((i-1)/2)]>=h[i])
 }
 assert.throws(()=>A.heapSteps(''))
})
test('linear probing handles modulo normalization, collisions, duplicates and full table',()=>{
 const t=A.hashSteps('-1,4,9,4,14,19,24',5),s=t.at(-1)
 assert.deepEqual(plain(s.slots),[4,9,14,19,-1]);assert.equal(s.count,5);assert.equal(s.rejected,1);assert.equal(s.duplicates,1)
 assert.throws(()=>A.hashSteps('1',2))
})
test('bottom-up merge sort agrees with independent numeric sort and retains duplicate identity order',()=>{
 for(const a of [[4,2,9,1,4,2],[-8,-1,-8],[1],Array.from({length:12},(_,i)=>12-i)]){
  const t=A.mergeSteps(a.join(',')),end=t.at(-1)
  assert.deepEqual(plain(end.a.map(x=>x.value)),a.slice().sort((a,b)=>a-b))
  for(let i=1;i<end.a.length;i++)if(end.a[i-1].value===end.a[i].value)assert.ok(end.a[i-1].original<end.a[i].original)
  assert.deepEqual(plain(t[0].a.map(x=>x.value)),a)
 }
 assert.throws(()=>A.mergeSteps('1,foo'))
})
test('0/1 knapsack optimum matches exhaustive subset enumeration',()=>{
 const w=[2,3,4,5],v=[3,4,5,8]
 for(let cap=0;cap<=12;cap++){
  const t=A.knapsackSteps(w.join(','),v.join(','),cap),s=t.at(-1)
  let optimum=0
  for(let mask=0;mask<1<<w.length;mask++){let wt=0,val=0;for(let i=0;i<w.length;i++)if(mask>>i&1){wt+=w[i];val+=v[i]}if(wt<=cap)optimum=Math.max(optimum,val)}
  assert.equal(s.dp.at(-1)[cap],optimum)
 }
 assert.throws(()=>A.knapsackSteps('0,2','4,5',3))
 assert.throws(()=>A.knapsackSteps('1,2','4',3))
})
test('Kruskal chooses a minimum spanning forest with cycle rejection',()=>{
 const s=A.mstSteps('A-B:1,B-C:2,A-C:3,C-D:4,A-D:7').at(-1)
 assert.equal(s.cost,7);assert.equal(s.chosen.length,3);assert.equal(s.components,1)
 const d=A.mstSteps('A-B:-2,C-D:3').at(-1);assert.equal(d.components,2);assert.equal(d.cost,1)
 assert.throws(()=>A.mstSteps('A-B:2,B-A:3'))
})
test('undirected graph adjacency invariants hold at every step',()=>{
 const t=A.graphRepSteps('A-B,B-C,A-C');const s=t.at(-1)
 assert.equal(s.edges.length,3)
 assert.deepEqual(plain(s.matrix),[[0,1,1],[1,0,1],[1,1,0]])
 for(const x of t)assert.equal(x.matrix.flat().reduce((a,b)=>a+b,0),2*x.edges.length)
 assert.throws(()=>A.graphRepSteps('A-B,B-A'))
})
test('catalog records resolve and every rendered prediction is checked correctly',()=>{
 assert.equal(V.simulations.length,9)
 const values={}
 for(const sim of V.simulations){
  const html=sim.controls();const fields=[...html.matchAll(/<input[^>]*id="([^"]+)"[^>]*value="([^"]*)"/g)]
  for(const [,k,v] of fields)values[k]=v
  for(const [,key,opts] of html.matchAll(/<select id="([^"]+)">([\s\S]*?)<\/select>/g)){const selected=opts.match(/<option value="([^"]+)" selected>/)||opts.match(/<option value="([^"]+)"/);values[key]=selected[1]}
  const steps=sim.build(k=>values[k]);assert.ok(steps.length>1,sim.id)
  for(let i=0;i<steps.length;i++){const d=sim.draw(steps[i]);assert.ok(d.html.length>10&&d.metrics.length>10);assert.ok(V.detail(sim.id,steps[i]).reason);const p=V.prediction(sim.id,steps[i],steps[i+1]);if(p){assert.ok(window.GD_VISUAL_PILOT.check(p,p.answer),sim.id+' '+p.answer);assert.ok(!window.GD_VISUAL_PILOT.check(p,'wrong'),sim.id)}}
 }
 for(const r of V.records){const s=window.SYLLABUS.find(x=>x.id===r.subject);assert.equal(s?.track,r.paper);assert.ok(s?.topics.some(t=>t.id===r.topic),r.id);assert.ok(V.simulations.some(s=>s.id===r.lab));assert.ok(r.why.length>100);assert.match(r.question,/Original GATE-style/);if(r.studio)for(const id of [].concat(r.studio))assert.ok(window.lessons.some(l=>l.id===id),id)}
})
