/* Bounded local teaching models for discrete math, databases, parsing and optimization. */
(function(){
'use strict';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const field=(title,id,value,type='text',attrs='')=>'<label class="vl-field"><span>'+esc(title)+'</span><input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';
const select=(title,id,options)=>'<label class="vl-field"><span>'+esc(title)+'</span><select id="'+id+'">'+options.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('')+'</select></label>';
const metric=(k,v)=>'<div class="vl-metric"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const table=(caption,head,rows)=>'<div class="vl-table-wrap"><table class="vl-table"><caption class="vl-subtitle">'+esc(caption)+'</caption><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const chips=(title,values,mark=()=>false)=>'<p class="vl-subtitle">'+esc(title)+'</p><div class="vl-flow">'+(values.length?values.map((v,i)=>'<span class="'+(mark(v,i)?'vl-active':'')+'">'+esc(v)+'</span>').join(''):'<em>Empty</em>')+'</div>';
const fmt=n=>String(Number(n.toFixed(8)));
const setText=xs=>'{'+xs.join(', ')+'}';
const integerSet=(raw,label)=>{
 const text=String(raw).trim();if(!text)return [];
 const xs=text.split(',');if(xs.length>12)throw Error(label+': use at most 12 comma-separated integers.');
 const ns=xs.map(v=>{if(!/^-?\d+$/.test(v.trim())||Math.abs(Number(v))>99)throw Error(label+': use integers from -99 to 99.');return Number(v)});
 return [...new Set(ns)].sort((a,b)=>a-b);
};
const operations={union:'A ∪ B',intersection:'A ∩ B',difference:'A − B',symmetric:'A △ B'};
function setSteps(aText,bText,op){
 if(!Object.hasOwn(operations,op))throw Error('Choose a set operation.');
 const a=integerSet(aText,'A'),b=integerSet(bText,'B'),universe=[...new Set([...a,...b])].sort((x,y)=>x-y);
 const output=[],steps=[];
 const snap=(action,message,element=null,inA=null,inB=null,include=null,processed=0)=>steps.push({a,b,op,universe,action,message,element,inA,inB,include,processed,output:[...output]});
 snap('start','Start with the candidate universe A ∪ B. A set contains each value at most once.');
 for(const [i,v] of universe.entries()){
  const x=a.includes(v),y=b.includes(v),include=op==='union'?x||y:op==='intersection'?x&&y:op==='difference'?x&&!y:x!==y;
  if(include)output.push(v);
  snap('inspect',v+' is '+(x?'in':'not in')+' A and '+(y?'in':'not in')+' B. '+(include?'Include':'Exclude')+' it.',v,x,y,include,i+1);
 }
 snap('finish','All candidate elements checked. The result is '+setText(output)+'.',null,null,null,null,universe.length);
 return steps;
}
function relation(text,label){
 const raw=String(text).trim();if(!raw)return [];
 const tokens=raw.split(',');if(tokens.length>6)throw Error(label+': at most 6 rows.');
 const seen=new Set(),out=[];
 for(const token of tokens){const m=token.trim().match(/^([A-Za-z0-9_-]{1,10}):([A-Za-z0-9_-]{1,12})$/);if(!m)throw Error(label+': use key:value rows, e.g. 2:Bob. Use letters, numbers, underscores or hyphens.');const id=m[1]+':'+m[2];if(!seen.has(id)){seen.add(id);out.push([m[1],m[2]])}}
 return out;
}
function joinSteps(lText,rText){
 const left=relation(lText,'Left relation'),right=relation(rText,'Right relation'),out=[],steps=[];
 const snap=(action,message,i=-1,j=-1)=>steps.push({left,right,action,message,i,j,out:out.map(r=>[...r]),checked:Math.max(0,i*right.length+j+1)});
 snap('start','Begin a nested-loop inner equijoin. Identical tuples in either input are collapsed under set semantics.');
 for(let i=0;i<left.length;i++)for(let j=0;j<right.length;j++){
  const match=left[i][0]===right[j][0];
  if(match)out.push([left[i][0],left[i][1],right[j][1]]);
  snap(match?'match':'skip','Compare key '+left[i][0]+' with '+right[j][0]+'. '+(match?'Equal: emit one joined tuple.':'Not equal: emit no tuple.'),i,j);
 }
 snap('finish','All pairs checked. Exactly '+out.length+' distinct tuples satisfy the join condition.',left.length,-1);
 return steps;
}
function parseSteps(raw){
 const input=String(raw).trim();if(!/^[()]{0,18}$/.test(input))throw Error('Enter at most 18 parentheses; empty input is allowed. No other symbols.');
 const stack=['$','S'],stream=input+'$',steps=[];let pos=0;
 const snap=(action,message,top=null,lookahead=null)=>steps.push({input,stream,pos,stack:[...stack],action,message,top,lookahead});
 snap('start','Initialize the stack with end marker $ and start symbol S. The top of the stack is on the right.');
 for(let i=0;i<4*input.length+5;i++){
  const top=stack.at(-1),look=stream[pos];
  if(top==='$'&&look==='$'){snap('accept','Both the stack and input are at $. Accept the complete string.',top,look);break;}
  if(top==='S'){
   stack.pop();
   if(look==='('){stack.push('S',')','S','(');snap('expand','Apply S → (S)S. Push its right-hand side in reverse order so ( is on top.',top,look);}
   else {snap('epsilon','Apply S → ε. This S contributes no characters, so pop it without consuming input.',top,look);}
  }else if(top===look){stack.pop();pos++;snap('match','Terminal '+top+' matches the lookahead. Pop it and consume one input character.',top,look);}
  else{snap('reject','Expected '+top+' but found '+look+'. The input cannot be derived by this grammar.',top,look);break;}
 }
 if(!['accept','reject'].includes(steps.at(-1).action))throw Error('Parser exceeded its teaching model bound.');
 return steps;
}
const number=(raw,min,max,label)=>{
 if(!String(raw).trim()||!Number.isFinite(Number(raw))||Number(raw)<min||Number(raw)>max)throw Error(label+' must be from '+min+' to '+max+'.');return Number(raw);
};
function optimizeSteps(a,c,d,start,eta,count){
 a=number(a,.5,3,'a');c=number(c,-3,3,'c');d=number(d,-3,3,'d');start=number(start,-5,5,'Starting x');eta=number(eta,.01,.3,'Learning rate');count=number(count,1,20,'Iteration count');
 if(!Number.isInteger(count))throw Error('Iteration count must be a whole number.');
 const steps=[];let x=start;
 const snap=(i,previous=null)=>steps.push({i,a,c,d,start,eta,count,x,previous,gradient:2*a*(x-c),loss:a*(x-c)**2+d,message:i===0?'Start at x = '+fmt(x)+'. Compute its slope and objective.':'Apply x ← x − η·f′(x) to obtain x = '+fmt(x)+'.'});
 snap(0);for(let i=1;i<=count;i++){const previous=x;x-=eta*2*a*(x-c);snap(i,previous)}return steps;
}
function setsDraw(s){
 const groups=[['Only A',s.a.filter(x=>!s.b.includes(x))],['A ∩ B',s.a.filter(x=>s.b.includes(x))],['Only B',s.b.filter(x=>!s.a.includes(x))]];
 return {html:'<svg viewBox="0 0 320 145" role="img" aria-label="Venn diagram with membership region sizes"><circle cx="122" cy="64" r="60" fill="var(--blue)" fill-opacity=".17" stroke="var(--blue)" stroke-width="2"/><circle cx="198" cy="64" r="60" fill="var(--green)" fill-opacity=".17" stroke="var(--green)" stroke-width="2"/>'+[[94,'A only',groups[0][1].length],[160,'Both',groups[1][1].length],[226,'B only',groups[2][1].length]].map(([x,label,n])=>'<text x="'+x+'" y="58" text-anchor="middle" font-size="10" fill="currentColor">'+esc(label)+'</text><text x="'+x+'" y="80" text-anchor="middle" fill="currentColor" font-size="16">'+n+'</text>').join('')+'</svg>'+groups.map(([k,v])=>chips(k,v,x=>x===s.element)).join('')+chips('Result so far',s.output,x=>x===s.element),metrics:metric('Operation',operations[s.op])+metric('Checked',s.processed+' / '+s.universe.length)+metric('Result size',s.output.length)};
}
function joinDraw(s){
 const rows=(rs,active)=>rs.map((r,i)=>[i===active?'▶ '+(i+1):String(i+1),...r]);
 return {html:table('Left relation',['Row','Key','Left value'],rows(s.left,s.i))+table('Right relation',['Row','Key','Right value'],rows(s.right,s.j))+table('Joined tuples so far',['Key','Left value','Right value'],s.out),metrics:metric('Pairs checked',s.checked+' / '+s.left.length*s.right.length)+metric('Result rows',s.out.length)};
}
function parseDraw(s){
 return {html:chips('Input (next symbol highlighted)',[...s.stream],(_,i)=>i===s.pos)+chips('Stack (rightmost is top)',s.stack,(_,i)=>i===s.stack.length-1)+table('Predictive parsing table',['Nonterminal','Lookahead (','Lookahead )','Lookahead $'],[['S','(S)S','ε','ε']]),metrics:metric('Action',s.action)+metric('Consumed',s.pos+' / '+s.input.length)};
}
function optDraw(s){
 const span=Math.max(1,Math.abs(s.start-s.c))*1.15,xlo=s.c-span,xhi=s.c+span,maxY=s.d+s.a*span**2;
 const px=x=>36+(x-xlo)/(xhi-xlo)*248,py=y=>135-(y-s.d)/(maxY-s.d)*115;
 const points=Array.from({length:51},(_,i)=>{const x=xlo+(xhi-xlo)*i/50;return px(x)+','+py(s.a*(x-s.c)**2+s.d)}).join(' ');
 return {html:'<svg viewBox="0 0 320 160" role="img" aria-label="Convex quadratic curve with minimum and current iterate"><path d="M36 20V135H284" fill="none" stroke="currentColor" stroke-opacity=".5"/><text x="36" y="149" fill="currentColor" font-size="10">'+fmt(xlo)+'</text><text x="284" y="149" text-anchor="end" fill="currentColor" font-size="10">'+fmt(xhi)+'</text><text x="160" y="152" text-anchor="middle" fill="currentColor" font-size="10">x</text><text x="12" y="13" fill="currentColor" font-size="10">f(x)</text><polyline points="'+points+'" stroke="var(--blue)" stroke-width="2.5" fill="none"/><circle cx="'+px(s.c)+'" cy="'+py(s.d)+'" r="5" fill="var(--green)" stroke="currentColor"/><circle cx="'+px(s.x)+'" cy="'+py(s.loss)+'" r="6" fill="var(--orange)" stroke="currentColor"/></svg>'+chips('Minimum (green), current iterate (orange)',[fmt(s.c),fmt(s.x)]),metrics:metric('Iteration',s.i+' / '+s.count)+metric('x',fmt(s.x))+metric('f(x)',fmt(s.loss))+metric('Slope',fmt(s.gradient))};
}
const simulations=[
 {id:'set-operations',title:'Set operations',track:'CS',icon:'∪',accent:'blue',descr:'Inspect membership and combine sets.',intro:'Use a two-set Venn diagram and evaluate one candidate at a time.',controls:()=>field('Set A (comma-separated integers)','extra-a','1,2,3')+field('Set B (comma-separated integers)','extra-b','3,4')+select('Operation','extra-op',Object.entries(operations)),build:g=>setSteps(g('extra-a'),g('extra-b'),g('extra-op')),draw:setsDraw,learn:'Membership conditions determine the output, not the order or multiplicity of inputs.'},
 {id:'relational-join',title:'Relational equijoin',track:'CS + DA',icon:'⋈',accent:'purple',descr:'Match keys and build an output relation.',intro:'Compare two finite relations by their shared key, under relational set semantics.',controls:()=>field('Left rows (key:value)','extra-left','1:Ann,2:Bob,2:Cal')+field('Right rows (key:value)','extra-right','2:Math,2:CS,3:AI'),build:g=>joinSteps(g('extra-left'),g('extra-right')),draw:joinDraw,learn:'Each matching pair contributes a combined tuple. This is not a one-to-one lookup.'},
 {id:'predictive-parser',title:'Predictive parsing stack',track:'CS',icon:'( )',accent:'green',descr:'Derive balanced parentheses.',intro:'Trace LL(1) parsing for a fixed grammar and inspect the lookahead and stack.',controls:()=>field('Input parentheses','extra-input','(()())'),build:g=>parseSteps(g('extra-input')),draw:parseDraw,learn:'The parsing stack contains obligations that must be matched against the remaining input.'},
 {id:'quadratic-optimization',title:'Single-variable optimization',track:'DA',icon:'∪',accent:'orange',descr:'Find the minimum using derivatives.',intro:'Follow gradient descent on a convex quadratic with an analytically known minimum.',controls:()=>field('Curvature a','extra-q-a','2','number','min=".5" max="3" step="any"')+field('Center c','extra-q-c','3','number','min="-3" max="3" step="any"')+field('Offset d','extra-q-d','1','number','min="-3" max="3" step="any"')+field('Initial x','extra-q-x','0','number','min="-5" max="5" step="any"')+field('Learning rate η','extra-q-eta','.1','number','min=".01" max=".3" step="any"')+field('Iterations','extra-q-n','6','number','min="1" max="20" step="1"'),build:g=>optimizeSteps(...['a','c','d','x','eta','n'].map(k=>g('extra-q-'+k))),draw:optDraw,learn:'The derivative points uphill locally, so subtracting a suitable fraction moves toward the minimum.'}
];
const source='Original teaching example and generated GATE-style practice (not a previous-year question).';
const records=[
 {id:'cs-sets-lab',paper:'CS',subject:'cs-math',topic:'sets',lab:'set-operations',title:'CS · Sets and membership',intro:'A set records whether an element is present; repeated values are not distinct objects. Combine sets by checking whether each element belongs to A, B, or both.',why:'A union contains any candidate present in either set. Intersection requires both memberships. A − B requires A but not B. Their symmetric difference contains candidates belonging to exactly one set. Every possible result member is already in A ∪ B, so no outside element needs testing.',formula:'|A ∪ B| = |A| + |B| − |A ∩ B|; A △ B = (A − B) ∪ (B − A).',algorithm:'U ← distinct elements of A and B\nR ← empty set\nfor each x in U:\n    if membership condition holds, insert x into R\nreturn R',example:'A={1,2,3}, B={3,4}. The left-only region is {1,2}, both is {3}, and right-only is {4}. Union is {1,2,3,4}; intersection is {3}; A−B is {1,2}; symmetric difference is {1,2,4}.',question:'Original GATE-style NAT: If |A|=8, |B|=6 and |A∩B|=3, how many elements belong to exactly one of A and B?',answer:'8+6−2×3=8. Subtract overlap twice because each common element was initially counted twice and must be excluded entirely.',trap:'Do not confuse A−B with B−A, or symmetric difference with union. Empty and duplicate inputs are valid sets; this lab does not assume a universal complement set.',source},
 {id:'cs-join-lab',paper:'CS',subject:'cs-db',topic:'rel',lab:'relational-join',title:'CS · Relational algebra: equijoin',intro:'An inner equijoin combines attributes from two tuples satisfying an equality predicate. Our schemas L(key,left) and R(key,right) use one shared join key; the output keeps that key once.',why:'Form L × R, keep pairs with equal keys and project the combined tuple. This enumerates every candidate pair exactly once, which proves completeness. With distinct input tuples and these schemas, each resulting combined tuple identifies its unique source pair.',formula:'J = { (k,l,r) | (k,l) ∈ L and (k,r) ∈ R }. |J|=Σₖ nL(k)nR(k).',algorithm:'for each (k,l) in L:\n    for each (j,r) in R:\n        if k = j: emit (k,l,r)',example:'L={(1,Ann),(2,Bob),(2,Cal)}, R={(2,Math),(2,CS),(3,AI)}. Of nine comparisons, (2,Bob) and (2,Cal) each match both right tuples with key 2. Four tuples result; keys 1 and 3 are excluded.',question:'Original GATE-style NAT: On key K, L has 3 tuples with K=7, R has 2 with K=7; no other common key exists. How many equijoin tuples result?',answer:'3×2=6. Each distinct left tuple pairs with each matching right tuple.',trap:'An inner join does not retain unmatched rows. A key here is simply a join attribute; it is not assumed unique. This finite set model excludes NULL, SQL bag semantics and outer joins.',source},
 {id:'da-join-lab',paper:'DA',subject:'da-db',topic:'rel',lab:'relational-join',title:'DA · Matching records during data integration',intro:'Suppose a data pipeline combines two datasets using a shared identifier. Repeated identifiers on both sides generate multiple matched records. Knowing join cardinality prevents accidental amplification.',why:'For each key value, count the number of distinct left and right tuples. Every record on one side matches every same-key record on the other, so multiply counts within that key and sum across keys. Unmatched records are absent from this inner join.',formula:'|J| = Σₖ countL(k) × countR(k).',algorithm:'read distinct rows from both sources\nfor each pair of records:\n    if keys are equal: append the combined tuple',example:'Two students with key 2 each match two course rows with that key; four output records are created, not two. Keys 1 and 3 have no matches and appear zero times.',question:'Original GATE-style NAT: Data A has counts [2,4] for keys [X,Y]; B has counts [3,1] for [X,Y]. How many records appear in the inner join if each tuple is distinct?',answer:'2×3 + 4×1 = 10. Accidental many-to-many joins can create more rows than either input.',trap:'Do not assume a shared identifier is unique. This lab demonstrates relational set semantics; real SQL may retain duplicate rows and has separate NULL semantics.',source},
 {id:'cs-parser-lab',paper:'CS',subject:'cs-compiler',topic:'parse',lab:'predictive-parser',title:'CS · LL(1) predictive parsing',intro:'A parser checks whether tokens belong to a grammar. Here S → (S)S | ε generates all balanced parentheses strings. LL(1) means we decide the production from one lookahead token, scanning left to right and constructing a leftmost derivation.',why:'On ( only the first production can begin; on ) or $, the current S must finish as ε. A terminal must match the input. Pushing a right-hand side in reverse order preserves the next expected token. Accept only when both stack and input have reached their end markers.',formula:'FIRST((S)S) = {(}; FIRST(ε) = {ε}; FOLLOW(S) = {), $}. The table entries are conflict-free.',algorithm:'push $, S\nwhile not both end markers:\n    if top = S: use lookahead to expand or pop ε\n    else if top = lookahead: pop and advance\n    else: reject\naccept',example:'For (), initial S with ( expands to (S)S, match (, inner S with ) becomes ε, match ), final S with $ becomes ε, then accept. For ( the parser reaches $ while expecting ), so rejects.',question:'Original GATE-style MCQ: With grammar S → (S)S | ε and stack top S, which production is chosen if lookahead is )? (A) S→(S)S (B) S→ε (C) both (D) neither.',answer:'B. ) is in FOLLOW(S), while ( is the only possible first terminal of the nonempty production. Pop S without consuming ).',trap:'ε is not an input token and does not advance the pointer. This model is one grammar, not a general compiler parser; spaces outside the string are ignored.',source},
 {id:'da-quadratic-lab',paper:'DA',subject:'da-opt',topic:'optimize',lab:'quadratic-optimization',title:'DA · Derivatives and convex quadratic optimization',intro:'An objective measures how good a candidate x is. For f(x)=a(x−c)²+d with a>0, the parabola has a unique global minimum. Gradient descent uses the local derivative rather than jumping directly to the known solution.',why:'f′(x)=2a(x−c) vanishes only at c; f″(x)=2a>0, so c is a strict minimum. The update x_next=x−ηf′(x) gives x_next−c=(1−2aη)(x−c). If 0<η<1/a, this multiplier has magnitude below one, so distance to the optimum shrinks. Its sign can be negative, causing alternating overshoot.',formula:'f′(x)=2a(x−c); f″(x)=2a; x*=c; f(x*)=d; xₜ=c+(1−2aη)ᵗ(x₀−c).',algorithm:'x ← x₀\nrepeat T times:\n    g ← 2a(x−c)\n    x ← x−ηg\nreturn x',example:'For a=2,c=3,d=1,x₀=0,η=0.1, slope initially −12. The first update is 0−0.1(−12)=1.2 and f=7.48. Next slope is −7.2, x₂=1.92. The true minimum is x=3 and f=1.',question:'Original GATE-style NAT: For f(x)=(x−4)², x₀=0 and η=0.25, what is x after two updates?',answer:'f′=2(x−4). x₁=0−0.25(−8)=2. x₂=2−0.25(−4)=3.',trap:'Derivative zero alone does not always imply a minimum. Here positive curvature is the additional evidence. All allowed learning rates satisfy convergence for the allowed a; divergence and nonconvex optimization are outside this model.',source}
];
records.push(
 {id:'cs-quadratic-extrema',paper:'CS',subject:'cs-math',topic:'extrema',lab:'quadratic-optimization',title:'CS · Stationary point and minimum of a quadratic',intro:'A local minimum is a point whose nearby function values are not smaller. For a differentiable interior extremum the derivative is zero. The positive quadratic coefficient here gives a global minimum.',why:'Completing the square writes f(x)=a(x−c)²+d, a>0. The square cannot be negative, hence the minimum is d at x=c. The first derivative 2a(x−c) changes from negative to positive, and second derivative 2a is positive. A stationary point alone is insufficient for general functions.',formula:'f′(x)=2a(x−c); f″(x)=2a>0; min f=d at x=c.',algorithm:'Differentiate → solve f′(x)=0 → check sign change and curvature → compare endpoint values if the domain is closed.',example:'f(x)=2(x−3)²+1 has derivative 4(x−3), so at x=3 the derivative is zero and the minimum is 1.',question:'Original GATE-style NAT: Minimum value of 3(x−2)²−4?',answer:'−4 at x=2. A squared term is nonnegative.',trap:'This model uses convex quadratics. Other functions can have maxima or stationary inflection points; endpoint extrema require separate checking.',source},
 {id:'da-quadratic-extrema',paper:'DA',subject:'da-opt',topic:'extrema',lab:'quadratic-optimization',title:'DA · Identifying an objective minimum',intro:'In optimization an objective function assigns a cost to each model parameter. A convex quadratic has a uniquely lowest point.',why:'For a positive coefficient a, a(x−c)² is nonnegative. Its derivative is zero at c and curvature 2a is positive. This justifies the global minimum analytically instead of deciding from a plotted curve. Iterative descent approximates the known optimum.',formula:'f(x)=a(x−c)²+d; f′=2a(x−c); f″=2a; argmin f=c.',algorithm:'Use derivative to locate candidate → check curvature and domain → evaluate objective value → compare with numerical iteration.',example:'Loss L(w)=4(w−1)²+2. The minimum at w=1 has cost 2; w=0 has cost 6.',question:'Original GATE-style NAT: Argmin of 2(w+3)²+7?',answer:'−3. This makes the square zero.',trap:'Argmin is the location, not the minimum value. Nonconvex objectives need additional reasoning.',source}
);
function detail(lab,s){
 if(lab==='set-operations')return {reason:s.action==='inspect'?'Membership determines inclusion in '+operations[s.op]+'. Duplicates do not affect this decision.':s.message,rows:[['Element',s.element??'—'],['In A',s.inA??'—'],['In B',s.inB??'—'],['Included',s.include??'—'],['Result',setText(s.output)]]};
 if(lab==='relational-join')return {reason:s.action==='match'?'Equal join-key values satisfy the predicate; both payloads belong in the result.':s.message,rows:[['Left key',s.left[s.i]?.[0]??'—'],['Right key',s.right[s.j]?.[0]??'—'],['Pairs checked',s.checked],['Output tuples',s.out.length]]};
 if(lab==='predictive-parser')return {reason:s.message,rows:[['Previous top',s.top??'—'],['Previous lookahead',s.lookahead??'—'],['Current stack, top right',s.stack.join(' ')],['Remaining input',s.stream.slice(s.pos)],['Action',s.action]]};
 if(lab==='quadratic-optimization')return {reason:s.i===0?'The derivative measures the local slope; a positive slope means move left and a negative one means move right.':'The last update subtracts η times the previous slope; the new slope determines the next move.',rows:[['Previous x',s.previous===null?'—':fmt(s.previous)],['Current x',fmt(s.x)],['Current slope',fmt(s.gradient)],['Objective',fmt(s.loss)],['Exact minimum x',fmt(s.c)]]};
 return null;
}
function prediction(lab,s,next){
 if(!next)return null;
 if(lab==='set-operations'&&next.action==='inspect')return {prompt:'Will '+next.element+' be included in '+operations[s.op]+'? Enter yes or no.',answer:next.include?'yes':'no',why:next.message};
 if(lab==='relational-join'&&['match','skip'].includes(next.action))return {prompt:'Will keys '+next.left[next.i][0]+' and '+next.right[next.j][0]+' emit a tuple? Enter yes or no.',answer:next.action==='match'?'yes':'no',why:next.message};
 if(lab==='predictive-parser')return {prompt:'Next action from current top and lookahead: expand, epsilon, match, accept or reject?',answer:next.action,why:next.message};
 if(lab==='quadratic-optimization')return {prompt:'Calculate the next x = x − η·f′(x).',answer:fmt(next.x),numeric:next.x,why:next.message};
 return null;
}
window.GD_VISUAL_EXTRA={simulations,records,detail,prediction,engines:{setSteps,joinSteps,parseSteps,optimizeSteps}};
})();
