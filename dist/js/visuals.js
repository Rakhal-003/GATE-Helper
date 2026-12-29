/* GATE Helper: local, deterministic visual learning laboratory. */
(function(){
'use strict';
const esc = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,min,max,msg)=>{const n=Number(v);if(String(v).trim()===''||!Number.isFinite(n)||n<min||n>max)throw Error(msg);return n};
const integer=(v,min,max,msg)=>{const n=num(v,min,max,msg);if(!Number.isInteger(n))throw Error(msg);return n};
const copy=a=>JSON.parse(JSON.stringify(a));
const color=['var(--orange)','var(--yellow)','var(--blue)','var(--green)','var(--red)','color-mix(in srgb,var(--blue) 42%, var(--green))','color-mix(in srgb,var(--orange) 50%, var(--red))'];
const fmt=(n,d=2)=>Number(n.toFixed(d)).toString();
function sortSteps(values,method){
 let a=values.slice(),steps=[],comp=0,swaps=0,sorted=[];
 const snap=(message,active=[],stage='compare')=>steps.push({a:[...a],message,active,stage,sorted:[...sorted],comp,swaps});
 snap('Start with the unsorted array.',[],'start');
 if(method==='bubble'){
  for(let end=a.length-1;end>0;end--){let changed=false;for(let j=0;j<end;j++){comp++;snap('Compare '+a[j]+' and '+a[j+1]+'.',[j,j+1]);if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];swaps++;changed=true;snap('Swap adjacent values that are out of order.',[j,j+1],'swap')}}
   sorted.push(end);snap('The largest remaining value is in its final position.',[end],'settled');if(!changed)break}
 }else if(method==='selection'){
  for(let i=0;i<a.length-1;i++){let k=i;for(let j=i+1;j<a.length;j++){comp++;snap('Compare candidate minimum '+a[k]+' with '+a[j]+'.',[k,j]);if(a[j]<a[k]){k=j;snap('A smaller minimum candidate is found.',[k],'settled')}}if(k!==i){[a[i],a[k]]=[a[k],a[i]];swaps++;snap('Place the smallest remaining element at index '+i+'.',[i,k],'swap')}sorted.push(i);snap('This position is final.',[i],'settled')}
 }else {
  for(let i=1;i<a.length;i++){let j=i;while(j>0){comp++;snap('Check whether '+a[j]+' belongs before '+a[j-1]+'.',[j-1,j]);if(a[j-1]<=a[j])break;[a[j],a[j-1]]=[a[j-1],a[j]];swaps++;snap('Move the element left into sorted prefix.',[j-1,j],'swap');j--}snap('The first '+(i+1)+' elements form a sorted prefix.',Array.from({length:i+1},(_,x)=>x),'settled')}
 }
 sorted=a.map((_,i)=>i);snap('Finished: the array is sorted in ascending order.',[],'done');return steps
}
function graphSteps(edgeText,start,mode){
 if(!['bfs','dfs'].includes(mode))throw Error('Choose BFS or DFS.');
 let edges=edgeText.split(',').map(s=>s.trim().match(/^([A-Z0-9])-([A-Z0-9])$/i)).filter(Boolean).map(m=>[m[1].toUpperCase(),m[2].toUpperCase()]);
 if(edges.length!==edgeText.split(',').length||edges.length<1||edges.length>18)throw Error('Enter 1–18 edges in A-B, B-C format (single letters or digits).');
 if(edges.some(([a,b])=>a===b))throw Error('Use distinct endpoints; self-loops are not included in this demonstration.');
 let nodes=[...new Set(edges.flat())].sort();if(nodes.length>9)throw Error('Use at most nine vertices.');start=start.trim().toUpperCase();if(!nodes.includes(start))throw Error('Choose a start vertex in the graph.');
 let adj=Object.fromEntries(nodes.map(n=>[n,[]]));edges.forEach(([a,b])=>{if(!adj[a].includes(b)){adj[a].push(b);adj[b].push(a)}});Object.values(adj).forEach(x=>x.sort());
 let discovered=new Set([start]),visited=[],steps=[],frontier=[start],tree=[],distance={[start]:0};
 const snap=(message,active=null,action='finish',from=null)=>steps.push({message,nodes:[...nodes],edges:copy(edges),mode,active,action,from,distance:{...distance},discovered:[...discovered],visited:[...visited],frontier:[...frontier],tree:copy(tree)});
 snap('Discover the source '+start+'.',start,'source');
 if(mode==='bfs'){while(frontier.length){let u=frontier.shift();visited.push(u);snap('Dequeue and visit '+u+'.',u,'visit');for(let v of adj[u])if(!discovered.has(v)){discovered.add(v);frontier.push(v);tree.push([u,v]);distance[v]=distance[u]+1;snap('Discover '+v+' from '+u+' and enqueue it.',v,'discover',u)}}}
 else {function dfs(u){visited.push(u);snap('Visit '+u+'; explore its unvisited neighbors.',u,'visit');for(let v of adj[u])if(!discovered.has(v)){discovered.add(v);tree.push([u,v]);frontier.push(v);snap('Push '+v+' onto the recursion stack.',v,'discover',u);dfs(v)}frontier.pop();snap('Backtrack from '+u+'.',u,'backtrack')}dfs(start)}
 snap(visited.length===nodes.length?'All vertices reached from '+start+'.':'Traversal complete; disconnected vertices remain unvisited.');return steps
}
function scheduleSteps(processText,algo,quantum){
 let ps=processText.split(',').map((s,i)=>{let p=s.trim().match(/^(\d+):(\d+)$/);if(!p)throw Error('Use arrival:burst pairs, e.g. 0:5,1:3,2:2.');return{id:'P'+(i+1),arrival:integer(p[1],0,15,'Arrival must be 0–15.'),burst:integer(p[2],1,15,'Burst must be 1–15.'),remain:Number(p[2]),finish:null,first:null}});
 if(!ps.length||ps.length>7)throw Error('Enter one to seven processes.');
 let t=0,current=null,slice=0,queue=[],added=new Set(),timeline=[],steps=[];
 const snap=(message)=>steps.push({message,t,ps:copy(ps),current:current?.id||null,queue:queue.map(p=>p.id),timeline:[...timeline],algo,quantum});
 const add=()=>ps.filter(p=>p.arrival<=t&&!added.has(p.id)).sort((a,b)=>a.arrival-b.arrival||a.id.localeCompare(b.id)).forEach(p=>{queue.push(p);added.add(p.id)});
 add();snap('Processes that have arrived enter the ready queue.');
 while(ps.some(p=>p.remain>0)){
  add();
  if(algo==='srtf'){
   if(current&&current.remain>0){queue.push(current);current=null}
   queue.sort((a,b)=>a.remain-b.remain||a.arrival-b.arrival||a.id.localeCompare(b.id));current=queue.shift()||null
  }else if(!current){if(algo==='sjf')queue.sort((a,b)=>a.burst-b.burst||a.arrival-b.arrival||a.id.localeCompare(b.id));current=queue.shift()||null;slice=0}
  if(!current){timeline.push('idle');t++;add();snap('CPU idle; no process is ready.');continue}
  let p=current;if(p.first===null)p.first=t;timeline.push(p.id);p.remain--;t++;slice++;add();
  if(!p.remain){p.finish=t;current=null;snap(p.id+' completes at t = '+t+'.')}
  else if(algo==='rr'&&slice>=quantum){queue.push(p);current=null;snap(p.id+' uses its time quantum; return it to ready queue.')}
  else snap(p.id+' executes one CPU time unit.')
 }
 snap('All processes complete. Waiting = completion − arrival − burst.');return steps
}
function pageSteps(refs,count,algo){
 let frames=Array(count).fill(null),stamps=Array(count).fill(-1),steps=[],faults=0,hits=0;
 const snap=(message,i=-1,slot=-1,result='start')=>steps.push({message,i,slot,result,frames:[...frames],refs:[...refs],faults,hits});
 snap('Start with '+count+' empty frames.');
 refs.forEach((p,i)=>{let slot=frames.indexOf(p);if(slot>=0){hits++;if(algo==='lru')stamps[slot]=i;snap('Page '+p+' is already resident: hit.',i,slot,'hit');return}
 faults++;slot=frames.indexOf(null);let old=null;if(slot<0){if(algo==='opt'){let next=frames.map(x=>{let k=refs.indexOf(x,i+1);return k<0?Infinity:k});slot=next.indexOf(Math.max(...next))}else slot=stamps.indexOf(Math.min(...stamps));old=frames[slot]}
 frames[slot]=p;stamps[slot]=i;snap('Page '+p+' faults. '+(old===null?'Load into an empty frame.':'Evict page '+old+' and load '+p+'.'),i,slot,'fault')});
 return steps
}
function gradientSteps(initialM,initialB,lr,iterations){
 const points=[[-2,-3.1],[-1,-0.8],[0,1],[1,3.2],[2,4.8]],steps=[];let m=initialM,b=initialB;
 const loss=()=>points.reduce((s,[x,y])=>s+(m*x+b-y)**2,0)/points.length;
 const snap=(i,message)=>steps.push({i,message,m,b,loss:loss(),points:copy(points),lr});
 snap(0,'Choose initial slope and intercept. Mean squared error measures fit.');
 for(let i=1;i<=iterations;i++){let dm=0,db=0;for(let [x,y] of points){let e=m*x+b-y;dm+=2*e*x/points.length;db+=2*e/points.length}m-=lr*dm;b-=lr*db;snap(i,'Apply a batch update opposite the loss gradient. ∂MSE/∂m = '+fmt(dm,3)+', ∂MSE/∂b = '+fmt(db,3)+'.')}
 return steps
}
function logicSteps(gate,a,b){
 const fn={AND:(a,b)=>a&&b,OR:(a,b)=>a||b,XOR:(a,b)=>a!==b,NAND:(a,b)=>!(a&&b),NOR:(a,b)=>!(a||b),XNOR:(a,b)=>a===b,NOT:a=>!a};
 const output=+fn[gate](Boolean(a),Boolean(b)),all=gate==='NOT'?[[0],[1]]:[[0,0],[0,1],[1,0],[1,1]];
 let vals=all.map(([x,y])=>[x,y,+fn[gate](Boolean(x),Boolean(y))]);return [{gate,a,b,output,vals,stage:0,message:'Set the binary inputs.'},{gate,a,b,output,vals,stage:1,message:gate+' evaluates its input'+(gate==='NOT'?'':'s')+'.'},{gate,a,b,output,vals,stage:2,message:'Output = '+output+'. Compare the highlighted truth-table row.'}]
}
function subnetSteps(ip,prefix){
 let x=ip.trim().split('.');if(x.length!==4||x.some(y=>!/^\d{1,3}$/.test(y)||Number(y)>255))throw Error('Enter a valid dotted IPv4 address.');
 let oct=x.map(Number),n=oct.reduce((a,b)=>((a<<8)|b)>>>0,0),suffix=32-prefix,mask=prefix?((0xffffffff<<suffix)>>>0):0,network=(n&mask)>>>0,broadcast=(network|(~mask>>>0))>>>0;
 let dot=n=>[24,16,8,0].map(k=>(n>>>k)&255).join('.'),bit=n=>(n>>>0).toString(2).padStart(32,'0');
 let size=2**suffix,first=prefix===32?network:prefix===31?network:network+1,last=prefix>=31?broadcast:broadcast-1;
 let data={ip:dot(n),prefix,ipbits:bit(n),maskbits:bit(mask),netbits:bit(network),mask:dot(mask),network:dot(network),broadcast:dot(broadcast),size,hosts:prefix===31?2:prefix===32?1:size-2,first:dot(first),last:dot(last)};
 return [{...data,stage:0,message:'Split the 32 address bits at the prefix boundary /'+prefix+'.'},{...data,stage:1,message:'Mask has '+prefix+' network bits set to 1; remaining bits are 0.'},{...data,stage:2,message:'Bitwise AND of address and subnet mask gives the network address.'},{...data,stage:3,message:'All host bits set to 1 gives the last address. '+(prefix>=31?'For /31 point-to-point or /32 host routes, conventional broadcast exclusions do not apply.':'Exclude first and last addresses from conventional host assignments.')}]
}
function probabilitySteps(prior,sensitivity,falsePositive){
 if(![prior,sensitivity,falsePositive].every(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1))throw Error('Probabilities must be finite numbers from 0 to 1.');
 let p=prior,s=sensitivity,f=falsePositive,positive=p*s+(1-p)*f;if(positive===0)throw Error('P(Evidence) is zero; posterior is undefined.');let post=p*s/positive;
 let d={p,s,f,positive,post};return [{...d,stage:0,message:'Start with the prior P(H) = '+fmt(p,3)+'.'},{...d,stage:1,message:'Assign likelihoods P(E|H) and P(E|¬H) to the two branches.'},{...d,stage:2,message:'Total probability P(E) = P(H)·P(E|H) + P(¬H)·P(E|¬H).'}, {...d,stage:3,message:'Apply Bayes: P(H|E) = P(H)·P(E|H) / P(E) = '+fmt(post,4)+'.'}]
}
const svg=(content,view='0 0 760 320')=>'<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Simulation diagram" viewBox="'+view+'">'+content+'</svg>';
const metric=(k,v)=>'<div class="vl-metric"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const label=(k,v)=>'<div class="vl-label"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const sel=(id,opts,defaultValue='')=>'<select id="'+id+'" aria-label="'+id+'">'+opts.map(([v,t])=>'<option value="'+v+'"'+(v===defaultValue?' selected':'')+'>'+t+'</option>').join('')+'</select>';
const field=(title,el)=>'<label class="vl-field"><span>'+title+'</span>'+el+'</label>';
function drawSort(s){
 let max=Math.max(...s.a),w=650/s.a.length,base=260;
 let content='<line x1="42" y1="'+base+'" x2="718" y2="'+base+'" stroke="var(--border)" stroke-width="2"/>';
 s.a.forEach((n,i)=>{let h=195*n/max,x=55+i*w+4,bw=Math.max(13,w-13),fill=s.sorted.includes(i)?'var(--green)':s.active.includes(i)?(s.stage==='swap'?'var(--orange)':'var(--yellow)'):'var(--blue)';content+='<rect x="'+x+'" y="'+(base-h)+'" width="'+bw+'" height="'+h+'" rx="7" fill="'+fill+'"/><text class="vl-value" x="'+(x+bw/2)+'" y="'+(base-h-9)+'" text-anchor="middle">'+n+'</text><text class="vl-small" x="'+(x+bw/2)+'" y="285" text-anchor="middle">'+i+'</text>'});
 return {html:svg(content),metrics:metric('Comparisons',s.comp)+metric('Swaps',s.swaps)+metric('Items',s.a.length)}
}
function drawGraph(s,mode){
 let pos={},cx=240,cy=152,rx=185,ry=112;
 s.nodes.forEach((n,i)=>{let a=-Math.PI/2+i*2*Math.PI/s.nodes.length;pos[n]=[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]});
 let content='';s.edges.forEach(([a,b])=>{let [x,y]=pos[a],[x2,y2]=pos[b],h=s.tree.some(([u,v])=>u===a&&v===b||u===b&&v===a);content+='<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(h?'var(--green)':'var(--muted)')+'" stroke-width="'+(h?4:2)+'"/>'});
 s.nodes.forEach(n=>{let [x,y]=pos[n],fill=n===s.active?'var(--orange)':s.visited.includes(n)?'var(--green)':s.discovered.includes(n)?'var(--yellow)':'var(--surface)';content+='<circle cx="'+x+'" cy="'+y+'" r="22" fill="'+fill+'" stroke="var(--muted)" stroke-width="2"/>'+(n===s.active?'<circle cx="'+x+'" cy="'+y+'" r="27" fill="none" stroke="var(--text)" stroke-width="2" stroke-dasharray="5 3"/>':'')+'<text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="17" font-weight="800" fill="'+(s.discovered.includes(n)?'#24242a':'var(--text)')+'">'+n+'</text>'});
 return {html:svg(content,'0 0 480 304')+'<div class="vl-flow"><b>'+(mode==='bfs'?'Queue (front → rear)':'Stack (bottom → top)')+':</b> '+s.frontier.map(n=>'<span>'+n+'</span>').join('')+(s.frontier.length?'':'<em> empty</em>')+'</div><div class="vl-flow"><b>Active:</b> '+esc(s.active||'None')+' · <b>Visited:</b> '+esc(s.visited.join(', ')||'None')+'</div>',metrics:metric('Visit order',s.visited.join(' → ')||'—')+metric('Discovered',s.discovered.length)+'<div class="vl-metric"><span>Time complexity</span><strong>O(V + E)</strong></div>'}
}
function drawSchedule(s){
 const width=664,unit=width/Math.max(s.t,12),segments=[];
 s.timeline.forEach((id,i)=>{let last=segments.at(-1);if(last&&last.id===id)last.end=i+1;else segments.push({id,start:i,end:i+1})});
 let content='<text class="vl-value" x="22" y="22">CPU timeline</text>';
 segments.forEach(seg=>{let x=42+seg.start*unit,w=(seg.end-seg.start)*unit,c=seg.id==='idle'?'var(--border)':color[Number(seg.id.slice(1))-1];content+='<rect x="'+x+'" y="41" width="'+Math.max(1,w-1)+'" height="64" rx="3" fill="'+(seg.id==='idle'?c:'color-mix(in srgb,'+c+' 64%,#fff)')+'"/>';if(w>23)content+='<text x="'+(x+w/2)+'" y="79" font-size="14" text-anchor="middle" fill="#23242a" font-weight="750">'+seg.id+'</text>';if(w>14)content+='<text class="vl-small" x="'+x+'" y="123" text-anchor="middle">'+seg.start+'</text>'});
 content+='<text class="vl-small" x="'+(42+s.t*unit)+'" y="123" text-anchor="middle">'+s.t+'</text>';
 let complete=s.ps.filter(p=>p.finish!==null),avg=complete.length?complete.reduce((a,p)=>a+p.finish-p.arrival-p.burst,0)/complete.length:null;
 return {html:svg(content,'0 0 760 148')+'<div class="vl-flow"><b>Ready queue:</b> '+(s.queue.map(x=>'<span>'+esc(x)+'</span>').join('')||'<em> empty</em>')+'</div><div class="vl-table-wrap"><table class="vl-table"><thead><tr><th>Process</th><th>Arrival</th><th>Burst</th><th>Remaining</th><th>Finish</th><th>Waiting</th></tr></thead><tbody>'+s.ps.map((p,i)=>'<tr><td><i style="background:'+color[i]+'"></i>'+p.id+'</td><td>'+p.arrival+'</td><td>'+p.burst+'</td><td>'+p.remain+'</td><td>'+(p.finish??'—')+'</td><td>'+(p.finish===null?'—':p.finish-p.arrival-p.burst)+'</td></tr>').join('')+'</tbody></table></div>',metrics:metric('Clock (t)',s.t)+metric('Completed',complete.length+' / '+s.ps.length)+metric('Avg waiting (completed)',avg===null?'—':fmt(avg))}
}
function drawPaging(s){
 let h='<div class="vl-subtitle">Reference string</div><div class="vl-flow vl-refs">'+s.refs.map((p,i)=>'<span class="'+(i===s.i?'vl-active':i<s.i?'vl-visited':'')+'">'+p+'</span>').join('')+'</div><div class="vl-subtitle">Physical memory frames</div><div class="vl-frame-grid">'+s.frames.map((p,i)=>'<div class="vl-frame '+(s.slot===i?(s.result==='hit'?'vl-hit':'vl-fault'):'')+'"><small>Frame '+i+'</small><b>'+(p===null?'—':p)+'</b></div>').join('')+'</div>';
 return {html:h,metrics:metric('Hits',s.hits)+metric('Faults',s.faults)+metric('Hit ratio',s.hits+s.faults?fmt(100*s.hits/(s.hits+s.faults),1)+'%':'—')}
}
function drawGradient(s){
 let X=x=>375+x*110,Y=y=>155-y*21;
 let content='';for(let x=-3;x<=3;x++)content+='<line x1="'+X(x)+'" y1="18" x2="'+X(x)+'" y2="292" stroke="var(--border)" opacity=".65"/><text class="vl-small" text-anchor="middle" x="'+X(x)+'" y="308">'+x+'</text>';
 for(let y=-6;y<=6;y+=2)content+='<line x1="45" y1="'+Y(y)+'" x2="705" y2="'+Y(y)+'" stroke="var(--border)" opacity=".65"/><text class="vl-small" x="27" y="'+(Y(y)+4)+'">'+y+'</text>';
 content+='<defs><clipPath id="vl-gradient-clip"><rect x="45" y="18" width="660" height="274"/></clipPath></defs><g clip-path="url(#vl-gradient-clip)"><line x1="'+X(-3)+'" y1="'+Y(-3*s.m+s.b)+'" x2="'+X(3)+'" y2="'+Y(3*s.m+s.b)+'" stroke="var(--orange)" stroke-width="4"/>';
 s.points.forEach(([x,y])=>{content+='<line x1="'+X(x)+'" y1="'+Y(y)+'" x2="'+X(x)+'" y2="'+Y(s.m*x+s.b)+'" stroke="var(--red)" stroke-width="2" stroke-dasharray="4 5"/><circle cx="'+X(x)+'" cy="'+Y(y)+'" r="7" fill="var(--blue)" stroke="var(--surface)" stroke-width="3"/>'});
 content+='</g>';return{html:svg(content),metrics:metric('Slope (m)',fmt(s.m,4))+metric('Intercept (b)',fmt(s.b,4))+metric('MSE',fmt(s.loss,5))}
}
function drawLogic(s){
 let high='var(--green)',low='var(--red)',a=s.a?high:low,b=s.b?high:low,out=s.output?high:low;
 const inv=['NAND','NOR','XNOR','NOT'].includes(s.gate);
 let content='<g stroke-width="4" stroke-linecap="round"><path d="M95 95H280" stroke="'+a+'"/>'+(s.gate==='NOT'?'':'<path d="M95 205H280" stroke="'+b+'"/>')+'<path d="M480 150H620" stroke="'+(s.stage===2?out:'var(--border)')+'"/></g><rect x="280" y="66" width="200" height="168" rx="28" fill="var(--surface)" stroke="var(--blue)" stroke-width="4"/><text class="vl-value" x="380" y="142" text-anchor="middle" font-size="30">'+s.gate+'</text><text class="vl-small" x="380" y="172" text-anchor="middle">Logic gate</text>';
 if(inv)content+='<circle cx="480" cy="150" r="10" stroke="var(--blue)" stroke-width="3" fill="var(--surface)"/>';
 content+='<circle cx="75" cy="95" r="26" fill="'+a+'"/><text x="75" y="102" text-anchor="middle" font-size="20" font-weight="800" fill="#202129">'+s.a+'</text><text class="vl-small" x="75" y="58" text-anchor="middle">A</text>';
 if(s.gate!=='NOT')content+='<circle cx="75" cy="205" r="26" fill="'+b+'"/><text x="75" y="211" text-anchor="middle" font-size="20" font-weight="800" fill="#202129">'+s.b+'</text><text class="vl-small" x="75" y="168" text-anchor="middle">B</text>';
 content+='<circle cx="651" cy="150" r="34" fill="'+(s.stage===2?out:'var(--surface)')+'" stroke="var(--border)" stroke-width="2"/><text x="651" y="157" text-anchor="middle" font-size="24" font-weight="800" fill="'+(s.stage===2?'#202129':'var(--text)')+'">'+(s.stage===2?s.output:'?')+'</text><text class="vl-small" x="651" y="102" text-anchor="middle">Output</text>';
 return {html:svg(content,'0 0 760 280')+'<table class="vl-table"><thead><tr><th>A</th>'+(s.gate!=='NOT'?'<th>B</th>':'')+'<th>Y</th></tr></thead><tbody>'+s.vals.map(([a,b,z])=>'<tr class="'+(a===s.a&&(s.gate==='NOT'||b===s.b)?'vl-current':'')+'"><td>'+a+'</td>'+(s.gate!=='NOT'?'<td>'+b+'</td>':'')+'<td>'+z+'</td></tr>').join('')+'</tbody></table>',metrics:metric('Gate',s.gate)+metric('Inputs',s.a+(s.gate==='NOT'?'':', '+s.b))+metric('Output',s.stage===2?s.output:'—')}
}
function drawSubnet(s){
 const bits=(str,name)=>'<div class="vl-bit-label">'+name+'</div><div class="vl-bits">'+str.split('').map((x,i)=>'<span class="'+(i<s.prefix?'vl-network':'vl-host')+'">'+x+'</span>').join('')+'</div>';
 let html=bits(s.ipbits,'IPv4 address · '+s.ip+'/'+s.prefix);if(s.stage>=1)html+=bits(s.maskbits,'Subnet mask · '+s.mask);if(s.stage>=2)html+=bits(s.netbits,'Network address · '+s.network);
 if(s.stage>=3)html+='<div class="vl-address-grid">'+label('First address',s.network)+label('Last address',s.broadcast)+label('First assignable',s.first)+label('Last assignable',s.last)+'</div>';
 return {html,metrics:metric('Prefix','/'+s.prefix)+metric('Block size',s.size)+metric('Usable hosts',s.stage>=3?s.hosts:'—')}
}
function drawProbability(s){
 let a=s.stage>=1,show=s.stage>=2,done=s.stage>=3,p=s.p,q=1-p;
 let edges=[[90,160,260,80,fmt(p,3)],[90,160,260,240,fmt(q,3)],[260,80,560,30,fmt(s.s,3)],[260,80,560,120,fmt(1-s.s,3)],[260,240,560,205,fmt(s.f,3)],[260,240,560,290,fmt(1-s.f,3)]];
 let content='';edges.forEach(([x,y,u,v,t],i)=>{if(i>=2&&!a)return;let col=i===2||i===4?'var(--green)':'var(--muted)';content+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+col+'" stroke-width="3"/><text class="vl-value" x="'+((x+u)/2)+'" y="'+((y+v)/2-7)+'" text-anchor="middle">'+t+'</text>'});
 [[90,160,'Start'],[260,80,'H'],[260,240,'¬H'],...(a?[[560,30,'E'],[560,120,'¬E'],[560,205,'E'],[560,290,'¬E']]:[])].forEach(([x,y,t])=>{content+='<rect x="'+(x-32)+'" y="'+(y-19)+'" width="64" height="38" rx="12" fill="var(--surface)" stroke="var(--border)" stroke-width="2"/><text class="vl-value" x="'+x+'" y="'+(y+5)+'" text-anchor="middle">'+t+'</text>'});
 if(show){content+='<text class="vl-value" x="610" y="35">'+fmt(p*s.s,4)+'</text><text class="vl-value" x="610" y="210">'+fmt(q*s.f,4)+'</text>'}
 return {html:svg(content,'0 0 760 320'),metrics:metric('Prior P(H)',fmt(p,3))+metric('Evidence P(E)',show?fmt(s.positive,4):'—')+metric('Posterior P(H|E)',done?fmt(s.post,4):'—')}
}
const simulations=[
{id:'sorting',title:'Sorting',track:'CS + DA',icon:'↕',accent:'blue',descr:'Compare, swap, settle.',intro:'Watch an array transform as an algorithm compares and relocates values.',controls:()=>field('Algorithm',sel('vl-algo',[['bubble','Bubble sort'],['selection','Selection sort'],['insertion','Insertion sort']]))+field('Array (comma separated)','<input id="vl-array" value="8,3,6,1,9,2,5" autocomplete="off">'),build:get=>{let a=get('vl-array').split(',').map(x=>integer(x,1,99,'Use whole numbers 1–99.'));if(a.length<2||a.length>14)throw Error('Enter 2–14 values.');return sortSteps(a,get('vl-algo'))},draw:drawSort,learn:'Bubble and insertion sort can be stable with strict comparisons; standard selection sort is not stable. Worst-case time is O(n²) for these implementations. Bubble has an early-exit optimization.'},
{id:'graph',title:'Graph traversal',track:'CS + DA',icon:'◎',accent:'green',descr:'Explore a graph frontier.',intro:'Follow discoveries and backtracking with BFS or DFS on an undirected graph.',controls:()=>field('Traversal',sel('vl-mode',[['bfs','Breadth-first search'],['dfs','Depth-first search']]))+field('Edges','<input id="vl-edges" value="A-B,A-C,B-D,B-E,C-F,E-F">')+field('Start vertex','<input id="vl-start" value="A" maxlength="1">'),build:get=>graphSteps(get('vl-edges'),get('vl-start'),get('vl-mode')),draw:s=>drawGraph(s,s.mode),learn:'BFS yields shortest paths by edge count in unweighted graphs. DFS follows a branch before backtracking. Both use O(V + E) time with adjacency lists.'},
{id:'cpu',title:'CPU scheduling',track:'CS',icon:'◷',accent:'orange',descr:'See Gantt timelines.',intro:'Run a work-conserving single CPU scheduler with integer arrival and burst times; no context-switch overhead.',controls:()=>field('Scheduler',sel('vl-sched',[['rr','Round robin'],['fcfs','FCFS'],['sjf','Non-preemptive SJF'],['srtf','SRTF']]))+field('Arrival:burst pairs','<input id="vl-processes" value="0:5,1:3,2:2,4:4">')+field('RR quantum','<input id="vl-quantum" type="number" min="1" max="10" value="2">'),build:get=>scheduleSteps(get('vl-processes'),get('vl-sched'),integer(get('vl-quantum'),1,10,'Quantum must be an integer from 1 to 10.')),draw:drawSchedule,learn:'Turnaround = completion − arrival. Waiting = turnaround − burst. In round robin, arrivals at the quantum boundary enter the queue before the interrupted process is re-enqueued.'},
{id:'paging',title:'Page replacement',track:'CS',icon:'▤',accent:'red',descr:'Follow memory faults.',intro:'Inspect references in a demand-paging system, one page at a time.',controls:()=>field('Policy',sel('vl-policy',[['fifo','FIFO'],['lru','LRU'],['opt','Optimal (offline oracle)']]))+field('Frames','<input id="vl-frames" type="number" min="1" max="5" value="3">')+field('Reference string','<input id="vl-refs" value="7,0,1,2,0,3,0,4,2,3,0,3,2">'),build:get=>{let refs=get('vl-refs').split(',').map(x=>integer(x,0,99,'Pages must be integers 0–99.'));if(!refs.length||refs.length>30)throw Error('Enter 1–30 references.');return pageSteps(refs,integer(get('vl-frames'),1,5,'Use 1–5 frames.'),get('vl-policy'))},draw:drawPaging,learn:'FIFO replaces the earliest-loaded page. LRU replaces the least recently used page. Optimal needs future references and gives a lower bound on faults.'},
{id:'gradient',title:'Gradient descent',track:'DA',icon:'∿',accent:'green',descr:'Fit a regression line.',intro:'Watch batch gradient descent fit y = mx + b to five fixed observations using mean squared error.',controls:()=>field('Initial slope','<input id="vl-m" type="number" step=".1" value="-1" min="-5" max="5">')+field('Initial intercept','<input id="vl-b" type="number" step=".1" value="0" min="-5" max="5">')+field('Learning rate','<input id="vl-lr" type="number" step=".01" value="0.1" min=".001" max=".49">')+field('Iterations','<input id="vl-iters" type="number" value="30" min="1" max="100">'),build:get=>gradientSteps(num(get('vl-m'),-5,5,'Initial slope: −5 to 5.'),num(get('vl-b'),-5,5,'Initial intercept: −5 to 5.'),num(get('vl-lr'),.001,.49,'Learning rate: 0.001–0.49.'),integer(get('vl-iters'),1,100,'Iterations: 1–100.')),draw:drawGradient,learn:'MSE = Σ(ŷ − y)²/n. Batch gradients are ∂MSE/∂m = 2Σx(ŷ − y)/n and ∂MSE/∂b = 2Σ(ŷ − y)/n. A too-large learning rate may prevent convergence.'},
{id:'logic',title:'Logic gates',track:'CS',icon:'⊕',accent:'yellow',descr:'Evaluate binary inputs.',intro:'Switch inputs and inspect output and truth-table rows for Boolean operators.',controls:()=>field('Gate',sel('vl-gate',['AND','OR','XOR','NAND','NOR','XNOR','NOT'].map(x=>[x,x])))+field('Input A',sel('vl-a',[['0','0 — Low'],['1','1 — High']],'1'))+field('Input B (ignored by NOT)',sel('vl-binput',[['0','0 — Low'],['1','1 — High']])),build:get=>logicSteps(get('vl-gate'),+get('vl-a'),+get('vl-binput')),draw:drawLogic,learn:'NAND and NOR are universal gates. XOR is true when its two inputs differ; XNOR is true when they agree. NOT has only one input.'},
{id:'subnet',title:'IPv4 subnetting',track:'CS',icon:'▦',accent:'blue',descr:'Split address bits.',intro:'Visualize network bits and host bits, then compute the mask and address range.',controls:()=>field('IPv4 address','<input id="vl-ip" value="192.168.10.73">')+field('CIDR prefix','<input id="vl-prefix" type="number" min="0" max="32" value="27">'),build:get=>subnetSteps(get('vl-ip'),integer(get('vl-prefix'),0,32,'Prefix must be an integer 0–32.')),draw:drawSubnet,learn:'Network = IP AND mask. For ordinary /0 through /30 networks, assignable hosts = 2^(32 − prefix) − 2. /31 permits two point-to-point endpoints; /32 is a host route.'},
{id:'bayes',title:'Bayes theorem',track:'CS + DA',icon:'⑂',accent:'yellow',descr:'Update a probability.',intro:'Use a two-stage probability tree to calculate evidence and a posterior hypothesis probability.',controls:()=>field('Prior P(H)','<input id="vl-prior" type="number" value=".3" step=".05" min="0" max="1">')+field('P(E | H)','<input id="vl-sens" type="number" value=".8" step=".05" min="0" max="1">')+field('P(E | ¬H)','<input id="vl-fp" type="number" value=".2" step=".05" min="0" max="1">'),build:get=>probabilitySteps(num(get('vl-prior'),0,1,'Prior must lie between 0 and 1.'),num(get('vl-sens'),0,1,'Likelihood must lie between 0 and 1.'),num(get('vl-fp'),0,1,'Likelihood must lie between 0 and 1.')),draw:drawProbability,learn:'Bayes changes a prior into a posterior using observed evidence. P(H|E) = P(E|H)P(H)/P(E), provided P(E) > 0. Tree terminal branches multiply conditional probabilities.'}
];
const contentModules=[window.GD_VISUAL_PILOT,window.GD_VISUAL_LEGACY,window.GD_VISUAL_CS,window.GD_VISUAL_DA,window.GD_VISUAL_EXTRA,window.GD_VISUAL_CS_FOUNDATIONS,window.GD_VISUAL_CS_ALGORITHMS,window.GD_VISUAL_DA_FOUNDATIONS,window.GD_VISUAL_GA,window.GD_VISUAL_CS_HARDWARE,window.GD_VISUAL_DA_INTELLIGENCE,window.GD_VISUAL_CS_SYSTEMS].filter(Boolean);
const records=contentModules.flatMap(m=>m.records||[]);
for(const m of contentModules)if(m.simulations)simulations.push(...m.simulations);
const surface=window.GD_VISUAL_SURFACE;
if(surface){const g=simulations.find(s=>s.id==='gradient');g.draw3d=surface.draw;g.drawMap=surface.contour}
const forTopic=(subject,topic)=>records.filter((r,i)=>r.subject===subject&&r.topic===topic&&records.findIndex(x=>x.subject===subject&&x.topic===topic&&x.lab===r.lab)===i);
const findRecord=(subject,topic,lab)=>forTopic(subject,topic).find(r=>!lab||r.lab===lab);
const provider=(lab,step)=>lab==='graph'?window.GD_VISUAL_PILOT:contentModules.find(m=>m.records?.some(r=>r.lab===lab));
const mounts=new WeakMap();
let mountNumber=0,pendingSelection=null;
function unmountWithin(root){
 mounts.get(root)?.destroy();
 root.querySelectorAll?.('[data-vl-root]').forEach(el=>mounts.get(el.parentElement)?.destroy());
}
function openVisual(subject,topic,lab){
 const r=findRecord(subject,topic,lab);
 if(!r||!window.GD)return false;
 pendingSelection=r;window.GD.navigate('visuals');return true
}
function renderVisualLab(container,example){
 mounts.get(container)?.destroy();
 const P=window.GD_VISUAL_PILOT,uid=++mountNumber,embedded=container.id==='studioLab';
 let selection=!embedded?pendingSelection:null;if(!embedded)pendingSelection=null;
 let current=simulations[0],steps=[],index=0,playing=false,timer=null,applied={},dirty=false,paper=selection?.paper||(window.GD?.state?.track==='DA'?'DA':'CS'),destroyed=false,view='2d',camera={yaw:35,pitch:32,zoom:1};
 const root=document.createElement('section');root.className='vl-page';root.dataset.vlRoot='';
 const abort=new AbortController(),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal});
 container.replaceChildren(root);
 const syllabus=window.SYLLABUS||[],catalogId='vl-catalog-'+uid;
 const topicRows=syllabus.flatMap(subject=>subject.topics.map(topic=>({subject,topic})));
 const objectives=window.GD_DEPTH?.entries()||[];
 root.innerHTML='<div class="vl-heading"><div><p class="vl-kicker">Simulated · Independent of program output</p>'+(embedded?'<h3>Visual Lab</h3>':'<h1>Visual Lab</h1>')+'<p>Explore concepts through diagrams, step-by-step experiments and worked problems.</p></div><div class="vl-heading-actions"><button type="button" class="vl-btn" data-vl-catalog-toggle aria-controls="'+catalogId+'" aria-expanded="true">Hide catalogue</button><button type="button" class="vl-btn" data-vl-focus aria-pressed="false">Focus view</button></div></div>'+
 '<div class="vl-layout"><aside class="vl-catalog" id="'+catalogId+'" aria-label="Learning catalogue"><div class="vl-catalog-head"><h2>Explore</h2><p data-vl-count role="status" aria-live="polite"></p></div><div class="vl-catalog-mode" role="group" aria-label="Catalogue view"><button type="button" class="vl-btn" data-vl-kind="labs" aria-pressed="true">Experiments</button><button type="button" class="vl-btn" data-vl-kind="topics" aria-pressed="false">Syllabus</button>'+(objectives.length?'<button type="button" class="vl-btn" data-vl-kind="depth" aria-pressed="false">Subtopics</button>':'')+'</div><div class="vl-catalog-filter"><label class="vl-search-label">Search concepts<input type="search" placeholder="e.g. binary search" data-vl-search></label><label class="vl-filter-label">Paper / subject<select data-vl-filter><option value="">All papers</option><option value="CS">Computer Science</option><option value="DA">Data Science &amp; AI</option><option value="GA">General Aptitude</option>'+syllabus.map(s=>'<option value="'+esc(s.id)+'">'+esc(s.track+' · '+s.title)+'</option>').join('')+'</select></label></div>'+
 '<div class="vl-list-scroll" role="region" aria-label="Available experiments" tabindex="0"><div class="vl-tabs" role="group" aria-label="Choose an experiment">'+simulations.map(s=>'<button type="button" class="vl-tab" data-sim="'+esc(s.id)+'" aria-pressed="false" style="--vl-accent:var(--'+esc(s.accent)+')"><span class="vl-icon" aria-hidden="true">'+esc(s.icon)+'</span><span><strong>'+esc(s.title)+'</strong><small>'+esc(s.track+' · '+s.descr+(s.draw3d?' · 3D':''))+'</small></span></button>').join('')+'</div></div>'+
 '<div class="vl-topic-scroll" role="region" aria-label="Syllabus topics" tabindex="0" hidden><div class="vl-topic-list">'+topicRows.map(({subject,topic})=>{const n=forTopic(subject.id,topic.id).length;return '<button type="button" class="vl-topic-button" data-vl-topic="'+esc(topic.id)+'" data-vl-subject="'+esc(subject.id)+'"><strong>'+esc(topic.title)+'</strong><span>'+esc(subject.track+' · '+subject.title)+'</span><small>'+ (n?n+' experiment'+(n===1?'':'s')+' linked':'Study notes · no experiment yet')+'</small></button>'}).join('')+'</div></div><div class="vl-depth-scroll" role="region" aria-label="Official syllabus learning objectives" tabindex="0" hidden><div class="vl-depth-list">'+objectives.map((r,i)=>'<button type="button" class="vl-topic-button" data-vl-objective="'+i+'" aria-pressed="false"><strong>'+esc(r.objective)+'</strong><span>'+esc(r.paper+' · '+(syllabus.find(x=>x.id===r.subject)?.title||r.subject))+'</span></button>').join('')+'</div></div><p data-vl-no-results hidden>No matching results.</p><p class="vl-catalog-note">Subtopics open a detailed lesson here. Experiments are simulations, not live program traces.</p></aside><div class="vl-workspace"></div><div class="vl-learn-workspace" hidden></div></div>';

 const workspace=root.querySelector('.vl-workspace'),learnWorkspace=root.querySelector('.vl-learn-workspace');
 // Keep familiar IDs on the standalone lab; additional simultaneous mounts get unique IDs.
 const scopeIds=()=>workspace.querySelectorAll('[id]').forEach(el=>{const id=el.id;el.dataset.vlId=id;const existing=document.getElementById(id);if(existing&&existing!==el||Array.from(document.querySelectorAll('[id]')).some(other=>other!==el&&other.id===id))el.id=id+'-'+uid});
 const q=id=>workspace.querySelector('[data-vl-id="'+id+'"]');
 const draft=()=>Object.fromEntries(Array.from(q('vl-inputs').querySelectorAll('input,select')).map(el=>[el.dataset.vlId,el.value]));
 const get=id=>applied[id]??'';
 const draftEquals=()=>Object.entries(draft()).every(([id,v])=>applied[id]===v);
 const record=()=>{try{window.GD?.recordActivity?.()}catch{}};
 function stop(){
  if(timer!==null)clearInterval(timer);timer=null;playing=false;
  const b=workspace.querySelector('[data-vl="play"]');if(b){b.textContent='Play';b.setAttribute('aria-pressed','false')}
  const status=q('vl-explain');if(status)status.setAttribute('aria-live','polite')
 }
 function destroy(){if(destroyed)return;stop();cancelDrag();destroyed=true;abort.abort();mounts.delete(container)}
 const handle=()=>stop();handle.destroy=destroy;mounts.set(container,{destroy,stop});
 let catalogOpen=true,catalogKind='labs';
 let cameraFrame=0,drag=null;
 const syncCamera=()=>{workspace.querySelectorAll('[data-camera]').forEach(el=>el.value=camera[el.dataset.camera]);workspace.querySelectorAll('[data-camera-value]').forEach(el=>{const k=el.dataset.cameraValue;el.textContent=k==='zoom'?Math.round(camera[k]*100)+'%':Math.round(camera[k])+'°'})};
 function updateCamera(next){camera={...camera,...next};syncCamera();if(view==='3d')renderDiagram()}
 function cancelDrag(){drag=null;if(cameraFrame){window.cancelAnimationFrame?.(cameraFrame);cameraFrame=0}}
 function showExperiment(){learnWorkspace.hidden=true;workspace.hidden=false;root.querySelectorAll('[data-vl-objective]').forEach(b=>b.setAttribute('aria-pressed','false'));}
 function showObjective(row,button){stop();cancelDrag();workspace.hidden=true;learnWorkspace.hidden=false;root.querySelectorAll('[data-vl-objective]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));window.GD_DEPTH.mount(learnWorkspace,row,{onBack:()=>{showExperiment();workspace.querySelector('.vl-stage-header h2,.vl-stage-header h4')?.scrollIntoView({block:'start'})},onExperiment:(subject,topic,lab)=>{selection=forTopic(subject,topic).find(r=>r.lab===lab)||null;if(selection)paper=selection.paper;example=null;load(lab)}})}
 const catalog=root.querySelector('.vl-catalog'),catalogToggle=root.querySelector('[data-vl-catalog-toggle]');
 function showCatalog(){const active=catalogOpen&&!root.classList.contains('vl-focus');catalog.hidden=!active;root.classList.toggle('vl-catalog-closed',!active);catalogToggle.setAttribute('aria-expanded',String(active));catalogToggle.textContent=active?'Hide catalogue':'Show catalogue';catalogToggle.disabled=root.classList.contains('vl-focus')}
 function focusMode(active){root.classList.toggle('vl-focus',active);const b=root.querySelector('[data-vl-focus]');b.setAttribute('aria-pressed',String(active));b.textContent=active?'Exit focus view':'Focus view';showCatalog()}
 on(root,'keydown',e=>{if(e.key==='Escape'&&root.classList.contains('vl-focus')){focusMode(false);root.querySelector('[data-vl-focus]').focus()}});
 on(root.querySelector('[data-vl-focus]'),'click',()=>focusMode(!root.classList.contains('vl-focus')));
 on(catalogToggle,'click',()=>{catalogOpen=!catalogOpen;showCatalog()});
 function filterCatalog(){
  let found=0;const term=root.querySelector('[data-vl-search]').value.trim().toLowerCase(),filter=root.querySelector('[data-vl-filter]').value;
  root.querySelector('.vl-list-scroll').hidden=catalogKind!=='labs';root.querySelector('.vl-topic-scroll').hidden=catalogKind!=='topics';root.querySelector('.vl-depth-scroll').hidden=catalogKind!=='depth';
  root.querySelectorAll('[data-sim]').forEach(b=>{const rs=records.filter(r=>r.lab===b.dataset.sim),meta=rs.map(r=>r.title+' '+(syllabus.find(s=>s.id===r.subject)?.title||'')).join(' ');b.hidden=!(b.textContent+' '+meta).toLowerCase().includes(term)||!!filter&&!rs.some(r=>r.paper===filter||r.subject===filter);if(!b.hidden&&catalogKind==='labs')found++});
  root.querySelectorAll('[data-vl-topic]').forEach(b=>{const row=topicRows.find(x=>x.subject.id===b.dataset.vlSubject&&x.topic.id===b.dataset.vlTopic);b.hidden=!row||!(b.textContent+' '+row.topic.summary).toLowerCase().includes(term)||!!filter&&(row.subject.track!==filter&&row.subject.id!==filter);if(!b.hidden&&catalogKind==='topics')found++});
  root.querySelectorAll('[data-vl-objective]').forEach(b=>{const row=objectives[Number(b.dataset.vlObjective)];b.hidden=!row||!(b.textContent+' '+row.phrase+' '+row.chapter).toLowerCase().includes(term)||!!filter&&(row.paper!==filter&&row.subject!==filter);if(!b.hidden&&catalogKind==='depth')found++});
  root.querySelector('[data-vl-no-results]').hidden=found>0;root.querySelector('[data-vl-count]').textContent=found+' '+(catalogKind==='labs'?'experiment':catalogKind==='depth'?'subtopic':'topic')+(found===1?'':'s');
 }
 on(root.querySelector('[data-vl-search]'),'input',filterCatalog);
 on(root.querySelector('[data-vl-filter]'),'change',filterCatalog);
 on(root,'click',e=>{const kind=e.target.closest('[data-vl-kind]');if(kind){catalogKind=kind.dataset.vlKind;root.querySelectorAll('[data-vl-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b===kind)));filterCatalog();return}const objective=e.target.closest('[data-vl-objective]');if(objective){showObjective(objectives[Number(objective.dataset.vlObjective)],objective);return}const topic=e.target.closest('[data-vl-topic]');if(topic)window.GD_PREREQUISITES?.go({subject:topic.dataset.vlSubject,topic:topic.dataset.vlTopic})});
 on(document,'visibilitychange',()=>{if(document.hidden)stop()});
 filterCatalog();
 function recordChoices(){
  const mode=get('vl-mode')||selection?.mode||example||'bfs';
  let rs=records.filter(r=>r.lab===current.id&&r.paper===paper&&(current.id!=='graph'||(mode==='dfs'?r.mode==='dfs':r.mode!=='dfs')));
  if(!rs.length)rs=records.filter(r=>r.lab===current.id&&(current.id!=='graph'||(mode==='dfs'?r.mode==='dfs':r.mode!=='dfs')));
  return rs.filter((r,i)=>rs.findIndex(x=>x.subject===r.subject&&x.topic===r.topic&&x.paper===r.paper)===i)
 }
 function pilotRecord(){const rs=recordChoices();return rs.find(r=>r.subject===selection?.subject&&r.topic===selection?.topic)||rs[0]}

 function currentCodeIds(){
  const r=pilotRecord();
  const list=current.id==='sorting'?[get('vl-algo')]:current.id==='graph'?[get('vl-mode')]:Array.isArray(r?.studio)?r.studio:r?.studio?[r.studio]:[];
  return [...new Set(list.filter(id=>typeof id==='string'&&window.lessons?.some(l=>l.id===id)))]
 }
 function teaching(){
  const area=q('vl-teaching'),r=pilotRecord(),bfs=current.id==='graph'&&get('vl-mode')==='bfs';
  workspace.querySelector('.vl-stage-header .vl-kicker').textContent=r?.title||current.track;
  const context=workspace.querySelector('[data-vl-context]'),choices=recordChoices();
  context.closest('label').hidden=choices.length<2;
  context.innerHTML=choices.map(x=>{const subject=syllabus.find(s=>s.id===x.subject),topic=subject?.topics.find(t=>t.id===x.topic);return '<option value="'+esc(x.id)+'">'+esc((subject?.title||x.subject)+' · '+(topic?.title||x.topic))+'</option>'}).join('');
  if(r)context.value=r.id;

  const algorithm=bfs?'discover source; enqueue source\nwhile queue not empty:\n  u = dequeue front\n  for each neighbor v of u:\n    if v is undiscovered:\n      discover v; distance[v] = distance[u] + 1\n      enqueue v':r?.algorithm||r?.pseudocode;
  const formula=current.id==='bayes'?'P(H | E) = P(H) × P(E | H) / P(E)\nP(E) = P(H)P(E | H) + P(¬H)P(E | ¬H), for P(E) > 0.':r?.formula||r?.math;
  area.innerHTML=r?'<div class="vl-teach-head"><div><h3>Understand the concept</h3><p>'+esc(r.title)+'</p></div></div><div class="vl-teach-grid"><div class="vl-teach-section"><h4>What it is</h4><p>'+esc(r.intro)+'</p><h4>Why it works</h4><p>'+esc(r.why)+'</p>'+(formula?'<h4>Formula / rule</h4><p class="vl-formula">'+esc(formula)+'</p>':'')+'</div><div class="vl-teach-section">'+(algorithm?'<h4>Algorithm</h4><pre class="vl-pseudocode">'+esc(algorithm)+'</pre>':'')+'<h4>Worked example</h4><p>'+esc(r.example)+'</p><div class="vl-warning"><strong>Common mistake</strong><p>'+esc(r.trap)+'</p></div></div></div><div class="vl-exam-section"><h4>Practice independently</h4><p>'+esc(r.question)+'</p><details><summary>Show solution and reasoning</summary><p>'+esc(r.answer)+'</p></details></div><p class="vl-source">'+esc(r.source)+' Educational review: draft, pending independent expert review.</p>':'<h3>Concept note</h3><p>'+esc(current.learn)+'</p><p>Detailed teaching expansion is planned for this experiment. Use the existing simulation to explore inputs.</p>';

  if(r){const link=document.createElement('button');link.type='button';link.className='vl-btn';link.dataset.vlLibrary='';link.textContent='Study this '+r.paper+' topic';area.append(link)}
  const codeArea=workspace.querySelector('.vl-code-actions'),ids=currentCodeIds();
  codeArea.hidden=!ids.length;
  codeArea.innerHTML=ids.map(id=>['C','Python'].map(lang=>'<button type="button" class="vl-btn" data-vl-code="'+lang+'" data-vl-lesson="'+esc(id)+'">'+(ids.length===1?'Open matching':esc(window.lessons.find(l=>l.id===id).title))+' '+lang+' code</button>').join('')).join('')+(ids.length?'<small>Existing Studio examples use their own input; no draft is replaced.</small>':'');
 }
 function load(id){
  showExperiment();cancelDrag();workspace.removeAttribute('data-vl-3d-active');
  stop();current=simulations.find(s=>s.id===id)||simulations[0];steps=[];applied={};index=0;dirty=false;view='2d';camera={yaw:35,pitch:32,zoom:1};const papers=[...new Set(records.filter(r=>r.lab===current.id).map(r=>r.paper))];if(papers.length&&!papers.includes(paper))paper=papers[0];
  root.querySelectorAll('[data-sim]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sim===current.id)));
  const r=pilotRecord();
  workspace.innerHTML='<div class="vl-work-grid"><article class="vl-stage"><header class="vl-stage-header"><div><p class="vl-kicker">'+esc(r?r.title:current.track)+'</p><h'+(embedded?'4':'2')+'>'+esc(current.title)+'</h'+(embedded?'4':'2')+'><p>'+esc(current.intro)+'</p><div class="vl-stage-links"><button type="button" class="vl-text-action" data-vl-jump="settings">Experiment settings</button><button type="button" class="vl-text-action" data-vl-jump="teaching">Read explanation</button></div></div></header><div class="vl-canvas" id="vl-diagram"></div><div class="vl-metrics" id="vl-metrics"></div><div class="vl-player"><p class="vl-draft-status" id="vl-draft-status" role="status"></p><div class="vl-player-row"><button type="button" data-vl="prev" class="vl-btn" aria-label="Previous step">←</button><button type="button" data-vl="play" class="vl-btn vl-primary" aria-pressed="false">Play</button><button type="button" data-vl="next" class="vl-btn" aria-label="Next step">→</button><button type="button" data-vl="reset" class="vl-btn">Reset</button><label class="vl-speed">Speed '+sel('vl-speed',[['1300','0.5×'],['700','1×'],['350','2×'],['170','4×']],'700')+'</label></div><div class="vl-progress-row"><input type="range" id="vl-progress" min="0" max="0" value="0" aria-label="Simulation step"><span id="vl-counter">0 / 0</span></div><div class="vl-explain" role="status" aria-live="polite" id="vl-explain"></div><div id="vl-step-detail"></div><div id="vl-predict"></div></div><div class="vl-code-actions" hidden></div>'+'</article><section class="vl-panel vl-settings"><h3>Experiment settings</h3>'+(r?'<label class="vl-field"><span>Paper-specific learning</span><select id="vl-paper">'+papers.map(p=>'<option value="'+esc(p)+'">'+(p==='CS'?'Computer Science':p==='DA'?'Data Science &amp; AI':esc(p))+'</option>').join('')+'</select></label>':'')+'<label class="vl-field vl-context" hidden><span>Topic context</span><select data-vl-context></select></label><form id="vl-inputs" novalidate>'+current.controls()+'<div class="vl-form-actions"><button class="vl-btn vl-primary" type="submit">Apply inputs</button><button class="vl-btn" type="button" data-vl-revert>Revert edits</button></div><p id="vl-error" class="vl-error" role="alert"></p></form></section><section class="vl-panel vl-concept" id="vl-teaching"></section></div>';
  scopeIds();const toolbar=document.createElement('div');toolbar.className='vl-toolbar';toolbar.append(q('vl-draft-status'),workspace.querySelector('.vl-player-row'),workspace.querySelector('.vl-progress-row'));q('vl-diagram').before(toolbar);
  if(current.draw3d||current.drawMap){
   const views=document.createElement('div');views.className='vl-views';
   views.innerHTML='<label>View<select data-vl-view><option value="2d">2D diagram</option>'+(current.drawMap?'<option value="map">2D loss map</option>':'')+(current.draw3d?'<option value="3d">3D projection</option>':'')+'</select></label><div data-vl-camera hidden><div class="vl-camera-presets" role="group" aria-label="Camera angles"><button type="button" class="vl-btn" data-vl-camera-preset="35,32">Default angle</button><button type="button" class="vl-btn" data-vl-camera-preset="0,15">Low view</button><button type="button" class="vl-btn" data-vl-camera-preset="0,75">High view</button><button type="button" class="vl-btn" data-vl-camera-reset>Reset view</button></div><label><span>Rotation <output data-camera-value="yaw">35°</output></span><input type="range" data-camera="yaw" min="-180" max="180" value="35"></label><label><span>Elevation <output data-camera-value="pitch">32°</output></span><input type="range" data-camera="pitch" min="15" max="75" value="32"></label><label><span>Zoom <output data-camera-value="zoom">100%</output></span><input type="range" data-camera="zoom" min=".65" max="1.5" step=".05" value="1"></label><p class="vl-camera-hint">Drag the diagram to orbit. Sliders offer the same controls with a keyboard.</p></div><p data-vl-view-status role="status"></p>';
   q('vl-diagram').before(views)
  }
  if(q('vl-paper'))q('vl-paper').value=paper;
  for(const el of q('vl-inputs').querySelectorAll('select'))if(el.closest('label'))el.removeAttribute('aria-label');
  if(selection&&selection.lab===id&&id==='graph')q('vl-mode').value=selection.mode||'bfs';
  else if(['bfs','dfs'].includes(example)&&id==='graph')q('vl-mode').value=example;
  else if(id==='sorting'&&['bubble','selection','insertion'].includes(example))q('vl-algo').value=example;
  rebuild(false)
 }
 function status(){
  const unavailable=dirty||!steps.length;
  q('vl-draft-status').textContent=dirty?'Inputs edited. Diagram shows the last applied values; Apply or Revert to continue.':!steps.length?'No valid result. Apply valid inputs.':'';
  for(const k of ['prev','next','play','reset'])workspace.querySelector('[data-vl="'+k+'"]').disabled=unavailable||k==='prev'&&index===0||k==='next'&&index===steps.length-1;
  q('vl-progress').disabled=unavailable;
  workspace.querySelectorAll('[data-vl-code]').forEach(b=>b.disabled=unavailable);
  workspace.querySelector('[data-vl-revert]').disabled=!dirty||!steps.length;
  q('vl-predict').querySelectorAll('input,button').forEach(b=>b.disabled=unavailable);
 }
 function renderDiagram(){
  if(!steps.length)return null;
  const s=steps[index],diagram=q('vl-diagram');
  let out;
  try{
   out=view==='3d'&&current.draw3d?current.draw3d(s,get,camera,steps,index):view==='map'&&current.drawMap?current.drawMap(s,get,camera,steps,index):current.draw(s,get);
   if(!out||typeof out.html!=='string'||typeof out.metrics!=='string')throw Error('Invalid view');
  }catch(e){
   if(view==='2d')throw e;
   view='2d';workspace.querySelector('[data-vl-view]').value='2d';workspace.querySelector('[data-vl-camera]').hidden=true;workspace.querySelector('[data-vl-view-status]').textContent='Optional view unavailable. Showing the same state in 2D.';
   out=current.draw(s,get)
  }
  diagram.toggleAttribute('data-vl-three',view==='3d');workspace.toggleAttribute('data-vl-3d-active',view==='3d');
  diagram.innerHTML=out.html;
  for(const wrap of diagram.querySelectorAll('.vl-table-wrap')){wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',current.title+' table')}
  for(const svg of diagram.querySelectorAll('svg'))if(!svg.getAttribute('aria-label')||svg.getAttribute('aria-label')==='Simulation diagram')svg.setAttribute('aria-label',current.title+' diagram, step '+(index+1));
  const clip=diagram.querySelector('#vl-gradient-clip');if(clip){clip.id+='-'+uid;diagram.querySelector('[clip-path]')?.setAttribute('clip-path','url(#'+clip.id+')')}
  q('vl-metrics').innerHTML=out.metrics;
  return out
 }
 function prediction(){return provider(current.id,steps[index])?.prediction?.(current.id,steps[index],steps[index+1],applied)||null}
 function show(){
  if(!steps.length){status();return}
  const s=steps[index],out=renderDiagram();
  q('vl-metrics').innerHTML=out.metrics;q('vl-explain').textContent=s.message;
  q('vl-progress').max=steps.length-1;q('vl-progress').value=index;q('vl-counter').textContent=(index+1)+' / '+steps.length;
  const detail=provider(current.id,s)?.detail?.(current.id,s,applied)||null;
  q('vl-step-detail').innerHTML=detail?'<h3>Why this step?</h3><p>'+esc(detail.reason)+'</p><details class="vl-state" open><summary>Current state (text)</summary><dl>'+detail.rows.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl></details>':'';
  const pred=detail?prediction():null;
  q('vl-predict').innerHTML=pred?'<div class="vl-prediction"><h3>Predict before continuing</h3><p>'+esc(pred.prompt)+'</p><form data-vl-pred-form><label>Prediction<input autocomplete="off" required name="prediction" maxlength="80"></label><button type="submit" class="vl-btn">Check prediction</button></form><p role="status" data-vl-feedback></p></div>':'';
  status()
 }
 function clearError(){const p=q('vl-error');p.textContent='';for(const el of q('vl-inputs').querySelectorAll('[aria-invalid]')){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}}
 function invalidField(values){
  if(current.id==='graph'){
   try{graphSteps(values['vl-edges'],values['vl-start'],values['vl-mode'])}catch(e){return /start vertex/i.test(e.message)?'vl-start':'vl-edges'}
  }
  if(current.id==='bayes')for(const id of ['vl-prior','vl-sens','vl-fp']){const v=values[id];if(!v.trim()||!Number.isFinite(Number(v))||Number(v)<0||Number(v)>1)return id}
  return null
 }
 function rebuild(user){
  stop();const values=draft();clearError();
  try{
   const next=current.build(id=>values[id]??'');if(!next.length)throw Error('No simulation steps could be generated.');
   steps=next;applied=values;index=0;dirty=false;teaching();show();if(user)record()
  }catch(e){dirty=steps.length>0;q('vl-error').textContent=e.message;const id=invalidField(values);if(id){q(id).setAttribute('aria-invalid','true');q(id).setAttribute('aria-describedby',q('vl-error').id)}status()}
 }
 function play(){
  if(dirty||!steps.length||destroyed)return;
  stop();if(index>=steps.length-1){index=0;show()}
  playing=true;const b=workspace.querySelector('[data-vl="play"]');b.textContent='Pause';b.setAttribute('aria-pressed','true');q('vl-explain').setAttribute('aria-live','off');record();
  timer=setInterval(()=>{if(!root.isConnected||destroyed){destroy();return}if(index<steps.length-1){index++;show()}if(index>=steps.length-1)stop()},Number(q('vl-speed').value)||700)
 }
 on(root,'pointerdown',e=>{
  const canvas=q('vl-diagram');if(view!=='3d'||e.button!==0||!e.isPrimary||!e.target.closest?.('svg')||!canvas?.contains(e.target))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:camera.yaw,pitch:camera.pitch};
  canvas.setPointerCapture?.(e.pointerId);e.preventDefault();
 });
 on(root,'pointermove',e=>{
  if(!drag||e.pointerId!==drag.id||view!=='3d')return;
  const yaw=((drag.yaw+(e.clientX-drag.x)*.65+180)%360+360)%360-180,pitch=Math.max(15,Math.min(75,drag.pitch-(e.clientY-drag.y)*.4));
  camera={...camera,yaw,pitch};syncCamera();if(!cameraFrame)cameraFrame=window.requestAnimationFrame(()=>{cameraFrame=0;if(view==='3d'&&!destroyed)renderDiagram()});
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(root,ev,e=>{if(drag?.id===e.pointerId){drag=null;if(cameraFrame){window.cancelAnimationFrame(cameraFrame);cameraFrame=0;if(view==='3d')renderDiagram()}}});
 on(root,'submit',e=>{
  if(e.target===q('vl-inputs')){e.preventDefault();rebuild(true)}
  else if(e.target.matches('[data-vl-pred-form]')){e.preventDefault();stop();if(dirty)return;const pred=prediction();if(!pred)return;const ok=P.check(pred,e.target.elements.prediction.value);q('vl-predict').querySelector('[data-vl-feedback]').textContent=(ok?'Correct. ':'Not quite. ')+'Answer: '+pred.answer+'. '+pred.why}
 });
 on(root,'input',e=>{
  if(e.target.matches('[data-camera]')){updateCamera({[e.target.dataset.camera]:Number(e.target.value)});return}
  if(e.target.closest('form[data-vl-pred-form]')){stop();return}
  if(e.target===q('vl-progress')){stop();if(!dirty){index=Number(e.target.value);show()}return}
  if(e.target.closest('[data-vl-id="vl-inputs"]')){stop();clearError();dirty=!draftEquals();status()}
 });
 on(root,'change',e=>{
  if(e.target.matches('[data-vl-view]')){cancelDrag();view=e.target.value;workspace.querySelector('[data-vl-camera]').hidden=view!=='3d';workspace.querySelector('[data-vl-view-status]').textContent='';renderDiagram();return}
  if(e.target===q('vl-speed')&&playing)play();
  if(e.target===q('vl-paper')){paper=e.target.value;selection=null;teaching();status()}
  if(e.target.matches('[data-vl-context]')){selection=recordChoices().find(r=>r.id===e.target.value)||null;teaching();status()}
 });
 on(root,'click',e=>{
  const jump=e.target.closest('[data-vl-jump]');if(jump){const section=jump.dataset.vlJump==='teaching'?q('vl-teaching'):workspace.querySelector('.vl-settings');const heading=section?.querySelector('h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'})}return}
  const tab=e.target.closest('[data-sim]');if(tab){const filter=root.querySelector('[data-vl-filter]').value;selection=records.find(r=>r.lab===tab.dataset.sim&&(r.subject===filter||r.paper===filter))||null;if(selection)paper=selection.paper;example=null;load(tab.dataset.sim);return}
  if(e.target.closest('[data-vl-revert]')){stop();for(const [id,v] of Object.entries(applied))q(id).value=v;clearError();dirty=false;status();return}
  const preset=e.target.closest('[data-vl-camera-preset]');if(preset){const [yaw,pitch]=preset.dataset.vlCameraPreset.split(',').map(Number);updateCamera({yaw,pitch});return}
  if(e.target.closest('[data-vl-camera-reset]')){updateCamera({yaw:35,pitch:32,zoom:1});return}
  const code=e.target.closest('[data-vl-code]');if(code&&!dirty&&currentCodeIds().includes(code.dataset.vlLesson)){window.openLesson?.(code.dataset.vlLesson,code.dataset.vlCode);return}
  if(e.target.closest('[data-vl-library]')){const r=pilotRecord();if(r)window.GD_PREREQUISITES?.go({subject:r.subject,topic:r.topic});return}
  const k=e.target.closest('[data-vl]')?.dataset.vl;if(!k||dirty||!steps.length)return;
  if(k==='play'){playing?stop():play();return}stop();if(k==='prev'&&index>0)index--;if(k==='next'&&index<steps.length-1){index++;record()}if(k==='reset')index=0;show()
 });
 load(selection?.lab||(['bfs','dfs'].includes(example)?'graph':'sorting'));
 return handle
}
window.GD_VISUAL={open:openVisual,unmountWithin,forTopic,records,simulations};
window.renderVisualLab=renderVisualLab;
window.VisualLabAlgorithms={sortSteps,graphSteps,scheduleSteps,pageSteps,gradientSteps,logicSteps,subnetSteps,probabilitySteps};
})();
