import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8')
const modules=['visual-pilot','visual-legacy-content','visual-cs','visual-da','visual-extra','visual-surface','visuals']
for(const p of ['data/syllabus.js','data/lessons.js','data/extra-lessons.js',...modules.map(m=>'js/'+m+'.js')])runInNewContext(read(p),{window})
const {simulations,records,forTopic}=window.GD_VISUAL
test('expanded catalogue has no duplicate simulator or content identities, all topic and code refs resolve',()=>{
 assert.ok(simulations.length>8)
 assert.equal(new Set(simulations.map(s=>s.id)).size,simulations.length)
 assert.equal(new Set(records.map(r=>r.id)).size,records.length)
 for(const s of simulations){assert.ok(records.some(r=>r.lab===s.id),s.id);for(const fn of ['controls','build','draw'])assert.equal(typeof s[fn],'function',s.id)}
 for(const r of records){
  const subject=window.SYLLABUS.find(s=>s.id===r.subject)
  assert.ok(subject?.topics.some(t=>t.id===r.topic),r.id)
  assert.equal(subject.track,r.paper,r.id)
  assert.ok(simulations.some(s=>s.id===r.lab),r.id)
  for(const f of ['intro','why','example','question','answer','trap','source'])assert.ok(typeof r[f]==='string'&&r[f].length>5,r.id+' '+f)
  for(const id of Array.isArray(r.studio)?r.studio:r.studio?[r.studio]:[])assert.ok(window.lessons.some(l=>l.id===id),r.id+' '+id)
  assert.ok(forTopic(r.subject,r.topic).some(x=>x.lab===r.lab),r.id)
 }
 const links=forTopic('cs-alg','traversal')
 assert.ok(links.some(x=>x.lab==='graph')&&links.some(x=>x.lab==='dijkstra-trace'))
 assert.equal(new Set(links.map(r=>r.lab)).size,links.length)
})
test('all new scripts bundled and precached; gradient is 2D by default with optional 3D',()=>{
 const html=read('index.html'),sw=read('service-worker.js')
 for(const m of modules){assert.ok(html.includes('./js/'+m+'.js'),m);assert.ok(sw.includes('./js/'+m+'.js'),m)}
 const grad=simulations.find(s=>s.id==='gradient')
 assert.equal(typeof grad.draw3d,'function')
 assert.equal(typeof grad.drawMap,'function')
 assert.equal(typeof grad.draw,'function')
})
test('tracker contains every paper-specific topic and exactly the registered simulator mappings',()=>{
 const lines=readFileSync(new URL('../docs/VISUAL_LAB_TRACKER.csv',import.meta.url),'utf8').trim().split('\n').slice(1)
 const rows=lines.map(line=>[...line.matchAll(/"((?:""|[^"])*)"(?:,|$)/g)].map(m=>m[1].replaceAll('""','"')))
 for(const s of window.SYLLABUS)for(const t of s.topics){
  const got=rows.filter(r=>r[0]===s.track&&r[1]===s.id&&r[2]===t.id).map(r=>r[4]).sort()
  const expected=forTopic(s.id,t.id).map(r=>r.lab).sort()
  assert.deepEqual(got,expected.length?Array.from(expected):[''],s.id+'/'+t.id)
 }
})
