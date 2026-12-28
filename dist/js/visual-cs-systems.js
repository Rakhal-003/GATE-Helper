/* Bounded, deterministic CS system and design-technique experiments. */
(function(){
'use strict';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const int=(v,min,max,label)=>{if(!/^\d+$/.test(String(v).trim())||!Number.isSafeInteger(Number(v))||Number(v)<min||Number(v)>max)throw Error(label+' must be an integer from '+min+' to '+max+'.');return Number(v)};
const field=(name,id,value)=>'<label class="vl-field"><span>'+esc(name)+'</span><input id="'+id+'" value="'+esc(value)+'"></label>';
const select=(name,id,opts)=>'<label class="vl-field"><span>'+esc(name)+'</span><select id="'+id+'">'+opts.map(([v,t],i)=>'<option value="'+esc(v)+'"'+(!i?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
const metric=(k,v)=>'<div class="vl-metric"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const table=(head,rows,caption)=>'<div class="vl-table-wrap"><table class="vl-table"><caption class="vl-subtitle">'+esc(caption)+'</caption><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const chips=(title,values,active=()=>false)=>'<p class="vl-subtitle">'+esc(title)+'</p><div class="vl-flow">'+(values.length?values.map((v,i)=>'<span class="'+(active(v,i)?'vl-active':'')+'">'+esc(v)+'</span>').join(''):'<em>None</em>')+'</div>';
const fmt=v=>v===null?'∞':v;
function intervalSteps(raw){
 const tokens=String(raw).split(',');if(tokens.length>10)throw Error('Enter 1–10 intervals.');
 const intervals=tokens.map((t,i)=>{const m=t.trim().match(/^(\d{1,2})-(\d{1,2})$/);if(!m||Number(m[1])>=Number(m[2]))throw Error('Use positive-duration start-end pairs, e.g. 0-3,2-5.');return {id:i+1,start:Number(m[1]),end:Number(m[2])}}).sort((a,b)=>a.end-b.end||a.start-b.start||a.id-b.id);
 let last=null,chosen=[],steps=[];
 const snap=(message,active=null,action='start')=>steps.push({message,active,action,last,intervals:intervals.map(x=>({...x})),chosen:[...chosen]});
 snap('Sort by finish time, breaking equal finishes by start and input order. No activity selected.');
 for(const it of intervals){if(last===null||it.start>=last){chosen.push(it.id);last=it.end;snap('Select activity A'+it.id+' ('+it.start+'–'+it.end+'). It starts at or after the previous selection finishes.',it.id,'accept');}
  else snap('Skip A'+it.id+' because it starts at '+it.start+', before the last selected finish '+last+'.',it.id,'reject');}
 snap('All activities considered. The chosen nonoverlapping set has maximum cardinality.',null,'done');return steps;
}
function vector(raw,label){const parts=String(raw).split(',');if(!parts.length||parts.length>3)throw Error('Use 1–3 resource types.');return parts.map(x=>int(x,0,15,label));}
function matrix(raw,label,m){const rows=String(raw).split(';');if(rows.length>5)throw Error('Use 1–5 processes.');return rows.map(row=>{const a=vector(row,label);if(a.length!==m)throw Error('Every row must contain '+m+' resource counts.');return a;});}
function bankerSteps(av,al,mx){
 const available=vector(av,'Available'),allocation=matrix(al,'Allocation',available.length),max=matrix(mx,'Maximum claim',available.length);
 if(max.length!==allocation.length||max.some((r,i)=>r.some((x,j)=>x<allocation[i][j])))throw Error('Row counts must agree, and maximum must be at least allocation.');
 const need=max.map((r,i)=>r.map((x,j)=>x-allocation[i][j])),work=[...available],order=[],steps=[];let safe=null;
 const snap=(message,active=null,action='start')=>steps.push({message,active,action,safe,available:[...available],allocation:allocation.map(x=>[...x]),max:max.map(x=>[...x]),need:need.map(x=>[...x]),work:[...work],order:[...order]});
 snap('Compute Need = Max − Allocation. Work initially equals Available.');
 while(order.length<allocation.length){
  const i=need.findIndex((r,i)=>!order.includes(i)&&r.every((x,j)=>x<=work[j]));
  if(i<0){safe=false;snap('No unfinished process has Need ≤ Work in every resource. No safe completion sequence exists.',null,'unsafe');return steps;}
  for(let j=0;j<work.length;j++)work[j]+=allocation[i][j];
  order.push(i);snap('P'+i+' can complete because its Need fits Work; on completion return its current allocation to Work.',i,'finish');
 }
 safe=true;snap('Every process can complete in this order. The current state is safe.',null,'safe');return steps;
}
const nfas={
 suffix:{states:['q0','q1','q2'],accept:'q2',start:'q0',trans:{q0:{0:['q0','q1'],1:['q0']},q1:{1:['q2']},q2:{}},label:'(0|1)*01'},
 union:{states:['s','a','b','c','f'],accept:'f',start:'s',trans:{s:{e:['a','b']},a:{0:['a'],1:['f']},b:{1:['c']},c:{0:['f']},f:{}},label:'0*1 | 10'}
};
function closureE(model,initial){const set=new Set(initial);let changed=true;while(changed){changed=false;for(const q of [...set])for(const z of model.trans[q]?.e||[])if(!set.has(z)){set.add(z);changed=true;}}return model.states.filter(q=>set.has(q));}
function nfaSteps(raw,mode){
 const input=String(raw).trim();if(!/^[01]{0,20}$/.test(input))throw Error('Enter at most 20 binary symbols (empty string allowed).');const model=nfas[mode];if(!model)throw Error('Choose an NFA.');
 let active=closureE(model,[model.start]),steps=[];
 const snap=(i,message,symbol=null)=>steps.push({i,message,symbol,input,mode,label:model.label,active:[...active],states:[...model.states],accept:model.accept,start:model.start,trans:model.states.map(q=>[q,...['e','0','1'].map(k=>(model.trans[q]?.[k]||[]).join(', ')||'—')]),accepted:i===input.length?active.includes(model.accept):null});
 snap(0,'Compute ε-closure of the start state.'+(input.length===0?' Then test acceptance of the empty string.':''));
 for(let i=0;i<input.length;i++){const bit=input[i],moves=active.flatMap(q=>model.trans[q]?.[bit]||[]);active=closureE(model,moves);snap(i+1,'Read '+bit+', take every matching transition, union the destinations, then apply ε-closure. Active: '+(active.join(', ')||'∅')+'.'+(i===input.length-1?' Input complete.':''),bit);}
 return steps;
}
function closureSteps(attributes,fdRaw,seed){
 const attr=String(attributes).trim().toUpperCase();if(!/^[A-F]{1,6}$/.test(attr)||new Set(attr).size!==attr.length)throw Error('Universe is 1–6 distinct attributes A–F.');
 const universe=[...attr].sort(),parse=(x,allowEmpty=false)=>{x=String(x).trim().toUpperCase();if(allowEmpty&&x==='')return [];if(!x||!/^[A-F]+$/.test(x)||[...x].some(ch=>!universe.includes(ch)))throw Error('Every attribute must belong to the universe.');return [...new Set(x)].sort();};
 const tokens=String(fdRaw).trim()===''?[]:String(fdRaw).split(',');if(tokens.length>10)throw Error('At most 10 FDs.');const fds=tokens.map(t=>{const m=t.trim().match(/^([A-F]*)\s*>\s*([A-F]+)$/i);if(!m)throw Error('Use A>B, BC>D notation (empty left side allowed).');return [parse(m[1],true),parse(m[2])];});
 const input=parse(seed,true),sets=[];for(let mask=0;mask<2**universe.length;mask++)sets.push(universe.filter((_,i)=>mask>>i&1));sets.sort((a,b)=>a.length-b.length||a.join('').localeCompare(b.join('')));
 const calc=initial=>{const c=new Set(initial);let changed=true;while(changed){changed=false;for(const [lhs,rhs] of fds)if(lhs.every(a=>c.has(a)))for(const a of rhs)if(!c.has(a)){c.add(a);changed=true;}}return [...c].sort()};
 const keys=sets.filter(x=>calc(x).length===universe.length&&!sets.some(y=>y.length<x.length&&y.every(a=>x.includes(a))&&calc(y).length===universe.length)).map(x=>x.join(''));
 const prime=new Set(keys.join('')),secondBad=[],thirdBad=[],bcnfBad=[];
 for(const x of sets){const c=calc(x),superkey=c.length===universe.length,nontrivial=c.filter(a=>!x.includes(a));for(const a of nontrivial){
  const fd=(x.join('')||'∅')+' → '+a;
  if(!superkey){bcnfBad.push(fd);if(!prime.has(a))thirdBad.push(fd);}
  if(!prime.has(a)&&keys.some(k=>x.length<k.length&&x.every(a=>k.includes(a))))secondBad.push(fd);
 }}
 let c=new Set(input),steps=[];
 const snap=(message,active=null,done=false)=>steps.push({message,active,done,universe:[...universe],input:[...input],fds:fds.map(f=>f.map(a=>a.join('')||'∅')),closure:[...c].sort(),keys:done?[...keys]:[],second:done?!secondBad.length:null,third:done?!thirdBad.length:null,bcnf:done?!bcnfBad.length:null,violations:done?[secondBad[0]||'None',thirdBad[0]||'None',bcnfBad[0]||'None']:[]});
 snap('Start X⁺ with the attributes of X. Apply any dependency whose determinant is already in the closure.');
 let changed=true;while(changed){changed=false;for(const [i,[lhs,rhs]] of fds.entries())if(lhs.every(a=>c.has(a))){const add=rhs.filter(a=>!c.has(a));if(add.length){add.forEach(a=>c.add(a));changed=true;snap('Apply '+(lhs.join('')||'∅')+' → '+rhs.join('')+'; add '+add.join(', ')+'.',i);}}}
 snap('Closure fixed point. Exhaustively checking the small universe gives candidate keys and normal-form counterexamples (assuming 1NF).',null,true);return steps;
}
function crcSteps(raw,g,mode){
 const bits=String(raw).trim();g=String(g).trim();if(!/^[01]+$/.test(bits)||bits.length>(mode==='check'?20:16))throw Error('Use 1–16 data bits or up to 20 received frame bits.');
 if(!/^1[01]{0,3}1$/.test(g))throw Error('Generator must be 2–5 bits and start/end in 1.');
 if(!['encode','check'].includes(mode))throw Error('Choose encode or check.');
 if(mode==='check'&&bits.length<g.length)throw Error('Received frame must be at least as long as generator.');
 const r=g.length-1,original=mode==='encode'?bits+'0'.repeat(r):bits,rem=original.split('').map(Number),steps=[];
 const snap=(message,index=null,done=false)=>{const remainder=done?rem.slice(-r).join(''):null;steps.push({message,index,done,mode,bits,g,original,work:rem.join(''),remainder,codeword:done&&mode==='encode'?bits+remainder:null,valid:done&&mode==='check'?!remainder.includes('1'):null});};
 snap(mode==='encode'?'Append '+r+' zero bits to the data before modulo-2 division.':'Divide the complete received frame by the same generator.');
 for(let i=0;i<=rem.length-g.length;i++){
  if(rem[i]){for(let j=0;j<g.length;j++)rem[i+j]^=Number(g[j]);snap('Leading bit is 1: align generator at bit '+i+' and XOR.',i);}
  else snap('Leading bit at '+i+' is already zero: advance without XOR.',i);
 }
 snap(mode==='encode'?'Append the final '+r+' remainder bits to the original data to form a codeword.':'Check the final remainder. Nonzero means a detected error; zero does not guarantee that transmission was error-free.',null,true);return steps;
}
function dvSteps(raw){
 const parts=String(raw).split(',');if(parts.length>12)throw Error('Enter at most 12 links.');const seen=new Set(),edges=parts.map(t=>{const m=t.trim().match(/^([A-F])-([A-F]):(\d{1,2})$/i);if(!m)throw Error('Use A-B:4, B-C:2 format, nonnegative weights 0–99.');const [a,b]=m.slice(1,3).map(x=>x.toUpperCase()).sort(),k=a+b;if(a===b||seen.has(k))throw Error('Use distinct endpoints; no duplicate links.');seen.add(k);return [a,b,Number(m[3])];});
 const nodes=[...new Set(edges.flatMap(e=>e.slice(0,2)))].sort(),n=nodes.length;
 const adj=nodes.map((x,i)=>nodes.map((y,j)=>i===j?0:null));for(const [a,b,w] of edges){const i=nodes.indexOf(a),j=nodes.indexOf(b);adj[i][j]=adj[j][i]=w}
 let dist=adj.map(r=>[...r]),steps=[];
 const snap=(round,message,changes,stable)=>steps.push({round,message,changes,stable,nodes:[...nodes],edges:edges.map(e=>[...e]),dist:dist.map(r=>[...r])});
 snap(0,'Initialize distance vectors with self cost 0, direct-neighbor link costs and infinity for unknown destinations.',0,false);
 for(let round=1;round<=n;round++){const previous=dist,updated=previous.map(r=>[...r]);let changes=0;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++)if(i!==k&&adj[i][k]!==null&&previous[k][j]!==null){const cand=adj[i][k]+previous[k][j];if(updated[i][j]===null||cand<updated[i][j])updated[i][j]=cand;}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(updated[i][j]!==previous[i][j])changes++;
  dist=updated;snap(round,changes?'Every router applies the same previous-round vectors; '+changes+' cost entries improve.':'No entry improves. The vectors have converged for this fixed topology.',changes,!changes);if(!changes)break;
 }return steps;
}
function intervalSVG(s){
 const w=550,h=34+s.intervals.length*30,hi=Math.max(...s.intervals.map(x=>x.end),1),x=t=>60+t*470/hi;
 return '<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Activity intervals in sorted finish order. Selected activities and exact times are also shown in the table." style="width:100%;height:auto;max-height:380px">'+s.intervals.map((it,i)=>{const y=15+i*30,yes=s.chosen.includes(it.id),active=it.id===s.active;return '<text x="10" y="'+(y+12)+'" font-size="13" fill="var(--text)">A'+it.id+'</text><rect x="'+x(it.start)+'" y="'+y+'" width="'+(x(it.end)-x(it.start))+'" height="17" rx="4" fill="var(--surface)" stroke="var('+(active?'--orange':yes?'--green':'--muted')+')" stroke-width="'+(active||yes?3:1.5)+'"/>'}).join('')+'<text x="60" y="'+(h-5)+'" font-size="12" fill="var(--text)">0</text><text x="530" y="'+(h-5)+'" font-size="12" text-anchor="end" fill="var(--text)">'+hi+'</text></svg>';
}
const sims=[
{id:'greedy-activities',title:'Interval scheduling · greedy',track:'CS',icon:'◷',accent:'orange',descr:'Finish earliest, select most activities.',intro:'With one resource and equal-value half-open activities, maximize the number of compatible intervals.',controls:()=>field('Intervals (start-end)','vl-act-time','0-2,1-3,2-6,3-4,4-5,5-6'),build:g=>intervalSteps(g('vl-act-time')),draw:s=>({html:intervalSVG(s)+table(['Activity','Start','Finish','Status'],s.intervals.map(x=>['A'+x.id,x.start,x.end,s.chosen.includes(x.id)?'Selected':s.active===x.id?'Rejected':'Not selected']),'Sorted by finish'),metrics:metric('Selected',s.chosen.length)+metric('Last finish',s.last??'—')+metric('Phase',s.action)}),learn:'The exchange argument makes earliest finish safe for unweighted interval scheduling; other greedy choices need different correctness proofs.'},
{id:'banker-safety',title:'Banker’s safety check',track:'CS',icon:'◫',accent:'green',descr:'Find a safe completion order.',intro:'Check if processes can hypothetically complete after receiving remaining declared resource needs.',controls:()=>field('Available vector','vl-safe-av','3,3,2')+field('Current allocation (rows separated by ;)','vl-safe-al','0,1,0;2,0,0;3,0,2;2,1,1;0,0,2')+field('Max claims (same rows)','vl-safe-max','7,5,3;3,2,2;9,0,2;2,2,2;4,3,3'),build:g=>bankerSteps(g('vl-safe-av'),g('vl-safe-al'),g('vl-safe-max')),draw:s=>({html:table(['Process','Allocation','Max','Need','Status'],s.need.map((v,i)=>['P'+i,s.allocation[i].join(','),s.max[i].join(','),v.join(','),s.order.includes(i)?'Finished':'Unfinished']),'Resource vectors')+chips('Work (each resource count)',s.work)+chips('Chosen safe sequence prefix',s.order.map(i=>'P'+i)),metrics:metric('Finished',s.order.length+'/'+s.need.length)+metric('State',s.safe===null?'Checking':s.safe?'Safe':'Unsafe')+metric('Work',s.work.join(', '))}),learn:'Safety is existence of a completion sequence under maximum claims, not a direct observation of deadlock.'},
{id:'regex-nfa',title:'Regex → NFA state sets',track:'CS',icon:'◎',accent:'blue',descr:'Follow all possible paths.',intro:'Trace a fixed nondeterministic automaton for each of two regular expressions, including ε-closure.',controls:()=>select('Regular expression','vl-nfa-model',[['suffix','(0|1)*01'],['union','0*1 | 10']])+field('Binary input (empty allowed)','vl-nfa-input','1101'),build:g=>nfaSteps(g('vl-nfa-input'),g('vl-nfa-model')),draw:s=>({html:chips('Input prefix read',[...s.input].map((v,i)=>i<s.i?v:'·'+v),(v,i)=>i===s.i-1)+chips('Current active subset',s.active)+table(['State','ε','0','1'],s.trans.map(row=>[row[0]+(row[0]===s.start?' (start)':'')+(row[0]===s.accept?' (accept)':''),...row.slice(1)]),'NFA transition relation'),metrics:metric('Symbols read',s.i+'/'+s.input.length)+metric('Active states',s.active.length)+metric('Acceptance',s.accepted===null?'Pending':s.accepted?'Accept':'Reject')}),learn:'An NFA accepts if at least one current state belongs to the accepting set after the entire input is consumed.'},
{id:'attribute-closure',title:'Attribute closure & normal forms',track:'CS + DA',icon:'↪',accent:'green',descr:'Find keys and dependency violations.',intro:'Follow functional dependencies to closure; exhaustively analyze candidate keys and 2NF, 3NF, BCNF for a bounded relation.',controls:()=>field('Attribute universe','vl-fd-universe','ABC')+field('Functional dependencies (A>B format)','vl-fd-rules','AB>C,C>B')+field('Initial attribute set (empty allowed)','vl-fd-seed','C'),build:g=>closureSteps(g('vl-fd-universe'),g('vl-fd-rules'),g('vl-fd-seed')),draw:s=>({html:chips('Current closure',s.closure)+table(['FD','Left','Right'],s.fds.map((x,i)=>[(i===s.active?'Applied ':'')+(i+1),...x]),'Functional dependencies')+chips('Candidate keys (computed at fixed point)',s.keys.map(k=>k||'∅'))+(s.done?table(['Form','Result','Violation witness'],[['2NF',s.second?'Yes':'No',s.violations[0]],['3NF',s.third?'Yes':'No',s.violations[1]],['BCNF',s.bcnf?'Yes':'No',s.violations[2]]],'Assuming atomic attributes (1NF)'):''),metrics:metric('Closure size',s.closure.length+'/'+s.universe.length)+metric('Candidate keys',s.done?s.keys.length:'Pending')+metric('BCNF',s.done?(s.bcnf?'Yes':'No'):'Pending')}),learn:'X⁺ contains exactly the attributes functionally determined by X under the given FDs; bounded enumeration tests implied nontrivial dependencies.'},
{id:'crc-division',title:'CRC modulo-2 division',track:'CS',icon:'⊕',accent:'blue',descr:'Generate and verify check bits.',intro:'Use textbook binary polynomial division with XOR, no carries, and a generator starting and ending in 1.',controls:()=>select('Mode','vl-crc-mode',[['encode','Encode data'],['check','Check received frame']])+field('Data bits or received frame','vl-crc-data','110101')+field('Generator bits','vl-crc-gen','1011'),build:g=>crcSteps(g('vl-crc-data'),g('vl-crc-gen'),g('vl-crc-mode')),draw:s=>({html:chips('Initial dividend',[...s.original])+chips('Generator',[...s.g])+chips('Current XOR work bits',[...s.work],(v,i)=>s.index!==null&&i>=s.index&&i<s.index+s.g.length)+(s.done?chips(s.mode==='encode'?'Transmitted codeword':'Remainder',[...(s.codeword||s.remainder)]):''),metrics:metric('CRC bits',s.g.length-1)+metric('Remainder',s.remainder??'Pending')+metric('Result',!s.done?'Working':s.mode==='encode'?'Encoded':s.valid?'No detected error':'Error detected')}),learn:'Polynomial division is over GF(2); a valid transmitted codeword is divisible by the generator. A zero syndrome does not prove no corruption.'},
{id:'distance-vector',title:'Distance-vector routing',track:'CS',icon:'⇄',accent:'green',descr:'Relax paths using neighbor vectors.',intro:'Compare synchronous Bellman-style updates on a static undirected, nonnegative-cost topology.',controls:()=>field('Edges (A-B:cost)','vl-dv-edges','A-B:3,B-C:1,A-C:8,C-D:2'),build:g=>dvSteps(g('vl-dv-edges')),draw:s=>({html:table(['From / To',...s.nodes],s.dist.map((r,i)=>[s.nodes[i],...r.map(fmt)]),'Distance vectors by router')+chips('Link costs',s.edges.map(e=>e[0]+'–'+e[1]+': '+e[2])),metrics:metric('Round',s.round)+metric('Improved entries',s.changes)+metric('Converged',s.stable?'Yes':'No')}),learn:'Update from neighbor-advertised distances. Link state instead shares topology and calculates paths locally; this lab does not simulate route failures.'}
];
const source='Original bounded teaching model; GATE 2027 syllabus references via https://gate2027.iitm.ac.in/exam_papers_and_syllabus. Original questions, not official previous-year questions.';
const r=(id,paper,subject,topic,lab,title,intro,why,example,question,answer,trap,math,pseudocode)=>({id,paper,subject,topic,lab,title,intro,why,example,question:'Original GATE-style '+question,answer,trap,math,pseudocode,source});
const records=[
r('cs-greedy-intervals','CS','cs-alg','greedy','greedy-activities','CS · Earliest-finish interval scheduling',
'Greedy algorithms pick a locally preferred feasible choice and commit to it. For unweighted activity scheduling on one resource, choose the activity that finishes earliest; the objective is maximum count, not maximizing value or occupied time.',
'Let e finish earliest among available activities. If an optimal schedule starts with a different activity f, replacing f by e cannot invalidate any later activity, since e ends no later than f. Therefore there exists an optimal schedule starting with e. The same argument applies to the remaining compatible activities. Sorting by finish costs O(n log n); one scan uses O(n).',
'For A1=(0,2), A2=(1,3), A3=(2,6), A4=(3,4), A5=(4,5), A6=(5,6), choose A1, A4, A5, A6. Endpoints touching are compatible in this half-open model. Four activities are feasible.',
'MCQ: Which choice always has an optimal continuation for maximum-cardinality interval scheduling? A earliest start; B longest duration; C earliest finish among compatible activities; D highest numerical label.','C. The exchange argument preserves feasibility and count; other choices can block future activities.',
'This proof does not apply to weighted interval scheduling or arbitrary greedy algorithms. Here time intervals have positive duration, start/end are integer and one resource can run one activity at a time.',
'Compatible iff start ≥ previous finish for [start, finish); time Θ(n log n) including sort.',
'sort by finish time\nlast = none\nfor interval in order:\n  if last is none or interval.start≥last: select; last=interval.finish'),
r('cs-deadlock-banker','CS','cs-os','deadlock','banker-safety','CS · Banker safety and deadlock avoidance',
'Deadlock occurs when processes wait indefinitely for resources held by each other. A safe allocation is one with at least one hypothetical order in which all declared maximum claims can be satisfied and all processes complete.',
'Need = Max−Allocation. Start Work=Available. If an unfinished process’s entire Need fits Work componentwise, grant that need hypothetically; after its completion its resources (including the just-granted amount) are returned, so the net update adds only its former allocation to Work. Repeating eligible completions can only increase Work. If no unfinished process fits, no safe order could continue in that state. The actual OS need not execute this hypothetical sequence.',
'Available=(1,0), allocation P0=(0,1), P1=(1,0), max P0=(1,1), P1=(1,1). Need P0=(1,0), P1=(0,1). P0 completes first, returning its held resource: Work=(1,1). Then P1 completes and Work=(2,1).',
'MCQ: An unsafe state necessarily means which statement? A current deadlock has already occurred; B a safe completion sequence cannot be guaranteed under claims; C all resources are free; D every process has finished.','B. Unsafe may lead to deadlock depending on requests, but it is not proof of an already deadlocked state.',
'Need ≤ Work must hold for every component; comparing vector sums is wrong. Add Allocation, not Max or Need, to Work at a hypothetical completion. This is the safety check, not the complete Banker resource-request algorithm.',
'Needᵢ = Maxᵢ − Allocationᵢ; eligible if Needᵢⱼ ≤ Workⱼ ∀j; Work ← Work+Allocationᵢ.',
'Work=Available; finished=empty\nwhile a not-finished process has Need≤Work:\n  Work+=its Allocation; mark finished\nreturn safe iff all finished'),
r('cs-regex-nfa','CS','cs-toc','regex','regex-nfa','CS · Regular expressions and nondeterministic automata',
'A regular expression describes a language; an NFA recognizes it using a finite set of states with possibly several next states per symbol. ε transitions consume no input. This lab provides two explicit NFAs, not an arbitrary regex compiler.',
'The current set represents every reachable state after reading a prefix, including epsilon moves. To read one symbol, take the union of all transitions from that set, then apply epsilon closure. By induction on prefix length, the next set represents exactly all reachable states after that prefix. The entire input is accepted iff at least one state is accepting. A set of NFA states can be viewed as one possible DFA state (subset construction).',
'For (0|1)*01, from q0 read 0 to {q0,q1}; then 1 gives {q0,q2}. q2 is accepting, and the word ends in 01. For 0*1 | 10, the start ε-closure activates both branch states; 10 follows the second branch and accepts.',
'MCQ: For regex (0|1)*01 which word is accepted? A 010; B 101; C 111; D ε.','B. The word 101 ends with 01. All other options do not.',
'An NFA need not choose a single path, and visiting an accepting state midway is insufficient. The state subset may be empty. This lab models two example expressions, not regex-to-NFA construction for all expressions.',
'S₀=ε-closure({q₀}); Snext=ε-closure(⋃_{q∈S} δ(q,a)); accept iff Sfinal∩F≠∅.',
'S=epsilonClosure({start})\nfor a in entire input:\n  S=epsilonClosure(union of transitions(q,a) for q in S)\nreturn whether S contains an accept state'),
r('cs-normal-closure','CS','cs-db','normal','attribute-closure','CS · Functional dependencies and normal forms',
'A functional dependency X→Y states that equal X values in two legal tuples imply equal Y values. Attribute closure X⁺ is the set of attributes that follow from X under the given dependencies. A candidate key is a minimal attribute set whose closure includes the whole relation.',
'Repeated application of FDs grows the closure until a fixed point. A superkey determines every attribute; a candidate key has no smaller superkey subset. Assuming atomic fields, 2NF excludes nonprime attributes depending on a proper subset of a candidate key. For every implied nontrivial X→A, 3NF requires X a superkey or A prime; BCNF always requires X a superkey. This model enumerates all subsets of at most six attributes rather than checking only the listed FDs.',
'R(A,B,C), F={AB→C,C→B}. C⁺={B,C}, candidate keys AB and AC. B is prime (appears in AB), so C→B does not violate 3NF, but C is not a superkey, so BCNF fails. All attributes are prime; 2NF also holds.',
'MCQ: For the relation R(A,B,C) with A→B and B→C, which candidate key exists? A C; B B; C A; D BC.','C. A⁺={A,B,C}. B⁺={B,C}, C⁺={C}; supersets of A are not minimal.',
'Do not confuse attribute closure with FD-set closure. A superkey need not be minimal. Classification assumes 1NF and uses the entire provided FD theory, not transaction behavior. This lab does not generate lossless decompositions.',
'Initialize X⁺=X; add Y when Xleft⊆X⁺ and Xleft→Y. Key iff closure=R and no proper subset is superkey.',
'closure=seed\nrepeat for FDs L→R:\n  if L⊆closure: closure=closure∪R\nuntil no change\nexhaustively enumerate minimal superkeys and test normal forms'),
r('da-normal-closure','DA','da-db','normal','attribute-closure','DA · Dependencies, keys and redundant data',
'Data schemas use functional dependencies to describe which fields determine other fields. Candidate keys identify records minimally. Normalization analyzes dependency structure to reduce repeated facts and update anomalies; it is different from rescaling numerical features.',
'When a field group determines another group, closure can add new known fields. Iterating to a fixed point models transitive determination. Enumerating minimal superkeys identifies candidate keys and prime attributes. Assuming 1NF, 2NF forbids partial dependencies of nonprime fields, 3NF admits a non-superkey dependency only when its RHS attribute is prime, and BCNF excludes all non-superkey determinants of nontrivial dependencies.',
'For records with A=student ID, B=department code, C=department office, A→B and B→C imply A→C. A is the candidate key; B→C means nonprime office depends on a non-superkey determinant, breaking 3NF and BCNF.',
'MCQ: If DeptCode determines DeptOffice, why store the office separately from repeated student records? A create arbitrary duplicates; B reduce redundant copies and update inconsistency; C normalize a numeric scale; D remove every candidate key.','B. The same department fact can be stored once and referenced; decomposition must still be checked for losslessness.',
'Database normalization and feature normalization are distinct operations. A dependency is a semantic constraint over legal records, not inferred solely because observed rows seem correlated. This lab assumes 1NF and does not construct decompositions.',
'X⁺=all attributes implies X is a superkey; minimality identifies a candidate key.',
'start with seed attributes\napply every FD whose determinant is known until stable\nclassify candidate keys and inspect dependency witnesses'),
r('cs-crc-xor','CS','cs-cn','errors','crc-division','CS · Cyclic redundancy check and modulo-2 division',
'CRC appends check bits chosen using a binary generator polynomial G. Bits are coefficients over GF(2), where addition and subtraction are XOR. The transmitted polynomial should have zero remainder on division by G.',
'For r=deg(G), shift data left r bit positions (multiply by xʳ), divide over GF(2), and compute remainder R of degree <r. Appending R adds it to the shifted data, so the remainder becomes R⊕R=0. The receiver divides the full frame; any nonzero remainder proves a detectable error. Error patterns that themselves are multiples of G escape detection.',
'For data 1101 and generator 1011 (r=3), divide 1101000 by 1011 using XOR. Subtractions yield remainder 001; transmit 1101001, whose remainder is zero. Changing one bit yields a nonzero remainder for this generator.',
'NAT: If a generator polynomial bit pattern has length 5, how many CRC bits are appended?','4. The generator degree is 5−1, and the remainder has that many bit positions.',
'Do not use decimal subtraction, carry or borrow. A zero check remainder means no detected error, not a guarantee of correctness. This is a textbook CRC without practical protocol initial/final XOR, reflections or field-specific conventions.',
'r=deg(G); C(x)=M(x)xʳ+R(x) over GF(2); C mod G=0.',
'append r zeros (encoding only)\nscan each possible leading bit:\n  if it equals 1, XOR aligned generator into work bits\nremainder=last r bits\nencode by append or check for zero'),
r('cs-dv-static','CS','cs-cn','routing','distance-vector','CS · Distance vector and Bellman updates',
'Routers need destinations’ least-cost paths. Distance-vector routing exchanges each router’s current destination costs with neighbors and updates routes through those neighbors, rather than sharing the whole topology as in link-state routing.',
'At router u, D(u,v)=min over neighbors n of c(u,n)+D(n,v), with D(u,u)=0. Initially direct edges are known and all other costs are infinity. In this synchronous static model, after r rounds every shortest route using at most r+1 edges is available: append the first edge to a previous-round best suffix. With nonnegative weights a shortest route can be chosen simple and uses at most V−1 edges; the process converges.',
'AB=3, BC=1, AC=8, CD=2. Initially A sees C at cost 8. One round yields A→B→C cost 4; a later round gives A→B→C→D cost 6, improving the prior route through C. All routers update from the same previous-round table.',
'NAT: A has link costs to B=3 and C=8. B reports distance 4 to D; C reports 1. What cost does A compute via these neighbors?','7. min(3+4,8+1)=min(7,9)=7.',
'This model is a static synchronous approximation of distance-vector convergence, not RIP or count-to-infinity simulation. A routing table metric need not equal hop count; link-state constructs routes from shared topology rather than neighbor distance reports.',
'Dnext[u,v] = min(D[u,v], min_n(c(u,n)+D[n,v])); ∞ plus any cost stays ∞.',
'initialize self=0, direct links=c, others=∞\nrepeat synchronous rounds:\n  for each router and destination: relax from all neighbor vectors\nuntil no distance changes')
];
const lookup={
 'greedy-activities':s=>[['Current activity',s.active===null?'—':'A'+s.active],['Selected',s.chosen.map(i=>'A'+i).join(', ')||'None'],['Last finish',s.last??'—'],['Phase',s.action]],
 'banker-safety':s=>[['Available',s.available.join(', ')],['Work',s.work.join(', ')],['Just completed',s.active===null?'—':'P'+s.active],['Sequence',s.order.map(i=>'P'+i).join(' → ')||'None'],['Safe',s.safe===null?'Pending':s.safe?'Yes':'No']],
 'regex-nfa':s=>[['Expression',s.label],['Prefix',s.input.slice(0,s.i)||'ε'],['Active subset',s.active.join(', ')||'∅'],['Acceptance',s.accepted===null?'Pending':s.accepted?'Accept':'Reject']],
 'attribute-closure':s=>[['Seed',s.input.join('')||'∅'],['Closure',s.closure.join('')||'∅'],['Candidate keys',s.done?s.keys.map(x=>x||'∅').join(', '):'Pending'],['BCNF',s.done?s.bcnf?'Yes':'No':'Pending']],
 'crc-division':s=>[['Dividend',s.original],['Generator',s.g],['Work bits',s.work],['Remainder',s.remainder??'Pending']],
 'distance-vector':s=>[['Round',s.round],['Improved costs',s.changes],['Converged',s.stable?'Yes':'No'],...s.nodes.map((n,i)=>[n,s.dist[i].map(fmt).join(', ')])]
};
function detail(lab,s){const f=lookup[lab];return f?{reason:s.message,rows:f(s).map(([k,v])=>[k,String(v)])}:null;}
const literal=(prompt,answer,why)=>({prompt,answer:String(answer),why}),numeric=(prompt,answer,why)=>({prompt,answer:String(answer),numeric:Number(answer),why});
function prediction(lab,s,next){
 if(!next)return null;
 switch(lab){
 case 'greedy-activities':return next.action==='done'?null:literal('For next activity A'+next.active+', enter accept or reject.',next.action,next.message);
 case 'banker-safety':return next.active!==null?literal('Which lowest-index unfinished process can complete next? Enter P0, P1, etc.','P'+next.active,next.message):literal('Is the completed safety check safe or unsafe?',next.action,next.message);
 case 'regex-nfa':return numeric('After consuming the next symbol '+next.symbol+', how many states are active?',next.active.length,next.message);
 case 'attribute-closure':return next.done?numeric('How many candidate keys exist in this small relation?',next.keys.length,next.message):numeric('After applying FD '+(next.active+1)+', how many attributes are in the closure?',next.closure.length,next.message);
 case 'crc-division':return next.done?literal('Enter the final remainder, including leading zeros.',next.remainder,next.message):literal('At division position '+next.index+', what is the resulting leading work bit?',next.work[next.index],next.message);
 case 'distance-vector':{let i=0,j=1;outer:for(let a=0;a<s.nodes.length;a++)for(let b=0;b<s.nodes.length;b++)if(s.dist[a][b]!==next.dist[a][b]){i=a;j=b;break outer;}const target=next.dist[i][j];return target===null?literal('What is the next round cost from '+s.nodes[i]+' to '+s.nodes[j]+'? Enter inf if unknown.','inf',next.message):numeric('What is the next round cost from '+s.nodes[i]+' to '+s.nodes[j]+'?',target,next.message);}
 default:return null;
 }
}
window.GD_VISUAL_CS_SYSTEMS={simulations:sims,records,detail,prediction,algorithms:{intervalSteps,bankerSteps,nfaSteps,closureSteps,crcSteps,dvSteps}};
})();
