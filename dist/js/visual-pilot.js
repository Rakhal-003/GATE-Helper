/* Original paper-specific Visual Lab pilot teaching content. No storage or network. */
(function(){
'use strict'
const records=[
 {id:'cs-bfs',paper:'CS',subject:'cs-alg',topic:'traversal',lab:'graph',title:'CS · Graph traversal & shortest paths',
  intro:'Breadth-first search (BFS) explores an unweighted graph in increasing number of edges from a starting vertex. Think of exploring roads one junction at a time: visit every junction one road away before exploring junctions two roads away.',
  why:'A FIFO queue preserves discovery order. Mark a vertex on enqueue so another edge cannot enqueue it twice. For adjacency lists the algorithm examines each reachable vertex once and each incident edge at most twice; O(V + E) time and O(V) auxiliary space in the worst case, excluding graph storage. BFS gives shortest edge-count paths, not general weighted shortest paths.',
  example:'In A–B, A–C, B–D, B–E, C–F, E–F, start A. Process A: queue B,C. Process B: queue C,D,E. Process C: queue D,E,F. F is two edges from A via C. Alphabetical neighbor order selects this traversal; other orders can yield different BFS trees.',
  question:'Original GATE-style NAT: With that preset, how many edges are on a shortest path from A to F?',answer:'2. A–C–F. BFS levels are 0 for A, 1 for B/C, and 2 for D/E/F.',trap:'Do not use a stack for BFS, or assume BFS minimizes total weight in a weighted graph.',
  source:'Original explanation; repo syllabus cs-alg/traversal and hand-computed fixture.'},
 {id:'da-bfs',paper:'DA',subject:'da-ds',topic:'traversal',lab:'graph',title:'DA · Graph traversal',
  intro:'A graph stores relationships between objects. BFS discovers neighbors in layers; a queue is the collection of discovered objects still awaiting processing. When computing links between records, the layers measure minimum hops from a single source in an unweighted graph.',
  why:'Keep a discovered set and push neighbors only when absent. A Python deque supports append and popleft in O(1) amortized queue operations; repeatedly removing the first item of a list can cost O(n). With adjacency lists BFS takes O(V + E) worst-case time and O(V) auxiliary storage. A disconnected vertex is not reached from the selected source.',
  example:'For X–Y, Y–Z and U–V, starting X reaches X,Y,Z at distances 0,1,2. U,V stay undiscovered. Selecting a new source or repeating BFS for each undiscovered vertex is needed to cover every component.',
  question:'Original GATE-style MSQ (select all): On X–Y, Y–Z, U–V from X, which statements hold? (A) Z has distance 2. (B) U is reached. (C) Y is discovered once.',answer:'A and C. The FIFO frontier never enters the disconnected U–V component.',trap:'A source traversal does not necessarily visit every graph vertex; do not claim DFS finds minimum hops.',
  source:'Original explanation; repo syllabus da-ds/traversal and independent disconnected fixture.'},
 {id:'cs-bayes',paper:'CS',subject:'cs-math',topic:'prob',lab:'bayes',title:'CS · Conditional probability & Bayes theorem',
  intro:'Conditional probability restricts the sample space to outcomes where evidence E occurred. Bayes reverses the direction of a conditional probability: knowing P(E | H) is not the same as knowing P(H | E).',
  why:'The two disjoint cases H and ¬H partition the sample space. Multiply P(H) by P(E | H) to get the joint probability; do the same for ¬H. Add the two joints to obtain P(E). Divide the joint H∩E by P(E) to normalize within evidence. P(E) must be positive.',
  example:'Suppose 30% of packets have property H, and a detector flags 80% of H packets and 20% of others. Among 1000 hypothetical packets, about 240 flagged H and 140 flagged ¬H occur; 240/380 ≈ 0.631579. The counts illustrate probabilities, not measured data.',
  question:'Original GATE-style NAT: P(H)=0.3, P(E|H)=0.8, P(E|¬H)=0.2. Find P(H|E) rounded to three decimals.',answer:'0.632. Numerator 0.24, denominator 0.24+0.14=0.38.',trap:'A large likelihood does not by itself imply a large posterior; the base rate matters.',
  source:'Original example; repo syllabus cs-math/prob; law of total probability.'},
 {id:'da-bayes',paper:'DA',subject:'da-prob',topic:'prob',lab:'bayes',title:'DA · Conditional probability & Bayes theorem',
  intro:'A model can start with a prior probability for a class H. Observing evidence E changes the probability of that class. Bayes combines the prior and likelihood, then normalizes using all mutually exclusive classes.',
  why:'For two classes, the evidence probability is p·s+(1−p)·f, where p=P(H), s=P(E|H), f=P(E|¬H). The posterior for H is p·s divided by this evidence. The posterior for ¬H is (1−p)·f divided by the same evidence, so the two posteriors sum to one. This is not a feature-independence assumption.',
  example:'Among 1000 hypothetical records, 100 are H. A positive feature occurs in 90 of H and 90 of the 900 others if p=.1, s=.9, f=.1. Therefore P(H|E)=90/180=.5 despite likelihood .9.',
  question:'Original GATE-style MCQ: In that example, which is the posterior? A .9, B .5, C .1, D .18.',answer:'B, 0.5. 0.18 is the evidence probability, not the posterior.',trap:'Do not multiply arbitrary feature likelihoods unless the required conditional independence assumptions hold. Zero evidence gives an undefined conditional probability.',
  source:'Original example; repo syllabus da-prob/prob; law of total probability.'}
]
const find=(subject,topic)=>records.find(r=>r.subject===subject&&r.topic===topic)
const fmt=x=>Number(x.toFixed(6)).toString()
function detail(lab,s){
 if(lab==='graph'){
  const bfs=s.mode==='bfs'
  const reason={source:'The source is discovered before any expansion, so it enters the frontier once.',visit:bfs?'Dequeue the oldest discovered vertex. Its already-known distance is minimal in an unweighted graph.':'Process the vertex on the recursion stack before exploring its neighbors.',discover:bfs?'The edge from '+s.from+' reaches an undiscovered vertex; mark it now, then append to the queue.':'Push an undiscovered neighbor and explore that branch.',backtrack:'There are no undiscovered neighbors left on this branch; return to the caller.',finish:'The frontier is empty. Only vertices reachable from the source have been processed.'}[s.action]||s.message
  return {reason,rows:[['Current vertex',s.active||'—'],[bfs?'Queue (front → rear)':'Stack (bottom → top)',s.frontier.join(', ')||'Empty'],['Discovered',s.discovered.join(', ')||'None'],['Visited',s.visited.join(', ')||'None'],['Unreached',s.nodes.filter(x=>!s.discovered.includes(x)).join(', ')||'None'],...(bfs?[['Distances',Object.entries(s.distance||{}).map(([v,d])=>v+': '+d).join(', ')]]:[])]}
 }
 const rows=[['Prior P(H)',fmt(s.p)],['Prior P(¬H)',fmt(1-s.p)]]
 let reason='The two classes are mutually exclusive and exhaustive, so their prior probabilities sum to one.'
 if(s.stage>=1){rows.push(['Likelihood P(E|H)',fmt(s.s)],['Likelihood P(E|¬H)',fmt(s.f)]);reason='Likelihoods are conditional on a class, not the probability of the class after observing E.'}
 if(s.stage>=2){rows.push(['H and E',fmt(s.p*s.s)+' = '+fmt(s.p)+' × '+fmt(s.s)],['¬H and E',fmt((1-s.p)*s.f)+' = '+fmt(1-s.p)+' × '+fmt(s.f)],['Evidence',fmt(s.positive)]);reason='The two evidence branches cannot overlap. Add their joint probabilities to get the probability of E.'}
 if(s.stage>=3){rows.push(['Posterior',fmt(s.post)]);reason='Restrict attention to the evidence: '+fmt(s.p*s.s)+' ÷ '+fmt(s.positive)+' = '+fmt(s.post)+'. Divide the H-and-E probability by the total evidence.'}
 return {reason,rows}
}
function prediction(lab,s,next){
 if(!next)return null
 if(lab==='graph')return {prompt:'Which vertex is active in the next recorded step? Enter its label, or done if traversal finishes.',answer:next.active||'done',why:next.message}
 if(s.stage===0)return {prompt:'What is P(¬H)? Enter a decimal.',answer:fmt(1-s.p),numeric:1-s.p,why:'The complement is 1 − P(H).'}
 if(s.stage===1)return {prompt:'Predict the total probability of evidence P(E). Enter a decimal.',answer:fmt(s.positive),numeric:s.positive,why:'Add the two joint evidence branches.'}
 return {prompt:'Predict the posterior P(H|E). Enter a decimal.',answer:fmt(s.post),numeric:s.post,why:'Divide the joint of H and E by P(E).'}
}
function check(q,value){
 const v=String(value).trim()
 return q.numeric!==undefined?v!==''&&Number.isFinite(Number(v))&&Math.abs(Number(v)-q.numeric)<=0.00000051:v.toUpperCase()===q.answer.toUpperCase()
}
window.GD_VISUAL_PILOT={records,find,detail,prediction,check}
})();
