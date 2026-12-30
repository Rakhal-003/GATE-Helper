// Scoring contract. Deadline event regressions use the clock in qa-v41.mjs.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
runInNewContext(readFileSync(new URL('../dist/js/assessment.js',import.meta.url),'utf8'),{window})
const engine=window.GD_EXAM
const numeric=(answer,tolerance)=>({id:'n',subject:'cs-math',type:'NAT',marks:2,answer,tolerance})
for(const [label,answer,input,tolerance,expected] of [
 ['GH-002 decimal representation',0.1+0.2,'0.3',0,true],
 ['zero tolerance rejects a genuine fractional error',0.1+0.2,'0.300001',0,false],
 ['positive endpoint',1,'1.01',0.01,true],
 ['outside positive endpoint',1,'1.0101',0.01,false],
 ['large exact integer',1e15,'1000000000000000',0,true],
 ['neighboring integer',1e15,'1000000000000001',0,false],
 ['GH-003 outside large endpoint',1e15,'1000000000000001.5',0.5,false],
 ['large inclusive endpoint',1e15,'1000000000000000.5',0.5,true],
 ['negative endpoint',-5,'-5.01',0.01,true],
 ['outside negative endpoint',-5,'-5.0101',0.01,false],
 ['large adjacent fraction',1e15,'1000000000000000.625',0.5,false],
 ['large input rounded onto endpoint by Number',1e15,'1000000000000000.51',0.5,false],
 ['negative large exact endpoint',-1e15,'-1000000000000000.5',0.5,true],
 ['safe integer rounded input',1e15,'1000000000000000.01',0,false],
 ['integer zero tolerance remains exact',1,'1.00000000000000001',0,false],
 ['computed lower endpoint',0.1+0.2,'0.2',0.1,true],
 ['computed negative upper endpoint',-0.1-0.2,'-0.2',0.1,true],
 ['outside computed endpoint',0.1+0.2,'0.19999999999999999',0.1,false],
 ['decimal lower endpoint',0.3,'0.2',0.1,true],
 ['decimal upper endpoint',0.3,'0.4',0.1,true],
 ['just above decimal endpoint',0.3,'0.4000000000000001',0.1,false],
 ['default tolerance endpoint',2,'2.000000001',undefined,true],
 ['default tolerance exceeded',2,'2.0000000011',undefined,false],
 ['zero',0,'0',0,true],
 ['scientific notation',125,'1.25e2',0,true]
]){
 test(label,()=>{
  const q=numeric(answer,tolerance)
  assert.equal(engine.isCorrect(q,input),expected)
  assert.equal(engine.score(q,input),expected?2:0)
  assert.equal(engine.summary([q],{n:input}).score,expected?2:0)
 })
}
test('Empty and nonfinite responses stay unanswered',()=>{
 const q=numeric(0,0)
 for(const a of ['', ' ', undefined,null, NaN, Infinity, '-Infinity','abc','1e999']){
  assert.equal(engine.answered(q,a),false)
  assert.equal(engine.score(q,a),0)
  assert.equal(engine.summary([q],{n:a}).unattempted,1)
 }
})
test('MCQ penalty and MSQ exact-set rules',()=>{
 const mcq={type:'MCQ',marks:2,answer:2,options:['a','b','c','d']}
 const msq={...mcq,type:'MSQ',answer:[0,2]}
 assert.equal(engine.score(mcq,0),-2/3)
 assert.equal(engine.score(mcq,2),2)
 assert.equal(engine.score(msq,[2,0]),2)
 assert.equal(engine.score(msq,[2]),0)
 assert.equal(engine.score(msq,[0,2,3]),0)
})

// Official answer sheets use textual answers, not the generated mock's
// option indices or computed tolerance. Never round decimal key boundaries.
const official=(type,answer,marks=2,keyStatus='final')=>({type,answer,marks,keyStatus,scope:'unresolved'})
function checkPYQ(q,response,expected){
 const actual=engine.scorePYQ(q,response)
 assert.deepEqual([actual.answered,actual.correct,actual.score],expected)
}
test('PYQ MCQ marks, OR alternatives and negative marking',()=>{
 const q=official('MCQ','B OR D')
 checkPYQ(q,'B',[true,true,2])
 checkPYQ(q,'D',[true,true,2])
 checkPYQ(q,'A',[true,false,-2/3])
 checkPYQ(official('MCQ','C',1,'published'),'B',[true,false,-1/3])
 for(const input of ['',undefined,null,0,'BB','E','b','A\n',[],{}]){
  checkPYQ(q,input,[false,false,0])
 }
})
test('PYQ MSQ option sets and distinct OR alternatives',()=>{
 const q=official('MSQ','A, C OR B, D')
 checkPYQ(q,['C','A'],[true,true,2])
 checkPYQ(q,['D','B'],[true,true,2])
 checkPYQ(q,['A'],[true,false,0])
 checkPYQ(q,['A','B','C'],[true,false,0])
 for(const input of [[],['A','A'],['A','E'],'A,C',null]){
  checkPYQ(q,input,[false,false,0])
 }
})
test('PYQ NAT exact inclusive endpoints and alternative ranges',()=>{
 const q=official('NAT','-9.5 to -8 OR 8.5 to 9')
 for(const input of ['-9.5','-8.0000','8.5',9,'9.0e0','+8.50']){
  checkPYQ(q,input,[true,true,2])
 }
 for(const input of ['-9.50000000000000001','-7.99999999999999999','0','8.499999999999999999','9.0000000000000001']){
  checkPYQ(q,input,[true,false,0])
 }
 for(const input of ['',' ','abc','0x10','0b01','NaN','Infinity','1e999',[],null,true]){
  checkPYQ(q,input,[false,false,0])
 }
 checkPYQ(official('NAT','1000000000000000 to 1000000000000000.5'),'1000000000000000.5000000000000001',[true,false,0])
 checkPYQ(official('NAT','0 to 0'),'1e-400',[true,false,0])
 checkPYQ(official('NAT','0 to 0'),'-0.0',[true,true,2])
 checkPYQ(official('NAT','1e-400 to 2e-400'),'1.5e-400',[true,true,2])
 checkPYQ(official('NAT','1 to 1'),'1.0000000000000000001',[true,false,0])
})
test('PYQ marks to all include unanswered responses, invalid keys never yield scores',()=>{
 for(const type of ['MCQ','MSQ','NAT']){
  checkPYQ(official(type,'MTA'),undefined,[false,true,2])
 }
 checkPYQ(official('MCQ','MTA'),'A',[true,true,2])
 for(const q of [
  official('MCQ','A OR'),official('MCQ','MTA OR B'),official('MCQ','A, B'),
  official('MCQ','E'),official('MSQ','A, A'),official('MSQ','A, E'),
  official('NAT','9 to 8'),official('NAT','8 to 9 OR garbage'),official('NAT','NaN to 9'),
  official('NAT','Infinity to Infinity'),official('MCQ','B',3),official('MCQ','B',2,'unresolved')
 ]){
  assert.equal(engine.scorePYQ(q,null).score,null)
  assert.equal(engine.scorePYQ(q,null).correct,null)
 }
 assert.equal(engine.scorePYQ(null,null).score,null)
})
