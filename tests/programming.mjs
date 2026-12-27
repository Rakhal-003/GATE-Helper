// Paper-specific lesson coverage and executable examples. No network.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
globalThis.window=globalThis
globalThis.fetch=async u=>new Response(readFileSync(new URL(u)))
globalThis.self={}
for(const name of ['lessons','extra-lessons','syllabus','programming-cs','programming-algorithms','programming-da']) await import('../dist/data/'+name+'.js')
const all=[...csProgrammingLessons,...csAlgorithmLessons,...daProgrammingLessons]
const expected=["cs-ds/c/programming-in-c", "cs-ds/recursion/recursion", "cs-ds/arrays/arrays", "cs-ds/stacks/stacks", "cs-ds/stacks/queues", "cs-ds/linked/linked-lists", "cs-ds/trees/trees", "cs-ds/bst/binary-search-trees", "cs-ds/heap/binary-heaps", "cs-ds/graphs/graphs", "cs-alg/search/searching", "cs-alg/sort/sorting", "cs-alg/hash/hashing", "cs-alg/complexity/asymptotic-time-and-space-complexity", "cs-alg/greedy/greedy-technique", "cs-alg/dp/dynamic-programming", "cs-alg/dc/divide-and-conquer", "cs-alg/traversal/graph-traversals", "cs-alg/mst/minimum-spanning-trees", "cs-alg/traversal/shortest-paths", "da-ds/python/programming-in-python", "da-ds/stacks/stacks", "da-ds/stacks/queues", "da-ds/linked/linked-lists", "da-ds/trees/trees", "da-ds/hash/hash-tables", "da-ds/search/linear-and-binary-search", "da-ds/sort/selection-bubble-and-insertion-sort", "da-ds/dc/divide-and-conquer", "da-ds/dc/mergesort", "da-ds/dc/quicksort", "da-ds/graph-basic/introduction-to-graph-theory", "da-ds/traversal/graph-traversals", "da-ds/traversal/shortest-path-algorithms"]
test('Programming modules cover every exact CS and DA syllabus tracker row',()=>{
 assert.deepEqual(all.map(l=>l.id).sort(),expected.sort())
 for(const l of all){
   const [subject,topic]=l.id.split('/')
   assert.ok(SYLLABUS.find(s=>s.id===subject)?.topics.some(t=>t.id===topic),l.id)
   assert.ok(l.title && l.goal && l.source && l.prerequisites.length && l.chapters.length,l.id)
   assert.equal(new Set(l.chapters.map(c=>c.title)).size,l.chapters.length,l.id)
   for(const id of l.studio||[])assert.ok(lessons.some(x=>x.id===id),l.id+' '+id)
   for(const c of l.chapters){
     const tag=l.id+' '+c.title
     assert.ok(c.title&&c.explanation.length>=2&&c.explanation.join(' ').length>160&&c.steps.length>=3&&c.complexity,tag)
     assert.ok(c.diagram?.caption&&['flow','graph','bars','plot'].includes(c.diagram.kind),tag)
     assert.ok(c.trace?.headers.length&&c.trace.rows.length>=2&&c.trace.rows.every(r=>r.length===c.trace.headers.length),tag)
     assert.ok(c.exam?.question&&c.exam.steps.length>=3&&c.exam.answer&&c.exam.trap&&['MCQ-style','MSQ-style','NAT-style'].includes(c.exam.type),tag)
     assert.ok(c.practice.length>=2&&c.practice.every(([q,a])=>q&&a),tag)
     assert.ok(c.code?.source&&typeof c.code.output==='string'&&c.code.language===(subject==='da-ds'?'Python':'C'),tag)
     for(const id of c.studio||[])assert.ok(lessons.some(x=>x.id===id),tag+' '+id)
     const d=c.diagram
     if(d.kind==='flow')assert.ok(d.labels.length>=2,tag)
     if(d.kind==='graph'){
       const ids=new Set(d.nodes.map(x=>x.id))
       assert.ok(d.nodes.length&&d.nodes.every(n=>Number.isFinite(n.x)&&Number.isFinite(n.y)&&n.label),tag)
       assert.ok(d.edges.every(e=>ids.has(e.from)&&ids.has(e.to)),tag)
     }
     if(d.kind==='bars')assert.ok(d.labels.length===d.values.length&&d.values.every(Number.isFinite),tag)
   }
 }
})
await import('../dist/js/c-worker.mjs')
const worker=readFileSync(new URL('../dist/js/python-worker.js',import.meta.url),'utf8')
const tracer=worker.match(/const tracer = String.raw`([\s\S]*?)`;/)[1]
const script='import sys,json\nuser_code,user_input=json.load(sys.stdin)\n'+tracer+'\nprint(result)'
test('Every new worked program matches its stated output using the existing C worker and Python tracer',async()=>{
 let cCount=0,pyCount=0
 for(const l of all)for(const c of l.chapters){
  const label=l.id+' / '+c.title
  const {source,output,language}=c.code
  if(language==='C'){
   let result
   self.postMessage=r=>result=r
   await self.onmessage({data:{code:source,input:''}})
   assert.equal(result.error,'',label);assert.equal(result.output,output,label);cCount++
  }else{
   const result=JSON.parse(execFileSync(process.env.PYTHON||'python',['-c',script],{input:JSON.stringify([source,'']),encoding:'utf8',timeout:10000,maxBuffer:8388608}))
   assert.equal(result.error,'',label);assert.equal(result.output,output,label);pyCount++
  }
 }
 console.log('Chapter examples passed: '+cCount+' C worker, '+pyCount+' Python tracer')
})
