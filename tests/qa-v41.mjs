// Copy into tests/ and run node tests/qa-v41.mjs. Tests assert the desired behavior.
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
 vm.runInContext(load('data/pyq-references.js'),ctx)
 vm.runInContext(load('data/pyq/2024-DA.js'),ctx)
 vm.runInContext(load('js/pyq.js'),ctx)
 // Expose internal backup helpers only in this isolated test context.
 vm.runInContext(load('js/app.js').replace('const nav=document','window.api={makeBackup,readBackup,restoreBackup,render};const nav=document'),ctx)
 return {ctx,data,el,api:ctx.api,gd:ctx.GD}
}
for(const [name,bad] of [
 ['scratch',{}],
 ['mistakes',[{id:'a',prompt:'invalid date',nextRevision:'2099-99-99'}]],
 ['progress',{a:{status:'learning',nextRevision:99}}]
]){
 test('Reject malformed backup '+name,()=>{
   const {api}=boot()
   const backup=api.makeBackup(false)
   api.readBackup(backup)
   backup.study[name]=bad
   assert.throws(()=>api.readBackup(backup))
 })
}
function exam(){
 const b=boot()
 let tick,now=Date.now()
 b.ctx.Date=class extends Date{static now(){return now}}
 b.ctx.setInterval=f=>{tick=f}
 vm.runInContext(load('data/questions.js'),b.ctx)
 vm.runInContext(load('js/assessment.js'),b.ctx)
 const qs=b.ctx.GD_EXAM.buildMock('CS')
 const index=qs.findIndex(q=>q.type==='NAT')
 const q=qs[index]
 const d=b.gd.state.mockDraft={id:'timer',questions:qs.map(x=>x.id),track:'CS',index,startedAt:now-1000,deadline:now+1,activeSince:now}
 b.ctx.renderMock(b.el('main'))
 const input=b.el('main .as-nat')
 return {q,d,input,b,tick,advance:()=>now+=100}
}
test('Before deadline the answer counts',()=>{
 const {q,input,advance,tick,b}=exam()
 input.value=String(q.answer);input.oninput();advance();tick()
 assert.equal(b.gd.state.history[0].score,q.marks)
})
test('After deadline the answer must not count',()=>{
 const {q,input,advance,tick,b}=exam()
 advance();input.value=String(q.answer);input.oninput();tick()
 assert.equal(b.gd.state.history[0].score,0)
})
test('Numeric answer exactly on inclusive upper tolerance',()=>{
 const {b}=exam()
 assert.ok(b.ctx.GD_EXAM.isCorrect({type:'NAT',answer:1,tolerance:0.01},'1.01'))
})

// ---- Boundary and regression tests added with the fixes ----
test('NAT tolerance: both endpoints count, values just outside do not',()=>{
 const {b}=exam(),ok=(a,r,t)=>b.ctx.GD_EXAM.isCorrect({type:'NAT',answer:a,tolerance:t},r)
 assert.ok(ok(1,'0.99',0.01));assert.ok(ok(1,'1.01',0.01));assert.ok(ok(1,'1',0.01))
 assert.ok(!ok(1,'1.0101',0.01));assert.ok(!ok(1,'0.9899',0.01))
 assert.ok(ok(1000000,'1000000.5',0.5));assert.ok(!ok(1000000,'1000000.6',0.5))
 assert.ok(ok(2,'2',0));assert.ok(!ok(2,'2.001',0));assert.ok(!ok(2,'abc',0.5));assert.ok(!ok(2,'1e999',0.5))
})
test('Backup dates: real calendar days only',()=>{
 const {api}=boot()
 const withMistake=d=>{const b=api.makeBackup(false);b.study.mistakes=[{id:'a',prompt:'p',nextRevision:d}];return b}
 api.readBackup(withMistake('2028-02-29'))            // leap day is valid
 api.readBackup(withMistake('2026-12-31'))
 for(const bad of ['2027-02-29','2026-13-01','2026-00-10','2026-04-31','2026-1-1',99,null,{}])
  assert.throws(()=>api.readBackup(withMistake(bad)),/Invalid mistakes/)
})
test('Backup scalars: valid values import, wrong types are rejected',()=>{
 const {api}=boot()
 const mk=(k,v)=>{const b=api.makeBackup(false);b.study[k]=v;return b}
 api.readBackup(mk('scratch','my notes'));api.readBackup(mk('theme','dark'));api.readBackup(mk('year',2029));api.readBackup(mk('subject',null))
 for(const [k,v] of [['scratch',5],['scratch',null],['scratch',[]],['theme','blue'],['year','2029'],['year',2031],['track','ALL'],['subject',3]])
  assert.throws(()=>api.readBackup(mk(k,v)),/Invalid/,k+'='+JSON.stringify(v))
})
test('A rejected import leaves existing state untouched',()=>{
 const {api,gd}=boot()
 gd.state.scratch='keep me'
 const b=api.makeBackup(false);b.study.scratch={}
 assert.throws(()=>api.readBackup(b))
 assert.equal(gd.state.scratch,'keep me')
})
test('Stored bad dates are repaired on load, not trusted',()=>{
 const {gd}=boot({version:1,theme:'light',year:2028,track:'All',progress:{a:{status:'learning',nextRevision:99,lastRevised:'2026-99-99'}},notes:{},history:[],bookmarks:[],
  mistakes:[{id:'m',prompt:'p',nextRevision:'2099-99-99'}]})
 assert.equal(gd.state.progress.a.nextRevision,undefined)
 assert.equal(gd.state.progress.a.lastRevised,null)
 assert.match(gd.state.mistakes[0].nextRevision,/^\d{4}-\d{2}-\d{2}$/)
 assert.notEqual(gd.state.mistakes[0].nextRevision,'2099-99-99')
})
test('Clearing an answer after the deadline does not change the score',()=>{
 const {q,input,advance,tick,b}=exam()
 input.value=String(q.answer);input.oninput()             // counted while time remains
 advance();b.el('main #as-clear').onclick();tick()
 assert.equal(b.gd.state.history[0].score,q.marks)
})

