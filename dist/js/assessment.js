/* GATE Helper assessment engine. Original questions only. */
(function(){
'use strict';
const Q=()=>Array.isArray(window.QUESTIONS)?window.QUESTIONS:[];
// Retired questions remain addressable for saved mocks, attempts and explicit review.
const activeQuestions=(bank=Q())=>bank.filter(q=>!q.retired);
const gd=()=>window.GD;
const esc=x=>gd().escape(x);
const subjectName=id=>gd().subjects().find(s=>s.id===id)?.title||id;
const when=date=>{try{return new Date(date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}catch(_){return ''}};
const byId=id=>Q().find(q=>q.id===id);
const typeLabel={MCQ:'Multiple choice',MSQ:'Multiple select',NAT:'Numeric answer'};
const validNumber=v=>typeof v==='number'&&Number.isFinite(v);
const answered=(q,a)=>q.type==='MSQ'?Array.isArray(a)&&a.length>0:q.type==='NAT'? (typeof a==='string'&&a.trim()!==''&&Number.isFinite(Number(a)))||validNumber(a):Number.isInteger(a)&&a>=0&&a<(q.options||[]).length;
// Compare decimal text before Number() can round a large response onto a boundary.
// Finite JS answers and tolerances need at most 324 fractional decimal places.
// One extra digit records whether any remaining input digits are nonzero.
function decimalUnits(value){
 let text=String(value).trim()
 if(/^0[xbo]/i.test(text))text=String(Number(text))
 const [mantissa,exponent='0']=text.toLowerCase().split('e')
 const [whole,fraction='']=mantissa.replace(/^[+-]/,'').split('.')
 const digits=(whole+fraction).replace(/^0+/,'')
 if(!digits)return 0n
 // Called only for finite numbers, so the scaled integer has at most 633 digits.
 const end=digits.length+Number(exponent)-fraction.length+324
 const units=end<=0?0n:BigInt(digits.slice(0,end).padEnd(end,'0'))
 const tail=/[1-9]/.test(digits.slice(Math.max(0,end)))?1n:0n
 return (mantissa.startsWith('-')?-1n:1n)*(units*10n+tail)
}
function isCorrect(q,a){if(!answered(q,a))return false;if(q.type==='MCQ')return a===q.answer;if(q.type==='MSQ'){const x=[...new Set(a)].sort((x,y)=>x-y),y=[...new Set(q.answer)].sort((x,y)=>x-y);return x.length===y.length&&x.every((v,i)=>v===y[i])}
 let tol=q.tolerance??1e-9
 if(!Number.isFinite(q.answer)||!Number.isFinite(tol)||tol<0)return false
 let key=q.answer
 if(!Number.isInteger(key)){
   const rounding=Math.min(1e-12,Math.abs(key)*Number.EPSILON)
   if(tol===0)tol=rounding
   else{
     // Remove a representation tail from the key without widening either endpoint.
     const shorter=Number(key.toPrecision(15))
     if(Math.abs(key-shorter)<=rounding)key=shorter
   }
 }
 const delta=decimalUnits(a)-decimalUnits(key)
 return (delta<0n?-delta:delta)<=decimalUnits(tol)
}
function score(q,a){if(!answered(q,a))return 0;return isCorrect(q,a)?q.marks:q.type==='MCQ'?-q.marks/3:0}
// Official answer-key text is independent of the generated mock format.
// Normalize decimal text without Number rounding; compare magnitude by decimal
// position, then by digits. Bounds also avoid unbounded work on hostile input.
function pyqDecimal(value){
 if(typeof value!=='string'&&!validNumber(value))return null
 const text=String(value).trim()
 if(text.length>1024||!Number.isFinite(Number(text)))return null
 const parts=/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:e([+-]?\d+))?$/i.exec(text)
 if(!parts)return null
 const exponent=Number(parts[5]||0)
 if(!Number.isSafeInteger(exponent)||Math.abs(exponent)>10000)return null
 const whole=parts[2]||'',fraction=parts[3]??parts[4]??''
 const all=whole+fraction, digits=all.replace(/^0+/,'')
 if(!digits)return {sign:0,position:0,digits:''}
 return {sign:parts[1]==='-'?-1:1,position:digits.length-fraction.length+exponent,digits:digits.replace(/0+$/,'')}
}
function comparePYQDecimal(a,b){
 if(a.sign!==b.sign)return a.sign<b.sign?-1:1
 if(!a.sign)return 0
 if(a.position!==b.position)return a.sign*(a.position<b.position?-1:1)
 const length=Math.max(a.digits.length,b.digits.length),x=a.digits.padEnd(length,'0'),y=b.digits.padEnd(length,'0')
 return a.sign*(x===y?0:x<y?-1:1)
}
const pyqLetter=a=>typeof a==='string'&&a.length===1&&/^[A-D]$/.test(a)
const pyqSet=a=>Array.isArray(a)&&a.length>0&&a.length<=4&&Array.from(a).every(pyqLetter)&&new Set(a).size===a.length?[...a].sort().join(','):null
function scorePYQ(row,response){
 const type=row?.type, prepared=type==='MCQ'?(pyqLetter(response)?response:null):type==='MSQ'?pyqSet(response):type==='NAT'?pyqDecimal(response):null
 const answered=prepared!==null, unknown={answered,correct:null,score:null}
 // Syllabus scope is a separate classification from key evidence.
 if(!row||![1,2].includes(row.marks)||!['MCQ','MSQ','NAT'].includes(type)||!['final','published'].includes(row.keyStatus)||typeof row.answer!=='string')return unknown
 // Some historical source papers print the exact decimal deduction per item.
 // Keep existing fractional scoring for every paper without an explicit rule.
 const penalty=row.mcqPenalty?.[row.marks]??row.marks/3
 if(row.mcqPenalty!==undefined&&(!Number.isFinite(penalty)||penalty<0||penalty>row.marks))return unknown
 const text=row.answer.trim()
 if(text==='MTA')return {answered,correct:true,score:row.marks}
 const alternatives=text.split(/\s+OR\s+/).map(a=>a.trim())
 let keys
 if(type==='MCQ')keys=alternatives.map(a=>pyqLetter(a)?a:null)
 else if(type==='MSQ')keys=alternatives.map(a=>pyqSet(a.split(',').map(v=>v.trim())))
 else keys=alternatives.map(a=>{
  const parts=a.split(/\s+to\s+/)
  if(parts.length!==1&&parts.length!==2)return null
  const min=pyqDecimal(parts[0]),max=pyqDecimal(parts[1]??parts[0])
  return min&&max&&comparePYQDecimal(min,max)<=0?[min,max]:null
 })
 if(!keys.length||keys.some(a=>a===null))return unknown
 const correct=answered&&(type==='NAT'?keys.some(([min,max])=>comparePYQDecimal(min,prepared)<=0&&comparePYQDecimal(prepared,max)<=0):keys.includes(prepared))
 return {answered,correct,score:correct?row.marks:answered&&type==='MCQ'?-penalty:0}
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function reviewBadge(q){
 const r=q.review
 const verified=r?.answer===true&&r.explanation===true&&r.topic===true&&typeof r.reviewedBy==='string'&&r.reviewedBy.trim()
 return (q.retired?'<span class="as-pill">Archived question · review only</span>':'')+'<span class="as-pill">'+(verified?'Reviewed by '+esc(r.reviewedBy):'Unreviewed')+'</span>'
}
const template=q=>q.subject+'|'+q.prompt.replace(/[0-9]+/g,'#')
function separateVariants(items){
 const seen=new Set(),first=[],rest=[]
 for(const item of items){
   const key=template(item)
   if(seen.has(key))rest.push(item)
   else{seen.add(key);first.push(item)}
 }
 return first.concat(rest)
}
function sampleFair(pool,n){
 pool=separateVariants(shuffle(pool))
 const buckets=new Map();for(const q of pool){if(!buckets.has(q.subject))buckets.set(q.subject,[]);buckets.get(q.subject).push(q)}
 let out=[];while(out.length<n){let moved=false;for(const [,items] of buckets){if(items.length&&out.length<n){out.push(items.shift());moved=true}}if(!moved)break}return out
}
function buildMock(track,bank=Q()){
 const unique=[...new Map(activeQuestions(bank).filter(q=>q.track==='GA'||q.track===track).map(q=>[q.id,q])).values()];
 let picked=[];
 function part(filter,marks,n){const pool=unique.filter(q=>filter(q)&&q.marks===marks)
 const seen=new Set(picked.map(template))
 const fresh=shuffle(pool).filter(q=>{
  const key=template(q)
  if(seen.has(key))return false
  seen.add(key)
  return true
 })
 const list=sampleFair(fresh,n)
 if(list.length<n)list.push(...sampleFair(pool.filter(q=>!list.includes(q)),n-list.length))
 if(list.length!==n)throw Error('Not enough eligible '+marks+'-mark questions.');picked.push(...list)}
 // Reserve two-mark GA templates first because this pool has fewer distinct prompts.
 part(q=>q.track==='GA',2,5);part(q=>q.track==='GA',1,5);
 if(track==='CS'){
  part(q=>q.subject==='cs-math'&&q.track==='CS',1,5);part(q=>q.subject==='cs-math'&&q.track==='CS',2,4);
  part(q=>q.track==='CS'&&q.subject!=='cs-math',1,20);part(q=>q.track==='CS'&&q.subject!=='cs-math',2,26);
 }else{part(q=>q.track==='DA',1,25);part(q=>q.track==='DA',2,30)}
 if(picked.length!==65||picked.reduce((s,q)=>s+q.marks,0)!==100||new Set(picked.map(q=>q.id)).size!==65)throw Error('Mock generation failed integrity check.');
 return picked;
}
function canMock(track){try{buildMock(track);return true}catch(_){return false}}
function classify(q,a){return !answered(q,a)?'unattempted':isCorrect(q,a)?'correct':'incorrect'}
function summary(questions,answers,seconds={}){
 let correct=0,incorrect=0,unattempted=0,positive=0,negative=0,bySubject={},byType={},details=[];
 for(const q of questions){const a=answers[q.id],status=classify(q,a),points=score(q,a);if(status==='correct')correct++;else if(status==='incorrect')incorrect++;else unattempted++;if(points>0)positive+=points;else negative+=points;const d={id:q.id,answer:a??null,correct:status==='correct',status,points,seconds:Math.max(0,Number(seconds[q.id])||0)};details.push(d);
  for(const [bucket,key] of [[bySubject,q.subject],[byType,q.type]]){const v=bucket[key]||(bucket[key]={correct:0,incorrect:0,unattempted:0,marks:0,total:0,seconds:0});v[status]++;v.marks+=points;v.total+=q.marks;v.seconds+=d.seconds}
 }
 return{score:Math.round((positive+negative)*100)/100,total:questions.reduce((s,q)=>s+q.marks,0),positive,negative,correct,incorrect,unattempted,accuracy:correct+incorrect?Math.round(100*correct/(correct+incorrect)):0,questions:details,bySubject,byType};
}
function endMock(){const G=gd(),d=G.state.mockDraft;if(!d)return null;recordTime(d);let list=d.questions.map(byId).filter(Boolean);
 if(list.length!==65){G.state.mockDraft=null;G.save();G.toast('The saved exam references missing questions. It was safely closed.');return null}
 const result={...summary(list,d.answers||{},d.seconds||{}),id:d.id,track:d.track,date:new Date().toISOString(),seconds:Math.min(10800,Math.max(0,Math.round((Date.now()-d.startedAt)/1000)))};
 if(!G.state.history.some(h=>h.id===d.id)){G.state.history.push(result);for(const q of list){let status=classify(q,d.answers[q.id]);if(status!=='correct')G.logMistake(q,status==='unattempted'?'Unattempted in mock':'Incorrect in mock')}G.recordActivity()}
 G.state.mockDraft=null;G.save();resultView=result.id;return result
}
function recordTime(d){if(!d.activeSince)return;const q=d.questions[d.index];if(q){d.seconds ||= {};d.seconds[q]=(d.seconds[q]||0)+Math.max(0,Math.min(10800,(Math.min(Date.now(),d.deadline)-d.activeSince)/1000))}d.activeSince=null}
function pauseMock(){const G=gd(),d=G?.state.mockDraft;if(d?.activeSince!=null){recordTime(d);G.save()}}
function changeIndex(d,index){recordTime(d);d.index=Math.max(0,Math.min(d.questions.length-1,index));d.visited[d.questions[d.index]]=true;d.activeSince=Date.now();gd().save()}
function fmt(v){return Number(v).toFixed(2).replace(/\.00$/,'').replace(/(\.\d)0$/,'$1')}
function optionAt(q,a){return q.type==='NAT'?String(a??'—'):q.type==='MCQ'?q.options?.[a]??'—':Array.isArray(a)?a.map(i=>q.options[i]).join('; '):'—'}
function optionMarkup(q,a,disabled=false){
 if(q.type==='NAT')return '<label class="as-field">Enter your numerical response<input class="as-nat" inputmode="decimal" type="text" autocomplete="off" value="'+esc(a??'')+'" placeholder="Type a number" '+(disabled?'disabled':'')+'></label>';
 const vals=q.type==='MCQ'?[a]:a||[];
 return '<div class="as-options" role="group" aria-label="Answer options">'+q.options.map((o,i)=>'<button class="as-option '+(vals.includes(i)?'selected':'')+'" data-option="'+i+'" aria-pressed="'+vals.includes(i)+'" '+(disabled?'disabled':'')+'><span class="as-choice">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span></button>').join('')+'</div>'
}
function answerFeedback(q,a){let status=classify(q,a);return '<div class="as-feedback '+(status==='correct'?'correct':'incorrect')+'"><strong>'+ (status==='correct'?'✓ Correct':'Review this answer')+'</strong><p>Correct answer: '+esc(optionAt(q,q.answer))+'</p><p>'+esc(q.explanation)+'</p></div>'}
function bindAnswer(container,q,read,write){container.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{let i=Number(b.dataset.option),a=read();write(q.type==='MCQ'?i:[...(Array.isArray(a)?a:[]).filter(v=>v!==i),...(Array.isArray(a)&&a.includes(i)?[]:[i])]);container.querySelectorAll('[data-option]').forEach(o=>{let selected=q.type==='MCQ'?read()===Number(o.dataset.option):(read()||[]).includes(Number(o.dataset.option));o.classList.toggle('selected',selected);o.setAttribute('aria-pressed',selected)})});
 const input=container.querySelector('.as-nat');if(input)input.oninput=()=>write(input.value)
}
const authoredHints={
 "cs-math-001": {
  "prompt": "What is the cardinality of the power set of a 5-element set?",
  "steps": [
   "Ask how many choices one named element has when constructing a subset.",
   "Represent a subset by a yes/no membership decision for each element.",
   "Multiply the independent choices across all five elements, rather than counting just singleton sets."
  ]
 },
 "cs-dl-001": {
  "prompt": "The expression X+XY simplifies to:",
  "steps": [
   "Look for a variable shared by both Boolean terms.",
   "Factor out that common variable using the Boolean distributive law.",
   "Use the OR identity involving 1 inside the factor, then the AND identity involving 1."
  ]
 },
 "cs-coa-001": {
  "prompt": "In direct-mapped cache, a memory block maps to:",
  "steps": [
   "Distinguish a direct-mapped cache from a fully associative cache.",
   "A direct mapping uses address index bits, not a cache-wide search.",
   "For one block number, determine how many index values the mapping function can yield."
  ]
 },
 "cs-ds-001": {
  "prompt": "Which operator obtains the address of an ordinary C object x?",
  "steps": [
   "Distinguish an object's address from the value stored inside it.",
   "Recall that pointer dereferencing retrieves an object through its address.",
   "Which unary operator instead produces the address of its operand?"
  ]
 },
 "cs-alg-001": {
  "prompt": "Which sorting algorithm is stable in its standard insertion-based implementation?",
  "steps": [
   "Stability is about the relative order of records with equal keys.",
   "Imagine two records with the same key but different labels.",
   "Look for the standard algorithm that inserts a key into a sorted prefix while moving only strictly larger keys."
  ]
 },
 "cs-toc-001": {
  "prompt": "Which language is not regular?",
  "steps": [
   "Try to imagine a finite-state recognizer for each language.",
   "An empty language needs no counting, and arbitrary independent repetitions can use loops.",
   "Which language would require matching two unbounded counts?"
  ]
 },
 "cs-compiler-001": {
  "prompt": "A scanner typically recognizes tokens using:",
  "steps": [
   "Identify the compilation stage that groups characters into tokens.",
   "Think of patterns for identifiers and numbers, rather than machine-level resources.",
   "What recognition mechanism corresponds to regular expressions?"
  ]
 },
 "cs-os-001": {
  "prompt": "Which is NOT a Coffman necessary condition for deadlock?",
  "steps": [
   "Read the NOT carefully: select the statement that is not necessary.",
   "Think about resources held exclusively, processes waiting while holding resources, and waiting in a cycle.",
   "Ask what would happen to the possibility of deadlock if resources could always be forcibly taken back."
  ]
 },
 "cs-db-001": {
  "prompt": "Projection in relational algebra primarily chooses:",
  "steps": [
   "Picture a relation as a two-dimensional table.",
   "Relational selection and projection have different effects on rows and attributes.",
   "Which table dimension changes when a projection lists column names?"
  ]
 },
 "cs-cn-001": {
  "prompt": "TCP provides which service?",
  "steps": [
   "Distinguish a transport protocol's service to applications from the underlying network delivery.",
   "Consider how sequence numbers, acknowledgements and retransmission affect data delivery.",
   "Would the application observe independently delivered datagrams, or a stream whose order is preserved?"
  ]
 },
 "da-prob-001": {
  "prompt": "If two events A and B are independent, then:",
  "steps": [
   "Independence is not the same as mutual exclusion.",
   "If one event has positive probability, independence means learning it occurred does not change the other's probability.",
   "Apply the multiplication identity for joint probability to that unchanged conditional probability."
  ]
 },
 "da-la-001": {
  "prompt": "Eigenvalues of a real symmetric matrix are always:",
  "steps": [
   "Identify the useful assumption: the matrix is real and symmetric.",
   "Recall the spectral theorem and what it says about an orthonormal eigenbasis.",
   "The eigenvalues need not have one particular sign, but consider their number system."
  ]
 },
 "da-opt-001": {
  "prompt": "For differentiable f, a necessary condition at an unconstrained interior local minimum is:",
  "steps": [
   "The point is interior and the function is differentiable.",
   "If a nonzero first derivative existed, a sufficiently small step in one direction would reduce the function.",
   "Use this to decide the necessary first-order condition; do not assume any particular function value or curvature."
  ]
 },
 "da-ds-001": {
  "prompt": "Which Python built-in type is immutable?",
  "steps": [
   "Think of mutation as changing an existing object in place.",
   "Compare replacing elements or keys of a list, set, dictionary and ordered sequence.",
   "Which type does not allow replacing one of its element references after construction?"
  ]
 },
 "da-db-001": {
  "prompt": "A star schema normally places which table at the center?",
  "steps": [
   "Imagine a star-shaped warehouse schema with descriptive tables around one center.",
   "The surrounding tables hold attributes such as time, product and region.",
   "The center needs transaction measurements and keys to those surrounding dimensions; distinguish the corresponding table role."
  ]
 },
 "da-ml-001": {
  "prompt": "Predicting a continuous target from labeled examples is primarily:",
  "steps": [
   "The examples already have labels, so identify a supervised task.",
   "Class labels are categories, while a target like temperature takes numerical values.",
   "Which supervised method estimates a continuous numeric target?"
  ]
 },
 "da-ai-001": {
  "prompt": "A breadth-first search uses which frontier policy?",
  "steps": [
   "Breadth-first search expands one depth level before the next.",
   "When a vertex is discovered, imagine adding it at the tail of a container.",
   "To preserve level order, decide which inserted element must be removed first."
  ]
 },
 "ga-001": {
  "prompt": "Choose the grammatically correct sentence.",
  "steps": [
   "Check agreement between each subject and its verb.",
   "For the present perfect tense, identify a form of have followed by a past participle.",
   "Test the third-person singular pronoun separately from plural pronouns."
  ]
 },
 "cs-math-002": {
  "prompt": "Which properties does an equivalence relation have?",
  "steps": [
   "Recall the definition of an equivalence relation rather than a partial order.",
   "Check what must hold for an element with itself, a reversed pair, and two composable pairs.",
   "A reversal in an equivalence class need not force the two elements to be identical. Evaluate whether that extra condition is required."
  ]
 },
 "cs-math-007": {
  "prompt": "How many k-element subsets, k=3, does a set with 7 elements have?",
  "steps": [
   "A subset does not have an order, unlike a sequence of choices.",
   "First count ordered choices of three distinct elements from seven.",
   "Divide by the number of reorderings of those three selected elements, or use the binomial coefficient directly."
  ]
 },
 "cs-math-015": {
  "prompt": "Find the determinant of the matrix [[3, 5], [2, 7]].",
  "steps": [
   "The matrix is square and has order two.",
   "Write a general two-by-two matrix with entries a,b,c,d in row order.",
   "Use the product along the main diagonal minus the other diagonal product, substituting the entries."
  ]
 }
};

const practiceModes={topic:'Topic-wise',mixed:'Mixed practice',guess:'Guess or skip'};
const confidenceLevels=['Not sure','Somewhat confident','Confident'];
const confidenceLabels={'Not sure':'Guess (not sure)','Somewhat confident':'Somewhat confident','Confident':'Confident'};
function practiceHints(q){
 const item=Object.hasOwn(authoredHints,q.id)?authoredHints[q.id]:null;
 if(item&&item.prompt===q.prompt)return {kind:'question',steps:[...item.steps]};
 // General prompts deliberately do not extract text from the solution or answer key.
 const final=q.type==='MCQ'?'Compare each remaining option against your reasoning, and eliminate contradictions before committing.':q.type==='MSQ'?'Check each option independently. One false option in your selection makes the entire response incorrect.':q.type==='NAT'?'Substitute the given values, check units and precision, and independently recheck your computation.':'Test your reasoning against a simple case and recheck what the question asks.';
 return {kind:'general',steps:['Restate exactly what must be found, and list the information and assumptions supplied. Watch for qualifiers such as NOT or always.','Choose an applicable definition or rule and work through an intermediate example or calculation before looking at the options.',final]};
}
function practiceAnswered(a){
 // Older backups do not have a status; preserve their original attempt semantics.
 if(!a||a.status==='skipped'||a.decision==='skip')return false;
 return a.status==='correct'||a.status==='incorrect'||typeof a.correct==='boolean'||(a.answer!==null&&a.answer!==undefined);
}
function practiceAttempt(q,a,{mode='topic',decision='answer',confidence=null,seconds=0,hintsUsed=0}={}){
 if(!Object.hasOwn(practiceModes,mode)||!['answer','skip'].includes(decision))throw Error('Unknown practice decision.');
 if(!confidenceLevels.includes(confidence))confidence=null;
 if(mode==='guess'&&!confidence)throw Error('Choose your confidence first.');
 if(decision==='skip'&&mode!=='guess')throw Error('Skip is only recorded in Guess or skip mode.');
 if(decision==='answer'&&!answered(q,a))throw Error('Choose an answer first.');
 const status=decision==='skip'?'skipped':classify(q,a);
 const answer=decision==='skip'?null:Array.isArray(a)?[...a]:a;
 return {id:q.id,track:q.track,subject:q.subject,answer,correct:status==='skipped'?null:status==='correct',status,decision,points:status==='skipped'?0:score(q,answer),mode,confidence,seconds:Number.isFinite(seconds)?Math.max(0,Math.round(seconds)):0,hintsUsed:Number.isFinite(hintsUsed)?Math.max(0,Math.min(3,Math.trunc(hintsUsed))):0,date:new Date().toISOString()};
}
function guessReport(records,track='All'){
 let rows=confidenceLevels.map(confidence=>({confidence,answered:0,correct:0,skipped:0,assisted:0,gain:0,loss:0}));
 for(const a of records||[]){
  // Old "Not sure" was a default selection, so legacy records cannot prove a deliberate guess.
  if(a?.mode!=='guess'||(track!=='All'&&track!==a.track&&!(a.track==='GA'&&['CS','DA'].includes(track))))continue;
  const row=rows.find(r=>r.confidence===a.confidence);if(!row)continue;
  if(a.status==='skipped'||a.decision==='skip'){row.skipped++;continue}
  if(a.decision!=='answer'||!['correct','incorrect'].includes(a.status)||!Number.isFinite(a.points))continue;
  row.answered++;if(a.status==='correct')row.correct++;if(a.hintsUsed>0)row.assisted++;
  if(a.points>0)row.gain+=a.points;else row.loss-=a.points;
 }
 return rows.map(r=>({...r,accuracy:r.answered?100*r.correct/r.answered:null,net:r.gain-r.loss}));
}
function mixedQuestions(items){
 const buckets=new Map();
 for(const q of separateVariants(shuffle([...new Map(items.map(q=>[q.id,q])).values()]))){
  const key=q.subject+'|'+(q.topicId||q.topic||q.title||'Other');
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(q);
 }
 const out=[];
 // Interleave topic buckets. Only repeat a topic after other active buckets have had a turn.
 while(buckets.size)for(const [key,qs] of buckets){out.push(qs.shift());if(!qs.length)buckets.delete(key)}
 return out;
}
const practiceFilters={track:'All',subject:'All',topic:'All',type:'All',difficulty:'All',status:'All'};
let practiceMode='topic',mixedOrder=[],practiceId=null,practiceAnswer=null,checked=false,practiceSeconds=0,practiceSince=null,practiceConfidence=null,confidenceLocked=false,practiceDecision=null,hintsShown=0;
const blindPractice=()=>practiceMode!=='topic';
function questionBudget(marks){return marks===2?180:90}
function pausePractice(){if(practiceSince!==null){practiceSeconds+=Math.max(0,(Date.now()-practiceSince)/1000);practiceSince=null}}
function resumePractice(){if(practiceId&&!checked&&practiceSince===null&&typeof document!=='undefined'&&!document.hidden)practiceSince=Date.now()}
function practiceElapsed(){return practiceSeconds+(practiceSince===null?0:Math.max(0,(Date.now()-practiceSince)/1000))}
function timingMarkup(q,seconds){const target=questionBudget(q.marks);return '<p class="lt-timing'+(seconds>=target?' over':'')+'" id="lt-question-time" role="timer" aria-label="Question time">'+Math.floor(seconds)+'s / '+target+'s suggested'+(seconds>=target?' · Consider reviewing later':'')+'</p>'}
function updateTiming(q,seconds){const el=document.getElementById('lt-question-time');if(!el||!q)return;const target=questionBudget(q.marks);el.textContent=Math.floor(seconds)+'s / '+target+'s suggested'+(seconds>=target?' · Consider reviewing later':'');el.classList.toggle('over',seconds>=target)}
function resetPracticeFilters(){Object.keys(practiceFilters).forEach(k=>practiceFilters[k]='All');mixedOrder=[]}
window.openPracticeQuestion=id=>{if(!byId(id))return;practiceMode='topic';resetPracticeFilters();delete gd().state.practiceTopic;selectPractice(id);gd().navigate('practice')};
const optionSel=(vals,val,labels={})=>vals.map(v=>'<option value="'+esc(v)+'" '+(v===val?'selected':'')+'>'+esc(labels[v]||v)+'</option>').join('');
function filteredQuestions(){let G=gd(),f=practiceFilters;return Q().filter(q=>(!q.retired||f.status==='Mistakes'||f.status==='Bookmarked')&&(f.track==='All'||f.track===q.track||q.track==='GA'&&['CS','DA'].includes(f.track))&&(blindPractice()||f.subject==='All'||q.subject===f.subject)&&(blindPractice()||f.topic==='All'||(q.topic||q.title||'Other')===f.topic)&&(f.type==='All'||q.type===f.type)&&(blindPractice()||f.difficulty==='All'||q.difficulty===f.difficulty)&&(f.status==='All'||f.status==='Unattempted'&&!G.state.attempts.some(a=>a.id===q.id&&practiceAnswered(a))||f.status==='Mistakes'&&G.state.mistakes.some(a=>a.id===q.id&&!a.resolved)||f.status==='Bookmarked'&&G.state.bookmarks.includes('question:'+q.id)))}
function selectPractice(id){practiceId=id;practiceAnswer=null;checked=false;practiceSeconds=0;practiceSince=null;practiceConfidence=null;confidenceLocked=false;practiceDecision=null;hintsShown=0}
function orderedPracticePool(){
 const ids=new Set(filteredQuestions().map(q=>q.id));if(practiceId&&(checked||(!blindPractice()&&byId(practiceId)?.retired)))ids.add(practiceId);
 const available=Q().filter(q=>ids.has(q.id));
 if(!blindPractice())return separateVariants(available);
 const known=new Set(mixedOrder);
 mixedOrder.push(...mixedQuestions(available.filter(q=>!known.has(q.id))).map(q=>q.id));
 const byKey=new Map(available.map(q=>[q.id,q]));
 return mixedOrder.filter(id=>byKey.has(id)).map(id=>byKey.get(id));
}
function confidenceMarkup(){
 return '<label class="as-confidence">Confidence '+(practiceMode==='guess'?'before deciding (required)':'before checking (optional)')+' <select id="as-confidence" '+(confidenceLocked?'disabled':'')+'><option value="" '+(!practiceConfidence?'selected':'')+'>Choose confidence</option>'+optionSel(confidenceLevels,practiceConfidence,confidenceLabels)+'</select></label>'+(practiceMode==='guess'?'<p class="as-instruction">Choose confidence to unlock the response. Your confidence is fixed once you enter an answer or reveal a hint. Skipping gives zero marks and is not a wrong answer.</p>':'');
}
function hintMarkup(q){
 const data=practiceHints(q);
 return '<section class="as-hints" aria-label="Progressive hints"><h3>'+ (data.kind==='question'?'Question-specific hints':'General solving prompts')+'</h3><p class="muted">'+ (data.kind==='question'?'Original staged guidance for this question. The solution is shown only after you check or skip.':'No authored hints for this question yet. These are general strategies, not question-specific hints.')+'</p><ol id="as-hint-list">'+data.steps.slice(0,hintsShown).map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol><button class="btn secondary" id="as-hint-next" type="button" '+(hintsShown===data.steps.length?'disabled':'')+'>'+(hintsShown===data.steps.length?'All prompts revealed':'Reveal '+(data.kind==='question'?'hint ':'prompt ')+(hintsShown+1)+' of '+data.steps.length)+'</button><p class="as-instruction" id="as-hint-count" role="status">'+hintsShown+' of '+data.steps.length+' revealed · recorded as assistance</p></section>';
}
function decisionReportMarkup(records,track){
 const report=guessReport(records,track),count=report.reduce((n,r)=>n+r.answered+r.skipped,0);
 return '<section class="card as-section as-decision-report"><h2>Guess or skip performance</h2><p class="muted">Actual practice marks under GATE marking rules (MCQ negative marking; MSQ and NAT no penalty). Only explicit decisions in this mode are included. Accuracy excludes skips. Repeated attempts count separately.</p>'+(count?'<div class="as-decision-rows">'+report.map(r=>'<div class="as-decision-row"><h3>'+esc(confidenceLabels[r.confidence])+'</h3><p>'+r.answered+' answered · '+r.correct+' correct · '+r.skipped+' skipped'+(r.assisted?' · '+r.assisted+' with hints/prompts':'')+'</p><p><strong>'+(r.accuracy===null?'—':Math.round(r.accuracy)+'%')+' accuracy</strong> · '+fmt(r.gain)+' marks gained · '+fmt(r.loss)+' marks lost · net '+fmt(r.net)+'</p></div>').join('')+'</div>':'<p>No decisions yet. Rate your confidence, then answer or skip a question.</p>')+'<p class="muted">Compare accuracy across confidence levels to check how well confidence matches performance. No probability is assumed from your label.</p></section>';
}
function practiceFeedback(q){
 const decisions=practiceDecision, skipped=decisions?.status==='skipped';
 return (skipped?'<div class="as-feedback skipped"><strong>Skipped · zero marks</strong><p>Correct answer: '+esc(optionAt(q,q.answer))+'</p><p>'+esc(q.explanation)+'</p></div>':answerFeedback(q,practiceAnswer))+'<p class="as-context">Marks: '+fmt(decisions?.points??score(q,practiceAnswer))+' / '+q.marks+' · '+(hintsShown?'With assistance ('+hintsShown+' revealed)':'Without hints or prompts')+(practiceConfidence?' · '+esc(confidenceLabels[practiceConfidence]):'')+'</p>';
}
window.renderPractice=function(main){
 let G=gd(),f=practiceFilters;
 if(Object.prototype.hasOwnProperty.call(G.state,'practiceTopic')){const sub=G.subjects().find(s=>s.id===G.state.subject);practiceMode='topic';resetPracticeFilters();if(sub){f.track=sub.track;f.subject=sub.id;if(activeQuestions().some(q=>q.subject===sub.id&&(q.topic||q.title||'Other')===G.state.practiceTopic))f.topic=G.state.practiceTopic}delete G.state.practiceTopic;G.save();selectPractice(null)}
 let pool=orderedPracticePool(),q=pool.find(q=>q.id===practiceId);if(!q){q=pool[0];selectPractice(q?.id||null)}
 resumePractice();
 const hidden=blindPractice()&&!checked,subIds=[...new Set(activeQuestions().filter(q=>f.track==='All'||q.track===f.track||q.track==='GA').map(q=>q.subject))],topics=[...new Set(activeQuestions().filter(q=>f.subject==='All'||q.subject===f.subject).filter(q=>f.track==='All'||q.track===f.track||q.track==='GA').map(q=>q.topic||q.title||'Other'))].sort();
 const filter=(label,key,values,labels)=>'<label>'+label+'<select data-filter="'+key+'">'+optionSel(values,f[key],labels)+'</select></label>';
 main.innerHTML='<div class="page-head"><div><h1>Practice Arena</h1><p>Build confidence, one concept at a time.</p></div><span class="as-count-badge">'+pool.length+' matching questions</span></div><div class="as-layout"><aside class="card as-filter"><h2>Find a question</h2><label>Practice mode<select id="as-practice-mode">'+optionSel(Object.keys(practiceModes),practiceMode,practiceModes)+'</select></label>'+filter('Track','track',['All','CS','DA','GA'])+(!blindPractice()?filter('Subject','subject',['All',...subIds],Object.fromEntries(subIds.map(id=>[id,subjectName(id)])))+filter('Topic','topic',['All',...topics]):'<p class="muted">Subject, topic, difficulty and question ID are hidden until you submit. Questions rotate across available topics.</p>')+filter('Question type','type',['All','MCQ','MSQ','NAT'])+(!blindPractice()?filter('Difficulty','difficulty',['All',...new Set(activeQuestions().map(q=>q.difficulty))]):'')+filter('Progress','status',['All','Unattempted','Mistakes','Bookmarked'])+'<button class="btn secondary" id="as-reset-filters">Reset filters</button><p class="muted">The bank contains '+activeQuestions().length+' practice questions. Original problems are not official PYQs.</p></aside><section class="card as-main">'+(!q?'<div class="as-empty"><h2>No matching questions</h2><p>Change the filters to explore another concept.</p></div>':'<div class="as-topline">'+(!hidden?'<span class="as-pill track-'+q.track.toLowerCase()+'">'+esc(q.track)+'</span>':'')+'<span class="as-pill">'+esc(q.type)+'</span><span class="as-pill">'+q.marks+' mark'+(q.marks===2?'s':'')+'</span>'+(!hidden?'<span class="as-pill">'+esc(q.difficulty||'Practice')+'</span>':'')+'<button class="btn as-bookmark" id="as-bookmark">'+(G.state.bookmarks.includes('question:'+q.id)?'★ Saved':'☆ Save')+'</button></div>'+(!hidden?'<p class="as-context">'+esc(subjectName(q.subject))+' · '+esc(q.topic||q.title||'Practice')+'</p>'+reviewBadge(q):'')+'<h2 class="as-prompt">'+esc(q.prompt)+'</h2><p class="as-instruction">'+(q.type==='MSQ'?'Select all correct options.':q.type==='NAT'?'Enter a numerical answer.':'Choose one option.')+'</p>'+timingMarkup(q,practiceElapsed())+(!checked?confidenceMarkup():'')+optionMarkup(q,practiceAnswer,checked||practiceMode==='guess'&&!practiceConfidence)+(checked?practiceFeedback(q):hintMarkup(q))+'<div class="as-progress-mini"><span>Question '+(pool.indexOf(q)+1)+' of '+pool.length+'</span>'+(!hidden?'<span>'+esc(q.id)+'</span>':'')+'</div><div class="as-actions"><button class="btn secondary" id="as-prev" '+(pool.indexOf(q)===0?'disabled':'')+'>Previous</button><button class="btn secondary" id="as-next" '+(pool.indexOf(q)===pool.length-1?'disabled':'')+'>Next</button><button class="btn secondary" id="as-shuffle">Random</button>'+(checked?'<button class="btn primary" id="as-retry">Retry</button>':'<button class="btn primary" id="as-check">Check answer</button>'+(practiceMode==='guess'?'<button class="btn secondary" id="as-skip">Skip question (0 marks)</button>':''))+'</div>'+(checked?'<div class="as-actions"><button class="btn secondary" id="as-study-concept">Review subject</button><button class="btn secondary" id="as-mistake">Log mistake</button></div>':'')+(!hidden?(window.GD_REPORT?.questionMarkup?.(q)||''):'') )+'</section></div>'+calcMarkup()+(practiceMode==='guess'?decisionReportMarkup(G.state.attempts,f.track):'');
 bindCalc(main,window.renderPractice);window.GD_REPORT?.bind?.(main);
 main.querySelector('#as-practice-mode').onchange=el=>{practiceMode=el.target.value;if(blindPractice()){f.subject='All';f.topic='All';f.difficulty='All'}mixedOrder=[];selectPractice(null);window.renderPractice(main)};
 main.querySelectorAll('[data-filter]').forEach(el=>el.onchange=()=>{f[el.dataset.filter]=el.value;if(el.dataset.filter==='track'){f.subject='All';f.topic='All'}if(el.dataset.filter==='subject')f.topic='All';mixedOrder=[];selectPractice(null);window.renderPractice(main)});
 main.querySelector('#as-reset-filters').onclick=()=>{resetPracticeFilters();selectPractice(null);window.renderPractice(main)};
 if(!q)return;
 function go(newQ){selectPractice(newQ.id);window.renderPractice(main)}
 main.querySelector('#as-prev').onclick=()=>{if(pool.indexOf(q)>0)go(pool[pool.indexOf(q)-1])};
 main.querySelector('#as-next').onclick=()=>{if(pool.indexOf(q)<pool.length-1)go(pool[pool.indexOf(q)+1])};
 main.querySelector('#as-shuffle').onclick=()=>go(pool.length>1?shuffle(pool.filter(x=>x.id!==q.id))[0]:q);
 main.querySelector('#as-bookmark').onclick=()=>{let key='question:'+q.id,i=G.state.bookmarks.indexOf(key);if(i<0)G.state.bookmarks.push(key);else G.state.bookmarks.splice(i,1);G.save();window.renderPractice(main)};
 if(!checked){
  const confidence=main.querySelector('#as-confidence');
  confidence.onchange=()=>{if(confidenceLocked)return;practiceConfidence=confidenceLevels.includes(confidence.value)?confidence.value:null;if(practiceMode==='guess')main.querySelectorAll('[data-option],.as-nat').forEach(el=>el.disabled=!practiceConfidence)};
  function lockConfidence(){if(practiceMode==='guess'){confidenceLocked=true;confidence.disabled=true}}
  function needConfidence(){if(practiceMode==='guess'&&!practiceConfidence){G.toast('Choose your confidence first.');confidence.focus();return true}return false}
  bindAnswer(main,q,()=>practiceAnswer,a=>{if(needConfidence())return;practiceAnswer=a;lockConfidence()});
  const hintData=practiceHints(q),hintButton=main.querySelector('#as-hint-next');
  hintButton.onclick=()=>{
   if(hintsShown>=hintData.steps.length||needConfidence())return;
   lockConfidence();
   const item=document.createElement('li');item.textContent=hintData.steps[hintsShown++];
   main.querySelector('#as-hint-list').append(item);
   hintButton.disabled=hintsShown===hintData.steps.length;
   hintButton.textContent=hintButton.disabled?'All prompts revealed':'Reveal '+(hintData.kind==='question'?'hint ':'prompt ')+(hintsShown+1)+' of '+hintData.steps.length;
   main.querySelector('#as-hint-count').textContent=hintsShown+' of '+hintData.steps.length+' revealed · recorded as assistance';
  };
  function finish(decision){
   if(needConfidence()||checked)return;
   if(decision==='answer'&&!answered(q,practiceAnswer)){G.toast('Choose an answer first.');return}
   pausePractice();
   practiceDecision=practiceAttempt(q,practiceAnswer,{mode:practiceMode,decision,confidence:practiceConfidence,seconds:practiceSeconds,hintsUsed:hintsShown});
   if(decision==='skip')practiceAnswer=null;
   G.state.attempts.push(practiceDecision);
   if(practiceDecision.status==='incorrect')G.logMistake(q,'Incorrect practice answer');
   G.recordActivity();G.save();checked=true;window.renderPractice(main);
  }
  main.querySelector('#as-check').onclick=()=>finish('answer');
  if(practiceMode==='guess')main.querySelector('#as-skip').onclick=()=>finish('skip');
 }
 else{
 const study=main.querySelector('#as-study-concept')
 for(const lesson of window.studioLinks?.(q.subject,q.topic)||[]){
   const link=document.createElement('button')
   link.type='button';link.className='btn';link.textContent='Trace '+lesson.title
   link.onclick=()=>window.openLesson(lesson.id)
   study.parentElement.append(link)
 }
 main.querySelector('#as-retry').onclick=()=>go(q);main.querySelector('#as-mistake').onclick=()=>{G.logMistake(q,'Manual review');G.toast('Saved to Mistake Lab.')};main.querySelector('#as-study-concept').onclick=()=>{G.state.subject=q.subject;G.state.track='All';if(q.topicId)G.openTopic=q.topicId;G.save();G.navigate('library')}}
};
// Safe expression parser, no dynamic evaluation. 
function calculate(expr,degree=false){
 if(typeof expr!=='string'||expr.length>220)throw Error('Expression too long');
 let source=expr.trim().replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-').replaceAll('π','pi'),tokens=[],i=0;const match=/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|^[a-zA-Z]+|^[()+\-*/^!%,]/;
 while(i<source.length){if(/\s/.test(source[i])){i++;continue}const m=source.slice(i).match(match);if(!m)throw Error('Invalid symbol');tokens.push(m[0]);i+=m[0].length}
 let p=0;const take=t=>tokens[p]===t&&(p++,true),peek=()=>tokens[p];const angle=x=>degree?x*Math.PI/180:x;const funcs={sqrt:x=>Math.sqrt(x),ln:x=>Math.log(x),log:x=>Math.log10(x),sin:x=>Math.sin(angle(x)),cos:x=>Math.cos(angle(x)),tan:x=>Math.tan(angle(x)),asin:x=>degree?Math.asin(x)*180/Math.PI:Math.asin(x),acos:x=>degree?Math.acos(x)*180/Math.PI:Math.acos(x),atan:x=>degree?Math.atan(x)*180/Math.PI:Math.atan(x),abs:x=>Math.abs(x),exp:x=>Math.exp(x)};
 function primary(){if(take('(')){let v=expression();if(!take(')'))throw Error('Missing )');return v}let t=tokens[p++];if(t===undefined)throw Error('Incomplete expression');if(/^\d|^\./.test(t))return Number(t);if(t.toLowerCase()==='pi')return Math.PI;if(t.toLowerCase()==='e')return Math.E;const fn=funcs[t.toLowerCase()];if(fn&&take('(')){let v=expression();if(!take(')'))throw Error('Missing )');return fn(v)}throw Error('Unknown function')}
 function postfix(){let v=primary();while(peek()==='!'||peek()==='%'){if(take('%'))v/=100;else{p++;if(v<0||v>170||!Number.isInteger(v))throw Error('Invalid factorial');let f=1;for(let k=2;k<=v;k++)f*=k;v=f}}return v}
 function power(){let left=postfix();if(take('^'))return Math.pow(left,unary());return left}
 function unary(){if(take('+'))return unary();if(take('-'))return -unary();return power()}
 function product(){let v=unary();while(peek()==='*'||peek()==='/'){let o=tokens[p++],r=unary();v=o==='*'?v*r:v/r}return v}
 function expression(){let v=product();while(peek()==='+'||peek()==='-'){let o=tokens[p++],r=product();v=o==='+'?v+r:v-r}return v}
 const result=expression();if(p!==tokens.length||!Number.isFinite(result))throw Error('Invalid or undefined result');return Math.abs(result)<1e-15?0:result
}
let resultView=null,calcExpr='',calcDegree=false,calcOpen=false;
function calcMarkup(){return '<section class="as-calculator card"><div class="section-head"><h3>Scientific calculator</h3><button class="text-btn" id="as-calc-toggle" aria-expanded="'+calcOpen+'" aria-label="'+(calcOpen?'Hide':'Show')+' scientific calculator">'+(calcOpen?'Hide':'Show')+'</button></div>'+(calcOpen?'<label class="as-field">Expression<input id="as-calc-display" value="'+esc(calcExpr)+'" placeholder="0" autocomplete="off"></label><label class="as-calc-mode"><input type="checkbox" id="as-degrees" '+(calcDegree?'checked':'')+'> Degrees (otherwise radians)</label><div class="as-calc-grid">'+['sin(','cos(','tan(','log(','ln(','asin(','acos(','atan(','sqrt(','exp(','π','^','(',')','abs(','7','8','9','÷','!','4','5','6','×','%','1','2','3','−','e','0','.','=','+','C','⌫'].map(k=>'<button type="button" data-calc="'+esc(k)+'" aria-label="'+esc(k==='⌫'?'Backspace':k==='C'?'Clear calculator':k)+'">'+esc(k.replace('sqrt(','√('))+'</button>').join('')+'</div><p class="as-calc-error" role="status"></p>':'')+'</section>'}
function bindCalc(main,rerender=window.renderMock){let toggle=main.querySelector('#as-calc-toggle');if(!toggle)return;toggle.onclick=()=>{calcOpen=!calcOpen;const card=toggle.closest?.('.as-calculator');if(card){card.outerHTML=calcMarkup();bindCalc(main,rerender)}else rerender(main);main.querySelector('#as-calc-toggle')?.focus?.()};let display=main.querySelector('#as-calc-display');if(!display)return;let out=main.querySelector('.as-calc-error');function equal(){try{calcExpr=String(Number(calculate(calcExpr,calcDegree).toPrecision(12)));display.value=calcExpr;out.textContent=''}catch(e){out.textContent=e.message}}display.oninput=()=>calcExpr=display.value;display.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();equal()}};main.querySelector('#as-degrees').onchange=e=>calcDegree=e.target.checked;main.querySelectorAll('[data-calc]').forEach(b=>b.onclick=()=>{let key=b.dataset.calc;if(key==='='){equal();return}if(key==='C')calcExpr='';else if(key==='⌫')calcExpr=calcExpr.slice(0,-1);else if(calcExpr.length<200)calcExpr+=key;display.value=calcExpr;out.textContent=''})}
function timeString(ms){let secs=Math.max(0,Math.ceil(ms/1000));return [Math.floor(secs/3600),Math.floor(secs%3600/60),secs%60].map(x=>String(x).padStart(2,'0')).join(':')}
function paletteStatus(q,d){if(d.reviews[q.id])return answered(q,d.answers[q.id])?'reviewed-answered':'reviewed';if(answered(q,d.answers[q.id]))return'answered';return d.visited[q.id]?'visited':'unvisited'}
function renderResult(main,r){
 main.innerHTML='<div class="page-head"><div><h1>Examination analysis</h1><p>'+esc(r.track)+' · '+when(r.date)+'</p></div><button class="btn secondary" id="as-back-exams">Exam Studio</button></div><div class="as-result-banner"><div><span>Raw score</span><strong>'+fmt(r.score)+'<small> / '+r.total+'</small></strong></div><div><span>Accuracy</span><strong>'+r.accuracy+'%</strong></div><div><span>Attempted</span><strong>'+(r.correct+r.incorrect)+' / 65</strong></div></div><div class="as-kpis"><div class="card"><strong>'+r.correct+'</strong><span>Correct</span></div><div class="card"><strong>'+r.incorrect+'</strong><span>Incorrect</span></div><div class="card"><strong>'+r.unattempted+'</strong><span>Unattempted</span></div><div class="card"><strong>'+fmt(r.negative)+'</strong><span>Negative marks</span></div></div><div class="card"><h2>Subject performance</h2>'+Object.entries(r.bySubject||{}).map(([id,v])=>'<div class="as-sub-result"><span>'+esc(subjectName(id))+'</span><div class="as-score-track"><div style="width:'+Math.max(0,Math.min(100,100*v.marks/v.total))+'%"></div></div><strong>'+fmt(v.marks)+' / '+v.total+'</strong></div>').join('')+'</div><div class="card as-section"><h2>Question type breakdown</h2>'+Object.entries(r.byType||{}).map(([key,v])=>'<div class="as-sub-result"><strong>'+esc(key)+'</strong><span>'+v.correct+' correct · '+v.incorrect+' incorrect · '+v.unattempted+' blank</span><strong>'+fmt(v.marks)+' / '+v.total+'</strong></div>').join('')+'</div><div class="card as-section"><h2>Review responses</h2><p class="muted">Missed questions have been added to Mistake Lab.</p>'+r.questions.map((d,i)=>{const q=byId(d.id);return q?'<details class="as-review"><summary><span class="as-mark '+(d.status==='correct'?'ok':d.status==='unattempted'?'blank':'bad')+'">'+(i+1)+'</span>'+esc(q.topic||subjectName(q.subject))+' <span>'+fmt(d.points)+' / '+q.marks+' · '+Math.round(d.seconds)+'s</span></summary>'+reviewBadge(q)+'<p>'+esc(q.prompt)+'</p><p>Your response: '+esc(optionAt(q,d.answer))+'</p>'+answerFeedback(q,d.answer)+(window.GD_REPORT?.questionMarkup?.(q)||'')+'</details>':''}).join('')+'</div>';
 window.GD_REPORT?.bind?.(main);
 main.querySelector('#as-back-exams').onclick=()=>{resultView=null;window.renderMock(main)}
}
window.renderMock=function(main){
 const G=gd();let d=G.state.mockDraft;
 if(d&&(!Array.isArray(d.questions)||d.questions.length!==65||!d.questions.every(id=>byId(id))||!validNumber(d.deadline)||!validNumber(d.startedAt))){G.state.mockDraft=null;G.save();d=null;G.toast('Incompatible exam session closed safely.')}
 if(d&&Date.now()>=d.deadline){endMock();d=null}
 // The PYQ workspace is independent of the original mock, including its deadline.
 if(window.GD_PYQ?.isAnswerSheetOpen?.()){
  pauseMock();
  if(window.GD_PYQ.resumeAnswerSheet(main))return
 }
 if(!d){
  if(resultView){let r=G.state.history.find(h=>h.id===resultView);if(r){renderResult(main,r);return}resultView=null}
  let cards=['CS','DA'].map(track=>'<div class="card as-paper as-paper-'+track.toLowerCase()+'"><span class="as-pill track-'+track.toLowerCase()+'">'+track+'</span><h2>'+ (track==='CS'?'Computer Science':'Data Science & AI')+'</h2><p>Full-length original practice mock</p><div class="as-paper-stats"><strong>65<small> Questions</small></strong><strong>100<small> Marks</small></strong><strong>180<small> Minutes</small></strong></div><p class="muted">'+(track==='CS'?'15 GA + 13 engineering mathematics + 72 other core marks':'15 GA + 85 core marks')+'</p><button class="btn primary" data-start="'+track+'" '+(canMock(track)?'':'disabled')+'>'+(canMock(track)?'Start examination':'Not enough eligible questions')+'</button></div>').join('');
  const pyqEntry=typeof window.GD_PYQ?.renderAnswerSheet==='function'?'<section class="card as-paper"><h2>Previous-year papers</h2><p>Open the official question PDF and attempt its timed answer sheet. Scoring availability depends on verified key coverage.</p><button class="btn primary" id="as-pyq">Open previous-year papers</button></section>':'';
  main.innerHTML='<div class="page-head"><div><h1>Exam Studio</h1><p>Practise with original mocks or official paper answer sheets.</p></div></div><div class="as-layout as-exam-start"><div>'+pyqEntry+cards+'</div><aside class="card as-rules"><h2>Marking rules</h2><ul><li>MCQ: −⅓ or −⅔ for incorrect 1- or 2-mark answers.</li><li>MSQ: exact option set; no partial credit or negative marks.</li><li>NAT: numerical tolerance as specified; no negative marking.</li><li>Unanswered questions earn zero.</li></ul><p class="muted">Practice simulations use original GATE-style questions, not official papers.</p></aside></div><div class="card as-section"><h2>Examination history</h2>'+(G.state.history.length?G.state.history.slice().reverse().map(r=>'<button class="as-history-row" data-result="'+esc(r.id)+'"><strong>'+esc(r.track)+' · Full mock</strong><span>'+when(r.date)+'</span><strong>'+fmt(r.score)+' / '+r.total+'</strong></button>').join(''):'<p class="muted">Complete your first mock to see your examination history.</p>')+'</div>';
  const pyqButton=main.querySelector('#as-pyq');if(pyqButton)pyqButton.onclick=()=>window.GD_PYQ.openAnswerSheet(main);
  main.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{if(!confirm('Start a 180-minute examination? The timer continues even after you navigate away.'))return;try{const track=b.dataset.start,qs=buildMock(track),now=Date.now();G.state.mockDraft={id:'exam-'+now+'-'+Math.random().toString(36).slice(2),track,questions:qs.map(q=>q.id),index:0,answers:{},reviews:{},visited:{[qs[0].id]:true},seconds:{},deadline:now+10800000,startedAt:now,activeSince:now};resultView=null;G.save();window.renderMock(main)}catch(e){G.toast(e.message)}});
  main.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{resultView=b.dataset.result;window.renderMock(main)});return
 }
 d.answers ||= {};d.reviews ||= {};d.visited ||= {};d.seconds ||= {};d.index=Math.max(0,Math.min(64,Number(d.index)||0));if(!d.activeSince)d.activeSince=Date.now();const q=byId(d.questions[d.index]);d.visited[q.id]=true;
 let answeredCount=d.questions.filter(id=>answered(byId(id),d.answers[id])).length,reviewCount=Object.values(d.reviews).filter(Boolean).length;
 main.innerHTML='<div class="as-exam-head"><div><h1>GATE '+esc(d.track)+' · Full mock</h1><p>65 questions · 100 marks · '+answeredCount+' answered</p></div><div class="as-timer" role="timer" aria-label="Time remaining"><span>◴</span><strong id="as-time">'+timeString(d.deadline-Date.now())+'</strong></div><button class="btn primary" id="as-submit">Submit test</button>'+(typeof window.GD_PYQ?.openAnswerSheet==='function'?'<button type="button" class="btn secondary" id="as-pyq">Previous-year papers</button>':'')+'</div><div class="as-exam-layout"><section class="card as-main"><div class="as-topline"><span class="as-pill">Q '+(d.index+1)+'</span><span class="as-pill">'+q.marks+' mark'+(q.marks===2?'s':'')+'</span><span class="as-pill">'+q.type+'</span><span class="as-pill track-'+q.track.toLowerCase()+'">'+q.track+'</span></div><p class="as-context">'+esc(subjectName(q.subject))+' · '+esc(typeLabel[q.type])+'</p>'+reviewBadge(q)+'<h2 class="as-prompt">'+esc(q.prompt)+'</h2>'+timingMarkup(q,(Number(d.seconds[q.id])||0)+Math.max(0,(Math.min(Date.now(),d.deadline)-d.activeSince)/1000))+optionMarkup(q,d.answers[q.id])+'<div class="as-actions as-exam-actions"><button class="btn secondary" id="as-back" '+(d.index===0?'disabled':'')+'>Previous</button><button class="btn secondary" id="as-review" aria-pressed="'+!!d.reviews[q.id]+'">'+(d.reviews[q.id]?'Unmark review':'Mark for review')+'</button><button class="btn secondary" id="as-clear">Clear response</button><button class="btn primary" id="as-save-next">'+(d.index===64?'Save response':'Save & next')+'</button></div></section><aside><section class="card as-palette"><h2>Question palette</h2><p class="muted">'+answeredCount+' answered · '+reviewCount+' reviewed</p><div class="as-palette-grid">'+d.questions.map((id,i)=>'<button data-goto="'+i+'" class="as-number '+paletteStatus(byId(id),d)+' '+(i===d.index?'current':'')+'" aria-label="Question '+(i+1)+', '+paletteStatus(byId(id),d)+'" '+(i===d.index?'aria-current="true"':'')+'>'+(i+1)+'</button>').join('')+'</div><div class="as-palette-legend"><span><i class="answered"></i> Answered</span><span><i class="visited"></i> Not answered</span><span><i class="reviewed"></i> Review</span><span><i class="reviewed-answered"></i> Answered + review</span><span><i class="unvisited"></i> Not visited</span></div></section>'+calcMarkup()+'</aside></div>';
 // A response that arrives after the deadline, even before the next timer tick, must not count.
 const expired=()=>{if(Date.now()<d.deadline)return false;if(G.state.mockDraft===d)endMock();window.renderMock(main);return true}
 bindAnswer(main,q,()=>d.answers[q.id],a=>{if(expired())return;d.answers[q.id]=a;G.save()});
 function goto(i){changeIndex(d,i);window.renderMock(main)}
 main.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>goto(Number(b.dataset.goto)));
 main.querySelector('#as-back').onclick=()=>goto(d.index-1);main.querySelector('#as-save-next').onclick=()=>{if(d.index<64)goto(d.index+1);else{G.save();G.toast('Response saved.')}};
 main.querySelector('#as-review').onclick=()=>{d.reviews[q.id]=!d.reviews[q.id];G.save();window.renderMock(main)};
 main.querySelector('#as-clear').onclick=()=>{if(expired())return;delete d.answers[q.id];G.save();window.renderMock(main)};
 main.querySelector('#as-submit').onclick=()=>{const count=d.questions.filter(id=>answered(byId(id),d.answers[id])).length;if(confirm('Submit the mock? '+count+' answered, '+(65-count)+' unanswered. You cannot edit responses after submission.')){endMock();window.renderMock(main)}};
 const pyqButton=main.querySelector('#as-pyq');if(pyqButton)pyqButton.onclick=()=>window.GD_PYQ.openAnswerSheet(main);
 bindCalc(main)
};
window.renderMistakes=function(main){
 let G=gd(),list=G.state.mistakes,active=list.filter(m=>!m.resolved);
 main.innerHTML='<div class="page-head"><div><h1>Mistake Lab</h1><p>Turn each missed concept into a stronger one.</p></div><span class="as-count-badge">'+active.length+' to review</span></div><div class="as-kpis"><div class="card"><strong>'+list.length+'</strong><span>Logged errors</span></div><div class="card"><strong>'+active.length+'</strong><span>Unresolved</span></div><div class="card"><strong>'+list.filter(m=>m.count>1).length+'</strong><span>Repeated</span></div><div class="card"><strong>'+list.filter(m=>m.resolved).length+'</strong><span>Resolved</span></div></div><div class="card as-section"><div class="section-head"><h2>Your error journal</h2></div>'+(!list.length?'<div class="as-empty"><h3>No mistakes yet</h3><p>Incorrect practice and mock responses will appear here.</p><button class="btn primary" id="as-start-practice">Start practice</button></div>':list.slice().reverse().map((m)=>'<article class="as-error-row"><div><span class="as-pill '+(m.resolved?'track-da':'')+'">'+(m.resolved?'Resolved':'Review needed')+'</span><h3>'+esc(m.prompt||byId(m.id)?.prompt||'Saved question')+'</h3><p class="muted">'+esc(subjectName(m.subject))+' · '+(m.count||1)+' occurrence'+((m.count||1)>1?'s':'')+' · '+when(m.lastDate||m.date)+'</p><label class="as-field">Mistake category<select data-classify="'+esc(m.id)+'">'+optionSel([...new Set([m.reason||'Incorrect answer','Conceptual error','Calculation error','Misread question','Guessing error','Time-management error','Unattempted in mock'])],m.reason||'Incorrect answer')+'</select></label></div><div class="as-error-actions">'+(m.resolved?'':'<span>Due '+esc(m.nextRevision||'Today')+'</span><button class="btn secondary" data-review="'+esc(m.id)+'">Mark revised</button>')+'<button class="btn secondary" data-retry="'+esc(m.id)+'" '+(!byId(m.id)?'disabled':'')+'>Retry</button><button class="btn secondary" data-learn="'+esc(m.subject)+'">Review subject</button><button class="btn '+(m.resolved?'secondary':'primary')+'" data-resolve="'+esc(m.id)+'">'+(m.resolved?'Reopen':'Mark resolved')+'</button>'+(byId(m.id)?(window.GD_REPORT?.questionMarkup?.(byId(m.id))||''):'')+'</div></article>').join(''))+'</div>';
 window.GD_REPORT?.bind?.(main);
 if(main.querySelector('#as-start-practice'))main.querySelector('#as-start-practice').onclick=()=>G.navigate('practice');
 main.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{G.reviewMistake(b.dataset.review);window.renderMistakes(main)});
 main.querySelectorAll('[data-classify]').forEach(el=>el.onchange=()=>{let m=list.find(m=>m.id===el.dataset.classify);if(m){m.reason=el.value;G.save()}});
 main.querySelectorAll('[data-resolve]').forEach(b=>b.onclick=()=>{let m=list.find(m=>m.id===b.dataset.resolve);if(m){m.resolved=!m.resolved;G.save();window.renderMistakes(main)}});
 main.querySelectorAll('[data-retry]').forEach(b=>b.onclick=()=>window.openPracticeQuestion(b.dataset.retry));
 main.querySelectorAll('[data-learn]').forEach(b=>b.onclick=()=>{G.state.subject=b.dataset.learn;G.state.track='All';G.save();G.navigate('library')})
};
// Absolute wall-clock deadline survives browser refresh and tab navigation.
if(typeof document!=='undefined'&&typeof setInterval!=='undefined')setInterval(()=>{const G=gd(),d=G?.state.mockDraft;if(G?.page==='practice'&&typeof document!=='undefined'){if(document.hidden)pausePractice();else resumePractice();updateTiming(byId(practiceId),practiceElapsed())}if(!d)return;if(Date.now()>=d.deadline){endMock();if(G.page==='mock'&&!window.GD_PYQ?.isAnswerSheetOpen?.())window.renderMock(document.getElementById('main'));else G.toast('Your mock was automatically submitted.');return}if(G.page==='mock'&&!window.GD_PYQ?.isAnswerSheetOpen?.()){let el=document.getElementById('as-time');if(el)el.textContent=timeString(d.deadline-Date.now());if(!d.activeSince)d.activeSince=Date.now();const q=byId(d.questions[d.index]);updateTiming(q,(Number(d.seconds?.[q.id])||0)+Math.max(0,(Math.min(Date.now(),d.deadline)-d.activeSince)/1000))}else if(d.activeSince){recordTime(d);G.save()}},1000);
if(typeof window.addEventListener==='function')window.addEventListener('beforeunload',()=>{let d=gd()?.state.mockDraft;if(d){recordTime(d);gd().save()}});
if(typeof document!=='undefined'&&typeof document.addEventListener==='function')document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePractice();else if(gd()?.page==='practice')resumePractice()});
window.GD_EXAM={activeQuestions,answered,isCorrect,score,scorePYQ,calculatorMarkup:calcMarkup,bindCalculator:bindCalc,buildMock,summary,calculate,timeString,questionBudget,pausePractice,pauseMock,practiceAnswered,practiceAttempt,guessReport,mixedQuestions,practiceHints};
})();
