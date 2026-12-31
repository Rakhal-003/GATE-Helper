// node tests/questions.mjs --write refreshes docs/QUESTION_REVIEW.md after bank edits.
import {strict as assert} from 'node:assert'
import {readFileSync, writeFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {normalizeLF} from './platform.mjs'
const window={}
for(const file of ['data/syllabus.js','data/questions.js','js/assessment.js'])
 runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const all=window.QUESTIONS
const bank=all.filter(q=>!q.retired)
const key=q=>q.prompt.replace(/[0-9]+/g,'#')
const distinct=items=>new Set(items.map(key)).size
const report=[
 '# Practice bank and review ledger',
 '',
 'The current milestone is 12 distinct prompt templates in every subject. The longer-term target is 40 per subject. Counts use the text after replacing each run of ASCII digits with #. Variants count additional rows beyond the first occurrence. This heuristic can miss paraphrases. The original v4 bank contains 337 items. Concept IDs identify newly written numerical questions. Counts exclude retired items retained solely for historical review.',
 '',
 '| Subject | v4 templates | Now | Variants | Items | To reach 40 |',
 '|---|---:|---:|---:|---:|---:|'
]
for(const s of window.SYLLABUS){
 const rows=bank.filter(q=>q.subject===s.id)
 const n=distinct(rows)
 assert.ok(n>=12,s.id)
 for(const q of rows){
  assert.ok(q.explanation?.trim()&&q.difficulty?.trim()&&s.topics.some(t=>t.id===q.topicId),q.id)
  for(const field of ['answer','explanation','topic'])assert.equal(typeof q.review[field],'boolean',q.id)
  assert.equal(typeof q.review.reviewedBy,'string')
  if(q.review.answer&&q.review.explanation&&q.review.topic)assert.ok(q.review.reviewedBy.trim(),q.id)
 }
 report.push('| '+[s.id,distinct(rows.filter(q=>!q.id.includes('-concept-'))),n,rows.length-n,rows.length,Math.max(0,40-n)].join(' | ')+' |')
}
report.push('','## Independent review','','Solve without consulting the stored answer. Compare the result and any tolerance. Check the explanation for assumptions and arithmetic. Confirm the topic key against the syllabus. Record each completed check and the actual reviewer in the reviews object in dist/data/questions.js. Clear the record on substantive edits. Regenerate with node tests/questions.mjs --write. An empty box means pending. A schema check alone cannot verify an answer.','','| Question | Answer | Explanation | Topic | Reviewed by |','|---|---|---|---|---|')
for(const q of all){
 const r=q.review
 report.push('| '+[q.id,...[r.answer,r.explanation,r.topic].map(x=>x?'☑':'☐'),r.reviewedBy||(q.retired?'Archived · pending':'Pending')].join(' | ')+' |')
}
for(const track of ['CS','DA'])for(let i=0;i<100;i++){
 const exam=window.GD_EXAM.buildMock(track)
 assert.equal(exam.length,65)
 assert.ok(exam.every(q=>!q.retired),'Retired question in new mock')
 assert.equal(distinct(exam),65,track)
 assert.equal(exam.reduce((n,q)=>n+q.marks,0),100)
}
const file=new URL('../docs/QUESTION_REVIEW.md',import.meta.url)
const document=report.join('\n')+'\n'
if(process.argv.includes('--write'))writeFileSync(file,document)
assert.ok(normalizeLF(readFileSync(file,'utf8'))===document,'Refresh docs/QUESTION_REVIEW.md')
console.log(bank.length+' questions, '+distinct(bank)+' templates, 200 mock papers without repeated numeric templates')
