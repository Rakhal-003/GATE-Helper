import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
globalThis.window=globalThis
await import('../dist/data/programming-cs.js')
const lessons=csProgrammingLessons
const get=(id,i=0)=>lessons.find(l=>l.id.endsWith('/'+id)).chapters[i]
const ints=s=>(String(s).match(/-?\d+/g)||[]).map(Number)
const n=s=>ints(s)[0]
const edge=(d,from,to)=>d.kind==='graph'&&d.directed&&d.edges.some(e=>e.from===from&&e.to===to)
const edges=(d,pairs)=>{for(const [f,t] of pairs)assert.ok(edge(d,f,t),f+'→'+t)}
const third=c=>c.practice[2]?.[1]
const answer=(c,x)=>assert.equal(n(c.exam.answer),x,c.title)
const practice=(c,x)=>assert.equal(n(third(c)),x,c.title)
test('Every CS DS chapter has a distinct introductory explanation, property, dry run, worked exam and at least three explained practice questions',()=>{
 for(const l of lessons)for(const c of l.chapters){
  assert.ok(c.explanation.length>=4,c.title)
  assert.ok(c.formulas?.length&&c.formulas.every(f=>f.expression&&f.meaning),c.title)
  assert.ok(c.trace.rows.length>=3&&c.exam.steps.length>=3,c.title)
  assert.ok(c.practice.length>=3&&new Set(c.practice.map(p=>p[0])).size===c.practice.length&&c.practice.every(([q,a])=>q&&a.length>=15),c.title)
 }
})
test('Integer types, expression groupings, and alternative outcomes agree with independent arithmetic',()=>{
 const c=get('programming-in-c'),o=get('programming-in-c',1)
 const [a,b]=ints(c.exam.question).slice(0,2); answer(c,a-Math.trunc(a/b)*b)
 assert.deepEqual(c.trace.rows.map(r=>Number(r[2])),[Math.trunc(17/5),17%5,17/5])
 edges(c.diagram,[['input','q'],['input','r'],['input','avg']]);assert.ok(!edge(c.diagram,'q','r'))
 edges(o.diagram,[['guard','zero'],['guard','divide'],['divide','result']]);assert.ok(!edge(o.diagram,'zero','divide'))
 assert.deepEqual(o.trace.rows.map(r=>Number(r[2])),[2+3*4,13&6,13^6,0])
 practice(c,Math.trunc(-23/4));practice(o,((12/3)>2)?1:0)
})
test('Nested loop counts and real back edges, factorial recursion entry/return order, Hanoi',()=>{
 const c=get('programming-in-c',2),f=get('recursion'),h=get('recursion',1)
 let count=0;const rows=[];for(let i=0;i<5;i++){for(let j=0;j<i;j++)count++;rows.push(count)}
 assert.deepEqual(c.trace.rows.map(r=>n(r[2])),rows)
 answer(c,[1,2,4,8].reduce((a,b)=>a+b));practice(c,[0,1,2,3,4,5].reduce((a,b)=>a+b))
 edges(c.diagram,[['outer','inner'],['outer','finish'],['inner','body'],['inner','advance'],['body','inner'],['advance','outer']])
 const fact=i=>i===0?1:i*fact(i-1)
 assert.deepEqual(f.trace.rows.filter(r=>r[0]==='return').map(r=>n(r[2])),[0,1,2,3,4].map(fact))
 assert.deepEqual(f.trace.rows.filter(r=>r[0]==='call').map(r=>n(r[1])),[4,3,2,1,0])
 answer(f,6+1);practice(f,fact(5))
 const moves=[];function hanoi(k,a,b,s){if(!k)return;hanoi(k-1,a,s,b);moves.push([String(k),a+'→'+b]);hanoi(k-1,s,b,a)}
 hanoi(3,'A','C','B');assert.deepEqual(h.trace.rows.map(r=>r.slice(1)),moves);answer(h,2**5-1);practice(h,2**4-1)
})
test('Function parameters, pointer scaling, ownership and record copying',()=>{
 const c=get('programming-in-c',3);let x=4;const f=()=>x+=2;const actual=[f(),f()];assert.deepEqual(ints(c.exam.answer),actual)
 assert.match(c.code.source,/int first = ticket\(\);\s*int second = ticket\(\);/)
 practice(c,10+2)
 const p=get('programming-in-c',4);const [width,base]=ints(p.exam.question).slice(0,2);answer(p,base+width*(2+2));practice(p,200+3*4)
 const struct=get('programming-in-c',5),first={id:7,score:18},copy={...first};copy.score=21;assert.deepEqual(struct.trace.rows.at(-1).slice(1).map(Number),[first.score,copy.score]);practice(struct,9+4)
 const m=get('programming-in-c',6),seq=[2,4,6,8];let sum=0;assert.deepEqual(m.trace.rows.map(r=>n(r[2])),seq.map(x=>sum+=x));edges(m.diagram,[['alloc','check'],['check','fail'],['check','init'],['init','free']]);assert.ok(!edge(m.diagram,'fail','init'));practice(m,6*4)
})
test('Array insertion and matrix addresses independently recompute',()=>{
 const a=get('arrays'),b=get('arrays',1)
 const arr=[3,5,8,12];arr.splice(2,0,7);assert.deepEqual(ints(a.trace.rows.at(-1)[1]),arr)
 answer(a,14-4);practice(a,[5,-2,7,4].slice(1,4).reduce((x,y)=>x+y,0))
 answer(b,1000+(3*9+5)*4);practice(b,500+(2*5+3)*2)
 assert.deepEqual(b.trace.rows.map(r=>ints(r[2])),b.trace.rows.map(r=>ints(r[0]).reverse()))
})
test('Stack permutations and postfix evaluate; queue wrap uses live order',()=>{
 const s=get('stacks'),p=get('stacks',1),q=get('queues')
 const can=output=>{let i=1,stack=[];for(const x of output){while(stack.at(-1)!==x&&i<=4)stack.push(i++);if(stack.pop()!==x)return false}return true}
 assert.deepEqual([[2,1,4,3],[4,3,2,1],[3,1,2,4],[1,2,3,4]].map(can),[true,true,false,true]);assert.equal(s.exam.answer,'C')
 const stack=[];[4,9,2,'pop',7,'pop','pop'].forEach((op,i)=>{let popped=null;if(op==='pop')popped=stack.pop();else stack.push(op);assert.deepEqual(ints(s.trace.rows[i][2]),stack);assert.equal(Number(s.trace.rows[i][1]),stack.length);if(popped!==null)assert.equal(n(s.trace.rows[i][3]),popped)})
 const evalPost=t=>{let st=[];for(const x of t.split(' ')){if(/^\d+$/.test(x))st.push(+x);else{const b=st.pop(),a=st.pop();st.push(x==='+'?a+b:x==='-'?a-b:a*b)}}return st[0]}
 answer(p,evalPost('9 2 3 * - 4 +'));practice(p,evalPost('8 2 - 3 *'))
 practice(s,3);answer(q,(6+5)%8);practice(q,(5+2)%6)
 assert.deepEqual(ints(q.trace.rows.at(-1)[3]),[6,1,4,9]);edges(q.diagram,[['slot0','slot1'],['slot1','slot2'],['slot2','slot3'],['slot3','slot0']]);assert.match(q.diagram.caption,/front.*2/)
})
test('Linked list splice and reversal, cycle length and changed inputs',()=>{
 const a=get('linked-lists'),b=get('linked-lists',1)
 let next={10:30,30:null},writes=0;next[20]=next[10];writes++;next[10]=20;writes++;assert.equal(next[20],30);assert.equal(n(a.trace.rows[2][1]),next[10]);next[10]=next[20];assert.equal(n(a.trace.rows[3][1]),next[10]);assert.equal(n(a.exam.answer),writes)
 const path=[6,4,9];assert.deepEqual(ints(b.trace.rows.at(-1)[2]),path.toReversed());let seen=new Map(),i=1,k=0,links={1:2,2:3,3:4,4:5,5:3};while(!seen.has(i)){seen.set(i,k++);i=links[i]}answer(b,k-seen.get(i));practice(a,2);practice(b,4)
})
test('Tree counts, traversal, BST paths and deletion',()=>{
 const t=get('trees'),v=get('trees',1),b=get('binary-search-trees'),d=get('binary-search-trees',1)
 const tree={k:8,l:{k:3,l:{k:1}},r:{k:10}};function traverse(p,order){if(!p)return[];let l=traverse(p.l,order),r=traverse(p.r,order);return order===0?[p.k,...l,...r]:order===1?[...l,p.k,...r]:[...l,...r,p.k]}
 for(let i=0;i<3;i++)assert.deepEqual(ints(v.trace.rows[i][1]),traverse(tree,i))
 answer(t,11+1);practice(t,8+1);practice(v,3)
 function insert(p,k){if(!p)return{k};if(k<p.k)p.l=insert(p.l,k);else p.r=insert(p.r,k);return p}
 let root;for(let k of [10,20,30,40,50])root=insert(root,k);let ct=0;for(let p=root;p;p=p.r){ct++;if(p.k===50)break}answer(b,ct);practice(b,3)
 const keys=[4,8,11,15,19,24,30];assert.equal(n(d.trace.rows.at(-1)[1]),keys.find(k=>k>15));assert.equal(d.trace.rows.at(-1)[3],String(keys.filter(k=>k!==15).length));practice(d,25)
})
test('Heap and graph properties recompute from diagram and trace',()=>{
 const h=get('binary-heaps'),b=get('binary-heaps',1),g=get('graphs'),c=get('graphs',1)
 answer(h,Math.floor(29/2));practice(h,Math.floor(15/2))
 for(const row of [h.trace.rows[0],h.trace.rows[3],h.trace.rows[5]]){const a=ints(row[1]);assert.ok(a.every((v,i)=>i===0||a[Math.floor((i-1)/2)]>=v))}
 const a=[3,1,6,5,2,4];for(let i=2;i>=0;i--){for(let p=i;2*p+1<a.length;){let q=2*p+1;if(q+1<a.length&&a[q+1]>a[q])q++;if(a[p]>=a[q])break;[a[p],a[q]]=[a[q],a[p]];p=q}assert.deepEqual(ints(b.trace.rows[2-i][1]),a)}practice(b,Math.ceil(15/2))
 answer(g,[3,3,2,2,2,2,1,1].reduce((a,b)=>a+b)/2);practice(g,7*6/2-4)
 const d=c.diagram,N=d.nodes.map(n=>n.id),seen=new Set;let count=0;function walk(u){seen.add(u);for(const e of d.edges){let v=e.from===u?e.to:e.to===u?e.from:null;if(v&&!seen.has(v))walk(v)}}
 for(const u of N)if(!seen.has(u)){count++;walk(u)}assert.equal(count,n(c.trace.rows.at(-1)[2]));practice(c,2)
})

