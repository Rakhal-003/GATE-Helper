import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','js/visual-da.js'])runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const D=window.GD_VISUAL_DA
const lab=id=>D.simulations.find(s=>s.id==='da-'+id)
const copy=x=>JSON.parse(JSON.stringify(x))
const get=(prefix,values)=>key=>String(values[key.replace('vl-'+prefix+'-','')]??'')
const run=(id,prefix,values)=>lab(id).build(get(prefix,values))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`)
test('DA exact syllabus and simulator maps, complete original teaching',()=>{
 assert.equal(D.records.length,6);assert.equal(D.simulations.length,6)
 assert.equal(new Set(D.records.map(r=>r.id)).size,6)
 for(const r of D.records){
  const s=window.SYLLABUS.find(x=>x.id===r.subject)
  assert.equal(s.track,'DA');assert.ok(s.topics.some(t=>t.id===r.topic))
  assert.ok(D.simulations.some(x=>x.id===r.lab))
  for(const f of ['intro','why','example','question','answer','trap','source'])assert.ok(r[f].length>10)
  assert.match(r.question,/Original GATE-style/)
 }
})
test('matrix columns, determinant, 3D camera leaves actual values unchanged',()=>{
 const args={a:1,b:1,c:0,d:1,e:2,x:1,y:2,z:1}
 const steps=run('matrix','matrix',args)
 assert.deepEqual(copy(steps.map(s=>s.partial)),[[0,0,0],[1,0,0],[3,2,0],[3,2,2]])
 close(steps.at(-1).det,2)
 assert.equal(run('matrix','matrix',{...args,a:2,b:2,c:1,d:1,e:1}).at(-1).det,0)
 const s=steps.at(-1),before=copy(s)
 const a=lab('matrix').draw3d(s,get('matrix',args),{yaw:0,pitch:30,zoom:1})
 const b=lab('matrix').draw3d(s,get('matrix',args),{yaw:90,pitch:45,zoom:1})
 assert.notEqual(a.html,b.html);assert.equal(a.metrics,b.metrics);assert.deepEqual(copy(s),before)
 assert.match(a.html,/aria-label=/)
 assert.throws(()=>run('matrix','matrix',{...args,a:Infinity}))
})
test('binomial probability fixtures and degenerate endpoints',()=>{
 const steps=run('binomial','bin',{n:5,p:.2})
 close(steps[2].mass,.4096);close(steps[2].cdf,.73728);close(steps.at(-1).cdf,1)
 for(const p of [0,1]){
  const end=run('binomial','bin',{n:4,p}).at(-1)
  close(end.cdf,1);assert.deepEqual(copy(end.masses),p?[0,0,0,0,1]:[1,0,0,0,0])
 }
 assert.throws(()=>run('binomial','bin',{n:0,p:.2}))
 assert.throws(()=>run('binomial','bin',{n:3,p:2}))
})
test('KNN stable distance tie, vote tie and limits',()=>{
 const steps=run('knn','knn',{x:0,y:0,k:3})
 assert.deepEqual(copy(steps.at(-1).neighbors.map(n=>n.i)),[2,3,4])
 assert.deepEqual(copy(steps.at(-1).votes),{A:2,B:1})
 assert.equal(steps.at(-1).result,'A')
 const all=run('knn','knn',{x:0,y:0,k:6}).at(-1)
 assert.equal(all.result,'Tie')
 assert.throws(()=>run('knn','knn',{x:0,y:0,k:7}))
})
test('K-means alternation decreases objective and handles empty cluster',()=>{
 const steps=run('kmeans','km',{x1:-3,y1:0,x2:3,y2:0,rounds:5})
 const end=steps.at(-1);assert.deepEqual(copy(end.centers),[[-2,0],[2,0]]);close(end.loss,8);assert.equal(end.stable,true)
 for(let i=2;i<steps.length;i++)assert.ok(steps[i].loss<=steps[i-1].loss+1e-9)
 const empty=run('kmeans','km',{x1:0,y1:0,x2:0,y2:0,rounds:1}).at(-1)
 assert.equal(empty.counts[1],0);assert.deepEqual(copy(empty.centers[1]),[0,0]);assert.ok(Number.isFinite(empty.loss))
})
test('minimax backs up min before max, reports deterministic tie',()=>{
 const end=run('minimax','mm',{1:3,2:5,3:2,4:9}).at(-1)
 assert.deepEqual(copy(end.values),[3,3,2]);assert.equal(end.choice,'Left')
 const negative=run('minimax','mm',{1:-4,2:6,3:2,4:1}).at(-1)
 assert.equal(negative.values[0],1);assert.equal(negative.choice,'Right')
 assert.equal(run('minimax','mm',{1:1,2:3,3:1,4:8}).at(-1).choice,'Left')
})
test('PCA covariance, shifted data, eigenvector, equal eigenvalues and projection',()=>{
 const axis=run('pca','pca',{data:'axis'}).at(-1)
 close(axis.eig1,20/3);close(axis.eig2,0);close(axis.retained,1);assert.deepEqual(copy(axis.axis),[1,0])
 const equal=run('pca','pca',{data:'equal'}).at(-1);close(equal.retained,.5);close(equal.eig1,equal.eig2)
 const pos=run('pca','pca',{data:'positive'}).at(-1),offset=run('pca','pca',{data:'offset'}).at(-1)
 close(pos.eig1,offset.eig1);close(pos.eig2,offset.eig2)
 close(pos.axis[0]*pos.a+pos.axis[1]*pos.b,pos.eig1*pos.axis[0])
 close(pos.axis[0]*pos.b+pos.axis[1]*pos.c,pos.eig1*pos.axis[1])
 const neg=run('pca','pca',{data:'negative'}).at(-1);assert.ok(neg.axis[1]<0)
 assert.throws(()=>run('pca','pca',{data:'__proto__'}))
})
test('all snapshot draw/step explanations and predictions are total and data-specific',()=>{
 const fixtures=[['matrix','matrix',{a:1,b:1,c:0,d:1,e:2,x:1,y:2,z:1}],['binomial','bin',{n:5,p:.2}],['knn','knn',{x:0,y:0,k:3}],['kmeans','km',{x1:-3,y1:0,x2:3,y2:0,rounds:5}],['minimax','mm',{1:3,2:5,3:2,4:9}],['pca','pca',{data:'positive'}]]
 for(const [id,prefix,args] of fixtures){
  const sim=lab(id),steps=run(id,prefix,args),g=get(prefix,args)
  for(let i=0;i<steps.length;i++){
   const v=sim.draw(steps[i],g);assert.match(v.html,/<svg/);assert.doesNotMatch(v.html,/NaN|Infinity|undefined/)
   const detail=D.detail(sim.id,steps[i]);assert.ok(detail.reason.length&&detail.rows.length)
   const pred=D.prediction(sim.id,steps[i],steps[i+1])
   if(i===steps.length-1)assert.equal(pred,null)
   else {assert.ok(pred.prompt&&pred.answer&&pred.why);if('numeric' in pred)assert.ok(Number.isFinite(pred.numeric))}
  }
 }
})

test('3D matrix unit-cube geometry, step reveals, and oriented volume are truthful',()=>{
 const args={a:2,b:1,c:1,d:-2,e:3,x:-2,y:1,z:2},g=get('matrix',args),sim=lab('matrix')
 const steps=sim.build(g)
 assert.deepEqual(copy(steps.at(-1).out),[-3,-4,6])
 assert.equal(steps.at(-1).det,-15)
 for(const s of steps){
  const result=sim.draw3d(s,g,{yaw:35,pitch:32,zoom:1})
  assert.equal((result.html.match(/data-matrix-column=/g)||[]).length,s.stage)
  assert.equal((result.html.match(/data-matrix-original-edge=/g)||[]).length,12)
  assert.equal(result.metrics,sim.draw(s,g).metrics,'3D and 2D numeric metrics remain identical')
  if(s.stage<3){assert.doesNotMatch(result.html,/data-matrix-face=|data-matrix-image-edge=/);assert.match(result.html,/appears after the last column/)}
  else{
   assert.equal((result.html.match(/data-matrix-image-edge=/g)||[]).length,12)
   assert.match(result.html,/volume \|det A\| = 15; orientation is reversed/)
   const depth=[...result.html.matchAll(/data-depth="(-?[\d.]+)"/g)].map(m=>Number(m[1]))
   assert.ok(depth.length>=4)
   assert.deepEqual(depth,[...depth].sort((a,b)=>a-b),'back-to-front faces remain camera-depth sorted')
  }
 }
 const singular=sim.build(get('matrix',{...args,e:0})).at(-1)
 const img=sim.draw3d(singular,g)
 assert.match(img.html,/loses volume \(determinant is zero\)/)
 assert.doesNotMatch(img.html,/data-matrix-face=/)
 const zero=sim.build(get('matrix',{...args,a:0,b:0,c:0,d:0,e:0,x:0,y:0,z:0})).at(-1)
 assert.doesNotMatch(sim.draw3d(zero,g).html,/NaN|Infinity|undefined|data-matrix-image-edge=/)
})

test('matrix camera extremes fit the SVG frame, preserve labels/metrics and respond to zoom',()=>{
 const args={a:3,b:-3,c:3,d:-3,e:-3,x:3,y:-3,z:3},g=get('matrix',args),sim=lab('matrix'),s=sim.build(g).at(-1),before=copy(s)
 for(const yaw of [-180,-90,0,45,90,180])for(const pitch of [15,32,75])for(const zoom of [.65,1.5]){
  const result=sim.draw3d(s,g,{yaw,pitch,zoom})
  assert.doesNotMatch(result.html,/NaN|Infinity|undefined/)
  assert.match(result.html,/viewBox="0 0 480 360"/)
  for(const [_,key,value] of result.html.matchAll(/\s(x1|x2|y1|y2|cx|cy|x|y)="(-?[\d.]+)"/g)){
   const n=Number(value)
   assert.ok(n>=0&&n<=(key.startsWith('y')||key==='cy'?360:480),key+'='+value)
  }
  for(const [_,list] of result.html.matchAll(/points="([^"]+)"/g))for(const point of list.split(' ')){
   const [x,y]=point.split(',').map(Number)
   assert.ok(x>=0&&x<=480&&y>=0&&y<=360,'polygon vertex outside frame')
  }
 }
 const low=sim.draw3d(s,g,{yaw:35,pitch:32,zoom:.65}),high=sim.draw3d(s,g,{yaw:35,pitch:32,zoom:1.5})
 assert.notEqual(low.html,high.html)
 assert.equal(low.metrics,high.metrics)
 assert.deepEqual(copy(s),before)
})
