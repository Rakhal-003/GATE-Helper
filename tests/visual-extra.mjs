import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const window={};
for(const file of ['data/syllabus.js','js/visual-pilot.js','js/visual-extra.js'])runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window});
const E=window.GD_VISUAL_EXTRA,{setSteps,joinSteps,parseSteps,optimizeSteps}=E.engines;
const plain=v=>JSON.parse(JSON.stringify(v));
const eq=(a,b)=>assert.deepEqual(plain(a),b);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,JSON.stringify([a,b]));
test('extra teaching records map exact topics; CS and DA database records remain distinct',()=>{
 assert.equal(E.simulations.length,4);assert.equal(E.records.length,5);
 assert.equal(new Set(E.records.map(r=>r.id)).size,E.records.length);
 for(const r of E.records){const s=window.SYLLABUS.find(s=>s.id===r.subject);assert.equal(s?.track,r.paper,r.id);assert.ok(s.topics.some(t=>t.id===r.topic),r.topic);assert.ok(E.simulations.some(s=>s.id===r.lab));assert.ok(r.question.startsWith('Original GATE-style'));for(const k of ['intro','why','example','answer','trap','algorithm','formula','source'])assert.ok(r[k].length>12,k);}
 const db=E.records.filter(r=>r.lab==='relational-join');assert.notEqual(db[0].intro,db[1].intro);assert.notEqual(db[0].question,db[1].question);
});
test('set algebra handles each truth condition, duplicates, empty and negative inputs',()=>{
 const a=[-1,0,1,3],b=[0,2,3,4],xs=[...new Set([...a,...b])].sort((a,b)=>a-b);
 const checks={union:x=>a.includes(x)||b.includes(x),intersection:x=>a.includes(x)&&b.includes(x),difference:x=>a.includes(x)&&!b.includes(x),symmetric:x=>a.includes(x)!==b.includes(x)};
 for(const [op,f] of Object.entries(checks)){
  const steps=setSteps('-1,0,1,3,3','0,2,3,4',op);eq(steps.at(-1).output,xs.filter(f));assert.equal(steps.at(-1).processed,xs.length);
  for(let i=1;i<steps.length-1;i++){const s=steps[i];assert.equal(s.include,f(s.element));eq(s.output,xs.slice(0,i).filter(f));assert.equal(E.prediction('set-operations',steps[i-1],s).answer,f(s.element)?'yes':'no');}
 }
 eq(setSteps('1,2,3','3,4','union').at(-1).output,[1,2,3,4]);eq(setSteps('','','intersection').at(-1).output,[]);eq(setSteps('','2','symmetric').at(-1).output,[2]);assert.throws(()=>setSteps('<script>','','union'));assert.throws(()=>setSteps('','','complement'));
});
test('inner equijoin equals independent Cartesian filter and counts checks accurately',()=>{
 const l=[['1','Ann'],['2','Bob'],['2','Cal']],r=[['2','Math'],['2','CS'],['3','AI']];
 const expected=l.flatMap(([k,a])=>r.filter(([j])=>k===j).map(([,b])=>[k,a,b]));
 const steps=joinSteps('1:Ann,2:Bob,2:Cal,2:Bob','2:Math,2:CS,3:AI');
 eq(steps.at(-1).out,expected);assert.equal(expected.length,4);assert.equal(steps.at(-1).checked,9);
 for(let i=1;i<steps.length-1;i++){const s=steps[i];assert.equal(s.checked,i);assert.equal(E.prediction('relational-join',steps[i-1],s).answer,l[s.i][0]===r[s.j][0]?'yes':'no');}
 eq(joinSteps('','2:A').at(-1).out,[]);eq(joinSteps('2:A','3:B').at(-1).out,[]);assert.equal(joinSteps('2:A','2:B,2:B').at(-1).out.length,1);assert.throws(()=>joinSteps('<script>',''));
});
test('predictive parser matches independent balanced-prefix recognition exhaustively through length seven',()=>{
 const strings=[''];for(let n=1;n<=7;n++)for(let b=0;b<2**n;b++)strings.push(b.toString(2).padStart(n,'0').replaceAll('0','(').replaceAll('1',')'));
 for(const input of strings){
  let depth=0,valid=true;for(const ch of input){depth+=ch==='('?1:-1;if(depth<0)valid=false;}valid&&=depth===0;
  const steps=parseSteps(input);assert.equal(steps.at(-1).action,valid?'accept':'reject',input);if(valid)assert.equal(steps.at(-1).pos,input.length);
  for(let i=1;i<steps.length;i++){const before=steps[i-1],after=steps[i];assert.equal(after.pos,before.pos+(after.action==='match'?1:0));assert.equal(E.prediction('predictive-parser',before,after).answer,after.action);}
 }
 eq(parseSteps('()').map(x=>x.action),['start','expand','match','epsilon','match','epsilon','accept']);assert.throws(()=>parseSteps('a'));assert.throws(()=>parseSteps('('.repeat(19)));
});
test('quadratic iterations agree with closed form; objective cannot increase for bounded controls',()=>{
 for(const [a,c,d,x0,eta] of [[2,3,1,0,.1],[3,-3,-2,5,.3],[.5,0,0,-4,.01],[1,1,2,1,.2]]){
  const steps=optimizeSteps(a,c,d,x0,eta,20);
  for(let i=0;i<steps.length;i++){const s=steps[i];close(s.x,c+(1-2*a*eta)**i*(x0-c));close(s.loss,a*(s.x-c)**2+d);close(s.gradient,2*a*(s.x-c));if(i){assert.ok(s.loss<=steps[i-1].loss+1e-9);close(E.prediction('quadratic-optimization',steps[i-1],s).numeric,s.x);}}
 }
 const worked=optimizeSteps(2,3,1,0,.1,2);close(worked[1].x,1.2);close(worked[1].loss,7.48);close(worked[2].x,1.92);
 assert.throws(()=>optimizeSteps(0,0,0,0,.1,1));assert.throws(()=>optimizeSteps(1,0,0,0,.1,1.2));assert.throws(()=>optimizeSteps(1,0,0,0,3,1));
});
test('all extra controls produce deterministic diagrams, accessible state and gated prediction',()=>{
 for(const sim of E.simulations){
  const html=sim.controls(),values={};for(const m of html.matchAll(/<input id="([^"]+)"[^>]* value="([^"]*)"/g))values[m[1]]=m[2];for(const m of html.matchAll(/<select id="([^"]+)"><option value="([^"]+)"/g))values[m[1]]=m[2];
  const steps=sim.build(id=>values[id]);assert.ok(steps.length>1,sim.id);eq(steps,plain(sim.build(id=>values[id])));
  for(const s of steps){const draw=sim.draw(s);assert.ok(draw.html.length>30&&draw.metrics.length>10);assert.ok(!/NaN|Infinity|undefined/.test(draw.html),sim.id);assert.ok(E.detail(sim.id,s).rows.length>1);}
  for(let i=0;i<steps.length-1;i++){const p=E.prediction(sim.id,steps[i],steps[i+1]);if(p)assert.ok(window.GD_VISUAL_PILOT.check(p,p.answer),sim.id+' '+p.answer);}
  assert.equal(E.prediction(sim.id,steps.at(-1),undefined),null);
 }
});
