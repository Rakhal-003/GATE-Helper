import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','data/lessons.js','data/extra-lessons.js','js/visual-pilot.js','js/visual-cs-systems.js'])
 runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const V=window.GD_VISUAL_CS_SYSTEMS,A=V.algorithms
const plain=x=>JSON.parse(JSON.stringify(x))
test('earliest finish greedy maximizes cardinality against exhaustive subsets',()=>{
 for(const text of ['0-2,1-3,2-6,3-4,4-5,5-6','1-9,2-3,3-4,4-5','0-1','0-2,0-2,2-4,4-9']){
  const s=A.intervalSteps(text).at(-1),n=s.intervals.length;let best=0
  for(let k=0;k<1<<n;k++){const a=s.intervals.filter((x,i)=>k>>i&1).sort((a,b)=>a.start-b.start||a.end-b.end);if(a.every((x,i)=>!i||a[i-1].end<=x.start))best=Math.max(best,a.length)}
  assert.equal(s.chosen.length,best)
 }
 assert.throws(()=>A.intervalSteps('4-4'))
})
test('Banker safety agrees with brute-force safe-order existence',()=>{
 function exists(available,allocation,max,remaining){
  if(!remaining.length)return true
  return remaining.some(i=>max[i].every((m,j)=>m-allocation[i][j]<=available[j])&&exists(available.map((a,j)=>a+allocation[i][j]),allocation,max,remaining.filter(x=>x!==i)))
 }
 for(const av of [[0,0],[1,0],[0,1],[1,1],[2,2]]){
  const alloc=[[1,0],[0,1],[1,1]],max=[[2,1],[1,2],[2,2]]
  const s=A.bankerSteps(av.join(','),alloc.map(x=>x.join(',')).join(';'),max.map(x=>x.join(',')).join(';')).at(-1)
  assert.equal(s.safe,exists(av,alloc,max,[0,1,2]));assert.equal(new Set(s.order).size,s.order.length)
 }
 assert.throws(()=>A.bankerSteps('0,0','1,2','0,3'))
 assert.throws(()=>A.bankerSteps('0,0','1,2;0,1','2,3'))
})
test('NFA accepts exactly the fixed regular expressions, including empty input',()=>{
 for(let m=0;m<7;m++)for(let x=0;x<2**m;x++){
  const word=m===0?'':x.toString(2).padStart(m,'0')
  assert.equal(A.nfaSteps(word,'suffix').at(-1).accepted,/^[01]*01$/.test(word),word)
  assert.equal(A.nfaSteps(word,'union').at(-1).accepted,/^(0*1|10)$/.test(word),word)
 }
 assert.throws(()=>A.nfaSteps('02','suffix'))
 assert.throws(()=>A.nfaSteps('01','unknown'))
})
test('attribute closure and candidate keys distinguish BCNF from 3NF',()=>{
 const s=A.closureSteps('ABC','AB>C,C>B','C').at(-1)
 assert.deepEqual(plain(s.closure),['B','C']);assert.deepEqual(plain(s.keys),['AB','AC']);assert.equal(s.bcnf,false);assert.equal(s.third,true)
 const n=A.closureSteps('ABC','A>B,B>C','A').at(-1);assert.deepEqual(plain(n.closure),['A','B','C']);assert.deepEqual(plain(n.keys),['A']);assert.equal(n.third,false);assert.equal(n.second,true)
 const p=A.closureSteps('ABC','A>C','AB').at(-1);assert.equal(p.second,false)
 const e=A.closureSteps('ABC','','').at(-1);assert.deepEqual(plain(e.keys),['ABC']);assert.ok(e.bcnf)
 assert.throws(()=>A.closureSteps('ABC','D>A','A'))
})
const remainder=(bits,g)=>{let x=BigInt('0b'+bits),d=BigInt('0b'+g),len=g.length;while(x!==0n&&x.toString(2).length>=len)x^=d<<BigInt(x.toString(2).length-len);return x.toString(2).padStart(len-1,'0')}
test('CRC encoding remainder and error detection independently checked over GF(2)',()=>{
 for(const input of ['000','110101','111','10001111'])for(const g of ['1011','1001','111']){
  const s=A.crcSteps(input,g,'encode').at(-1)
  assert.equal(s.remainder,remainder(input+'0'.repeat(g.length-1),g));assert.equal(remainder(s.codeword,g),'0'.repeat(g.length-1))
  assert.equal(A.crcSteps(s.codeword,g,'check').at(-1).valid,true)
  const flipped=(s.codeword[0]==='1'?'0':'1')+s.codeword.slice(1);assert.equal(A.crcSteps(flipped,g,'check').at(-1).valid,false)
 }
 assert.throws(()=>A.crcSteps('01','100','encode'))
})
test('distance vector converges to independent Floyd-Warshall results',()=>{
 for(const text of ['A-B:3,B-C:1,A-C:8,C-D:2','A-B:0,A-C:0','A-B:2,C-D:1']){
  const s=A.dvSteps(text).at(-1),n=s.nodes.length,d=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity))
  for(const [a,b,w] of s.edges){const i=s.nodes.indexOf(a),j=s.nodes.indexOf(b);d[i][j]=d[j][i]=w}
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j])
  assert.deepEqual(plain(s.dist),d.map(row=>row.map(x=>Number.isFinite(x)?x:null)))
  assert.ok(s.stable)
 }
 assert.throws(()=>A.dvSteps('A-B:-1'))
 assert.throws(()=>A.dvSteps('A-B:1,B-A:2'))
})
test('exact maps and default state, valid prediction, no leaked HTML',()=>{
 assert.equal(V.simulations.length,6)
 for(const sim of V.simulations){
  const html=sim.controls(),values={}
  for(const [,k,v] of html.matchAll(/<input[^>]*id="([^"]+)"[^>]*value="([^"]*)"/g))values[k]=v.replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&')
  for(const [,key,opts] of html.matchAll(/<select id="([^"]+)">([\s\S]*?)<\/select>/g)){const selected=opts.match(/<option value="([^"]+)" selected>/)||opts.match(/<option value="([^"]+)"/);values[key]=selected[1]}
  const t=sim.build(k=>values[k]);assert.ok(t.length>1)
  for(let i=0;i<t.length;i++){const d=sim.draw(t[i]);assert.ok(d.html&&d.metrics);assert.ok(V.detail(sim.id,t[i]).reason);const p=V.prediction(sim.id,t[i],t[i+1]);if(p){assert.ok(window.GD_VISUAL_PILOT.check(p,p.answer),sim.id);assert.ok(!window.GD_VISUAL_PILOT.check(p,'wrong'),sim.id)}}
 }
 for(const r of V.records){const s=window.SYLLABUS.find(x=>x.id===r.subject);assert.equal(s?.track,r.paper);assert.ok(s?.topics.some(t=>t.id===r.topic),r.id);assert.ok(V.simulations.some(s=>s.id===r.lab));assert.ok(r.why.length>100);assert.match(r.question,/Original GATE-style/);if(r.studio)for(const id of [].concat(r.studio))assert.ok(window.lessons.some(l=>l.id===id))}
})
