Historical material. Use the root README.md for current v4 instructions.

# GATE Helper — syllabus baseline audit

**Reviewed:** 21 December 2026 (India time)  
**Baseline:** official GATE 2027, organizing institute Indian Institute of Technology Madras.  
**Future target years 2028–2030:** provisional; the application does not assert future syllabi or patterns.

## Primary sources

- [Official 2027 exam papers and syllabus index](https://gate2027.iitm.ac.in/exam_papers_and_syllabus) — explicitly announces a revised syllabus and links each paper PDF.
- [CS syllabus](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf) — 2 pages, ten sections.
- [DA syllabus](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf) — 1 page, seven sections.
- [General Aptitude syllabus](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf) — 1 page, four categories.
- [Question paper pattern](https://gate2027.iitm.ac.in/question_paper_pattern) — CBT, English, 180 minutes, 65 questions, 100 marks; 10 GA questions for 15 marks, 55 paper questions for 85 marks. For CS, engineering mathematics is 13 marks and other CS topics 72; for DA, subject marks are 85 without separate engineering-math allotment. A wrong one-mark MCQ costs 1/3, wrong two-mark MCQ costs 2/3. MSQ/NAT have no penalty; MSQ has no partial credit.

All five links were retrieved via web search/open/click against the official index on the review date.

## Coverage traceability

Syllabus.js has 18 subject records, 152 topic records, 189 original compact study notes and 18 conceptual diagrams. Topic groups intentionally combine closely related terms rather than reproduce official text.

| Official section | Local subject ID | Explicit topic groups |
|---|---|---|
| CS 1 Engineering mathematics | cs-math | Logic, sets, relations, functions, partial orders, lattices, monoids/groups, connectivity/matching/colouring, counting, recurrence/generating functions, matrices/determinants/systems, eigen/LU, limits/derivatives/extrema, mean value/integration, conditional probability/Bayes, standard distributions, descriptive statistics |
| CS 2 Digital logic | cs-dl | Algebra, K-maps and tabular method, combinational/sequential circuits, fixed/floating arithmetic |
| CS 3 COA | cs-coa | ISA and modes, ALU, hardwired/microprogrammed control, interfacing/hierarchy/performance, cache mapping, interrupts/DMA, pipeline/hazards |
| CS 4 Programming/data structures | cs-ds | C, recursion, arrays, stacks/queues, lists, trees, BST, heaps, graphs |
| CS 5 Algorithms | cs-alg | Search, sort, hashing, divide/conquer, worst-case time/space, greedy, DP, traversal, shortest paths, MST |
| CS 6 TOC | cs-toc | Regex, automata, regular languages, CFG/PDA, pumping, CFLs, Turing machines, undecidability |
| CS 7 Compiler design | cs-compiler | Lexing, parsing, syntax-directed translation, runtime, IR, local optimization, three listed dataflow analyses |
| CS 8 OS | cs-os | System calls, processes/threads, IPC, concurrency/sync, deadlock, CPU/I/O scheduling, memory/virtual memory, file systems |
| CS 9 Databases | cs-db | ER, relational algebra/calculus, SQL, integrity, normal forms, files/indexes, B/B+ trees, transactions/concurrency |
| CS 10 CN | cs-cn | Layers, switching/performance, error detection, MAC/Ethernet, routing, IPv4 fragmentation/CIDR/NAT, TCP flow/congestion and sockets, DNS/HTTP |
| DA 1 Probability/statistics | da-prob | Counting/events/axioms, conditioning/Bayes, joint and marginal, moments/correlation/covariance, descriptive stats, distributions, PMF/PDF/CDF, CLT/CI and z/t/chi-square tests |
| DA 2 Linear algebra | da-la | Vector spaces/subspaces, dependence, rank/nullity, matrices/systems/determinants, eigen/LU, projection/orthogonal/idempotent/block matrices, quadratic forms, elimination, SVD |
| DA 3 Calculus/optimization | da-opt | Single-variable functions, limits/continuity/derivatives, Taylor series, maxima/minima, optimization |
| DA 4 Python and algorithms | da-ds | Python, stacks/queues/lists/trees/hash, linear/binary search, selection/bubble/insertion/merge/quick sort, graph theory, traversal and paths |
| DA 5 Data management/warehousing | da-db | ER/relational/calculus/SQL, integrity and normal forms, file/indexes, datatypes, normalization/discretization/sampling/compression, warehouse schemas, hierarchies and measures |
| DA 6 ML | da-ml | Regression/classification, linear/multiple/ridge/logistic, KNN, naive Bayes, LDA, SVM, trees, bias/variance/CV/LOO, MLP/feedforward, k-means/medoid, hierarchical top-down/bottom-up/single/other linkages, PCA |
| DA 7 AI | da-ai | Uninformed/informed/adversarial search, propositional/predicate logic, conditional independence representation, variable elimination, sampling |
| GA 1 Verbal | ga | Grammar, parts of speech, vocabulary/idioms, reading, sequencing |
| GA 2 Quantitative | ga | Charts, plots, maps, tables, ratios/percentages, powers/logs/series, counting, geometry/mensuration, basic statistics/probability |
| GA 3 Analytical | ga | Deduction/induction, analogy, numerical relations and reasoning |
| GA 4 Spatial | ga | Transformation, assembly, folding/cutting, two-/three-dimensional patterns |

## Updates and limitations

- The official 2027 CS COA listing no longer explicitly mentions magnetic disk/secondary storage; the CN listing explicitly names TCP, sockets, DNS and HTTP, not ARP/ICMP/DHCP/SMTP/FTP/UDP. This is a check of the current document, not a validated line-by-line diff from the 2026 PDF. Concepts not named may provide context; absence should not be equated with a claim of guaranteed absence from any future question.
- The official DA PDF includes KNN, Naive Bayes, LDA, ridge regression, leave-one-out validation, k-medoid and variable elimination; all are included.
- Source-specific syllabus words are paraphrased. Revision notes, examples, and diagram topology are original educational content, not official wording or exams. These are concise starter sheets rather than exhaustive derivations.
- Shared progress keys apply to comparable common topic groups only. CS-specific C, DA-specific Python, specialized subjects and partial topic overlap retain separate identities.
- No historical subject-weightage numbers were invented; detailed trend analysis requires verified historical question-level classification.
- No future syllabus was verified; use editable version panel to incorporate future official changes.
