# GATE Helper syllabus register

[Gap analysis](CONTENT_GAP_ANALYSIS.md) · [Lesson standard](LESSON_STANDARD.md) · [Visual catalog](VISUALIZATION_CATALOG.md) · [Verification](CONTENT_VERIFICATION.md)

Start here to answer “Where do we teach this?” Use the other four documents to decide what to improve and how to verify it. Snapshot of main at bd8baa8, 27 December 2026. Documentation only.

## Authority and counting

[Official GATE 2027 syllabus index](https://gate2027.iitm.ac.in/exam_papers_and_syllabus) · [CS PDF](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf) · [DA PDF](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf) · [GA PDF](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf)

The exam PDFs define scope. The headings below map the ten CS and seven DA sections in order. The app groups four GA sections under one subject. GA grammar through reading cover verbal skills, interpret through statistics cover quantitative skills, reasoning covers analytical skills and spatial covers spatial skills. Recheck each future year before adopting changes. Exclude R25 and unrelated system design electives.

The app has 81 CS, 61 DA and 10 GA placements. The 21 cross-paper pairs give 131 distinct progress keys. Neither number counts every learning objective. The reported 172 remains unverified. Reconcile by comparing IDs and grouping boundaries before adding content.

## How to extend the register

Treat each row as a parent. Split it into independently testable objectives. For each child record a stable local slug, source year and section, learner action, prerequisite, lesson anchor and review state. Mark optional background as enrichment. Preserve the parent ID even if its title changes. Do not create new progress keys from this document.

| Parent | Proposed child | Learner action |
|---|---|---|
| cs-math/sets | set-operations | Shade a difference and explain which elements survive |
| cs-math/sets | relation-properties | Give a counterexample to symmetry |
| cs-math/sets | function-inverse | Decide when a two-sided inverse exists |
| da-prob/count | sample-space | Enumerate equally likely outcomes before counting an event |
| da-prob/count | disjoint-vs-independent | Use an intersection to distinguish the two rules |

These are editorial decompositions, not official section names. Verify each syllabus phrase in both directions. One parent may need many children. A counterpart is a navigation link, never permission to reuse a paper's assessment automatically.

## Application inventory

The titles come from dist/data/syllabus.js. A dash means no explicit counterpart. This inventory identifies where to review content. It does not certify the teaching or the completeness of each subtopic.

## CS · Computer Science and Information Technology

### Section 1 · Engineering Mathematics

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-math/logic | Propositional & predicate logic | da-ai/logic |
| cs-math/sets | Sets, relations & functions | — |
| cs-math/orders | Partial orders & lattices | — |
| cs-math/groups | Monoids & groups | — |
| cs-math/graph-theory | Connectivity, matching & colouring | — |
| cs-math/combinatorics | Combinatorial counting | — |
| cs-math/recurrences | Recurrences & generating functions | — |
| cs-math/matrices | Matrices, determinants & linear systems | da-la/matrices |
| cs-math/eigen | Eigenvalues, eigenvectors & LU decomposition | da-la/eigen |
| cs-math/limits | Limits, continuity & differentiation | da-opt/limits |
| cs-math/extrema | Maxima & minima | da-opt/extrema |
| cs-math/mvt | Mean value theorem & integration | — |
| cs-math/prob | Conditional probability & Bayes theorem | da-prob/prob |
| cs-math/rv | Random variables & core distributions | da-prob/rv |
| cs-math/stats | Mean, median, mode & standard deviation | da-prob/stats |

### Section 2 · Digital Logic

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-dl/boolean | Boolean algebra & algebraic reduction | — |
| cs-dl/kmap | Karnaugh maps & tabular minimization | — |
| cs-dl/comb | Combinational circuit design | — |
| cs-dl/seq | Sequential circuit design | — |
| cs-dl/numbers | Fixed/floating-point representation & arithmetic | — |

### Section 3 · Computer Organization & Architecture

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-coa/isa | Instruction sets & addressing | — |
| cs-coa/alu | ALU design | — |
| cs-coa/control | Hardwired & microprogrammed control | — |
| cs-coa/memory | Memory interfacing, hierarchy & performance | — |
| cs-coa/cache | Cache memory mapping | — |
| cs-coa/io | Interrupts & DMA | — |
| cs-coa/pipeline | Pipeline stages & hazards | — |

### Section 4 · Programming & Data Structures

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-ds/c | C programming | — |
| cs-ds/recursion | Recursion | — |
| cs-ds/arrays | Arrays | — |
| cs-ds/stacks | Stacks & queues | da-ds/stacks |
| cs-ds/linked | Linked lists | da-ds/linked |
| cs-ds/trees | Tree fundamentals | da-ds/trees |
| cs-ds/bst | Binary search trees | — |
| cs-ds/heap | Binary heaps | — |
| cs-ds/graphs | Graph data structures | — |

### Section 5 · Algorithms

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-alg/search | Linear & binary search | da-ds/search |
| cs-alg/sort | Elementary sorting | da-ds/sort |
| cs-alg/hash | Hash tables | da-ds/hash |
| cs-alg/dc | Divide-and-conquer sorting | da-ds/dc |
| cs-alg/complexity | Worst-case asymptotic time & space | — |
| cs-alg/greedy | Greedy design | — |
| cs-alg/dp | Dynamic programming | — |
| cs-alg/traversal | Graph traversal & shortest paths | da-ds/traversal |
| cs-alg/mst | Minimum spanning trees | — |

### Section 6 · Theory of Computation

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-toc/regex | Regular expressions & finite automata | — |
| cs-toc/regular | Regular languages | — |
| cs-toc/cfg | Context-free grammars & pushdown automata | — |
| cs-toc/pumping | Regular/CFL pumping lemmas | — |
| cs-toc/cfl | Context-free language properties | — |
| cs-toc/tm | Turing machines & undecidability | — |

### Section 7 · Compiler Design

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-compiler/lex | Lexical analysis | — |
| cs-compiler/parse | Parsing | — |
| cs-compiler/sdt | Syntax-directed translation | — |
| cs-compiler/runtime | Runtime environments | — |
| cs-compiler/icg | Intermediate code generation | — |
| cs-compiler/localopt | Local optimization | — |
| cs-compiler/dataflow | Data-flow analysis | — |

### Section 8 · Operating Systems

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-os/syscall | System calls | — |
| cs-os/process | Processes, threads & IPC | — |
| cs-os/sync | Concurrency & synchronization | — |
| cs-os/deadlock | Deadlock | — |
| cs-os/cpu | CPU scheduling | — |
| cs-os/io-scheduling | I/O scheduling | — |
| cs-os/memory | Memory management & virtual memory | — |
| cs-os/files | File systems | — |

### Section 9 · Databases

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-db/er | Entity–relationship modelling | da-db/er |
| cs-db/rel | Relational algebra & tuple calculus | da-db/rel |
| cs-db/sql | SQL & integrity constraints | da-db/sql |
| cs-db/normal | Normal forms | da-db/normal |
| cs-db/storage | File organization & indexing | da-db/storage |
| cs-db/btrees | B-tree & B+ tree indexing | — |
| cs-db/transactions | Transactions & concurrency | — |

### Section 10 · Computer Networks

| Placement | Current topic | Counterpart |
|---|---|---|
| cs-cn/layering | Layering principles | — |
| cs-cn/switching | Circuit, packet & virtual-circuit switching; performance | — |
| cs-cn/errors | Error detection | — |
| cs-cn/mac | Media Access Control & Ethernet | — |
| cs-cn/routing | Distance vector & link state | — |
| cs-cn/ipv4 | IPv4 fragmentation, CIDR & NAT | — |
| cs-cn/tcp | TCP flow/congestion control & socket API | — |
| cs-cn/dns-http | DNS & HTTP | — |

## DA · Data Science and Artificial Intelligence

### Section 1 · Probability & Statistics

| Placement | Current topic | Counterpart |
|---|---|---|
| da-prob/count | Counting, axioms, sample spaces & events | — |
| da-prob/prob | Conditional probability & Bayes theorem | cs-math/prob |
| da-prob/joint | Joint, marginal & conditional distributions | — |
| da-prob/condmom | Conditional expectation & variance | — |
| da-prob/stats | Mean, median, mode & standard deviation | cs-math/stats |
| da-prob/rv | Random variables & core distributions | cs-math/rv |
| da-prob/pmf-pdf | PMF, PDF & CDF | — |
| da-prob/extra-dist | Bernoulli, t, chi-square distributions | — |
| da-prob/clt | Central limit theorem & confidence intervals | — |
| da-prob/tests | z, t & chi-square hypothesis tests | — |

### Section 2 · Linear Algebra

| Placement | Current topic | Counterpart |
|---|---|---|
| da-la/spaces | Vector spaces & subspaces | — |
| da-la/dependence | Linear dependence & independence | — |
| da-la/matrices | Matrices, determinants & linear systems | cs-math/matrices |
| da-la/eigen | Eigenvalues, eigenvectors & LU decomposition | cs-math/eigen |
| da-la/special | Projection, orthogonal, idempotent & partitioned matrices | — |
| da-la/quadratic | Quadratic forms | — |
| da-la/gaussian | Gaussian elimination | — |
| da-la/svd | Singular value decomposition | — |

### Section 3 · Calculus & Optimization

| Placement | Current topic | Counterpart |
|---|---|---|
| da-opt/functions | Functions of a single variable | — |
| da-opt/limits | Limits, continuity & differentiation | cs-math/limits |
| da-opt/extrema | Maxima & minima | cs-math/extrema |
| da-opt/taylor | Taylor series | — |
| da-opt/optimize | Single-variable optimization | — |

### Section 4 · Programming, Data Structures & Algorithms

| Placement | Current topic | Counterpart |
|---|---|---|
| da-ds/python | Python programming | — |
| da-ds/stacks | Stacks & queues | cs-ds/stacks |
| da-ds/linked | Linked lists | cs-ds/linked |
| da-ds/trees | Tree fundamentals | cs-ds/trees |
| da-ds/hash | Hash tables | cs-alg/hash |
| da-ds/search | Linear & binary search | cs-alg/search |
| da-ds/sort | Elementary sorting | cs-alg/sort |
| da-ds/dc | Divide-and-conquer sorting | cs-alg/dc |
| da-ds/graph-basic | Introduction to graph theory | — |
| da-ds/traversal | Graph traversal & shortest paths | cs-alg/traversal |

### Section 5 · Database Management & Warehousing

| Placement | Current topic | Counterpart |
|---|---|---|
| da-db/er | Entity–relationship modelling | cs-db/er |
| da-db/rel | Relational algebra & tuple calculus | cs-db/rel |
| da-db/sql | SQL & integrity constraints | cs-db/sql |
| da-db/normal | Normal forms | cs-db/normal |
| da-db/storage | File organization & indexing | cs-db/storage |
| da-db/types | Data types & data transformation | — |
| da-db/warehouse | Warehouse schemas & multidimensional modelling | — |
| da-db/hierarchies | Concept hierarchies, measures & computations | — |

### Section 6 · Machine Learning

| Placement | Current topic | Counterpart |
|---|---|---|
| da-ml/supervised | Regression & classification | — |
| da-ml/linear | Simple, multiple linear & ridge regression | — |
| da-ml/logistic | Logistic regression | — |
| da-ml/knn | k-nearest neighbors | — |
| da-ml/bayes | Naive Bayes classifier | — |
| da-ml/lda | Linear discriminant analysis | — |
| da-ml/svm | Support vector machine | — |
| da-ml/trees | Decision trees | — |
| da-ml/validation | Bias–variance & cross-validation | — |
| da-ml/nets | Multilayer perceptron & feed-forward neural network | — |
| da-ml/kmeans | k-means & k-medoids | — |
| da-ml/hierarchical | Hierarchical clustering | — |
| da-ml/pca | Dimensionality reduction & PCA | — |

### Section 7 · Artificial Intelligence

| Placement | Current topic | Counterpart |
|---|---|---|
| da-ai/uninformed | Uninformed search | — |
| da-ai/informed | Informed search | — |
| da-ai/adversarial | Adversarial search | — |
| da-ai/logic | Propositional & predicate logic | cs-math/logic |
| da-ai/independence | Conditional independence representation | — |
| da-ai/elimination | Exact inference by variable elimination | — |
| da-ai/sampling | Approximate inference by sampling | — |

## GA · General Aptitude

### Sections 1–4 · General Aptitude

| Placement | Current topic | Counterpart |
|---|---|---|
| ga/grammar | Grammar: tense, articles & parts of speech | — |
| ga/vocabulary | Vocabulary, idioms & phrases | — |
| ga/reading | Reading comprehension & narrative sequencing | — |
| ga/interpret | Data interpretation: charts, plots, maps & tables | — |
| ga/numbers | Ratios, percentages, exponents, logarithms & series | — |
| ga/counting | Permutations & combinations | — |
| ga/geometry | Mensuration & geometry | — |
| ga/statistics | Elementary statistics & probability | — |
| ga/reasoning | Deduction, induction, analogy & numerical relations | — |
| ga/spatial | Spatial aptitude: transformations, assembly, folding & cutting | — |
