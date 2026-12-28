import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','js/visual-pilot.js','js/visual-da-foundations.js'])runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const D=window.GD_VISUAL_DA_FOUNDATIONS
const copy=x=>JSON.parse(JSON.stringify(x))
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`)
const cases={
 stats:{data:'1,2,2,3'},
 joint:{a:3,b:1,c:2,d:4,given:1},
 gaussian:{a:2,b:1,c:5,d:1,e:-1,f:1},
 eigen:{a:2,b:1,d:2},
 secant:{a:1,b:0,x:2,h:1},
 taylor:{fn:'exp',x:1,n:5},
 logistic:{w:2,b:-1,x:1,t:.5},
 svm:{w1:3,w2:4,b:-5,x:1,y:2}
}
const lab=id=>D.simulations.find(s=>s.id==='da-found-'+id)
const get=(id,values)=>key=>String(values[key.replace('vl-daf-'+id+'-','')]??'')
const run=(id,values=cases[id])=>lab(id).build(get(id,values))
test('exact current DA rows, original teaching and resource identities',()=>{
 assert.equal(D.simulations.length,8);assert.equal(D.records.length,9)
 for(const r of D.records){
  const s=window.SYLLABUS.find(x=>x.id===r.subject)
  assert.equal(s.track,'DA');assert.ok(s.topics.some(t=>t.id===r.topic))
  assert.ok(D.simulations.some(x=>x.id===r.lab))
  for(const f of ['intro','why','math','example','question','answer','trap','source'])assert.ok(r[f].length>10)
  assert.match(r.question,/Original GATE-style/)
 }
 assert.equal(new Set(D.records.map(r=>r.id)).size,9)
})
test('population descriptive statistics, odd/even median, ties and invalid dataset',()=>{
 const s=run('stats').at(-1)
 close(s.mean,2);close(s.median,2);close(s.variance,.5);close(s.sd,Math.sqrt(.5))
 assert.deepEqual(copy(s.modes),[2])
 const tie=run('stats',{data:'-2,-2,3,3,8'}).at(-1)
 close(tie.median,3);assert.deepEqual(copy(tie.modes),[-2,3])
 close(run('stats',{data:'-1'}).at(-1).variance,0)
 assert.throws(()=>run('stats',{data:'1,,2'}));assert.throws(()=>run('stats',{data:'99'}))
})
test('2×2 joint normalized counts, marginal and conditional moments',()=>{
 const s=run('joint').at(-1)
 close(s.total,10);close(s.px[1],.6);close(s.py[1],.5);close(s.q,2/3)
 close(s.variance,2/9)
 assert.equal(run('joint',{a:0,b:0,c:1,d:2,given:0}).at(-1).q,null)
 assert.throws(()=>run('joint',{a:0,b:0,c:0,d:0,given:1}))
})
test('2×2 Gaussian elimination solves independently checked equations and ranks',()=>{
 const s=run('gaussian').at(-1)
 assert.equal(s.result,'Unique solution');close(s.solution[0],2);close(s.solution[1],1)
 const swap=run('gaussian',{a:0,b:2,c:4,d:1,e:1,f:5}).at(-1)
 close(swap.solution[0],3);close(swap.solution[1],2)
 assert.equal(run('gaussian',{a:1,b:1,c:2,d:2,e:2,f:4}).at(-1).result,'Infinitely many')
 assert.equal(run('gaussian',{a:1,b:1,c:2,d:2,e:2,f:5}).at(-1).result,'No solution')
 assert.throws(()=>run('gaussian',{...cases.gaussian,a:Infinity}))
})
test('symmetric eigensystem satisfies Av=lambda v and orthogonality',()=>{
 for(const args of [{a:2,b:1,d:2},{a:1,b:-3,d:2},{a:0,b:0,d:0},{a:-3,b:0,d:2}]) {
  const s=run('eigen',args).at(-1)
  for(let k=0;k<2;k++){const [x,y]=s.vectors[k],l=s.eigenvalues[k];close(Math.hypot(x,y),1);close(args.a*x+args.b*y,l*x);close(args.b*x+args.d*y,l*y)}
  close(s.vectors[0][0]*s.vectors[1][0]+s.vectors[0][1]*s.vectors[1][1],0)
  close(s.eigenvalues[0]+s.eigenvalues[1],args.a+args.d)
 }
 assert.throws(()=>run('eigen',{a:2,b:NaN,d:2}))
})
test('secant approaches exact quadratic tangent as h halves',()=>{
 const s=run('secant')
 close(s[0].slope,5);close(s[1].slope,4.5);close(s.at(-1).slope,4)
 const t=run('secant',{a:-2,b:1,x:-1,h:.5});close(t.at(-1).slope,5)
 assert.throws(()=>run('secant',{a:1,b:0,x:0,h:0}))
})
test('Taylor coefficients agree with independent factorials and actual function',()=>{
 close(run('taylor').at(-1).approx,1+1+1/2+1/6+1/24+1/120)
 close(run('taylor',{fn:'sin',x:1,n:5}).at(-1).approx,1-1/6+1/120)
 close(run('taylor',{fn:'cos',x:1,n:4}).at(-1).approx,1-1/2+1/24)
 assert.throws(()=>run('taylor',{fn:'evil',x:1,n:5}))
})
test('logistic score, probability, threshold; SVM normalized signed distance and margin',()=>{
 const l=run('logistic').at(-1);close(l.z,1);close(l.p,1/(1+Math.exp(-1)));assert.equal(l.result,'1')
 assert.equal(run('logistic',{w:0,b:0,x:0,t:.5}).at(-1).result,'1')
 assert.equal(run('logistic',{w:0,b:0,x:0,t:.51}).at(-1).result,'0')
 const s=run('svm').at(-1);close(s.score,6);close(s.distance,1.2);assert.equal(s.result,'+1');close(s.margin,2/5)
 assert.equal(run('svm',{w1:1,w2:0,b:0,x:0,y:0}).at(-1).result,'Boundary')
 assert.throws(()=>run('svm',{w1:0,w2:0,b:1,x:0,y:0}))
})
test('all snapshots are immutable under render, accessible and prediction answers pass actual checker',()=>{
 for(const id of Object.keys(cases)){
  const sim=lab(id),steps=run(id),before=copy(steps),g=get(id,cases[id])
  assert.ok(steps.length>1)
  for(let i=0;i<steps.length;i++){
   const d=sim.draw(steps[i],g);assert.match(d.html,/aria-label=|<caption/);assert.doesNotMatch(d.html,/NaN|Infinity|undefined/)
   assert.ok(d.metrics&&D.detail(sim.id,steps[i]).reason&&D.detail(sim.id,steps[i]).rows.length)
   const q=D.prediction(sim.id,steps[i],steps[i+1])
   if(i===steps.length-1)assert.equal(q,null)
   else{assert.ok(q.prompt&&q.why);assert.ok(window.GD_VISUAL_PILOT.check(q,q.answer),q.prompt);assert.equal(window.GD_VISUAL_PILOT.check(q,'nonsense'),false)}
  }
  assert.deepEqual(copy(steps),before);assert.deepEqual(copy(run(id)),before)
 }
})
test('SVM plotted projection stays perpendicular in display coordinates',()=>{
 const html=lab('svm').draw(run('svm').at(-1)).html
 const lines=[...html.matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)" stroke="var\(--(blue|green)\)"/g)]
 const normal=lines.find(m=>m[5]==='green'),boundary=lines.find(m=>m[5]==='blue')
 assert.ok(normal&&boundary)
 const dx=m=>Number(m[3])-Number(m[1]),dy=m=>Number(m[4])-Number(m[2])
 assert.ok(Math.abs(dx(normal)*dx(boundary)+dy(normal)*dy(boundary))<1e-8,'normal must be geometrically orthogonal')
})
