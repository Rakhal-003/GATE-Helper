// COA audit: recompute the stored numerical examples and guard the corrected diagrams.
import {test} from 'node:test'
import assert from 'node:assert/strict'
globalThis.window=globalThis
await import('../dist/data/cs-hardware.js')
const coa=window.csHardwareLessons.filter(l=>l.id.startsWith('cs-coa/'))
const chapter=(id,n=0)=>coa.find(l=>l.id==='cs-coa/'+id).chapters[n]
const a=(c,n)=>c.practice[n][1]
const num=s=>Number(String(s).match(/-?\d+(?:\.\d+)?/)[0])
const edge=(d,from,to)=>d.edges?.some(e=>e.from===from&&e.to===to)
const fanIn=(d,to,from)=>{assert.equal(d.kind,'graph');for(const f of from)assert.ok(edge(d,f,to),f+' must feed '+to)}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10, x+' != '+y)
test('COA ISA field widths and execution time',()=>{
 const c=chapter('isa/machine-instructions')
 assert.deepEqual(c.trace.rows.map(r=>Number(r[1])),[24-3*Math.log2(32),5,5,5])
 assert.equal(num(c.exam.answer),32-7-2*Math.log2(64))
 assert.equal(num(a(c,0)),2**4)
 assert.equal(num(a(c,1)),1e6*2/1e9*1000)
})
test('Addressing: operand value, effective address, and separate immediate/register path',()=>{
 const c=chapter('isa/addressing-modes')
 const t=new Map(c.trace.rows.map(r=>[r[0],r.slice(1)]))
 assert.deepEqual(t.get('Immediate'),['—','24'])
 assert.deepEqual(t.get('Direct'),['24','700'])
 assert.deepEqual(t.get('Memory indirect'),['700','42'])
 assert.deepEqual(t.get('Base+displacement'),[String(1000+24),'M[1024]'])
 assert.deepEqual(t.get('PC-relative'),[String(2000+24),'M[2024]'])
 assert.equal(num(c.exam.answer),0x1040-16);assert.equal(num(a(c,0)),240-12)
 assert.match(a(c,1),/M\[0x100\]/)
 assert.equal(c.diagram.kind,'graph')
 assert.ok(edge(c.diagram,'mode','value')&&edge(c.diagram,'mode','mem'))
 assert.ok(edge(c.diagram,'mem','ea')&&edge(c.diagram,'ea','read'))
 assert.ok(!edge(c.diagram,'value','ea'))
 assert.deepEqual(t.get('Register'),['—','1000'])
 assert.deepEqual(t.get('Register indirect'),['1000','M[1000]'])
 assert.deepEqual(t.get('Post-increment'),['1000','M[1000]; R→1004'])
})
test('ALU: recompute full-adder carry trace and verify parallel result paths',()=>{
 const c=chapter('alu/alu-design');let carry=0,sum=0;const bit=(v,i)=>(v>>i)&1
 for(let i=0;i<4;i++){const A=bit(7,i),B=bit(1,i),p=A^B,g=A&B,s=p^carry,next=g|(p&carry);assert.deepEqual(c.trace.rows[i],[i,p,g,carry,s,next].map(String));sum|=s<<i;carry=next}
 assert.equal(sum,8);assert.equal(carry,0)
 assert.equal(num(c.exam.answer),(4+((~5)&15)+1)&15)
 assert.match(a(c,0),/^00000000.*carry 1/);assert.match(a(c,1),/sign bit/)
 fanIn(c.diagram,'mux',['arith','logic','op'])
 assert.ok(edge(c.diagram,'ab','arith')&&edge(c.diagram,'ab','logic')&&edge(c.diagram,'sub','arith'))
 assert.ok(!edge(c.diagram,'arith','logic'))
 assert.ok(c.formulas.some(f=>f.expression==='V=Cₙ⊕Cₙ₋₁'))
})
test('Control sequencing: capacity, bus trace and conditional micro-PC',()=>{
 const c=chapter('control/hardwired-and-microprogrammed-control')
 assert.equal(num(c.exam.answer),1024*48/8/1024)
 assert.match(a(c,0),/Microprogrammed/);assert.equal(num(a(c,1)),2**7)
 const registers={R1:7,R2:5,Y:0,Z:0,R3:0}
 registers.Y=registers.R1;registers.Z=registers.Y+registers.R2;registers.R3=registers.Z
 assert.equal(registers.R3,12)
 assert.deepEqual(c.trace.rows.map(r=>r[1]),['R1','R2','Z'])
 assert.match(c.practice.find(([q])=>q.includes('micro-PC 12'))?.[1]||'',/48/)
})
test('Memory interfacing: bank selection, chip counts and independent wiring',()=>{
 const c=chapter('memory/memory-interfacing')
 for(let bank=0;bank<4;bank++)assert.deepEqual(c.trace.rows[bank],[String(1024*bank)+'…'+String(1024*bank+1023),String(bank),'0…1023'])
 assert.equal(num(c.exam.answer),(16/4)*(32/8));assert.equal(num(a(c,0)),Math.log2(2048));assert.match(a(c,1),/One/)
 fanIn(c.diagram,'chip0',['decoder','low']);fanIn(c.diagram,'chip1',['decoder','low']);fanIn(c.diagram,'data',['chip0','chip1'])
 assert.ok(edge(c.diagram,'high','decoder'));assert.ok(!edge(c.diagram,'decoder','low'))
})
test('Hierarchy: weighted path probabilities and total-vs-additional miss time',()=>{
 const c=chapter('memory/memory-hierarchy-and-performance')
 const rows=c.trace.rows;near(rows.reduce((s,r)=>s+Number(r[1]),0),1)
 near(rows.reduce((s,r)=>s+Number(r[1])*Number(r[2]),0),2.7)
 near(1+0.1*(5+0.2*60),2.7)
 assert.equal(num(c.exam.answer),2+0.05*40);near(num(a(c,0)),100*0.2*0.1)
 assert.match(a(c,1),/No/)
 assert.ok(c.formulas.some(f=>f.expression==='AMAT=(1−m)H+mMtotal'))
 assert.match(c.explanation.join(' '),/fully associative.*same capacity/)
})
test('Cache: simulate placement, tag bits and two-way LRU',()=>{
 const c=chapter('cache/cache-mapping')
 const lines=Array(4).fill(null)
 for(const [i,address] of [0,4,16,0,5].entries()){
  const block=Math.floor(address/4),set=block%4,tag=Math.floor(block/4),prev=lines[set]
  const expected=prev===block?'Hit':prev===null?'Miss':'Miss: replaces block '+prev
  assert.deepEqual(c.trace.rows[i],[address,block,set,tag,expected].map(String));lines[set]=block
 }
 assert.equal(num(c.exam.answer),32-Math.log2(64)-Math.log2(32768/(64*4)))
 assert.equal(Math.floor(43/8),5);assert.equal(43%8,3);assert.match(a(c,0),/Block 5, offset 3/);assert.match(a(c,1),/Zero/)
 assert.match(c.explanation.join(' '),/block size and number of sets are powers of two/)
 const sets=[[],[]];let misses=0
 for(const b of [0,2,0,4,2]){const s=sets[b%2],i=s.indexOf(b);if(i<0){misses++;if(s.length===2)s.shift()}else s.splice(i,1);s.push(b)}
 assert.equal(misses,4)
 assert.match(c.practice.find(([q])=>q.includes('0, 2, 0, 4, 2'))?.[1]||'',/4 misses/)
})
test('I/O polling: budget and conditional retry loop',()=>{
 const c=chapter('io/i-o-interface')
 near(num(c.exam.answer),100*5000*8/(40e6));assert.match(a(c,0),/No/);assert.match(a(c,1),/invalid, stale, or undefined/)
 assert.deepEqual(c.trace.rows.map(r=>r[1]),['0','0','1','0'])
 assert.equal(c.diagram.kind,'graph')
 assert.ok(edge(c.diagram,'ready','retry')&&edge(c.diagram,'retry','status')&&edge(c.diagram,'ready','data'))
 assert.ok(!edge(c.diagram,'retry','data'))
})
test('Interrupts and DMA: event load, transfer duration and address-count state',()=>{
 const i=chapter('io/interrupts-and-dma'),d=chapter('io/interrupts-and-dma',1)
 near(num(i.exam.answer),100*2000*150/20e6);assert.match(a(i,0),/interrupted computation/);assert.match(a(i,1),/handler/)
 assert.equal(num(d.exam.answer),2048/8e6*1e6);assert.match(a(d,0),/Burst/);assert.match(a(d,1),/No/)
 for(let n=0;n<=4;n++)assert.deepEqual(d.trace.rows[n],[n,1000+n*4,4-n].map(String))
 assert.match(d.trace.headers[1],/Next destination/)
})
test('Pipeline: cycle table and throughput timing',()=>{
 const c=chapter('pipeline/instruction-pipelining'),k=5,n=3,expected=[]
 for(let cycle=1;cycle<=n+k-1;cycle++)expected.push([String(cycle),...Array.from({length:k},(_,stage)=>cycle-stage>=1&&cycle-stage<=n?'I'+(cycle-stage):'—')])
 assert.deepEqual(c.trace.rows,expected)
 assert.equal(num(c.exam.answer),(4+10-1)*(Math.max(2,3,5,4)+1))
 assert.equal(num(a(c,0)),100+5-1);assert.match(a(c,1),/Yes/)
})
test('Hazards: load-use stall timing, average CPI and conditional branch redirect',()=>{
 const d=chapter('pipeline/pipeline-hazards'),c=chapter('pipeline/pipeline-hazards',1)
 const loadReady=4,scheduledEX=4;assert.match(d.exam.answer,/1/);assert.equal(loadReady+1-scheduledEX,1)
 assert.equal(d.trace.rows[1][4],'ID held; EX bubble');assert.equal(d.trace.rows[1][5],'EX')
 assert.match(a(d,0),/Read after write/i);assert.match(a(d,1),/No/)
 near(num(c.exam.answer),1+0.25*(1-0.92)*4+0.05)
 assert.equal(Number(c.trace.rows[3][3]),1000+100+20*3)
 assert.match(a(c,0),/Structural/);assert.match(a(c,1),/not be committed/)
 assert.equal(c.diagram.kind,'graph')
 assert.ok(edge(c.diagram,'resolve','correct')&&edge(c.diagram,'resolve','wrong')&&edge(c.diagram,'wrong','redirect'))
 assert.ok(!edge(c.diagram,'correct','wrong'))
})
test('All 11 COA concepts use checked textbook chapter pointers and retain IDs',()=>{
 assert.equal(coa.length,11)
 for(const l of coa){assert.match(l.source,/8th ed/);assert.doesNotMatch(l.source,/chapters not checked/);assert.match(l.source,/contents verified/)}
})
