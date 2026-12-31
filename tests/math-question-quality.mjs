import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','data/questions.js','js/assessment.js'])
 runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const math=window.QUESTIONS.filter(q=>q.subject==='cs-math')
const all=new Map(math.map(q=>[q.id,q]))
const get=id=>{const q=all.get(id);assert.ok(q,id);return q}
const old=i=>'cs-math-'+String(i).padStart(3,'0')
const concept=i=>'cs-math-concept-'+String(i).padStart(2,'0')
const gap=i=>'cs-math-gap-'+String(i).padStart(2,'0')
const quality=i=>'cs-math-quality-'+String(i).padStart(2,'0')
const answer=q=>q.type==='NAT'?q.answer:q.options[q.answer]
const number=(id,value)=>{const a=Number(answer(get(id)));assert.ok(Number.isFinite(a)&&Math.abs(a-value)<=1e-10*Math.max(1,Math.abs(value)),id+': '+a+' != '+value)}
const ints=q=>[...q.prompt.matchAll(/-?\d+/g)].map(m=>+m[0])
const range=n=>Array.from({length:n},(_,i)=>i)
const choose=(n,k)=>range(2**n).filter(i=>i.toString(2).replaceAll('0','').length===k).length
const template=q=>q.prompt.replace(/[0-9]+/g,'#')
const correctIndexes=q=>[].concat(q.answer)
test('all 15 CS mathematics topics meet minimum; new prompts are distinct and every rejected choice names a mistake',()=>{
 assert.equal(math.length,57)
 const active=math.filter(q=>!q.retired)
 assert.equal(active.length,45)
 assert.equal(new Set(active.map(template)).size,active.length)
 const retired=[7,8,9,10,11,12,13,15,16,17,18,19].map(old)
 assert.deepEqual(Array.from(math.filter(q=>q.retired),q=>q.id).sort(),retired.sort())
 assert.equal(all.size,math.length)
 const topics=window.SYLLABUS.find(s=>s.id==='cs-math').topics
 for(const t of topics)assert.ok(active.filter(q=>q.topicId===t.id).length>=3,t.id)
 const existing=math.filter(q=>!q.id.startsWith('cs-math-quality-'))
 assert.equal(existing.length,37)
 const seen=new Set(existing.map(template))
 for(const q of math){
  assert.equal(q.track,'CS',q.id)
  assert.equal(q.sourceType,'Original GATE-style',q.id)
  assert.ok(topics.some(t=>t.id===q.topicId),q.id)
  assert.match(q.explanation,/Concept and method:/,q.id)
  assert.match(q.explanation,/Common mistake:/,q.id)
  assert.ok(!q.review.answer&&!q.review.explanation&&!q.review.topic&&!q.review.reviewedBy,q.id)
  if(q.id.startsWith('cs-math-quality-')){assert.ok(!seen.has(template(q)),q.id);seen.add(template(q))}
  if(q.type==='NAT')continue
  assert.equal(new Set(q.options).size,4,q.id)
  for(const i of correctIndexes(q))assert.ok(Number.isInteger(i)&&i>=0&&i<4,q.id)
  for(const i of range(4))if(!correctIndexes(q).includes(i))
   assert.ok(q.explanation.includes(String.fromCharCode(65+i)+' — Mistake:'),q.id+' missing distractor '+i)
 }
})
test('original set, combination and determinant answers recomputed; six revised distractor sets represent actual operations',()=>{
 number(old(1),2**5)
 for(let i=6;i<=13;i++){
  const q=get(old(i)),[k,n]=ints(q)
  const count=choose(n,k)
  number(q.id,count)
  if(q.type==='MCQ'){
   const ordered=range(k).reduce((a,j)=>a*(n-j),1)
   const expected=[count,ordered,n**k,choose(n+k-1,k)].sort((a,b)=>a-b)
   assert.deepEqual(Array.from(q.options,Number).sort((a,b)=>a-b),expected,q.id)
  }
 }
 for(let i=14;i<=19;i++){
  const q=get(old(i)),[a,b,c,d]=ints(q)
  number(q.id,a*d-b*c)
  if(q.type==='MCQ')assert.deepEqual(Array.from(q.options,Number).sort((a,b)=>a-b),[a*d-b*c,a*d+b*c,b*c-a*d,a*d].sort((a,b)=>a-b))
 }
})
test('six original concept NATs independently recompute',()=>{
 number(concept(1),range(4).map(i=>[Boolean(i&2),Boolean(i&1)]).filter(([p,q])=>!p||q).length)
 number(concept(2),range(12).map(n=>n+1).find(n=>3*n%12===0))
 number(concept(3),range(3).flatMap(a=>range(5).map(b=>[a,b])).length)
 let a=1;for(let i=0;i<4;i++)a=2*a+1
 number(concept(4),a)
 number(concept(5),9-(1+3))
 number(concept(6),[2,3,4,5,6].filter(i=>i===6).length/5)
})
test('ten original worked gap NATs recompute via enumeration, calculus or arithmetic',()=>{
 const ds=range(36).map(i=>i+1).filter(i=>36%i===0)
 let edges=0
 for(const a of ds)for(const b of ds)if(a!==b&&b%a===0&&!ds.some(c=>c!==a&&c!==b&&c%a===0&&b%c===0))edges++
 number(gap(1),edges)
 // 1-cos(t) = 2 sin²(t/2); sin(t/2)/(t/2) tends to 1.
 number(gap(3),2*2**2)
 number(gap(5),Math.max(...[0,1,3,5].map(x=>x**3-6*x*x+9*x+1)))
 number(gap(6),Math.max(...range(19).map(x=>x*(18-x))))
 number(gap(7),(5**2-1**2)/(5-1)/2)
 number(gap(8),(2**2+3**2)/2)
 // Enumerate all success/failure paths.
 number(gap(9),range(32).filter(x=>x.toString(2).replaceAll('0','').length===2).reduce(a=>a+.4**2*.6**3,0))
 number(gap(10),3*3+3)
 const v=[2,4,4,4,5,5,7,9],mean=v.reduce((a,b)=>a+b,0)/v.length
 number(gap(11),Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/v.length))
 const w=[3,7,7,8,10,25]
 number(gap(12),w.reduce((a,b)=>a+b,0)/w.length-(w[2]+w[3])/2)
})
test('six original conceptual keys and their counterexamples',()=>{
 assert.deepEqual(Array.from(get(old(2)).answer),[0,1,2])
 assert.equal(get(old(3)).answer,1)
 assert.equal(get(old(4)).answer,2)
 assert.deepEqual(Array.from(get(old(5)).answer),[0,1,3])
 assert.deepEqual(Array.from(get(gap(2)).answer),[0,2,3])
 assert.equal(get(gap(4)).answer,2)
 const poset=[1,2,3,4,6]
 assert.deepEqual(poset.filter(x=>x%4===0&&x%6===0),[])
 assert.equal(Math.max(...poset.filter(x=>4%x===0&&6%x===0)),2)
 for(const h of [1e-3,-1e-3,1e-6,-1e-6])assert.equal(h*Math.abs(h)/h,Math.abs(h))
})
test('new logic, algebra, generating function and eigen/LU problems',()=>{
 const rows=range(4).map(i=>[Boolean(i&2),Boolean(i&1)])
 const truth=rows.map(([p,q])=>!(!p||q))
 const candidates=[(p,q)=>!p&&q,(p,q)=>p&&!q,(p,q)=>!p||q,(p,q)=>p||!q]
 assert.equal(get(quality(1)).answer,candidates.findIndex(fn=>rows.every(([p,q],i)=>fn(p,q)===truth[i])))
 // Exhaust every binary relation on a two-element domain to test negation.
 for(let mask=0;mask<16;mask++){
  const R=(x,y)=>Boolean(mask&(1<<(x*2+y))),domain=[0,1]
  assert.equal(!domain.every(x=>domain.some(y=>R(x,y))),domain.some(x=>domain.every(y=>!R(x,y))))
 }
 assert.equal(get(quality(2)).answer,2)
 const op=(a,b)=>a+b+1,e=range(30).map(i=>i-15).find(x=>op(x,5)===5)
 assert.equal(e,-1)
 assert.equal(answer(get(quality(3))),String(range(30).map(i=>i-15).find(x=>op(5,x)===e)).replace('-','−'))
 const r=range(6),mod=(a,b)=>a*b%6
 assert.ok(r.every(a=>r.every(b=>r.includes(mod(a,b))&&r.every(c=>mod(mod(a,b),c)===mod(a,mod(b,c))))))
 assert.ok(r.every(a=>mod(a,1)===a));assert.ok(!r.some(b=>mod(2,b)===1))
 assert.deepEqual(Array.from(get(quality(4)).answer),[0,1,3])
 let seq=[2,3];while(seq.length<5)seq.push(seq.at(-1)+2*seq.at(-2))
 number(quality(5),seq[4])
 const coeff=n=>range(n+1).filter(i=>n-i>=0).length
 number(quality(6),coeff(4)+coeff(3))
 const q=get(quality(7))
 const vec=q.options.map(s=>s.replaceAll('−','-').match(/-?\d+/g).map(Number))
 const good=vec.map(v=>{const [x,y]=v,av=[3*x+2*y,y];return v.some(Boolean)&&av.every((a,i)=>a===v[i])})
 assert.equal(q.answer,good.indexOf(true));assert.equal(good.filter(Boolean).length,1)
 const l=3/2,u=7-l*4
 number(quality(8),u)
})
test('new function, lattice, maximum matching, calculus and probability answers',()=>{
 const f=['a','a','b'],codomain=['a','b','c']
 assert.equal(new Set(f).size===f.length,false)
 assert.equal(codomain.every(x=>f.includes(x)),false)
 assert.equal(get(quality(9)).answer,3)
 assert.equal(answer(get(quality(10))),'{'+[...new Set(['a','b','b','c'])].join(',')+'}')
 const edges=[['a','x'],['b','x'],['c','y'],['c','z']]
 let best=0
 for(let mask=0;mask<16;mask++){
  const pick=edges.filter((_,i)=>mask&(1<<i))
  if(new Set(pick.map(v=>v[0])).size===pick.length&&new Set(pick.map(v=>v[1])).size===pick.length)best=Math.max(best,pick.length)
 }
 number(quality(11),best)
 // Expand (2x+1)^3 = 8x^3+12x^2+6x+1 and differentiate at 1.
 number(quality(12),24+24+6)
 const derivative=x=>(x+2)**2*(x-1)
 assert.ok(derivative(-3)<0&&derivative(-1)<0&&derivative(.5)<0&&derivative(1.5)>0)
 assert.equal(get(quality(13)).answer,2)
 // Simpson integration independently checks the claimed logarithm.
 const n=1000,h=1/n,integrand=x=>2*x/(1+x*x)
 const integral=h/3*range(n+1).reduce((a,i)=>a+(i===0||i===n?1:i%2?4:2)*integrand(i*h),0)
 assert.ok(Math.abs(integral-Math.log(2))<1e-9)
 assert.equal(answer(get(quality(14))),'ln 2')
 const a=100*.06,b=200*.03
 const fraction=s=>{const [x,y]=s.split('/').map(Number);return x/y}
 assert.equal(fraction(answer(get(quality(15)))),a/(a+b))
 assert.equal(fraction(answer(get(quality(16)))),(5-3)/(6-2))
 number(quality(17),(5*60+15*80)/20)
})

