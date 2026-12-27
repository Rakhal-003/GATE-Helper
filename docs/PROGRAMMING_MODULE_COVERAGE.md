# Programming and algorithms module coverage — GATE Helper

## Scope and sources

Official baseline: user-uploaded GATE 2027 CS syllabus §§4–5 and DA syllabus §4. [Official syllabus listing](https://gate2027.iitm.ac.in/exam_papers_and_syllabus). No R25 content. No fixed subject mark allocation is assumed. Future GATE years require a syllabus comparison.

Reference pointers: uploaded K&R, C Complete Reference, Weiss, CLRS, Goodrich/Tamassia/Goldwasser and Lutz volumes, plus [C language reference](https://en.cppreference.com/c/language/pointer), [Python 3.12 tutorial](https://docs.python.org/3.12/tutorial/), and [MIT 6.006](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/). Explanations, examples, diagrams and exercises are original; uploaded books/PYQ PDFs are not bundled. Page-level source provenance and independent educator review are pending.

| Module | Tracker entries | Chapters |
|---|---:|---:|
| CS Programming & Data Structures | 10 | 24 |
| CS Algorithms | 10 | 28 |
| DA Programming, Data Structures & Algorithms | 14 | 28 |

**Total:** 34 tracker lessons, 80 focused chapters, 52 C and 28 Python complete examples, 160 additional practice questions. Each chapter includes a separate original solved exam-style prompt.

## Inventory

### CS Programming & Data Structures

- **Programming in C** (7 chapters) — `cs-ds/c/programming-in-c`
  - From source code to variables, types and input/output
  - Operators, precedence, conversions and undefined behavior
  - Conditions, loops and loop invariants
  - Functions, argument passing, scope and lifetime
  - Pointers, arrays and strings: object identity and address arithmetic
  - Structures, unions and representation
  - Dynamic allocation and safe ownership
- **Recursion and call-stack reasoning** (2 chapters) — `cs-ds/recursion/recursion`
  - Base case, progress and stack frames
  - Branching recursion and recursive execution order
- **Arrays and array algorithms** (2 chapters) — `cs-ds/arrays/arrays`
  - Contiguous storage, insertion, deletion and prefix sums
  - Matrices, row-major mapping and transposition
- **Stacks: last in, first out** (2 chapters) — `cs-ds/stacks/stacks`
  - Stack ADT, array implementation and valid operation sequences
  - Balanced delimiters and postfix expression evaluation
- **Queues: first in, first out** (1 chapters) — `cs-ds/stacks/queues`
  - Circular queue, front/rear invariants and wrap-around
- **Linked lists: nodes and references** (2 chapters) — `cs-ds/linked/linked-lists`
  - Singly linked list, head changes, insertion and deletion
  - Iterative reversal and detecting a cycle
- **Trees and binary tree traversal** (2 chapters) — `cs-ds/trees/trees`
  - Tree terminology, binary tree categories and structural equations
  - Preorder, inorder, postorder and level order
- **Binary search trees** (2 chapters) — `cs-ds/bst/binary-search-trees`
  - The BST invariant and search/insert mechanics
  - BST deletion and successor/predecessor
- **Binary heaps and priority queues** (2 chapters) — `cs-ds/heap/binary-heaps`
  - Heap representation, insertion and extraction
  - Linear-time heap construction and heapsort connection
- **Graph data structures** (2 chapters) — `cs-ds/graphs/graphs`
  - Vertices, edges, degrees, paths and representations
  - Graph reachability, traversal foundation and components

### CS Algorithms

- **Searching: finding a key and proving it is absent** (2 chapters) — `cs-alg/search/searching`
  - Linear search
  - Binary search
- **Sorting: algorithms, invariants and comparisons** (7 chapters) — `cs-alg/sort/sorting`
  - Selection sort
  - Bubble sort
  - Insertion sort
  - Merge sort
  - Quicksort: partition before recursion
  - Heap sort
  - Stability, lower bounds and counting sort
- **Hashing: mapping keys into buckets** (2 chapters) — `cs-alg/hash/hashing`
  - Hash functions and separate chaining
  - Open addressing, probing and deletion
- **Complexity: exact operations and asymptotic bounds** (2 chapters) — `cs-alg/complexity/asymptotic-time-and-space-complexity`
  - Big-O, Ω, Θ and counting nested loops
  - Recurrences, recursion trees and Master theorem
- **Greedy design: prove local choices** (2 chapters) — `cs-alg/greedy/greedy-technique`
  - Activity selection and exchange arguments
  - Huffman coding and greedy counterexamples
- **Dynamic programming: states and optimal substructure** (4 chapters) — `cs-alg/dp/dynamic-programming`
  - 0/1 knapsack
  - Longest common subsequence (LCS)
  - Matrix chain multiplication
  - Minimum coins and overlapping subproblems
- **Divide and conquer: split, solve, combine** (1 chapters) — `cs-alg/dc/divide-and-conquer`
  - Divide-and-conquer framework with inversion counting
- **Graph traversals and topological ordering** (3 chapters) — `cs-alg/traversal/graph-traversals`
  - Breadth-first search
  - Depth-first search
  - Topological sort: dependencies and directed cycles
- **Minimum spanning trees: safe edges** (2 chapters) — `cs-alg/mst/minimum-spanning-trees`
  - Kruskal and the cut property
  - Prim: grow one tree
- **Shortest paths: relaxation and algorithm choice** (3 chapters) — `cs-alg/traversal/shortest-paths`
  - Dijkstra: nonnegative single-source shortest paths
  - Bellman–Ford: negative edges and cycle detection
  - Floyd–Warshall: all-pairs dynamic programming

### DA Programming, Data Structures & Algorithms

- **Programming in Python** (7 chapters) — `da-ds/python/programming-in-python`
  - Values, variables, types and expressions
  - Boolean logic and control flow
  - Functions, scope and recursive calls
  - Sequences: lists, strings and tuples
  - Dictionaries, sets and hashability
  - References, aliasing and shallow copies
  - Classes and linked objects
- **Stacks: last in, first out** (1 chapters) — `da-ds/stacks/stacks`
  - Stack operations and balanced delimiters
- **Queues: first in, first out** (1 chapters) — `da-ds/stacks/queues`
  - FIFO and deque operations
- **Linked lists** (1 chapters) — `da-ds/linked/linked-lists`
  - Insertion, deletion and reversal
- **Trees and binary search trees** (2 chapters) — `da-ds/trees/trees`
  - Tree terms and traversal orders
  - BST ordering, search and insertion
- **Hash tables** (2 chapters) — `da-ds/hash/hash-tables`
  - Hashing and separate chaining
  - Open addressing and linear probing
- **Linear and binary search** (2 chapters) — `da-ds/search/linear-and-binary-search`
  - Linear search: a sequential scan
  - Binary search: halving a sorted range
- **Elementary sorting** (3 chapters) — `da-ds/sort/selection-bubble-and-insertion-sort`
  - Selection sort: select the next smallest item
  - Bubble sort: exchange adjacent inversions
  - Insertion sort: grow a sorted prefix
- **Divide and conquer** (1 chapters) — `da-ds/dc/divide-and-conquer`
  - Divide, solve, combine and recurrence analysis
- **Mergesort** (1 chapters) — `da-ds/dc/mergesort`
  - Mergesort: sort both halves then merge
- **Quicksort** (1 chapters) — `da-ds/dc/quicksort`
  - Lomuto partition and recursive sorting
- **Introduction to graph theory** (1 chapters) — `da-ds/graph-basic/introduction-to-graph-theory`
  - Vertices, edges and graph representations
- **Graph traversals** (2 chapters) — `da-ds/traversal/graph-traversals`
  - Breadth-first search (BFS)
  - Depth-first search (DFS)
- **Shortest path algorithms** (3 chapters) — `da-ds/traversal/shortest-path-algorithms`
  - Dijkstra: nonnegative single-source paths
  - Bellman–Ford: paths with negative edges
  - Floyd–Warshall: all-pairs shortest paths

## Study Library and runtime

- Existing theme and shell retained. Subject and quick-revision notes are collapsible; dedicated programming topics display only the selected chapter with previous/next and a chapter chooser. Explanation, algorithm, diagram, interactive trace, complete source, output, efficiency, exam and practice are separated.
- Copyable examples are self-contained. Related Coding Studio lessons open in the paper language without overwriting saved code; the existing 39 Studio lessons and trace engine are reused. No new dependencies or storage keys.
- All 34 topic IDs and data scripts are included in the versioned offline shell. Python execution still requires Pyodide availability; static reading does not.
- The 65 mathematics lessons and two DA AI logic drafts remain. Another 138 tracker entries remain outside the detailed mathematics/programming/AI pilot scope.

## Verification

- `npm test`: **111/111 passed**, no failures. This includes the exact 34 tracker IDs and execution of all 80 new complete programs against their expected stdout (52 C worker, 28 Python tracer under CPython 3.12). The writing agents also compiled the 52 C examples with GCC C17 and independently executed the Python examples.
- `node scripts/coverage.mjs --check`: passed. Existing Practice Arena coverage still reports 27 parent rows without questions and 146 draft issues; the new original questions live in the Study Library.
- `python tests/browser.py`: passed after correcting test-state isolation (restore the Studio language after testing the DA link). Chromium 158, zero axe violations in the route/width scans, eight full math expansion scans, and six representative programming reader scans at 320 CSS px in the light/dark themes. Chapter selection, trace controls, revealable solutions, correct Studio language and offline reading passed.
- `python tests/programming_browser.py`: passed all 80 chapters in each theme (160 chapter/theme combinations) at 320 CSS px; each displayed a diagram, code, trace, and exam section, without horizontal page overflow. This was a rendering sweep, not an independent axe audit of every chapter.
- `python tests/update_flow.py chrome`: passed, including the manual update notification, offline script refresh, saved drafts, and navigation.
- Graphify local refresh: 381 nodes, 634 edges; verified core modules present; index not published.
- `git diff --check`: passed. No extra runtime dependencies. The three programming data files total 203,323 bytes uncompressed.
- Browser Pyodide warm execution, independent educator checks, real devices and non-Chromium browsers remain untested.

## Open follow-ups

Independent subject-matter review, official year/session/question/answer-key verification for actual PYQs, real device and alternate browser testing, learner trials, and deeper question variants. Passing code examples validates these inputs and output, not all possible implementations or mastery. No deployment.
