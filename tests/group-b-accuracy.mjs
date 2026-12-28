import { strict as a } from 'node:assert';
globalThis.window = {};
await import('../dist/data/cs-systems.js');
await import('../dist/data/cs-networks.js');
const lessons = [...window.csSystemsLessons, ...window.csNetworkLessons];
const map = new Map(lessons.map(l => [l.id, l]));
const hard = id => map.get(id).chapters[0].practice.slice(-2);
const answer = (id,i,expected) => a.ok(hard(id)[i][1].startsWith(String(expected)), id+': '+ hard(id)[i][1]);
const count = 39;
a.equal(map.size,count);
for (const l of map.values()) {
  a.ok(l.chapters[0].practice.filter(p => p[0].startsWith('Advanced —')).length >= 2, l.id);
  for (const p of hard(l.id)) a.ok(p[1].length>=100, l.id);
}
const sched = (burst, arr) => {
  let now=0, todo=burst.map((b,i)=>({b,t:arr[i],i})), waits=[];
  while(todo.length){let ready=todo.filter(x=>x.t<=now).sort((x,y)=>x.b-y.b||x.i-y.i); if(!ready.length){now=Math.min(...todo.map(x=>x.t));continue;} const x=ready[0]; waits.push(now-x.t); now+=x.b;todo=todo.filter(y=>y!==x); }
  return waits.reduce((x,y)=>x+y,0)/waits.length;
};
answer('cs-os/cpu/cpu-scheduling',0,sched([6,2,1,3],[0,1,2,3]).toFixed(2));
const pageFaults=(refs,n,lru) => {let frames=[],faults=0; for(const x of refs){if(!frames.includes(x)){faults++;if(frames.length===n)frames.shift();frames.push(x);}else if(lru){frames=frames.filter(y=>y!==x);frames.push(x);}}return faults;};
answer('cs-os/memory/virtual-memory',0,pageFaults([1,2,3,1,4,2,5,1,2,3],3,true));
answer('cs-os/memory/virtual-memory',1,((1-0.00002)*80+0.00002*2e6).toFixed(2));
answer('cs-os/files/file-systems',0,(6+(4096/8)+(4096/8)**2)*4096);
answer('cs-os/memory/memory-management',0,(0.95*110+0.05*210).toFixed(2));
answer('cs-os/io-scheduling/i-o-scheduling',0,[50,60,70,90,199,35,10].slice(1).reduce((s,p,i)=>s+Math.abs(p-[50,60,70,90,199,35,10][i]),0));
console.log('Group B checks: all 39 concept practice additions; OS independent calculations');
const seq=[50,60,70,90,35,10];
answer('cs-os/io-scheduling/i-o-scheduling',1,seq.slice(1).reduce((s,p,i)=>s+Math.abs(p-seq[i]),0));
answer('cs-os/process/processes',0,(2+1)*2);
answer('cs-os/process/threads',1,32+8+4*2);
answer('cs-os/process/inter-process-communication',0,3+4+2-5);
answer('cs-os/syscall/system-calls',0,(5+3)*2);
const safeOrder = () => {
  let work=[1,1], alloc=[[1,0],[0,1],[1,1]], need=[[1,2],[1,0],[2,1]], done=[];
  while(done.length<alloc.length){const i=need.findIndex((n,i)=>!done.includes(i)&&n.every((x,j)=>x<=work[j])); if(i<0) break;done.push(i);work=work.map((x,j)=>x+alloc[i][j]);}
  return done.map(x=>'P'+x).join('→');
};
answer('cs-os/deadlock/deadlock',0,safeOrder());
const closure=(seed,fds)=>{let s=new Set(seed),n;do{n=s.size;for(const [lhs,rhs] of fds)if([...lhs].every(c=>s.has(c)))for(const c of rhs)s.add(c);}while(n!==s.size);return [...s].sort().join('');};
const keys=(attrs,fds)=>{const superkeys=[];for(let mask=1;mask<2**attrs.length;mask++){const candidate=[...attrs].filter((_,i)=>mask&(1<<i)).join('');if(closure(candidate,fds)===attrs)superkeys.push(candidate);}return superkeys.filter(k=>!superkeys.some(other=>other!==k&&[...other].every(a=>k.includes(a))));};
answer('cs-db/rel/relational-model',0,keys('ABCD',[['A','B'],['B','C'],['CD','A']]).join(', '));
answer('cs-db/rel/relational-model',1,closure('AC',[['AB','C'],['C','D'],['D','B']]));
const r=[[1,'a'],[2,'a'],[3,'b'],[4,'c']],s=[[1,'p'],[1,'q'],[2,'r'],[4,'p']];
const j=r.flatMap(([k,x])=>s.filter(([k2])=>k===k2).map(([,y])=>[k,x,y]));
answer('cs-db/rel/relational-algebra',0,j.length+' joined rows, '+new Set(j.map(r=>r[1])).size);
const enroll=[[1,'A'],[1,'B'],[1,'C'],[2,'A'],[3,'A'],[3,'C']];
const divide=req=>[...new Set(enroll.map(e=>e[0]))].filter(sid=>req.every(c=>enroll.some(e=>e[0]===sid&&e[1]===c)));
answer('cs-db/rel/relational-algebra',1,'{'+divide(['A','C']).join(',')+'}');
const rows=[1,2,3].flatMap(k=>{let rs=[[1,5],[1,null],[2,10],[4,15]].filter(r=>r[0]===k);return rs.length?rs:[[k,null]];});
answer('cs-db/sql/sql',0,[rows.length,rows.filter(r=>r[1]!==null).length,rows.reduce((n,r)=>n+(r[1]??0),0)].join(', '));
answer('cs-db/storage/file-organization',0,Math.floor((8192-80)/300));
answer('cs-db/storage/indexing',0,Math.ceil((80000/50)/80)+1);
const fanout=Math.floor((4096+8)/(8+8));
answer('cs-db/btrees/b-and-b-trees',0,fanout+' fanout, '+fanout**2*170);
answer('cs-cn/layering/layering-and-protocol-stacks',0,(1200+20+20+18)*6*3);
answer('cs-cn/layering/layering-and-protocol-stacks',1,Math.ceil(3000/(1500-24-32)));
answer('cs-cn/switching/circuit-packet-and-virtual-circuit-switching',0,(3+3-1)*(2000*8/2e6*1000)+3*5);
answer('cs-cn/switching/circuit-packet-and-virtual-circuit-switching',1,10+(12000/1e6*1000)+2*4);
answer('cs-cn/switching/performance-metrics',0,Math.round((12000/6e6+12000/3e6+600e3/2e8+400e3/2e8)*1000+1+2));
answer('cs-cn/switching/performance-metrics',1,Math.round(8000/(8800/8e6+.04)));
const crc=(bits,generator)=>{let num=parseInt(bits,2),g=parseInt(generator,2);for(let b=bits.length-1;b>=generator.length-1;b--) if(num&(1<<b)) num^=g<<(b-generator.length+1);return num.toString(2).padStart(generator.length-1,'0');};
answer('cs-cn/errors/data-link-layer-error-detection',0,'1101'+crc('1101000','1011'));
a.equal(crc('1101'+crc('1101000','1011'),'1011'),'000');
answer('cs-cn/mac/medium-access-control',0,100e6*8e-6);
answer('cs-cn/mac/medium-access-control',1,Math.round(1.5*Math.exp(-1.5)*400/.002));
answer('cs-cn/routing/distance-vector-routing',0,Math.min(2+8,5+3));
const shortest = links => { const d={A:0,B:Infinity,C:Infinity,D:Infinity},done=new Set();while(done.size<4){ const u=Object.keys(d).filter(v=>!done.has(v)).sort((a,b)=>d[a]-d[b])[0];done.add(u); for(const [a,b,w] of links){const v=a===u?b:b===u?a:null;if(v!==null)d[v]=Math.min(d[v],d[u]+w);} }return d.D;};
answer('cs-cn/routing/link-state-routing',0,shortest([['A','B',4],['A','C',1],['C','B',2],['B','D',1],['C','D',7]]));
answer('cs-cn/routing/link-state-routing',1,shortest([['A','B',4],['A','C',1],['C','B',2],['B','D',10],['C','D',7]]));
function fragments(payload,mtu,header){let max=Math.floor((mtu-header)/8)*8,parts=[];while(payload>mtu-header){parts.push(max);payload-=max;}parts.push(payload);return parts;}
answer('cs-cn/ipv4/ipv4-and-fragmentation',0,fragments(3600-20,1000,20).join(','));
answer('cs-cn/ipv4/ipv4-and-fragmentation',1,fragments(1480,620,20).join(','));
answer('cs-cn/ipv4/cidr-addressing',0,'172.16.7.'+(199& (255-(2**5-1))));
answer('cs-cn/ipv4/nat',1,Math.floor((40099-40000+1)/8));
answer('cs-cn/tcp/tcp-flow-control',0,6100-2001+1);
let cwnd=1;let series=[];for(let i=0;i<5;i++){cwnd=cwnd<8?cwnd*2:cwnd+1;series.push(cwnd);}
answer('cs-cn/tcp/tcp-congestion-control',0,series.join(','));
answer('cs-cn/tcp/socket-api',0,2+1);
answer('cs-cn/dns-http/dns',0,[20,30,40,50].reduce((n,x)=>n+x));
answer('cs-cn/dns-http/http',0,6*2*30);
answer('cs-cn/dns-http/http',1,2*40+((20+60)*1000*8/8e6)*1000);
const diagram=id=>map.get(id).chapters[0].diagram;
a.deepEqual(diagram('cs-os/memory/virtual-memory').edges.filter(e=>e.from==='valid').map(e=>e.label).sort(),['False','True']);
for(const id of ['cs-cn/ipv4/ipv4-and-fragmentation','cs-cn/ipv4/cidr-addressing']){const d=diagram(id);a.equal(d.kind,'graph');a.equal(new Set(d.edges.map(e=>e.from)).size,1);}
a.ok(diagram('cs-cn/ipv4/nat').edges.some(e=>e.from==='n'&&e.to==='s'&&e.label==='public:40001/40002'));
console.log('Group B DB/CN: closure/key enumeration, set joins/division, SQL bag simulation, storage sizing, timing, CRC, routing, fragmentation, TCP, branch/diagram data verified');
