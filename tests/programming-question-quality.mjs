import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const window={}
for(const file of ['syllabus','questions'])
 runInNewContext(readFileSync(new URL('../dist/data/'+file+'.js',import.meta.url),'utf8'),{window})
const all=Array.from(window.QUESTIONS.filter(q=>q.subject==='cs-ds'))
const active=all.filter(q=>!q.retired)
const rows=new Map(all.map(q=>[q.id,q]))
const q=id=>{const r=rows.get(id);assert.ok(r,id);return r}
const old=n=>q('cs-ds-'+String(n).padStart(3,'0'))
const c=n=>q('cs-ds-concept-'+String(n).padStart(2,'0'))
const fresh=n=>q('cs-ds-quality-'+String(n).padStart(2,'0'))
const answer=r=>r.type==='NAT'?r.answer:r.options[r.answer]
const numeric=(r,n)=>assert.equal(Number(answer(r)),n,r.id)
const integers=r=>[...r.prompt.matchAll(/\d+/g)].map(m=>Number(m[0]))
const listResult=(r,arr,left='[',right=']')=>assert.equal(answer(r),left+arr.join(',')+right,r.id)

test('Programming & Data Structures topic minimums, historical variants and misconception explanations',()=>{
 assert.equal(all.length,42)
 assert.equal(rows.size,all.length)
 assert.equal(active.length,29)
 assert.deepEqual(all.filter(r=>r.retired).map(r=>r.id).sort(),[6,7,8,9,10,11,12,14,15,16,17,18,19].map(i=>'cs-ds-'+String(i).padStart(3,'0')).sort())
 const topics=window.SYLLABUS.find(s=>s.id==='cs-ds').topics
 assert.equal(new Set(active.map(r=>r.prompt.replace(/[0-9]+/g,'#'))).size,active.length)
 for(const t of topics)assert.ok(active.filter(r=>r.topicId===t.id).length>=3,t.id)
 for(const r of all){
  assert.ok(topics.some(t=>t.id===r.topicId),r.id)
  assert.equal(r.sourceType,'Original GATE-style')
  assert.deepEqual([r.review.answer,r.review.explanation,r.review.topic,r.review.reviewedBy],[false,false,false,''])
  assert.match(r.explanation,/Method:/,r.id)
  assert.match(r.explanation,/Common mistake:/,r.id)
  if(r.options){
   assert.equal(new Set(r.options).size,r.options.length,r.id)
   for(const idx of [].concat(r.answer))assert.ok(Number.isInteger(idx)&&idx>=0&&idx<r.options.length,r.id)
   r.options.forEach((_,i)=>{if(![].concat(r.answer).includes(i))assert.ok(r.explanation.includes(String.fromCharCode(65+i)+' — Mistake:'),r.id)})
  }
 }
})
test('All legacy numeric keys recompute independently, and conceptual keys stay correct',()=>{
 assert.equal(answer(old(1)),'&x')
 assert.equal(answer(old(2)),'LIFO')
 assert.equal(answer(old(3)),'Θ(1)')
 assert.equal(JSON.stringify(old(4).answer),'[0,1,3]')
 for(let i=5;i<=12;i++){
  const r=old(i),[base,bytes,index]=integers(r)
  let addr=base;for(let pos=0;pos<index;pos++)addr+=bytes
  numeric(r,addr)
 }
 for(let i=13;i<=19;i++){
  const r=old(i),[levels]=integers(r)
  let layer=1,count=0
  for(let l=0;l<levels;l++){count+=layer;layer+=layer}
  numeric(r,count)
 }
 numeric(c(1),Array(4).length)
 let calls=0;function f(n){calls++;if(n>0)f(n-1)}f(5);numeric(c(2),calls)
 let root=null
 function insert(node,v){if(!node)return {v,l:null,r:null};let k=v<node.v?'l':'r';node[k]=insert(node[k],v);return node}
 for(const v of [5,3,7,4])root=insert(root,v)
 let depth=0,node=root
 while(node.v!==4){node=node[4<node.v?'l':'r'];depth++}
 numeric(c(3),depth)
 numeric(c(4),Array.from({length:12},(_,i)=>i).find(i=>[2*i+1,2*i+2].includes(12)))
 const adjacency=Array.from({length:8},()=>Array(8).fill(0))
 for(let i=1;i<8;i++)adjacency[0][i]=adjacency[i][0]=1
 numeric(c(5),adjacency.flat().reduce((a,b)=>a+b,0))
 const stack=[]
 for(const t of '2 3 4 + *'.split(' ')){
  if(t==='+'||t==='*'){const b=stack.pop(),a=stack.pop();stack.push(t==='+'?a+b:a*b)}
  else stack.push(Number(t))
 }
 numeric(c(6),stack.pop())
})
test('New C and recursion questions recompute with explicit variable/state models',()=>{
 const a=3,b={value:7};function adjust(x,p){x=9;p.value+=2};adjust(a,b);listResult(fresh(1),[a,b.value],'(',')')
 let state=2;const next=()=>state+=3;const first=next(),second=next();listResult(fresh(2),[first,second],'(',')')
 let x=0,y=4;const z=Number(x!==0&&++y>4);listResult(fresh(3),[y,z],'(',')')
 let result=1;for(let n=1;n<=3;n++)result=n+2*result
 numeric(fresh(4),result)
 let count=0;function g(n){count++;return n<=1?1:g(n-1)+g(n-2)}g(4);numeric(fresh(5),count)
})
test('New array, circular queue and linked-list cases independently simulate addresses and links',()=>{
 // Allocate the modeled row-major byte addresses sequentially; no closed form needed.
 let addr=200;const addresses=Array.from({length:3},()=>Array.from({length:5},()=>{const v=addr;addr+=2;return v}))
 numeric(fresh(6),addresses[2][3])
 const values=[11,22,33,44,55];let shifts=0
 for(let i=values.length;i>2;i--){values[i]=values[i-1];shifts++}
 values[2]=99;numeric(fresh(7),shifts)
 const occupied=[4,0,1];let tail=2
 occupied.shift();for(let i=0;i<2;i++){occupied.push(tail);tail=(tail+1)%5}
 listResult(fresh(8),[occupied[0],tail],'(',')')
 // For each choice, execute the same field assignments on a fresh three-node list.
 const insertions=[
   (p,t)=>{p.next=t;t.next=p.next},
   (p,t)=>{t.next=p;p.next=t},
   (p,t)=>{t.next=p.next;p.next=t},
   (p,t)=>{t.next=null;p.next=t}
 ]
 const valid=insertions.map((algorithm,i)=>{
  const successor={next:null},p={next:successor},t={next:null}
  algorithm(p,t)
  return p.next===t&&t.next===successor&&successor.next===null?i:-1
 }).filter(i=>i>=0)
 assert.deepEqual(valid,[fresh(9).answer])
 const links={A:'B',B:'C',C:'D',D:'B'};let slow='A',fast='A'
 do{slow=links[slow];fast=links[links[fast]]}while(slow!==fast)
 assert.equal(answer(fresh(10)),slow)
})
test('New tree traversal, BST deletion and search path keys agree with independently simulated structures',()=>{
 const tree={key:'A',l:{key:'B',r:{key:'D'}},r:{key:'C',l:{key:'E'}}}
 const post=n=>n?[...post(n.l),...post(n.r),n.key]:[]
 assert.equal(answer(fresh(11)),post(tree).join(' '))
 const root={key:50,l:{key:30},r:{key:80,l:{key:60,r:{key:65}},r:{key:90}}}
 const remove=(n,v)=>{
  if(!n)return null
  if(v<n.key)n.l=remove(n.l,v)
  else if(v>n.key)n.r=remove(n.r,v)
  else {
   if(!n.l)return n.r??null
   if(!n.r)return n.l??null
   let successor=n.r;while(successor.l)successor=successor.l
   n.key=successor.key;n.r=remove(n.r,successor.key)
  }
  return n
 }
 remove(root,50)
 let n=root,parent=null
 while(n.key!==65){parent=n;n=n[65<n.key?'l':'r']}
 listResult(fresh(12),[root.key,parent.key],'(',')')
 const pathOK=path=>{let low=-Infinity,high=Infinity
  for(const [i,value] of path.entries()){
   if(value<=low||value>=high)return false
   if(value===42)return i===path.length-1
   if(42<value)high=value;else low=value
  }
  return false
 }
 const valid=Array.from(fresh(13).options).map((opt,i)=>pathOK(opt.split(', ').map(Number))?i:-1).filter(i=>i>=0)
 assert.deepEqual(valid,[fresh(13).answer])
})
test('New heap and graph answers recompute with structural and degree checks',()=>{
 const heap=[2,5,4,9,7,6];heap.push(1)
 let i=heap.length-1
 while(i>0){const p=Math.floor((i-1)/2);if(heap[p]<=heap[i])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}
 listResult(fresh(14),heap)
 assert.ok(heap.every((k,i)=>i===0||heap[Math.floor((i-1)/2)]<=k))
 // Sum actual heights by finding the deepest left descendant of each node.
 // The total work upper bound is linear, not n times the overall height.
 for(const size of [2,7,12,64,511]){
  let total=0;for(let pos=0;pos<size;pos++){let child=2*pos+1;while(child<size){total++;child=2*child+1}}
  assert.ok(total<size)
  assert.ok(Math.floor(size/2)<=total)
 }
 assert.equal(answer(fresh(15)),'Θ(n)')
 const m=[[0,1,0],[0,0,1],[1,1,0]]
 const incoming=m.reduce((s,row)=>s+row[1],0),outgoing=m[1].reduce((s,v)=>s+v,0)
 listResult(fresh(16),[incoming,outgoing],'(',')')
 assert.equal(answer(fresh(17)),'Adjacency list: Θ(V+E) space, and listing neighbors of v costs Θ(1+outdegree(v)).')
})
