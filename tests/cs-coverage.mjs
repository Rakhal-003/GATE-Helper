// Full CS + shared GA draft coverage, renderer and offline asset contract.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
globalThis.window=globalThis
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const data=['concepts','concepts-cs','concepts-da','concepts-shared','concepts-merge','programming-cs','programming-algorithms','programming-da','cs-hardware','cs-theory','cs-systems','cs-networks','cs-aptitude','syllabus']
for(const name of data)await import('../dist/data/'+name+'.js')
const newLessons=[...csHardwareLessons,...csTheoryLessons,...csSystemsLessons,...csNetworkLessons,...gaLessons]
const all=[...deepLessons,...csProgrammingLessons,...csAlgorithmLessons,...daProgrammingLessons,...newLessons]
const subjectIds=new Set(SYLLABUS.filter(s=>s.track==='CS'||s.track==='GA').map(s=>s.id))
function parseCSV(text){
 const rows=[];let row=[],field='',quoted=false
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted}
  else if(c===','&&!quoted){row.push(field);field=''}
  else if(c==='\n'&&!quoted){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field=''}
  else field+=c
 }
 if(row.length||field){row.push(field);rows.push(row)}
 assert.equal(quoted,false)
 return rows
}
const [header,...rows]=parseCSV(read('docs/CONTENT_TRACKER.csv').replace(/^\uFEFF/,''))
const expected=rows.filter(r=>['CS','GA'].includes(r[header.indexOf('Paper')])).map(r=>r[header.indexOf('Concept ID')])
test('All 122 technical CS and 21 common GA tracker concepts have exactly one implemented lesson',()=>{
 assert.equal(expected.length,143)
 const actual=all.filter(l=>subjectIds.has(l.id.split('/')[0])).map(l=>l.id)
 assert.deepEqual(actual.sort(),expected.sort())
 const mapped=new Set(actual.map(id=>id.split('/').slice(0,2).join('/')))
 for(const s of SYLLABUS.filter(s=>subjectIds.has(s.id)))for(const t of s.topics)
  assert.ok(mapped.has(s.id+'/'+t.id),s.id+'/'+t.id)
})
test('96 newly authored concepts have complete teaching chapters with valid visual and question data',()=>{
 assert.equal(newLessons.length,96)
 const count=newLessons.reduce((n,l)=>n+l.chapters.length,0)
 assert.equal(count,115)
 for(const l of newLessons){
  assert.ok(l.title&&l.source&&l.goal&&l.prerequisites?.length&&l.chapters?.length,l.id)
  for(const c of l.chapters){
   const tag=l.id+' / '+c.title
   assert.ok(c.title&&c.explanation?.length>=2&&c.explanation.join(' ').length>180&&c.steps?.length>=3&&c.complexity,tag)
   const d=c.diagram
   assert.ok(d?.caption&&['flow','graph','bars','plot'].includes(d.kind),tag)
   if(d.kind==='flow')assert.ok(d.labels.length>=2,tag)
   if(d.kind==='graph'){
     const ids=new Set(d.nodes.map(n=>n.id))
     assert.equal(ids.size,d.nodes.length,tag)
     assert.ok(d.nodes.every(n=>n.label&&Number.isFinite(n.x)&&Number.isFinite(n.y)&&n.x>=0&&n.x<=320&&n.y>=0&&n.y<=200),tag)
     assert.ok(d.edges.every(e=>ids.has(e.from)&&ids.has(e.to)),tag)
   }
   if(d.kind==='bars')assert.ok(d.labels.length===d.values.length&&d.values.every(Number.isFinite),tag)
   if(d.kind==='plot')assert.ok(d.points.every(p=>p.length===2&&p.every(Number.isFinite)),tag)
   assert.ok(c.trace?.headers.length&&c.trace.rows.length>=2&&c.trace.rows.every(r=>r.length===c.trace.headers.length),tag)
   assert.ok(c.formulas?.every(f=>f.expression&&f.meaning),tag)
   assert.ok(c.exam?.question&&c.exam.steps.length>=3&&c.exam.answer&&c.exam.trap&&['MCQ-style','MSQ-style','NAT-style'].includes(c.exam.type),tag)
   assert.ok(c.practice.length>=2&&c.practice.every(([q,a])=>q&&a),tag)
  }
 }
})
globalThis.GD={escape:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")}
await import('../dist/js/concept-lessons.js')
await import('../dist/js/programming-lessons.js')
test('Every new chapter renders in the shared reader, without requiring code, with escaped formulas and a labeled diagram',()=>{
 for(const id of new Set(newLessons.map(l=>l.id.split('/').slice(0,2).join('/')))){
  const [subject,topic]=id.split('/')
  const lessons=newLessons.filter(l=>l.id.startsWith(id+'/'))
  const markup=programmingPrintMarkup(subject,topic)
  assert.equal((markup.match(/class="course-chapter"/g)||[]).length,lessons.reduce((n,l)=>n+l.chapters.length,0),id)
  assert.ok(markup.includes('GATE-style worked question')&&markup.includes('Practice independently')&&markup.includes('role="img"')&&markup.includes('Key properties and assumptions'),id)
  for(const c of lessons.flatMap(l=>l.chapters))for(const f of c.formulas)
   assert.ok(markup.includes(GD.escape(f.expression)),id+' '+f.expression)
 }
})
test('Every new data module loads before lesson reader and is in service-worker precache',()=>{
 const html=read('dist/index.html'),sw=read('dist/service-worker.js')
 for(const n of data.filter(x=>x.startsWith('cs-'))){
  const path='./data/'+n+'.js'
  assert.ok(html.indexOf(path)>=0&&html.indexOf(path)<html.indexOf('./js/programming-lessons.js'),path)
  assert.ok(sw.includes(path),path)
 }
})
