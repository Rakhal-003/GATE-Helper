// Full paper-specific syllabus inventory and the new DA teaching modules.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
globalThis.window=globalThis
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const modules=['da-database','da-machine-learning','da-artificial-intelligence']
for(const name of ['concepts','concepts-cs','concepts-da','concepts-shared','concepts-merge','programming-cs','programming-algorithms','programming-da','cs-hardware','cs-theory','cs-systems','cs-networks','cs-aptitude',...modules,'syllabus'])await import('../dist/data/'+name+'.js')
const newLessons=[...daDatabaseLessons,...daMachineLearningLessons,...daArtificialIntelligenceLessons]
const all=[...deepLessons,...csProgrammingLessons,...csAlgorithmLessons,...daProgrammingLessons,...csHardwareLessons,...csTheoryLessons,...csSystemsLessons,...csNetworkLessons,...gaLessons,...newLessons]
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
const expected=rows.map(r=>r[header.indexOf('Concept ID')])
const expectedDA=rows.filter(r=>r[header.indexOf('Paper')]==='DA').map(r=>r[header.indexOf('Concept ID')])
test('All 239 tracker concepts (122 CS, 96 DA, 21 common GA) have exactly one mapped draft',()=>{
 assert.equal(expected.length,239)
 assert.equal(expectedDA.length,96)
 assert.ok(rows.every(r=>r[header.indexOf('Overall status')].startsWith('Draft implemented')),'Tracker must record every concept as a draft, not an unimplemented placeholder')
 assert.deepEqual(all.map(l=>l.id).sort(),expected.sort())
 assert.deepEqual(all.filter(l=>l.id.startsWith('da-')).map(l=>l.id).sort(),expectedDA.sort())
 const mapped=new Set(all.map(l=>l.id.split('/').slice(0,2).join('/')))
 for(const s of SYLLABUS)for(const t of s.topics)assert.ok(mapped.has(s.id+'/'+t.id),s.id+'/'+t.id)
 for(const l of all){
  const [subject,topic]=l.id.split('/')
  assert.ok(SYLLABUS.find(s=>s.id===subject)?.topics.some(t=>t.id===topic),l.id)
 }
})
test('All new DA concepts have detailed teaching chapters, original exams, practice and valid diagrams',()=>{
 assert.equal(daDatabaseLessons.length,17)
 assert.equal(daMachineLearningLessons.length,18)
 assert.equal(daArtificialIntelligenceLessons.length,7)
 assert.equal(newLessons.length,42)
 const count=newLessons.reduce((n,l)=>n+l.chapters.length,0)
 assert.ok(count>=42)
 for(const l of newLessons){
  assert.ok(l.title&&l.source&&l.goal&&l.prerequisites?.length&&l.chapters?.length,l.id)
  assert.equal(new Set(l.chapters.map(c=>c.title)).size,l.chapters.length,l.id)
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
   if(d.kind==='plot')assert.ok(d.points.length>=2&&d.points.every(p=>p.length===2&&p.every(Number.isFinite)),tag)
   assert.ok(c.trace?.headers.length&&c.trace.rows.length>=2&&c.trace.rows.every(r=>r.length===c.trace.headers.length),tag)
   assert.ok(c.formulas?.every(f=>f.expression&&f.meaning),tag)
   assert.ok(c.exam?.question&&c.exam.steps.length>=3&&c.exam.answer&&c.exam.trap&&['MCQ-style','MSQ-style','NAT-style'].includes(c.exam.type),tag)
   assert.ok(c.practice.length>=2&&c.practice.every(([q,a])=>q&&a),tag)
   if(c.code)assert.ok(c.code.language==='Python'&&c.code.source&&typeof c.code.output==='string',tag)
  }
 }
 console.log('New DA chapters: '+count)
})
globalThis.GD={escape:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")}
await import('../dist/js/concept-lessons.js')
await import('../dist/js/programming-lessons.js')
test('Every new DA chapter is reachable only under its DA parent topic, with escaped text and formulas',()=>{
 for(const id of new Set(newLessons.map(l=>l.id.split('/').slice(0,2).join('/')))){
  const [subject,topic]=id.split('/')
  const lessons=newLessons.filter(l=>l.id.startsWith(id+'/'))
  const markup=programmingPrintMarkup(subject,topic)
  assert.equal((markup.match(/class="course-chapter"/g)||[]).length,lessons.reduce((n,l)=>n+l.chapters.length,0),id)
  assert.deepEqual(programmingTopicLessons(subject,topic).map(l=>l.id),lessons.map(l=>l.id))
  assert.ok(markup.includes('GATE-style worked question')&&markup.includes('Practice independently')&&markup.includes('role="img"'),id)
  for(const c of lessons.flatMap(l=>l.chapters))for(const f of c.formulas)
   assert.ok(markup.includes(GD.escape(f.expression)),id+' '+f.expression)
 }
 assert.ok(programmingTopicLessons('cs-db','rel').every(l=>l.id.startsWith('cs-db/')))
 assert.ok(deepLessons.some(l=>l.id.startsWith('da-ai/logic/')), 'Existing DA logic lessons retained')
})
test('Every new DA data module is loaded before the reader and precached',()=>{
 const html=read('dist/index.html'),sw=read('dist/service-worker.js')
 for(const n of modules){
  const path='./data/'+n+'.js'
  assert.ok(html.indexOf(path)>=0&&html.indexOf(path)<html.indexOf('./js/programming-lessons.js'),path)
  assert.ok(sw.includes(path),path)
 }
})
const tracer=read('dist/js/python-worker.js').match(/const tracer = String.raw`([\s\S]*?)`;/)[1]
const script='import sys,json\nuser_code,user_input=json.load(sys.stdin)\n'+tracer+'\nprint(result)'
test('New DA Python examples match their expected output using the existing Python tracer',()=>{
 let count=0
 for(const l of newLessons)for(const c of l.chapters)if(c.code){
  const result=JSON.parse(execFileSync(process.env.PYTHON||'python',['-c',script],{input:JSON.stringify([c.code.source,'']),encoding:'utf8',timeout:10000,maxBuffer:8388608}))
  assert.equal(result.error,'',l.id+' / '+c.title)
  assert.equal(result.output,c.code.output,l.id+' / '+c.title)
  count++
 }
 assert.ok(count>0,'Expected meaningful runnable examples')
 console.log('Python examples verified: '+count)
})
test('Representative DA SQL examples match their worked results in local SQLite',()=>{
 // SQLite is only a development-time cross-check for these portable queries,
 // not an embedded SQL interpreter or a claim that all dialects behave identically.
 const SQL=[
  "SELECT Region, SUM(Amount) AS Revenue FROM Sales WHERE Status='Paid' GROUP BY Region HAVING SUM(Amount)>=100 ORDER BY Revenue DESC",
  "SELECT c.ID, COUNT(s.SaleID) AS Purchases FROM Customer c LEFT JOIN Sale s ON s.CustomerID=c.ID GROUP BY c.ID",
  "SELECT A.ID FROM A WHERE NOT EXISTS (SELECT 1 FROM B WHERE B.ID=A.ID)"
 ]
 const lesson=daDatabaseLessons.find(l=>l.id==='da-db/sql/sql')
 const text=lesson.chapters.flatMap(c=>[...c.explanation,c.exam.question]).join('\n')
 for(const q of SQL)assert.ok(text.includes(q),q)
 const sqlite=`import json,sys,sqlite3
queries=json.load(sys.stdin)
db=sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE Sales(Region,Status,Amount);
INSERT INTO Sales VALUES ('N','Paid',70),('N','Paid',50),('N','Void',200),('S','Paid',90),('S','Paid',NULL);
CREATE TABLE Customer(ID); INSERT INTO Customer VALUES ('C1'),('C2'),('C3');
CREATE TABLE Sale(SaleID,CustomerID); INSERT INTO Sale VALUES ('S1','C1'),('S2','C1'),('S3','C3');
CREATE TABLE A(ID); INSERT INTO A VALUES (1),(2),(3);
CREATE TABLE B(ID); INSERT INTO B VALUES (2),(NULL);
""")
print(json.dumps([sorted(db.execute(q).fetchall()) for q in queries]))`
 const actual=JSON.parse(execFileSync(process.env.PYTHON||'python',['-c',sqlite],{input:JSON.stringify(SQL),encoding:'utf8',timeout:10000}))
 assert.deepEqual(actual,[[['N',120]],[['C1',2],['C2',0],['C3',1]],[[1],[3]]])
})
