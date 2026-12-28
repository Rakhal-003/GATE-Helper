import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=globalThis;
for (const f of ['concepts','concepts-cs','concepts-da','concepts-shared','concepts-merge']) await import('../dist/data/'+f+'.js');
const rows=window.deepLessons.filter(l=>l.practice.some(x=>x[0].startsWith('Original GATE-style ·')));
const pairs=id=>rows.find(l=>l.id===id).practice.filter(x=>x[0].startsWith('Original GATE-style ·'));
const answer=(id,idx=0)=>pairs(id)[idx][1];
test('67 paper-specific records contain independent labeled advanced exercises',()=>{
  assert.equal(rows.length,67);
  assert.equal(new Set(rows.map(l=>l.id)).size,67);
  for(const l of rows){
    assert.equal(pairs(l.id).length,2,l.id);
    for(const [q,a] of pairs(l.id)){assert.match(q,/Original GATE-style · (NAT|MCQ|MSQ):/);assert.ok(a.length>40,l.id);}
  }
});
test('enumeration validates divisors, generating functions, counting, matching logic',()=>{
  const d=Array.from({length:72},(_,i)=>i+1).filter(i=>72%i===0);
  assert.equal(d.flatMap(a=>d.filter(b=>b%a===0)).length,60);
  assert.match(answer('cs-math/orders/partial-orders',1),/^60\./);
  let n=0;for(let x=0;x<=2;x++)for(let y=0;y<=8;y+=2)if(x+y<=8)n++;
  assert.equal(n,13); assert.match(answer('cs-math/recurrences/generating-functions',1),/^13\./);
  let words=Array.from({length:64},(_,i)=>i.toString(2).padStart(6,'0')).filter(s=>!s.includes('11')&&s.replace(/0/g,'').length===3);
  assert.equal(words.length,4);assert.match(answer('cs-math/combinatorics/counting'),/^4\./);
  let models=0;for(const p of [false,true])for(const q of [false,true])for(const r of [false,true])if((!p||q)&&(!q||r)&&(p||r))models++;
  assert.equal(models,3);assert.match(answer('cs-math/logic/propositional-logic'),/^3\./);
  let onto=0;for(let i=0;i<81;i++){const vals=Array.from({length:4},(_,j)=>Math.floor(i/3**j)%3);if(new Set(vals).size===3)onto++;}
  assert.equal(onto,36);assert.match(answer('cs-math/sets/functions'),/^36\./);
});
test('probability numeric examples checked by direct computation',()=>{
  const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-12);
  const ps=[.9,.8,.7]; let sum=0;for(let mask=0;mask<8;mask++){let k=0,p=1;for(let j=0;j<3;j++){const bit=mask>>j&1;k+=bit;p*=bit?ps[j]:1-ps[j];}if(k>=2)sum+=p;}near(sum,.902);
  assert.match(answer('da-prob/count/independent-and-mutually-exclusive-events',1),/^0\.902\./);
  near(.4*(1+9)+.6*(4+4),8.8);assert.match(answer('da-prob/condmom/conditional-expectation-and-variance'),/^8\.8\./);
  const vals=[2,4,4,6,9].map(x=>2*(x+5));const mean=vals.reduce((a,b)=>a+b,0)/vals.length; near(vals.reduce((a,b)=>a+(b-mean)**2,0)/vals.length,22.4);
  assert.match(answer('cs-math/stats/mean-median-mode-standard-deviation'),/^18,22\.4\./);
  near((.01*.9)/(.01*.9+.99*.05),2/13);assert.match(answer('da-prob/prob/conditional-probability-and-bayes'),/^2\/13/);
});
test('new decision diagrams expose explicit labeled alternatives within graph bounds',()=>{
 for(const id of ['cs-math/groups/monoids','cs-math/logic/propositional-logic','da-prob/tests/z-t-and-chi-squared-tests']){
   const d=rows.find(l=>l.id===id).diagram; assert.equal(d.kind,'graph');
   for(const node of d.nodes){assert.ok(node.y>=-5&&node.y<=205);let out=d.edges.filter(e=>e.from===node.id);if(out.length===2)assert.deepEqual(out.map(e=>e.label).sort(),['No','Yes']);}
 }
});
