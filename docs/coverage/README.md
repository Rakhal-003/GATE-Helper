# GD-106 · Study coverage

Across 18 subjects, 152 of 152 topic rows have notes, 51 have a linked diagram node, 98 have a Visual Lab activity and 152 have practice items. **0 rows have no practice questions.**

Open Study Library (#library) for the named subject and its diagram. Diagram cells identify a related node in the subject overview, not a dedicated illustration. A lab covers at least one concept in its row. For example, Graph traversal covers BFS and DFS, and the separate Dijkstra lab covers nonnegative weighted paths. A dash means no mapped resource of that kind. Practice counts include variants and do not establish quality or exam frequency.

The generator matches each note by title and nonempty body, and all 512 questions by subject and topic ID. Shared topics have separate CS and DA entries. Diagram links are curated in [the generator](../../scripts/coverage.mjs); simulation links come from the runtime catalogue. See [local issue drafts](ISSUES.md) for missing resources. No per-topic marks were supplied.

From the project root, run `node scripts/coverage.mjs` to regenerate both documents or `node scripts/coverage.mjs --check` to detect drift.

## Engineering Mathematics (cs-math)

Subject diagram — Mathematics foundations

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Propositional & predicate logic | Yes | Discrete logic | Propositional truth tables | 1 | — |
| Sets, relations & functions | Yes | — | Set operations | 2 | [Open](ISSUES.md#cs-math-sets) |
| Partial orders & lattices | Yes | — | Divisibility and Hasse diagrams | 2 | [Open](ISSUES.md#cs-math-orders) |
| Monoids & groups | Yes | — | — | 1 | [Open](ISSUES.md#cs-math-groups) |
| Connectivity, matching & colouring | Yes | Graphs/counting | — | 2 | [Open](ISSUES.md#cs-math-graph-theory) |
| Combinatorial counting | Yes | Graphs/counting | Combinations and Pascal triangle | 8 | — |
| Recurrences & generating functions | Yes | — | Recurrence expansion | 1 | [Open](ISSUES.md#cs-math-recurrences) |
| Matrices, determinants & linear systems | Yes | — | Gaussian elimination | 7 | [Open](ISSUES.md#cs-math-matrices) |
| Eigenvalues, eigenvectors & LU decomposition | Yes | — | Symmetric eigenvectors | 1 | [Open](ISSUES.md#cs-math-eigen) |
| Limits, continuity & differentiation | Yes | — | Secant to tangent | 2 | [Open](ISSUES.md#cs-math-limits) |
| Maxima & minima | Yes | — | Single-variable optimization | 2 | [Open](ISSUES.md#cs-math-extrema) |
| Mean value theorem & integration | Yes | — | — | 2 | [Open](ISSUES.md#cs-math-mvt) |
| Conditional probability & Bayes theorem | Yes | Probability | Bayes theorem | 2 | — |
| Random variables & core distributions | Yes | — | Binomial mass and cumulative probability, Continuous density and interval area | 2 | [Open](ISSUES.md#cs-math-rv) |
| Mean, median, mode & standard deviation | Yes | — | Descriptive statistics | 2 | [Open](ISSUES.md#cs-math-stats) |

## Digital Logic (cs-dl)

Subject diagram — Circuit design flow

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Boolean algebra & algebraic reduction | Yes | Boolean expression | Logic gates | 2 | — |
| Karnaugh maps & tabular minimization | Yes | K-map | 3-variable Karnaugh map | 1 | — |
| Combinational circuit design | Yes | Gate circuit | Ripple-carry full adder | 9 | — |
| Sequential circuit design | Yes | — | D flip-flop edge capture | 2 | [Open](ISSUES.md#cs-dl-seq) |
| Fixed/floating-point representation & arithmetic | Yes | — | Two’s complement encoding | 11 | [Open](ISSUES.md#cs-dl-numbers) |

## Computer Organization & Architecture (cs-coa)

Subject diagram — Five stage datapath

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Instruction sets & addressing | Yes | — | Instruction addressing modes | 2 | [Open](ISSUES.md#cs-coa-isa) |
| ALU design | Yes | — | Ripple-carry full adder | 1 | [Open](ISSUES.md#cs-coa-alu) |
| Hardwired & microprogrammed control | Yes | — | Control unit micro-operations | 2 | [Open](ISSUES.md#cs-coa-control) |
| Memory interfacing, hierarchy & performance | Yes | — | Memory chip organization | 1 | [Open](ISSUES.md#cs-coa-memory) |
| Cache memory mapping | Yes | — | Direct-mapped cache | 11 | [Open](ISSUES.md#cs-coa-cache) |
| Interrupts & DMA | Yes | — | Interrupt-driven I/O and DMA | 1 | [Open](ISSUES.md#cs-coa-io) |
| Pipeline stages & hazards | Yes | Fetch | Ideal instruction pipeline | 8 | — |

## Programming & Data Structures (cs-ds)

Subject diagram — Structure selection

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| C programming | Yes | — | Array address calculation | 2 | [Open](ISSUES.md#cs-ds-c) |
| Recursion | Yes | — | Recursion stack | 1 | [Open](ISSUES.md#cs-ds-recursion) |
| Arrays | Yes | Array | Array address calculation | 8 | — |
| Stacks & queues | Yes | Stack/queue | Stack & queue | 2 | — |
| Linked lists | Yes | Linked list | Singly linked list operations | 1 | — |
| Tree fundamentals | Yes | Tree | BST insertion & traversals | 8 | — |
| Binary search trees | Yes | — | BST insertion & traversals | 1 | [Open](ISSUES.md#cs-ds-bst) |
| Binary heaps | Yes | Heap | Max-heap insertion | 1 | — |
| Graph data structures | Yes | Graph | Graph · matrix & list | 1 | — |

## Algorithms (cs-alg)

Subject diagram — Algorithm choice

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Linear & binary search | Yes | — | Binary search | 1 | [Open](ISSUES.md#cs-alg-search) |
| Elementary sorting | Yes | — | Sorting | 8 | [Open](ISSUES.md#cs-alg-sort) |
| Hash tables | Yes | — | Hashing · linear probing | 1 | [Open](ISSUES.md#cs-alg-hash) |
| Divide-and-conquer sorting | Yes | — | Merge sort · merging runs | 2 | [Open](ISSUES.md#cs-alg-dc) |
| Worst-case asymptotic time & space | Yes | Complexity target | — | 9 | [Open](ISSUES.md#cs-alg-complexity) |
| Greedy design | Yes | — | Interval scheduling · greedy | 1 | [Open](ISSUES.md#cs-alg-greedy) |
| Dynamic programming | Yes | — | 0/1 knapsack DP | 2 | [Open](ISSUES.md#cs-alg-dp) |
| Graph traversal & shortest paths | Yes | — | Graph traversal, Weighted shortest paths | 1 | [Open](ISSUES.md#cs-alg-traversal) |
| Minimum spanning trees | Yes | — | Kruskal minimum spanning tree | 1 | [Open](ISSUES.md#cs-alg-mst) |

## Theory of Computation (cs-toc)

Subject diagram — Machine hierarchy

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Regular expressions & finite automata | Yes | Regex | Regex → NFA state sets | 10 | — |
| Regular languages | Yes | — | DFA state trace | 10 | [Open](ISSUES.md#cs-toc-regular) |
| Context-free grammars & pushdown automata | Yes | Pushdown automata | — | 3 | [Open](ISSUES.md#cs-toc-cfg) |
| Regular/CFL pumping lemmas | Yes | — | — | 2 | [Open](ISSUES.md#cs-toc-pumping) |
| Context-free language properties | Yes | — | — | 1 | [Open](ISSUES.md#cs-toc-cfl) |
| Turing machines & undecidability | Yes | Turing machine | — | 1 | [Open](ISSUES.md#cs-toc-tm) |

## Compiler Design (cs-compiler)

Subject diagram — Compiler flow

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Lexical analysis | Yes | Lexical tokens | — | 2 | [Open](ISSUES.md#cs-compiler-lex) |
| Parsing | Yes | Parse tree | Predictive parsing stack | 11 | — |
| Syntax-directed translation | Yes | Semantic attributes | — | 2 | [Open](ISSUES.md#cs-compiler-sdt) |
| Runtime environments | Yes | — | — | 1 | [Open](ISSUES.md#cs-compiler-runtime) |
| Intermediate code generation | Yes | IR | — | 8 | [Open](ISSUES.md#cs-compiler-icg) |
| Local optimization | Yes | Optimized IR | — | 2 | [Open](ISSUES.md#cs-compiler-localopt) |
| Data-flow analysis | Yes | — | — | 1 | [Open](ISSUES.md#cs-compiler-dataflow) |

## Operating Systems (cs-os)

Subject diagram — Virtual translation

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| System calls | Yes | — | — | 2 | [Open](ISSUES.md#cs-os-syscall) |
| Processes, threads & IPC | Yes | — | — | 2 | [Open](ISSUES.md#cs-os-process) |
| Concurrency & synchronization | Yes | — | — | 1 | [Open](ISSUES.md#cs-os-sync) |
| Deadlock | Yes | — | Banker’s safety check | 1 | [Open](ISSUES.md#cs-os-deadlock) |
| CPU scheduling | Yes | — | CPU scheduling | 8 | [Open](ISSUES.md#cs-os-cpu) |
| I/O scheduling | Yes | — | Disk head scheduling | 1 | [Open](ISSUES.md#cs-os-io-scheduling) |
| Memory management & virtual memory | Yes | Page table | Page replacement | 10 | — |
| File systems | Yes | — | — | 1 | [Open](ISSUES.md#cs-os-files) |

## Databases (cs-db)

Subject diagram — Relational query path

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Entity–relationship modelling | Yes | ER model | — | 2 | [Open](ISSUES.md#cs-db-er) |
| Relational algebra & tuple calculus | Yes | Relations | Relational equijoin | 10 | — |
| SQL & integrity constraints | Yes | SQL query | — | 2 | [Open](ISSUES.md#cs-db-sql) |
| Normal forms | Yes | — | Attribute closure & normal forms | 2 | [Open](ISSUES.md#cs-db-normal) |
| File organization & indexing | Yes | Indexes | — | 7 | [Open](ISSUES.md#cs-db-storage) |
| B-tree & B+ tree indexing | Yes | — | — | 1 | [Open](ISSUES.md#cs-db-btrees) |
| Transactions & concurrency | Yes | — | — | 2 | [Open](ISSUES.md#cs-db-transactions) |

## Computer Networks (cs-cn)

Subject diagram — Protocol stack

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Layering principles | Yes | Physical medium | — | 1 | [Open](ISSUES.md#cs-cn-layering) |
| Circuit, packet & virtual-circuit switching; performance | Yes | — | — | 9 | [Open](ISSUES.md#cs-cn-switching) |
| Error detection | Yes | — | CRC modulo-2 division | 2 | [Open](ISSUES.md#cs-cn-errors) |
| Media Access Control & Ethernet | Yes | Link: Ethernet | — | 2 | [Open](ISSUES.md#cs-cn-mac) |
| Distance vector & link state | Yes | — | Distance-vector routing | 2 | [Open](ISSUES.md#cs-cn-routing) |
| IPv4 fragmentation, CIDR & NAT | Yes | Network: IPv4 | IPv4 subnetting | 7 | — |
| TCP flow/congestion control & socket API | Yes | Transport: TCP | — | 2 | [Open](ISSUES.md#cs-cn-tcp) |
| DNS & HTTP | Yes | Application: DNS/HTTP | — | 1 | [Open](ISSUES.md#cs-cn-dns-http) |

## Probability & Statistics (da-prob)

Subject diagram — Inference chain

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Counting, axioms, sample spaces & events | Yes | — | — | 1 | [Open](ISSUES.md#da-prob-count) |
| Conditional probability & Bayes theorem | Yes | — | Bayes theorem | 2 | [Open](ISSUES.md#da-prob-prob) |
| Joint, marginal & conditional distributions | Yes | — | Joint and conditional mass | 1 | [Open](ISSUES.md#da-prob-joint) |
| Conditional expectation & variance | Yes | — | Joint and conditional mass | 2 | [Open](ISSUES.md#da-prob-condmom) |
| Mean, median, mode & standard deviation | Yes | — | Descriptive statistics | 8 | [Open](ISSUES.md#da-prob-stats) |
| Random variables & core distributions | Yes | — | Binomial distribution, Binomial mass and cumulative probability | 10 | [Open](ISSUES.md#da-prob-rv) |
| PMF, PDF & CDF | Yes | — | Binomial mass and cumulative probability, Continuous density and interval area | 1 | [Open](ISSUES.md#da-prob-pmf-pdf) |
| Bernoulli, t, chi-square distributions | Yes | — | — | 2 | [Open](ISSUES.md#da-prob-extra-dist) |
| Central limit theorem & confidence intervals | Yes | Confidence interval/test | — | 1 | [Open](ISSUES.md#da-prob-clt) |
| z, t & chi-square hypothesis tests | Yes | Confidence interval/test | — | 2 | [Open](ISSUES.md#da-prob-tests) |

## Linear Algebra (da-la)

Subject diagram — Linear transformations

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Vector spaces & subspaces | Yes | Column space | Orthogonal projection onto a plane | 9 | — |
| Linear dependence & independence | Yes | — | — | 2 | [Open](ISSUES.md#da-la-dependence) |
| Matrices, determinants & linear systems | Yes | Matrix map | Matrix transform | 7 | — |
| Eigenvalues, eigenvectors & LU decomposition | Yes | — | Symmetric eigenvectors | 2 | [Open](ISSUES.md#da-la-eigen) |
| Projection, orthogonal, idempotent & partitioned matrices | Yes | Projection | Orthogonal projection onto a plane | 1 | — |
| Quadratic forms | Yes | — | Quadratic forms in 3D | 1 | [Open](ISSUES.md#da-la-quadratic) |
| Gaussian elimination | Yes | — | Gaussian elimination | 1 | [Open](ISSUES.md#da-la-gaussian) |
| Singular value decomposition | Yes | SVD | — | 1 | [Open](ISSUES.md#da-la-svd) |

## Calculus & Optimization (da-opt)

Subject diagram — Optimization steps

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Functions of a single variable | Yes | — | — | 2 | [Open](ISSUES.md#da-opt-functions) |
| Limits, continuity & differentiation | Yes | Derivative | Secant to tangent | 7 | — |
| Maxima & minima | Yes | Candidate points | Single-variable optimization | 2 | — |
| Taylor series | Yes | — | Taylor approximation | 2 | [Open](ISSUES.md#da-opt-taylor) |
| Single-variable optimization | Yes | Optimal value | Single-variable optimization | 11 | — |

## Programming, Data Structures & Algorithms (da-ds)

Subject diagram — Algorithm toolkit

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Python programming | Yes | Python | — | 11 | [Open](ISSUES.md#da-ds-python) |
| Stacks & queues | Yes | — | Stack & queue | 1 | [Open](ISSUES.md#da-ds-stacks) |
| Linked lists | Yes | — | Singly linked list operations | 2 | [Open](ISSUES.md#da-ds-linked) |
| Tree fundamentals | Yes | — | BST insertion & traversals | 1 | [Open](ISSUES.md#da-ds-trees) |
| Hash tables | Yes | — | Hashing · linear probing | 2 | [Open](ISSUES.md#da-ds-hash) |
| Linear & binary search | Yes | Search | Binary search | 7 | — |
| Elementary sorting | Yes | Sort | Sorting | 1 | — |
| Divide-and-conquer sorting | Yes | Sort | Merge sort · merging runs | 2 | — |
| Introduction to graph theory | Yes | — | Graph · matrix & list | 2 | [Open](ISSUES.md#da-ds-graph-basic) |
| Graph traversal & shortest paths | Yes | Graph traversal | Graph traversal, Weighted shortest paths | 1 | — |

## Database Management & Warehousing (da-db)

Subject diagram — Warehouse flow

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Entity–relationship modelling | Yes | — | — | 2 | [Open](ISSUES.md#da-db-er) |
| Relational algebra & tuple calculus | Yes | — | Relational equijoin | 1 | [Open](ISSUES.md#da-db-rel) |
| SQL & integrity constraints | Yes | — | — | 2 | [Open](ISSUES.md#da-db-sql) |
| Normal forms | Yes | — | Attribute closure & normal forms | 2 | [Open](ISSUES.md#da-db-normal) |
| File organization & indexing | Yes | — | — | 2 | [Open](ISSUES.md#da-db-storage) |
| Data types & data transformation | Yes | — | — | 10 | [Open](ISSUES.md#da-db-types) |
| Warehouse schemas & multidimensional modelling | Yes | Fact table | — | 8 | [Open](ISSUES.md#da-db-warehouse) |
| Concept hierarchies, measures & computations | Yes | OLAP rollup | — | 1 | [Open](ISSUES.md#da-db-hierarchies) |

## Machine Learning (da-ml)

Subject diagram — ML workflow

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Regression & classification | Yes | — | — | 1 | [Open](ISSUES.md#da-ml-supervised) |
| Simple, multiple linear & ridge regression | Yes | — | Gradient descent | 9 | [Open](ISSUES.md#da-ml-linear) |
| Logistic regression | Yes | — | Logistic classification | 1 | [Open](ISSUES.md#da-ml-logistic) |
| k-nearest neighbors | Yes | — | K-nearest neighbors | 2 | [Open](ISSUES.md#da-ml-knn) |
| Naive Bayes classifier | Yes | — | Naive Bayes classifier | 2 | [Open](ISSUES.md#da-ml-bayes) |
| Linear discriminant analysis | Yes | — | — | 2 | [Open](ISSUES.md#da-ml-lda) |
| Support vector machine | Yes | — | SVM margin geometry | 2 | [Open](ISSUES.md#da-ml-svm) |
| Decision trees | Yes | — | Decision-tree split | 2 | [Open](ISSUES.md#da-ml-trees) |
| Bias–variance & cross-validation | Yes | Validate | K-fold validation | 8 | — |
| Multilayer perceptron & feed-forward neural network | Yes | — | Neural feed-forward | 1 | [Open](ISSUES.md#da-ml-nets) |
| k-means & k-medoids | Yes | — | K-means clustering | 2 | [Open](ISSUES.md#da-ml-kmeans) |
| Hierarchical clustering | Yes | — | Hierarchical clustering | 2 | [Open](ISSUES.md#da-ml-hierarchical) |
| Dimensionality reduction & PCA | Yes | — | Principal components | 1 | [Open](ISSUES.md#da-ml-pca) |

## Artificial Intelligence (da-ai)

Subject diagram — Probabilistic network

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Uninformed search | Yes | — | — | 10 | [Open](ISSUES.md#da-ai-uninformed) |
| Informed search | Yes | — | A* informed search | 8 | [Open](ISSUES.md#da-ai-informed) |
| Adversarial search | Yes | — | Minimax game tree | 1 | [Open](ISSUES.md#da-ai-adversarial) |
| Propositional & predicate logic | Yes | — | — | 2 | [Open](ISSUES.md#da-ai-logic) |
| Conditional independence representation | Yes | Wet grass | — | 2 | [Open](ISSUES.md#da-ai-independence) |
| Exact inference by variable elimination | Yes | — | — | 1 | [Open](ISSUES.md#da-ai-elimination) |
| Approximate inference by sampling | Yes | — | — | 1 | [Open](ISSUES.md#da-ai-sampling) |

## General Aptitude (ga)

Subject diagram — Aptitude practice

| Topic | Note | Diagram node | Visual Lab | Questions | Draft |
| --- | --- | --- | --- | ---: | --- |
| Grammar: tense, articles & parts of speech | Yes | — | — | 3 | [Open](ISSUES.md#ga-grammar) |
| Vocabulary, idioms & phrases | Yes | — | — | 3 | [Open](ISSUES.md#ga-vocabulary) |
| Reading comprehension & narrative sequencing | Yes | — | — | 3 | [Open](ISSUES.md#ga-reading) |
| Data interpretation: charts, plots, maps & tables | Yes | — | Read a bar chart | 3 | [Open](ISSUES.md#ga-interpret) |
| Ratios, percentages, exponents, logarithms & series | Yes | — | Successive percentages | 15 | [Open](ISSUES.md#ga-numbers) |
| Permutations & combinations | Yes | — | — | 3 | [Open](ISSUES.md#ga-counting) |
| Mensuration & geometry | Yes | — | Area and height | 3 | [Open](ISSUES.md#ga-geometry) |
| Elementary statistics & probability | Yes | — | Read a bar chart | 3 | [Open](ISSUES.md#ga-statistics) |
| Deduction, induction, analogy & numerical relations | Yes | — | — | 3 | [Open](ISSUES.md#ga-reasoning) |
| Spatial aptitude: transformations, assembly, folding & cutting | Yes | — | Spatial transformations | 6 | [Open](ISSUES.md#ga-spatial) |
