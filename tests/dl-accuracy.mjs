// Independent recomputation of Digital Logic lesson answers, plus regressions for audited defects.
import {test} from 'node:test'
import assert from 'node:assert/strict'
globalThis.window=globalThis
await import('../dist/data/cs-hardware.js')
const lesson=id=>window.csHardwareLessons.find(l=>l.id==='cs-dl/'+id)
const bool=lesson('boolean/boolean-algebra').chapters[0]
const kmap=lesson('kmap/minimization-algebraic-and-k-map').chapters[0]
const qm=lesson('kmap/minimization-tabular-method').chapters[0]
const [adder,mux]=lesson('comb/combinational-circuits').chapters
const [ff,counter]=lesson('seq/sequential-circuits').chapters
const numbers=lesson('numbers/number-representation').chapters[0]
const [fixed,ieee]=lesson('numbers/computer-arithmetic-fixed-and-floating-point').chapters
const range=n=>[...Array(n).keys()]
const bit=(x,i)=>(x>>i)&1

// Smallest sum-of-products by exhaustive search: [mask of fixed bits, value].
function minimumCovers(n,ones,dont=[]){
 const allowed=new Set([...ones,...dont]),cubes=[]
 for(let mask=0;mask<1<<n;mask++)for(let val=0;val<1<<n;val++){
  if(val&~mask)continue
  const cells=range(1<<n).filter(m=>(m&mask)===val)
  if(cells.every(m=>allowed.has(m)))cubes.push({mask,val,cells})
 }
 const primes=cubes.filter(c=>!cubes.some(o=>o!==c&&o.cells.length>c.cells.length&&c.cells.every(m=>o.cells.includes(m))))
 for(let k=1;k<=primes.length;k++){
  const found=[]
  const pick=(start,chosen)=>{
   if(chosen.length===k){if(ones.every(m=>chosen.some(c=>c.cells.includes(m))))found.push(chosen);return}
   for(let i=start;i<primes.length;i++)pick(i+1,[...chosen,primes[i]])
  }
  pick(0,[])
  if(found.length)return {k,found,primes}
 }
}

test('Boolean and K-map answers match exhaustive evaluation',()=>{
 for(const x of range(4)){const A=bit(x,1),B=bit(x,0)
  assert.equal((!A&&B)||(A&&B)?1:0,B) // A'B + AB = B
  const F=Boolean((!(A||B))||(A&&B))
  assert.equal(F,Boolean((!A&&!B)||(A&&B)));assert.equal(F,!(A^B))}
 assert.equal(bool.exam.answer,'A and C')
 for(const x of range(8)){const A=bit(x,2),B=bit(x,1),C=bit(x,0),want=[0,2,4,6,7].includes(x)
  assert.equal(Boolean(!C||(A&&B)),want);assert.equal(Boolean((A||!C)&&(B||!C)),want)}
 const nat=minimumCovers(4,[0,1,2,3,8,9,10,11])
 assert.equal(nat.k,1);assert.deepEqual([nat.found[0][0].mask,nat.found[0][0].val],[4,0])
})
test('Quine-McCluskey example: six primes, two covers of three terms',()=>{
 const r=minimumCovers(3,[0,1,2,5,6,7])
 assert.equal(r.primes.length,6);assert.equal(r.k,Number(qm.exam.answer));assert.equal(r.found.length,2)
})
test('Adder, multiplexer, flip-flop and number answers recompute',()=>{
 let carry=0,sum=0
 for(const i of range(4)){const total=bit(5,i)+bit(3,i)+carry
  assert.deepEqual(adder.trace.rows[i].slice(2),[String(total&1),String(total>>1)]);sum|=(total&1)<<i;carry=total>>1}
 assert.equal(sum,8);assert.equal(carry,0)
 for(const x of range(8)){const C=bit(x,0);assert.equal([C,C,0,1][x>>1],Number([1,3,6,7].includes(x)))}
 let q=0
 for(const row of ff.trace.rows){const [J,K]=row[1].split(',').map(Number);assert.equal(Number(row[2]),q);q=(J&&!q)||(!K&&q)?1:0;assert.equal(Number(row[3]),q)}
 assert.equal(0b11101010-256,Number(numbers.exam.answer))
 assert.equal((2**7-1)/2**3,Number(fixed.exam.answer))
 assert.equal((1+0b101/8)*2**(0b1001-7),Number(ieee.exam.answer))
 const hex=v=>{const d=new DataView(new ArrayBuffer(4));d.setFloat32(0,v);return '0x'+d.getUint32(0).toString(16).toUpperCase()}
 assert.equal(hex(6.5),'0x40D00000');assert.equal(hex(7.25),'0x40E80000')
})
test('Parallel inputs are drawn as fan-in, not as a chain',()=>{
 for(const [chapter,target,sources] of [[bool,'or',['t1','t2']],[mux,'mux',['i0','i1','i2','i3','s']],[ff,'ff',['jk','clk','q']]]){
  assert.equal(chapter.diagram.kind,'graph',chapter.title)
  assert.deepEqual(chapter.diagram.edges.filter(e=>e.to===target).map(e=>e.from).sort(),[...sources].sort(),chapter.title)
 }
})
test('Modulo-5 counter states its D equations and they produce the trace',()=>{
 const text=counter.steps.join(' ')
 assert.match(text,/D₂=Q₂′Q₁Q₀/);assert.match(text,/D₁=Q₂′\(Q₁⊕Q₀\)/);assert.match(text,/D₀=Q₂′Q₀′/)
 for(const s of range(8)){const a=bit(s,2),b=bit(s,1),c=bit(s,0)
  const next=((!a&&b&&c)<<2)|((!a&&(b^c))<<1)|Number(!a&&!c)
  assert.equal(next,s<4?s+1:0,'state '+s)}
})
test('Worked conversions, K-map cases and float addition are present',()=>{
 assert.match(numbers.steps[0],/1101\.01/);assert.equal(0b110101/4,13.25)
 const practice=c=>c.practice.map(p=>p.join(' ')).join(' ')
 assert.match(practice(kmap),/don’t-care/);assert.match(practice(kmap),/POS/)
 const r=minimumCovers(4,[1,3,7,11,15],[0,2,5]);assert.equal(r.k,2);assert.equal(r.found.length,2)
 assert.match(practice(ieee),/0x40E80000/)
 assert.match(qm.steps.join(' '),/no essential prime implicant/)
})
test('Hardware references do not claim an unconfirmed Stallings edition',()=>{
 for(const l of window.csHardwareLessons)assert.doesNotMatch(l.source,/10th ed/,l.id)
})
