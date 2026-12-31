import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const file of ['data/syllabus.js','data/questions.js','js/assessment.js'])
 runInNewContext(readFileSync(new URL('../dist/'+file,import.meta.url),'utf8'),{window})
const allGA=window.QUESTIONS.filter(q=>q.subject==='ga')
const ga=allGA.filter(q=>!q.retired)
const questions=new Map(allGA.map(q=>[q.id,q]))
const topics=window.SYLLABUS.find(s=>s.id==='ga').topics
const question=id=>{const q=questions.get(id);assert.ok(q,id);return q}
const result=q=>q.type==='NAT'?q.answer:q.options[q.answer]
const numeric=(id,value)=>assert.equal(Number(result(question(id))),value,id)
const integers=q=>[...q.prompt.matchAll(/\d+/g)].map(m=>Number(m[0]))
test('GA topics all have at least three original practice questions and remain pending human review',()=>{
 assert.equal(ga.length,45)
 assert.equal(questions.size,allGA.length)
 assert.equal(allGA.filter(q=>q.retired).length,20)
 assert.equal(new Set(ga.map(q=>q.prompt.replace(/[0-9]+/g,'#'))).size,ga.length,'No number-only variants in active GA')
 for(const topic of topics)assert.ok(ga.filter(q=>q.topicId===topic.id).length>=3,topic.id)
 for(const q of ga){
  assert.equal(q.track,'GA',q.id)
  assert.equal(q.sourceType,'Original GATE-style',q.id)
  assert.ok(topics.some(t=>t.id===q.topicId),q.id)
  assert.match(q.explanation,/Method:/)
  assert.match(q.explanation,/Common mistake:/)
  assert.ok(!q.review.answer&&!q.review.explanation&&!q.review.topic&&!q.review.reviewedBy,q.id)
  if(q.type!=='NAT'){
   assert.equal(new Set(q.options).size,q.options.length,q.id)
   for(const i of [].concat(q.answer))assert.ok(Number.isInteger(i)&&i>=0&&i<q.options.length,q.id)
   for(const [i] of q.options.entries())if(![].concat(q.answer).includes(i))assert.ok(q.explanation.includes(String.fromCharCode(65+i)+' — Mistake:'),q.id+' missing mistake for option '+i)
  }
 }
})
test('discount, production and painted cube answer keys agree with independent arithmetic and enumeration',()=>{
 for(let i=5;i<=24;i++){
  const id='ga-'+String(i).padStart(3,'0'),q=question(id)
  const [a,b,c]=integers(q)
  if(i<=12)numeric(id,a*(100-b)/100)
  else if(i<=18)numeric(id,a*c+b*c)
  else {
   let count=0
   for(let x=0;x<a;x++)for(let y=0;y<b;y++)for(let z=0;z<c;z++)
    if(x>0&&y>0&&z>0&&x<a-1&&y<b-1&&z<c-1)count++
   numeric(id,count)
  }
 }
})
test('six existing NAT keys agree with independent calculations',()=>{
 let q=question('ga-concept-01')
 numeric(q.id,integers(q)[0]/2)
 q=question('ga-concept-02')
 let pairs=0
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b)pairs++
 numeric(q.id,pairs)
 q=question('ga-concept-03')
 const [h,l]=integers(q)
 numeric(q.id,Math.sqrt(h*h-l*l))
 q=question('ga-concept-04')
 const [mean,total]=integers(q)
 numeric(q.id,5*mean-total)
 numeric('ga-concept-05',6-3+1)
 q=question('ga-concept-06')
 const [part,whole]=integers(q)
 numeric(q.id,100*part/whole)
})
const ratio=(s,sep='/')=>s.split(sep).map(Number)
test('eight new quantitative keys agree with independent calculations',()=>{
 let q=question('ga-quality-06')
 let [a,b,c]=integers(q),[n,d]=ratio(result(q))
 assert.equal(n*(a+b+c),d*b)
 q=question('ga-quality-07')
 // Read the mixed-number percentage exactly, without rounding.
 ;[a,b,c]=integers(q)
 let [whole,fraction]=result(q).replace('%','').split(' ')
 ;[n,d]=ratio(fraction)
 assert.equal((Number(whole)*d+n)*a,100*(c-a)*d)
 let pairs=0;for(let x=0;x<6;x++)for(let y=x+1;y<6;y++)pairs++
 numeric('ga-quality-08',pairs)
 numeric('ga-quality-09',Array.from({length:4},()=>[0,1,2]).flat().length)
 q=question('ga-quality-10')
 ;[a,b,c]=integers(q)
 numeric(q.id,a*b-c)
 q=question('ga-quality-11')
 ;[a,b]=integers(q);[n,d]=ratio(result(q),':')
 assert.equal(n*b*b,d*a*a)
 q=question('ga-quality-12')
 numeric(q.id,integers(q).sort((x,y)=>x-y)[2])
 q=question('ga-quality-13')
 ;[n,d]=ratio(result(q))
 assert.equal(n*8,d*5)
})
test('stored verbal and logical keys match reviewed choices',()=>{
 for(const [id,index] of Object.entries({'ga-001':2,'ga-002':1,'ga-003':3,'ga-gap-01':1,'ga-gap-02':0,'ga-quality-01':1,'ga-quality-02':2,'ga-quality-03':0,'ga-quality-04':3,'ga-quality-05':1}))
  assert.equal(question(id).answer,index,id)
 assert.equal(JSON.stringify(question('ga-004').answer),'[0,2]')
})

test('new GA questions solve distinct tasks with recomputed answer keys',()=>{
 const correctAnswerText=[
  '₹'+(240-240*15/100),
  '₹'+1000*1.2*.8,
  '₹'+450/.75,
  String(64*5/(3+5)),
  String(2**5*2**3/2**4),
  String(Math.log2(8)+Math.log2(4)),
  String(Array.from({length:10},(_,i)=>4+3*i).reduce((a,b)=>a+b,0)),
  String(3*2**5),
  String(120/(60/30+60/60))+' km/h',
  String((12*18)/(12+18)),
  String(72*1000/3600),
  String(Math.ceil(157/12)),
  String(Array.from({length:216},(_,i)=>i+1).find(i=>i%12===0&&i%18===0)),
  String(Math.round((.0049*2010/.098)/10)*10),
  String(Array.from({length:125},(_,i)=>[Math.floor(i/25),Math.floor(i/5)%5,i%5]).filter(a=>a.every(x=>x>0&&x<4)).length),
  '(3,−2)', '(5,−2)',
  String([[0,0],[1,0],[2,0],[0,1],[1,1]].reduce((n,[x,y],_,tiles)=>n+[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>!tiles.some(([a,b])=>a===x+dx&&b===y+dy)).length,0)),
  String(2**2), 'T'
 ]
 for(const [i,expected] of correctAnswerText.entries()){
  const id='ga-reasoned-'+String(i+1).padStart(2,'0')
  const q=question(id)
  assert.equal(result(q),expected,id)
  assert.ok(window.GD_EXAM.isCorrect(q,q.answer),id)
 }
 for(const track of ['CS','DA'])for(let i=0;i<10;i++){
  const mock=window.GD_EXAM.buildMock(track)
  assert.equal(mock.length,65)
  assert.ok(mock.every(q=>!q.retired))
 }
 for(const q of allGA.filter(q=>q.retired))assert.ok(window.GD_EXAM.isCorrect(q,q.answer),q.id)
})
