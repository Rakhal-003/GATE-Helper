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
