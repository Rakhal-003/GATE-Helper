import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const window={}; for(const p of ['data/syllabus.js','js/visual-pilot.js','js/visual-cs-foundations.js'])runInNewContext(readFileSync(new URL('../dist/'+p,import.meta.url),'utf8'),{window});
const M=window.GD_VISUAL_CS_FOUNDATIONS;
const E=M.engines;
const plain=x=>JSON.parse(JSON.stringify(x));
test('truth table independently enumerates all assignments',()=>{
 for(const op of ['imp','equiv','demorgan','xor']) {
 const rows=E.logicSteps(op).at(-1).rows;
 const expected=[[0,0],[0,1],[1,0],[1,1]].map(([p,q])=>Number(op==='imp'?!p||Boolean(q):op==='equiv'?p===q:op==='demorgan'?!(p&&q):p!==q));
 assert.deepEqual(plain(rows.map(r=>r[2])),expected);
 } assert.throws(()=>E.logicSteps('evil'));
});
test('divisor poset cover relations are transitive reduction; 12 has the expected 7 covers',()=>{
 const s=E.posetSteps(12).at(-1);
 assert.deepEqual(plain(s.nodes),[1,2,3,4,6,12]);
 assert.deepEqual(plain(s.edges),[[1,2],[1,3],[2,4],[2,6],[3,6],[4,12],[6,12]]);
 for(let n=1;n<=24;n++){const s=E.posetSteps(n).at(-1);for(let x of s.nodes)for(let y of s.nodes)if(x!==y&&y%x===0){assert.equal(s.edges.some(([a,b])=>a===x&&b===y),!s.nodes.some(z=>z!==x&&z!==y&&z%x===0&&y%z===0))}}
 assert.throws(()=>E.posetSteps(0));assert.throws(()=>E.posetSteps(61));
});
test('Pascal and recurrence independently checked',()=>{
 const fact=n=>n===0?1:n*fact(n-1);
 for(let n=0;n<=10;n++)for(let r=0;r<=n;r++)assert.equal(E.chooseSteps(n,r).at(-1).value,fact(n)/(fact(r)*fact(n-r)));
 for(let n=2;n<=12;n++)assert.equal(E.recurSteps(n,2,3).at(-1).value,2*(2**(n-1))+3*(2**(n-1)-1));assert.throws(()=>E.chooseSteps(2,3));assert.throws(()=>E.recurSteps(13,2,3));
});
test('3-input K-map rectangles cover exactly minterms and optimum cost matches exhaustive subsets of candidate covers',()=>{
 for(let mask=1;mask<256;mask++){
 const terms=Array.from({length:8},(_,i)=>i).filter(i=>mask&(1<<i));
 const s=E.kmapSteps(terms.join(',')).at(-1);
 const covered=new Set(s.groups.flatMap(g=>g.cells));assert.deepEqual([...covered].sort((a,b)=>a-b),terms);
 const options=s.candidates; const dp=new Map([[0,[0,0]]]);
 for(let m=0;m<256;m++){if(!dp.has(m))continue;for(const c of options){const newmask=m|c.mask;if(newmask===m)continue;const [a,b]=dp.get(m),v=[a+1,b+c.literals],old=dp.get(newmask);if(!old||v[0]<old[0]||v[0]===old[0]&&v[1]<old[1])dp.set(newmask,v);}}
 assert.deepEqual([s.groups.length,s.groups.reduce((a,c)=>a+c.literals,0)],dp.get(mask));
 }assert.equal(E.kmapSteps('').at(-1).groups.length,0);assert.throws(()=>E.kmapSteps('8'));
});
test('ripple adder exactly matches modular sums and signed overflow',()=>{
 for(let a=0;a<16;a++)for(let b=0;b<16;b++){
 const s=E.adderSteps(4,a,b).at(-1),signed=x=>x>=8?x-16:x;
 assert.equal(s.result,(a+b)%16);assert.equal(s.carry,Number(a+b>=16));assert.equal(s.overflow,Number(signed(a)+signed(b)<-8||signed(a)+signed(b)>7));
 }assert.throws(()=>E.adderSteps(4,16,0));
});
test('two complement conversion for all representable values; D flip-flop captures only supplied rising-edge bits',()=>{
 for(let n=-8;n<8;n++)assert.equal(E.twosSteps(4,n).at(-1).bits,((n+16)%16).toString(2).padStart(4,'0'));
 assert.throws(()=>E.twosSteps(4,-9));assert.throws(()=>E.twosSteps(4,8));
 assert.deepEqual(plain(E.flipSteps(0,'1011').at(-1).qs),[0,1,0,1,1]);assert.throws(()=>E.flipSteps(0,'12'));
});
test('every engine builds safe deterministic states and a valid prediction; records map exact CS IDs',()=>{
 for(const sim of M.simulations){const html=sim.controls(),vals={};for(const m of html.matchAll(/<input id="([^"]+)"[^>]* value="([^"]*)"/g))vals[m[1]]=m[2];for(const m of html.matchAll(/<select id="([^"]+)"><option value="([^"]+)"/g))vals[m[1]]=m[2];const states=sim.build(k=>vals[k]);assert.ok(states.length>1,sim.id);assert.deepEqual(plain(states),plain(sim.build(k=>vals[k])));for(let i=0;i<states.length;i++){const v=sim.draw(states[i]);assert.ok(v.html.length>15&&v.metrics.length>15,sim.id);assert.ok(M.detail(sim.id,states[i]).rows.length>=2);const p=M.prediction(sim.id,states[i],states[i+1]);if(p)assert.ok(window.GD_VISUAL_PILOT.check(p,p.answer),sim.id+' '+p.answer);}}
 const ids=new Set();for(const r of M.records){assert.ok(!ids.has(r.id));ids.add(r.id);const sub=window.SYLLABUS.find(s=>s.id===r.subject);assert.equal(sub.track,'CS');assert.ok(sub.topics.some(t=>t.id===r.topic),r.id);assert.ok(M.simulations.some(s=>s.id===r.lab));for(const k of ['intro','why','formula','algorithm','example','question','answer','trap','source'])assert.ok(r[k].length>12,r.id+' '+k);}
});