test('QA-006 accepts a reset topic in both backup formats', () => {
  const {gd, api} = boot()
  gd.state.progress.a = {
    status: 'not-started', nextRevision: null,
    lastRevised: null, revisionCount: 0
  }
  gd.state.progress.b = {...gd.state.progress.a, status:'learning'}
  gd.state.scratch = 'preserve this'
  const backup = JSON.parse(JSON.stringify(api.makeBackup(false)))
  for (const value of [backup.study, backup]) {
    const {candidate} = api.readBackup(JSON.parse(JSON.stringify(value)))
    assert.equal(candidate.scratch,'preserve this')
    assert.equal(candidate.progress.b.status,'learning')
    assert.ok(candidate.progress.b.nextRevision == null)
    assert.equal(candidate.progress.a.status, 'not-started')
    assert.ok(candidate.progress.a.nextRevision == null)
  }
})

test('QA-007 requires exact large integers at zero tolerance', () => {
  const {b} = exam()
  const q = {type: 'NAT', answer: 1000000000000000, tolerance: 0}
  for (const delta of [-1, 0, 1]) {
    const actual = b.ctx.GD_EXAM.isCorrect(q, String(q.answer + delta))
    assert.equal(actual, delta === 0)
  }
})

// Independent end-to-end contracts using an isolated storage map and real scoring engine.
for(const version of [1,2]){
  test('GH-001 legacy unscheduled topic survives restore from version '+version,()=>{
    const {api,gd,data}=boot()
    const backup=api.makeBackup(false)
    backup.study.scratch='retained note'
    backup.study.progress.legacy={status:'learning',lastRevised:null,nextRevision:null}
    data.set('gd.code.C.sum','saved draft')
    const raw=JSON.parse(JSON.stringify(version===1?backup.study:backup))
    const {candidate,entries}=api.readBackup(raw)
    api.restoreBackup(candidate,entries)
    const saved=JSON.parse(data.get(KEY))
    assert.equal(saved.progress.legacy.status,'learning')
    assert.ok(saved.progress.legacy.nextRevision==null)
    assert.equal(gd.state.scratch,'retained note')
    assert.equal(data.get('gd.code.C.sum'),'saved draft')
  })
}
for (const [label,answer,tolerance,response,expected] of [
  ['GH-002 computed decimal',0.1+0.2,0,'0.3',true],
  ['GH-002 distinct decimal',0.1+0.2,0,'0.3000001',false],
  ['GH-003 outside large tolerance',1e15,0.5,'1000000000000001.5',false],
  ['GH-003 negative outside large tolerance',-1e15,0.5,'-1000000000000001.5',false],
  ['GH-003 inclusive large endpoint',1e15,0.5,'1000000000000000.5',true]
]){
  test(label+' in practice and exam summary',()=>{
    const ctx={window:{}}
    vm.runInNewContext(load('js/assessment.js'),ctx)
    const engine=ctx.window.GD_EXAM
    const q={id:'numeric',type:'NAT',marks:2,subject:'cs-math',answer,tolerance}
    const report=engine.summary([q],{numeric:response})
    const points=expected?2:0
    assert.deepEqual([engine.isCorrect(q,response),engine.score(q,response),report.score,report.correct],
      [expected,points,points,Number(expected)])
  })
}

