// Guided models take only bundled cases. Real program traces remain in the worker replay.
(function(){
'use strict'
function build(id,input){
 const a=input.trim().split(/\s+/).map(Number),n=a[0],steps=[]
 const row=(label,values,...hot)=>({label,values:[...values],hot})
 const array=(...hot)=>row('Array · index below',a,...hot)
 function step(c,py,action,reason,rows,graph){
   steps.push({c,py,action,reason,rows,graph})
 }
 function finish(value){return {steps,output:Array.isArray(value)?value.join(' '):String(value)}}
 const swap=(i,j)=>{[a[i],a[j]]=[a[j],a[i]]}
 const zeros=k=>Array(k).fill(0)
 switch(id){
 case 'sum':{
  let total=0
  step(3,4,'Start an empty total','Before reading any values the sum is zero.',[array(),row('Total',[0])])
  a.forEach((x,i)=>{
   step(10,6,'Add the next value',`At i = ${i}, add a[${i}] once. ${total} + (${x}) = ${total+x}.`,[array(i),row('Previous → new total',[total,total+x],1)])
   total+=x
  })
  return finish(total)
 }
 case 'linear':case 'binary':{
  const target=a.pop(),binary=id==='binary'
  let lo=0,hi=a.length-1
  while(lo<=hi){
   const i=binary?Math.floor((lo+hi)/2):lo,x=a[i]
   const view=[array(i),row('Candidate indices',a.map((_,j)=>j<lo||j>hi?'×':j),i)]
   if(binary)step(12,8,'Choose the midpoint',`Between ${lo} and ${hi}, round down to index ${i}. Look for ${target}.`,view)
   if(x===target){
    step(binary?17:13,binary?10:8,'Record the match',`a[${i}] equals ${target}. Save the index ${i}, not the value ${x}.`,view)
    return finish(i)
   }
   if(!binary){
    step(12,7,'Test one position',`a[${i}] is ${x}, not ${target}. Only this position has been ruled out by this comparison.`,view)
    lo++
   }else{
    const smaller=x<target
    if(smaller)lo=i+1
    else hi=i-1
    step(smaller?21:22,smaller?13:15,'Discard the impossible side',`${x} is ${smaller?'less':'greater'} than ${target}. Sorted order rules out every index ${smaller?'through':'from'} ${i}${smaller?'':' onward'}.`,[array(i),row('Remaining indices',a.map((_,j)=>j<lo||j>hi?'×':j))])
   }
  }
  step(binary?24:18,binary?16:10,'Report a miss','No candidates remain. The initial −1 still means “not found”.',[array()])
  return finish(-1)
 }
 case 'factorial':case 'calltree':case 'predict':{
  const path=[]
  let output=''
  function visit(x){
   path.push(x)
   const calls=()=>row('Call stack · active on right',path,path.length-1)
   let r=1
   if(id==='predict'){
    output+=x
    step(4,2,'Print on entry',`Write ${x} before descending. ${x?'The second print must wait.':'Zero returns immediately.'}`,[calls(),row('Printed digits',output)])
    if(x){visit(x-1);output+=x;step(7,6,'Resume the caller',`The smaller call finished. Print ${x} again.`,[calls(),row('Printed digits',output)])}
   }else if(!x)step(4,3,'Return the base case',id==='factorial'?'Zero factorial is 1, the identity for multiplication.':'A leaf is itself one call.',[calls()])
   else{
    step(5,4,'Pause and descend',`Keep ${x} on the stack while solving depth ${x-1}.`,[calls()])
    const left=visit(x-1)
    if(id==='factorial'){
     r=x*left
     step(5,4,'Multiply on return',`${x} × ${left} = ${r}. The caller receives this product.`,[calls(),row('Product',[r],0)])
    }else{
     step(6,5,'Count the right branch',`The left branch contributed ${left}. Now descend again.`,[calls()])
     const right=visit(x-1)
     r=1+left+right
     step(7,6,'Combine the calls',`One current call + ${left} left + ${right} right = ${r}.`,[calls()])
    }
   }
   path.pop()
   return r
  }
  const count=visit(n)
  return finish(id==='predict'?output:count)
 }
 case 'hanoi':{
  const pegs={A:Array.from({length:n},(_,i)=>n-i),B:[],C:[]},moves=[]
  function move(k,from,to,spare){
   if(!k)return
   move(k-1,from,spare,to)
   pegs[to].push(pegs[from].pop())
   moves.push(from+to)
   step(6,5,`Move disk ${k} from ${from} to ${to}`,`The smaller disks are clear. Read each peg from bottom to top. Print ${from+to}.`,Object.entries(pegs).map(([p,v])=>row('Peg '+p,v,p===to?v.length-1:-1)))
   move(k-1,spare,to,from)
  }
  move(n,'A','C','B')
  return finish(moves.join('\n'))
 }
 case 'fib':case 'prefix':{
  const fib=id==='fib',d=fib&&n>0?[0,1]:[0]
  const values=i=>row(fib?'Fibonacci table':'Prefix totals',d,i)
  step(fib?(n?5:3):8,fib&&n?6:4,'Set the starting values',fib?'F(0) is 0. If needed, seed F(1) with 1.':'An empty prefix totals zero.',[values(0)])
  while(d.length<=(fib?n:a.length)){
   const i=d.length,x=d[i-1],y=fib?d[i-2]:a[i-1]
   d.push(x+y)
   step(fib?9:10,fib?8:6,'Extend the table',`Entry ${i} takes ${x} + (${y}) = ${x+y}.`,[...fib?[]:[array(i-1)],values(i)])
  }
  if(fib)return finish(d[n])
  step(13,7,'Cancel the shared prefix',`Subtract ${d[1]} from ${d[5]} to keep only indices 1 through 4.`,[array(1,2,3,4),row('Prefix totals',d,1,5)])
  return finish(d[5]-d[1])
 }
 case 'gcd':{
  let [x,y]=a
  while(y){
   const r=x%y
   step(9,5,'Keep the remainder',`${x} = ${Math.floor(x/y)} × ${y} + ${r}. Common divisors are unchanged.`,[row('a, b',[x,y]),row('Next a, b',[y,r],1)])
   x=y;y=r
  }
  step(16,7,'Stop at zero',`Zero has no further remainder step. The last nonzero value is ${x}.`,[row('a, b',[x,y],0)])
  return finish(x)
 }
 case 'stack':case 'queue':{
  const fifo=id==='queue',q=[],out=[]
  const view=i=>[row(fifo?'Queue · front on left':'Stack · top on right',q,i),row('Output',out)]
  for(const x of a){
   q.push(x)
   step(7,7,fifo?'Enqueue':'Push',`Store ${x} in the next free position. Size is now ${q.length}.`,view(q.length-1))
  }
  while(q.length){
   const x=fifo?q.shift():q.pop();out.push(x)
   step(12,11,fifo?'Dequeue':'Pop',`Remove ${x}, the ${fifo?'oldest':'newest'} remaining item. ${q.length} left.`,view(fifo?0:q.length-1))
  }
  return finish(out)
 }
 case 'bubble':case 'selection':case 'insertion':case 'merge':case 'quick':case 'heap':{
  if(id==='bubble')for(let end=5;end>0;end--){
   let moved=false
   for(let j=0;j<end;j++){
    const x=a[j],y=a[j+1]
    step(12,7,'Compare neighbors',`${x} ${x>y?'>':'≤'} ${y}. ${x>y?'Swap to move the larger right.':'Keep their order.'}`,[array(j,j+1)])
    if(x>y){swap(j,j+1);moved=true;step(15,8,'Swap',`${x} moves one place to the right.`,[array(j,j+1)])}
   }
   if(!moved){step(20,10,'Stop early','No neighboring pair needed a swap. The array is sorted.',[array()]);break}
  }
  if(id==='selection')for(let i=0;i<5;i++){
   let best=i
   for(let j=i+1;j<6;j++){
    if(a[j]<a[best])best=j
    step(11,7,'Track the smallest candidate',`After checking index ${j}, the smallest so far is ${a[best]} at ${best}.`,[array(j,best)])
   }
   swap(i,best)
   step(14,9,'Settle one position',`Index ${i} now holds ${a[i]}. ${i===best?'No swap needed.':'The old entry goes to index '+best+'.'}`,[array(i)])
  }
  if(id==='insertion')for(let i=1;i<6;i++){
   let j=i,key=a[i]
   step(9,5,'Save the key',`Keep ${key} safe while opening a gap in the sorted prefix.`,[array(i)])
   while(j&&a[j-1]>key){
    a[j]=a[j-1];step(12,7,'Shift one place right',`${a[j]} exceeds ${key}. Position ${j-1} is now available.`,[array(j-1,j)]);j--
   }
   a[j]=key;step(17,9,'Fill the gap',`Insert ${key} at index ${j}. Positions 0 through ${i} are sorted.`,[array(j)])
  }
  function merge(lo,hi){
   if(hi-lo<=1)return
   const m=(lo+hi)>>1
   step(4,7,'Split the range',`Sort indices ${lo}–${m-1} and ${m}–${hi-1} separately.`,[array(lo,hi-1)])
   merge(lo,m);merge(m,hi)
   let i=lo,j=m,tmp=[]
   while(tmp.length<hi-lo){
    const left=j===hi||i<m&&a[i]<=a[j],k=left?i++:j++
    tmp.push(a[k])
    step(left?10:12,left?13:16,'Take the smallest available front',`Copy ${a[k]} from the ${left?'left':'right'} half.`, [array(k),row('Temporary range',tmp,tmp.length-1)])
   }
   a.splice(lo,tmp.length,...tmp)
   step(15,19,'Copy back',`Positions ${lo} through ${hi-1} now form a sorted range.`,[array(...tmp.map((_,j)=>lo+j))])
  }
  if(id==='merge')merge(0,6)
  function quick(lo,hi){
   if(lo>=hi)return
   let p=lo,pivot=a[hi]
   for(let j=lo;j<hi;j++){
    const x=a[j],small=x<pivot
    step(7,10,`Compare with pivot ${pivot}`,`${x} ${small?'belongs before the pivot. Move it to index '+p:'stays outside the smaller region'}.`,[array(j,hi)])
    if(small)swap(j,p++)
   }
   swap(hi,p);step(13,13,'Place the pivot',`${pivot} settles at ${p}. Recurse only on its two sides.`,[array(p)])
   quick(lo,p-1);quick(p+1,hi)
  }
  if(id==='quick')quick(0,5)
  function sift(i,size){
   while(i*2+1<size){
    let j=i*2+1
    if(j+1<size&&a[j+1]>a[j])j++
    if(a[i]>=a[j])break
    swap(i,j);step(7,11,'Restore heap order',`Raise the larger child ${a[i]} to position ${i}. Only the first ${size} entries belong to the heap.`,[array(i,j)]);i=j
   }
  }
  if(id==='heap'){
   for(let i=2;i>=0;i--)sift(i,6)
   for(let j=5;j;j--){swap(0,j);step(20,17,'Extract the maximum',`Move ${a[j]} to position ${j}. Exclude it from the next repair.`,[array(0,j)]);sift(0,j)}
  }
  return finish(a)
 }
 case 'bfs':case 'dfs':case 'dijkstra':{
  const weighted=id==='dijkstra',edges=weighted?[[0,1,4],[0,2,1],[1,2,2],[1,3,1],[2,3,5],[3,4,3]]:[[0,1],[0,2],[1,3],[1,4],[2,4]]
  const seen=zeros(5),order=[],q=[]
  const graph=u=>({edges,labels:[0,1,2,3,4],active:u,marked:[...seen]})
  const view=()=>[row(id==='dfs'?'Call stack · top at right':'Waiting queue · front at left',q,id==='dfs'?q.length-1:0),row('Visited order',order,order.length-1)]
  const neighbors=u=>edges.filter(e=>e.includes(u)).map(([x,y])=>x===u?y:x).sort((a,b)=>a-b)
  if(id==='bfs'){
   seen[n]=1;q.push(n)
   step(14,11,'Start the queue',`Mark ${n} as discovered before adding it. The queue holds vertices waiting to be processed.`,view(),graph(n))
   while(q.length){
    const u=q.shift();order.push(u)
    step(16,14,`Take ${u} from the front`,`Visit ${u} next. Check its neighbors in numeric order.`,view(),graph(u))
    for(const v of neighbors(u)){
     if(seen[v]){
      step(20,18,`Skip ${v}`,`${u} connects to ${v}, but ${v} has already been discovered.`,view(),graph(u));continue
     }
     seen[v]=1;q.push(v)
     step(22,20,`Add ${v} to the back`,`From ${u}, discover ${v}. Mark it now so it enters the queue only once.`,view(),graph(v))
    }
   }
   return finish(order)
  }
  if(id==='dfs'){
   function visit(u){
    seen[u]=1;q.push(u);order.push(u)
    step(12,9,`Enter vertex ${u}`,`Mark ${u} so a return edge cannot start a second visit.`,view(),graph(u))
    for(const v of neighbors(u))if(!seen[v]){
     step(17,13,`Follow ${u} → ${v}`,`Pause the call at ${u}. Explore ${v} before trying another neighbor.`,view(),graph(u))
     visit(v)
    }
    q.pop()
    step(16,11,'Backtrack',`Vertex ${u} has no unvisited neighbors. ${q.length?'Resume '+q.at(-1)+'.':'Traversal complete.'}`,view(),graph(q.at(-1)))
   }
   visit(n);return finish(order)
  }
  const d=Array(5).fill(Infinity);d[n]=0
  for(let i=0;i<5;i++){
   let u=-1
   for(let j=0;j<5;j++)if(!seen[j]&&(u<0||d[j]<d[u]))u=j
   seen[u]=1
   const distances=v=>[row('Distance from '+n,d.map(x=>isFinite(x)?x:'∞'),v)]
   step(13,16,`Settle vertex ${u}`,`Its distance ${d[u]} is the smallest unsettled one. No edge has negative cost.`,distances(u),graph(u))
   for(const [x,y,w] of edges)if(x===u||y===u){
    const v=x===u?y:x
    if(d[u]+w<d[v]){
     const old=d[v];d[v]=d[u]+w
     step(18,19,`Improve the route to ${v}`,`Via ${u}, ${d[u]} + ${w} = ${d[v]}, better than ${isFinite(old)?old:'∞'}.`,distances(v),graph(u))
    }
   }
  }
  return finish(d)
 }
 case 'topo':case 'unionfind':case 'kruskal':case 'prim':{
  const labels=[0,1,2,3],parent=[...labels],inside=[1,0,0,0],edges=[]
  if(id==='prim'||id==='kruskal'){
   for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)edges.push([i,j,a[edges.length]])
  }else for(let i=0;i<8;i+=2)edges.push([a[i],a[i+1]])
  const root=x=>parent[x]===x?x:root(parent[x])
  if(id==='topo'){
   const d=zeros(4),order=[]
   for(const [,v] of edges)d[v]++
   const view=()=>[row('Incoming edges · −1 means processed',d),row('Order',order)]
   const graph=u=>({edges,labels,active:u,marked:d.map(x=>x<0),directed:true})
   for(let i=0;i<4;i++){
    const u=d.indexOf(0)
    if(u<0){step(14,18,'Cycle detected','Every remaining vertex still needs a predecessor. No complete ordering exists.',view(),graph(-1));return finish(-1)}
    d[u]=-1;order.push(u)
    step(17,12,`Schedule ${u}`,`${u} has no remaining prerequisites. Choose the first such vertex.`,view(),graph(u))
    for(const [x,y] of edges)if(x===u){
     d[y]--;step(20,16,`Release ${u} → ${y}`,`Vertex ${y} now has ${d[y]} incoming dependencies left.`,view(),graph(y))
    }
   }
   return finish(order)
  }
  const used=[],chosen=[]
  let total=0,count=4
  while(used.length<edges.length){
   const prim=id==='prim',uf=id==='unionfind'
   let k=-1
   for(let j=0;j<edges.length;j++){
    const [x,y]=edges[j]
    if(used.includes(j)||prim&&inside[x]===inside[y])continue
    if(k<0||!uf&&a[j]<a[k])k=j
   }
   if(k<0)break
   used.push(k)
   const [u,v,w]=edges[k],x=root(u),y=root(v),ok=x!==y
   if(ok){parent[x]=y;chosen.push(k);inside[u]=inside[v]=1;count--;if(!uf)total+=w}
   const reason=!ok?'Both ends have the same root. Joining them would create a cycle.':uf?`Root ${x} now points to ${y}. There are ${count} components.`:`The cheapest ${prim?'crossing':'remaining'} edge joins distinct components. Add ${w} for a total of ${total}.`
   step(prim?17:uf?(ok?17:16):(ok?23:21),prim?16:uf?(ok?14:13):(ok?23:21),`${ok?'Join':'Skip'} ${u} — ${v}`,reason,[prim?row('Inside the tree',inside,u,v):row('Parents',parent,x,y),row(uf?'Components':'Total weight',[uf?count:total])],{labels,edges,chosen:[...chosen],active:v,marked:prim?[...inside]:[]})
  }
  return finish(id==='unionfind'?count:total)
 }
 case 'kadane':{
  let end=n,best=n
  step(8,4,'Start with a real element','The segment cannot be empty, even for negative inputs.',[array(0),row('Best',[best])])
  for(let i=1;i<6;i++){
   const extend=end>0
   end=Math.max(a[i],end+a[i]);best=Math.max(best,end)
   step(10,6,extend?'Extend the segment':'Start a new segment',`The best sum ending here is ${end}. The best anywhere so far is ${best}.`,[array(i),row('Ending here · best overall',[end,best],0)])
  }
  return finish(best)
 }
 case 'swapstruct':{
  const old=a[0],fields=()=>[row('Fields x and y',a),row('Temporary copy',[old])]
  step(4,2,'Save x',`Copy ${old} before changing the original pair.`,fields())
  a[0]=a[1];step(6,3,'Copy y into x','The fields now agree. The temporary copy still holds the original x.',fields())
  a[1]=old;step(7,4,'Restore the saved value into y','The same pair has been updated in place.',fields())
  return finish(a)
 }
 case 'transpose':{
  const output=[]
  for(let i=0;i<3;i++){
   output.push(a[i]+' '+a[i+3])
   step(12,6,`Read column ${i}`,`The two highlighted entries become row ${i} of the transpose.`,[row('Row 0',a.slice(0,3),i),row('Row 1',a.slice(3),i),row('New row',[a[i],a[i+3]])])
  }
  return finish(output.join('\n'))
 }
 case 'bits':{
  let x=n,count=0
  const bits=x=>x.toString(2).padStart(n.toString(2).length,'0')
  step(8,5,'Read the binary digits','Each 1 contributes exactly one to the answer.',[row('Binary',bits(x))])
  while(x){
   const y=x&(x-1);count++
   step(10,7,'Remove the lowest set bit',`${x} AND ${x-1} gives ${y}. This is removal ${count}.`,[row('Before',bits(x),[...bits(x)].lastIndexOf('1')),row('After',bits(y))])
   x=y
  }
  return finish(count)
 }
 case 'listops':{
  const list=[],rev=[]
  for(const x of a.slice(0,5)){
   list.unshift(x);step(17,6,'Prepend a node',`${x} becomes the head. Its link points to the previous head.`,[row('Head → tail',list,0)])
  }
  const i=list.indexOf(a[5])
  if(i>=0)list.splice(i,1)
  step(21,11,'Remove the first matching node',i<0?'No node matches. Keep every link.':`Bypass the first ${a[5]} found from the head.`,[row('Remaining list',list)])
  while(list.length){
   rev.unshift(list.shift());step(25,17,'Reverse one link',`Save the next node first. ${rev[0]} now heads the reversed part.`,[row('Reversed',rev,0),row('Still to visit',list,0)])
  }
  return finish(rev)
 }
 case 'traversals':case 'bst':{
  const bst=id==='bst',labels=bst?a.slice(0,5):a,edges=[],marked=[]
  if(bst){
   const children=labels.map(()=>[-1,-1])
   const graph=u=>({edges:edges.slice(),labels:labels.slice(0,edges.length+1),active:u,tree:true})
   for(let i=1;i<5;i++){
    let p=0
    while(children[p][+(a[i]>=a[p])]!==-1)p=children[p][+(a[i]>=a[p])]
    const right=a[i]>=a[p]
    children[p][+right]=i;edges.push([p,i,right?1:0])
    step(15,9,'Insert a key',`${a[i]} goes to the ${right?'right':'left'} of ${a[p]}.`,[row('Keys',labels.slice(0,i+1),i)],graph(i))
   }
   let p=0,depth=0
   while(p!==-1&&a[p]!==a[5]){
    const right=a[5]>=a[p]
    step(20,12,`Search for ${a[5]}`,`At ${a[p]}, follow the ${right?'right':'left'} child and count an edge.`,[row('Depth',[depth])],graph(p))
    p=children[p][+right];depth++
   }
   step(23,14,p===-1?'No child remains':'Found the key',p===-1?'The missing link means the key is absent.':`We followed ${depth} edges.`,[row('Result',[p===-1?-1:depth])],graph(p))
   return finish(p===-1?-1:depth)
  }
  for(let i=1;i<7;i++)edges.push([(i-1)>>1,i,i%2===0?1:0])
  const output=[]
  for(let mode=0;mode<3;mode++){
   const out=[];marked.length=0
   function walk(i){
    if(i>=7)return
    for(let t=0;t<3;t++){
     if(mode===t){
      marked[i]=true;out.push(a[i])
      step(6+t*2,5+t*3,['Preorder','Inorder','Postorder'][t],`Write ${a[i]} ${['before visiting either child','between the left and right subtrees','after visiting both subtrees'][t]}.`,[row('Output so far',out,out.length-1)],{labels,edges,tree:true,marked:[...marked],active:i})
     }
     if(t<2)walk(2*i+1+t)
    }
   }
   walk(0);output.push(out.join(' '))
  }
  return finish(output.join('\n'))
 }
 case 'chains':case 'probing':{
  if(id==='chains'){
   const buckets=[[],[],[]],view=()=>buckets.map((b,i)=>row('Bucket '+i,b))
   for(const x of a.slice(0,5)){
    const i=x%3;buckets[i].unshift(x)
    step(12,9,'Link a new head',`${x} modulo 3 is ${i}. Retain the previous entries in that bucket.`,view())
   }
   let count=0
   for(const x of buckets[a[5]%3]){
    if(x===a[5])count++
    step(16,13,'Check the actual key',`${x} ${x===a[5]?'matches':'differs from'} ${a[5]}. Matches so far: ${count}.`,view())
   }
   if(!buckets[a[5]%3].length)step(15,10,'Empty bucket','No entry means zero matches.',view())
   return finish(count)
  }
  const table=Array(5).fill('·'),out=[]
  for(const x of a){
   let p=x%5
   while(table[p]!=='·'){
    step(11,8,'Resolve a collision',`${x} cannot use slot ${p}. Try ${(p+1)%5} next.`,[row('Slots',table,p)])
    p=(p+1)%5
   }
   table[p]=x;out.push(p)
   step(12,9,'Use the first free slot',`Store ${x} at ${p}. Print the position, not the key.`,[row('Slots',table,p),row('Output',out)])
  }
  return finish(out)
 }
 case 'coins':case 'knapsack':{
  const d=zeros(n+1),coins=id==='coins'
  step(coins?8:4,coins?4:6,'Start from zero',coins?'Amount zero needs no coins.':'With no items, every capacity has value zero.',[row(coins?'Coins by amount':'Value by capacity',d,0)])
  if(coins){
   for(let i=1;i<=n;i++){
    d[i]=i
    for(const c of [1,3,4])if(i>=c){
     const cost=1+d[i-c]
     d[i]=Math.min(d[i],cost)
     step(13,9,`Try a final coin of ${c}`,`For ${i}, one coin plus the solution for ${i-c} costs ${cost}. Keep the smaller count, ${d[i]}.`,[row('Minimum coins by amount',d.slice(0,i+1),i-c,i)])
    }
   }
  }else for(const [w,v] of [[2,4],[3,5],[4,7]])for(let i=n;i>=w;i--){
   const take=d[i-w]+v,skip=d[i];d[i]=Math.max(take,skip)
   step(12,10,`Weight ${w} · capacity ${i}`,`Skip for ${skip} or take for ${take}. Store ${d[i]}. Descending capacities prevent reuse.`,[row('Best value by capacity',d,i-w,i)])
  }
  return finish(d[n])
 }
 case 'lis':{
  const d=[]
  for(let i=0;i<a.length;i++){
   d.push(1)
   step(10,4,'Start a length-one subsequence',`${a[i]} can stand alone.`,[array(i),row('Lengths',d,i)])
   for(let j=0;j<i;j++){
    const ok=a[j]<a[i]
    if(ok)d[i]=Math.max(d[i],d[j]+1)
    step(12,7,'Compare with an earlier ending',`${a[j]} ${ok?'can':'cannot'} precede ${a[i]} in a strictly increasing sequence. Best length here is ${d[i]}.`,[array(j,i),row('Lengths',d,i)])
   }
  }
  return finish(Math.max(...d))
 }
 case 'lcs':case 'matrixchain':{
  const lcs=id==='lcs',m=lcs?5:4,d=Array.from({length:m},()=>zeros(m))
  const table=(i,j)=>d.map((r,k)=>row('Row '+k,r,k===i?j:-1))
  if(lcs){
   for(let i=1;i<m;i++)for(let j=1;j<m;j++){
    const x=a[i-1],y=a[3+j],same=x===y
    d[i][j]=same?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1])
    step(same?12:13,same?8:10,`Compare ${x} and ${y}`,`${same?'Extend the diagonal by one':'Take the larger of the top and left cells'}. Prefix lengths ${i} and ${j} give ${d[i][j]}.`,table(i,j))
   }
   return finish(d[4][4])
  }
  for(let len=2;len<=4;len++)for(let i=0;i+len<=4;i++){
   const j=i+len-1;d[i][j]=Infinity
   for(let k=i;k<j;k++){
    const x=d[i][k],y=d[k+1][j],z=a[i]*a[k+1]*a[j+1]
    d[i][j]=Math.min(d[i][j],x+y+z)
    step(14,10,`Split matrices ${i}–${j} after ${k}`,`Left ${x} + right ${y} + final product ${a[i]} × ${a[k+1]} × ${a[j+1]} = ${x+y+z}. Keep ${d[i][j]}.`,table(i,j))
   }
  }
  return finish(d[0][3])
 }
 default:throw Error('Unknown lesson')
 }
}
window.lessonWalk=build

