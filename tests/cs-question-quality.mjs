import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const f of ['data/syllabus.js','data/questions.js','js/assessment.js'])runInNewContext(readFileSync(new URL('../dist/'+f,import.meta.url),'utf8'),{window})
const subjects=['cs-math','cs-dl','cs-ds','cs-os']
const bank=window.QUESTIONS, exam=window.GD_EXAM
test('Combined CS question bank has unique IDs, all active topic minimums, and no digit-only clones in updated subjects',()=>{
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length)
 for(const id of subjects){
  const all=bank.filter(q=>q.subject===id),active=exam.activeQuestions(all)
  const topics=window.SYLLABUS.find(s=>s.id===id).topics
  assert.equal(new Set(active.map(q=>q.prompt.replace(/[0-9]+/g,'#'))).size,active.length,id)
  for(const topic of topics)assert.ok(active.filter(q=>q.topicId===topic.id).length>=3,id+'/'+topic.id)
  for(const q of all){
   assert.ok(topics.some(t=>t.id===q.topicId),q.id)
   assert.ok(exam.isCorrect(q,q.answer),q.id+' historical key must remain scorable')
   assert.equal(exam.score(q,q.answer),q.marks,q.id)
   assert.ok(!q.review.answer&&!q.review.explanation&&!q.review.topic&&!q.review.reviewedBy,q.id)
   if(q.options)for(let i=0;i<q.options.length;i++){
    const accepted=Array.isArray(q.answer)?q.answer.includes(i):q.answer===i
    if(!accepted)assert.ok(!exam.isCorrect(q,q.type==='MSQ'?[i]:i),q.id+' wrong choice '+i)
   }
  }
  assert.ok(all.some(q=>q.retired),id+' must retain archived variants')
  assert.ok(active.every(q=>!q.retired))
 }
})
