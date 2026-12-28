/* Deterministic bounded CS mathematical and digital hardware investigations. */
(function(){
'use strict';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const int=(x,min,max,label)=>{if(String(x).trim()===''||!Number.isInteger(Number(x))||Number(x)<min||Number(x)>max)throw Error(label+' must be an integer from '+min+' to '+max+'.');return Number(x)};
const field=(id,label,v,min,max)=>'<label class="vl-field"><span>'+esc(label)+'</span><input id="'+id+'" type="number" value="'+v+'" min="'+min+'" max="'+max+'" step="1"></label>';
const input=(id,label,v)=>'<label class="vl-field"><span>'+esc(label)+'</span><input id="'+id+'" value="'+esc(v)+'" type="text"></label>';
const select=(id,label,items)=>'<label class="vl-field"><span>'+esc(label)+'</span><select id="'+id+'">'+items.map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('')+'</select></label>';
const metric=(k,v)=>'<div class="vl-metric"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const table=(caption,cols,rows,active=-1)=>'<div class="vl-table-wrap" tabindex="0" role="region" aria-label="'+esc(caption)+'"><table class="vl-table"><caption class="vl-subtitle">'+esc(caption)+'</caption><thead><tr>'+cols.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(active===i?' style="background:color-mix(in srgb,var(--orange) 16%,var(--surface))"':'')+'>'+r.map((x,j)=>j===0?'<th scope="row">'+esc(x)+'</th>':'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const chips=(title,values,active=-1)=>'<p class="vl-subtitle">'+esc(title)+'</p><div class="vl-flow">'+values.map((v,i)=>'<span'+(i===active?' class="vl-active"':'')+'>'+esc(v)+'</span>').join('')+'</div>';
const bin=(x,n)=>x.toString(2).padStart(n,'0');
const statements={imp:['P → Q',(p,q)=>!p||q],equiv:['P ↔ Q',(p,q)=>p===q],demorgan:['¬(P ∧ Q)',(p,q)=>!(p&&q)],xor:['P ⊕ Q',(p,q)=>p!==q]};
function logicSteps(op){
 if(!Object.hasOwn(statements,op))throw Error('Choose one of the supported expressions.');const [expression,f]=statements[op];const rows=[],states=[];
 const snap=(message,next)=>states.push({expression,op,rows:rows.map(r=>[...r]),message,next,value:rows.at(-1)?.[2]??null});
 snap('Two propositions have four assignments; evaluate each independently.',[0,0]);
 for(let i=0;i<4;i++){const p=i>>1,q=i&1,v=Number(Boolean(f(p,q)));rows.push([p,q,v]);snap('For P='+p+', Q='+q+', '+expression+' is '+v+'.',i<3?[(i+1)>>1,(i+1)&1]:null);}
 return states;
}
function posetSteps(raw){
 const n=int(raw,1,60,'N'),nodes=Array.from({length:n},(_,i)=>i+1).filter(x=>n%x===0),pairs=[];
 for(const x of nodes)for(const y of nodes)if(x!==y&&y%x===0)pairs.push([x,y]);
 let edges=[],states=[];
 const snap=(message,candidate=null,keep=null)=>states.push({n,nodes:[...nodes],edges:edges.map(x=>[...x]),message,candidate,keep,value:edges.length});
 snap('Divisors of '+n+' form a finite partially ordered set under divisibility.');
 for(const [x,y] of pairs){const between=nodes.find(z=>z!==x&&z!==y&&z%x===0&&y%z===0),keep=between===undefined;if(keep)edges.push([x,y]);snap(keep?x+' | '+y+' with no divisor strictly between: draw the cover.':x+' | '+y+' but '+between+' lies between them: this relation is transitive, not a cover.',[x,y],keep)}
 if(!pairs.length)snap('There is only one divisor. It is both least and greatest; no edges are needed.');
 return states;
}
function chooseSteps(a,b){
 const n=int(a,0,10,'n'),r=int(b,0,n,'r'),triangle=[],states=[];
 const snap=(message,value=null)=>states.push({n,r,triangle:triangle.map(row=>[...row]),message,value});
 snap('Choose '+r+' among '+n+' distinct objects without order or replacement.');
 for(let i=0;i<=n;i++){const row=[];for(let j=0;j<=i;j++)row.push(j===0||i===j?1:triangle[i-1][j-1]+triangle[i-1][j]);triangle.push(row);snap('Row '+i+' combines the two parents above: choose 0 or all items gives 1.',i===n?row[r]:null);}
 return states;
}
function recurSteps(nn,aa,bb){
 const n=int(nn,1,12,'n'),a=int(aa,0,3,'Base T(1)'),b=int(bb,0,5,'Merge cost'),values=[a],steps=[];
 const snap=(message)=>steps.push({n,a,b,values:[...values],k:values.length,value:values.at(-1),message});
 snap('T(1) = '+a+' is the cost of a size-one subproblem.');
 for(let k=2;k<=n;k++){const p=values.at(-1);values.push(2*p+b);snap('T('+k+') = 2 × '+p+' + '+b+' = '+values.at(-1)+'. A problem branches into two equal subproblems.');}
 if(n===1)snap('The base case terminates; no recursive expansion is necessary.');
 return steps;
}
function kmapSteps(raw){
 const text=String(raw).trim();if(text&&!/^\d+(\s*,\s*\d+)*$/.test(text))throw Error('Enter comma-separated minterm numbers 0–7 (or an empty list).');
 const tokens=text?text.split(','):[];if(tokens.length>16)throw Error('At most 16 entries.');
 const terms=[...new Set(tokens.map(x=>int(x,0,7,'Minterm')))].sort((a,b)=>a-b),mask=terms.reduce((m,i)=>m|(1<<i),0),candidates=[];
 for(const a of [-1,0,1])for(const b of [-1,0,1])for(const c of [-1,0,1]){
 const pat=[a,b,c],cells=terms.filter(i=>pat.every((p,j)=>p===-1||((i>>(2-j))&1)===p));
 const literals=pat.filter(p=>p!==-1).length;if(cells.length!==2**(3-literals))continue;
 const cm=cells.reduce((m,i)=>m|(1<<i),0),term=pat.map((p,j)=>p===-1?'':(p===0?'¬':'')+'ABC'[j]).join('')||'1';
 candidates.push({cells,mask:cm,literals,term});}
 const best=new Map([[0,{groups:[],cost:[0,0]}]]);
 for(let m=0;m<256;m++){const state=best.get(m);if(!state)continue;for(const g of candidates){const nm=m|g.mask;if(nm===m)continue;const cost=[state.cost[0]+1,state.cost[1]+g.literals],prev=best.get(nm);if(!prev||cost[0]<prev.cost[0]||cost[0]===prev.cost[0]&&cost[1]<prev.cost[1])best.set(nm,{groups:[...state.groups,g],cost});}}
 const chosen=best.get(mask).groups,steps=[],groups=[];
 const snap=(message)=>steps.push({terms:[...terms],mask,candidates,groups:[...groups],chosen,covered:[...new Set(groups.flatMap(g=>g.cells))].sort((a,b)=>a-b),message,value:groups.length});
 snap('Place 1s at the given minterms in Gray-code order. All other cells contain 0.');
 for(const g of chosen){groups.push(g);snap('Choose group '+g.term+' covering '+g.cells.join(', ')+'. Varying variables disappear; this group retains '+g.literals+' literal(s).');}
 snap('Minimal sum of products under fewest-product-terms, then fewest-literals criterion: '+(groups.map(g=>g.term).join(' + ')||'0')+'.');
 return steps;
}
function adderSteps(ww,aa,bb){
 const w=int(ww,2,8,'Bit width'),lim=2**w,a=int(aa,0,lim-1,'A'),b=int(bb,0,lim-1,'B'),steps=[];
 let carry=0,result=0,rows=[],overflow=0;
 const snap=message=>steps.push({w,a,b,carry,result,rows:rows.map(x=>[...x]),overflow,value:carry,message});
 snap('An n-bit ripple adder adds from least significant bit to most significant bit. Initial carry is 0.');
 for(let i=0;i<w;i++){const x=(a>>i)&1,y=(b>>i)&1,cin=carry,s=x^y^cin;carry=(x&y)|(x&cin)|(y&cin);result|=s<<i;rows.push([i,x,y,cin,s,carry]);if(i===w-1)overflow=cin^carry;snap('Bit '+i+': '+x+' + '+y+' + '+cin+' = '+s+' with carry '+carry+'.');}
 return steps;
}
function twosSteps(ww,nn){
 const w=int(ww,2,8,'Bit width'),lim=2**w,n=int(nn,-lim/2,lim/2-1,'Signed integer'),negative=n<0,m=Math.abs(n),steps=[];
 const snap=(bits,message)=>steps.push({w,n,m,negative,bits,message,value:parseInt(bits,2)});
 snap(bin(m,w),'Write the magnitude in '+w+' bits.');
 if(negative){const inverted=bin((lim-1)^m,w);snap(inverted,'Invert every bit (one’s complement).');snap(bin((lim-m)%lim,w),'Add one and retain the low '+w+' bits. This is the two’s-complement encoding.');}
 else snap(bin(m,w),'The sign bit is 0; nonnegative values already use ordinary binary.');
 return steps;
}
function flipSteps(init,raw){
 const q0=int(init,0,1,'Initial Q'),d=String(raw).trim();if(!/^[01]{1,16}$/.test(d))throw Error('Use 1–16 sampled D bits, each 0 or 1.');
 const qs=[q0],steps=[],snap=message=>steps.push({q0,d,qs:[...qs],edge:qs.length-1,value:qs.at(-1),message});
 snap('Initial Q before the first rising edge: '+q0+'.');
 for(let i=0;i<d.length;i++){qs.push(Number(d[i]));snap('At rising edge '+(i+1)+', Q captures D='+d[i]+' and holds until the next edge.');}
 return steps;
}
function logicDraw(s){return {html:table(s.expression+' truth table',['P','Q','F'],s.rows,s.rows.length-1),metrics:metric('Rows evaluated',s.rows.length+' / 4')+metric('True assignments',s.rows.filter(r=>r[2]).length)};}
function posetDraw(s){
 const depth=x=>{let k=0;for(let p=2;p<=x;p++){while(x%p===0){x/=p;k++;}}return k;},levels=new Map();
 for(const x of s.nodes){const d=depth(x);if(!levels.has(d))levels.set(d,[]);levels.get(d).push(x)}
 const max=depth(s.n),h=70+max*55,points=new Map();for(const [d,l] of levels)l.forEach((x,i)=>points.set(x,[14+292*(i+1)/(l.length+1),h-35-d*55]));
 const edges=s.edges.map(([a,b])=>'<line x1="'+points.get(a)[0]+'" y1="'+points.get(a)[1]+'" x2="'+points.get(b)[0]+'" y2="'+points.get(b)[1]+'" stroke="currentColor" stroke-width="1.5"/>').join('');
 return {html:'<svg viewBox="0 0 320 '+h+'" role="img" aria-label="Hasse diagram of divisors by divisibility">'+edges+s.nodes.map(x=>{const [cx,cy]=points.get(x),active=s.candidate?.includes(x);return '<circle cx="'+cx+'" cy="'+cy+'" r="15" fill="var(--surface)" stroke="'+(active?'var(--orange)':'currentColor')+'" stroke-width="'+(active?3:1.5)+'"/><text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle" font-size="11" fill="currentColor">'+x+'</text>'}).join('')+'</svg>'+chips('Cover edges',s.edges.map(e=>e.join(' → '))),metrics:metric('Divisors',s.nodes.length)+metric('Covers',s.edges.length)};
}
function choiceDraw(s){return {html:s.triangle.map((row,i)=>chips('n = '+i,row,i===s.n?s.r:-1)).join('')+(s.triangle.length?'':'<p>Pascal triangle starts at 1.</p>'),metrics:metric('Target',s.n+' choose '+s.r)+metric('Result',s.value??'Not reached')};}
function recurrenceDraw(s){return {html:table('Two recursive calls per level',['k','Subproblem count at depth k−1','T(k)'],s.values.map((v,i)=>[i+1,2**i,v]),s.values.length-1),metrics:metric('Level',s.k)+metric('Cost',s.value)};}
function kmapDraw(s){
 const gray=[0,1,3,2],last=s.groups.at(-1);
 const rows=[0,1].map(a=>[a,...gray.map(b=>{const v=4*a+b;return 'm'+v+' = '+(s.terms.includes(v)?'1':'0')+(last?.cells.includes(v)?' ✓':'')})]);
 return {html:table('Gray-code map (✓ = latest selected group)',['A ╲ BC','00','01','11','10'],rows)+chips('Product terms selected',s.groups.map(g=>g.term),s.groups.length-1)+chips('Covered minterms',s.covered),metrics:metric('Groups',s.groups.length)+metric('Covered',s.covered.length+' / '+s.terms.length)};
}
function adderDraw(s){return {html:chips('Operand A (MSB left)',[...bin(s.a,s.w)],s.w-s.rows.length)+chips('Operand B (MSB left)',[...bin(s.b,s.w)],s.w-s.rows.length)+table('Ripple from bit 0 upward',['i','A','B','Cin','S','Cout'],s.rows,s.rows.length-1)+chips('Partial result (MSB left)',[...bin(s.result,s.w)],s.w-s.rows.length),metrics:metric('Bits processed',s.rows.length+' / '+s.w)+metric('Carry',s.carry)+metric('Signed overflow',s.rows.length===s.w?s.overflow:'Pending')};}
function twosDraw(s){return {html:chips('Sign bit at left',[...s.bits],0)+table('Ordinary bit position weights',['Bit','Weight','Value'],[...s.bits].map((v,i)=>[s.w-1-i,2**(s.w-1-i),v])),metrics:metric('Bit pattern',s.bits)+metric('Unsigned reading',parseInt(s.bits,2))+metric('Signed reading',s.bits[0]==='1'?parseInt(s.bits,2)-2**s.w:parseInt(s.bits,2))};}
function ffDraw(s){
 const w=320,dx=280/(s.d.length+1),x=i=>20+i*dx;
 const level=(bit,y)=>y-Number(bit)*18;
 let lines='';
 for(let i=1;i<=s.d.length;i++){const xi=x(i);lines+='<line x1="'+xi+'" y1="20" x2="'+xi+'" y2="108" stroke="'+(i===s.edge?'var(--orange)':'currentColor')+'" stroke-opacity="'+(i===s.edge?'1':'.35')+'" stroke-dasharray="3 2"/>';if(i<=s.edge)lines+='<circle cx="'+xi+'" cy="'+level(s.d[i-1],43)+'" r="4" stroke="currentColor" fill="var(--blue)"/>';}
 const path=s.qs.map((q,i)=>(i?'V':'M'+x(0)+' ')+level(q,99)+'H'+x(i+1)).join('');
 lines+='<path d="'+path+'" fill="none" stroke="var(--green)" stroke-width="2"/>';
 // D dots contain sampled bits only; connecting them would imply an unspecified continuous-time signal.
 return {html:'<svg viewBox="0 0 '+w+' 125" role="img" aria-label="D sample dots and stored Q at successive rising edges"><text x="4" y="36" font-size="10" fill="currentColor">D</text><text x="4" y="88" font-size="10" fill="currentColor">Q</text>'+lines+'</svg>'+table('Rising-edge samples (not physical propagation delays)',['Edge','Sample D','Captured Q'],s.qs.map((v,i)=>[i,i===0?'—':s.d[i-1],v]),s.edge),metrics:metric('Edge',s.edge)+metric('Q',s.value)};
}

const simulations=[
 {id:'truth-table-trace',title:'Propositional truth tables',track:'CS',icon:'¬',accent:'blue',descr:'Evaluate every P,Q assignment.',intro:'Explore implication, equivalence, negated conjunction and exclusive OR over two propositions.',controls:()=>select('csm-log-op','Expression',Object.entries(statements).map(([k,[v]])=>[k,v])),build:g=>logicSteps(g('csm-log-op')),draw:logicDraw,learn:'All assignments determine satisfiability and valid equivalence.'},
 {id:'divisor-hasse',title:'Divisibility and Hasse diagrams',track:'CS',icon:'◇',accent:'purple',descr:'Remove transitive edges from a poset.',intro:'Construct a divisor poset and keep only immediate cover relations.',controls:()=>field('csm-pos-n','Positive integer N',12,1,60),build:g=>posetSteps(g('csm-pos-n')),draw:posetDraw,learn:'A Hasse diagram depicts a partial order without self-loops or transitive edges.'},
 {id:'pascal-counting',title:'Combinations and Pascal triangle',track:'CS',icon:'△',accent:'green',descr:'Build n choose r without factorials.',intro:'Construct Pascal’s triangle using include/exclude choices.',controls:()=>field('csm-ch-n','Items n',5,0,10)+field('csm-ch-r','Chosen r',2,0,10),build:g=>chooseSteps(g('csm-ch-n'),g('csm-ch-r')),draw:choiceDraw,learn:'Partition subsets by whether they contain a particular item.'},
 {id:'recurrence-expansion',title:'Recurrence expansion',track:'CS',icon:'↳',accent:'orange',descr:'Trace a two-branch recurrence.',intro:'Solve T(k)=2T(k−1)+b using base cases and bottom-up expansion.',controls:()=>field('csm-re-n','Depth parameter n',5,1,12)+field('csm-re-a','Base cost T(1)',1,0,3)+field('csm-re-b','Per-node merge cost b',1,0,5),build:g=>recurSteps(g('csm-re-n'),g('csm-re-a'),g('csm-re-b')),draw:recurrenceDraw,learn:'A recurrence reduces each subproblem to smaller ones; repeated branches multiply work.'},
 {id:'kmap-minimization',title:'3-variable Karnaugh map',track:'CS',icon:'▦',accent:'blue',descr:'Find an exact minimal SOP cover.',intro:'Group 1s in Gray-code order, including wrapping columns.',controls:()=>input('csm-k-terms','Minterms 0–7','0,2,4,6'),build:g=>kmapSteps(g('csm-k-terms')),draw:kmapDraw,learn:'A power-of-two cube eliminates variables that change inside its cells.'},
 {id:'ripple-adder',title:'Ripple-carry full adder',track:'CS',icon:'+',accent:'orange',descr:'Trace sum, carry and overflow.',intro:'Watch full adders process bits from low to high in a fixed-width addition.',controls:()=>field('csm-ad-w','Width (bits)',4,2,8)+field('csm-ad-a','Unsigned operand A',7,0,255)+field('csm-ad-b','Unsigned operand B',3,0,255),build:g=>adderSteps(g('csm-ad-w'),g('csm-ad-a'),g('csm-ad-b')),draw:adderDraw,learn:'Carry propagates to the next higher position. Signed overflow is carry-in XOR carry-out of the sign bit.'},
 {id:'twos-encoding',title:'Two’s complement encoding',track:'CS',icon:'±',accent:'purple',descr:'Encode signed n-bit integers.',intro:'Convert a representable signed integer into its two’s-complement bit pattern.',controls:()=>field('csm-tw-w','Width (bits)',4,2,8)+field('csm-tw-n','Signed integer',-5,-128,127),build:g=>twosSteps(g('csm-tw-w'),g('csm-tw-n')),draw:twosDraw,learn:'Negative integers are encoded modulo 2ⁿ using inversion plus one.'},
 {id:'d-flip-flop',title:'D flip-flop edge capture',track:'CS',icon:'▣',accent:'green',descr:'Follow sampled inputs and stored state.',intro:'Explore ideal D flip-flop behavior on a series of rising-edge samples.',controls:()=>field('csm-ff-in','Initial Q',0,0,1)+input('csm-ff-d','D samples at rising edges','1011'),build:g=>flipSteps(g('csm-ff-in'),g('csm-ff-d')),draw:ffDraw,learn:'The flip-flop stores the D value sampled at an active clock edge.'}
];
const source='Original teaching model and original GATE-style question; not a PYQ. GATE 2027 CS syllabus: https://gate2027.iitm.ac.in/exam_papers_and_syllabus ; bounded demonstration, not exhaustive subtopic coverage.';
const record=(id,subject,topic,lab,title,intro,why,formula,algorithm,example,question,answer,trap)=>({id,paper:'CS',subject,topic,lab,title,intro,why,formula,algorithm,example,question:'Original GATE-style NAT: '+question,answer,trap,source});
const records=[
 record('cs-logic-truth','cs-math','logic','truth-table-trace','CS · Propositional evaluation','A proposition takes a truth value. A logical connective combines propositions into a new expression. Two variables have exactly four assignments.','Implication fails only when its premise is true and conclusion false; a false premise does not give a counterexample. Equivalence requires equal truth values. XOR requires unequal values. A truth table exhausts all assignments, giving a finite test for propositional entailment or equivalence.','P → Q ≡ ¬P ∨ Q; P ↔ Q ≡ (P → Q) ∧ (Q → P); ¬(P ∧ Q) ≡ ¬P ∨ ¬Q.','for each P in {0,1}:\n  for each Q in {0,1}:\n    evaluate F(P,Q)\ncompare the result columns of candidate expressions','For P → Q, assignments 00,01,10,11 give 1,1,0,1. There is exactly one counterexample and three satisfying assignments.','How many assignments falsify P → Q over two variables?','1. Only P=1,Q=0 makes ¬P∨Q false.','Do not confuse implication with its converse. This lab treats two-variable propositional connectives; quantified predicates require a domain and separate reasoning.'),
 record('cs-orders-hasse','cs-math','orders','divisor-hasse','CS · Partial orders and cover relations','A partial order is reflexive, antisymmetric and transitive. Divisibility on positive divisors of N has these properties. Its Hasse diagram draws only immediate cover edges upward.','If x divides y through an intermediate z, the edge x→y adds no new ordering information. Remove reflexive edges and transitive edges. The resulting cover graph plus reachability recovers the entire order. Least and greatest elements are 1 and N; for divisor lattices meet is gcd and join is lcm.','x ≼ y iff y mod x = 0; x ⋖ y iff x < y in order and no intermediate z; meet = gcd, join = lcm.','enumerate divisors D of N\nfor distinct x,y in D where x divides y:\n  if no z distinct from x,y with x|z and z|y: draw x→y','For N=12, divisors are 1,2,3,4,6,12. Covers are 1→2, 1→3, 2→4, 2→6, 3→6, 4→12, 6→12. Edge 1→12 is implied.','How many cover edges exist in the divisor poset of 12?','7. Enumerate proper divisor relations and discard those with an intermediate divisor.','Minimal does not mean least in a general poset. Divisibility is not ordinary numerical ordering. This lab covers divisor lattices only.'),
 record('cs-combinations-pascal','cs-math','combinatorics','pascal-counting','CS · Counting subsets without order','A combination chooses r distinct items from n without preserving their order. Partition all subsets of size r by whether a distinguished item is selected.','Subsets containing the last item choose r−1 among n−1; subsets without it choose r among n−1. The classes are disjoint and exhaustive. This proves Pascal’s identity, giving a bottom-up way to avoid large factorial intermediates.','C(n,r) = C(n−1,r−1)+C(n−1,r), C(n,0)=C(n,n)=1; C(n,r)=n!/(r!(n−r)!).','for i=0..n:\n  row edges ← 1\n  for j=1..i−1: row[j] ← prev[j−1]+prev[j]\nreturn row[r]','For 5 items, choosing 2: C(4,1)=4 and C(4,2)=6, so C(5,2)=10. Selecting A then B is the same subset as selecting B then A.','What is C(6,2)?','15. C(5,1)+C(5,2)=5+10, or 6×5/2.','Permutations differ from combinations; division by r! is justified for distinct items, no repetition. This lab does not count multisets.'),
 record('cs-recurrence-branches','cs-math','recurrences','recurrence-expansion','CS · Expanding binary recurrences','A recurrence relates cost at a problem size to costs of smaller problems. Here k is recursion depth parameter rather than input length; T(1)=a, T(k)=2T(k−1)+b.','A full binary expansion has 2^(k−1) leaves costing a each, and 2^(k−1)−1 internal nodes costing b each. Summing these two populations proves the closed form. It is also obtained by repeated substitution.','T(k) = a·2^(k−1) + b(2^(k−1)−1). For fixed a+b>0, Θ(2^k).','T ← a\nfor i from 2 to k:\n  T ← 2T + b\nreturn T','If a=b=1, T(1)=1,T(2)=3,T(3)=7,T(4)=15. At k=4 there are 8 leaf calls and 7 internal calls.','If T(1)=2 and T(k)=2T(k−1)+1, find T(4).','23. Eight leaves cost 16 and seven internal calls cost 7. Alternatively 2→5→11→23.','Do not infer Θ(2^n) for T(n)=2T(n/2)+b: it has logarithmic depth instead. Other recurrence forms and generating functions need separate analysis.'),
 record('cs-kmap-three','cs-dl','kmap','kmap-minimization','CS · Karnaugh maps and exact small covers','Place Boolean minterms in a grid whose adjacent Gray-code cells differ in one variable. A group of power-of-two cells contains all assignments for the variables being eliminated.','A cube with k free variables has 2^k minterms and a product term with exactly 3−k literals. Enumerate all legal cubes entirely within the 1-set. Select a cover of all 1s minimizing first the number of product terms, then total literals. This small search certifies optimality under that criterion.','F=Σm(S); a group of 2^k cells removes k literals; F=OR of selected product terms.','enumerate all 3-variable cubes (0,1,free per variable)\nkeep cubes contained in S\ndynamic programming over covered minterm bitsets\nminimize number of terms, then literal count','Σm(0,2,4,6) means all assignments with C=0. The four cells share ¬C even though the columns wrap across the edges. One group gives F=¬C.','How many literals remain after minimizing Σm(0,2,4,6)?','1. All four minterms share C=0, while A and B vary. The single implicant is ¬C.','Not every set of four cells is a valid cube; groups cannot include a 0. No don’t-care cells in this model; limited to three variables and SOP, not arbitrary circuit area.'),
 record('cs-comb-ripple','cs-dl','comb','ripple-adder','CS · Combinational full-adder circuits','A half adder combines two bits. A full adder additionally accepts the carry coming from a lower bit. A ripple adder wires stages together to add multi-bit operands.','Sum is the parity of its three inputs. Carry is their majority, since at least two ones sum to two or three and therefore contribute one to the next position. Chaining full adders from low to high preserves the arithmetic place-value invariant.','S=A⊕B⊕Cin; Cout=(A∧B)∨(A∧Cin)∨(B∧Cin); A+B = S + 2ᵂCout for final W-bit output S.','carry ← 0\nfor i from 0 to W−1:\n  sum[i] ← A[i] xor B[i] xor carry\n  carry ← majority(A[i], B[i], carry)','4-bit 7+3 = 0111+0011. Bit sums starting at bit 0: 0,1,0,1. Result 1010=10 unsigned; carry out is 0.','What is the unsigned four-bit result of 15+1?','0. The modulo-16 result is 0000 and final carry is 1.','A combinational circuit has no memory. Carry propagation delay grows with ripple stages; physical timing and gates beyond addition are outside this lab.'),
 record('cs-alu-ripple','cs-coa','alu','ripple-adder','CS · ALU addition and status flags','The arithmetic logic unit performs arithmetic and logical operations. In this model, addition uses a ripple-carry datapath and exposes carry and overflow flags.','Unsigned carry indicates a result beyond the available bit width. Signed overflow depends instead on whether two operands of the same sign yield a different sign. For two’s-complement addition, this equals XOR of carry-in and carry-out at the sign position.','Unsigned carry = floor((A+B)/2^W); signed V=Cin(MSB)⊕Cout(MSB).','add low to high with full adders\nrecord carry entering and leaving MSB\nset carry flag and signed-overflow flag independently','4-bit 0111+0011=1010. Interpreted unsigned, 7+3=10 fits. Interpreted signed, 7+3 exceeds +7; 1010 would mean −6. Thus C=0,V=1.','What is the signed-overflow flag when adding 0111 and 0001 in four bits?','1. Both operands have sign 0 and the result 1000 has sign 1.','Unsigned carry does not imply signed overflow; the ALU also needs operation selection and other status flags, not modelled here.'),
 record('cs-numbers-twos','cs-dl','numbers','twos-encoding','CS · Signed fixed-width integers','Two’s complement encodes the integers −2^(W−1) through 2^(W−1)−1 in W bits. The most significant bit has negative weight in the signed interpretation.','Unsigned modular arithmetic modulo 2^W gives the same bit pattern for n and n+2^W. For negative n, inverting |n| yields (2^W−1)−|n|; adding 1 yields 2^W−|n|, its unique representative modulo 2^W.','n in [−2^(W−1),2^(W−1)−1]; encode n mod 2^W; decode unsigned u as u−2^W when MSB=1.','check signed range\nwrite |n| in W bits\nif n<0: invert bits and add 1\nretain exactly W bits','Encode −5 in four bits: magnitude 0101, complement 1010, add 1→1011. Unsigned reading 11, signed reading 11−16=−5.','What signed decimal integer is encoded by 1101 with four bits?','−3. Unsigned 1101 is 13; subtract 16 because MSB=1.','The range is asymmetric; +8 cannot be encoded in four signed bits, −8 can. This is integer fixed-width encoding, not floating-point representation.'),
 record('cs-seq-dff','cs-dl','seq','d-flip-flop','CS · Sequential storage at clock edges','A sequential circuit stores state. A positive-edge-triggered D flip-flop samples D at each rising clock edge and holds Q between those edges.','Unlike a combinational gate, the flip-flop retains its previous state until the next active edge. In the idealized model it copies the sampled bit into Q. A sequence of these elements forms registers and state-machine memory.','Q(next)=D(active edge); Q holds between active edges.','initialize Q\nfor each rising-edge sample D:\n  Q ← D\n  record Q','Q starts 0. Samples 1,0,1,1 produce Q sequence 0,1,0,1,1 including the initial state. Changes to D between active edges do not update Q.','Q initially 1. If the rising-edge D samples are 0,0,1, what is Q just after the third edge?','1. The third sample is copied into Q, irrespective of earlier values.','A level-sensitive latch is not an edge-triggered flip-flop. No physical setup, hold, delay or metastability modelling; other flip-flop types require their own characteristic equations.')
];
function detail(lab,s){
 const rows=lab==='truth-table-trace'?[['Expression',s.expression],['Evaluated assignments',s.rows.length],['Last output',s.value??'—']]:lab==='divisor-hasse'?[['Divisors',s.nodes.join(', ')],['Candidate',s.candidate?.join(' → ')??'—'],['Covers retained',s.edges.length]]:lab==='pascal-counting'?[['Rows',s.triangle.length],['Target',s.n+' choose '+s.r],['Result',s.value??'Pending']]:lab==='recurrence-expansion'?[['Current k',s.k],['Previous costs',s.values.join(', ')],['Current cost',s.value]]:lab==='kmap-minimization'?[['1-set',s.terms.join(', ')||'Empty'],['Covered',s.covered.join(', ')||'None'],['Expression',s.groups.map(g=>g.term).join(' + ')||'0 (so far)']]:lab==='ripple-adder'?[['Processed bits',s.rows.length],['Result',bin(s.result,s.w)],['Carry',s.carry],['Signed overflow',s.rows.length===s.w?s.overflow:'Pending']]:lab==='twos-encoding'?[['Target integer',s.n],['Current bits',s.bits],['Unsigned reading',s.value]]:[['Current edge',s.edge],['Q',s.value],['Captured sequence',s.qs.join(' → ')]];
 return {reason:s.message,rows};
}
function prediction(lab,s,next){
 if(!next)return null;let prompt,value;
 if(lab==='truth-table-trace'){prompt='Evaluate '+s.expression+' for P='+s.next[0]+', Q='+s.next[1]+'. Enter 0 or 1.';value=next.value;}
 else if(lab==='divisor-hasse'){if(next.keep===null)return null;return {prompt:'Is '+next.candidate.join(' → ')+' a cover relation? Enter yes or no.',answer:next.keep?'yes':'no',why:next.message};}
 else if(lab==='pascal-counting'){if(next.triangle.length<2)return null;const row=next.triangle.at(-1);prompt='Compute the entry C('+(next.triangle.length-1)+',1) in the next row.';value=row[1];}
 else if(lab==='recurrence-expansion'){prompt='What is the next recurrence cost?';value=next.value;}
 else if(lab==='kmap-minimization'){if(next.groups.length===s.groups.length)return null;const g=next.groups.at(-1);prompt='How many literals remain in the product term covering cells '+g.cells.join(', ')+'?';value=g.literals;}
 else if(lab==='ripple-adder'){prompt='Compute the next full-adder carry out (0 or 1).';value=next.carry;}
 else if(lab==='twos-encoding'){prompt='What is the unsigned decimal reading of the next bit pattern?';value=next.value;}
 else if(lab==='d-flip-flop'){prompt='What Q is captured at the next edge? (0 or 1)';value=next.value;}
 else return null;
 return {prompt,answer:String(value),numeric:value,why:next.message};
}
window.GD_VISUAL_CS_FOUNDATIONS={simulations,records,detail,prediction,engines:{logicSteps,posetSteps,chooseSteps,recurSteps,kmapSteps,adderSteps,twosSteps,flipSteps}};
})();
