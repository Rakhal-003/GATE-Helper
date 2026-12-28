/* Original paper-specific teaching records for the existing simulation engines.
   No storage, network, or execution of learner inputs. */
(function(){
'use strict'
const records=[
 {id:'cs-sorting',paper:'CS',subject:'cs-alg',topic:'sort',lab:'sorting',title:'CS · Elementary sorting and invariants',
  intro:'A comparison sort rearranges keys into nondecreasing order without losing or adding items. Bubble sort repeatedly moves a largest remaining key to the right by adjacent swaps. Selection sort finds the minimum remaining key and places it at the left boundary. Insertion sort extends a sorted prefix by moving the next key left until it belongs.',
  why:'Each algorithm maintains a growing ordered region: bubble fixes a suffix, selection fixes a prefix, and insertion maintains a sorted prefix (whose positions may still move later). All three have quadratic worst-case comparisons and constant auxiliary space in the in-place array model. This bubble implementation can stop after a pass with no swaps; insertion stops comparing once the predecessor is no greater. The strict comparison in these versions preserves equal-key order for bubble and insertion, while selection may swap an equal key past another equal key.',
  formula:'Selection comparisons = n(n−1)/2. Bubble and insertion adjacent swaps remove exactly one inversion each (an inversion is i<j with A[i]>A[j]). Worst-case time Θ(n²), best case Θ(n) for this bubble and insertion.',
  algorithm:'Bubble: compare adjacent keys in the unsorted prefix; swap if left > right; shorten prefix after each pass; stop if no swap. Selection: for each position, scan the remaining suffix for its minimum; swap if the minimum is elsewhere. Insertion: for each next index, swap left while its predecessor is greater.',
  example:'Bubble on [4,1,3,2]: pass 1 gives [1,3,2,4] (three swaps); pass 2 gives [1,2,3,4] (one swap); pass 3 makes no swap. Total six comparisons and four swaps.',
  question:'Original GATE-style NAT: For this selection sort, how many key comparisons are made on [4,1,3,2]?',answer:'6. The suffix scan compares 3+2+1 keys, regardless of input order. Only two placement swaps are needed in this example.',trap:'A sorted prefix in insertion sort is not a set of final array positions. Do not equate selection sort swaps with the number of inversions.',
  source:'Original explanation; repo syllabus cs-alg/sort. Four-key fixture and algorithm invariants.'},
 {id:'da-sorting',paper:'DA',subject:'da-ds',topic:'sort',lab:'sorting',title:'DA · Elementary sorting and stable record order',
  intro:'Sort data to order records by a key, for example observations by timestamp. Equal keys can represent different records. A stable sort preserves their original relative order. The simulator shows integer keys, so equal-key identities must be reasoned about rather than inferred from identical bars.',
  why:'Bubble and insertion compare adjacent keys and swap only when the left key is strictly greater. They never reverse equal keys. Selection usually takes fewer placement swaps, but a long-distance swap can change the order of equal records. Insertion is particularly useful for nearly sorted data because it stops moving a key once the prefix is correctly ordered.',
  formula:'For this insertion implementation, total adjacent swaps = inversion count. Each swap repairs exactly one inverted pair. A sorted input needs n−1 comparisons and zero swaps; reverse distinct input needs n(n−1)/2 swaps.',
  algorithm:'Insertion: take the next key; while its predecessor is strictly greater, swap with that predecessor; continue into the sorted prefix until no earlier predecessor is greater.',
  example:'Let A and B denote separate records with key 2. Insertion on [5,2A,4,2B] gives [2A,5,4,2B], then [2A,4,5,2B], then [2A,2B,4,5]. Four adjacent swaps occur, and equal-key A stays before B.',
  question:'Original GATE-style MCQ: Which of the demonstrated algorithms preserve equal-key record order for every input as implemented? A Selection only, B Bubble and insertion, C All three, D None.',answer:'B. Strict adjacent swaps never reverse ties. Selection can turn [2A,2B,1] into [1,2B,2A].',trap:'Python’s built-in sorted uses a different algorithm and implementation; do not infer its comparison or swap counters from these hand simulations.',
  source:'Original explanation; repo syllabus da-ds/sort; tagged-key stability and inversion fixtures.'},
 {id:'cs-dfs',paper:'CS',subject:'cs-alg',topic:'traversal',lab:'graph',mode:'dfs',title:'CS · Depth-first traversal and backtracking',
  intro:'Depth-first search (DFS) follows an undiscovered neighbor, explores that branch to exhaustion, and then returns to its caller. A stack of recursive calls remembers which vertices still need their remaining neighbors examined.',
  why:'Mark a vertex discovered before exploring it so a cycle cannot repeatedly call the same vertex. In an adjacency-list representation, a source traversal processes every reachable vertex once and checks each incident edge at most twice. Worst-case O(V+E) time and O(V) auxiliary stack and discovered-set space, excluding graph storage.',
  algorithm:'Mark source discovered. visit(u): record u; for each neighbor v in alphabetical order, if undiscovered, mark v and recursively visit(v); return when all neighbors are checked.',
  example:'On A–B,A–C,B–D,B–E,C–F,E–F from A, alphabetical DFS visits A,B,D,E,F,C. It backtracks from D to B before descending into E; F then reaches C, which is no longer undiscovered when A resumes.',
  question:'Original GATE-style MCQ: Can the demonstrated DFS tree always be used for shortest unweighted paths from the source? A Yes, B No.',answer:'B. In the example A–B–E–F–C is the DFS tree path to C, even though A–C is a direct edge. BFS is required for guaranteed shortest edge counts.',trap:'Visit order depends on neighbor ordering; DFS on one source does not automatically cover disconnected components.',
  source:'Original explanation; repo syllabus cs-alg/traversal; alphabetical traversal fixture.'},
 {id:'da-dfs',paper:'DA',subject:'da-ds',topic:'traversal',lab:'graph',mode:'dfs',title:'DA · Depth-first traversal of records and relations',
  intro:'DFS is a way to explore connected data records by following one relationship at a time. The current route of active recursive calls is a stack; when no new linked record remains, pop the last active call and continue at its parent.',
  why:'A discovered set prevents repeated exploration. The recursion stack is different from the discovered set: a popped vertex stays discovered. The engine treats edges as undirected, ignores repeated adjacency entries and processes neighbors alphabetically. Worst-case graph traversal time is O(V+E) with adjacency lists; auxiliary memory O(V). Python recursion may have a limit, so an explicit stack can be preferable for deep graphs.',
  algorithm:'Discover source. On each visit, record the vertex; recursively enter each undiscovered neighbor after marking it; return if no undiscovered neighbor remains.',
  example:'For U–V,X–Y,Y–Z, start X. The visits are X,Y,Z; stack grows X → X,Y → X,Y,Z, and then shrinks back to empty. U and V remain undiscovered.',
  question:'Original GATE-style MSQ: After finishing the above source traversal, which are true? A The stack is empty, B Z is still discovered, C U is visited.',answer:'A and B. Backtracking pops active calls but does not undo discovery; disconnected U cannot be reached from X.',trap:'A stack is last-in first-out, unlike a queue. A plain LIFO stack that pushes multiple neighbors may visit them in a different order from recursive DFS unless push order is chosen appropriately.',
  source:'Original explanation; repo syllabus da-ds/traversal; disconnected component fixture.'},
 {id:'cs-cpu',paper:'CS',subject:'cs-os',topic:'cpu',lab:'cpu',title:'CS · CPU scheduling and timing',
  intro:'When several processes are ready, one CPU must choose which runs. FCFS serves ready processes in arrival order; SJF selects the shortest available job without preemption; SRTF reselects the shortest remaining job at each time unit; RR gives each ready process up to a fixed quantum, then places unfinished jobs at the end of the queue.',
  why:'Scheduling affects when a process first runs and finishes. The model has integer arrival and CPU burst times, one CPU, no I/O or context-switch cost, and no idle time when work is ready. SJF/SRTF break ties by arrival time and then process ID; FCFS and RR preserve queue order. For RR, arrivals at a quantum boundary are enqueued before the unfinished process is re-enqueued. An arriving process with a shorter remaining time can preempt under SRTF, but not under SJF.',
  formula:'Turnaround = completion − arrival; waiting = turnaround − CPU burst; response = first execution − arrival. Waiting here excludes only CPU execution (no I/O).',
  example:'RR with P1 (0,4), P2 (1,2), quantum 2: P1 runs 0–2, P2 runs 2–4 and completes, P1 runs 4–6 and completes. P1 waits 6−0−4=2; P2 waits 4−1−2=1. Mean wait = 1.5.',
  question:'Original GATE-style NAT: SRTF with P1 (0,5) and P2 (1,2), no overhead. What is the average waiting time?',answer:'1. P1 executes 0–1, P2 executes 1–3 and finishes, P1 resumes 3–7. Waiting times: P1=7−0−5=2, P2=3−1−2=0.',trap:'A ready queue is not the CPU itself. Do not use a completion time directly as waiting time or assume SJF knows future arrivals. RR quantum does not imply all runs are exactly that length.',
  source:'Original explanation; repo syllabus cs-os/cpu; hand-computed RR and SRTF fixtures.'},
 {id:'cs-paging',paper:'CS',subject:'cs-os',topic:'memory',lab:'paging',title:'CS · Demand paging and replacement',
  intro:'A virtual memory reference names a page. If that page is already in one of the physical memory frames, the reference hits. Otherwise it faults; an empty frame is used first, or a resident page must be evicted to make space.',
  why:'FIFO evicts the page loaded earliest and does not refresh it on hits. LRU tracks the most recent use of each resident page, including hits. OPT looks ahead and evicts the page whose next use is furthest away (or never occurs). OPT is an offline benchmark requiring the future sequence, not an implementable online policy. Equal future distances use the first frame in this model. All frames start empty, a reference consumes one logical step, and dirty writeback or I/O delays are not modeled.',
  formula:'Fault rate = faults / references processed; hit rate = hits / references processed; each processed reference counts exactly one hit or fault.',
  example:'With two frames and references [1,2,1,3,1], both policies fault on 1 and 2, then hit on 1. FIFO evicts 1 on reference 3, so final 1 also faults (4 faults total). LRU evicts 2 because 1 was used recently, so final 1 hits (3 faults total).',
  question:'Original GATE-style NAT: For OPT with two empty frames and references [1,2,1,3,1], how many faults occur?',answer:'3. The first 1 and 2 fault; 1 hits; 3 faults and evicts 2, which never occurs again; final 1 hits.',trap:'Increasing frame count does not guarantee fewer FIFO faults (Belady’s anomaly). Do not refresh FIFO age on a hit.',
  source:'Original explanation; repo syllabus cs-os/memory; two-frame replacement fixture.'},
 {id:'da-gradient',paper:'DA',subject:'da-ml',topic:'linear',lab:'gradient',title:'DA · Linear regression by batch gradient descent',
  intro:'A line ŷ = mx+b predicts y from x. We fit its parameters m and b by minimizing mean squared error (MSE), which penalizes large residuals. Gradient descent repeatedly moves parameters in the direction opposite to the slope of the loss surface.',
  why:'The gradient components measure how MSE changes with slope and intercept. Both components must be evaluated at the same old parameters before applying a batch update; the engine uses every one of its five fixed observations each iteration. For this centered x dataset, mean(x)=0 and mean(x²)=2, so the Hessian of MSE is diagonal with entries 4 and 2. Here a positive rate below 0.5 converges in exact arithmetic; the simulator bounds the rate to 0.001–0.49. Other data scales require different rates.',
  formula:'eᵢ = mxᵢ+b−yᵢ; MSE = Σeᵢ²/n; ∂MSE/∂m = 2Σxᵢeᵢ/n; ∂MSE/∂b = 2Σeᵢ/n; (m,b) ← (m,b) − η∇MSE.',
  example:'With the fixed points (−2,−3.1),(−1,−0.8),(0,1),(1,3.2),(2,4.8), start m=b=0 and η=0.1. Σxy=19.8 and Σy=5.1 give gradients −7.92 and −2.04. First update is m=0.792, b=0.204. The unique optimum is m=1.98, b=1.02.',
  question:'Original GATE-style NAT: With m=b=0 and η=0.1 on the fixed points, what is the first updated slope?',answer:'0.792. Gradient of the slope is −2(19.8)/5=−7.92, so subtracting 0.1×(−7.92) gives +0.792.',trap:'The factor 2 depends on the stated loss convention; if using half-MSE, the gradient differs. Do not update b using an already updated m in a simultaneous batch step. A small training loss is not a test-set guarantee.',
  source:'Original explanation; repo syllabus da-ml/linear; differentiated MSE and fixed-data fixture.'},
 {id:'cs-logic',paper:'CS',subject:'cs-dl',topic:'boolean',lab:'logic',title:'CS · Boolean algebra and logic gates',
  intro:'A logic gate evaluates a Boolean operation on binary inputs. AND is 1 when both inputs are 1; OR is 1 when at least one is 1; XOR is 1 when exactly one is 1. NAND, NOR and XNOR invert AND, OR and XOR respectively. NOT inverts its sole input.',
  why:'A truth table enumerates all permitted input combinations and their resulting output. Every two-input gate has four assignments; NOT has two. These are ideal Boolean functions, so physical propagation delay, rise time, fan-out and glitches are not part of the model. NAND and NOR are individually functionally complete: each can synthesize NOT and the other standard gates.',
  formula:'AND=A·B; OR=A+B (Boolean plus); XOR=ĀB+AB̄; NAND=¬(A·B); NOR=¬(A+B); XNOR=¬(A⊕B); NOT=¬A.',
  example:'For A=1 and B=0: AND=0, OR=1, XOR=1, NAND=1, NOR=0, XNOR=0. NOT(A)=0 and ignores B. An equality detector can use XNOR.',
  question:'Original GATE-style MCQ: Which gate alone outputs 1 exactly when the two binary inputs are equal? A AND, B OR, C XOR, D XNOR.',answer:'D. XNOR is true for (0,0) and (1,1), false for the two unequal assignments.',trap:'Boolean plus is OR, not arithmetic addition. XOR and OR differ when both inputs are 1. A universal gate result is about synthesizing arbitrary Boolean functions, not the delay of a circuit.',
  source:'Original explanation; repo syllabus cs-dl/boolean; exhaustively enumerable truth-table fixture.'},
 {id:'cs-subnet',paper:'CS',subject:'cs-cn',topic:'ipv4',lab:'subnet',title:'CS · IPv4 CIDR addressing and subnet masks',
  intro:'An IPv4 address has 32 bits. A CIDR prefix /p identifies the first p bits as the network prefix. The remaining 32−p bits vary across addresses within that subnet. The network address is found by clearing those host bits.',
  why:'The mask has p leading ones and 32−p trailing zeros; bitwise AND preserves network bits while clearing host bits. Setting all host bits to one gives the last address of the block. Conventional /0 through /30 subnets reserve first and last addresses, but /31 is special for point-to-point endpoints and /32 denotes a single host route. This arithmetic does not check special-use address ranges, NAT policy, fragmentation or routing permissions.',
  formula:'Host bits = 32−p; block size = 2^(32−p); mask = p leading 1 bits; network = address AND mask. Ordinary /0–/30 assignable count = block size−2.',
  example:'192.168.10.73/27: mask 255.255.255.224; 32-address block; last octet 73 AND 224 = 64. Network=192.168.10.64, last=192.168.10.95, conventional assignable range .65–.94 and 30 assignable addresses.',
  question:'Original GATE-style NAT: For 192.168.10.73/27, how many addresses can ordinarily be assigned to hosts?',answer:'30. Five host bits give 2⁵=32 addresses, minus conventional network and broadcast addresses.',trap:'CIDR /27 is not the number of host bits. Do not subtract two for /31 point-to-point or /32 host-route cases. Prefix arithmetic is distinct from fragmentation or NAT.',
  source:'Original explanation; repo syllabus cs-cn/ipv4; binary-mask arithmetic and RFC 3021 /31 convention.'}
]
const get=(a,key)=>typeof a==='function'?a(key):a?.[key]
const fmt=x=>Number(x.toFixed(6)).toString()
const row=(k,v)=>[k,String(v)]
const values=a=>a.join(', ')
const missing='—'
const policies={fifo:'FIFO evicts the page loaded earliest; a hit does not refresh age.',lru:'LRU evicts the resident page whose last reference is oldest.',opt:'OPT evicts a page with the furthest future reference (or no future reference).'}
function detail(lab,s,a){
 if(lab==='sorting'){
  const method=get(a,'vl-algo'),reason={start:'The array is the starting permutation; no key comparisons or swaps have occurred.',compare:method==='selection'?'Compare a candidate minimum against an unsorted key; the smallest examined candidate is retained.':'Compare adjacent keys. A swap is needed only when their order is inverted.',swap:method==='selection'?'Move the smallest remaining key to the next final position.':'Exchange adjacent inverted keys; their relative order is now correct.',settled:method==='insertion'?'The processed prefix is sorted, but later insertions can still move these keys.':s.message,done:'All positions now form a nondecreasing sequence; counters describe this implementation.'}[s.stage]||s.message;
  return {reason,rows:[row('Method',method||'—'),row('Array',values(s.a)),row('Active indices (zero-based)',s.active.length?values(s.active):missing),row('Comparisons',s.comp),row('Swaps',s.swaps),row('Final positions (zero-based)',s.sorted.length?values(s.sorted):missing)]}
 }
 if(lab==='cpu'){
  const ran=s.timeline.at(-1),reason=s.t===0?'At time zero, only processes whose arrivals have occurred are ready.':s.message;
  return {reason,rows:[row('Scheduler',s.algo.toUpperCase()),...(s.algo==='rr'?[row('Quantum',s.quantum)]:[]),row('Clock',s.t),row('Most recent CPU unit',ran||missing),row('Currently assigned CPU',s.current||missing),row('Ready queue',s.queue.length?values(s.queue):'Empty'),...s.ps.flatMap(p=>[row(p.id+' remaining',p.remain),row(p.id+' completion',p.finish??missing),row(p.id+' waiting (completed)',p.finish===null?missing:p.finish-p.arrival-p.burst)])]}
 }
 if(lab==='paging'){
  const policy=get(a,'vl-policy');
  const reason=s.result==='start'?'All frames start empty. The first reference must fault.':s.result==='hit'?'The requested page was already in memory; '+(policy==='lru'?'its last-used time is refreshed.':'no eviction is required.'):(s.message.includes('Evict')?policies[policy]||s.message:'Use an empty frame; no eviction is necessary.');
  return {reason,rows:[row('Replacement policy',policy?policy.toUpperCase():missing),row('References processed',s.i+1),row('Current reference',s.i<0?missing:s.refs[s.i]),row('Outcome',s.result==='start'?missing:s.result),row('Frame contents',s.frames.map(v=>v===null?'empty':v).join(', ')),row('Hits',s.hits),row('Faults',s.faults),row('Hit ratio',s.hits+s.faults?fmt(s.hits/(s.hits+s.faults)):missing)]}
 }
 if(lab==='gradient'){
  const reason=s.i===0?'Loss is evaluated at the initial line; no gradient update has occurred.':s.message+' Both derivatives were evaluated at the previous parameter pair.';
  return {reason,rows:[row('Iteration',s.i),row('Slope m',fmt(s.m)),row('Intercept b',fmt(s.b)),row('Learning rate η',fmt(s.lr)),row('MSE',fmt(s.loss))]}
 }
 if(lab==='logic'){
  const reason=s.stage===0?'Choose binary inputs. The gate function has not yet been applied in the teaching sequence.':s.stage===1?'Evaluate the specified Boolean operator on the selected input combination.':'The output is the truth-table value for the chosen assignment.';
  return {reason,rows:[row('Gate',s.gate),row('A',s.a),...(s.gate==='NOT'?[]:[row('B',s.b)]),...(s.stage>=2?[row('Output',s.output)]:[])]}
 }
 if(lab==='subnet'){
  const rows=[row('Address',s.ip),row('Prefix length',s.prefix),row('Network bits',s.prefix),row('Host bits',32-s.prefix)];
  if(s.stage>=1)rows.push(row('Subnet mask',s.mask));
  if(s.stage>=2)rows.push(row('Network address',s.network));
  if(s.stage>=3)rows.push(row('Block size',s.size),row('Last address',s.broadcast),row('Assignable addresses',s.hosts),row('First assignable',s.first),row('Last assignable',s.last));
  return {reason:[ 'The prefix boundary separates fixed network bits from varying host bits.','A one bit in the mask preserves the corresponding address bit during AND.','The bitwise AND leaves prefix bits unchanged and sets all host bits to zero.',s.prefix>=31?'For /31 endpoints and /32 host routes, the usual network/broadcast subtraction does not apply.':'All host bits set to one give the end of the address block; exclude first and last from ordinary host assignments.'][s.stage],rows}
 }
 return null
}
const numberQuestion=(prompt,x,why)=>({prompt,answer:fmt(x),numeric:x,why})
function prediction(lab,s,next,a){
 if(!next)return null
 if(lab==='sorting')return numberQuestion('How many total swaps will have occurred after the next recorded step?',next.swaps,next.message+' The cumulative swap counter is '+next.swaps+'.')
 if(lab==='cpu'){
  if(next.t===s.t)return null
  return {prompt:'Which process runs in the next time unit? Enter its ID (e.g. P1), or idle.',answer:next.timeline.at(-1),why:next.message}
 }
 if(lab==='paging')return {prompt:'Will the next page reference be a hit or fault? Enter hit or fault.',answer:next.result,why:next.message}
 if(lab==='gradient')return numberQuestion('Predict the slope m after the next batch update (round to six decimal places).',next.m,next.message+' Apply m ← m − η·∂MSE/∂m to the current slope.')
 if(lab==='logic')return numberQuestion('Predict the output of the gate for the chosen binary input(s). Enter 0 or 1.',s.output,'Evaluate the Boolean function for the given inputs.')
 if(lab==='subnet'){
  if(s.stage===0)return {prompt:'Predict the dotted-decimal subnet mask (e.g. 255.255.255.0).',answer:s.mask,why:'Write '+s.prefix+' one bits followed by '+(32-s.prefix)+' zero bits, then convert each octet.'}
  if(s.stage===1)return {prompt:'Predict the dotted-decimal network address.',answer:s.network,why:'Bitwise AND of address and mask clears host bits.'}
  return numberQuestion('How many assignable addresses does this modeled subnet have?',s.hosts,s.prefix>=31?'Point-to-point /31 and host-route /32 exceptions do not subtract two.':'Subtract conventional network and broadcast addresses from 2^(32−prefix).')
 }
 return null
}
window.GD_VISUAL_LEGACY={records,detail,prediction}
})();