// Independent brute-force counts, not the formulas from the explanations.
test('three original non-variant replacements cover combinatorics and rank-nullity',()=>{
 const codes=range(81).map(n=>n.toString(3).padStart(4,'0'))
 number(quality(18),codes.filter(code=>code.includes('2')).length)
 assert.deepEqual(Array.from(get(quality(18)).options,Number),[codes.length,codes.filter(code=>!code.includes('2')).length,codes.filter(code=>code.includes('2')).length,codes.filter(code=>code.split('2').length===2).length])
 function perms(s){return !s.length?['']:s.flatMap((c,i)=>perms(s.filter((_,j)=>j!==i)).map(p=>c+p))}
 const all=perms(['A','B','C','D','E'])
 const adjacent=all.filter(s=>s.includes('AB')||s.includes('BA'))
 number(quality(19),adjacent.length)
 assert.deepEqual(Array.from(get(quality(19)).options,Number),[adjacent.filter(s=>s.includes('AB')).length,adjacent.length,all.length,all.length-adjacent.length])
 // Verify with a representative rank-2, three-row, four-column matrix.
 // Independent pivot counting via elimination establishes the free variables.
 const matrix=[[1,2,3,4],[2,4,7,8],[3,6,10,12]]
 let pivots=0
 for(let c=0;c<4&&pivots<3;c++){
   const i=matrix.findIndex((r,j)=>j>=pivots&&Math.abs(r[c])>1e-9)
   if(i<0)continue
   ;[matrix[pivots],matrix[i]]=[matrix[i],matrix[pivots]]
   for(let j=pivots+1;j<3;j++){
     const m=matrix[j][c]/matrix[pivots][c]
     for(let k=c;k<4;k++)matrix[j][k]-=m*matrix[pivots][k]
   }
   pivots++
 }
 assert.equal(pivots,2)
 number(quality(20),4-pivots)
})
