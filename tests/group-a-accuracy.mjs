import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
globalThis.window=globalThis
for(const file of ['programming-algorithms','cs-theory','programming-cs'])await import('../dist/data/'+file+'.js')
const work=[...csAlgorithmLessons,...csTheoryLessons]
const challenges=l=>l.chapters.flatMap(c=>c.practice.filter(([q])=>q.startsWith('GATE challenge:')))
test('Group A: every Algorithms and TOC/compiler concept has two original multi-step challenges with reasoning',()=>{
 assert.equal(work.length,28)
 for(const l of work){const p=challenges(l);assert.equal(p.length,2,l.id);assert.ok(p.every(([q,a])=>q.length>70&&a.length>85),l.id);assert.equal(new Set(p.map(([q])=>q)).size,2)}
})
test('Independent arithmetic and enumeration agree with selected new solutions',()=>{
 const a=id=>challenges(work.find(l=>l.id.endsWith('/'+id))).map(p=>p[1])
 const ar=[4,1,3,2,0];let inv=0;for(let i=0;i<ar.length;i++)for(let j=i+1;j<ar.length;j++)inv+= +(ar[i]>ar[j])
 assert.match(a('sorting')[0],new RegExp('^'+inv+' swaps'))
 const r=n=>n===1?1:4*r(n/2)+n;assert.ok(a('asymptotic-time-and-space-complexity')[1].includes(String(r(8))))
 const permutations=x=>x.length?x.flatMap((v,i)=>permutations(x.filter((_,j)=>i!==j)).map(p=>[v,...p])):[[]]
 const topo=permutations([0,1,2,3]).filter(p=>p.indexOf(0)<p.indexOf(2)&&p.indexOf(1)<p.indexOf(2)&&p.indexOf(1)<p.indexOf(3))
 assert.equal(topo.length,5);for(const p of topo)assert.ok(a('graph-traversals')[1].includes(p.join('')))
 const w=[2,3,4,5],v=[4,5,7,9];let best=0;for(let mask=0;mask<16;mask++){let weight=0,value=0;for(let i=0;i<4;i++)if(mask&(1<<i)){weight+=w[i];value+=v[i]}if(weight<=7)best=Math.max(best,value)}
 assert.ok(a('dynamic-programming')[0].startsWith(String(best)))
 const cat=n=>n===1?1:Array.from({length:n-1},(_,i)=>cat(i+1)*cat(n-i-1)).reduce((a,b)=>a+b,0)
 assert.ok(a('context-free-grammars')[0].startsWith(String(cat(4))))
})
test('Programming in C contains executable examples for the seven supplemental topics',()=>{
 const c=csProgrammingLessons.find(l=>l.id==='cs-ds/c/programming-in-c')
 const s=c.chapters.map(c=>c.code.source).join('\n')
 for(const re of [/int \(\*fp\)\(int,int\)/,/int \*\*pp/,/int \*refs\[2\]/,/int \(\*rows\)\[3\]/,/extern int shared/,/#define BAD\(x\)/,/switch \(choice\)/])assert.match(s,re)
 assert.ok(c.chapters.flatMap(c=>c.practice).filter(([q])=>q.startsWith('GATE challenge:')).length>=7)
})
test('Corrected branch graph, merge trace, and C examples handle changed inputs',async()=>{
 const get=(id,i=0)=>csAlgorithmLessons.find(l=>l.id.endsWith('/'+id)).chapters[i]
 const graph=get('searching').diagram
 for(const [from,to,label] of [['bound','compare','true'],['bound','miss','false'],['compare','found','true'],['compare','next','false']])assert.ok(graph.edges.some(e=>e.from===from&&e.to===to&&e.label===label))
 const left=[2,5],right=[1,3,4],output=[],rows=[[left.join(' '),right.join(' '),'empty']]
 while(left.length||right.length){const src=!right.length||left.length&&left[0]<=right[0]?left:right;output.push(src.shift());rows.push([left.join(' ')||'empty',right.join(' ')||'empty',output.join(' ')])}
 assert.deepEqual(get('sorting',3).trace.rows,rows)
 globalThis.fetch=async u=>new Response(readFileSync(new URL(u)));globalThis.self={};await import('../dist/js/c-worker.mjs')
 async function run(code){let result;self.postMessage=r=>result=r;await self.onmessage({data:{code,input:''}});assert.equal(result.error,'');return result.output}
 const topo=get('graph-traversals',2).code.source
 assert.equal(await run(topo.replace('{{0,1,1,0},{0,0,0,1},{0,0,0,1},{0,0,0,0}}','{{0,1,1,0},{0,0,0,1},{0,0,0,1},{1,0,0,0}}')),' cycle\n')
 const activity=get('greedy-technique').code.source
 assert.equal(await run(activity.replace('s[]={1,2,3,6},f[]={3,5,6,8}','s[]={-4,-3,-2,1},f[]={-2,0,1,2}')),'3\n')
})
