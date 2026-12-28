// Original CS mathematics teaching; source identifiers refer to the local source catalog.
(() => {
const r = (p, sections='') => 'GATE CS official syllabus, p. 1, Engineering Mathematics; R50, PDF pp. '+p+(sections?'; R68, '+sections:'');
const graph=(nodes,edges,caption)=>({kind:'graph',nodes:nodes.map(([id,label,x,y])=>({id,label,x,y})),edges:edges.map(([from,to,label])=>({from,to,...(label?{label}:{})})),caption});
const flow=(labels,caption)=>({kind:'flow',labels,caption});
window.csMathLessons=[
{
id:'cs-math/orders/partial-orders',title:'Partial orders and Hasse diagrams',source:r('12–14','§9.6'),
goal:'Recognize a partial order, draw its Hasse diagram and distinguish greatest elements from maximal elements.',
predict:'Among divisors of 12, is 4 comparable with 6 under divisibility? Is either necessarily larger in the order?',
idea:'Some comparisons are not numeric comparisons. In a dependency system a task may depend on several earlier tasks while two independent tasks need not be comparable. A partial order allows this branching. For divisibility, 2 precedes 6 because 6 is a multiple of 2, but 4 and 6 are incomparable.',
reasoning:['For a relation ≼ on S, reflexivity requires x≼x, antisymmetry requires that x≼y and y≼x together imply x=y, and transitivity requires x≼z whenever x≼y≼z. A total order additionally compares every pair.','For positive divisors under |, x|x; x|y and y|x imply x=y; x|y and y|z imply x|z. Therefore divisibility is a partial order. Antisymmetry is not the same as “never symmetric”: (x,x) is allowed.','Construct Hasse diagrams by placing larger elements above smaller ones. Remove self-loops and transitive edges. Draw x–y only when x≺y and no z lies strictly between them. These cover edges encode all comparisons via upward paths.','A maximal element has nothing strictly above it; a greatest element is above every member. Similarly distinguish minimal from least. In a finite nonempty total order the least and greatest always exist; a finite poset may have several incomparable maximal elements.'],
formulas:[{expression:'x ≼ y ∧ y ≼ x ⇒ x = y',meaning:'Antisymmetry; x,y are elements of the ordered set.'},{expression:'x ≺ y and ¬∃z: x ≺ z ≺ y',meaning:'The condition for a cover relation; only these edges appear in a Hasse diagram.'}],
visual:{caption:'Divisibility checks in the poset of positive divisors of 12.',headers:['Pair','Comparable?','Reason'],rows:[['2, 6','Yes','6 = 2×3'],['4, 6','No','Neither divides the other'],['1, 12','Yes','1 divides every element'],['2, 12','Yes','Indirect via 4 or 6']]},
diagram:graph([['1','1',160,178],['2','2',90,125],['3','3',230,125],['4','4',90,70],['6','6',230,70],['12','12',160,18]],[['1','2'],['1','3'],['2','4'],['2','6'],['3','6'],['4','12'],['6','12']],'Hasse diagram: upward means divides; the undirected cover segments omit reflexive and transitive links.'),
worked:{question:'Draw the order on S={2,3,4,6,12} under divisibility. Find its minimal, maximal, least and greatest elements.',steps:['Draw covers 2–4, 2–6, 3–6, 4–12 and 6–12. The comparison 2|12 is encoded by a path and is not a separate cover.','2 and 3 have no predecessors, hence both are minimal. They are incomparable, so no member is below every member: there is no least element.','12 has no greater member and each element divides it. Thus 12 is the unique maximal and also the greatest element.']},
exam:{type:'MSQ-style',skill:'Identify valid statements about divisibility and extrema.',question:'For S={2,3,6,10} ordered by divisibility, select all true: (A) 2 and 3 are minimal; (B) 6 and 10 are maximal; (C) 10 is greatest; (D) the order is total.',steps:['2 and 3 have no smaller member in S. A is true.','6 and 10 have no larger member in S. B is true.','3 does not divide 10, so C is false.','2 and 3 cannot be compared, so D is false.'],answer:'A, B',trap:'The numerically largest member need not be the greatest in a partial order.'},
mistake:'Drawing every comparison as a Hasse edge or assuming the absence of a least element prevents minimal elements.',
practice:[['Are 4 and 6 comparable under divisibility?','No; neither divides the other.'],['Is subset inclusion on a power set a total order in general?','No: singleton sets with different elements are incomparable.'],['Is ≤ on integers antisymmetric?','Yes, a≤b and b≤a imply a=b.']],
revision:'Check three order properties, draw only covers and test “above every member” separately from “none above”.'
},
{
id:'cs-math/orders/lattices',title:'Lattices, meet and join',source:r('12–14','§9.6'),
goal:'Compute the meet and join of two elements and decide whether every pair has both.',
predict:'In divisibility on divisors of 12, is the join of 4 and 6 equal to their numerical maximum 6?',
idea:'Two requirements can sometimes be combined into one minimal common requirement. In an ordered set, an upper bound sits above both elements; the least upper bound (join) is the smallest such bound in the order. The meet is the greatest common lower bound. A lattice guarantees both operations for every pair.',
reasoning:['For a,b in a poset, lower bounds x satisfy x≼a and x≼b. The meet a∧b must dominate every lower bound. Upper bounds y satisfy a≼y and b≼y. The join a∨b must be below every upper bound. Nonempty bound sets alone do not guarantee these extrema.','In the divisors of n, meet=gcd and join=lcm. Both belong to the divisor set because the minimum and maximum of two prime exponents remain within the exponents of n. In a power set ordered by inclusion, meet=intersection and join=union.','Every lattice satisfies commutative, associative, idempotent and absorption laws for meet and join. This does not imply distributivity: a lattice is distributive only when its meet and join distribute over one another. A bounded lattice has a least and a greatest element; a complement of x meets x at bottom and joins x at top.'],
formulas:[{expression:'a ∧ b = glb(a,b),   a ∨ b = lub(a,b)',meaning:'Greatest lower bound and least upper bound in the specified order.'},{expression:'a ∧ (a ∨ b)=a,   a ∨ (a ∧ b)=a',meaning:'Absorption identities; a,b belong to a lattice.'},{expression:'a ∧ (b ∨ c) = (a ∧ b) ∨ (a ∧ c)',meaning:'One distributive law; not valid for every lattice.'}],
visual:{caption:'Bounds for 4 and 6 in the divisors of 12.',headers:['Type','Candidates','Extremum'],rows:[['Lower bounds','1, 2','Meet = 2'],['Upper bounds','12','Join = 12']]},
diagram:graph([['empty','∅',160,175],['a','{a}',65,95],['b','{b}',255,95],['ab','{a,b}',160,18]],[['empty','a'],['empty','b'],['a','ab'],['b','ab']],'The power set of {a,b} is a diamond lattice; upward means subset inclusion. Singleton meet ∅ and join {a,b} lie at bottom and top.'),
worked:{question:'Is the divisor poset of S={1,2,3,6,10,15} a lattice?',steps:['Take 6 and 10. Their common lower bounds in S are 1 and 2; meet is 2.','Any common upper bound must be a multiple of lcm(6,10)=30. None of the members of S is such a multiple.','Thus the pair has no join. One failed pair suffices to disprove the lattice property.']},
exam:{type:'NAT-style',skill:'Calculate a nested meet/join under divisibility.',question:'For the lattice of positive divisors of 60 under divisibility, compute (6∨10)∧20.',steps:['6∨10=lcm(6,10)=30.','30∧20=gcd(30,20)=10.','All intermediate values divide 60.'],answer:'10',trap:'Use gcd/lcm only because the order is divisibility, not because ∧ and ∨ always mean these operations.'},
mistake:'Confusing a minimal upper bound with a least upper bound; if two incomparable minimal upper bounds exist, no join exists.',
practice:[['In P({1,2,3}), what is {1,2}∧{2,3}?','{2}, the intersection.'],['Is every total order a lattice?','Yes: min and max give meet and join for every pair.'],['A bounded lattice has bottom 0 and top 1. What is required of a complement y of x?','x∧y=0 and x∨y=1.']],
revision:'Find common lower/upper bounds, locate their greatest/least elements, and repeat for every pair.'
},
{
id:'cs-math/groups/monoids',title:'Binary operations, semigroups and monoids',source:r('15–17'),
goal:'Test closure, associativity and identity for an operation without assuming ordinary arithmetic rules.',
predict:'The empty string contains no symbols. Can it be an identity for concatenation?',
idea:'A binary operation combines two members of a set into another member. An associative operation can be regrouped without reordering. When an associative binary operation also has a neutral element, it forms a monoid. Concatenation models combining text or paths.',
reasoning:['A binary operation on S is a function S×S→S, so the result of every ordered pair is unique and inside S. A closed associative operation makes S a semigroup. Addition on positive integers is a semigroup.','Associativity is (a*b)*c=a*(b*c) for every triple; do not confuse it with commutativity a*b=b*a. For strings, (ab)c and a(bc) produce abc but ab and ba differ.','An identity e must satisfy e*a=a*e=a for every a. If e and f are identities, e*f=f by the identity property of e and e*f=e by that of f, so e=f: identity is unique. A semigroup with identity is a monoid.','For finite operation tables, check every entry for closure, compare both parenthesizations for every ordered triple, then test whether one element has its row and column equal to the corresponding headings.'],
formulas:[{expression:'* : S × S → S',meaning:'A closed binary operation, where S is the set.'},{expression:'(a*b)*c = a*(b*c)',meaning:'Associativity for every a,b,c in S.'},{expression:'e*a = a*e = a',meaning:'A two-sided identity e.'}],
visual:{caption:'Concatenation on strings over {a,b}; ε is the empty string.',headers:['Expression','Result','Meaning'],rows:[['ε·ab','ab','Left identity'],['ab·ε','ab','Right identity'],['(a·b)·a','aba','Left grouping'],['a·(b·a)','aba','Right grouping']]},
diagram:flow(['Closure?','Associative?','Identity?','Monoid'],'All three tests must succeed; a failure stops the classification at that stage.'),
worked:{question:'Show that S={0,1} with a*b=max(a,b) is a monoid. Is it commutative?',steps:['The maximum is always either 0 or 1, so the operation is closed.','Both max(max(a,b),c) and max(a,max(b,c)) select the largest of all three. This proves associativity.','0 is an identity because max(0,a)=max(a,0)=a for a∈S.','All monoid conditions hold. Swapping the inputs does not change the maximum, hence it is commutative.']},
exam:{type:'MCQ-style',skill:'Recognize a semigroup that lacks identity.',question:'Which is a semigroup but not a monoid? (A) Positive integers with addition; (B) nonnegative integers with addition; (C) all strings with concatenation including ε; (D) integers with subtraction.',steps:['Positive integer sums are positive and addition is associative, but 0 is absent.','B has identity 0, C has ε.','D is not associative: (4−2)−1=1 but 4−(2−1)=3.'],answer:'A',trap:'An identity must be an element of the specified set, not merely an element of a larger set.'},
mistake:'Proving closure and identity but overlooking associativity or assuming commutativity is compulsory.',
practice:[['Identity of multiplication on positive integers?','1.'],['Does nonempty string concatenation form a monoid?','No, the unique neutral empty string is excluded; it forms a semigroup.'],['Is subtraction on integers associative?','No; (3−2)−1=0 and 3−(2−1)=2.']],
revision:'Check the operation and set together: closure, regrouping, two-sided neutral element.'
},
{
id:'cs-math/groups/groups',title:'Groups and modular arithmetic',source:r('15–17'),
goal:'Check group axioms, identify inverses and compute element order in a finite group.',
predict:'In addition modulo 6, which element cancels 4 back to zero?',
idea:'A group is a monoid in which every operation can be undone. Modular addition is like moving around a clock: adding five then adding one on a six-position clock returns to the start. An inverse is the move that undoes a chosen move.',
reasoning:['A group (G,*) has closure, associativity, a two-sided identity e, and a two-sided inverse x⁻¹ for each x. It is Abelian only when a*b=b*a for every pair.','With addition modulo n, identify each integer with its remainder in {0,…,n−1}; combining two remainders and reducing preserves addition. Identity is 0 and the inverse of a is (n−a) mod n.','For multiplication modulo n, nonzero residues need not all be invertible. A residue a has a multiplicative inverse iff gcd(a,n)=1, because Bézout’s identity ax+ny=1 gives ax≡1 mod n exactly in that case.','The order of a group element g is the smallest positive k with gᵏ=e (or kg=0 in additive notation). Its generated subgroup contains exactly those k distinct powers. Lagrange’s theorem says the size of a subgroup divides the order of a finite group.'],
formulas:[{expression:'a*a⁻¹ = a⁻¹*a = e',meaning:'Every group element a has an inverse relative to identity e.'},{expression:'ord(a) = n/gcd(n,a) in (ℤₙ,+)',meaning:'Smallest positive number of repeated additions of a returning to 0.'},{expression:'|H| divides |G|',meaning:'Lagrange: for a subgroup H of a finite group G.'}],
visual:{caption:'Repeated addition of 4 modulo 6.',headers:['k','4k','4k mod 6'],rows:[['0','0','0'],['1','4','4'],['2','8','2'],['3','12','0']],focus:3},
diagram:{...graph([['0','0',160,25],['4','4',260,150],['2','2',60,150]],[['0','4','+4'],['4','2','+4'],['2','0','+4']],'Successive additions +4 modulo 6 form a directed cycle of length three; the identity is 0.'),directed:true},
worked:{question:'Is ℤ₆ under multiplication modulo 6 a group? What if restricted to residues relatively prime to 6?',steps:['Multiplication is associative after reduction and closed on ℤ₆, with identity 1.','2 has no inverse: 2b mod 6 can only be 0,2,4, never 1. Hence ℤ₆ is not a multiplicative group.','The relatively prime residues are 1 and 5. Products modulo 6 are 1×1=1, 1×5=5×1=5, 5×5≡1.','This restricted set is closed and each element is its own inverse. It forms an Abelian group.']},
exam:{type:'NAT-style',skill:'Use element order rather than trying all powers blindly.',question:'In the additive group of integers modulo 18, find the order of 12.',steps:['Find the least positive k such that 18 divides 12k.','Divide by gcd(18,12)=6: the condition becomes 3 divides 2k.','Since gcd(2,3)=1, the least k is 3. Check 12,6,0 modulo 18.'],answer:'3',trap:'Element order is not the element value or the number of all residues.'},
mistake:'For composite n, assuming every nonzero residue has a multiplicative inverse.',
practice:[['Additive inverse of 4 modulo 6?','2, because 4+2≡0 mod 6.'],['What is the additive order of 0?','1, because one addition already returns 0.'],['Can a group of order 10 have a subgroup of order 4?','No; 4 does not divide 10.']],
revision:'Find identity, prove closure and associativity, check inverses, and distinguish group order from element order.'
}
,{
id:'cs-math/graph-theory/connectivity',title:'Graph connectivity, bridges and cut vertices',source:r('18–20','§§10.1–10.4'),
goal:'Find connected components and determine whether removing one edge or vertex disconnects a graph.',
predict:'Two triangles are joined by just one cable. What happens if that cable is removed?',
idea:'A graph models objects as vertices and connections as edges. In an undirected graph, connected means every pair has a path linking them. A component is a maximal connected part. A bridge is an edge whose removal increases the number of components; a cut vertex does the same when it and its incident edges are removed.',
reasoning:['To find components, start from an unvisited vertex and repeatedly visit neighbors (BFS uses a queue, DFS uses a stack or recursion). Every vertex reachable from that start belongs to the same component. Restart at each still-unvisited vertex.','An undirected edge is not a bridge if it lies on a cycle, because the remaining part of the cycle gives an alternative path between its endpoints. Conversely, if it is not on a cycle, no alternative path exists.','In a connected undirected graph, a cut vertex is not necessarily incident to a bridge: consider two triangles sharing one vertex. Removing that vertex separates the triangles, although every edge lies on a cycle.','For a connected acyclic undirected graph (a tree), all edges are bridges. A connected graph with n vertices has at least n−1 edges; a connected graph with exactly n−1 edges is a tree. For a directed graph, distinguish weak connectivity (ignore direction) from strong connectivity (every ordered pair has a directed path).'],
formulas:[{expression:'Σ deg(v)=2|E|',meaning:'Handshaking lemma for an undirected graph; each edge contributes two degree incidences.'},{expression:'|E|=|V|−1 for a tree',meaning:'A finite connected acyclic graph with n vertices has exactly n−1 edges.'},{expression:'c(G−e)>c(G)',meaning:'An edge e is a bridge when its removal increases component count c.'}],
visual:{caption:'A triangle A,B,C joined to a triangle D,E,F by C–D.',headers:['Remove','Components','Reason'],rows:[['Nothing','{A,B,C,D,E,F}','Connected'],['A–B','{A,B,C,D,E,F}','Alternate A–C–B'],['C–D','{A,B,C}; {D,E,F}','Only connector'],['C','{A,B}; {D,E,F}','All edges incident to C disappear']]},
diagram:graph([['a','A',25,35],['b','B',25,165],['c','C',110,100],['d','D',210,100],['e','E',295,35],['f','F',295,165]],[['a','b'],['a','c'],['b','c'],['c','d','bridge'],['d','e'],['d','f'],['e','f']],'Undirected graph: the two triangles each contain alternate paths; C–D is the unique bridge.'),
worked:{question:'For the graph above, find the bridges and cut vertices. How many edges must be added to remove all bridges?',steps:['C–D is the only edge not on any cycle, hence the only bridge.','Removing C disconnects A,B from D,E,F; removing D disconnects E,F from A,B,C. Both are cut vertices.','Removing A or B leaves the other linked to C; removing E or F leaves the other linked to D. No other cut vertex exists.','Add B–E. There is now a cycle C–B–E–D–C containing the former bridge. Other edges already lie on cycles. One added edge suffices, and zero cannot suffice.']},
exam:{type:'NAT-style',skill:'Count edges required for connectivity from component count.',question:'An undirected graph on 12 vertices has 4 connected components. What is the minimum number of new edges required to make it connected?',steps:['One edge can merge at most two components, reducing their count by at most one.','Going from 4 to 1 therefore requires at least 3 edges.','Choose a representative in each component, and connect one representative to the other three. This achieves connectivity with 3.'],answer:'3',trap:'The number of vertices is not the controlling quantity here; component count is.'},
mistake:'Assuming an edge is a bridge because one endpoint has degree larger than two, or that every cut vertex belongs to a bridge.',
practice:[['Number of bridges in a cycle C₆?','0; every edge has an alternate path.'],['How many leaves in a path of five vertices?','2, one at each endpoint.'],['Is an undirected graph with 8 vertices and 5 edges necessarily disconnected?','Yes; connectivity needs at least 7 edges.']],
revision:'Visit neighbors, count components, and test whether an edge lies on a cycle or a removed vertex splits the graph.'
},
{
id:'cs-math/graph-theory/matching',title:'Graph matching and bipartite matching',source:r('18–20','§10.2'),
goal:'Build a maximum matching by finding augmenting paths; distinguish maximal and maximum.',
predict:'If two students both want one lab slot, can both student–slot edges appear in a matching?',
idea:'A matching selects edges that share no endpoint. In a bipartite assignment graph, each student and each lab slot may belong to at most one selected edge. A greedy choice may block a later assignment, so some chosen edges must sometimes be exchanged.',
reasoning:['A maximal matching cannot be extended by simply adding one edge. A maximum matching has the largest cardinality among all matchings. Every maximum is maximal, but a maximal matching can still be small. A perfect matching covers every vertex.','An augmenting path starts and ends at vertices currently unmatched. Its edges alternate between outside and inside the matching, beginning and ending outside. Flipping membership of every edge along the path increases matching size by one while keeping each internal vertex matched exactly once.','Berge’s theorem states a matching is maximum iff no augmenting path exists. For a bipartite graph with parts L,R, Hall’s theorem states a matching covers all vertices of L iff every S⊆L has at least |S| neighbors in R. Hall guarantees saturation of L; a perfect matching additionally requires both parts to be fully covered.','To solve a small GATE problem, first identify an obvious upper bound, then search for a matching attaining it. If that fails, look for a vertex subset sharing too few neighbors or find an alternating path to rearrange choices.'],
formulas:[{expression:'|M| ≤ min(|L|,|R|)',meaning:'Upper bound on the size of a bipartite matching between parts L and R.'},{expression:'|N(S)| ≥ |S| for every S⊆L',meaning:'Hall’s necessary and sufficient condition for saturating the left part.'},{expression:'|M Δ E(P)|=|M|+1',meaning:'Symmetric difference with the edge set of an augmenting path P increases matching by one.'}],
visual:{caption:'Rearrange A–1 along augmenting path B–1–A–2.',headers:['Stage','Matched edges','Unmatched vertices'],rows:[['Start','A–1','B, 2'],['Remove','(none)','A,B,1,2'],['Add alternative','B–1, A–2','None']],focus:2},
diagram:graph([['a','A',60,45],['b','B',60,155],['one','1',260,45],['two','2',260,155]],[['a','one','initial'],['a','two'],['b','one']],'Undirected assignment graph: initially A–1 is selected; exchange along B–1–A–2 to match all four vertices.'),
worked:{question:'Students A,B,C can use slots: A→{1,2}, B→{1}, C→{2,3}. Find a perfect matching.',steps:['Start with A–1 and C–2; B and slot 3 are unmatched.','Find alternating path B–1–A–2–C–3. The first, third and fifth edges are outside the matching. The second and fourth are inside.','Remove A–1 and C–2. Add B–1, A–2, C–3. Each student and slot occurs once.','Three edges attain min(3,3)=3, so the matching is maximum and perfect.']},
exam:{type:'MCQ-style',skill:'Use a small deficient set to prove impossibility.',question:'L={A,B,C,D}, R={1,2,3,4}; A and B can each use only 1,3; C can use only 1,3; D may use any slot. The maximum matching size is (A) 1 (B) 2 (C) 3 (D) 4.',steps:['For S={A,B,C}, N(S)={1,3}, with |N(S)|=2<3.','At most two of A,B,C can be matched and D supplies at most one more, so |M|≤3.','A–1, B–3 and D–2 attain three edges.'],answer:'C (3)',trap:'Equal numbers of vertices on both sides are necessary for a perfect bipartite matching but not sufficient.'},
mistake:'Selecting edges greedily and concluding maximum merely because there is no immediately available disjoint edge.',
practice:[['Can a perfect matching have an odd number of covered vertices?','No; each selected edge covers two distinct vertices.'],['Is a matching of size 3 in a bipartite graph with three left vertices maximum?','Yes, it reaches the upper bound.'],['For three left vertices sharing precisely two neighbors, is left saturation possible?','No; Hall fails on those three.']],
revision:'Disjoint endpoints, upper bound, augmenting path, and Hall’s deficient-set argument.'
},
{
id:'cs-math/graph-theory/colouring',title:'Vertex colouring and chromatic number',source:r('18–20','§10.8'),
goal:'Find a proper vertex colouring and prove that fewer colours cannot suffice.',
predict:'Can five people sitting in a ring alternate two colours if adjacent people must differ?',
idea:'In a conflict graph, adjacent vertices cannot use the same resource. A colour represents a resource, such as a time slot. The chromatic number χ(G) is the smallest number of colours permitting a proper vertex colouring, not simply the number used by a greedy algorithm.',
reasoning:['Assign one colour to each vertex so endpoints of every edge differ. Any clique of k pairwise adjacent vertices requires k distinct colours; therefore the clique size is a lower bound. A specific valid k-colouring is an upper bound. Match the two bounds to prove an exact value.','For a simple graph with maximum degree Δ, greedy colouring needs at most Δ+1 colours, because at most Δ colors are forbidden by already coloured neighbors. The order of greedy choices may affect the actual count.','A graph has a proper two-colouring iff it is bipartite, equivalently iff it has no odd cycle. Alternate colours along each component. Following an odd cycle returns to the start with a demanded change, creating a contradiction.','A complete graph Kₙ requires n colours. A nonempty even cycle has χ=2, an odd cycle requires 3. A wheel built by adding a universal hub to a rim cycle requires one extra colour beyond the rim, because the hub touches all rim vertices.'],
formulas:[{expression:'ω(G) ≤ χ(G) ≤ Δ(G)+1',meaning:'Clique size ω gives a lower bound; maximum vertex degree Δ gives a greedy upper bound.'},{expression:'χ(Cₙ)=2 (n even), 3 (n odd), n≥3',meaning:'Chromatic number of a simple cycle of n vertices.'},{expression:'χ(Kₙ)=n',meaning:'Every pair of vertices conflicts in a complete graph.'}],
visual:{caption:'Trying to two-colour the cycle 1–2–3–4–5–1.',headers:['Vertex','Attempt','Observation'],rows:[['1','R','Start'],['2','B','Differs from 1'],['3','R','Differs from 2'],['4','B','Differs from 3'],['5','R → G','Must also differ from 1']],focus:4},
diagram:graph([['1','1:R',160,18],['2','2:B',285,72],['3','3:R',240,175],['4','4:B',80,175],['5','5:G',35,72]],[['1','2'],['2','3'],['3','4'],['4','5'],['5','1']],'Undirected 5-cycle. R=red, B=blue, G=green; all adjacent labels differ. Two colours alone would force vertex 5 to conflict with vertex 1.'),
worked:{question:'Find χ for a wheel consisting of a rim C₅ and a hub joined to all five rim vertices.',steps:['The rim contains an odd cycle, so no two-colouring is possible. The illustrated three-colouring proves χ(C₅)=3.','The hub touches all rim vertices, and any proper colouring of the rim uses at least three colours. The hub must avoid every colour used on the rim.','Use a fourth colour for the hub and the three shown for the rim. Hence χ=4.']},
exam:{type:'MCQ-style',skill:'Combine a lower bound and constructive upper bound.',question:'An undirected graph is K₄ with exactly one edge removed. Its chromatic number is (A) 2 (B) 3 (C) 4 (D) 5.',steps:['If the removed edge is A–B, vertices A,C,D form a triangle, requiring at least three colours.','Assign A and B colour 1; they are not adjacent. Assign C colour 2, D colour 3. Every edge has unequal endpoint colours.','The upper bound three equals the lower bound three.'],answer:'B (3)',trap:'Four vertices do not automatically require four colours; only K₄ does.'},
mistake:'Believing that an odd cycle must contain a triangle or that whatever greedy colouring produces must be optimal.',
practice:[['χ(C₈)?','2; alternate colours.'],['χ(K₅)?','5; all five are pairwise adjacent.'],['How many colours suffice for any nonempty graph of maximum degree 3?','At most 4 via greedy colouring; some need fewer.']],
revision:'Prove a necessary lower bound, construct a proper colouring with that count, then conclude exact χ.'
}
,{
id:'cs-math/recurrences/recurrence-relations',title:'Recurrence relations',source:r('21–23','§8.2'),
goal:'Model a sequence from earlier terms, solve recurrences and verify solutions using initial conditions and substitution.',
predict:'If a population doubles and gains one additional member each day, does its size follow a geometric progression exactly?',
idea:'A recurrence describes each term using earlier terms. For example, recursive algorithms may repeatedly solve smaller inputs and combine their answers. A recurrence needs initial conditions to determine a unique sequence. You can unfold it into a sum, find a pattern, or solve a characteristic equation when the recurrence is linear with constant coefficients.',
reasoning:['For aₙ=2aₙ₋₁+1 and a₀=1, compute 1,3,7,15,31. Repeated substitution gives aₙ=2ⁿa₀+Σ from i=0 to n−1 of 2ⁱ. Evaluate the geometric sum: aₙ=2ⁿ(a₀+1)−1. Verify by substituting and checking n=0.','For the homogeneous second-order recurrence aₙ=p aₙ₋₁+q aₙ₋₂, try aₙ=rⁿ, leading to r²−pr−q=0. Distinct roots r₁,r₂ yield A r₁ⁿ+B r₂ⁿ; a repeated nonzero root r yields (A+Bn)rⁿ. Solve the two initial-value equations for A,B.','For a nonhomogeneous recurrence, a particular solution can be added to the homogeneous solution. For a constant forcing term try a constant first; if that duplicates a homogeneous term, choose a modified ansatz such as a linear term. Always substitute to check.','Distinguish sequence recurrences with n−1 from divide-and-conquer algorithm recurrences with n/2. For T(n)=2T(n/2)+n on powers of two, each recursion-tree level contributes n and there are log₂n non-base levels; the leaves contribute Θ(n). Thus T(n)=Θ(n log n).'],
formulas:[{expression:'Σᵢ₌₀ⁿ⁻¹ rⁱ=(rⁿ−1)/(r−1), r≠1',meaning:'Finite geometric series; use n when r=1.'},{expression:'r²−pr−q=0',meaning:'Characteristic polynomial for aₙ=p aₙ₋₁+q aₙ₋₂.'},{expression:'aₙ=A r₁ⁿ+B r₂ⁿ',meaning:'General homogeneous solution for distinct characteristic roots; A,B are fixed by initial values.'}],
visual:{caption:'Unfold aₙ=2aₙ₋₁+1 with a₀=1.',headers:['n','Computation','aₙ','2ⁿ⁺¹−1'],rows:[['0','Initial','1','1'],['1','2·1+1','3','3'],['2','2·3+1','7','7'],['3','2·7+1','15','15'],['4','2·15+1','31','31']]},
diagram:{kind:'bars',labels:['n=0','n=1','n=2','n=3','n=4'],values:[1,3,7,15,31],caption:'Repeated doubling plus one grows the sequence 1, 3, 7, 15, 31. The bars illustrate terms, not execution-time measurements.'},
worked:{question:'Solve aₙ=5aₙ₋₁−6aₙ₋₂ with a₀=2, a₁=5.',steps:['The characteristic polynomial is r²−5r+6=(r−2)(r−3).','Distinct roots are 2 and 3; aₙ=A·2ⁿ+B·3ⁿ.','At n=0, A+B=2. At n=1, 2A+3B=5. Subtract twice the first equation from the second to get B=1, A=1.','Thus aₙ=2ⁿ+3ⁿ. For n=2 this gives 4+9=13, equal to 5·5−6·2=13. Each exponential satisfies the recurrence, so their sum does too.']},
exam:{type:'NAT-style',skill:'Solve a recurrence by identifying a useful shift.',question:'Let b₀=2 and bₙ=3bₙ₋₁+4. Find b₄.',steps:['Add 2 to both sides: bₙ+2=3(bₙ₋₁+2).','Define cₙ=bₙ+2. Then c₀=4 and cₙ=4·3ⁿ.','Therefore b₄=4·81−2=322. Check the sequence 2,10,34,106,322.'],answer:'322',trap:'Do not drop the constant forcing term and simply use 2·3⁴.'},
mistake:'Finding characteristic roots but forgetting initial conditions, or identifying a pattern without proving it satisfies the recurrence.',
practice:[['a₀=0, aₙ=aₙ₋₁+3. Find aₙ.','3n by summing n increments.'],['Solve aₙ=4aₙ₋₁ with a₀=3.','3·4ⁿ by repeated multiplication.'],['What form is tried for the repeated root r=2?','(A+Bn)2ⁿ.']],
revision:'Choose unfolding, characteristic roots or recursion trees, then enforce initial conditions and verify.'
},
{
id:'cs-math/recurrences/generating-functions',title:'Generating functions',source:r('21–23','§8.4'),
goal:'Represent sequences as formal power series and recover coefficients to solve counting problems.',
predict:'How can multiplying two infinite-looking expressions count a finite number of ways to create a target sum?',
idea:'A generating function packages a sequence into a series whose coefficient on xⁿ is the count aₙ. The variable x is a marker of size, not a number you need to substitute. Multiplication combines independent choices and automatically adds their sizes as exponents.',
reasoning:['For the all-ones sequence, A(x)=1+x+x²+…=1/(1−x) as a formal power series. For one available item of size k with unlimited copies, the series is 1/(1−xᵏ). If at most m copies are allowed, use 1+xᵏ+…+xᵐᵏ.','Multiplying A(x) and B(x), the xⁿ coefficient is Σ from i=0 to n of aᵢbₙ₋ᵢ. This is convolution: split total n into i and n−i. For unordered coin selections, one factor for each denomination counts combinations, not arrangements.','To solve a recurrence, multiply each equation by xⁿ and sum over the indices where it holds. Subtract starting terms correctly; an index shift aₙ₋₁ contributes xA(x) only after matching summation ranges. Rearrange algebraically to find A(x), then extract coefficients.','For a₀=1, aₙ=2aₙ₋₁, sum for n≥1: A(x)−1=2xA(x), yielding A(x)=1/(1−2x). Its geometric expansion gives aₙ=2ⁿ.'],
formulas:[{expression:'A(x)=Σₙ₌₀∞ aₙ xⁿ',meaning:'Ordinary generating function of sequence aₙ.'},{expression:'[xⁿ](A(x)B(x))=Σᵢ₌₀ⁿ aᵢbₙ₋ᵢ',meaning:'The coefficient operator [xⁿ] extracts the coefficient of xⁿ.'},{expression:'1/(1−xᵏ)=Σⱼ₌₀∞ xᵏʲ',meaning:'Unlimited nonnegative copies of an object of size k.'}],
visual:{caption:'Ways to form 10 with unlimited 1 and 2 coins (order irrelevant).',headers:['Number of 2-coins','Remaining 1-coins','Contribution'],rows:[['0','10','x¹⁰·1'],['1','8','x⁸·x²'],['2','6','x⁶·x⁴'],['3','4','x⁴·x⁶'],['4','2','x²·x⁸'],['5','0','1·x¹⁰']]},
diagram:flow(['1/(1−x)','1/(1−x²)','Multiply factors','Extract [x¹⁰]=6'],'The product selects one term from each denomination and adds their exponents; six choices reach size 10.'),
worked:{question:'Solve a₀=1, aₙ=aₙ₋₁+2 using an ordinary generating function.',steps:['Let A(x)=Σ aₙxⁿ. For n≥1, sum aₙxⁿ=aₙ₋₁xⁿ+2xⁿ.','The left side is A−1; the right side is xA+2x/(1−x). Thus (1−x)A=1+2x/(1−x).','So A=1/(1−x)+2x/(1−x)². Using (1−x)⁻²=Σ(n+1)xⁿ, the xⁿ coefficient of 2x/(1−x)² is 2n for n≥1 and zero for n=0.','Hence aₙ=1+2n for every n≥0, agreeing with repeated addition.']},
exam:{type:'NAT-style',skill:'Model bounded versus unlimited selections.',question:'Using unlimited coins of value 1, at most two coins of value 2 and exactly one coin of value 3, count the unordered ways to form value 8.',steps:['The generating function is x³(1+x²+x⁴)/(1−x).','Remove the compulsory value 3: seek coefficient of x⁵ in (1+x²+x⁴)/(1−x).','Choosing 0,1,2 of the 2-coins requires 5,3,1 one-coins respectively. Each is one valid combination and there are no others.'],answer:'3',trap:'Using 1/(1−x²) would allow an invalid third coin of value 2 for larger totals.'},
mistake:'Counting orderings of identical denominations with a product that counts unordered selections, or losing the initial term during recurrence shifts.',
practice:[['Generating function for 1,1,1,…?','1/(1−x).'],['Coefficient of x⁴ in (1+x²)(1+x+x²+x³+x⁴)?','2: choose x⁴ alone or x² from both.'],['Generating polynomial for zero to three copies of a size-2 item?','1+x²+x⁴+x⁶.']],
revision:'Choose one factor per independent choice, multiply, and extract only the target coefficient; handle recurrence indices carefully.'
},
{
id:'cs-math/mvt/mean-value-theorem',title:'Rolle’s theorem and the mean value theorem',source:r('48–50'),
goal:'Check the theorem’s hypotheses before finding a point where instantaneous and average rates agree.',
predict:'A car covers 100 km in two hours. If its position is continuous and differentiable in the relevant interval, must its instantaneous speed equal the average rate at some moment?',
idea:'A secant line measures average change between two endpoints. A tangent line measures the rate of change at a point. The mean value theorem (MVT) guarantees at least one interior point with tangent slope equal to the secant slope, when the function is continuous on the closed interval and differentiable on the open interval.',
reasoning:['Continuity on [a,b] includes endpoint continuity; differentiability is required at every interior point (a,b), not necessarily endpoints. Rolle’s theorem is the special case f(a)=f(b), making the secant slope zero. A continuous function with equal endpoint values must reach an interior extremum unless constant, and differentiability makes the derivative there zero.','To understand MVT, subtract the secant line L(x)=f(a)+m(x−a) from f(x). The new function g=f−L vanishes at both endpoints, and satisfies Rolle’s assumptions. Thus g′(c)=0, so f′(c)=m.','For f(x)=x² on [1,3], average slope is (9−1)/(3−1)=4. Since f′(x)=2x, solve 2c=4 to obtain c=2, strictly inside (1,3). The tangent at (2,4) is y=4x−4; the secant is y=4x−3. These lines are parallel.','Missing assumptions can break the guarantee (for example |x| on [−1,1] has equal endpoints but no interior derivative zero). The theorem guarantees existence, not necessarily uniqueness. If f′ is zero everywhere on an interval, applying MVT to any two points shows f is constant.'],
formulas:[{expression:'f′(c)=(f(b)−f(a))/(b−a), c∈(a,b)',meaning:'Lagrange mean value theorem; a,b are endpoints, c is an interior point.'},{expression:'f(a)=f(b) ⇒ f′(c)=0',meaning:'Rolle’s theorem, provided the continuity and differentiability hypotheses hold.'},{expression:'L(x)=f(a)+m(x−a)',meaning:'Secant line with slope m from a to b.'}],
visual:{caption:'Average and instantaneous slopes of f(x)=x² on [1,3].',headers:['x','f(x)','f′(x)'],rows:[['1','1','2'],['2','4','4 (secant slope)'],['3','9','6']],focus:1},
diagram:{kind:'plot',points:[[1,1],[1.25,1.5625],[1.5,2.25],[1.75,3.0625],[2,4],[2.25,5.0625],[2.5,6.25],[2.75,7.5625],[3,9]],caption:'Plot of x² on [1,3]. Endpoint secant slope is 4; at the middle point (2,4), the derivative 2x also equals 4.'},
worked:{question:'For f(x)=x³−3x on [−2,2], find all MVT points c.',steps:['The polynomial is continuous and differentiable everywhere, so MVT applies.','f(2)=2 and f(−2)=−2; average slope=(2−(−2))/4=1.','f′(x)=3x²−3; solve 3c²−3=1, giving c²=4/3.','c=±2/√3. Both values lie in (−2,2). This illustrates that MVT need not give a unique point.']},
exam:{type:'MCQ-style',skill:'Check assumptions rather than applying formulas automatically.',question:'Consider f(x)=|x−1| on [0,2]. Which is true? (A) Rolle’s theorem applies and c=1; (B) MVT applies since f is continuous; (C) Rolle’s hypotheses fail, and no interior point has derivative zero; (D) f is not continuous.',steps:['The absolute-value function is continuous, with f(0)=f(2)=1.','At x=1, its left derivative is −1 and its right derivative is +1; it is not differentiable there.','Thus Rolle and MVT hypotheses fail. At all differentiable interior points the derivative equals −1 or +1, never zero.'],answer:'C',trap:'Continuity alone is not sufficient, and a corner may be a minimum without having derivative zero.'},
mistake:'Accepting an endpoint as c, or inferring differentiability solely from continuity.',
practice:[['For f(x)=x² on [0,2], find c.','The secant slope is 2; 2c=2 gives c=1.'],['Does Rolle apply to f(x)=3x on [0,2]?','No, endpoint values differ. MVT applies with f′=3 everywhere.'],['If f′(x)=5 everywhere, what is f(b)−f(a)?','5(b−a) by MVT.']],
revision:'Verify continuity and differentiability, compute the secant slope, solve the derivative equality and retain interior solutions.'
},
{
id:'cs-math/mvt/integration',title:'Definite and indefinite integration',source:r('51–53'),
goal:'Interpret integrals as accumulated signed area, compute them using antiderivatives and exploit symmetry.',
predict:'If a graph lies equally far above and below the horizontal axis across a symmetric interval, must its definite integral equal its geometric area?',
idea:'Integration reverses differentiation for antiderivatives and accumulates tiny contributions for definite integrals. A constant rate integrated across time gives total change. A signed area counts regions below the axis negatively, while geometric area counts both positively.',
reasoning:['An antiderivative F satisfies F′=f, and all antiderivatives on an interval differ by a constant C. The definite integral of a continuous f on [a,b] is the limit of rectangle sums and equals F(b)−F(a) by the fundamental theorem of calculus.','The power rule integrates xᵐ to xᵐ⁺¹/(m+1) for m≠−1 where defined; x⁻¹ integrates to ln|x|. Use linearity to separate sums and constants. For substitution set u=g(x), du=g′(x)dx; transform limits as well if using a definite integral.','Integration by parts comes from the product rule: ∫u dv=uv−∫v du. Choose u that becomes simpler when differentiated and integrate dv. For example ∫x eˣdx=x eˣ−eˣ+C.','If f is odd, f(−x)=−f(x), equal signed areas cancel on [−a,a]. If f is even, f(−x)=f(x), the two integrals match. Symmetry shortcuts require symmetric limits and an integrable function. To compute geometric area, integrate |f|, splitting at sign changes.'],
formulas:[{expression:'∫ₐᵇ f(x)dx = F(b)−F(a), F′=f',meaning:'Fundamental theorem for continuous f; a,b are lower and upper limits.'},{expression:'∫xᵐdx = xᵐ⁺¹/(m+1)+C, m≠−1',meaning:'Power rule; C is an arbitrary integration constant.'},{expression:'∫u dv=uv−∫v du',meaning:'Integration by parts; u and v are differentiable functions.'},{expression:'∫₋ₐᵃ f(x)dx = 0 (odd); = 2∫₀ᵃ f(x)dx (even)',meaning:'Symmetry identities for integrable functions on a symmetric interval.'}],
visual:{caption:'The function f(x)=x on [−2,2] forms equal triangles with opposite signs.',headers:['Interval','Signed integral','Geometric area'],rows:[['[−2,0]','−2','2'],['[0,2]','2','2'],['[−2,2]','0','4']],focus:2},
diagram:{kind:'plot',points:[[-2,-2],[-1,-1],[0,0],[1,1],[2,2]],caption:'Graph y=x crosses the axis at 0. The negative triangle on the left cancels the positive triangle on the right in the signed integral.'},
worked:{question:'Evaluate ∫ from −2 to 2 of (x³+2x²+1) dx.',steps:['x³ is odd, so its contribution over symmetric limits is zero. The terms 2x²+1 are even.','Double the remaining integral from 0 to 2: 2∫(2x²+1) dx.','An antiderivative is (2/3)x³+x. Evaluate at 2 and 0: (16/3)+2=22/3.','Double to obtain 44/3. Directly integrating x³ gives x⁴/4, whose endpoint values cancel as expected.']},
exam:{type:'NAT-style',skill:'Calculate geometric area by splitting at a root.',question:'Find the area between y=x²−1 and the x-axis from x=0 to x=2. Give the answer to three decimal places.',steps:['The curve crosses at x=1. On [0,1] it is nonpositive; on [1,2] it is nonnegative.','Area on [0,1] = ∫₀¹(1−x²)dx = [x−x³/3]₀¹ = 2/3.','Area on [1,2] = ∫₁²(x²−1)dx = [x³/3−x]₁² = 4/3.','Total area = 2/3+4/3=2, so write 2.000.'],answer:'2.000',trap:'Computing one signed integral of x²−1 from 0 to 2 gives 2/3, not the geometric area.'},
mistake:'Dropping dx, using C in a definite result, ignoring negative areas or assuming odd-function cancellation on nonsymmetric limits.',
practice:[['∫₀² x dx?','2, from x²/2 at the limits.'],['∫₋₁¹ x⁵ dx?','0 because the integrand is odd.'],['∫2x cos(x²) dx?','sin(x²)+C via u=x², whose derivative is 2x.']],
revision:'Check limits and sign, choose linearity, symmetry, substitution or parts, and distinguish signed area from geometric area.'
}
];
})();

