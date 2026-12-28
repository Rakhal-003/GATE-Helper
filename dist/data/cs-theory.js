// GATE 2027 CS sections 6–7. Original teaching examples; not reproduced PYQs.
(() => {
const toc='Official GATE 2027 CS syllabus §6; MIT OCW 18.404J Theory of Computation, Fall 2020 lecture notes (https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/pages/lecture-notes/);';
const compiler='Official GATE 2027 CS syllabus §7; Cornell CS 4120 Introduction to Compilers, Spring 2023 course notes (https://courses.cs.cornell.edu/courses/cs4120/2023sp/notes/);';
const flow=(caption,...labels)=>({kind:'flow',labels,caption});
const graph=(caption,nodes,edges)=>({kind:'graph',nodes:nodes.map(([id,label,x,y])=>({id,label,x,y})),edges:edges.map(([from,to,label])=>({from,to,label,directed:true})),caption});
const exam=(type,question,steps,answer,trap)=>({type:type+'-style',question,steps,answer,trap});
const ch=(title,explanation,steps,diagram,headers,rows,formulas,complexity,exam,practice)=>({title,explanation,steps,diagram,trace:{headers,rows},formulas:formulas.map(([expression,meaning])=>({expression,meaning})),complexity,exam,practice});
const lessons=[];
const add=(id,title,ref,goal,prerequisites,chapters)=>lessons.push({id,title,source:(id.startsWith('cs-toc/')?toc:compiler)+' '+ref,goal,prerequisites,chapters,studio:[]});
add('cs-toc/regex/regular-expressions','Regular expressions','Lectures 1–3','Translate language conditions into regular expressions and distinguish concatenation, union and repetition.',['Sets','Strings and alphabets'],[
ch('Regular expression construction',
['An alphabet Σ is a finite set of symbols; Σ* contains every finite string including the empty string ε. A language is any subset of Σ*. A regular expression is a finite notation describing a regular language, not a single string. The expression ∅ denotes no strings; ε denotes exactly the empty string.',
'Three operations create regular expressions: union (either choice), concatenation (join a string from each operand, in order), and Kleene star (zero or more repetitions of an entire operand). A star is applied before concatenation, and concatenation before union unless parentheses change the binding. R+ means one or more repetitions; R* includes ε.',
'For the binary strings ending in 01, the prefix may be any binary string. Then require the literal suffix 01: (0|1)*01. To forbid consecutive 1s, use (0|10)*(ε|1), because each internal 1 is paired with a following 0 and only the last 1 may be unpaired. This builds the constraint rather than guessing syntax.'],
['Choose the alphabet.','Identify the arbitrary prefix and required suffix.','Construct a candidate and test both accepting and rejecting boundary strings, including ε.'],
flow('Construct a suffix language','Arbitrary binary prefix','Append 0','Append 1','Accept'),
['Input','Prefix before required 01','Result'],[['01','ε','Accept'],['1001','10','Accept'],['010','Not ending 01','Reject'],['ε','No suffix','Reject']],
[['L(RS)={xy | x∈L(R), y∈L(S)}','Concatenation'],['L(R*)=⋃ₖ≥₀ L(R)^k','Zero or more copies; k=0 supplies ε.']],
'Regular expressions, NFAs and DFAs describe exactly the same language family. Programming regex libraries may include backreferences beyond classical regular expressions.',
exam('MCQ','Over {a,b}, which expression permits exactly one b? A a*b* B a*ba* C (ab)* D (a|b)*',['Before the only b, every symbol must be a, possibly none.','After b, the same condition holds.','B forces one literal b; A and D allow zero/multiple and C permits zero/multiple.'],'B: a*ba*','A starred b does not require one b.'),
[['Does ∅* contain ε?','Yes, by zero repetitions.'],['Give a regex for even-length strings over {a,b}.','((a|b)(a|b))*']])
]);
add('cs-toc/regex/finite-automata','Finite automata','Lectures 1–2','Recognize DFA and NFA behavior, build equivalent deterministic machines, and minimize states.',['Regular expressions'],[
ch('DFA state invariants and minimization',
['A deterministic finite automaton is a finite set of states with one initial state, a set of accepting states, and one transition for each state-symbol combination. The current state summarizes all relevant history; once the input is consumed, acceptance depends only on whether that state belongs to F.',
'For parity of 1s, state E means an even number of 1s seen, state O means odd. Reading 0 preserves the parity and reading 1 flips it. E is initial and accepting when the requirement is even parity. A complete DFA needs an explicit sink if any input makes acceptance permanently impossible.',
'Minimization first removes unreachable states. Split accepting from nonaccepting states; refine partitions whenever a symbol takes two states to different existing classes. Repeat until stable, then merge only states whose behavior agrees for all suffixes. Two states being equally accepting now is not enough.'],
['Start in E.','For every input bit, update parity state; consume exactly one symbol.','After the last symbol, accept if the state is E.'],
flow('Parity DFA transitions on input 1011','Start E (0 ones)','1 → O','0 → O','1 → E','1 → O (reject)'),
['Prefix','Parity','State'],[['ε','0','E'],['1','1','O'],['10','1','O'],['101','0','E'],['1011','1','O']],
[['M=(Q,Σ,δ,q₀,F)','Formal DFA tuple'],['δ:Q×{0,1} → Q (here δ(E,0)=E, δ(E,1)=O)','Transitions determine future state; O behaves symmetrically.']],
'Recognizing a length-n string takes Θ(n) transitions in a DFA. Minimal DFA is unique up to renaming states for a fixed regular language.',
exam('NAT','How many states does a minimal complete DFA over {0,1} need to accept strings whose number of 1s is divisible by 4?',['Possible relevant counts modulo 4 are 0,1,2,3.','On a 1, rotate to next residue; on a 0, stay.','Distinct residues can be separated by appending enough 1s to make only one reach 0.'],'4','A separate initial state is unnecessary because ε already has count 0.'),
[['Does complementing a complete DFA preserve state count before minimization?','Yes; exchange accepting/nonaccepting states.'],['Why remove unreachable states before minimizing?','They never affect acceptance of strings from q₀.']]),
ch('NFA, ε-closure and subset construction',
['An NFA permits multiple or zero next states for one state-symbol pair. An ε-transition moves without consuming input. Acceptance means at least one path consumes the full input and finishes in an accepting state; other paths may fail. It is not necessary for every path to accept.',
'To simulate all possibilities deterministically, represent the current situation by a set of NFA states. Take ε-closure initially and after every symbol transition, including all states reachable by zero or more ε transitions. A set is accepting if it contains an accepting NFA state. The empty set represents no surviving paths.',
'Illustration: an NFA on {a,b} has q0 looping on both symbols and an extra a-transition to q1; q1 moves on b to q2 (accepting) and q2 has no outgoing transitions. The nondeterministic branch guesses whether an a starts the final ab suffix. On input aab, only the branch from the second a reaches final q2 at the end.'],
['Start with ε-closure({q0}) = {q0}.','Read a by unioning all a destinations, obtaining {q0,q1}.','Read another a: q0 survives and again introduces q1; no outgoing a from q1.','Read b: obtain {q0,q2}; accepting since q2 is present.'],
flow('NFA simulation maintains all reachable states','{q0}','a → {q0,q1}','a → {q0,q1}','b → {q0,q2} accept'),
['Read','Reachable set','Contains final?'],[['ε','{q0}','No'],['a','{q0,q1}','No'],['aa','{q0,q1}','No'],['aab','{q0,q2}','Yes']],
[['S₀=εclosure({q₀})','Initial DFA subset'],['δD(S,a)=εclosure(⋃q∈S δN(q,a))','Advance all NFA branches and close under ε.']],
'An n-state NFA yields at most 2ⁿ deterministic subsets; only reachable subsets need to be built. Nondeterminism adds compactness, not language power.',
exam('MSQ','Which statements hold? A Every DFA is an NFA. B ε-NFAs recognize more languages than DFAs. C Subset construction may have exponentially many states. D An NFA must have all paths accept.',['DFA transitions are a special case with exactly one next state.','ε-NFAs and DFAs recognize the same regular languages.','Reachable subsets can be exponential; acceptance needs at least one path.'],'A, C','Nondeterminism here is existential, not random or universal.'),
[['What is ε-closure(q) if q has no ε-transition?','It includes q itself.'],['If an NFA has 4 states, give the upper bound for determinized states.','16, including the empty subset.']])
]);
add('cs-toc/cfg/context-free-grammars','Context-free grammars','Lectures 3–4','Use grammar derivations, parse trees, ambiguity and normal forms.',['Formal strings','Regular languages'],[
ch('Derivations, parse trees and ambiguity',
['A context-free grammar G=(V,Σ,P,S) contains nonterminals V, terminals Σ, production rules P and start symbol S. Each rule has one nonterminal on its left side and a string of terminals/nonterminals or ε on the right. Replacing a nonterminal by a right side derives a sentential form; a terminal-only form is a member of the language.',
'For balanced counts, S→aSb|ε generates exactly aⁿbⁿ for n≥0. The recursive choice adds one a at the left and a matching b at the right. A parse tree records the nesting of these choices. Leftmost and rightmost derivations replace the respective extreme nonterminal, but can describe the same parse tree.',
'An ambiguous grammar has a string with two distinct parse trees (equivalently two distinct leftmost derivations). E→E+E|E*E|id is ambiguous for id+id*id, since addition and multiplication may form either root. E→E+T|T; T→T*F|F; F→(E)|id encodes precedence and left association, resolving that example.'],
['Start with S.','Use S→aSb once per required a–b pair.','Terminate with S→ε and verify the result contains only terminals.'],
flow('Nested derivation of aaabbb','S','aSb','aaSbb','aaaSbbb','aaabbb'),
['Step','Sentential form','Applied production'],[['0','S','—'],['1','aSb','S→aSb'],['2','aaSbb','S→aSb'],['3','aaaSbbb','S→aSb'],['4','aaabbb','S→ε']],
[['L(G)={w∈Σ* | S⇒*w}','All terminal strings derivable from start symbol.']],
'CFGs can express recursive nesting unavailable to finite automata. Distinguish grammar ambiguity from whether a language has some unambiguous grammar.',
exam('MCQ','For S→SS|(S)|ε, which string has two distinct parse trees? A () B only ε C neither D both',['For ε, use S→ε directly or S→SS and then each child→ε.','For (), use S→(S) with inner ε, or S→SS with first child deriving () and second ε.','Both words have more than one tree.'],'D','Distinct rewriting order alone does not demonstrate ambiguity; distinct production trees do.'),
[['Give the language of S→0S1|01.','{0ⁿ1ⁿ | n≥1}.'],['Can a nonterminal appear on the RHS multiple times?','Yes, e.g. S→SS.']]),
ch('CNF, nullable variables and CYK',
['Chomsky normal form restricts non-start rules to A→BC or A→a, with a possible start rule S→ε for the empty word when the start symbol never appears on a right side. This makes every nonempty parse tree binary above terminal-producing leaves.',
'To convert, add a fresh start, remove ε and unit productions while preserving the language (keeping allowed start ε), remove useless variables, replace terminals in longer right sides with aliases and split longer variable sequences into binary rules. Greibach normal form instead begins each production with a terminal, followed by zero or more variables (with the analogous ε exception).',
'CYK uses a table for all contiguous substrings. A cell contains variables deriving that substring. Fill length-one cells from terminal rules; for a longer substring try every split and rule A→BC. A full cell containing S proves membership. For CNF rules S→AB, A→a, B→b, the string ab is recognized using the split a|b.'],
['Mark variables generating terminals for length-one spans.','Combine shorter cells by every legal binary rule.','Test the start variable at the full span.'],
graph('A binary CNF parse tree for ab',[['s','S',160,28],['a','A',90,93],['b','B',230,93],['ta','a',90,160],['tb','b',230,160]],[['s','a',''],['s','b',''],['a','ta',''],['b','tb','']]),
['Span','Cell','Reason'],[['a','{A}','A→a'],['b','{B}','B→b'],['ab','{S}','S→AB']],
[['CYK[i,j]={A | A→BC and B∈CYK[i,k], C∈CYK[k+1,j] for some k}','Binary substring recurrence.']],
'CYK takes O(|P| n³) time and O(|V| n²) table space for a CNF grammar and length-n word. In CNF a length-n nonempty parse has n terminal and n−1 binary productions.',
exam('NAT','For a CNF grammar, a parse deriving a terminal word of length 8 (not ε) uses how many production applications?',['There are 8 terminal leaves, one A→a application each.','A full binary tree with 8 leaves has 7 internal nodes.','Total applications = 8+7.'],'15','Do not count terminal symbols as additional production applications.'),
[['Is A→aB valid CNF?','No; replace a by a terminal variable.'],['How many internal binary nodes for 1 terminal?','0.']])
]);
add('cs-toc/cfg/push-down-automata','Push-down automata','Lecture 4','Understand stack operations, nondeterminism and PDA acceptance.',['Finite automata','CFGs'],[
ch('Stack memory and PDA transitions',
['A push-down automaton extends an NFA with an unbounded LIFO stack. A transition may consume an input symbol or ε, inspect/pop the top stack symbol, and push a replacement string. The stack allows it to remember recursive or nested structure without storing all information in finite states.',
'To accept aⁿbⁿ, push one A for each a, then switch to popping for each b; no more a may be read once b begins. Reject when b finds no matching A. Accept only when the entire input is consumed and the stack reaches its initial bottom marker.',
'NPDA acceptance by final state and by empty stack recognize the same context-free language class with suitable conversions; do not assume the same machine works under both conditions. DPDA languages are a strict subset of CFLs; deterministic stack behavior cannot in general guess an unmarked palindrome midpoint. A CFG can be simulated by an NPDA expanding nonterminals on its stack and matching terminals against input.'],
['Initialize stack to Z (bottom).','On a push A; on first b switch phase and pop A.','Continue popping for b, accept if all input read and only Z remains.'],
flow('PDA recognition of aabb','Z (start)','Push A','Push A','Pop A','Pop A; input exhausted'),
['Prefix','Stack top on left','Phase'],[['ε','Z','push'],['a','AZ','push'],['aa','AAZ','push'],['aab','AZ','pop'],['aabb','Z','accept']],
[['δ(q,a,X)⊆Q×Γ*','On input a or ε, replace top X and change state.']],
'Every regular language is CFL; a stack gives strictly greater power. Matching a and b with one push/pop per symbol runs in linear time for this PDA.',
exam('MCQ','Which language can be recognized by a PDA but not a DFA? A (ab)* B a*b* C {aⁿbⁿ | n≥0} D strings ending a',['A,B,D are describable by regular expressions, hence DFA-recognizable.','For C, matching counts needs unbounded information; a DFA cannot distinguish arbitrarily many prefix counts.','A PDA pushes one marker per a and pops per b.'],'C','PDA does not mean every language is recognizable; only CFLs.'),
[['What happens if input aaab ends with two markers remaining?','Reject: counts are unequal.'],['Can a PDA ignore its stack and behave like an NFA?','Yes.']])
]);
add('cs-toc/regular/regular-languages','Regular languages','Lectures 1–3,7','Apply closure, decision algorithms and distinguishability.',['DFAs and NFAs'],[
ch('Closure and decision procedures',
['Regular languages are closed under union, intersection, complement, difference, concatenation, star, and reversal. A product automaton simultaneously updates the current states of two DFAs reading the same symbol, so acceptance can implement any Boolean condition on their separate final-state memberships.',
'For example, recognize binary strings with even number of 1s AND an even number of 0s. State (i,j) records the two parities; symbol 1 flips i, 0 flips j. Initial state is (0,0), which is also the sole accepting state. There are four reachable combinations and their distinct parity requirements distinguish them.',
'Emptiness of a DFA is tested by reachability from its initial state to any final state. Finiteness is checked by whether a directed cycle can be reached from start and subsequently reach a final state. Equivalence of two complete DFAs is emptiness of their symmetric difference product; a reachable state where exactly one component accepts disproves equivalence.'],
['Build product Q1×Q2; start with (0,0).','Consume each bit and update its corresponding parity.','Both constraints hold exactly when both coordinates return to 0.'],
flow('Product DFA trace for 0110','(0,0)','0 → (0,1)','1 → (1,1)','1 → (0,1)','0 → (0,0)'),
['Prefix','1 parity','0 parity'],[['ε','0','0'],['0','0','1'],['01','1','1'],['011','0','1'],['0110','0','0']],
[['δ((p,q),a)=(δ₁(p,a),δ₂(q,a))','Product transition.'],['F∩=F₁×F₂','Product finals for intersection.']],
'Product construction has ≤mn states for m- and n-state machines, and reachability is linear in explicit graph size. Distinguishability (Myhill–Nerode) also yields lower bounds: pairwise distinguishable prefixes require separate states.',
exam('NAT','A DFA tracks the number of a symbols modulo 3, and another tracks the number of b symbols modulo 5. What is the minimal DFA state count for accepting exactly when both residues are zero?',['State pair comprises 3×5 combinations.','All pairs reachable by reading aⁱbʲ.','For distinct pairs, append enough a and b to bring one to (0,0); the other is then rejected.'],'15','Product upper bound does not always equal minimum, but distinguishability proves it here.'),
[['Is DFA equivalence decidable?','Yes, check symmetric difference emptiness.'],['Does the presence of an unreachable cycle make a DFA language infinite?','No, the cycle must occur on a path from start to some final state.']])
]);
add('cs-toc/cfl/context-free-languages','Context-free languages','Lectures 3–5,7','Use CFL closure properties, decision results and language comparisons.',['CFGs','PDAs','Regular languages'],[
ch('Closure, non-closure and membership',
['CFLs are closed under union, concatenation, Kleene star and reversal. For union, a fresh start can choose either of two grammars (rename their nonterminals first); for concatenation the start expands to both start variables in sequence; for star a start repeatedly derives one copy or ε.',
'CFLs are not closed under intersection or complement in general. Let L1={aⁱbⁱcʲ | i,j≥0} and L2={aⁱbʲcʲ | i,j≥0}, both context-free. Their intersection is {aⁿbⁿcⁿ | n≥0}, which is not context-free. Failure of complement closure follows from union closure and De Morgan’s law.',
'Intersection with a regular language is closed: a PDA for the CFL can update its finite control together with a DFA for the regular condition, while using the same stack. Membership and emptiness of arbitrary CFGs are decidable (CYK or productive-variable fixed point). Equivalence, inclusion and ambiguity for arbitrary CFGs are undecidable.'],
['For L1, check equality of a and b; c is unrestricted.','For L2, check equality of b and c; a is unrestricted.','Intersect: both equalities hold simultaneously, forcing all three counts equal.'],
flow('Intersection counterexample','L1: a-count = b-count','L2: b-count = c-count','Both equalities: all counts equal'),
['String','In L1?','In L2?','Intersection'],[['aabbc','Yes','No','No'],['aabbcc','Yes','Yes','Yes'],['abbcc','No','Yes','No'],['ε','Yes','Yes','Yes']],
[['L₁∩L₂=overline(overline(L₁)∪overline(L₂))','If CFLs were complement-closed, union closure would imply intersection closure.']],
'CFL ∩ regular is always CFL; arbitrary CFL intersection may exceed the family. A finite number of words is always regular (hence CFL).',
exam('MSQ','Which operations preserve context-freeness for every pair of CFLs? A union B intersection C concatenation D intersection with a regular language',['Union and concatenation have direct grammar constructions.','General intersection fails by equal-count triple counterexample.','The product of a PDA and a DFA recognizes the restricted intersection with regular language.'],'A, C, D','Do not confuse closure under CFL × regular intersection with closure under arbitrary CFL intersection.'),
[['Are regular languages necessarily context-free?','Yes.'],['Is emptiness of a CFG decidable?','Yes; test whether the start can generate a terminal word.']])
]);
add('cs-toc/pumping/pumping-lemma','Pumping lemma','Lectures 3 and 5','Construct contradiction proofs for nonregular and non-context-free languages using correct quantifiers.',['Regular languages','CFLs'],[
ch('Regular pumping lemma proof method',
['Any regular language has some pumping length p such that every word s in the language with |s|≥p can be divided s=xyz with |xy|≤p, |y|>0, and xyⁱz in the language for every i≥0. The finite-state intuition is that processing the first p symbols visits p+1 states; a repeated state produces a loop y.',
'To prove nonregularity, assume regular and accept the unknown p. Choose an s depending on p. The adversary chooses any decomposition satisfying the length constraints; show that some pumping exponent contradicts membership for every such choice. Choosing one convenient split yourself is not a valid disproof.',
'For L={0ⁿ1ⁿ | n≥0}, choose s=0ᵖ1ᵖ. Because |xy|≤p, y contains only zeros and at least one. Pump i=0, removing y and decreasing the zero count while leaving the one count unchanged, so the result is outside L. This contradicts the lemma.'],
['Assume L regular and take its pumping length p.','Choose 0ᵖ1ᵖ; any legal y is a nonempty all-zero block.','Pump down i=0 to force unequal counts.'],
flow('Illustrative p=4 example','0000 1111','Split x=0, y=00, z=01111','Pump i=0','001111 (not in L)'),
['Quantity','Before pump','After pump i=0'],[['Zero count','p','p−|y|'],['One count','p','p'],['Equality','yes','no']],
[['∀s∈L, |s|≥p ⇒ ∃x,y,z: s=xyz, |xy|≤p, |y|>0, ∀i≥0 xyⁱz∈L','Necessary regularity property.']],
'The pumping lemma gives a necessary condition, not a sufficient proof of regularity; use a DFA or regex construction to prove positive membership in the family.',
exam('MCQ','To refute regularity via pumping, which quantifier strategy is correct? A choose one split and fail pumping B choose one p C for every pumping length choose a sufficiently long word and show every legal split fails for some i D pump all words by i=1',['The assumed lemma supplies p, not the prover.','The prover chooses a word; arbitrary legal split must be covered.','A split-dependent failing exponent suffices; i=1 simply reproduces the string.'],'C','Never assume p has a chosen numerical value in a general proof.'),
[['Which part is nonempty?','y.'],['Can y span into the 1s for s=0ᵖ1ᵖ under |xy|≤p?','No.']]),
ch('Context-free pumping lemma',
['Every CFL has a pumping length p. A sufficiently long s can be decomposed as uvwxy where |vwx|≤p, |vx|>0 and uvⁱwxⁱy belongs to L for all i≥0. The bounded substring containing v and x comes from repetition of a variable along a path in a sufficiently tall binary parse tree.',
'To refute context-freeness of aⁿbⁿcⁿ, choose aᵖbᵖcᵖ. The window vwx has length at most p, so it cannot contain symbols from all three blocks: any substring containing both a and c must include all p b symbols and at least two more. At least one symbol count therefore stays unchanged when pumping.',
'As |vx|>0, pumping i=0 reduces some other count. Even if block order remains correct, the three counts are no longer equal, so the pumped word is outside L. This accounts for all legal splits. The context-free pumping lemma is necessary but not sufficient, like the regular pumping lemma.'],
['Let p be any alleged CFL pumping length.','Take three runs of p equal symbols; identify the window vwx.','Remove both v and x. One count remains p while another is smaller.'],
flow('CFL pumping window cannot span the three complete runs','aᵖ | bᵖ | cᵖ','Window vwx length ≤p','Pump out v and x','At least one count differs'),
['Window location','Counts that may change','Count unchanged'],[['Only a','a','b,c'],['a–b boundary','a,b','c'],['b–c boundary','b,c','a'],['Only c','c','a,b']],
[['|vwx|≤p, |vx|>0','Bound pump window and require nonzero change.'],['uvⁱwxⁱy∈L for all i≥0','Both pump pieces share the same exponent.']],
'Some nonregular languages such as aⁿbⁿ are CFLs; failing the regular lemma alone is insufficient to disprove CFL membership.',
exam('MSQ','In the CFL pumping lemma, which must hold? A |vwx|≤p B |vx|>0 C v and x both separately nonempty D v and x pumped with same exponent',['The bounded window gives A.','At least one of v or x is nonempty, hence B; the other may be empty so C fails.','Both factors use the same integer i, hence D.'],'A, B, D','Do not pump v and x independently.'),
[['Can |vwx| span an a and c in aᵖbᵖcᵖ?','No, length would exceed p.'],['Why use i=0?','It removes at least one symbol while leaving the unrepresented block count unchanged.']])
]);
add('cs-toc/tm/turing-machines','Turing machines','Lectures 5–7','Follow tape/head configurations and distinguish recognizers, deciders and variants.',['Automata','Languages'],[
ch('Tape computation and language recognition',
['A Turing machine has finite control, an input/tape alphabet, an unbounded tape initially holding the input and blanks, and a read/write head. A transition reads the current tape symbol, writes a replacement, moves the head and changes state. Unlike a PDA, the machine can return to and modify previously visited positions.',
'To decide strings of form 0ⁿ1ⁿ, mark the leftmost unmarked 0 as X, sweep right to find and mark an unmarked 1 as Y, and return left. Repeat. Reject if the required 1 does not exist, any unmarked 0 appears after a 1, or after all 0s are marked an unmatched 1 remains. Accept only when order and equality both hold; each successful pass marks two symbols.',
'A decider halts on all inputs, accepting or rejecting. A recognizer accepts members but may reject or loop forever on nonmembers. Multi-tape and nondeterministic Turing machines recognize the same language classes as standard deterministic one-tape TMs; simulation may change running time. The Church–Turing thesis relates effective computation to TM-computability, not a mathematical theorem about a formally defined intuitive notion.'],
['Scan once to verify the input matches 0*1*, then rewind.','Mark an unmarked 0 and sweep right to its next unmarked 1; mark that 1.','Return left and repeat until no unmarked 0 remains. Reject if any 1 is unmatched.'],
flow('Tape marking for 0011','0011','X0Y1','XXYY','No unmatched symbols → accept'),
['Pass completed','Tape contents','Status'],[['0','0011','unmarked input'],['1','X0Y1','one matched pair'],['2','XXYY','two matched pairs'],['check','XXYY','accept']],
[['δ(q,a)=(q′,b,D)','Read a, write b, move in direction D and enter q′.']],
'This illustrative repeated-sweep decider uses O(n²) time on a single tape, with O(n) tape cells. Equivalent machine variants do not imply identical efficiency.',
exam('MCQ','A TM accepts all strings in L, rejects some outside L, and loops forever on other outside strings. What can we conclude? A L regular B L decidable C L recognizable D L unrecognizable',['Acceptance eventually occurs on every member.','No outside string is accepted; rejecting or looping is permitted for a recognizer.','It is not guaranteed to halt on every input.'],'C','Recognizable is weaker than decidable.'),
[['If a TM halts on all inputs, what role does it play?','A decider for its accepted language.'],['Can a multi-tape TM recognize a non-TM-recognizable language?','No.']])
]);
add('cs-toc/tm/undecidability','Undecidability','Lectures 7–10','Use diagonalization, recognizability, reductions and Rice’s theorem.',['Turing machine recognition','Logic'],[
ch('Halting, reduction direction and Rice’s theorem',
['The acceptance problem A_TM asks whether a TM M accepts input w; HALT_TM asks whether M halts on w regardless of acceptance. Both are recognizable but undecidable. A universal simulation can eventually report a yes instance, but in general cannot determine whether an ongoing computation will ever stop.',
'Suppose a decider H for HALT_TM existed. Construct D taking machine encoding x: if H(x,x) says halts, loop; otherwise halt. Now run D on its own encoding d. If H predicts halts, D loops; if H predicts loops, D halts. Both contradict H. This diagonal construction proves that no such H exists.',
'A mapping reduction A≤mB is a computable transformation f with x∈A iff f(x)∈B. If A is known undecidable and reduces to B, a decider for B would decide A, hence B is undecidable. Rice’s theorem states every nontrivial semantic property of TM-recognized languages is undecidable; syntactic properties such as number of states are outside that theorem. If L and its complement are both recognizable, run recognizers alternately until one accepts, obtaining a decider.'],
['Assume total HALT decider H exists.','Define D to do the opposite on self-input: loop when predicted halt, halt when predicted loop.','Run D(d); either prediction contradicts behavior.'],
flow('Contradiction under self-reference','D receives its own encoding d','H(d,d) predicts behavior','D forces opposite behavior','Contradiction in either case'),
['H prediction','D action','Correct?'],[['Halts','Loops forever','No'],['Does not halt','Halts','No']],
[['A≤mB and A undecidable ⇒ B undecidable','Correct reduction direction.'],['L decidable iff L and complement L recognizable','Dovetail both recognizers.']],
'Decidability is about existence of an always-halting algorithm regardless of efficiency. Rice’s theorem applies to nontrivial extensional properties of recognized languages.',
exam('MSQ','Which questions are undecidable for arbitrary encoded TMs? A Does M halt on w? B Does L(M) equal ∅? C Does M have exactly 8 states? D Is L(M) finite?',['A is HALT_TM.','B and D are nontrivial language properties (some TMs satisfy, others do not), so Rice applies.','C is a finite syntax inspection, hence decidable.'],'A, B, D','Do not apply Rice to syntactic machine descriptions or to mere properties of code layout.'),
[['Which direction proves B undecidable from A?','Reduce A to B.'],['If L is recognizable but its complement is not, is L decidable?','No.']])
]);
add('cs-compiler/lex/lexical-analysis','Lexical analysis','Lexical analysis and finite automata','Turn a character stream into tokens, understanding longest-match and lexical errors.',['Regular expressions','DFAs'],[
ch('Scanning with tokens and maximal munch',
['A compiler scanner sees individual characters, not variables and expressions. It groups adjacent characters into lexemes and classifies them into tokens such as ID, NUM, PLUS, and relational operators. For example x12 is a lexeme of token ID; an attribute carries its spelling or symbol-table reference. A parser consumes these tokens instead of recognizing individual characters.',
'Token patterns are frequently regular expressions, e.g. ID = [A-Za-z_][A-Za-z0-9_]* and NUM = [0-9]+. A lexer generator combines patterns, builds an NFA and converts to a DFA. It records the last accepting position while scanning so that <= becomes a single token instead of < followed by =. If equally long matches occur, a priority rule resolves them; keywords can have priority over identifiers or be recognized in a second lookup.',
'Scan the characters "if x12<=42" from left to right. The keyword if matches both ID and the keyword pattern; the scanner gives the keyword priority. Spaces are skipped. The longest ID is x12, the longest relational token is <=, and the number token carries 42 as its value. A character which matches no rule causes a lexical error, whereas a valid token in an invalid sequence normally causes a syntax error.'],
['Start from the current unread character and follow automaton transitions.','Remember the last accepting position, even if later transitions cease to match.','Emit the longest lexeme, resolve ties by priority, then continue; discard whitespace if the language permits.'],
flow('The parser consumes token classes, not raw characters.','Source characters','DFA scanner','Token + attribute','Parser'),
['Input remainder','Longest lexeme','Token'],[['if x12<=42','if','IF'],[' x12<=42','space','skip'],['x12<=42','x12','ID(x12)'],['<=42','<=','LE'],['42','42','NUM(42)']],
[['ID = [A-Za-z_][A-Za-z0-9_]*','An alphabetic/underscore first character followed by zero or more letters, digits or underscores.'],['NUM = [0-9]+','One or more decimal digits.']],
'Finite-state matching; a conventional scanner runs in linear time for ordinary bounded-lookahead token sets. More general maximal-munch implementations may need careful handling of backtracking.',
exam('NAT','Given ID, NUM, keyword int, operators ++, +, = and punctuation ;, count the emitted tokens in int x=7; x++; ignoring whitespace.',['int is one keyword; x and = contribute two more.','7 is one NUM and ; one delimiter, bringing the count to 5.','x, ++, ; are three more tokens.'],'8','Do not count ++ as two PLUS tokens when the ++ pattern is provided.'),
[['Is "@" a lexical or parse error when no token rule matches it?','Lexical error.'],['Can iffy be split as IF then ID(fy) when ID permits letters and longest match is used?','No; ID(iffy) is longer.']])
]);
add('cs-compiler/parse/parsing','Parsing','Top-down and bottom-up parsing','Compute FIRST/FOLLOW, construct predictive tables, understand shift-reduce and parser families.',['Lexical analysis','Context-free grammars'],[
ch('Top-down parsing and LL(1)',
['A parser recognizes grammar structure in a token sequence. Top-down parsing predicts productions for a leftmost derivation. LL(1) reads left to right, constructs a leftmost derivation and chooses using one lookahead token. A recursive-descent implementation calls a function for each nonterminal; a table-driven implementation instead maintains an explicit symbol stack.',
'FIRST(α) lists terminals that can begin strings derived from α and ε if α may vanish. FOLLOW(A) lists terminals which can occur immediately after A in a sentential form; $ is placed in FOLLOW(start). For A→α, place the production under all non-ε terminals in FIRST(α), and if α is nullable place it under FOLLOW(A). Multiple entries in a cell mean the grammar is not LL(1).',
'Consider E→T R, R→+ T R|ε, T→id. FIRST(E)=FIRST(T)={id}, FIRST(R)={+,ε}; FOLLOW(E)=FOLLOW(R)={$}, FOLLOW(T)={+,$}. This yields E,id→T R; T,id→id; R,+→+ T R; R,$→ε. The original left-recursive form E→E+T|T would recur without consuming a token. Eliminate direct left recursion and left-factor common prefixes before trying predictive parsing, but remember that these transformations alone do not guarantee LL(1).'],
['Iterate FIRST and FOLLOW rules until no set changes.','Build table entries using FIRST(rhs), and FOLLOW(lhs) for nullable rhs.','With stack top at left, expand nonterminals by the table and match terminals against lookahead; accept on both $.'],
flow('Predictive parser expands a production or matches a terminal.','Stack top E','Lookahead id','E→T R','T→id','Match id'),
['Stack (top first)','Remaining input','Action'],[['E $','id + id $','E→T R'],['T R $','id + id $','T→id'],['id R $','id + id $','match id'],['R $','+ id $','R→+ T R'],['+ T R $','+ id $','match +'],['T R $','id $','T→id'],['id R $','id $','match id'],['R $','$','R→ε'],['$','$','accept']],
[['A→α, ε∈FIRST(α) ⇒ M[A,a]=A→α for a∈FOLLOW(A)','The production may disappear, so the lookahead may be what follows A.'],['FOLLOW(B) ⊇ FIRST(β)−{ε} for A→αBβ','A terminal beginning β can immediately follow B.']],
'Predictive parsing is linear in input length for a fixed LL(1) grammar without non-consuming cycles. LL(1) grammars are unambiguous, but not all unambiguous grammars are LL(1).',
exam('MCQ','For S→aA b, A→c|ε, which lookahead selects A→ε? A a B b C c D $.',['FIRST(c)={c}, so that chooses the first alternative.','A is immediately followed by b in S.','FOLLOW(A)={b}; this is the nullable alternative table entry.'],'B','ε is not an input token.'),
[['Why left-factor A→ab|ac?','Both alternatives begin with a; factor into A→aB, B→b|c.'],['What happens if two alternatives enter the same parse table cell?','The grammar is not LL(1).']]),
ch('Bottom-up parsing: LR(0), SLR, LR(1), LALR',
['A bottom-up parser reads input left to right and reconstructs a rightmost derivation in reverse. It shifts tokens onto a stack until they form a handle, then reduces that handle to the production’s left side. A table combines ACTION (shift, reduce, accept, error) and GOTO (state after a reduced nonterminal). Each stack state summarizes a viable prefix.',
'Use augmented grammar S′→S, S→aA, A→b. An LR(0) item inserts a dot into a production; S→a·A means a was recognized and A is still expected. CLOSURE adds every item B→·γ when a dot precedes B. GOTO advances dots over one symbol and closes the result. Initial closure includes S′→·S and S→·aA; after a it includes S→a·A and A→·b. After shifting b, A→b· permits a reduction, then GOTO on A reaches S→aA·.',
'LR(0) reduces completed items without terminal lookahead restrictions (apart from the special start acceptance). SLR limits each reduction A→α to FOLLOW(A); canonical LR(1) attaches a context-specific lookahead to each item and reduces only there; LALR merges canonical LR(1) states with identical LR(0) cores and unions lookaheads, which may introduce reduce/reduce conflicts. Strict containment of grammar classes LR(0) ⊂ SLR(1) ⊂ LALR(1) ⊂ LR(1) is a useful rule. A shift/reduce conflict means both shift and reduction are proposed for one state/lookahead; reduce/reduce means two reductions.'],
['Augment grammar, construct item closures and GOTO transitions.','Populate ACTION shifts from terminal transitions and reductions using the specific parser rule.','Shift a token or reduce a handle, pushing the GOTO state after reduction. Accept at S′→S· with $.'],
flow('One rightmost derivation S⇒aA⇒ab is reconstructed backward.','Shift a','Shift b','Reduce b→A','Reduce aA→S','Accept'),
['Stack symbols','Unread','Action'],[['ε','ab$','shift a'],['a','b$','shift b (A→b·)'],['ab','$','reduce A→b'],['aA','$','reduce S→aA'],['S','$','accept']],
[['GOTO(I,X)=CLOSURE({A→αX·β | A→α·Xβ∈I})','Move the dot over X and complete newly predicted items.'],['LR(1) closure: [A→α·Bβ,a] ⇒ [B→·γ,b], b∈FIRST(βa)','Propagate precise context lookahead.']],
'Fixed deterministic LR parsing is O(n) for typical grammars and a stack can grow O(n). Canonical LR(1) tables can be much larger than LALR tables.',
exam('MSQ','Choose true statements: A SLR reduction uses FOLLOW. B LR(1) uses item lookahead. C LALR merging can create new reduce/reduce conflicts. D A reduce operation consumes the next input token.',['SLR chooses reductions by FOLLOW, so A is correct.','Canonical LR(1) uses contextual item lookaheads, so B is correct.','Merging cores can union conflicting reduction contexts, C is correct; reducing does not consume a token, so D is false.'],'A, B, C','Reduction replaces a recognized handle, not unread input.'),
[['What is a completed LR item?','An item whose dot is at the end of its production.'],['Can an unambiguous grammar still fail to be LR(0)?','Yes, its LR(0) table may have conflicts.']])
]);
add('cs-compiler/sdt/syntax-directed-translation','Syntax-directed translation','Syntax-directed translation','Distinguish semantic rules, synthesized and inherited attributes, and construct translations in dependency order.',['Context-free grammars','Parsing'],[
ch('Attributes, dependencies, and postfix generation',
['A grammar specifies which token arrangements are legal; syntax-directed definitions attach semantic attributes and equations to productions to describe what the arrangement means. A syntax-directed translation scheme additionally places actions in production bodies, specifying when actions execute. Attributes may hold a value, generated code, a type, or a symbol-table reference.',
'Synthesized attributes flow from children to a node (e.g. E.val=T.val+R.val). Inherited attributes obtain context from a parent or siblings (e.g. a declared type passed down to identifier list). S-attributed definitions use only synthesized attributes and suit bottom-up evaluation. L-attributed definitions restrict inherited dependencies to the parent and earlier siblings (and allowed acyclic same-symbol dependencies); they admit left-to-right depth-first evaluation. A dependency graph must be acyclic for a particular parse tree to admit a topological evaluation order.',
'For E→E+T, set E.post=E₁.post||T.post||"+"; for T→T*F, set T.post=T₁.post||F.post||"*"; for F→num, F.post=num.lexeme; copy attributes on unit productions. Parse 2+3*4 so multiplication is nested under addition. Compute the multiplication postfix after its operands, then append + to the postfix of the whole expression: 2 3 4 * +. Evaluating this stack expression gives 14.'],
['Construct the parse tree using precedence grammar.','Draw each semantic attribute dependency and evaluate leaves first for synthesized-only rules.','Combine child attributes according to each production; ensure no cycle exists.'],
graph('Postfix is synthesized from leaves through the expression tree.',[['a','+',150,25],['b','2',55,85],['c','*',245,85],['d','3',195,145],['e','4',295,145]],[['a','b'],['a','c'],['c','d'],['c','e']]),
['Node','Known child attributes','Computed postfix'],[['2','lexeme 2','2'],['3','lexeme 3','3'],['4','lexeme 4','4'],['*','3; 4','3 4 *'],['+','2; 3 4 *','2 3 4 * +']],
[['E.post = E₁.post || T.post || "+"','Concatenation of postfix fragments; operator comes after both operands.'],['E.val = E₁.val + T.val','A separate synthesized attribute may compute the numeric value.']],
'S-attributed ⊆ L-attributed. A general tree-dependent attribute graph is evaluated in topological order O(V+E) excluding cost of actions, when acyclic.',
exam('MCQ','What is the postfix of (8−3)*2? A 8 3 2 * − B 8 3 − 2 * C 8 − 3 * 2 D 2 3 8 − *.',['Parentheses make − the first subtree.','Its postfix is 8 3 −.','Attach the second operand 2 and append * to combine.'],'B','Do not follow standard multiplication precedence through explicit parentheses.'),
[['Can an S-attributed definition have inherited attributes?','No.'],['If B.type is passed from A.type in A→B, what kind is B.type?','Inherited.']])
]);
add('cs-compiler/runtime/runtime-environments','Runtime environments','Runtime support and activation records','Trace procedure activations, recursion, scope and allocation.',['Functions and variables','Stacks and pointers'],[
ch('Activation records, memory allocation, and scope',
['Runtime support organizes memory so compiled functions can execute. Static storage can hold globals for the process lifetime. Ordinary local variables and parameters can reside in stack frames with last-in-first-out lifetimes. Dynamic objects can occupy heap storage when their lifetime is not tied to a call; references and allocation conventions determine when they are reclaimed. A calling convention specifies which registers and stack slots pass arguments, save state, and return results.',
'An activation record may contain parameters, local variables, temporaries, saved registers, return address, and control/dynamic link to the caller’s frame. A static/access link (when required for lexically nested procedures) instead points toward the frame of the immediately enclosing lexical scope. Static and dynamic links need not coincide: the caller can be a function defined elsewhere. Real compilers may omit links, inline functions or hold local values in registers; the conceptual frame still describes each activation.',
'For fact(3) defined by fact(0)=1 and fact(n)=n×fact(n−1), assume one frame per invocation, no tail-call elimination. fact(3) calls fact(2), then fact(1), then fact(0). Each frame holds its own n and pending return position. Returning 1 from fact(0) pops its frame and resumes fact(1), which returns 1; fact(2) returns 2; fact(3) returns 6. A pointer to an expired stack local is invalid even if the underlying bytes appear unchanged.'],
['Push a new frame for each call; initialize argument slots.','Store enough caller state for the callee to return; recurse until base case.','On return, restore caller state and multiply by the saved local n.'],
flow('Recursion creates distinct stack activations of the same code.','fact(3)','fact(2)','fact(1)','fact(0)','Return 1 → 1 → 2 → 6'),
['Event','Active n (bottom→top)','Return value'],[['call fact(3)','3','—'],['call fact(2)','3, 2','—'],['call fact(1)','3, 2, 1','—'],['call fact(0)','3, 2, 1, 0','—'],['return fact(0)','3, 2, 1','1'],['return fact(1)','3, 2','1'],['return fact(2)','3','2'],['return fact(3)','empty','6']],
[['fact(n)=n×fact(n−1), fact(0)=1','Recursive factorial definition for nonnegative integers.'],['peak stack depth=n+1','For fact defined above, including the base-case activation; excludes other callers.']],
'Each call uses one activation in this model. Factorial performs O(n) calls and requires O(n) stack frames without elimination. Heap allocation permits lifetimes unlike LIFO stack allocation.',
exam('NAT','A call g(4) recursively calls g(n−1) exactly once for n>1; g(1) returns. At maximum recursion how many g frames coexist?',['The base case is n=1.','The active chain is g(4), g(3), g(2), g(1).','No frame has returned at the deepest call.'],'4','Do not include g(0), which is never called.'),
[['What does a dynamic link conceptually point to?','The caller’s activation record.'],['Why can a heap object remain alive after its allocating function returns?','Its lifetime is not tied to that function’s stack frame.']])
]);
add('cs-compiler/icg/intermediate-code-generation','Intermediate code generation','Intermediate representations and translation','Generate three-address code, represent temporaries and control flow, and preserve evaluation logic.',['Syntax-directed translation','Boolean expressions'],[
ch('TAC, quadruples, triples, and expression evaluation',
['An intermediate representation (IR) separates source-language syntax from machine instructions. Three-address code uses small instructions containing generally at most two input operands and one result. It names intermediate values explicitly, which helps later optimization and machine code generation.',
'Quadruples store (operator,arg1,arg2,result). Triples omit the result name and refer to the producing instruction number, so moving triples requires care with index references; indirect triples separate execution order from fixed triple identities. A DAG can share repeated pure computations while a tree keeps independent occurrences. Side effects, aliasing, traps and language evaluation-order rules must be respected.',
'For x=(a+b)*(c−d), compute t1=a+b and t2=c−d, then t3=t1*t2 and x=t3. With a=2,b=3,c=9,d=4, the temporary values are 5,5,25 and x=25. Quadruples are (+,a,b,t1), (−,c,d,t2), (*,t1,t2,t3), (assign,t3,−,x). The two arithmetic subtrees can be evaluated independently when operands are pure.'],
['Parse the source expression into an operator tree.','Emit a fresh temporary per internal expression node using postorder traversal.','Emit assignment of root temporary, then check output against direct evaluation.'],
graph('An expression tree lowers each internal node to one TAC arithmetic instruction.',[['a','*',150,20],['b','+',70,75],['c','−',230,75],['d','a',35,130],['e','b',105,130],['f','c',195,130],['g','d',265,130]],[['a','b'],['a','c'],['b','d'],['b','e'],['c','f'],['c','g']]),
['TAC','Inputs','New value'],[['t1=a+b','2, 3','t1=5'],['t2=c−d','9, 4','t2=5'],['t3=t1*t2','5, 5','t3=25'],['x=t3','25','x=25']],
[['quad=(op,arg1,arg2,result)','Explicit result names make computations easy to reorder when dependencies permit.']],
'Lowering a simple expression tree is O(n) in its node count. A basic block is straight-line code entered at its first instruction, with transfer only at the end.',
exam('NAT','Without optimization, generate one arithmetic TAC instruction per operator for (a+b)*(c+d)−e. How many arithmetic instructions are needed?',['a+b and c+d require one each.','Multiply the two results (third).','Subtract e from the product (fourth).'],'4','Do not count a final assignment as an arithmetic operator.'),
[['How does a triple refer to a previous result?','By its producing triple index.'],['Why do compiler IRs introduce temporaries?','They make individual operations and data dependencies explicit.']]),
ch('Control flow, short circuit, and backpatching',
['An IR must also represent decisions and loops. Conditional and unconditional branch instructions transfer control to labels. A control-flow graph (CFG) connects basic blocks using possible transfers. Short-circuit evaluation of logical conjunction evaluates the second condition only when the first is true; disjunction evaluates it only when the first is false. This matters when the second expression has side effects or can fail.',
'For if (a!=0 && b/a>2) x=1; else x=0;, emit a branch to check b/a only if a!=0. Otherwise branch directly to the else block. The second comparison selects the true or false block; each reaches the join. This ensures the division is not evaluated when a=0.',
'If the target label is unknown when emitting a branch, backpatching stores unresolved target locations in lists. For B1 && B2, patch B1.truelist to the first B2 instruction, keep B2.truelist as the final true list, and merge B1.falselist with B2.falselist. At the surrounding statement patch both final lists to the then/else labels.'],
['Emit a conditional branch on a!=0 and a false-path jump.','Patch the true branch to compute and check b/a>2.','Patch the final true and false jumps to assignments and add a join to continue execution.'],
graph('Only the true edge from a!=0 can reach the division.',[['a','a != 0?',150,20],['b','b/a > 2?',80,75],['c','x=1',35,130],['d','x=0',230,130],['e','join',150,180]],[['a','b','true'],['a','d','false'],['b','c','true'],['b','d','false'],['c','e'],['d','e']]),
['a, b','Path','Result'],[['0, 9','first test false; no division','x=0'],['2, 8','first true; 8/2=4 >2','x=1'],['3, 6','first true; 6/3=2 not >2','x=0']],
[['AND.truelist=B2.truelist','Conjunction is true only after B2 returns true.'],['AND.falselist=merge(B1.falselist,B2.falselist)','Either operand may make the conjunction false.']],
'Control-flow graph traversal takes O(V+E). Short circuit preserves both truth value and conditional evaluation requirements.',
exam('MCQ','When generating x!=0 && 10/x>1, which branch is safe? A evaluate division first B always evaluate both C evaluate division only when x!=0 D never evaluate division.',['The first operand determines false when x=0.','In that case the second operand must be skipped.','When x!=0 the second operand is necessary to decide conjunction.'],'C','Boolean equivalence is not sufficient if evaluation can trap or have effects.'),
[['Which branch of B1 is backpatched to B2 for OR?','B1’s false list.'],['Why build a CFG?','To make possible transfers and paths explicit for analysis and optimization.']])
]);
add('cs-compiler/localopt/local-optimisation','Local optimisation','Local and machine-independent optimization','Apply safe block-local transformations and understand when they change program meaning.',['Three-address code','Basic blocks'],[
ch('Constant folding, algebra, dead code and strength reduction',
['Local optimization changes the instructions in a single basic block without changing observable behavior. Constant folding evaluates compile-time known expressions; constant propagation replaces a use with a known value; copy propagation substitutes a copied variable while its source remains unchanged. Common-subexpression elimination shares a previously computed expression if its operands and relevant memory are unchanged. These are distinct transformations and often enable one another.',
'Dead-code elimination removes computations whose values cannot be observed, provided they have no required side effects or exceptions. Strength reduction replaces an expensive operation with a cheaper equivalent in the target arithmetic semantics. For instance multiplying an unsigned integer by 2 can become a one-bit left shift of the same unsigned type. Algebraic simplification removes neutral operations such as adding zero for integers; floating point NaNs, signed zero, overflow or trap semantics and aliasing can make seemingly obvious rewrites unsafe.',
'Consider a block a=3+4; b=a+0; t=b*2; u=b*2; y=t+u; return y. For ordinary pure integer arithmetic on these values, fold a to 7, propagate and fold b to 7, then both multiplications to 14. Fold y to 28. If all variables are locals and not otherwise observable, remove their now-dead assignments and retain return 28. The proof is equality of each used value plus preservation of control and effects.'],
['Identify block boundaries and available facts at each instruction.','Apply folding/propagation or reuse only when dependencies are unchanged.','Delete a dead instruction only after checking it is side-effect free, then compare live-out values and behavior.'],
flow('Propagation enables folding, which enables elimination.','a=3+4','a=7; b=7','t=14; u=14','y=28','return 28'),
['Original operation','Optimization','Known value'],[['a=3+4','constant folding','7'],['b=a+0','propagation + folding','7'],['t=b*2','propagation + folding','14'],['u=b*2','reuse/folding','14'],['y=t+u','folding','28']],
[['x+0=x','Identity for mathematical integer addition; verify language/IR semantics.'],['x×2=x<<1','For same-width unsigned arithmetic modulo 2^w; not an unrestricted rule for signed C types.']],
'Local transformations require operand validity checks. Iterating transformations can expose more simplifications; correctness is more important than minimizing instruction count.',
exam('MSQ','Choose safe transformations for pure unsigned values with no observable intermediates: A 3+5→8 B x+0→x C reuse a+b after a changes D remove a dead computation containing volatile access.',['A calculates known constants.','B preserves modular unsigned value.','C may change value and D can remove an observable volatile access; reject both.'],'A, B','Local does not mean automatically safe: definitions and side effects still matter.'),
[['Why is b=a; a=9; use(b) not always replaceable with use(a)?','Copy propagation must stop after a changes.'],['Can an unused print call be removed under ordinary observable I/O semantics?','No.']])
]);
add('cs-compiler/dataflow/data-flow-analysis-constant-propagation','Data flow analysis: constant propagation','Dataflow analysis','Propagate constant facts across branches and loops using a finite lattice.',['Control-flow graphs','Local optimizations'],[
ch('Forward constant facts and merge rules',
['Constant propagation across basic blocks determines whether a variable has the same constant value along all considered reaching paths. Each variable has an abstract state: UNDEF (no information from a reachable definition in this model), a specific constant such as 4, or NAC (not a single known constant). At a join, UNDEF combined with a known constant gives the constant; equal constants stay constant; differing constants give NAC. NAC combined with any nonempty value remains NAC.',
'Transfer functions update the abstract environment at statements. x=4 yields constant 4; x=y+1 evaluates to a constant if y is known constant and the operation is defined; reading a runtime input produces NAC. Ordinary conservative constant propagation follows CFG edges, even if a particular branch is impossible. Initialization distinguishes unreachable information from program inputs (unknown inputs are NAC, not freely assumable constants). Sparse conditional constant propagation can refine executable edges, but is a different analysis.',
'Take B0: branch on an unknown input. B1 sets x=3; B2 sets x=3. At B3 (join), both incoming x facts equal 3 so y=x+2 can be folded to 5. If B2 instead sets x=4, the join x fact is NAC and y cannot be replaced by one number. At loops, repeat until no abstract environment changes; a fact can lose precision rather than oscillating among arbitrary constants.'],
['Initialize the entry from actual boundary conditions and other blocks with no information.','Merge predecessor OUT environments variable by variable; run the block transfer.','Revisit successor blocks whenever an OUT fact changes, stopping at fixed point.'],
graph('Equal facts from both possible paths survive the join.',[['a','B0 branch',150,20],['b','B1 x=3',55,75],['c','B2 x=3',245,75],['d','B3 y=x+2',150,135]],[['a','b'],['a','c'],['b','d'],['c','d']]),
['Block','IN(x)','OUT(x)','OUT(y)'],[['B0','NAC','NAC','UNDEF'],['B1','NAC','3','UNDEF'],['B2','NAC','3','UNDEF'],['B3','3 ⊓ 3 = 3','3','5'],['B3 if B2 x=4','3 ⊓ 4 = NAC','NAC','NAC']],
[['IN[B] = ⊓_{P∈pred(B)} OUT[P]','Meet abstract environments of predecessor blocks.'],['OUT[B]=transfer_B(IN[B])','Evaluate each statement under the incoming facts.'],['c⊓c=c; c⊓d=NAC (c≠d); NAC⊓c=NAC','Equal constants are retained, conflicting evidence loses precision.']],
'Forward conservative analysis using a finite-height lattice; worklist iteration terminates under monotone transfers. A constant is safely substitutable only when the abstract fact guarantees the value.',
exam('MCQ','Paths reaching a join assign v=6 and v=9 respectively. The join computes w=v−1. What is guaranteed? A w=5 B w=8 C w=7 D w not a single known constant.',['Both paths are possible.','6 and 9 meet to NAC.','Subtracting 1 gives runtime values 5 or 8, not a single constant in this analysis.'],'D','Do not average incoming constants or select the more convenient predecessor.'),
[['If both branches assign v=10, what is the join fact?','Constant 10.'],['Why repeat around loops?','A changed outgoing fact may affect analyses on earlier blocks through back edges.']])
]);
add('cs-compiler/dataflow/data-flow-analysis-liveness','Data flow analysis: liveness','Dataflow analysis','Compute live variables with backward may analysis and connect liveness to register allocation.',['Control-flow graphs','Sets'],[
ch('Live variables at a program point',
['A variable is live at a point when there exists a path from that point to a use of its current value before another definition overwrites it. If no such path exists, its current value is dead. For example x=1; x=2; return x makes the value 1 dead immediately after its assignment. The value 2 is live until return.',
'Block USE consists of variables read before any definition of them in that block; DEF contains variables assigned in the block. Backward analysis computes OUT[B] as the union of successor IN sets, since a use on even one possible path suffices, and IN[B]=USE[B] ∪ (OUT[B]−DEF[B]). Initialize ordinary exit OUT to ∅ unless language-visible values must be preserved. Iterate backward through cycles until the sets stabilize.',
'For three blocks B1: a=1; b=2; B2: c=a+b; B3: return c, start at B3 with USE={c}, DEF=∅, OUT=∅, hence IN={c}. B2 has USE={a,b}, DEF={c}, OUT={c}; subtract c and add a,b, so IN={a,b}. B1 has USE=∅, DEF={a,b}, OUT={a,b}, giving IN=∅. Both a and b must remain available at entry to B2; an allocator cannot naively use the same physical register for simultaneously needed distinct values.'],
['Compute USE and DEF per block in forward statement order.','Propagate successor IN facts backwards by union and transfer.','Recalculate predecessors until no set changes; use live facts only with side-effect-aware transformations.'],
flow('Program executes B1→B2→B3, while liveness information propagates backward.','B1: a=1; b=2','B2: c=a+b','B3: return c'),
['Block','USE','DEF','OUT','IN'],[['B3','{c}','∅','∅','{c}'],['B2','{a,b}','{c}','{c}','{a,b}'],['B1','∅','{a,b}','{a,b}','∅']],
[['OUT[B]=⋃_{S∈succ(B)} IN[S]','The variable may be used on any successor path.'],['IN[B]=USE[B] ∪ (OUT[B]−DEF[B])','Predefinition reads need old values; newly defined values do not require prior values.']],
'Backward may analysis. In finite variable sets, monotone union iteration terminates. Useful for interference graphs, register allocation and dead-store elimination subject to alias and effect checks.',
exam('NAT','For a=1; b=2; c=a+b; return c, how many variables are live immediately before c=a+b?',['The next statement reads a,b before overwriting c.','c’s old value is not read; only the new c is returned.','Thus exactly a and b are live at that point.'],'2','Being defined previously does not imply being live.'),
[['Why union across successors, not intersection?','A use on just one path can require the value to be preserved.'],['For x=x+1, is x in USE and DEF?','Yes, the old x is read before the new x is written.']])
]);
add('cs-compiler/dataflow/data-flow-analysis-common-subexpression-elimination','Data flow analysis: common subexpression elimination','Dataflow analysis','Use available expressions to identify redundant computations across control-flow paths.',['Control-flow graphs','Local optimization','Sets'],[
ch('Available-expression analysis and safe CSE',
['An expression is available at a point if it was evaluated on every path reaching the point, and its operands have not been redefined since that evaluation on each path. If a+b was computed in an earlier block and neither operand changed, computing it again is potentially redundant. The result must also be recoverable from a valid temporary/register or suitably inserted computation; availability alone does not prove one existing temporary name holds the value on every path.',
'Available-expression analysis is a forward must analysis. GEN[B] consists of expressions evaluated in B whose operands are not rewritten afterward (including the assignment target of the expression, if it is an operand); KILL[B] contains candidate expressions invalidated by definitions in B. OUT[B]=GEN[B]∪(IN[B]−KILL[B]); IN[B]=intersection of predecessor OUT sets. Entry IN is empty; initialize other reachable nodes to the universe of candidate expressions for downward iteration. Stores may kill expressions involving aliased memory. Volatile, I/O or trapping expressions need extra safety checks.',
'Let B0 compute t=a+b before a branch; B1 merely assigns x=5 and B2 assigns y=6, so a+b remains available along both paths and t holds the same value. At join B3, r=a+b may be replaced by r=t if t was not overwritten. If B2 instead assigns a=9, B2 kills a+b and the expression is not available at B3. If both branches compute a+b into different temporaries, availability remains true but replacing with either branch’s temporary alone would be wrong.'],
['Enumerate candidate pure expressions and compute block GEN/KILL in statement order.','Intersect predecessor OUT sets and apply transfer until stable.','Replace a repeated computation only with an equivalent value accessible on all incoming paths.'],
graph('The common value t survives both paths if operands and t are unchanged.',[['a','B0 t=a+b',150,20],['b','B1 x=5',55,75],['c','B2 y=6',245,75],['d','B3 r=t',150,135]],[['a','b'],['a','c'],['b','d'],['c','d']]),
['Block','GEN','KILL','IN','OUT'],[['B0','{a+b}','∅','∅','{a+b}'],['B1','∅','∅','{a+b}','{a+b}'],['B2','∅','∅','{a+b}','{a+b}'],['B3 original','{a+b}','∅','{a+b}','{a+b}'],['B2 changed to a=9','∅','{a+b}','{a+b}','∅'],['B3 after B2 change','{a+b}','∅','∅','{a+b}']],
[['IN[B]=⋂_{P∈pred(B)} OUT[P]','A fact must hold on every incoming path.'],['OUT[B]=GEN[B]∪(IN[B]−KILL[B])','Remove invalidated expressions and add expressions generated and not later killed.']],
'Forward must analysis over a finite expression universe; monotone decreasing iteration terminates. Precise aliasing and dominance/value availability affect actual elimination safety.',
exam('MCQ','B1 computes a*b, B2 does not; both reach B3, which computes a*b. Neither operand is modified. Can the B3 computation always be removed by available-expression CSE? A yes B no C yes only if a=b D yes only if B1 shorter.',['On the B1 path the expression is available.','On the B2 path it is not available from this information.','Intersection does not include a*b, so ordinary available-expression CSE cannot eliminate it on all paths.'],'B','Union would be unsafe for this must property.'),
[['Does assigning a kill a+b and b*c if only a is modified?','It kills a+b, not b*c (assuming independent pure scalars).'],['What is the difference from liveness?','Availability is forward must; liveness backward may.']])
]);
window.csTheoryLessons=lessons;

// Original, fully worked advanced practice; independent of the scored question bank.
const advancedPractice = {
  "cs-toc/regex/regular-expressions": [
    [
      "Over {0,1}, write a regex for strings with exactly two 1s and at least one 0 between them. Count accepted strings of length 5.",
      "0*10(0*)10*. Distribute three zeros into prefix, middle, suffix with middle≥1: remaining two zeros have C(4,2)=6 distributions."
    ],
    [
      "Does (0|1)*01(0|1)* equal the set of strings ending 01? Give a witness and regex for intersection with strings beginning 1.",
      "No: 010 contains 01 but does not end 01. Intersection of contains 01 with begins 1 is 1(0|1)*01(0|1)*; a 01 cannot start at the leading 1."
    ]
  ],
  "cs-toc/regex/finite-automata": [
    [
      "DFA for an even number of 0s and divisibility of 1-count by 3. Determine minimum state count and acceptance of 01011.",
      "6 states (parity, count mod 3). All reachable; any distinct pair distinguished by suffix adjusting one pair to (even,0). 01011 has two 0s, three 1s; accepts."
    ],
    [
      "NFA start p with ε→q; q loops a and has b→r final, r loops b. After reading aab give subset and decide whether aaba accepted.",
      "Start {p,q}; each a leaves {q}; b gives {r}; next a gives empty set. aab accepted; aaba rejected. Recognizes a*b+."
    ]
  ],
  "cs-toc/cfg/context-free-grammars": [
    [
      "Grammar S→SS|a. How many distinct binary parse trees produce aaaa? Explain recurrence.",
      "5. Count P(1)=1, P(n)=sum P(i)P(n−i); P(2)=1,P(3)=2,P(4)=2+1+2=5. Different roots partition yields distinct trees."
    ],
    [
      "Grammar S→AB|BC,A→a,B→b,C→a. Run CYK for aba; also identify all length-2 strings.",
      "Length1 sets {A,C},{B},{A,C}. ab gives {S} via AB, ba gives {S} via BC. No production uses S on right, so length3 cell empty. Exactly ab and ba."
    ]
  ],
  "cs-toc/cfg/push-down-automata": [
    [
      "PDA pushes X for each a, pops one per b, accepts empty stack at end and forbids a after first b. Trace aaabbb and aabbb.",
      "aaabbb stack heights 1,2,3,2,1,0 accepts. aabbb heights 1,2,1,0 then pop from empty rejects. State phase prevents arbitrary switching back to push."
    ],
    [
      "For language palindromes of even length over {0,1}, explain nondeterministic middle guess and trace 0110; is 0100 accepted?",
      "Push 0,1; guess middle; read 1 then 0 matching top, empty at end. 0100 fails matching at first pop (top1, input0); any accepting middle must be halfway, so rejected."
    ]
  ],
  "cs-toc/regular/regular-languages": [
    [
      "R has DFA requiring length even; S requires number of 1s multiple of 3. Build product for R∩S, decide 101011 and 111.",
      "Six pairs (length mod2, ones mod3). 101011 length6, ones4 rejects; 111 length3 ones3 rejects. 111111 accepts. Reachability: length parity can be varied with zero."
    ],
    [
      "Given complete DFA with n states for L, derive recognizer for strings not in L and bound on intersection with a DFA with m states. Why complete matters?",
      "Complement flips final status, still n states; intersection product at most nm. If transitions missing, flipping alone fails on previously undefined paths; first add rejecting sink."
    ]
  ],
  "cs-toc/cfl/context-free-languages": [
    [
      "L1={a^i b^i c^j}, L2={a^i b^j c^j}, i,j≥0. Explain why each is CFL but intersection not; does union remain CFL?",
      "Push/pop a,b then consume c for L1; consume a then push/pop b,c for L2. Intersection is {a^n b^n c^n}, non-CFL by pumping lemma. Union CFL via new start choosing either grammar."
    ],
    [
      "Intersect {a^n b^n:n≥0} with regular language (aa)*b*. Give result and a grammar; why not take arbitrary CFL intersection?",
      "Result {a^(2k)b^(2k):k≥0}; S→aaSbb|ε. Product of PDA with DFA uses only one stack; two arbitrary PDAs may require two independent stacks."
    ]
  ],
  "cs-toc/pumping/pumping-lemma": [
    [
      "Prove {0^n1^n:n≥0} not regular using p. What happens if pumping factor is 0, and why must every legal split fail?",
      "Take 0^p1^p. |xy|≤p forces y all zeros, |y|>0. Pump i=0 removes zeros only, counts differ. This works for any legal split, contradicting existence of pumpable split."
    ],
    [
      "Show {a^n b^n c^n:n≥0} non-CFL. For a window of length at most p in a^p b^p c^p, what if both pumped parts lie solely in the b block?",
      "Window touches at most two blocks; |vy|>0. Pump down removes at least one letter while untouched block has p. Counts cannot all match, including all-b case (only b decreases)."
    ]
  ],
  "cs-toc/tm/turing-machines": [
    [
      "A TM marks first unmarked a with X, scans right to mark corresponding b as Y, returns left, repeats, accepts only X*Y* at end. Trace aabb and aaabb.",
      "aabb→XaYb→XXYY→accept. aaabb→XaaYb→XXaYY→XXXYY; search reaches blank without unmarked b, reject. Input order must first be checked as a*b*."
    ],
    [
      "A recognizer halts and accepts every member but may loop on nonmembers; another recognizes complement. Construct decider and bound its running steps if one accepts in t steps.",
      "Dovetail one step of each machine, return yes when first accepts, no when complement accepts. Exactly one eventually accepts; at most 2t simulated transitions plus simulation overhead."
    ]
  ],
  "cs-toc/tm/undecidability": [
    [
      "Suppose E_TM (emptiness of recognized language) were decidable. Build reduction from A_TM using M,w, and explain contradiction.",
      "Construct N(x): simulate M(w), accept x only if M accepts w; otherwise reject or loop. L(N)=Σ* iff M accepts, otherwise ∅. E_TM answer inverted decides A_TM, impossible."
    ],
    [
      "Rice theorem: decide whether L(M) contains at least two strings, or whether M has at least two states. Classify both and justify.",
      "Language property nontrivial (empty versus Σ* over nonempty alphabet), undecidable by Rice. Number of syntactic states is not a language property; count finite description states, decidable."
    ]
  ],
  "cs-compiler/lex/lexical-analysis": [
    [
      "Tokens ID=[a-z]+, KW matches if (priority over ID on ties), EQ matches ==, ASSIGN matches =, INT=[0-9]+. Tokenize ifx==12 if=3 under maximal munch.",
      "ID(ifx), EQ(==), INT(12), KW(if), ASSIGN(=), INT(3). Longest match before priority; ifx is not KW followed by x."
    ],
    [
      "Scanner rules A=ab*, B=abbc, C=c+. For input abbbc, identify tokens and why accepting state may need to remember last successful length.",
      "A(abbb), C(c). B fails at third b; A last accepted length4, scanner backs up before c. A longest matching prefix is abbb, not ab or abb."
    ]
  ],
  "cs-compiler/parse/parsing": [
    [
      "Grammar S→aA|b, A→bA|ε. Compute FIRST(A), FOLLOW(A), and predictive actions for A under b and end marker.",
      "FIRST(A)={b,ε}; FOLLOW(A)={$} because A ends S→aA (and its own production). A on b uses bA; on $ uses ε. No conflict."
    ],
    [
      "Grammar S→Aa|b, A→ε|b. Is it LL(1)? Determine accepted strings and show conflict.",
      "FIRST(Aa)={a,b}; FIRST(b)={b}, conflict at M[S,b]. Language {a,ba,b}. A needs lookahead beyond b to distinguish b vs ba; ambiguous table does not imply ambiguous grammar."
    ]
  ],
  "cs-compiler/sdt/syntax-directed-translation": [
    [
      "E→E+T|T, T→digit. Synthesized val uses addition; postfix concatenates left,right,+. Evaluate 2+3+4, showing attributes.",
      "T values/postfix 2,3,4. Left E for 2+3 gives val5 and 23+; root val9 and 23+4+. Synthesized flows child→parent; left recursion encodes grouping."
    ],
    [
      "A→BC, B.in=A.in, C.in=B.out, A.out=C.out; B.out=2·B.in, C.out=C.in+3. If A.in=4 list dependency order and result. What if B.in=C.out?",
      "A.in4→B.in4→B.out8→C.in8→C.out11→A.out11. With B.in=C.out, cycle B.in→B.out→C.in→C.out→B.in; usual topological evaluation impossible."
    ]
  ],
  "cs-compiler/runtime/runtime-environments": [
    [
      "Lexical scope: global x=1; f declares x=2 and calls globally defined g printing x. What is output under lexical vs dynamic scope?",
      "Lexical 1 (definition environment g→global); dynamic 2 (call chain g→f). Static link is lexical parent, dynamic link is caller."
    ],
    [
      "Recursive f(n) calls f(n−1) once until n=0. Each frame uses 32 bytes including saved data, no optimization. With f(5), compute peak and when it occurs.",
      "6 simultaneously active frames including f(0); peak 192 bytes before first return. Excludes caller frame/alignment outside stated 32 bytes."
    ]
  ],
  "cs-compiler/icg/intermediate-code-generation": [
    [
      "Generate three-address code for x=(a+b)*(c−d)+a, count operations and temporaries if each result except final assigned temporary.",
      "t1=a+b;t2=c−d;t3=t1*t2;x=t3+a. Four operations, three temporary names (may reuse storage after last use)."
    ],
    [
      "Short-circuit evaluate (a!=0 && b/a>2) || c with a=0,b=3,c=1. List actual tests and explain control-flow requirement.",
      "a!=0 false, skip b/a, test c true; whole expression true. Eager evaluation divides by zero, so IR needs conditional jumps respecting short-circuit semantics."
    ]
  ],
  "cs-compiler/localopt/local-optimisation": [
    [
      "Pure initialized integers, no overflow: t=3*4; x=t+0; y=x*2; z=9; return y. Fold and identify removable statements.",
      "t=12,x=12,y=24; z unused. Propagate constants and remove dead assignments (none externally observable): return 24. Not valid if stores volatile or arithmetic traps outside assumptions."
    ],
    [
      "a := input; b := a+1; c := a+1; a := 7; d := a+1; return b+c+d. Which additions may be shared?",
      "c can reuse b because a unchanged until then. d uses new a, folds to 8 not b. Result 2·(old a+1)+8 within arithmetic model, respecting overflow and side effects."
    ]
  ],
  "cs-compiler/dataflow/data-flow-analysis-constant-propagation": [
    [
      "Diamond paths set (x,y)=(4,8) or (4,9), then z=x+1; w=y+1. Compute constants at join and after.",
      "x=4 survives equal constant meet, y=NAC (not known constant). z=5, w=NAC. Distinguish unseen UNDEF from conflicting NAC."
    ],
    [
      "Loop x=0; while unpredictable condition: x=x+1; after loop use x. Trace join facts over iterations and explain zero-iteration path.",
      "Header initially receives x=0 from entry; first backedge x=1; meet 0 and1 gives NAC; next iteration NAC remains. Exit can see 0 or higher; cannot replace by a constant."
    ]
  ],
  "cs-compiler/dataflow/data-flow-analysis-liveness": [
    [
      "Straight-line x=1; y=x+2; x=3; return y. Compute live-out after each statement, assuming nothing live after return.",
      "After x=1: {x}; after y=x+2: {y}; after x=3: {y}; after return: ∅. Backward OUT→IN=USE∪(OUT−DEF); x=3 dead if not observable."
    ],
    [
      "B0 branches to B1 using a then defining b, or B2 using c then defining b; both go to B3 return b. Compute B1,B2 IN and B0 OUT, ignoring branch condition.",
      "B3 IN={b}; B1 IN={a} and B2 IN={c}, their OUT={b}. B0 OUT={a,c}, union because value needed on any possible continuation."
    ]
  ],
  "cs-compiler/dataflow/data-flow-analysis-common-subexpression-elimination": [
    [
      "B0 computes t=a+b, then B1 does c=1 or B2 does b=5. Both reach B3 u=a+b. Determine IN[B3] for expression a+b and whether t is reusable.",
      "B1 preserves; B2 kills due to b assignment. Intersection at B3 excludes a+b; cannot replace u by t for all paths."
    ],
    [
      "Two predecessor blocks compute a*b into different temporaries t1 and t2, no operand changes. Is a*b available at join and can u=a*b be replaced by t1 unconditionally?",
      "Available on all paths, yes. t1 may be undefined on the t2 path, so not unconditionally; need a common available value (e.g. SSA φ) or code placement that preserves semantics."
    ]
  ]
};
for(const lesson of window.csTheoryLessons){
  const pairs=advancedPractice[lesson.id];
  if(pairs) pairs.forEach(([q,a],i)=>lesson.chapters[i===0?0:lesson.chapters.length-1].practice.push(["GATE challenge: "+q,a]));
}

const theory=(id,i=0)=>window.csTheoryLessons.find(l=>l.id.endsWith('/'+id)).chapters[i];
const cnf=theory('context-free-grammars',1);
cnf.explanation[0]='Chomsky normal form requires every production, including productions of the start symbol, to have form A→BC or A→a, except that S→ε is allowed when S never appears on a right-hand side. This applies even to productions that are unreachable. For a nonempty word every parse tree is binary above terminal-producing leaves.';
const pump=theory('pumping-lemma',1);
pump.trace.rows.splice(2,0,['Only b','b','a,c']);
const sdt=theory('syntax-directed-translation');
sdt.diagram.edges=sdt.diagram.edges.map(e=>({...e,from:e.to,to:e.from}));
sdt.diagram.caption='Attribute dependencies (child → parent), not parse-tree traversal: evaluate 3 and 4 before *, then 2 and * before +.';
const cp=theory('data-flow-analysis-constant-propagation');
cp.explanation[0]=cp.explanation[0].replace('NAC combined with any nonempty value remains NAC.','NAC combined with any value, including UNDEF, remains NAC. UNDEF is the no-information identity in either operand order; the meet is symmetric.');
cp.formulas.push({expression:'UNDEF ⊓ v = v ⊓ UNDEF = v; NAC ⊓ v = v ⊓ NAC = NAC',meaning:'UNDEF is the identity, NAC absorbs every abstract value; the rules apply symmetrically.'});
for(const l of window.csTheoryLessons)for(const c of l.chapters){
 if(c.diagram.kind==='graph'&&c.diagram.nodes.some(n=>/branch/i.test(n.label))){
  const node=c.diagram.nodes.find(n=>/branch/i.test(n.label));
  const outgoing=c.diagram.edges.filter(e=>e.from===node.id);
  if(outgoing.length===2){outgoing[0].label='true';outgoing[1].label='false';}
 }
}

})();
