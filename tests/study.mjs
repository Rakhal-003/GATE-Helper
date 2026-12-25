// node tests/study.mjs — deterministic scheduling and storage contract checks.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const load=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8')
const KEY='gate-devudu-v1'
function boot(state){
 const data=new Map(),nodes=new Map()
 if(state)data.set(KEY,JSON.stringify(state))
 function el(id){
  if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',dataset:{},classList:{add(){},remove(){},toggle(){}},
    setAttribute(){},removeAttribute(){},addEventListener(){},querySelector:s=>el(id+' '+s),querySelectorAll:()=>[],focus(){}})
  return nodes.get(id)
 }
 const localStorage={
  get length(){return data.size},key:i=>Array.from(data.keys())[i],
  getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),setItem:(k,v)=>data.set(k,v)
 }
 const ctx=vm.createContext({console,Date,URL,Math,Intl,localStorage,setTimeout:()=>0,clearTimeout(){},
  document:{getElementById:el,querySelector:el,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){}},
  location:{protocol:'file:',hash:''},navigator:{},scrollTo(){},addEventListener(){}})
 ctx.window=ctx
 vm.runInContext(load('data/syllabus.js'),ctx)
 // Expose internal backup helpers only in this isolated test context.
 vm.runInContext(load('js/app.js').replace('const nav=document','window.api={makeBackup,readBackup,restoreBackup,render};const nav=document'),ctx)
 return {ctx,data,el,api:ctx.api,gd:ctx.GD}
}
test('GD-103 stores paper references and rejects invalid cross-paper metadata',()=>{
 const {gd,data}=boot()
 const row={paper:'CS',year:2024,session:2,number:17,status:'Revisit',subject:'cs-ds'}
 assert.ok(gd.validPyq(row))
 assert.ok(!gd.validPyq({...row,paper:'DA'}))
 assert.ok(!gd.validPyq({...row,number:-1}))
 gd.state.pyqs.push(row)
 gd.save()
 assert.equal(boot(JSON.parse(data.get(KEY))).gd.state.pyqs[0].status,'Revisit')
})
test('GD-104 topic and mistake intervals use local dates across the year boundary',()=>{
 const {gd}=boot()
 let prev={},now=new Date(2026,11,31,23,55)
 for(const days of [1,3,7,14,30,60,60]){
  prev=gd.nextReview(prev,now)
  now.setDate(now.getDate()+days)
  const expected=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')
  assert.equal(prev.nextRevision,expected)
 }
})
test('GD-104 repeated mistakes reset the queue, same-day clicks count once and resolved items are hidden',()=>{
 const {gd,api,el}=boot()
 const item={id:'q1',prompt:'Example mistake',subject:'ga'}
 function dashboard(){api.render('dashboard');return el('main').innerHTML}
 gd.logMistake(item)
 assert.match(dashboard(),/Example mistake/)
 gd.reviewMistake('q1');gd.reviewMistake('q1')
 assert.equal(gd.state.mistakes[0].revisionCount,1)
 assert.doesNotMatch(dashboard(),/Example mistake/)
 gd.logMistake(item)
 assert.equal(gd.state.mistakes[0].revisionCount,0)
 assert.match(dashboard(),/Example mistake/)
 gd.state.mistakes[0].resolved=true
 assert.doesNotMatch(dashboard(),/Example mistake/)
})
test('GD-105 optional backup round trip includes only Studio code, input and checks',()=>{
 const {api,data,gd}=boot()
 const files={'gd.code.Python':'print(1)','gd.code.C.sort.input':'1','gd.checked.v1.C.sort':'1'}
 for(const [k,v] of Object.entries(files))data.set(k,v)
 data.set('other','private')
 assert.equal(api.makeBackup(false).studio,undefined)
 const plain=JSON.parse(JSON.stringify(api.makeBackup(true)))
 assert.deepEqual(plain.studio,files)
 const {candidate,entries}=api.readBackup(plain)
 data.clear()
 api.restoreBackup(candidate,entries)
 for(const [k,v] of Object.entries(files))assert.equal(data.get(k),v)
 assert.equal(api.readBackup(gd.state).candidate.version,1)
 assert.throws(()=>api.readBackup({...plain,version:3}))
 assert.throws(()=>api.readBackup({version:1}))
 assert.throws(()=>api.readBackup({...plain,studio:{'other':'delete'}}))
})
test('GD-105 quota failure rolls back drafts and leaves the active workspace intact',()=>{
 const {api,data,ctx,gd}=boot()
 gd.state.scratch='original'
 gd.save()
 data.set('gd.code.C','original')
 const prior=Array.from(data)
 const originalSet=ctx.localStorage.setItem
 ctx.localStorage.setItem=(k,v)=>{if(k===KEY)throw Error('quota');originalSet(k,v)}
 const candidate={...gd.state,scratch:'replacement'}
 assert.throws(()=>api.restoreBackup(candidate,[['gd.code.C','new'],['gd.code.Python','added']]),/full/)
 assert.deepEqual(Array.from(data),prior)
 assert.equal(gd.state.scratch,'original')
})

for(const version of [1,2])test('GH-001 v'+version+' restores legacy unscheduled learning records without a count',()=>{
 const {gd,api,data}=boot()
 gd.state.progress.topic={status:'learning',nextRevision:null,lastRevised:null}
 gd.state.progress.omitted={status:'learning',nextRevision:null}
 gd.state.progress.zero={status:'practiced',nextRevision:null,revisionCount:0}
 gd.state.notes.topic='keep this note'
 gd.state.scratch='keep my work'
 data.set('gd.code.C','keep my draft')
 const backup=JSON.parse(JSON.stringify(api.makeBackup(false)))
 const {candidate,entries}=api.readBackup(version===1?backup.study:backup)
 api.restoreBackup(candidate,entries)
 const saved=JSON.parse(data.get(KEY))
 assert.equal(saved.progress.topic.status,'learning')
 for(const key of ['topic','omitted','zero']){
  assert.ok(saved.progress[key].nextRevision==null)
  assert.equal(gd.nextReview(saved.progress[key]).revisionCount,1)
 }
 assert.equal(saved.notes.topic,'keep this note')
 assert.equal(saved.scratch,'keep my work')
 assert.equal(data.get('gd.code.C'),'keep my draft')
})

test('GH-001 malformed schedules still fail without changing stored data',()=>{
 const {gd,api,data}=boot()
 gd.state.scratch='original'
 gd.save()
 const prior=Array.from(data)
 const invalid=[
  ...[99,{},'2027-02-29','2026-00-12'].map(nextRevision=>({nextRevision})),
  ...[null,'0',false,-1,1,0.5].map(revisionCount=>({revisionCount})),
  {lastRevised:'2026-01-10'},{lastRevised:'2026-02-30'},{status:'needs-revision'}
 ]
 for(const fields of invalid){
  const backup=JSON.parse(JSON.stringify(api.makeBackup(false)))
  backup.study.progress.topic={status:'learning',nextRevision:null,...fields}
  for(const value of [backup.study,backup])assert.throws(()=>api.readBackup(value),/Invalid progress/)
  assert.deepEqual(Array.from(data),prior)
  assert.equal(gd.state.scratch,'original')
 }
})
