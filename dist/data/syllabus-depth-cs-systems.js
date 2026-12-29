// Original supplementary explanations for official GATE 2027 CS sections 4–10.
// Existing complete lessons remain authoritative; these records deepen specific operations.
(() => {
  const table=(caption,headers,rows)=>({caption,headers,rows:rows.map(r=>r.map(String))});
  const formula=(expression,meaning)=>({expression,meaning});
  const flow=(caption,...labels)=>({kind:'flow',caption,labels});
  const caseOf=(label,question,steps,answer)=>({label,question,steps,answer});
  const lesson=(section,id,title,data)=>({id,title,source:'Official GATE 2027 CS syllabus, §'+section+'; original explanation and original problems',...data});
  window.csSystemDepthLessons=[
  lesson(4,'cs-ds/c/bitwise-mask-reasoning','C bitwise operators, masks and unsigned shifts',{
 diagram:{"kind": "flow", "caption": "Toggle bit 4 of 178, then test bit 5", "labels": ["10110010 (178)", "XOR 00010000", "10100010 (162)", "AND 00100000 = 32, bit 5 set"]},
    goal:'Compute bit operations by positional reasoning and distinguish them from Boolean conditions.',
    predict:'If an 8-bit register contains 10110010, can you turn on bit 0 without changing any other bit?',
    idea:'Bits are independent switches. A mask contains 1s exactly where an operation should act. C logical operators inspect whether a whole scalar is zero; bitwise operators act on corresponding binary positions. Use unsigned types for intentional bit manipulation and remember that C promotes narrow operands before arithmetic.',
    reasoning:[
      'Number positions from the least significant bit, position 0, with weight 2^k at position k. For x=178, the set positions are 7, 5, 4 and 1 because 178=128+32+16+2.',
      'AND preserves a bit only if both input bits are 1. OR makes it 1 if either is 1. XOR makes it 1 only if the inputs differ. With a single-bit mask 1u<<k, OR sets that bit, AND with the complement clears it, and XOR toggles it.',
      'Unsigned right shift by k discards the k low bits: it equals floor(x/2^k). Left shift on an unsigned value multiplies by 2^k modulo 2^w, where w is the width of the promoted unsigned type. A shift count must be nonnegative and smaller than that width. Do not assume right shifts of negative signed values are portable in the C17 language.',
      'A narrow unsigned char may promote to int; therefore ~x is generally not an 8-bit expression. Explicitly mask the low eight bits when an eight-bit teaching register is intended. In a complete program choose an appropriate unsigned type, e.g. unsigned int x=178u; x |= 1u; updates x.'
    ],
    formulas:[formula('mask = 1u << k','Select bit k; k must be within the unsigned int width.'),formula('set: x | mask; clear: x & ~mask; toggle: x ^ mask','Preserve every other bit. For a fixed narrower register, keep the intended low bits.'),formula('test: (x & mask) != 0','Boolean result of examining a single bit.')],
    visual:table('Example using the low 8 bits of unsigned arithmetic.',['Operation','Binary','Decimal'],[['x','10110010',178],['x | 1','10110011',179],['x & ~2u','10110000',176],['x ^ 16u','10100010',162],['x >> 2','00101100',44]]),
    worked:{question:'Starting with x=178u, toggle bit 4 and then test bit 5.',steps:['Bit 4 has weight 16. Its mask is 00010000.','XOR flips exactly that bit: 10110010 ^ 00010000 = 10100010, decimal 162.','Bit 5 has weight 32. 162 & 32 = 32, nonzero; the bit is still set.']},
    exam:{type:'NAT-style',skill:'Evaluate bit manipulation without mixing up logical and bitwise operations.',question:'With unsigned int x=45u, compute (x & 14u) ^ 3u.',steps:['45=00101101, 14=00001110. AND gives 00001100 = 12.','12 XOR 3 gives 00001111 = 15.'],answer:'15',trap:'&& returns logical 0 or 1, whereas & is an integer bitwise operation.'},
    mistake:'Using x & mask == 0 without parentheses; equality binds more tightly than bitwise AND. Write (x & mask) == 0.',
    practice:[['Which operation clears bit 3?','x & ~(1u<<3).'],['What is 255u >> 3?','31, since floor(255/8)=31.'],['What is 8u ^ 8u?','0; equal bit patterns XOR to zero.']],
    exploration:{prompt:'Predict how the register changes before revealing the binary trace.',cases:[caseOf('Set bit 2','Set bit 2 of 19u.',['19=00010011, mask 4=00000100.','OR gives 00010111.'],'23'),caseOf('Clear bit 4','Clear bit 4 of 31u.',['31=00011111.','Clear the bit of weight 16, leaving 00001111.'],'15')]},
    revision:'Choose unsigned arithmetic, determine bit positions, write the mask and apply the truth rule one position at a time.'
  }),
  lesson(4,'cs-ds/linked/doubly-and-circular-lists','Doubly linked and circular lists',{
    goal:'Maintain predecessor/successor invariants while inserting, deleting and traversing nodes.',
    predict:'If B is between A and C in a doubly linked list, how many neighboring links must change when B is removed?',
    idea:'A singly linked list only points forward. Assigning each node a previous link as well lets us move backward and remove a known interior node without searching for its predecessor. A circular list links the end back to the beginning instead of using a null terminator.',
    reasoning:[
      'For an ordinary doubly linked list, head.prev=null, tail.next=null, and whenever p.next=q, q.prev=p. These invariants must hold after each completed operation.',
      'Insert N between A and B by setting N.prev=A and N.next=B, then A.next=N and B.prev=N. At either end update head or tail and omit the absent neighbor. For deletion save both neighbors, reconnect them before releasing the removed node and handle singleton head/tail changes.',
      'A circular singly linked list can keep tail only, with head=tail.next when nonempty. Appending after tail changes one old link plus the new link; make the new node tail. A single node points back to itself. Empty list has tail=null.',
      'Traversal cannot stop at null for a circular list. For a nonempty list, start at head and visit until returning to that same node. A do-while or explicit first-iteration guard ensures the starting node is visited. Null checks must precede dereferencing.'
    ],
    formulas:[formula('p.next = q ⇒ q.prev = p','Bidirectional adjacency invariant for existing neighbors.'),formula('Insert/delete at known adjacent positions: Θ(1)','Pointer updates are bounded, but searching by value may require Θ(n).')],
    visual:table('Delete node B from A ⇄ B ⇄ C.',['State','A.next','C.prev'],[['Before','B','B'],['Save B.prev and B.next','B','B'],['Reconnect A.next','C','B'],['Reconnect C.prev','C','A'],['Completed','C','A']]),
    diagram:flow('Deletion sequence; transient states are not safe for an unsynchronized concurrent traversal.','Save predecessor and successor','Reconnect predecessor to successor','Reconnect successor to predecessor','Update head/tail; release node'),
    worked:{question:'A circular list has tail C, head A, links A→B→C→A. Insert D at the end.',steps:['Set D.next to C.next, which is A.','Set C.next=D.','Set tail=D. Its next still identifies A.','Walk from A: A,B,C,D,A. Stop when A repeats.']},
    exam:{type:'NAT-style',skill:'Count link updates under explicitly stated conditions.',question:'An interior node is removed from a noncircular doubly linked list. Ignoring assignments to local variables and the removed node, how many stored neighbor pointer fields change?',steps:['Its predecessor.next must skip the victim.','Its successor.prev must skip the victim in the opposite direction.'],answer:'2',trap:'At endpoints head or tail must also be considered; this problem deliberately uses an interior node.'},
    mistake:'Releasing a node before reading its links, or using while(p!=NULL) to traverse a nonempty circular list.',
    practice:[['How is the sole node of a circular singly linked list recognized?','head.next=head (when nonempty).'],['Can an ordinary singly linked list remove an arbitrary interior node in constant time given only its address?','Not in general; its predecessor link must be found (special data-copy tricks have restrictions).']],
    exploration:{prompt:'Choose an endpoint case and reason through the required updates.',cases:[caseOf('Delete head','Remove A from A⇄B⇄C.',['Set head=B.','Set B.prev=null, then release A.'],'B⇄C, with head B'),caseOf('Delete singleton','Delete the only node of a circular tail-based list.',['Its next points to itself.','Set tail=null, then release it.'],'Empty list')]},
    revision:'Draw both directions, save old links before overwriting, and explicitly handle empty, singleton and endpoint cases.'
  }),
  lesson(5,'cs-alg/complexity/peak-live-space','Worst-case auxiliary space and live memory',{
 diagram:{"kind": "bars", "caption": "Buffers alive together at the deepest call: 31 elements", "labels": ["n=16", "n=8", "n=4", "n=2", "n=1"], "values": [16, 8, 4, 2, 1]},
    goal:'Distinguish total allocation or call count from maximum simultaneously live auxiliary memory.',
    predict:'A recursive function calls itself twice on n/2 sequentially. It makes Θ(n) calls overall. Does it need Θ(n) stack frames at once?',
    idea:'Space is the maximum amount of memory occupied at any instant, not the total number of allocations across a run. Think of a pile of trays: if each tray is emptied and reused before the next one arrives, many trays can be processed with small storage.',
    reasoning:[
      'Specify input size, and whether input/output are counted. Auxiliary space counts temporary objects and active call frames. If a temporary object is returned as output, clarify whether output storage is excluded by the convention.',
      'For depth-first sequential recursion with O(1) locals per call, only one root-to-leaf path is active simultaneously. T(n)=2T(n/2)+1 has Θ(n) total call work for n a power of two, but stack depth log₂n+1, hence Θ(log n) stack space.',
      'If each level allocates a temporary buffer of current size n and retains it while descending, active buffer sizes form n+n/2+n/4+… <2n, hence Θ(n) peak auxiliary space. Different behavior arises if buffers remain retained after return or multiple tasks execute concurrently.',
      'For sequential phases, peak space is at most the maximum of their individual peaks if no old temporary storage persists. Simultaneously live data must be added. A loop allocating one n-element array then freeing it on each of n iterations allocates Θ(n²) elements over time but only Θ(n) concurrently.'
    ],
    formulas:[formula('S(n) = S(n/2) + Θ(1) = Θ(log n)','Depth-first sequential calls, constant-size local storage.'),formula('S(n) = S(n/2) + Θ(n) = Θ(n)','A size-n local buffer retained through each recursive level.')],
    visual:table('Binary recursion with n=8; active path includes input sizes 8,4,2,1.',['Level','Total calls on level','Maximum simultaneously active on path'],[['0',1,1],['1',2,1],['2',4,1],['3',8,1],['All',15,4]]),
    worked:{question:'Find the peak number of array elements if F(16) allocates a buffer of its current n and retains it while recursively processing one half at a time down to F(1).',steps:['Active sizes are 16,8,4,2,1.','Sum is 31; sibling calls run after previous calls release their buffers.','For general n a power of two, 2n−1 elements, hence Θ(n).']},
    exam:{type:'MCQ-style',skill:'Separate recursion work and call-frame space.',question:'A function performs two sequential calls F(n/2) with constant local work and constant auxiliary storage, stopping at n=1. Which is the tight pair (time, auxiliary space)? (A) n,n (B) n,log n (C) log n,n (D) log n,log n.',steps:['Recursion tree has Θ(n) total nodes.','Only one path of Θ(log n) frames is active.'],answer:'B',trap:'A recursion tree is not the same as the live call stack.'},
    mistake:'Adding every allocation rather than tracking what remains live when a call reaches its deepest point.',
    practice:[['What is stack depth for n→n−1 recursion until n=0?','n+1 frames, Θ(n).'],['Two phases use arrays of n and 2n elements and free the first before the second. Peak?','2n elements, ignoring other storage.']],
    exploration:{prompt:'Change the initial size; compare total calls and live frames.',cases:[caseOf('n=4','Compute total calls and peak frame count.',['Levels contain 1,2,4 calls.','One path contains 4→2→1.'],'7 calls, 3 frames'),caseOf('n=16','Compute total calls and peak frame count.',['Levels contain 1,2,4,8,16 calls.','One path contains 16→8→4→2→1.'],'31 calls, 5 frames')]},
    revision:'Track lifetimes, write a space recurrence for one active branch when calls are sequential, and separate it from time.'
  }),
  lesson(6,'cs-toc/regex/regular-expression-automaton-conversion','Converting finite automata to regular expressions',{
 diagram:{"kind": "flow", "caption": "Eliminating state k gives d | ab*c", "labels": ["Direct edge s → f: d", "Path via k: a, then b*, then c", "Union of both paths", "d | ab*c"]},
    goal:'Explain the path meaning of regular expressions and eliminate an intermediate state correctly.',
    predict:'A path must read a, may loop on b any number of times, and then must read c. What expression describes it?',
    idea:'A regular expression is a compact description of possible strings on accepted paths. We can replace a group of edges by one edge labeled with the expression for every path that it represents. State elimination repeatedly applies this idea until only the start and final endpoints remain.',
    reasoning:[
      'Introduce a fresh start with an ε edge to the old start and fresh final with ε edges from old final states. Merge parallel labeled transitions with union. A missing edge represents the empty language ∅, not ε.',
      'Choose an intermediate state k. A path from i to j can either avoid k or enter k, follow its self-loop any number of times, and leave k. The old direct expression Rᵢⱼ is kept as an alternative to the detour expression.',
      'Update every pair of remaining states using Rᵢⱼ ∪ Rᵢₖ(Rₖₖ)*Rₖⱼ, then delete k. If k has no self-loop, (∅)*=ε. This formula is correct because it partitions paths into those not visiting k and those that do.',
      'The elimination order may produce different expressions, but the accepted language is unchanged. This and the reverse constructions of ε-NFAs for union, concatenation and star explain why finite automata and regular expressions denote exactly regular languages.'
    ],
    formulas:[formula('Rᵢⱼ ← Rᵢⱼ | Rᵢₖ(Rₖₖ)*Rₖⱼ','Union of paths avoiding and paths traversing eliminated k.'),formula('∅* = ε,  ε* = ε','Zero repetitions always permit the empty string.')],
    visual:table('Eliminate middle node k.',['Start edge','Loop at k','Final edge','Detour expression'],[['a','b','c','ab*c'],['a','∅','c','ac'],['ε','0|1','1','(0|1)*1']]),
    worked:{question:'A generalized automaton has s→f labeled d; s→k labeled a; k→k labeled b; k→f labeled c. Find its equivalent expression.',steps:['Paths avoiding k read d.','Paths visiting k read a, then zero or more copies of b, then c.','Union both cases: d | ab*c. No other transition is available.']},
    exam:{type:'MCQ-style',skill:'Use union and star in state-elimination formulas.',question:'A state k has incoming x, outgoing y and self-loop z; a parallel direct edge is w. Which expression replaces both paths? (A) xyz* (B) w|xz*y (C) wz*xy (D) xzy.',steps:['Read x first to enter k.','Read z zero or more times, then exit with y.','Keep w as the alternative direct path.'],answer:'B',trap:'A loop star belongs around the self-loop expression, not the entire detour by default.'},
    mistake:'Conflating the missing transition ∅ with an ε-labeled transition that consumes no input but permits a move.',
    practice:[['Simplify a∅*b.','ab because ∅*=ε.'],['What regular language is described by (ab)*?','Zero or more repetitions of the entire two-symbol block ab.']],
    exploration:{prompt:'Change the loop label and identify the new accepted paths.',cases:[caseOf('Loop on 0','Start a, loop 0, exit b; is a00b accepted?',['Read a to reach the looping state.','Read each 0 on one traversal of the self-loop; after two zeros the same state remains active.','Read b along the exit transition to the accepting state; no symbols remain.'],'Yes, expression a0*b'),caseOf('No loop','Start a, no loop, exit b; is a00b accepted?',['The missing loop is ∅.','Taking zero repetitions is permitted, but reading 0 is not.'],'No; only ab')]},
    revision:'Preserve direct paths, replace all detours through the removed node using the loop star, and distinguish ∅ from ε.'
  }),
  lesson(7,'cs-compiler/parse/lr-reduction-conflicts','LR item sets, reduction conflicts and grammar choice',{
 diagram:{"kind": "flow", "caption": "Lookahead d chooses the reduction on prefix bc", "labels": ["Stack prefix b c, next d", "d follows B in S→bBd", "Reduce c to B", "Shift d, complete S→bBd"]},
    goal:'Identify when an LR parse table has incompatible actions and decide whether SLR lookahead removes an LR(0) conflict.',
    predict:'A state permits B→x· and C→x·. Can LR(0) immediately know which production to reduce?',
    idea:'Shift means we recognize another input symbol. Reduce means the stack suffix is already a complete handle. A completed item tells us a possible reduction, but sometimes it does not tell us when to take it. Lookahead can distinguish endings that would otherwise look identical.',
    reasoning:[
      'Use augmented grammar S′→S. For S→aAd | bAe | aBe | bBd, A→c, B→c, after reading a c, two items A→c· and B→c· appear in the LR(0) core. Both could reduce if no next token is considered.',
      'FOLLOW(A)={d,e} and FOLLOW(B)={d,e}; SLR still proposes both reductions on d and e, so global FOLLOW information is insufficient here.',
      'Canonical LR(1) items distinguish contexts. After prefix ac the item A→c· has lookahead d, while B→c· has lookahead e. After bc the assignments reverse. Canonical LR(1) can select the appropriate reduction from the current item state and next token.',
      'LALR merges same LR(0) cores from canonical LR(1), unioning their lookahead sets. Here the ac and bc contexts both have core {A→c·,B→c·}; merging produces both d and e for both items, reintroducing a reduce/reduce conflict. The example shows why parser strength is about grammar structure, not simply number of lookahead tokens.'
    ],
    formulas:[formula('ACTION[q,a] = reduce A→α only for a∈FOLLOW(A)','SLR reduction restriction for a completed item in state q.'),formula('LR(1) reduce on attached item lookahead','A local context is generally more precise than FOLLOW(A).')],
    visual:table('For S→aAd | bAe | aBe | bBd, compare decisions.',['Prefix','Canonical lookahead d','Canonical lookahead e','After LALR merge'],[['ac','Reduce A→c','Reduce B→c','Both reductions'],['bc','Reduce B→c','Reduce A→c','Both reductions']]),
    worked:{question:'Choose the canonical reduction on prefix bc when the unread lookahead is d.',steps:['Only the two S productions beginning b can be involved: bAe or bBd.','The next terminal d matches the suffix of bBd; choose B→c.','Reducing c to B gives viable prefix bB, then shift d to complete S→bBd.']},
    exam:{type:'MSQ-style',skill:'Recognize context-specific lookahead and LALR merge behavior.',question:'In the grammar above select true statements: A. LR(0) has a reduce/reduce conflict. B. SLR resolves every such conflict. C. Canonical LR(1) distinguishes the ac and bc contexts. D. LALR merging these cores can reintroduce a conflict.',steps:['Two complete items conflict in LR(0), so A true.','Both FOLLOW sets are {d,e}, so B false.','Local item lookahead differs with prefix, C true.','Unioning lookaheads recreates the competing reductions, D true.'],answer:'A, C, D',trap:'Identical LR(0) core does not imply identical LR(1) actions.'},
    mistake:'Treating a completed item as unconditionally actionable in LR(1), or assuming every state merge preserves conflict freedom.',
    practice:[['What kind of conflict is shift vs reduce?','Shift/reduce.'],['Why is ε not a token to shift?','ε represents empty derivation; reduction may pop zero grammar symbols, but no input token ε is read.']],
    exploration:{prompt:'Change the next token and predict the reduction.',cases:[caseOf('ac then e','Which reduction precedes terminal e?',['The chosen production must begin a and end e.','That production is S→aBe.'],'B→c'),caseOf('bc then e','Which reduction precedes terminal e?',['The chosen production must begin b and end e.','That production is S→bAe.'],'A→c')]},
    revision:'Build items, examine completed alternatives, then compare LR(0), FOLLOW-based SLR and context-specific LR(1) actions.'
  }),
  lesson(8,'cs-os/memory/multi-level-page-table','Multilevel paging and translation cost',{
    goal:'Split a virtual address into page-table indices and offset, count allocated tables and compute TLB-aware access time.',
    predict:'A 32-bit address space uses 4 KiB pages and 4-byte entries. Why might a process using only two pages avoid allocating every possible page table entry?',
    idea:'A flat page table reserves one entry for every virtual page. A hierarchical table resembles a directory of folders: allocate only the lower-level tables needed to describe populated regions. Address bits first select a directory entry, then a lower-level table entry, then an unchanged byte offset.',
    reasoning:[
      'A 4 KiB page contains 2^12 bytes, so the low 12 address bits select a byte within a page. The remaining 20 bits form the virtual page number; a full single-level page table contains 2^20 entries and occupies 4 MiB at 4 bytes per entry.',
      'A page-sized lower table can hold 4096/4=1024=2^10 entries. Split the VPN into 10 high directory bits and 10 low page-table index bits, making a 10/10/12 virtual-address structure.',
      'A lower table maps up to 1024 pages, i.e. 4 MiB of contiguous virtual address range, not necessarily physical frames. A lower table need not be allocated for an unused directory entry. Mappings in separate directory regions need separate tables.',
      'Without TLB hit or caching, a two-level walk reads one directory entry and one page-table entry, then performs the data access, giving three memory accesses. Under serial TLB lookup time t, memory cost m and hit probability h, the average is h(t+m)+(1−h)(t+3m), assuming no page faults.'
    ],
    formulas:[formula('32 = 10 + 10 + 12','Directory index, lower-table index, page offset under the stated sizes.'),formula('allocated table bytes = (1 + number of populated directory regions) × 4096','One root plus allocated lower tables; data frames excluded.'),formula('EAT = t + (3−2h)m','Two-level walk and serial TLB lookup, no page faults.')],
    visual:table('Decode the virtual address 0x00403005 under this two-level layout.',['Field','Calculation','Value'],[['Directory','VA >> 22',1],['Lower index','(VA >> 12) & 1023',3],['Offset','VA & 4095',5]]),
    diagram:flow('A cacheless TLB miss performs two page-table reads before accessing the desired data.','Virtual address: 10 / 10 / 12','Directory → lower table base','Lower table → frame number','Frame address + original offset'),
    worked:{question:'A process maps pages at virtual addresses 0 and 0x00400000. Count bytes used by its tables under this layout.',steps:['Directory index of 0 is 0.','Directory index of 0x00400000 is 1. They lie in separate regions.','Allocate root and two distinct lower tables: 3×4096=12,288 bytes, excluding data frames.']},
    exam:{type:'NAT-style',skill:'Compute the access penalty when a TLB miss needs two memory table reads.',question:'Two-level paging, serial TLB 5 ns, memory access 80 ns, TLB hit probability 0.95 and no page faults. Average time in ns?',steps:['Hit cost: 5+80=85. Miss cost: 5+3×80=245.','Weighted average=0.95×85+0.05×245=93.'],answer:'93',trap:'The miss includes the final data access, not just the two translation reads.'},
    mistake:'Assuming sparse virtual pages always occupy distinct lower tables, or counting a TLB miss as disk I/O without a page fault.',
    practice:[['How large is one directory region in this example?','4 MiB: 1024 pages × 4096 bytes.'],['Two mapped pages in the same directory region need how many table pages?','Two: root and one lower table.']],
    exploration:{prompt:'Change the pattern of mapped addresses and count lower-table pages.',cases:[caseOf('Near addresses','Map pages at 0x00000000, 0x00003000.',['Both use directory index 0.','One lower table plus root.'],'8192 bytes'),caseOf('Distant addresses','Map pages at 0x00000000, 0x00400000, 0x00800000.',['Directory indices 0,1,2 differ.','Three lower tables plus root.'],'16384 bytes')]},
    revision:'Derive offset bits from page size, index bits from entries per table, and count only allocated tables and actual memory reads.'
  }),
  lesson(9,'cs-db/normal/multivalued-dependencies-fourth-normal-form','Multivalued dependencies and fourth normal form',{
 diagram:{"kind": "bars", "caption": "Rows stored for 3 hobbies and 4 languages", "labels": ["Combined relation", "Two relations"], "values": [12, 7]},
    goal:'Identify independent multiple-valued facts and explain lossless decomposition beyond functional dependency normalization.',
    predict:'A student has two hobbies and three spoken languages. If those facts are independent, how many rows represent the combined table?',
    idea:'A functional dependency says a determinant fixes one value. A multivalued dependency can instead mean a determinant determines an entire independent set of values. Combining two independent sets into one relation repeats every combination; this redundancy can exist even in BCNF.',
    reasoning:[
      'For R(X,Y,Z), X↠Y means that for one fixed X, associated Y values are independent of Z values. Formally if (x,y₁,z₁) and (x,y₂,z₂) belong, then swapped tuples (x,y₁,z₂) and (x,y₂,z₁) must belong as well.',
      'Consider Student(student,hobby,language). S1 has Chess and Music plus English, Hindi and Telugu independently. Every hobby pairs with every language, giving 2×3=6 tuples. A third hobby requires three more tuples despite adding only one fact.',
      'Fourth normal form requires each nontrivial MVD X↠Y to have X a superkey. An MVD is trivial when Y⊆X or X∪Y is the whole relation schema. Here student↠hobby is nontrivial and student is not a superkey.',
      'Decompose into StudentHobby(student,hobby) and StudentLanguage(student,language). Their natural join recreates all independent combinations, so decomposition is lossless under the stated MVD. If hobbies and languages were not independent, those swapped combinations could be false; this decomposition would then be unjustified.'
    ],
    formulas:[formula('X↠Y and Z=R−(X∪Y)','The Y and Z value sets combine independently for each X.'),formula('Rows per student = number of hobbies × number of languages','Assumes the stated full independence and nonempty sets.'),formula('4NF: nontrivial X↠Y ⇒ X is a superkey','MVD-based condition.')],
    visual:table('Independent hobbies and languages for S1.',['Hobby','Language'],[['Chess','English'],['Chess','Hindi'],['Chess','Telugu'],['Music','English'],['Music','Hindi'],['Music','Telugu']]),
    worked:{question:'Student S2 has three hobbies and four independent languages. Compare row count in the combined relation and decomposed pair.',steps:['Combined relation has 3×4=12 rows.','Hobby relation needs 3 rows and language relation 4 rows.','Store seven total rows; the natural join recovers the 12 combinations under independence.']},
    exam:{type:'MCQ-style',skill:'Distinguish BCNF from 4NF.',question:'A ternary relation has no nontrivial functional dependencies but does have a nontrivial MVD X↠Y with X not a superkey. Highest of BCNF and 4NF satisfied? A BCNF only B 4NF only C Both D Neither.',steps:['No nontrivial FD violates BCNF.','Nontrivial MVD with nonkey determinant violates 4NF.'],answer:'A',trap:'BCNF does not forbid all multivalued redundancy.'},
    mistake:'Assuming every repeated combination is an MVD; independence must hold over legal states, not just current sample data.',
    practice:[['Five hobbies and two languages independently give how many joined rows?','10.'],['Does a functional dependency X→Y imply X↠Y?','Yes; one Y value cannot conflict with independent combinations.']],
    exploration:{prompt:'Change the facts and compare the joined row counts.',cases:[caseOf('More languages','Two hobbies, five languages.',['Combine every hobby with each language.','Decomposed storage is 2+5.'],'10 combined rows, 7 separated rows'),caseOf('Dependent pairing','Spanish only for one hobby; Hindi only for another.',['Swapping languages creates combinations not allowed by the requirement.','The independence condition is false.'],'Do not use this MVD decomposition.')]},
    revision:'Test the swap property of independent sets, then test whether the determinant is a superkey before decomposing.'
  }),
  lesson(9,'cs-db/btrees/bplus-underflow','B+ tree deletion, redistribution and merging',{
 diagram:{"kind": "flow", "caption": "Deleting 10 forces a merge", "labels": ["Leaves [10,20] and [30,40]", "Delete 10: [20] underflows", "Sibling cannot lend", "Merge to [20,30,40], shrink root"]},
    goal:'Repair leaf underflow and maintain parent separators through deletion.',
    predict:'A leaf must keep at least two entries. It contains [10,20] and its right sibling contains [30,40,50]. If 10 is removed, should the leaves always merge?',
    idea:'Balanced search trees keep nodes sufficiently occupied so lookups remain shallow. Deleting from a nearly empty page can violate its minimum occupancy. Borrow from an adjacent sibling if possible; otherwise merge pages and remove the redundant parent separator.',
    reasoning:[
      'Fix a teaching convention: each nonroot leaf stores two or three keys, and each internal separator equals the smallest key of its right-side child subtree. Real implementations can use distinct conventions; exam questions must state or imply theirs.',
      'If deleting a key leaves a leaf with at least two entries, no occupancy repair is needed, but update any affected separator when the leaf’s minimum key changes.',
      'If a leaf underflows and a sibling sharing its parent has more than the minimum entries, move an adjacent boundary key across. Moving the smallest key from a right sibling into the deficient left leaf preserves sorted order. Update the parent separator to the right leaf’s new minimum.',
      'If both adjacent siblings have only minimum occupancy, combine the underfull and adjacent leaf when capacity permits, repair linked-leaf pointers, and remove a child pointer and its separator from the parent. Parent underflow may propagate. A root with one child can shrink to that child.'
    ],
    formulas:[formula('2 ≤ leaf entries ≤ 3','Nonroot leaf occupancy assumed in this example.'),formula('right separator = min(right child subtree)','The separator convention for these examples.')],
    visual:table('Delete 10 and borrow from the right sibling.',['Step','Left leaf','Right leaf','Parent separator'],[['Initially','10,20','30,40,50','30'],['Delete 10','20','30,40,50','30'],['Borrow 30','20,30','40,50','40']]),
    worked:{question:'Root has separator 30; children [10,20] and [30,40]. Delete 10.',steps:['Left leaf becomes [20], below minimum two. Right leaf contains exactly two and cannot lend.','Merge into [20,30,40], which fits capacity three.','Remove obsolete separator and child pointer from root. Root now has one child and can shrink to that leaf.']},
    exam:{type:'NAT-style',skill:'Update parent separator after redistributing a right-sibling boundary.',question:'Root children [5,10] and [15,20,25] with separator 15. Min leaf occupancy two, max three. Delete 5 and borrow from right. What new separator?',steps:['Left becomes [10] and underflows.','Move smallest right key 15 left; right becomes [20,25].','The right minimum becomes 20.'],answer:'20',trap:'The moved key is not the new separator when the separator equals the right minimum.'},
    mistake:'Borrowing from a sibling already at its minimum, or forgetting to update the parent when a leaf minimum changes.',
    practice:[['Do B+ leaf record keys disappear when copied into an internal separator?','No, record keys stay at leaves.'],['After a root merge produces one child, what can happen to height?','It can decrease by one.']],
    exploration:{prompt:'Choose whether to borrow or merge.',cases:[caseOf('Borrow','Delete 1 from [1,2] with right sibling [3,4,5].',['Deficient leaf [2]; right has surplus.','Move 3, separator becomes 4.'],'[2,3] | [4,5]'),caseOf('Merge','Delete 1 from [1,2] with right sibling [3,4].',['Right cannot lend.','Combine [2] and [3,4] into one legal leaf.'],'[2,3,4]')]},
    revision:'Check occupancy, try a legal adjacent redistribution, otherwise merge and propagate upward while preserving separator semantics.'
  }),
  lesson(10,'cs-cn/errors/ones-complement-checksum','One’s-complement checksum with end-around carry',{
 diagram:{"kind": "flow", "caption": "Four-bit one’s-complement checksum", "labels": ["1001 + 1010 = 10011", "Wrap carry: 0011 + 1 = 0100", "Complement: 1011", "Receiver: 0100 + 1011 = 1111"]},
    goal:'Encode and verify a checksum and recognize why some bit errors can escape.',
    predict:'Adding two four-bit words gives decimal 18. With end-around carry, what four-bit sum is kept?',
    idea:'A checksum uses a small arithmetic summary of a block of data. The sender adds fixed-width words with overflow carried back into the low bits, then inverts the final sum. The receiver repeats the addition including the sent checksum.',
    reasoning:[
      'Real Internet checksums use 16-bit words. For hand calculation use four-bit words; the method is identical. Ordinary four-bit addition keeps low four bits; one’s-complement addition also adds any carry from the high position back to the low part.',
      'For x=11 (1011) and y=7 (0111), ordinary sum is 10010 (18). Low four bits are 0010 (2) and carry 1; end-around carry gives 0011 (3). Complement all four bits to get 1100 (12).',
      'Add the data words and checksum using the same end-around rule. A correct block gives 1111, or all ones. If the resulting sum differs, an error is detected. For an implementation that complements the receiver sum, the equivalent good result is all zeroes.',
      'A checksum can miss errors that preserve the aggregate sum, such as exchanging whole words. CRC uses polynomial XOR division instead and has different detection guarantees. Neither checksum nor CRC authenticates an adversarial modification.'
    ],
    formulas:[formula('s = (s & (2ʷ−1)) + (s >> w)','Fold an overflow back into w low bits; repeat if still overflowing.'),formula('checksum = (2ʷ−1) − s','Complement w-bit folded sum.'),formula('receiver folded sum = 2ʷ−1','Expected all-ones result when no detected corruption.')],
    visual:table('Four-bit illustration.',['State','Bits','Decimal'],[['First word','1011',11],['Second word','0111',7],['Raw addition','10010',18],['Folded sum','0011',3],['Checksum','1100',12],['Receiver folded sum','1111',15]]),
    worked:{question:'Compute a four-bit checksum for words 1001 and 1010.',steps:['9+10=19=10011 binary.','Low nibble is 0011 and carry 1, giving 0100.','Complement 0100 to obtain 1011. Receiver sum after folding is 0100+1011=1111.']},
    exam:{type:'NAT-style',skill:'Apply end-around carry before complementing.',question:'Four-bit data words 1110 and 0101 have checksum of what decimal value?',steps:['14+5=19=10011.','Fold to 0011+1=0100=4.','Complement four bits gives 1011=11.'],answer:'11',trap:'Dropping the carry instead of wrapping it yields the wrong checksum.'},
    mistake:'Applying XOR (the CRC arithmetic) instead of end-around addition, or complementing before folding carries.',
    practice:[['Why can reordered words pass the checksum?','Commutative addition yields the same aggregate.'],['What checksum follows a data sum of 1111?','0000 in this four-bit illustration.']],
    exploration:{prompt:'Choose another input pair and compute the folded sum.',cases:[caseOf('No carry','Words 0010 and 0101.',['2+5=7=0111.','Complement gives 1000.'],'8'),caseOf('Carry','Words 1111 and 0011.',['15+3=18=10010.','Fold to 0011, complement to 1100.'],'12')]},
    revision:'Sum fixed-width words, repeatedly fold overflow, complement, and verify by summing data plus checksum.'
  })
  ];
})();
