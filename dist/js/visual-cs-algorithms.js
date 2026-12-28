/* Bounded, deterministic data-structure and algorithm learning engines.
   Teaching models, not execution traces of learner C/Python code. */
(function(){
'use strict';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const int=(v,min,max,label)=>{if(!/^-?\d+$/.test(String(v).trim())||!Number.isSafeInteger(Number(v))||Number(v)<min||Number(v)>max)throw Error(label+' must be an integer from '+min+' to '+max+'.');return Number(v)};
const list=(v,min,max,lim,label,allowEmpty=false)=>{if(allowEmpty&&String(v).trim()==='')return [];const xs=String(v).split(',');if(xs.length>lim)throw Error(label+': enter at most '+lim+' values.');return xs.map(x=>int(x,min,max,label))};
const field=(name,id,value,type='text',attrs='')=>'<label class="vl-field"><span>'+esc(name)+'</span><input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';
const num=(name,id,v,min,max)=>field(name,id,v,'number','min="'+min+'" max="'+max+'"');
const select=(name,id,opts,selected)=>'<label class="vl-field"><span>'+esc(name)+'</span><select id="'+id+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(String(v)===String(selected)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
const metric=(k,v)=>'<div class="vl-metric"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const table=(head,rows,caption)=>'<div class="vl-table-wrap"><table class="vl-table"><caption class="vl-subtitle">'+esc(caption)+'</caption><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const chips=(title,values,mark=()=>false)=>'<p class="vl-subtitle">'+esc(title)+'</p><div class="vl-flow">'+(values.length?values.map((v,i)=>'<span class="'+(mark(v,i)?'vl-active':'')+'">'+esc(v)+'</span>').join(''):'<em>Empty</em>')+'</div>';
const boxes=(title,items)=>'<p class="vl-subtitle">'+esc(title)+'</p><div class="vl-frame-grid">'+items.map(([k,v,on])=>'<div class="vl-frame'+(on?' vl-hit':'')+'"><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join('')+'</div>';
function arraySteps(r,c,base,size,i,j,mode){
 r=int(r,1,5,'Rows');c=int(c,1,6,'Columns');base=int(base,0,10000,'Base byte address');size=int(size,1,8,'Bytes per element');i=int(i,0,r-1,'Row index');j=int(j,0,c-1,'Column index');
 if(!['row','col'].includes(mode))throw Error('Choose storage order.');
 const offset=(a,b)=>mode==='row'?a*c+b:b*r+a;
 const cells=Array.from({length:r},(_,a)=>Array.from({length:c},(_,b)=>({row:a,col:b,offset:offset(a,b),address:base+size*offset(a,b)}))).flat();
 const off=offset(i,j),bytes=size*off,address=base+bytes;
 const common={r,c,base,size,i,j,mode,cells,off,bytes,address};
 return [{...common,stage:0,message:'Start at byte address '+base+'; each element takes '+size+' bytes.'},
 {...common,stage:1,message:mode==='row'?'Skip '+i+' whole rows of '+c+' elements then '+j+' columns: offset = '+off+'.':'Skip '+j+' whole columns of '+r+' elements then '+i+' rows: offset = '+off+'.'},
 {...common,stage:2,message:'Multiply element offset '+off+' by '+size+' bytes = '+bytes+' byte offset.'},
 {...common,stage:3,message:'Add the base address: '+base+' + '+bytes+' = '+address+'.'}];
}
function linkedSteps(initial,opsText){
 const xs=list(initial,-99,99,10,'List key',true),tokens=String(opsText).split(',');
 if(tokens.length>12)throw Error('At most 12 operations.');
 const ops=tokens.map(t=>{t=t.trim();if(t==='reverse')return {type:t};const m=t.match(/^(push|delete):\s*(-?\d+)$/);if(!m)throw Error('Use push:5, delete:5 or reverse.');return {type:m[1],value:int(m[2],-99,99,'Key')}});
 let seq=xs.map((v,i)=>({id:i+1,value:v})),nextId=seq.length+1,steps=[],action='start';
 const snap=(message,active=null,index=-1)=>steps.push({action,message,active,index,nodes:seq.map((n,i)=>({...n,next:seq[i+1]?.id??null})),ops:ops.map(o=>({...o}))});
 snap('Read the head pointer. Follow next pointers until NULL.');
 for(const [index,o] of ops.entries()){
  if(o.type==='push'){if(seq.length>=14){action='full';snap('Teaching capacity reached; insertion rejected.',null,index);continue;}const n={id:nextId++,value:o.value};seq.unshift(n);action='push';snap('Allocate node N'+n.id+'. Point its next to the previous head, then make it the head.',n.id,index);}
  else if(o.type==='delete'){const at=seq.findIndex(n=>n.value===o.value);if(at<0){action='absent';snap('No node contains '+o.value+'; list unchanged.',null,index);continue;}const [n]=seq.splice(at,1);action='delete';snap('Detach the first matching node N'+n.id+' by redirecting its predecessor (or head) to its successor. Then release the node.',null,index);}
  else{seq.reverse();action='reverse';snap('Reverse every link and update the head. This snapshot shows the final reversed chain; an implementation saves next before changing it.',seq[0]?.id??null,index);}
 }return steps;
}
function bstSteps(text){
 const values=list(text,-99,99,12,'BST key'),nodes=new Map(),steps=[];
 let root=null,ignored=0;
 const orders=()=>{const o={preorder:[],inorder:[],postorder:[]};const visit=v=>{if(v===null)return;const n=nodes.get(v);o.preorder.push(v);visit(n.left);o.inorder.push(v);visit(n.right);o.postorder.push(v)};visit(root);return o};
 const snap=(action,message,active=null,key=null)=>steps.push({action,message,active,key,root,count:nodes.size,ignored,nodes:[...nodes.values()].map(n=>({...n})),orders:orders()});
 snap('start','An empty BST starts with a NULL root.');
 for(const key of values){
  if(root===null){root=key;nodes.set(key,{value:key,left:null,right:null});snap('insert','Insert '+key+' as the root.',key,key);continue;}
  let cursor=root;
  while(true){const n=nodes.get(cursor);if(key===cursor){ignored++;snap('duplicate','Key '+key+' already exists; this model stores distinct keys.',cursor,key);break;}
   const side=key<cursor?'left':'right';
   snap('compare','Compare '+key+' with '+cursor+'; go '+side+'.',cursor,key);
   if(n[side]===null){n[side]=key;nodes.set(key,{value:key,left:null,right:null});snap('insert','Insert '+key+' as the '+side+' child of '+cursor+'.',key,key);break;}cursor=n[side];
  }
 }
 snap('done','All insertions complete. The traversal sequences use the same tree: root-left-right, left-root-right, or left-right-root.');
 return steps;
}
function heapSteps(text){
 const a=list(text,-99,99,12,'Heap key'),heap=[],steps=[];
 const snap=(action,message,active=null)=>steps.push({action,message,active,heap:[...heap]});
 snap('start','Start with an empty max-heap.');
 for(const key of a){heap.push(key);let i=heap.length-1;snap('append','Append '+key+' at index '+i+' to preserve the complete-tree shape.',i);
  while(i>0){const p=Math.floor((i-1)/2);if(heap[p]>=heap[i])break;const x=heap[i],y=heap[p];[heap[i],heap[p]]=[heap[p],heap[i]];i=p;snap('swap',x+' > parent '+y+': swap them and continue upward.',i);}
  snap('settled','The new key is settled; every parent is at least as large as its children.',i);
 }return steps;
}
function hashSteps(text,size){
 const values=list(text,-99,99,16,'Hash key');size=int(size,3,11,'Table size');
 const slots=Array(size).fill(null),steps=[];let count=0,rejected=0,duplicates=0,probes=0;
 const snap=(action,message,key=null,index=null)=>steps.push({action,message,key,index,size,slots:[...slots],count,rejected,duplicates,probes});
 snap('start','Empty table. Hash each key to a home slot; this model inserts distinct keys only.');
 for(const key of values){const h=((key%size)+size)%size;let inserted=false;
  for(let k=0;k<size;k++){const index=(h+k)%size;probes++;
   if(slots[index]===null){slots[index]=key;count++;snap('insert','Probe '+index+' is vacant; insert '+key+'.',key,index);inserted=true;break;}
   if(slots[index]===key){duplicates++;snap('duplicate','Probe '+index+' already contains '+key+'; ignore duplicate.',key,index);inserted=true;break;}
   snap('collision','Probe '+index+' holds '+slots[index]+', not '+key+'. Advance one slot modulo '+size+'.',key,index);
  }
  if(!inserted){rejected++;snap('full','All '+size+' slots probed; the table is full. Reject '+key+'.',key,null);}
 }return steps;
}
function mergeSteps(text){
 const a=list(text,-99,99,12,'Sort key').map((value,original)=>({value,original})),steps=[];let comparisons=0;
 const snap=(action,message,width=0,lo=0,hi=0,run=[])=>steps.push({action,message,width,lo,hi,run:run.map(x=>({...x})),a:a.map(x=>({...x})),comparisons});
 snap('start','Each single-element run is already sorted.');
 for(let width=1;width<a.length;width*=2){
  for(let lo=0;lo<a.length;lo+=2*width){const mid=Math.min(lo+width,a.length),hi=Math.min(lo+2*width,a.length);if(mid===hi)continue;
   let i=lo,j=mid;const run=[];
   snap('split','Merge sorted runs ['+lo+','+mid+') and ['+mid+','+hi+').',width,lo,hi,run);
   while(i<mid||j<hi){let left;if(i===mid)left=false;else if(j===hi)left=true;else{comparisons++;left=a[i].value<=a[j].value;}
    const chosen=a[left?i++:j++];run.push(chosen);snap('take','Take '+chosen.value+' from '+(left?'left':'right')+' run. On equality choose left.',width,lo,hi,run);
   }
   a.splice(lo,run.length,...run);snap('merge','Write the merged sorted run back into the array.',width,lo,hi,run);
  }
 }
 snap('done','All runs are merged into one sorted array. Equal keys retain original order.');
 return steps;
}
function knapsackSteps(wText,vText,cap){
 const w=list(wText,1,10,5,'Item weight'),v=list(vText,0,30,5,'Item value');if(w.length!==v.length)throw Error('Weights and values must have equal length.');
 cap=int(cap,0,12,'Capacity');const dp=Array.from({length:w.length+1},(_,i)=>Array(cap+1).fill(i===0?0:null)),steps=[];
 const snap=(message,i,j,skip=null,take=null)=>steps.push({message,i,j,w:[...w],v:[...v],cap,skip,take,dp:dp.map(r=>[...r])});
 snap('Base row: with no items, every capacity yields value 0.',0,0);
 for(let i=1;i<=w.length;i++)for(let j=0;j<=cap;j++){
  const skip=dp[i-1][j],take=j<w[i-1]?null:v[i-1]+dp[i-1][j-w[i-1]];dp[i][j]=take===null?skip:Math.max(skip,take);
  snap('Item '+i+', capacity '+j+': skip = '+skip+(take===null?'; item does not fit.':'; take once = '+take+'.')+' Best = '+dp[i][j]+'.',i,j,skip,take);
 }return steps;
}
function edgesFrom(text,weighted){
 const tokens=String(text).split(',');if(tokens.length>14)throw Error('At most 14 edges.');
 const seen=new Set(),edges=tokens.map(t=>{const m=t.trim().match(weighted?/^([A-F])-([A-F]):(-?\d{1,2})$/i:/^([A-F])-([A-F])$/i);if(!m)throw Error(weighted?'Use A-B:4, B-C:2 format with labels A–F and integer weights −99 to 99.':'Use A-B, B-C format with labels A–F.');
  const [a,b]=m.slice(1,3).map(x=>x.toUpperCase()).sort(),k=a+b;if(a===b||seen.has(k))throw Error('Distinct endpoints and no duplicate undirected edge.');seen.add(k);return [a,b,...(weighted?[Number(m[3])]:[])]});
 return {edges,nodes:[...new Set(edges.flatMap(e=>e.slice(0,2)))].sort()};
}
function mstSteps(text){
 const {edges,nodes}=edgesFrom(text,true),sorted=[...edges].sort((a,b)=>a[2]-b[2]||(a[0]+a[1]).localeCompare(b[0]+b[1])),groups=Object.fromEntries(nodes.map(n=>[n,n])),chosen=[],steps=[];let cost=0;
 const snap=(message,active=null,action='start')=>steps.push({message,active,action,nodes:[...nodes],edges:sorted.map(e=>[...e]),chosen:chosen.map(e=>[...e]),groups:{...groups},cost,components:new Set(Object.values(groups)).size});
 snap('Sort edges by increasing weight (ties by endpoint labels). Each vertex initially forms its own component.');
 for(const [a,b,w] of sorted){if(groups[a]===groups[b]){snap('Reject '+a+'–'+b+'; its endpoints are already connected, so a cycle would form.',[a,b,w],'reject');continue;}
  const from=groups[b],to=groups[a];for(const n of nodes)if(groups[n]===from)groups[n]=to;
  chosen.push([a,b,w]);cost+=w;snap('Accept '+a+'–'+b+' ('+w+'); merge their components and update total weight.',[a,b,w],'accept');
 }
 snap(new Set(Object.values(groups)).size===1?'One connected component: the accepted edges form an MST.':'The graph is disconnected: the accepted edges form a minimum spanning forest.',null,'done');
 return steps;
}
function graphRepSteps(text){
 const {nodes,edges}=edgesFrom(text,false),matrix=nodes.map(()=>nodes.map(()=>0)),steps=[],added=[];
 const snap=(message,active=null)=>steps.push({message,active,nodes:[...nodes],matrix:matrix.map(r=>[...r]),edges:added.map(e=>[...e]),adj:nodes.map((n,i)=>[n,nodes.filter((m,j)=>matrix[i][j])])});
 snap('Initialize the adjacency matrix with zeros and empty adjacency lists.');
 for(const [a,b] of edges){const i=nodes.indexOf(a),j=nodes.indexOf(b);matrix[i][j]=matrix[j][i]=1;added.push([a,b]);snap('Insert undirected edge '+a+'–'+b+': write both symmetric matrix cells and add each endpoint to the other’s adjacency list.',[a,b]);}return steps;
}
const source='Original worked teaching model; official GATE 2027 syllabus topic, see https://gate2027.iitm.ac.in/exam_papers_and_syllabus. Not an official PYQ.';
const simulations=[
{id:'array-address',title:'Array address calculation',track:'CS',icon:'▦',accent:'blue',descr:'Find byte offsets in packed arrays.',intro:'Compare the same logical 2D array under row-major and column-major memory layouts.',controls:()=>num('Rows','vl-arr-r',3,1,5)+num('Columns','vl-arr-c',4,1,6)+num('Base byte address','vl-arr-base',1000,0,10000)+num('Bytes per element','vl-arr-size',4,1,8)+num('Target row (0-based)','vl-arr-i',1,0,4)+num('Target column (0-based)','vl-arr-j',2,0,5)+select('Layout','vl-arr-order',[['row','Row-major (C)'],['col','Column-major']],'row'),build:g=>arraySteps(g('vl-arr-r'),g('vl-arr-c'),g('vl-arr-base'),g('vl-arr-size'),g('vl-arr-i'),g('vl-arr-j'),g('vl-arr-order')),draw:s=>({html:table(['Row',...Array.from({length:s.c},(_,i)=>'Col '+i)],Array.from({length:s.r},(_,i)=>['Row '+i,...s.cells.filter(x=>x.row===i).map(x=>(x.row===s.i&&x.col===s.j?'Target: ':'')+(s.stage>=3?x.address:'A['+x.row+']['+x.col+']'))]),'Logical array (target cell labelled)')+chips('Packed memory order',s.cells.slice().sort((a,b)=>a.offset-b.offset).map(x=>'['+x.row+','+x.col+']'),(v,i)=>s.stage>0&&i===s.off),metrics:metric('Element offset',s.stage>=1?s.off:'—')+metric('Byte offset',s.stage>=2?s.bytes:'—')+metric('Address',s.stage>=3?s.address:'—')}),learn:'C stores true rectangular arrays in row-major order. Base + byte offset computes an address; it does not read the value stored there.'},
{id:'linked-list-ops',title:'Singly linked list operations',track:'CS + DA',icon:'↔',accent:'green',descr:'Relink nodes, not array positions.',intro:'Track stable node identities, first-match deletion, front insertion and reverse.',controls:()=>field('Starting keys','vl-links-values','3,8,3')+field('Operations','vl-links-ops','push:9,delete:3,reverse,push:2,delete:99'),build:g=>linkedSteps(g('vl-links-values'),g('vl-links-ops')),draw:s=>({html:chips('Head → next → NULL',[...s.nodes.map(n=>'N'+n.id+': '+n.value),'NULL'],(v,i)=>s.nodes[i]?.id===s.active)+table(['Node','Value','Next'],s.nodes.map(n=>['N'+n.id,n.value,n.next===null?'NULL':'N'+n.next]),'Pointers after this operation'),metrics:metric('Head',s.nodes.length?'N'+s.nodes[0].id:'NULL')+metric('Node count',s.nodes.length)+metric('Action',s.action)}),learn:'Changing a pointer changes connectivity, not the values of all other nodes. Deletion before deallocation must preserve the remaining chain.'},
{id:'bst-traversals',title:'BST insertion & traversals',track:'CS + DA',icon:'⋔',accent:'green',descr:'See comparisons and traversal order.',intro:'Build an unbalanced BST of distinct keys and inspect its three traversal orders at each step.',controls:()=>field('Keys (up to 12)','vl-bst-values','8,3,10,1,6,14,4,7,13,6'),build:g=>bstSteps(g('vl-bst-values')),draw:s=>({html:treeSVG(s.nodes,s.root,s.orders.inorder,s.active)+table(['Node','Left','Right'],s.nodes.map(n=>[n.value,n.left??'—',n.right??'—']),'Child references')+chips('Preorder',s.orders.preorder)+chips('Inorder',s.orders.inorder)+chips('Postorder',s.orders.postorder),metrics:metric('Root',s.root??'—')+metric('Distinct keys',s.count)+metric('Duplicates ignored',s.ignored)}),learn:'The BST invariant orders entire subtrees. Inorder returns sorted distinct keys; tree traversal is Θ(n).'},
{id:'heap-insert',title:'Max-heap insertion',track:'CS',icon:'△',accent:'orange',descr:'Restore parent-child ordering.',intro:'Append to the complete binary tree then bubble the key upward until max-heap order is restored.',controls:()=>field('Insertion keys','vl-heap-vals','4,7,2,3,9,9'),build:g=>heapSteps(g('vl-heap-vals')),draw:s=>({html:heapSVG(s.heap,s.active)+boxes('Zero-based array',s.heap.map((v,i)=>['i = '+i,v,i===s.active])),metrics:metric('Keys',s.heap.length)+metric('Root',s.heap[0]??'—')+metric('Phase',s.action)}),learn:'A heap is a complete binary tree, not a BST. Parent ≥ children in a max-heap; no sorted guarantee between siblings.'},
{id:'hash-probing',title:'Hashing · linear probing',track:'CS + DA',icon:'#',accent:'blue',descr:'Resolve collisions and wrap around.',intro:'Follow the probe sequence for insertion into a bounded open-addressed hash table.',controls:()=>field('Keys','vl-hash-keys','-1,4,9,4,14,19,24')+num('Table size','vl-hash-size',5,3,11),build:g=>hashSteps(g('vl-hash-keys'),g('vl-hash-size')),draw:s=>({html:boxes('Hash slots',s.slots.map((v,i)=>['Slot '+i,v??'Empty',i===s.index]))+chips('Probe',[s.key??'—',s.index??'—']),metrics:metric('Occupied',s.count+'/'+s.size)+metric('Probes',s.probes)+metric('Rejected',s.rejected)}),learn:'Modulo wrapping gives a finite N-probe bound. Linear probing suffers from primary clustering near full tables.'},
{id:'merge-runs',title:'Merge sort · merging runs',track:'CS + DA',icon:'⇆',accent:'blue',descr:'Combine sorted runs stably.',intro:'Use bottom-up divide-and-conquer merge sort and track equal-key identities.',controls:()=>field('Keys (up to 12)','vl-merge-keys','4,2,9,1,4,2'),build:g=>mergeSteps(g('vl-merge-keys')),draw:s=>({html:chips('Array (key@original index)',s.a.map(x=>x.value+'@'+x.original),(v,i)=>s.action!=='done'&&i>=s.lo&&i<s.hi)+chips('Temporary output run',s.run.map(x=>x.value+'@'+x.original)),metrics:metric('Run width',s.width)+metric('Key comparisons',s.comparisons)+metric('Phase',s.action)}),learn:'Merging consumes each input head at most once per pass. Choosing the left record first on equality preserves original order.'},
{id:'knapsack-table',title:'0/1 knapsack DP',track:'CS',icon:'▤',accent:'orange',descr:'Derive an optimum from smaller states.',intro:'Fill a table of optimal values using the first i items at capacity j.',controls:()=>field('Weights (positive)','vl-ks-w','2,3,4,5')+field('Values (nonnegative)','vl-ks-v','3,4,5,8')+num('Capacity','vl-ks-cap',7,0,12),build:g=>knapsackSteps(g('vl-ks-w'),g('vl-ks-v'),g('vl-ks-cap')),draw:s=>({html:table(['Items i',...Array.from({length:s.cap+1},(_,i)=>String(i))],s.dp.map((row,i)=>[i===0?'0':i+' (w='+s.w[i-1]+', v='+s.v[i-1]+')',...row.map((x,j)=>(i===s.i&&j===s.j?'→ ':'')+(x??'—'))]),'Maximum value at each capacity j')+chips('Candidates',[s.skip??'—',s.take??'Does not fit'],()=>false),metrics:metric('Row i',s.i)+metric('Capacity j',s.j)+metric('Current optimum',s.dp[s.i][s.j]??'—')}),learn:'Choosing from previous row prevents reuse of the same item. Complexity Θ(nW) time and table space, pseudo-polynomial in capacity.'},
{id:'kruskal-forest',title:'Kruskal minimum spanning tree',track:'CS',icon:'◇',accent:'green',descr:'Select light edges without cycles.',intro:'Find a minimum spanning tree, or forest when disconnected, in a small weighted undirected graph.',controls:()=>field('Weighted edges (A-B:weight)','vl-mst-edges','A-B:1,B-C:2,A-C:3,C-D:4,A-D:7'),build:g=>mstSteps(g('vl-mst-edges')),draw:s=>({html:graphSVG(s.nodes,s.edges,s.chosen,s.active)+table(['Edge','Weight','Selected'],s.edges.map(e=>[e[0]+'–'+e[1],e[2],s.chosen.some(x=>x[0]===e[0]&&x[1]===e[1])?'Yes':'No']),'Sorted edges')+chips('Components',Object.entries(s.groups).map(([v,g])=>v+' → '+g)),metrics:metric('Selected edges',s.chosen.length)+metric('Total weight',s.cost)+metric('Components',s.components)}),learn:'Kruskal applies the cut property: a lightest crossing edge can be included in some MST. Reject edges that join vertices already connected.'},
{id:'graph-representation',title:'Graph · matrix & list',track:'CS + DA',icon:'◎',accent:'green',descr:'See two equivalent representations.',intro:'Insert edges and compare adjacency matrices and lists for a small simple undirected graph.',controls:()=>field('Edges (A-B format)','vl-rep-edges','A-B,B-C,A-C'),build:g=>graphRepSteps(g('vl-rep-edges')),draw:s=>({html:graphSVG(s.nodes,s.edges,s.edges,s.active)+table(['Vertex',...s.nodes],s.matrix.map((r,i)=>[s.nodes[i],...r]),'Adjacency matrix')+table(['Vertex','Neighbors'],s.adj.map(([v,ns])=>[v,ns.join(', ')||'None']),'Adjacency lists'),metrics:metric('Vertices',s.nodes.length)+metric('Edges',s.edges.length)+metric('Degree sum',2*s.edges.length)}),learn:'A simple undirected graph stores each edge twice in adjacency lists and symmetric matrix entries. Matrix storage Θ(V²), list storage Θ(V+E).'}
];
function treeSVG(nodes,root,order,active){
 if(root===null)return '<p class="vl-subtitle">Empty tree: root is NULL.</p>';
 const coords=new Map(),byKey=new Map(nodes.map(n=>[n.value,n]));let max=0;
 const walk=(v,d)=>{if(v===null)return;coords.set(v,[35+order.indexOf(v)*56,30+d*55]);max=Math.max(max,d);const n=byKey.get(v);walk(n.left,d+1);walk(n.right,d+1)};walk(root,0);
 const lines=nodes.flatMap(n=>[n.left,n.right].filter(v=>v!==null).map(v=>{const [x,y]=coords.get(n.value),[a,b]=coords.get(v);return '<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="var(--muted)" stroke-width="2"/>'})).join('');
 return '<svg viewBox="0 0 '+Math.max(120,70+(nodes.length-1)*56)+' '+(65+max*55)+'" role="img" aria-label="Binary search tree. Child references and traversal sequences follow." style="width:100%;height:auto;max-height:470px">'+lines+nodes.map(n=>nodeSVG(coords.get(n.value),n.value,n.value===active)).join('')+'</svg>';
}
function nodeSVG([x,y],label,on){
 return '<circle cx="'+x+'" cy="'+y+'" r="21" fill="var(--surface)" stroke="var('+(on?'--orange':'--muted')+')" stroke-width="'+(on?4:2)+'"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" fill="var(--text)" font-size="14" font-weight="700">'+esc(label)+'</text>';
}
function heapSVG(heap,active){
 if(!heap.length)return '<p class="vl-subtitle">Empty heap.</p>';const depth=Math.floor(Math.log2(heap.length)),width=720;
 const coords=heap.map((v,i)=>{const l=Math.floor(Math.log2(i+1)),k=i-(2**l-1);return [width*(k+.5)/2**l,30+l*65]});
 return '<svg viewBox="0 0 '+width+' '+(65+depth*65)+'" role="img" aria-label="Max-heap tree; the equivalent indexed array follows." style="width:100%;height:auto;max-height:300px">'+coords.slice(1).map(([x,y],k)=>{const [a,b]=coords[Math.floor(k/2)];return '<line x1="'+a+'" y1="'+b+'" x2="'+x+'" y2="'+y+'" stroke="var(--muted)" stroke-width="2"/>'}).join('')+heap.map((v,i)=>nodeSVG(coords[i],v,i===active)).join('')+'</svg>';
}
function graphSVG(nodes,edges,chosen,active){
 const coords=Object.fromEntries(nodes.map((n,i)=>[n,[210+140*Math.cos(-Math.PI/2+i*2*Math.PI/nodes.length),160+125*Math.sin(-Math.PI/2+i*2*Math.PI/nodes.length)]]));
 const matching=(e,x)=>x&&e[0]===x[0]&&e[1]===x[1];
 return '<svg viewBox="0 0 420 325" role="img" aria-label="Undirected graph with labelled vertices; the edge or adjacency table follows." style="width:100%;height:auto;max-height:320px">'+edges.map(e=>{const [x,y]=coords[e[0]],[a,b]=coords[e[1]],selected=chosen.some(z=>matching(e,z)),now=matching(e,active);return '<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="var('+(now?'--orange':selected?'--green':'--muted')+')" stroke-width="'+(now||selected?4:1.5)+'"'+(!selected&&!now?' stroke-dasharray="5 3"':'')+'/>'+(e.length===3?'<text x="'+((x+a)/2)+'" y="'+((y+b)/2-5)+'" text-anchor="middle" font-size="14" font-weight="700" fill="var(--text)" stroke="var(--surface)" stroke-width="4" paint-order="stroke">'+e[2]+'</text>':'')}).join('')+nodes.map(n=>nodeSVG(coords[n],n,active?.includes(n))).join('')+'</svg>';
}
const r=(id,paper,subject,topic,lab,title,intro,why,example,question,answer,trap,math,pseudocode,studio)=>({id,paper,subject,topic,lab,title,intro,why,example,question:'Original GATE-style '+question,answer,trap,math,pseudocode,studio,source});
const records=[
r('cs-array-address','CS','cs-ds','arrays','array-address','CS · Array addressing and contiguous memory',
'A rectangular array stores equal-size elements consecutively. Its logical coordinates (row, column) are not a byte address: first turn them into a linear index, then multiply by the element size. C true arrays use row-major order.',
'For R rows and C columns, a row-major traversal stores C items from each complete row before the next row. Therefore row i skips iC items, then column j adds j. Column-major instead skips jR items. The address is computed directly in constant time; it does not require visiting earlier elements.',
'For a 3×4 int array with base 1000 and four-byte elements, A[1][2] has row-major element offset 1×4+2=6 and byte address 1024. In column-major the element offset is 2×3+1=7 and address 1028.',
'NAT: A 5×6 array with two-byte elements starts at byte 300. With zero-based row-major indexing, what address stores A[3][4]?','344. Offset 3×6+4=22 elements; multiply by 2 then add 300.',
'Do not use the row count as row-major stride. Address, byte offset and value at that address are different; a jagged pointer-to-pointer array need not be contiguous.',
'Row-major: B + w(iC+j); column-major: B + w(jR+i). Zero-based indices, packed equal-size elements.',
'assert 0≤i<R and 0≤j<C\noffset = i*C+j (row-major)\nreturn B + w*offset','transpose'),
r('cs-pointer-array','CS','cs-ds','c','array-address','CS · Pointer arithmetic with a C array',
'In C, an array element address is a typed pointer. Adding k to an element pointer advances k elements rather than k bytes; a rectangular C array groups elements by row.',
'Within a C array, p+k corresponds to advancing k positions of the pointed-to type. A pointer to a row has a stride equal to the entire row size. That explains why indexing A[i][j] uses row skip then column skip. Pointer arithmetic must stay within the same array or one past its end; dereferencing one-past is invalid.',
'A true C int A[3][4] with base 1000 and sizeof(int)=4 has A+1 pointing to its second row at 1016. &A[1][2] is 1016+8=1024. The simulator also offers a comparison layout, not C storage.',
'MCQ: Assume int occupies 4 bytes. What byte distance separates &A[2][0] from &A[1][0] for int A[3][4]? A 4; B 12; C 16; D 32.','C. A row contains four ints, so moving to the next row advances 16 bytes.',
'Do not treat an int pointer and a pointer to an array row as interchangeable. sizeof(int) is implementation-dependent; this model asks for explicit element bytes.',
'&A[i][j] corresponds to byte address B+w(iC+j), for valid indices of packed C arrays.',
'locate row i (skip i whole rows)\nlocate element j inside that row\naddress = row_start + j*element_bytes','transpose'),
r('cs-linked-pointers','CS','cs-ds','linked','linked-list-ops','CS · Singly linked list pointer updates',
'A linked list is a chain of nodes; each node contains a value and a next pointer. The head is the first reachable node; NULL ends the chain. Node identity is distinct from data.',
'Front insertion links a new node to the old head, then replaces the head. First-match deletion finds a node and redirects its predecessor before releasing it, or updates head for deletion of the first node. Reverse saves the next pointer before redirecting it backward. Insertion at head Θ(1); searching/deleting by value and reverse Θ(n).',
'Starting N1:3→N2:8→N3:3, push 9 as N4, delete the first 3 (N1), then reverse. Chain becomes N3:3→N2:8→N4:9. Duplicate value 3 does not imply duplicate identity.',
'MCQ: In an ordinary singly linked list, what operation is Θ(1) given only its head and a new node? A find maximum; B insert at front; C access kth node; D reverse.','B. The new node links directly to the old head; no traversal is necessary.',
'Do not release a node before saving its successor or assume a pointer to the next node can find its predecessor. The reverse visualization shows after-operation snapshots, not per-pointer transient intermediate states.',
'head = first node or NULL; each reachable node has exactly one successor or NULL.',
'reverse: prev=NULL; cur=head\nwhile cur≠NULL: save=cur.next; cur.next=prev; prev=cur; cur=save\nhead=prev','listops'),
r('da-linked-pointers','DA','da-ds','linked','linked-list-ops','DA · Linked nodes and reference identity',
'Linked nodes can represent an ordered data sequence even if the objects are not adjacent in storage. A Python node object carries a value and reference to another object, or None.',
'Updating a reference reroutes the chain without shifting subsequent objects. Front insertion is one link update plus a head update. Searching requires walking the links. Reversal visits each node once and retains a temporary reference to avoid losing the remaining chain. Python object lifetime differs from explicit C free; the teaching model shows reachability, not actual allocation.',
'Start with object IDs N1:3, N2:8, N3:3. Prepend 9 (N4), remove the first 3, reverse: N3:3, N2:8, N4:9 remain reachable.',
'NAT: A singly linked chain has 10 nodes. How many next-reference hops are needed from the head to reach the final node?','9. The head is node 1; each of nine links reaches one subsequent node.',
'A Python list is a dynamic array, not this node-based list. Identity and equal values are different. Never confuse a symbolic node ID with a real memory address.',
'Access by position k (zero-based) requires k next hops; prepend is Θ(1), reverse Θ(n).',
'walk from head until matching key\nredirect predecessor.next or head to matching.next\nretain only the remaining reachable chain','listops'),
r('cs-tree-orders','CS','cs-ds','trees','bst-traversals','CS · Binary tree traversals',
'A binary tree node has at most two children. Traversal is a rule for visiting every node exactly once. Preorder visits root before children, inorder between children, postorder after children.',
'Each recursive call handles a subtree and returns after visiting its children in a specified order. The empty subtree contributes no visits, so induction shows every nonempty subtree visits its root exactly once and each child subtree exactly once. Traversal time Θ(n), call stack O(h) for height h. This resource constructs a BST to provide a controllable concrete tree; the traversal rules also apply to any binary tree.',
'Insert 8,3,10,1,6: preorder 8,3,1,6,10; inorder 1,3,6,8,10; postorder 1,6,3,10,8. Note that inorder is sorted only because this constructed tree obeys the BST ordering.',
'NAT: A root has a left subtree with 5 nodes and a right subtree with 3. At what one-based position does the root occur in inorder?','6. All 5 left-subtree nodes are visited before the root.',
'Do not assume every binary tree is a search tree. A skewed tree has height proportional to its size.',
'Preorder: root–left–right. Inorder: left–root–right. Postorder: left–right–root.',
'inorder(node):\n  if node is NULL: return\n  inorder(node.left)\n  visit(node)\n  inorder(node.right)','traversals'),
r('cs-bst-build','CS','cs-ds','bst','bst-traversals','CS · BST ordering and insertion',
'A binary search tree maintains a strict ordering: every key in the left subtree is less than the node key and every right-subtree key is greater. This model ignores duplicate keys.',
'Compare the inserted key with a node. The ordering invariant rules out the other subtree, so continue on one path until a null child is reached. Placing the value there preserves every ancestor constraint. An inorder traversal is sorted by the same ordering invariant. Search and insertion cost O(h), not guaranteed logarithmic without balancing.',
'Insert 8,3,10,6: 6 goes left of 8 then right of 3. Inorder is 3,6,8,10. Insert 3 again; it is ignored. Sorted insertion 1,2,3 forms a chain.',
'MCQ: Inserting distinct increasing keys into an initially empty unbalanced BST produces: A complete tree; B one right-child chain; C one left-child chain; D balanced tree.','B. Every new key exceeds every existing key, following right pointers to one empty link.',
'A local parent-child comparison alone does not prove the global ordering invariant. This resource excludes deletion and rebalancing and does not imply all operations cost O(log n).',
'Insertion/search O(h), worst O(n); inorder Θ(n).',
'if empty: create root\nelse compare key with current node\n  smaller: descend left; larger: descend right\n  equal: ignore\nattach at the first empty child','bst'),
r('da-tree-trace','DA','da-ds','trees','bst-traversals','DA · Tree structure and ordered traversal',
'A tree stores parent-child relationships. A binary tree uses at most two children; in a BST every node also partitions distinct keys into a smaller and a larger group.',
'Trees support hierarchical data. Depth-first traversal orders visit root, left and right subtrees in different sequences. A BST’s inorder visits each smaller key before its root and each larger key afterwards, enabling sorted enumeration. Python recursion relies on base case None; each nonempty call visits one root and both children. Complexity is Θ(n) visits and O(h) stack.',
'Insert 8,3,10,1,6: preorder 8,3,1,6,10; inorder 1,3,6,8,10; postorder 1,6,3,10,8. The three outputs describe identical node identities in three traversal orders.',
'MCQ: Which traversal of a BST yields ordered distinct keys? A preorder; B inorder; C postorder; D arbitrary breadth first.','B. Recursively visit the entire smaller subtree, then its root, then larger subtree.',
'Do not confuse this BST construction with a decision tree or a general binary tree. Worst-case BST height can be n, unlike a balanced search tree.',
'Traversal visits n nodes: Θ(n); insertion O(h).',
'def visit(node):\n  if node is None: return\n  visit(node.left); emit(node.key); visit(node.right)','traversals'),
r('cs-heap-push','CS','cs-ds','heap','heap-insert','CS · Complete binary tree and heap invariant',
'A max-heap is a complete binary tree whose each parent is at least as large as its children. A zero-based array stores its levels from left to right in contiguous positions.',
'Appending at the end preserves completeness. Only the newly appended key can violate the parent relation. Exchanging it with a smaller parent restores the relation below it; repetition follows one path and eventually stops at the root or a parent at least as large. The height is floor(log₂n), giving worst-case O(log n) insertion. The heap is not globally sorted.',
'Insert 4,7,2,3,9,9. After the second insertion 7 is root. Later 9 rises via swaps; duplicate maximum values remain valid. Array indices show the same tree, not a separate copy.',
'NAT: In a zero-based heap array, at which index is the parent of node 11?','5. floor((11−1)/2)=5.',
'Do not use the one-based parent formula on a zero-based array. A max-heap is not a binary search tree; ordering of siblings is unspecified. This engine shows incremental insertion, not bottom-up heapify or extraction.',
'parent(i)=floor((i−1)/2) for i>0; children 2i+1,2i+2; insert O(log n).',
'append key; i=last index\nwhile i>0 and a[parent(i)]<a[i]:\n  swap(a[parent(i)],a[i]); i=parent(i)\nreturn heap','heap'),
r('cs-hash-linear','CS','cs-alg','hash','hash-probing','CS · Open addressing and collision resolution',
'A hash table maps a key to an array slot. Distinct keys can have the same home slot, so an open-addressed table probes alternative slots. This model uses linear probing and no deletion.',
'For table size m, compute a normalized modulo h(k), then probe (h(k)+i) mod m for i=0…m−1. A vacant slot admits insertion; matching key detects a duplicate. At most m distinct positions are visited, so a full-table probe terminates. Clustered occupied slots produce long searches, especially at high load factor.',
'With m=5, −1 hashes to 4, as do 4 and 9. Insert −1 at 4, then 4 probes 4→0, then 9 probes 4→0→1. A second 4 stops at slot 0. If every slot is occupied by another key, reject insertion.',
'NAT: In a size-7 table, slots 3 and 4 are occupied by other keys. Where does a new distinct key with home slot 3 go if slot 5 is empty?','5. Linear probing visits 3,4,5 and stops at the first vacant slot.',
'Modulo must normalize negative keys. This model has no deletion; real deletion with linear probing generally needs tombstones or correct reorganization. Hash-table operations are not always O(1).',
'h(k)=((k mod m)+m) mod m; probe i=(h(k)+i) mod m; load α=n/m.',
'for i=0..m−1:\n  j=(h(key)+i) mod m\n  if vacant: insert; return\n  if equal: return duplicate\nreturn full','probing'),
r('da-hash-linear','DA','da-ds','hash','hash-probing','DA · Hash tables and lookup cost',
'Hash-based data structures assign keys to table positions to avoid scanning every record. In this simple demonstrator, distinct integer keys are stored in a small explicit table using linear probing.',
'The hash function supplies a starting position but not necessarily a unique destination. A collision moves the probe to another slot; equality identifies an existing key. The occupancy fraction affects collisions, so high load increases probe counts. Real Python dictionaries are more sophisticated: this is an explanatory model, not a claim about the exact CPython layout.',
'In a table of size 5, keys 4,9,14 all start at slot 4. With an initially empty table, they occupy 4,0,1 after 1,2,3 probes respectively. The wraparound is ordinary arithmetic modulo 5.',
'MCQ: What does a collision mean? A keys have equal values; B different keys map to the same home slot; C the table must be full; D every key exists twice.','B. Different values can have the same hash or modulo-mapped home position.',
'Do not claim collision-free hashing or guaranteed constant worst-case time. Python dicts and sets are abstractions; their implementation need not match this toy probing table.',
'Load factor = occupied slots / total slots; at most m probes here.',
'compute home slot\nwhile slot occupied by another key and fewer than m probes: advance modulo m\ninsert if vacant; otherwise duplicate or full','probing'),
r('cs-merge-dc','CS','cs-alg','dc','merge-runs','CS · Divide-and-conquer merge sort',
'Merge sort breaks sorting into sorted subproblems, then merges their runs. The bottom-up variant shown starts with singletons and repeatedly doubles the run width rather than recursively splitting.',
'Two sorted runs can be merged by comparing their current heads: the smaller head is the least remaining key. Taking it preserves sorted order and advances one pointer. When a run exhausts, append the rest. Each pass processes at most n keys; O(log n) doublings give Θ(n log n) time and O(n) auxiliary array space. The left-first equality decision is stable.',
'Sort 4₀,2₁,9₂,1₃,4₄,2₅. Width 1 gives [2₁,4₀],[1₃,9₂],[2₅,4₄]. Width 2 merges first two into [1₃,2₁,4₀,9₂]. Width 4 merges final pair, giving [1₃,2₁,2₅,4₀,4₄,9₂].',
'NAT: Merging two runs of lengths 3 and 5 needs at most how many key comparisons?','7. Each comparison removes one head, and when only one item remains one run must already be empty; at most 3+5−1.',
'The temporary output run is not yet the written-back array. This engine teaches merge sort, not quicksort; the Study Library and separate code examples cover quicksort.',
'T(n)=2T(n/2)+Θ(n)=Θ(n log n); worst merge comparisons m+n−1.',
'for width=1,2,4,…<n:\n  for adjacent runs of width: merge smaller head\n    choose left on equality; append remaining tail\n  write sorted merged runs back','merge'),
r('da-merge-records','DA','da-ds','dc','merge-runs','DA · Stable sorting of keyed records',
'Data sorting often orders records by a key, such as measurement or date. Stability retains the previous relative order of records with equal keys. Merge sort can provide stable sorting using adjacent sorted runs.',
'Each input run is already sorted, so the smallest available element is one of the two heads. Choosing the smaller head and then repeating produces a sorted combined run; left-first equality keeps earlier records first. Repeated run length doubling requires logarithmically many passes, each linear in the data size; a merge buffer stores O(n) records.',
'The input 4@0,2@1,9@2,1@3,4@4,2@5 becomes 1@3,2@1,2@5,4@0,4@4,9@2. The numbers after @ identify original record positions, so equal keys demonstrate stability.',
'MCQ: For two equal-key records, what rule ensures stable merging of earlier left and later right runs? A take right first; B take left first; C discard both; D exchange identities.','B. The left run originated earlier than the right run. Taking left on equality preserves original order.',
'Sorting keys does not mean dropping duplicate observations. This lab demonstrates merging rather than quicksort or the full implementation of Python sorted().',
'Merge Θ(m+n); repeated merge passes Θ(n log n), temporary O(n).',
'while both runs nonempty:\n  choose smaller head (left on equal)\nappend the remaining tail\nreplace the paired runs','merge'),
r('cs-knapsack-dp','CS','cs-alg','dp','knapsack-table','CS · 0/1 knapsack optimal substructure',
'Dynamic programming solves overlapping subproblems once. In 0/1 knapsack every item has a positive integer weight and a nonnegative value; the capacity bounds total weight and each item can be used once.',
'Define dp[i][j] as the best value with only the first i items and capacity j. Any optimum either excludes item i (previous-row same capacity) or includes it once (its value plus previous-row smaller capacity). These two possibilities exhaust all feasible solutions; maximizing them establishes the recurrence by induction from no items. The table has (n+1)(W+1) states.',
'Weights 2,3,4,5 and values 3,4,5,8, capacity 7. Items 1 and 4 weigh 7 and yield 11, beating 2+3 (weight 7, value 9). Final table entry dp[4][7]=11. Each cell visibly compares include and skip.',
'NAT: Weights 2,3 and values 7,9 with capacity 3. What is the maximum 0/1 value?','9. Item 2 fits; item 1 also fits alone but both weigh 5, exceeding capacity.',
'Always take from the previous row for 0/1 knapsack. Greedy value/weight ranking is not generally correct here. Pseudo-polynomial O(nW) depends on numeric capacity, not its bit length.',
'dp[i][j]=max(dp[i−1][j],vᵢ+dp[i−1][j−wᵢ]) if wᵢ≤j; otherwise skip.',
'initialize dp[0][j]=0\nfor i=1..n:\n  for j=0..W:\n    dp[i][j]=dp[i−1][j]\n    if w[i]≤j: dp[i][j]=max(skip,v[i]+dp[i−1][j−w[i]])','knapsack'),
r('cs-mst-kruskal','CS','cs-alg','mst','kruskal-forest','CS · Kruskal greedy minimum spanning tree',
'A spanning tree connects every vertex of a connected undirected graph without a cycle. A minimum spanning tree minimizes total edge weight. Kruskal builds it from globally lightest feasible edges.',
'Initially each vertex is its own component. An edge between two components cannot create a cycle. By the cut property, a minimum-weight edge crossing a suitable component cut is safe: swapping it for a no-lighter crossing edge in an optimum preserves connectivity without raising cost. Repeated safe merges finish at V−1 accepted edges when connected. Sorting dominates an efficient union-find implementation at O(E log E). This small model uses explicit component relabeling instead.',
'With AB=1, BC=2, AC=3, CD=4, AD=7, accept AB and BC, reject AC (cycle), accept CD, reject AD. Cost 7; the tree connects all four vertices. Negative weights are valid for MST.',
'NAT: A connected graph contains vertices A,B,C and edges AB=4, AC=2, BC=3. What is the MST total weight?','5. Choose AC and BC; accepting AB would create a cycle and cost more.',
'An MST is not a shortest-path tree. Disconnected input yields a minimum spanning forest; equal weights can lead to multiple equally optimal trees. This trace excludes Prim and uses component labels, not a full DSU implementation.',
'For connected graph: accepted edges=V−1; total cost=sum selected weights. A forest with c components has V−c edges.',
'sort edges by weight\nfor (u,v,w) in order:\n  if comp(u)≠comp(v): select edge; union components\nreturn tree or forest','kruskal'),
r('cs-graph-storage','CS','cs-ds','graphs','graph-representation','CS · Graph data structures',
'A graph consists of vertices and edges. An undirected simple graph edge {u,v} has no orientation, parallel copies or self-loops. A matrix records connections as entries; a list stores each vertex’s neighbors.',
'Assign one index per vertex. Adding an undirected edge sets both A[u,v] and A[v,u] to 1. Adjacency lists store v in u’s list and u in v’s list. Matrix lookup is constant time with Θ(V²) storage, while neighbor iteration from a list takes Θ(deg(u)); total list storage Θ(V+E). Symmetry of the matrix follows immediately from the undirected model.',
'Edges AB, BC, AC give a triangle. Matrix diagonal zeros, off-diagonal ones. Each list has two neighbors, so degree sum=6=2E. In a sparse graph many matrix cells are unused.',
'NAT: An undirected graph without loops has 9 edges. How many neighbor entries are stored across all adjacency lists?','18. Each undirected edge contributes one neighbor entry at each endpoint.',
'An adjacency matrix is not an incidence matrix. Directed graphs need not be symmetric. This model uses only vertices named in edges; isolated vertices need explicit declaration in a general implementation.',
'Matrix A[u,v]=1 iff edge {u,v} exists; Σdeg(v)=2E. Storage matrix Θ(V²), list Θ(V+E).',
'initialize zero matrix and empty neighbor lists\nfor each undirected edge u-v:\n  A[u,v]=A[v,u]=1\n  append v to list[u], u to list[v]',
'bfs'),
r('da-graph-storage','DA','da-ds','graph-basic','graph-representation','DA · Represent networks as data',
'Graphs model pairwise relationships: users, places or records become vertices, and links become edges. A simple undirected graph can use a square adjacency matrix or a dictionary of neighbor lists.',
'Every edge joins two endpoints, so its addition increments two degree contributions and updates two symmetric matrix entries. The same graph in a list representation stores only existing neighbors, which uses less space for sparse inputs. A matrix helps when checking many arbitrary edge queries; lists help when iterating neighbors for graph traversal.',
'For A–B, B–C, A–C the neighbor lists are A:[B,C], B:[A,C], C:[A,B]. Three edges create six neighbor entries and degree 2 at every vertex. The matrix has zeros on its diagonal.',
'MCQ: Which representation generally uses less space for V large and E much less than V²? A adjacency list; B full adjacency matrix; C both always equal; D neither can represent sparse graphs.','A. Θ(V+E) entries versus Θ(V²) for a full matrix.',
'An undirected link is counted once as an edge but twice as neighbor entries. A weighted or directed graph needs different assumptions; isolated vertices require explicit declaration.',
'Σdeg(v)=2E; matrix space Θ(V²); list space Θ(V+E).',
'for each pair (u,v):\n  neighbors[u].append(v)\n  neighbors[v].append(u)\nrepresent same pairs as symmetric matrix entries','bfs')
];
function detail(lab,s){
 let rows=[];
 switch(lab){
 case 'array-address':rows=[['Storage order',s.mode==='row'?'Row-major':'Column-major'],['Target','['+s.i+','+s.j+']'],['Element offset',s.stage>=1?s.off:'Pending'],['Byte offset',s.stage>=2?s.bytes:'Pending'],['Address',s.stage>=3?s.address:'Pending']];break;
 case 'linked-list-ops':rows=[['Head',s.nodes[0]?'N'+s.nodes[0].id:'NULL'],['Chain',s.nodes.map(n=>'N'+n.id+'('+n.value+')').concat('NULL').join(' → ')],['Operation',s.index<0?'Initial':s.ops[s.index].type]];break;
 case 'bst-traversals':rows=[['Key being inserted',s.key??'—'],['Active node',s.active??'—'],['Preorder',s.orders.preorder.join(', ')||'Empty'],['Inorder',s.orders.inorder.join(', ')||'Empty'],['Postorder',s.orders.postorder.join(', ')||'Empty']];break;
 case 'heap-insert':rows=[['Array',s.heap.join(', ')||'Empty'],['Active index',s.active??'—'],['Phase',s.action]];break;
 case 'hash-probing':rows=[['Current key',s.key??'—'],['Home slot',s.key===null?'—':((s.key%s.size)+s.size)%s.size],['Probe index',s.index??'—'],['Load',s.count+'/'+s.size],['Probes total',s.probes],['Ignored duplicates',s.duplicates]];break;
 case 'merge-runs':rows=[['Width',s.width||'—'],['Current pair indices','['+s.lo+','+s.hi+')'],['Temporary output',s.run.map(x=>x.value+'@'+x.original).join(', ')||'Empty'],['Comparisons',s.comparisons]];break;
 case 'knapsack-table':rows=[['State','dp['+s.i+']['+s.j+']'],['Skip candidate',s.skip??'—'],['Take candidate',s.take??(s.i===0?'—':'Does not fit')],['Best',s.dp[s.i][s.j]]];break;
 case 'kruskal-forest':rows=[['Edge',s.active?.join(' ')||'—'],['Decision',s.action],['Component count',s.components],['Cost',s.cost]];break;
 case 'graph-representation':rows=[['New edge',s.active?.join('–')||'—'],['Edge count',s.edges.length],['Neighbor entries',s.matrix.flat().reduce((a,b)=>a+b,0)],['Symmetric matrix','Yes']];break;
 default:return null;
 }
 return {reason:s.message,rows:rows.map(([k,v])=>[k,String(v)])};
}
const numeric=(prompt,answer,why)=>({prompt,answer:String(answer),numeric:Number(answer),why});
const literal=(prompt,answer,why)=>({prompt,answer:String(answer),why});
function prediction(lab,s,next){
 if(!next)return null;
 switch(lab){
 case 'array-address':return next.stage===1?numeric('How many elements are skipped before the target?',next.off,next.message):next.stage===2?numeric('What is the target byte offset?',next.bytes,next.message):numeric('What is the final byte address?',next.address,next.message);
 case 'linked-list-ops':return numeric('After the next operation, how many nodes remain?',next.nodes.length,next.message);
 case 'bst-traversals':return next.action==='compare'?literal('What is the next compared node key?',next.active,next.message):next.action==='insert'?numeric('How many distinct keys will the tree contain after insertion?',next.count,next.message):next.action==='duplicate'?numeric('How many distinct keys will remain after ignoring the duplicate?',next.count,next.message):null;
 case 'heap-insert':return next.action==='append'?numeric('After appending the next key, how many entries are in the array?',next.heap.length,next.message):next.action==='swap'?numeric('To which index does the bubbled key move?',next.active,next.message):numeric('What is the root value when this insertion settles?',next.heap[0],next.message);
 case 'hash-probing':return next.index===null?literal('What happens after exhausting all probe positions? Enter full.',next.action,next.message):numeric('Which slot is checked in the next probe?',next.index,next.message);
 case 'merge-runs':return next.action==='take'?numeric('Which key is next in the temporary merged run?',next.run.at(-1).value,next.message):next.action==='merge'?numeric('How many records are in the completed merged run?',next.run.length,next.message):null;
 case 'knapsack-table':return numeric('Compute the best value for the next DP cell ('+next.i+', '+next.j+').',next.dp[next.i][next.j],next.message);
 case 'kruskal-forest':return next.action==='done'?null:literal('Will the next sorted edge '+next.active[0]+'–'+next.active[1]+' be accepted or rejected? Enter accept or reject.',next.action,next.message);
 case 'graph-representation':return numeric('After adding one undirected edge, how many 1 entries will the whole adjacency matrix have?',2*next.edges.length,next.message);
 default:return null;
 }
}
window.GD_VISUAL_CS_ALGORITHMS={simulations,records,detail,prediction,algorithms:{arraySteps,linkedSteps,bstSteps,heapSteps,hashSteps,mergeSteps,knapsackSteps,mstSteps,graphRepSteps}};
})();