// Graph data is built from numeric examples only. Tree positions use inorder ranks.
const indexed=/^(Array|Candidate|Remaining indices|Fibonacci|Prefix totals|Row \d|Parents|Inside|Incoming|Lengths|Slots|Value by|Coins by|Minimum coins|Best value|Distance|Temporary range|Keys|Stack ·|Queue ·)/
const bitRows=['Binary','Before','After']
function position(r,i){
 if(bitRows.includes(r.label))return '<i>'+(r.values.length-1-i)+'</i>'
 return indexed.test(r.label)?'<i>'+i+'</i>':''
}
function diagram(g){
 const {edges,labels,active,marked=[],tree,directed,chosen=[]}=g
 const positions=[]
 let height=162
 if(tree){
  let rank=0
  function layout(i,level){
   const children=edges.filter(e=>e[0]===i)
   const left=children.find(e=>!e[2]),right=children.find(e=>e[2])
   if(left)layout(left[1],level+1)
   positions[i]=[24+rank++*260/Math.max(1,labels.length-1),22+level*53]
   height=Math.max(height,positions[i][1]+22)
   if(right)layout(right[1],level+1)
  }
  layout(0,0)
 }else positions.push(...(labels.length===5?[[32,81],[132,28],[132,134],[270,28],[252,134]]:[[37,80],[153,23],[153,138],[270,80]]))
 const paths=edges.map(([i,j,w],k)=>{
  const [x,y]=positions[i],[u,v]=positions[j]
  const d=Math.hypot(u-x,v-y)||1
  const X=u-20*(u-x)/d,Y=v-20*(v-y)/d
  const color=chosen.includes(k)?'var(--blue-ink)':'var(--muted)'
  return `<path d="M${x},${y} L${X},${Y}" stroke="${color}" stroke-width="${chosen.includes(k)?4:1.5}" ${directed?'marker-end="url(#walkArrow)"':''}/>`+
   (tree||w===undefined?'':`<text x="${(x+u)/2+(x===u?12:0)}" y="${(y+v)/2+(y===v?-8:5)}" stroke="var(--surface)" stroke-width="5" paint-order="stroke">${w}</text>`)
 }).join('')
 const nodes=labels.map((v,i)=>{
  const [x,y]=positions[i]
  return `<circle cx="${x}" cy="${y}" r="17" stroke="${i===active?'var(--orange)':'var(--border)'}" stroke-width="3" fill="${i===active?'var(--yellow)':marked[i]?'var(--blue-soft)':'var(--surface2)'}"/><text x="${x}" y="${y+5}" fill="${i===active?'#22232b':'var(--text)'}">${v}</text>`
 }).join('')
 const description=edges.map(([i,j,w])=>labels[i]+(directed?' to ':' and ')+labels[j]+(!tree&&w!==undefined?' cost '+w:'')).join(', ')
 return `<svg class="walk-map" role="img" aria-label="Connections: ${description}. ${labels[active]!==undefined?'Current node '+labels[active]:''}" viewBox="0 0 310 ${height}" text-anchor="middle" fill="var(--text)"><defs><marker id="walkArrow" refX="6" refY="3" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="var(--muted)"/></marker></defs>${paths}${nodes}</svg>`
}
window.mountLessonWalk=function(host,l,language){
 const esc=window.GD.escape
 const $=s=>host.querySelector(s)
 let pos=0,walk
 host.innerHTML=`<div class="walk-top"><strong>How ${esc(l.title)} works</strong>
 <div class="tools"><select aria-label="Walkthrough example">${l.tests.map((t,i)=>`<option value="${i}">Example ${i+1}</option>`).join('')}</select>
 <button type="button" class="btn" data-lang="C">C</button><button type="button" class="btn" data-lang="Python">Python</button></div></div>
 <div class="walk-input"></div>
 <div class="walk-pair"><div class="walk-scene"></div><div class="walk-source"></div></div>
 <div class="walk-nav"><button class="btn" data-prev>Previous step</button><input aria-label="Walkthrough position" type="range" min="0" value="0"><span></span><button class="btn primary" data-next>Next step</button><button class="btn" data-reset>Restart</button></div>
 <div class="walk-result"></div>
 <details><summary>Algorithm in words</summary><ol>${l.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>
 <small>Guided simulation of the reference program. Switch languages here without editing your draft. Use Run below for your own code and input.</small>`
 const slider=$('input'),example=$('select')
 function render(){
  const s=walk.steps[pos],line=language==='C'?s.c:s.py
  const code=l[language].split('\n')
  const start=Math.max(0,Math.min(line-3,code.length-5))
  $('.walk-scene').innerHTML=(s.graph?diagram(s.graph):'')+s.rows.map(r=>
   `<div class="walk-row"><b>${esc(r.label)}</b><div>${r.values.length?r.values.map((v,i)=>`<span class="${r.hot.includes(i)?'focus-cell':''}">${esc(String(v))}${position(r,i)}</span>`).join(''):'Empty'}</div></div>`).join('')
  $('.walk-source').innerHTML=`<strong>${esc(s.action)}</strong><p>${esc(s.reason)}</p><b>${language} · reference line ${line}</b><code>${code.slice(start,start+5).map((x,i)=>`<span class="${i+start+1===line?'walk-active':''}"><i>${start+i+1}</i>${esc(x.trimEnd())}</span>`).join('')}</code>`
  for(const btn of host.querySelectorAll('[data-lang]'))btn.setAttribute('aria-pressed',String(btn.dataset.lang===language))
  slider.value=pos
  $('.walk-nav span').textContent=(pos+1)+' / '+walk.steps.length
  slider.setAttribute('aria-valuetext',`Step ${pos+1} of ${walk.steps.length}. ${s.action}`)
  $('[data-prev]').disabled=pos===0
  $('[data-next]').disabled=pos===walk.steps.length-1
  $('.walk-result').textContent=pos===walk.steps.length-1?'Final output\n'+walk.output:''
 }
 function load(){
  const input=l.tests[+example.value].input
  walk=build(l.id,input);pos=0
  $('.walk-input').textContent='Example input   '+input.trim().replaceAll('\n','  /  ')
  slider.max=walk.steps.length-1
  render()
 }
 example.onchange=load
 for(const btn of host.querySelectorAll('[data-lang]'))btn.onclick=()=>{language=btn.dataset.lang;render()}
 $('[data-prev]').onclick=()=>{if(pos>0)pos--;render()}
 $('[data-next]').onclick=()=>{if(pos<walk.steps.length-1)pos++;render()}
 $('[data-reset]').onclick=()=>{pos=0;render()}
 slider.oninput=()=>{pos=+slider.value;render()}
 load()
}
})()
