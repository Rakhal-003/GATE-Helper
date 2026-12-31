import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const f of ['syllabus','questions']) runInNewContext(readFileSync(new URL('../dist/data/'+f+'.js',import.meta.url),'utf8'),{window})
const rows=window.QUESTIONS.filter(q=>q.subject==='cs-dl')
const q=id=>{const r=rows.find(q=>q.id===id);assert.ok(r,id);return r}
const old=n=>q('cs-dl-'+String(n).padStart(3,'0'))
const concept=n=>q('cs-dl-concept-0'+n)
const added=n=>q('cs-dl-quality-0'+n)
const answer=r=>r.type==='MCQ'?r.options[r.answer]:r.answer
const num=r=>Number(answer(r))
const range=n=>Array.from({length:n},(_,i)=>i)
const bit=(v,i)=>(v>>i)&1
const signed=(v,n)=>v>=2**(n-1)?v-2**n:v
const bitsFor=n=>{let k=0;while(2**k<n)k++;return k}

test('Digital Logic topic minimums, pending review, distinct additions and named misconceptions',()=>{
 assert.equal(rows.length,33)
 const topics=window.SYLLABUS.find(s=>s.id==='cs-dl').topics
 const active=rows.filter(q=>!q.retired)
 assert.equal(active.length,19)
 for(const t of topics)assert.ok(active.filter(q=>q.topicId===t.id).length>=3,t.id)
 const normalize=q=>q.prompt.replace(/[0-9]+/g,'#')
 assert.equal(new Set(active.map(normalize)).size,active.length,'No active numeric clones')
 const seen=new Set(rows.filter(q=>!q.id.includes('-quality-')).map(normalize))
 for(const r of rows){
  assert.match(r.explanation,/Common mistake:/,r.id)
  assert.deepEqual([r.review.answer,r.review.explanation,r.review.topic,r.review.reviewedBy],[false,false,false,''],r.id)
  if(r.options){const correct=Array.isArray(r.answer)?r.answer:[r.answer];assert.equal(new Set(r.options).size,r.options.length)
   r.options.forEach((_,i)=>{if(!correct.includes(i))assert.ok(r.explanation.includes(String.fromCharCode(65+i)+' — Mistake:'),r.id+' option '+i)})}
  if(r.id.includes('-quality-')){assert.ok(!seen.has(normalize(r)),r.id);seen.add(normalize(r))}
 }
})
test('Legacy signed ranges and multiplexer selector counts independently recompute',()=>{
 for(let i=5;i<=13;i++){const r=old(i),n=Number(r.prompt.match(/(\d+)-bit/)[1]);assert.equal(num(r),Math.max(...range(2**n).map(v=>signed(v,n))),r.id)}
 for(let i=14;i<=19;i++){const r=old(i),n=Number(r.prompt.match(/has (\d+) data/)[1]);assert.equal(num(r),bitsFor(n),r.id)}
})
test('Legacy conceptual and arithmetic answers independently recompute',()=>{
 for(const x of [0,1])for(const y of [0,1])assert.equal(x|(x&y),x)
 assert.equal(answer(old(1)),'X')
 assert.equal(signed(128,8),-128);assert.equal(answer(old(2)),'Negative weight')
 assert.equal(answer(old(3)),'D')
 assert.equal(JSON.stringify(old(4).answer),'[0,1]')
 assert.equal(num(concept(1)),range(6).reduce((n,i)=>n+Number(bit(0b101101,i)!==bit(0b011110,i)),0))
 assert.equal(num(concept(2)),bitsFor(7));assert.equal(num(concept(3)),bitsFor(4))
 assert.equal(num(concept(4)),range(8).filter(v=>bit(v,0)^bit(v,1)^bit(v,2)).length)
 assert.equal(num(concept(5)),4-bitsFor(4))
 assert.equal(num(concept(6)),bitsFor(255+255+1))
})
test('De Morgan answer is equivalent on all inputs and only it is equivalent',()=>{
 const fs=[(a,b,c)=>!a||(!b&&!c),(a,b,c)=>!a&&!b&&!c,(a,b,c)=>!a&&(!b||!c),(a,b,c)=>a&&(!b||!c)]
 const valid=fs.map((f,i)=>range(8).every(v=>{const a=bit(v,2),b=bit(v,1),c=bit(v,0);return !!f(a,b,c)===!(a||(b&&c))})?i:-1).filter(i=>i>=0)
 assert.deepEqual(valid,[added(1).answer])
})
test('K-map solutions satisfy required minterms with the smallest literal count',()=>{
 const valid=(f,ones,dc=[])=>range(8).every(v=>dc.includes(v)||!!f(v)===ones.includes(v))
 const candidates=[v=>!bit(v,2),v=>!bit(v,1),v=>bit(v,0),v=>!bit(v,0)]
 assert.deepEqual(candidates.map((f,i)=>valid(f,[0,2,4,6])?i:-1).filter(i=>i>=0),[added(2).answer])
 const opts=[v=>bit(v,0),v=>(!bit(v,2)&&bit(v,0))||(bit(v,1)&&bit(v,0)),v=>!bit(v,0),v=>bit(v,1)]
 assert.deepEqual(opts.map(f=>valid(f,[1,3,7],[5])),[true,true,false,false])
 assert.equal(added(3).answer,0);assert.equal(valid(()=>0,[1,3,7],[5]),false);assert.equal(valid(()=>1,[1,3,7],[5]),false)
})
test('Clocked sequential states recompute using old state and simultaneous updates',()=>{
 let state=0
 const trace=[[1,0],[1,1],[0,0],[0,1]].map(([j,k])=>state=Number((j&&!state)||(!k&&state)))
 assert.equal(answer(added(4)),trace.join(','))
 state=0
 for(let i=0;i<2;i++)state=((bit(state,1)^bit(state,0))<<1)|Number(!bit(state,0))
 assert.equal(answer(added(5)),state.toString(2).padStart(2,'0'))
})
test('Full adder, signed overflow and IEEE binary32 answers independently recompute',()=>{
 const total=1+0+1;assert.equal(answer(added(6)),`(${total%2},${total>>1})`)
 const sum=signed(0b0110,4)+signed(0b0011,4),stored=sum&15
 assert.equal(answer(added(7)),stored.toString(2).padStart(4,'0')+', '+(signed(stored,4)===sum?'no overflow':'overflow'))
 const d=new DataView(new ArrayBuffer(4));d.setUint32(0,(1<<31)|(129<<23)|(1<<21))
 assert.equal(Number(answer(added(8)).replace('−','-')),d.getFloat32(0))
})