test('P3 Studio keeps unsaved code and stdin visible and warns until both writes recover',()=>{
 const {ctx,data,el}=boot()
 const main=el('studio'),field=s=>main.querySelector(s)
 ctx.lessons=[{id:'sum',steps:['start','end'],tests:[],C:'initial',Python:'pass'}]
 ctx.Option=class{}
 ctx.clearInterval=()=>{}
 Object.assign(field('#lesson'),{options:[],add(o){this.options.push(o)}})
 field('fieldset').querySelectorAll=()=>[{}, {}, {}]
 main.querySelectorAll=()=>[{}, {}]
 field('#variables').replaceChildren=()=>{}
 field('#src').style={removeProperty(){}}
 vm.runInContext(load('js/studio.js'),ctx)
 ctx.studio(main)
 const key='gd.code.C.sum',code=field('#src'),input=field('#stdin'),warning=field('#saveWarning')
 const write=ctx.localStorage.setItem
 code.value='previous'
 code.oninput()
 ctx.localStorage.setItem=()=>{throw new DOMException('full','QuotaExceededError')}
 code.value='new code'
 code.oninput()
 assert.equal(data.get(key),'previous')
 assert.equal(code.value,'new code')
 assert.match(warning.textContent,/Save file/)
 input.value='12'
 input.oninput()
 assert.equal(input.value,'12')
 assert.match(warning.textContent,/input/i)
 ctx.localStorage.setItem=write
 code.oninput()
 assert.equal(data.get(key),'new code')
 assert.match(warning.textContent,/input/i)
 input.oninput()
 assert.equal(data.get(key+'.input'),'12')
 assert.equal(warning.textContent,'')
})

test('New practice decisions and private issue drafts survive legacy-compatible backup without changing Studio drafts',()=>{
 const {api,gd,data}=boot()
 const skip={id:'sample',status:'skipped',mode:'guess',decision:'skip',correct:null,answer:null,points:0,confidence:'Not sure',hintsUsed:0,date:'2026-12-28T12:00:00Z'}
 const issue=JSON.stringify({id:'sample',note:'Only entered issue text',target:{kind:'topic',subject:'cs-math',topic:'sets'}})
 gd.state.attempts.push(skip);gd.state.notes['issue-report:sample']=issue;gd.state.notes['private']='Personal learning note'
 data.set('gd.code.C.sum','existing draft')
 const raw=JSON.parse(JSON.stringify(api.makeBackup(false)))
 const {candidate,entries}=api.readBackup(raw)
 api.restoreBackup(candidate,entries)
 assert.equal(JSON.stringify(gd.state.attempts[0]),JSON.stringify(skip))
 assert.equal(gd.state.notes['issue-report:sample'],issue)
 assert.equal(gd.state.notes.private,'Personal learning note')
 assert.equal(data.get('gd.code.C.sum'),'existing draft')
})

test('PYQ answer sheet is included in study backup; old backups remain valid',()=>{
 const {api,gd}=boot()
 const startedAt=Date.now()-1000
 const sheet={version:1,paperId:'2024-DA',startedAt,deadline:startedAt+10800000,index:1,answers:{'11':'A'},reviews:{'11':true},visited:{'11':true},submittedAt:null}
 gd.state.pyqSheet=sheet
 const b=api.makeBackup(false)
 const {candidate}=api.readBackup(JSON.parse(JSON.stringify(b)))
 assert.deepEqual(JSON.parse(JSON.stringify(candidate.pyqSheet)),sheet)
 delete b.study.pyqSheet
 assert.equal(api.readBackup(JSON.parse(JSON.stringify(b))).candidate.pyqSheet,null)
 b.study.pyqSheet={paperId:'unknown'}
 assert.throws(()=>api.readBackup(JSON.parse(JSON.stringify(b))),/Invalid PYQ answer sheet/)
})
