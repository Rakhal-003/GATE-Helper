import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
global.window=globalThis
global.fetch=async u=>new Response(fs.readFileSync(new URL(u)))
global.self={}
await import('../dist/data/lessons.js')
await import('../dist/data/extra-lessons.js')
await import('../dist/js/c-worker.mjs')

// Exercise the same trace, stdin and output handling as the Python worker under CPython.
const worker=fs.readFileSync(new URL('../dist/js/python-worker.js',import.meta.url),'utf8')
const tracer=worker.match(/const tracer = String.raw`([\s\S]*?)`;/)[1]
const script='import sys,json\nuser_code,user_input=json.load(sys.stdin)\n'+tracer+'\nprint(result)'
assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length,'Duplicate lesson ID')
for(const l of lessons){
  assert.ok(l.steps.length>=3,l.id+' needs three hint stages')
  assert.ok(new Set(l.tests.map(t=>t.input)).size>=3,l.id+' needs three distinct inputs')
  assert.equal(l.tests[0].input,l.input,l.id)
  assert.equal(l.tests[0].expected,l.expected,l.id)
  assert.ok(l.tests.some(t=>t.expected.trim()!==l.expected.trim()),l.id+' accepts a constant sample answer')
  for(const [i,{input,expected}] of l.tests.entries()){
    const label=l.id+' case '+(i+1)
    let result
    self.postMessage=d=>{result=d}
    await self.onmessage({data:{code:l.C,input}})
    assert.equal(result.error,'',label)
    assert.equal(result.output.trim(),expected.trim(),label+' C')
    if(i===0)assert.ok(result.frames.length,label+' needs a trace')
    const python=JSON.parse(execFileSync(process.env.PYTHON||'python',['-c',script],{
      input:JSON.stringify([l.Python,input]),encoding:'utf8',timeout:8000,maxBuffer:8388608
    }))
    assert.equal(python.error,'',label+' Python')
    assert.equal(python.output.trim(),expected.trim(),label+' Python')
    if(i===0)assert.ok(python.frames.length,label+' needs Python replay')
  }
  console.log(l.id,l.tests.length,'cases × 2 languages PASS')
}

// Exercise Studio grading independently of the actual C and Python runs above.
await import('../dist/js/studio.js')
const elements=new Map()
function element(){
  return {value:'',children:[],options:[],style:{removeProperty(){}},
    add(o){this.options.push(o)},append(o){this.children.push(o)},
    replaceChildren(){this.children=[]},click(){this.onclick()}}
}
function querySelector(key){
  if(!elements.has(key))elements.set(key,element())
  return elements.get(key)
}
querySelector('fieldset').querySelectorAll=()=>[element(),element(),element()]
global.document={createElement:element}
global.Option=class {constructor(text,value){this.text=text;this.value=value}}
global.addEventListener=()=>{}
const store=new Map([['gd.passed.C.sum','1'],['gd.lesson','sum']])
global.localStorage={getItem:key=>store.get(key),setItem:(key,v)=>store.set(key,v)}
let activities=0
global.GD={escape:s=>s,recordActivity:()=>activities++}
let answers=[]
global.Worker=class {
  terminate(){}
  postMessage(){this.onmessage({data:{output:answers.shift(),frames:[],error:''}})}
}
studio({querySelector,querySelectorAll:()=>[element(),element()],contains:()=>true})
const sum=lessons.find(l=>l.id==='sum')
const passKey='gd.checked.v1.C.sum'
const input=querySelector('#stdin')
const status=querySelector('#check')
const check=querySelector('#checkAll')
assert.doesNotMatch(querySelector('#labProgress').innerHTML,/value="1"/,'legacy sample credit')
for(let i=1;i<=3;i++){
  querySelector('#hint').click()
  assert.equal(querySelector('#hintSteps').children.length,i)
}
assert.ok(querySelector('#hint').disabled)
answers=[sum.expected]
querySelector('#run').click()
assert.match(status.textContent,/Sample output matches/)
assert.equal(store.has(passKey),false)
input.value='custom input'
answers=sum.tests.map(()=>sum.expected)
check.click()
assert.match(status.textContent,/Case 2.*\nLine 1 differs\nExpected.*\nActual/)
assert.equal(store.has(passKey),false)
assert.equal(activities,0)
answers=sum.tests.map(t=>t.expected)
check.click()
assert.equal(input.value,'custom input')
assert.equal(store.get(passKey),'1')
assert.equal(activities,1)
console.log('Studio grading, feedback and staged hints verified')

// Test the actual editor handler with textarea selection semantics.
const editor=querySelector('#src')
editor.setSelectionRange=function(a,b){this.selectionStart=a;this.selectionEnd=b}
editor.setRangeText=function(text,a,b){
  this.value=this.value.slice(0,a)+text+this.value.slice(b)
  this.setSelectionRange(a+text.length,a+text.length)
}
editor.dispatchEvent=function(e){if(e.type==='input')this.oninput()}
function press(key,shiftKey=false){
  let prevented=false
  editor.onkeydown({key,shiftKey,preventDefault:()=>{prevented=true}})
  return prevented
}
editor.value='a\nb\nc'
editor.setSelectionRange(0,4)
assert.ok(press('Tab'))
assert.equal(editor.value,'    a\n    b\nc')
assert.equal(querySelector('#numbers').textContent,'1\n2\n3')
assert.ok(press('Tab',true))
assert.equal(editor.value,'a\nb\nc')
editor.setSelectionRange(2,2)
press('Tab')
assert.equal(editor.value,'a\n    b\nc')
assert.equal(store.get('gd.code.C.sum'),editor.value)
press('Escape')
assert.equal(press('Tab'),false)
assert.equal(editor.value,'a\n    b\nc')
console.log('Studio Tab, Shift+Tab, selection, draft and Esc verified')
