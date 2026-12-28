import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const window={};for(const p of ['data/syllabus.js','js/visual-pilot.js','js/visual-cs-hardware.js'])runInNewContext(readFileSync(new URL('../dist/'+p,import.meta.url),'utf8'),{window});
const M=window.GD_VISUAL_CS_HARDWARE,E=M.engines,p=x=>JSON.parse(JSON.stringify(x));
test('all addressing modes independently derive address and operand',()=>{
 const x=12,r=30,pc=50,mem=a=>(3*a+7)%256;
 for(const [mode,ea,operand] of [['immediate',null,x],['direct',x,mem(x)],['indirect',mem(x),mem(mem(x))],['indexed',x+r,mem(x+r)],['relative',pc+x,mem(pc+x)]]){
 const s=E.addressSteps(mode,x,r,pc).at(-1);assert.equal(s.ea,ea,mode);assert.equal(s.operand,operand,mode);
 }assert.throws(()=>E.addressSteps('indexed',250,50,0));assert.throws(()=>E.addressSteps('other',0,0,0));assert.throws(()=>E.addressSteps('direct',256,0,0));
});
test('micro-operations preserve latched state and arithmetic result modulo 256',()=>{
 for(let a of [0,7,255])for(let b of [0,21,255]){
 const s=E.controlSteps(a,b);assert.equal(s[0].AC,a);assert.equal(s[1].MAR,0);assert.equal(s[2].PC,1);assert.equal(s.at(-1).AC,(a+b)%256);assert.equal(s[0].AC,a);assert.equal(s.at(-1).MDR,b);assert.ok(s.length>=5);
 }assert.throws(()=>E.controlSteps(-1,0));
});
test('word memory chip banking selects the unique address within bank',()=>{
 for(const [total,chip,w,cw] of [[16,4,8,4],[64,8,16,8],[32,32,16,4],[128,16,8,8]])for(let addr=0;addr<total;addr++){
 const s=E.memorySteps(total,w,chip,cw,addr).at(-1);
 assert.equal(s.banks,total/chip);assert.equal(s.parallel,w/cw);assert.equal(s.chips,total*w/(chip*cw));assert.equal(s.bank,Math.floor(addr/chip));assert.equal(s.offset,addr%chip);assert.equal(s.bank*chip+s.offset,addr);
 }assert.throws(()=>E.memorySteps(8,8,16,4,1));assert.throws(()=>E.memorySteps(32,8,4,16,1));assert.throws(()=>E.memorySteps(16,8,4,4,16));
});
test('interrupt vs DMA comparison counts only declared CPU/device events',()=>{
 for(let n=1;n<=16;n++){const i=E.ioSteps('interrupt',n).at(-1),d=E.ioSteps('dma',n).at(-1);assert.equal(i.bytes,n);assert.equal(d.bytes,n);assert.equal(i.interrupts,n);assert.equal(d.interrupts,1);assert.equal(i.cpuTransfers,n);assert.equal(d.cpuTransfers,0);assert.equal(d.setup,1)}assert.throws(()=>E.ioSteps('interrupt',0));
});
test('disk schedules choose same independent orders, preserve duplicate requests and track total head movement',()=>{
 const requests='98,183,37,122,14,124,65,67';const f=E.diskSteps('fcfs',53,requests,'up').at(-1),s=E.diskSteps('sstf',53,requests,'up').at(-1),l=E.diskSteps('look',53,requests,'up').at(-1);
 assert.deepEqual(p(f.served),[98,183,37,122,14,124,65,67]);assert.equal(f.distance,640);
 assert.deepEqual(p(s.served),[65,67,37,14,98,122,124,183]);assert.equal(s.distance,236);
 assert.deepEqual(p(l.served),[65,67,98,122,124,183,37,14]);assert.equal(l.distance,299);
 assert.deepEqual(p(E.diskSteps('sstf',50,'60,40,40','up').at(-1).served),[40,40,60]);
 assert.deepEqual(p(E.diskSteps('look',50,'60,40,40','down').at(-1).served),[40,40,60]);assert.throws(()=>E.diskSteps('fcfs',0,'200','up'));
});
test('exact mapped records and deterministic default controls, prediction answers',()=>{
 for(const r of M.records){const sub=window.SYLLABUS.find(s=>s.id===r.subject);assert.equal(sub.track,r.paper);assert.ok(sub.topics.some(t=>t.id===r.topic));assert.ok(M.simulations.some(s=>s.id===r.lab));for(const k of ['intro','why','formula','algorithm','example','question','answer','trap','source'])assert.ok(r[k].length>12);}
 for(const sim of M.simulations){const html=sim.controls(),vals={};for(const m of html.matchAll(/<input id="([^"]+)"[^>]* value="([^"]*)"/g))vals[m[1]]=m[2];for(const m of html.matchAll(/<select id="([^"]+)"><option value="([^"]+)"/g))vals[m[1]]=m[2];const states=sim.build(k=>vals[k]);assert.ok(states.length>1,sim.id);assert.deepEqual(p(states),p(sim.build(k=>vals[k])));for(let i=0;i<states.length;i++){const d=sim.draw(states[i]);assert.ok(d.html.length>20&&d.metrics.length>20);assert.ok(M.detail(sim.id,states[i]).rows.length>=2);const q=M.prediction(sim.id,states[i],states[i+1]);if(q)assert.ok(window.GD_VISUAL_PILOT.check(q,q.answer),sim.id);}}
});