// Original advanced practice (not previous-year questions).
(() => {
const advanced = {
  "orders/partial-orders": [
    [
      "MSQ: S={1,2,3,6,10,15,30} under divisibility. Which statements hold: A 2 and 3 are incomparable; B 6 and 10 cover 2; C 30 has three immediate predecessors; D every pair has a meet?",
      "A,B,C,D. 2 and 3 do not divide each other. No intermediate member lies between 2 and 6 or 10. The maximal proper divisors present are 6,10,15. Every pair has its gcd as meet except 10 and 15: their gcd 5 is absent, but 1 is their only common lower bound. Thus this pair also has a meet."
    ],
    [
      "NAT: How many ordered comparable pairs (a,b) with a|b, including equality, exist among all positive divisors of 72?",
      "60. Since 72=2³·3², write a=2^i3^j, b=2^k3^l; 0≤i≤k≤3 gives 10 choices, 0≤j≤l≤2 gives 6. Multiply independent exponent choices: 10×6=60."
    ]
  ],
  "orders/lattices": [
    [
      "NAT: In the divisor lattice of 180, evaluate ((12∨18)∧45)∨10.",
      "90. lcm(12,18)=36; gcd(36,45)=9; lcm(9,10)=90. Every result divides 180."
    ],
    [
      "MSQ: In P({a,b,c}) under inclusion: A exactly eight elements; B {a,b} has two complements; C singleton a∨(b∧c) equals (a∨b)∧(a∨c); D six maximal chains. Interpret singleton letters as sets.",
      "A,C,D. Each of 3 symbols may be present/absent. Complement of {a,b} must be disjoint and cover the universe, so only {c}. Both sides in C are {a}. A maximal chain adds one distinct element at a time, giving 3!=6."
    ]
  ],
  "groups/monoids": [
    [
      "MSQ: On integers let a*b=a+b+ab. A closed; B associative; C identity 0; D every element invertible.",
      "A,B,C. Closure by integer arithmetic. 1+(a*b)=(1+a)(1+b), so multiplication associativity proves associativity. Identity 0. −1 has no inverse because (1−1)(1+b)=0 cannot equal 1."
    ],
    [
      "NAT: In the monoid of residues modulo 12 under multiplication, how many elements have two-sided inverses?",
      "4. An inverse exists iff gcd(a,12)=1, by Bézout. Exclude multiples of 2 or 3: 12−6−4+2=4, namely 1,5,7,11."
    ]
  ],
  "groups/groups": [
    [
      "NAT: In the additive group Z₃₆, how many elements have order exactly 6?",
      "2. Order of residue k is 36/gcd(k,36); require gcd(k,36)=6. Write k=6t, 0≤t<6; coprime t are 1,5, giving residues 6,30."
    ],
    [
      "MSQ: For the units modulo 15 under multiplication, A order is 8; B 2 has order 4; C 4 is its own inverse; D group is cyclic.",
      "A,B,C. Units are 1,2,4,7,8,11,13,14. Powers of 2 are 2,4,8,1. 4²≡1. Every unit to fourth power ≡1 (mod 3 and mod 5 by direct checking), hence no element has order 8 and D is false."
    ]
  ],
  "graph-theory/connectivity": [
    [
      "NAT: Two disjoint triangles joined by a single edge between vertices u and v. How many bridges plus articulation vertices?",
      "3. A triangle edge lies on a cycle so is not a bridge. The joining edge is the only bridge. Removing either endpoint separates the rest of its triangle from the other triangle; no other vertex removal disconnects. Total 1+2=3."
    ],
    [
      "MCQ: Four components contain 2,3,4,5 vertices. Minimum new edges to connect graph and maximum distinct cross-component edges possible? A 3,71 B 4,71 C 3,91 D 3,24.",
      "A. Each connecting edge reduces components by at most one; a chain of four components needs 3. Cross edges total 2·3+2·4+2·5+3·4+3·5+4·5=71."
    ]
  ],
  "graph-theory/matching": [
    [
      "NAT: Bipartite graph U={a,b,c,d}, V={1,2,3,4}; N(a)=N(b)={1}, N(c)={2,3}, N(d)={3,4}. Maximum matching size?",
      "3. At most one of a,b can match because their shared neighbor set has size 1. Match a−1,c−2,d−4 to attain 3. Hall condition fails for {a,b}, excluding perfect matching."
    ],
    [
      "MSQ: In path P₇ (vertices 1 through 7), A maximum matching has size 3; B perfect matching exists; C edges (2,3),(4,5),(6,7) are maximal; D every maximal matching is maximum.",
      "A,C. Floor(7/2)=3 upper bound, attained by C; odd vertex count excludes perfect matching. Edges (2,3),(5,6) form a maximal matching of size 2: unmatched 1,4,7 have no edge between them."
    ]
  ],
  "graph-theory/colouring": [
    [
      "NAT: Join a 5-cycle to one new vertex adjacent to all five cycle vertices. Find its chromatic number.",
      "4. Odd cycle requires at least 3 colors (alternation fails at closing edge); pattern 1,2,1,2,3 works. New vertex touches all existing colors and requires a fourth."
    ],
    [
      "NAT: Two triangles share exactly one vertex and otherwise have no cross edges. Count proper colorings with four labeled colors.",
      "144. Common vertex: 4 choices; two other vertices of each triangle: 3×2 choices. Independent choices between triangles give 4×6×6=144."
    ]
  ],
  "recurrences/recurrence-relations": [
    [
      "NAT: a₀=1,a₁=4 and aₙ=4aₙ₋₁−4aₙ₋₂. Find a₅.",
      "192. Repeated characteristic root 2 gives aₙ=(A+Bn)2ⁿ. A=1 and (1+B)2=4 gives B=1. Thus a₅=6·32=192."
    ],
    [
      "NAT: T(1)=1 and T(n)=2T(n/2)+n for powers of 2. Find T(32).",
      "192. At each of log₂32=5 internal levels the total nonrecursive cost is 32. There are 32 leaves costing 1 each. Total 5·32+32=192."
    ]
  ],
  "recurrences/generating-functions": [
    [
      "NAT: Find coefficient of x⁸ in (1−x)^−3 when each factor is expanded as 1+x+x²+⋯.",
      "45. Count triples of nonnegative exponents summing to 8. Stars and bars yields C(8+3−1,3−1)=C(10,2)=45."
    ],
    [
      "NAT: Count nonnegative solutions x+y+z=8 with x≤2 and y even.",
      "13. Generating function (1+t+t²)(1+t²+t⁴+⋯)(1+t+t²+⋯); for x=0,1,2 there are respectively 5,4,4 choices of even y up to 8−x with unique z. Sum=13."
    ]
  ],
  "mvt/mean-value-theorem": [
    [
      "NAT: For f(x)=x³ on [1,3], find c² for the MVT point c.",
      "13/3. Polynomial is continuous and differentiable on required intervals. Average slope (27−1)/(3−1)=13. Set 3c²=13; positive root lies in (1,3)."
    ],
    [
      "MSQ: A f(x)=|x| on [−1,1] meets Rolle hypotheses; B x²−4x on [0,4] has Rolle point 2; C 1/x on [−1,1] meets MVT hypotheses; D x³ has exactly one MVT point in [0,2].",
      "B,D. A lacks derivative at 0. B endpoints equal 0, f′=2x−4=0 at 2. C not continuous at 0. D average slope=4, 3c²=4 has exactly one root c=2/√3 in (0,2)."
    ]
  ],
  "mvt/integration": [
    [
      "NAT: Find geometric area between y=x²−1 and x-axis over [−2,2].",
      "4. Roots ±1. Symmetry gives 2(∫₀¹(1−x²)dx + ∫₁²(x²−1)dx)=2(2/3+4/3)=4. Signed integral would be 4/3."
    ],
    [
      "NAT: Evaluate ∫₀¹ x·e^(2x) dx, expressed as a+b e². Find 4(a+b).",
      "2. Integration by parts gives [x e^(2x)/2−e^(2x)/4]₀¹=(e²+1)/4. Therefore a=b=1/4, and 4(a+b)=2."
    ]
  ]
};
for (const lesson of window.csMathLessons) {
  const pairs = advanced[lesson.id.replace("cs-math/", "")];
  if (pairs) lesson.practice.push(...pairs.map(([q,a]) => ["Original GATE-style · "+q,a]));
}
const monoid = window.csMathLessons.find(l=>l.id==="cs-math/groups/monoids");
monoid.diagram={kind:"graph",directed:true,caption:"Only yes moves to the next condition; any no stops the monoid classification.",nodes:[{id:"closed",label:"Closed?",x:75,y:30},{id:"assoc",label:"Associative?",x:75,y:90},{id:"identity",label:"Identity?",x:75,y:150},{id:"yes",label:"Monoid",x:75,y:195},{id:"no1",label:"Not closed",x:235,y:30},{id:"no2",label:"Not semigroup",x:235,y:90},{id:"no3",label:"Semigroup only",x:235,y:150}],edges:[{from:"closed",to:"assoc",label:"Yes"},{from:"assoc",to:"identity",label:"Yes"},{from:"identity",to:"yes",label:"Yes"},{from:"closed",to:"no1",label:"No"},{from:"assoc",to:"no2",label:"No"},{from:"identity",to:"no3",label:"No"}]};
})();