// Execute modified inputs using the same browser C worker's implementation as the existing suite.
globalThis.fetch=async u=>new Response(readFileSync(new URL(u)))
globalThis.self={}
await import('../dist/js/c-worker.mjs')
test('Changed inputs run through the C worker and agree with independently recomputed results',async()=>{
 const cases=[
  [get('programming-in-c'), 'int total = 17, count = 5;', 'int total = -23, count = 4;', ()=>Math.trunc(-23/4)+' '+(-23%4)+' '+(-23/4).toFixed(1)+'\n'],
  [get('programming-in-c',2),'int n = 5, count = 0;', 'int n = 6, count = 0;',()=>Array.from({length:6},(_,i)=>i).reduce((a,b)=>a+b)+'\n'],
  [get('recursion'),'fact(4)','fact(5)',()=>[1,2,3,4,5].reduce((a,b)=>a*b)+'\n'],
  [get('recursion',1),"hanoi(3, 'A', 'C', 'B');","hanoi(4, 'A', 'C', 'B');",()=>{let rows=[];function solve(k,a,b,s){if(k){solve(k-1,a,s,b);rows.push(k+' '+a+' '+b+'\n');solve(k-1,s,b,a)}}solve(4,'A','C','B');return rows.join('')}],
  [get('binary-search-trees'),'comparisons(root,19),comparisons(root,21)','comparisons(root,30),comparisons(root,99)',()=>{let x=30,tree={k:15,r:{k:24,r:{k:30}}},count=0;for(let p=tree;p;p=x>p.k?p.r:p.l){count++;if(p.k===x)break}return count+' -1\n'}],
  [get('graphs',1),'a[3][4]=a[4][3]=1;','a[3][4]=a[4][3]=1; a[2][3]=a[3][2]=1;',()=>{let root=Array.from({length:6},(_,i)=>i);const find=i=>root[i]===i?i:find(root[i]);for(const [a,b] of [[0,1],[1,2],[3,4],[2,3]])root[find(a)]=find(b);return new Set(root.map((_,i)=>find(i))).size+'\n'}]
 ]
 for(const [c,before,after,result] of cases){
  assert.ok(c.code.source.includes(before),c.title)
  let message;self.postMessage=r=>message=r
  await self.onmessage({data:{code:c.code.source.replace(before,after),input:''}})
  assert.equal(message.error,'',c.title)
  assert.equal(message.output,result(),c.title)
 }
})
