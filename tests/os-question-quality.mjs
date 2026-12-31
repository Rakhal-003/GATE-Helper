import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const f of ['syllabus','questions'])runInNewContext(readFileSync(new URL('../dist/data/'+f+'.js',import.meta.url),'utf8'),{window})
const rows=window.QUESTIONS.filter(q=>q.subject==='cs-os')
const active=rows.filter(q=>!q.retired)
const topics=window.SYLLABUS.find(s=>s.id==='cs-os').topics
const q=id=>{const r=rows.find(r=>r.id==='cs-os-'+id);assert.ok(r,id);return r}
const result=r=>r.type==='MCQ'?r.options[r.answer]:r.answer
const numeric=(id,n)=>assert.equal(Number(result(q(id))),n,id)
const n3=i=>String(i).padStart(3,'0')
const normalize=r=>r.prompt.replace(/[0-9]+/g,'#')
const expectedRetired=[...Array.from({length:7},(_,i)=>n3(i+6)),...Array.from({length:5},(_,i)=>n3(i+14)),'gap-01']
test('OS topic minimum, no active numeric variants, pending human review and distractor rationale',()=>{
 for(const t of topics)assert.ok(active.filter(r=>r.topicId===t.id).length>=3,t.id)
 assert.equal(new Set(active.map(normalize)).size,active.length)
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 for(const id of expectedRetired)assert.equal(q(id).retired,true,id)
 assert.equal(rows.filter(r=>r.retired).length,expectedRetired.length)
 for(const r of rows){
  assert.equal(r.sourceType,'Original GATE-style',r.id)
  assert.ok(topics.some(t=>t.id===r.topicId),r.id)
  assert.ok(!r.review.answer&&!r.review.explanation&&!r.review.topic&&!r.review.reviewedBy,r.id)
  assert.match(r.explanation,/Method:/)
  assert.match(r.explanation,/Common mistake:/)
  if(r.type!=='NAT'){
   assert.equal(new Set(r.options).size,r.options.length,r.id)
   for(const i of [].concat(r.answer))assert.ok(Number.isInteger(i)&&i>=0&&i<r.options.length,r.id)
   for(const i of r.options.keys())if(![].concat(r.answer).includes(i))
    assert.ok(r.explanation.includes(String.fromCharCode(65+i)+' — Mistake:'),r.id+' option '+i)
  }
 }
})
test('OS legacy VPN widths, FCFS, fork, semaphore, FIFO, file and disk keys recompute including retired questions',()=>{
 for(let i=5;i<=12;i++){
  const r=q(n3(i)),m=r.prompt.match(/has (\d+) bits and page size is 2\^(\d+)/)
  const pages=(1n<<BigInt(m[1]))/(1n<<BigInt(m[2]))
  numeric(n3(i),(pages-1n).toString(2).length)
 }
 const waits=b=>b.reduce((sum,_,i)=>sum+b.slice(0,i).reduce((a,c)=>a+c,0),0)
 for(let i=13;i<=18;i++){const r=q(n3(i));const b=r.prompt.match(/CPU bursts (\d+), (\d+), (\d+)/).slice(1).map(Number);numeric(n3(i),waits(b))}
 numeric('concept-01',waits([3,3,9])/3)
 let p=1,children=0
 for(let i=0;i<3;i++){children+=p;p+=p} numeric('concept-02',p); numeric('gap-01',children)
 let fifo=[],faults=0
 for(const pg of [1,2,1,3,1]){if(!fifo.includes(pg)){faults++;if(fifo.length===2)fifo.shift();fifo.push(pg)}}
 numeric('concept-03',faults)
 numeric('concept-04',[4,-1,-1,1].reduce((a,b)=>a+b))
 numeric('concept-05',Math.ceil(8193/4096))
 numeric('concept-06',[40,10,30].slice(1).reduce((s,x,i)=>s+Math.abs(x-[40,10][i]),0))
})
test('OS syscall, process, sync and deadlock keys agree with reviewed choices and interleaving/safe-state simulation',()=>{
 assert.deepEqual(['001','002','004','gap-02'].map(id=>q(id).answer),[2,1,0,1])
 assert.equal(JSON.stringify(q('003').answer),'[0,1,3]')
 const modes=['user','kernel','user']; numeric('quality-01',modes.slice(1).filter((v,i)=>v!==modes[i]).length)
 assert.deepEqual(['quality-02','quality-03','quality-04','quality-06','quality-08','quality-16'].map(id=>q(id).answer),[1,2,0,1,3,0])
 let shared=4;const local=[shared,shared].map(v=>v+1);for(const v of local)shared=v
 numeric('quality-05',shared)
 const alloc=[2,1,2],max=[4,2,5],remaining=[0,1,2],safe=[]
 let work=1
 while(remaining.length){const i=remaining.findIndex(p=>max[p]-alloc[p]<=work);assert.ok(i>=0);const [p]=remaining.splice(i,1);safe.push('P'+p);work+=alloc[p]}
 assert.equal(result(q('quality-07')),safe.join(','))
})
test('OS SRTF and RR answer keys match independent time-slot schedulers',()=>{
 const jobs=[[0,8],[1,4],[2,2]].map(([arrival,burst],i)=>({i,arrival,burst,remaining:burst,completion:null}))
 for(let t=0;jobs.some(p=>p.remaining);t++){
  const chosen=jobs.filter(p=>p.arrival<=t&&p.remaining>0).sort((a,b)=>a.remaining-b.remaining||a.arrival-b.arrival||a.i-b.i)[0]
  if(chosen&&!--chosen.remaining)chosen.completion=t+1
 }
 numeric('quality-09',jobs[1].completion-jobs[1].arrival-jobs[1].burst)
 const rr=[5,3,1].map(burst=>({burst,remaining:burst,completion:null}))
 const queue=[...rr];let now=0
 while(queue.length){
  const p=queue.shift();const run=Math.min(2,p.remaining);now+=run;p.remaining-=run
  if(p.remaining)queue.push(p);else p.completion=now
 }
 numeric('quality-10',rr.reduce((s,p)=>s+p.completion-p.burst,0))
})
test('OS disk, address translation, TLB and indexed file keys recompute',()=>{
 let head=50,distance=0,pending=[70,46,10,55]
 while(pending.length){pending.sort((a,b)=>Math.abs(a-head)-Math.abs(b-head)||a-b);const next=pending.shift();distance+=Math.abs(next-head);head=next}
 numeric('quality-11',distance)
 const scan=[50,80,120,199,20]
 numeric('quality-12',scan.slice(1).reduce((s,x,i)=>s+Math.abs(x-scan[i]),0))
 const offset=0x25b%256
 numeric('quality-13',6*256+offset)
 const delays=[...Array(80).fill(110),...Array(20).fill(210)]
 numeric('quality-14',delays.reduce((a,b)=>a+b)/delays.length)
 numeric('quality-15',4*1024+1024/4*1024)
})
