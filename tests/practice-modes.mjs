import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const window={}
runInNewContext(readFileSync(new URL('../dist/data/questions.js',import.meta.url),'utf8'),{window})
runInNewContext(readFileSync(new URL('../dist/js/assessment.js',import.meta.url),'utf8'),{window})
const engine=window.GD_EXAM
const questions=window.QUESTIONS
const q=(id)=>questions.find(q=>q.id===id)
const mcq=q('cs-math-001')
const msq=q('cs-math-002')
const nat=q('cs-math-007')

test('explicit skip has no correctness boolean, answer, penalty or attempted status',()=>{
 const a=engine.practiceAttempt(mcq,0,{mode:'guess',decision:'skip',confidence:'Not sure',seconds:12,hintsUsed:0})
 assert.equal(a.id,mcq.id)
 assert.equal(a.mode,'guess')
 assert.equal(a.decision,'skip')
 assert.equal(a.status,'skipped')
 assert.equal(a.correct,null)
 assert.equal(a.answer,null)
 assert.equal(a.points,0)
 assert.ok(!engine.practiceAnswered(a))
})
test('standard practice remains optional-confidence; guess mode requires confidence',()=>{
 const a=engine.practiceAttempt(mcq,mcq.answer,{mode:'topic'})
 assert.equal(a.confidence,null)
 assert.equal(a.points,mcq.marks)
 assert.equal(a.correct,true)
 assert.equal(a.status,'correct')
 assert.ok(engine.practiceAnswered(a))
 assert.throws(()=>engine.practiceAttempt(mcq,mcq.answer,{mode:'guess'}),/confidence/i)
 assert.throws(()=>engine.practiceAttempt(mcq,null,{mode:'guess',decision:'skip'}),/confidence/i)
 assert.throws(()=>engine.practiceAttempt(mcq,null,{mode:'topic',decision:'skip'}),/guess/i)
 assert.throws(()=>engine.practiceAttempt(mcq,null,{mode:'guess',confidence:'Not sure'}),/answer/i)
 assert.ok(engine.practiceAnswered({id:mcq.id,correct:false}))
 assert.ok(engine.practiceAnswered({id:mcq.id,answer:0}))
 assert.equal(engine.practiceAnswered({id:mcq.id,status:'skipped',correct:false}),false)
})
test('decision records use existing GATE scoring for MCQ, MSQ and NAT',()=>{
 for(const [question,wrong] of [[mcq,0],[msq,[3]],[nat,'0']]){
  const answer=engine.practiceAttempt(question,question.answer,{mode:'guess',confidence:'Confident',hintsUsed:1})
  const miss=engine.practiceAttempt(question,wrong,{mode:'guess',confidence:'Not sure',hintsUsed:0})
  assert.equal(answer.points,question.marks)
  assert.equal(answer.hintsUsed,1)
  assert.equal(miss.points,question.type==='MCQ'?-question.marks/3:0)
  assert.equal(miss.status,'incorrect')
 }
})
test('report counts explicit records only, separates blanks from accuracy and tracks actual negative marks',()=>{
 const attempts=[
  engine.practiceAttempt(mcq,mcq.answer,{mode:'guess',confidence:'Not sure'}),
  engine.practiceAttempt(mcq,0,{mode:'guess',confidence:'Not sure'}),
  engine.practiceAttempt(mcq,null,{mode:'guess',decision:'skip',confidence:'Not sure'}),
  engine.practiceAttempt(msq,[3],{mode:'guess',confidence:'Not sure',hintsUsed:1}),
  engine.practiceAttempt(nat,nat.answer,{mode:'guess',confidence:'Confident'}),
  engine.practiceAttempt(nat,nat.answer,{mode:'topic',confidence:'Not sure'}),
  {id:mcq.id,correct:false,confidence:'Not sure'} // legacy default does not prove a guess
 ]
 const report=engine.guessReport(attempts)
 const guess=report.find(r=>r.confidence==='Not sure')
 assert.equal(guess.answered,3)
 assert.equal(guess.skipped,1)
 assert.equal(guess.correct,1)
 assert.equal(guess.accuracy,100/3)
 assert.equal(guess.gain,mcq.marks)
 assert.equal(guess.loss,mcq.marks/3)
 assert.equal(guess.net,mcq.marks-mcq.marks/3)
 assert.equal(guess.assisted,1)
 assert.equal(report.find(r=>r.confidence==='Confident').gain,nat.marks)
 assert.equal(report.find(r=>r.confidence==='Somewhat confident').accuracy,null)
 assert.equal(engine.guessReport(attempts,'DA').find(r=>r.confidence==='Not sure').answered,0)
})
test('mixed practice preserves all unique question IDs and interleaves topics',()=>{
 const sample=[
  {id:'a1',subject:'s1',topicId:'a',prompt:'A one'},
  {id:'a2',subject:'s1',topicId:'a',prompt:'A two'},
  {id:'b1',subject:'s1',topicId:'b',prompt:'B one'},
  {id:'b2',subject:'s1',topicId:'b',prompt:'B two'},
  {id:'c1',subject:'s2',topicId:'c',prompt:'C one'},
  {id:'c2',subject:'s2',topicId:'c',prompt:'C two'}
 ]
 const mixed=engine.mixedQuestions(sample)
 assert.equal(mixed.length,sample.length)
 assert.deepEqual(Array.from(mixed).map(q=>q.id).sort(),sample.map(q=>q.id).sort())
 for(let i=1;i<mixed.length;i++)assert.notEqual(mixed[i].topicId,mixed[i-1].topicId)
})
test('authored hints are progressive and general fallback is honestly labeled',()=>{
 for(const question of [mcq,msq,nat]){
  const h=engine.practiceHints(question)
  assert.equal(h.kind,'question')
  assert.equal(h.steps.length,3)
  for(const s of h.steps){assert.equal(typeof s,'string');assert.ok(s.trim());assert.notEqual(s,question.explanation)}
 }
 for(const type of ['MCQ','MSQ','NAT']){
  const h=engine.practiceHints({id:'custom-question-not-in-bank',type})
  assert.equal(h.kind,'general')
  assert.equal(h.steps.length,3)
 }
 assert.equal(engine.practiceHints({...mcq,prompt:'A different question with a reused ID'}).kind,'general')
})
