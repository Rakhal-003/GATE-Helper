# GATE Helper — Data Science & AI syllabus coverage

Baseline: official GATE 2027 DA syllabus, IIT Madras. Full tracker-level **learning drafts**, not independent academic certification. College R25 is outside this scope; a future GATE syllabus must be rechecked when published.

## Scope and exact inventory

[CONTENT_TRACKER.csv](CONTENT_TRACKER.csv) is the child-concept inventory. Prior CS, GA and DA mathematics/programming/logic modules remain intact. This update covers the remaining 42 DA entries, not a duplicate of CS material.

| DA subject | Tracker concepts | Before | After |
|---|---:|---:|---:|
| Probability and Statistics | 18 | 18 | 18 |
| Linear Algebra | 15 | 15 | 15 |
| Calculus and Optimization | 5 | 5 | 5 |
| Python Programming, Data Structures and Algorithms | 14 | 14 | 14 |
| Database Management and Warehousing | 17 | 0 | 17 |
| Machine Learning | 18 | 0 | 18 |
| Artificial Intelligence | 9 | 2 | 9 |
| **DA technical subtotal** | **96** | **54** | **96** |
| Common General Aptitude (already implemented) | 21 | 21 | 21 |
| **DA + GA** | **117** | **75** | **117** |

Across the project, the verified mapped inventory is 122 CS + 96 DA + 21 shared GA = 239 unique concept IDs.

## Official syllabus mapping

The uploaded `DA_GATE2027_Syllabus(1).pdf` and [official DA syllabus PDF](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf) were checked. The formal scope of sections 1–7 is mapped in the tracker. General Aptitude is shared, as specified by the [official GA PDF](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf).

| Section | Study Library subject | Scope |
|---|---|---|
| 1 | Probability and Statistics | Counting, probability models/relationships, conditional moments, descriptive statistics, distributions (discrete and continuous), CDF/PDF, central limit theorem, confidence intervals and hypothesis tests |
| 2 | Linear Algebra | Spaces, basis and dependence, matrix types, quadratic forms, systems and elimination, eigensystems, determinant/rank/nullity, projections, LU and SVD |
| 3 | Calculus and Optimization | Single-variable functions, limits and continuity, derivatives, Taylor series, extrema and optimization |
| 4 | Python Programming, Data Structures and Algorithms | Python, stacks/queues, linked lists, trees, hash tables, searching, elementary sorting, merge/quicksort, graph traversal and shortest paths |
| 5 | Database Management and Warehousing | ER/relational model, algebra/calculus, SQL, constraints, normal forms, storage/indexing, data types and transformations, sampling, compression, dimensional modelling, hierarchies and measures |
| 6 | Machine Learning | Supervised regression/classification, OLS/ridge/logistic, kNN, naive Bayes, LDA, SVM, trees, bias–variance, model validation, MLP/feed-forward, unsupervised clustering, linkage, PCA |
| 7 | Artificial Intelligence | Informed/uninformed/adversarial search, existing propositional/predicate logic lessons, uncertainty, conditional independence, exact variable elimination and approximate sampling |

Each new module uses the existing chapter reader with explanatory paragraphs, an algorithm or reasoning procedure, a labeled offline diagram, a step table, key formula meanings, worked original GATE-style problems and independent exercises. Python code is included only where it improves understanding. SQL is presented as teaching queries, not as a new embedded SQL engine. The original C lessons and all existing DA Python lessons remain unchanged.

## New learning material

| Module | New chapters | Formula/property entries | Solved original questions | Independent practice | Python examples |
|---|---:|---:|---:|---:|---:|
| Database Management and Warehousing | 27 | 47 | 27 | 54 | 3 |
| Machine Learning | 26 | 86 | 26 | 73 | 4 |
| Artificial Intelligence | 14 | 42 | 14 | 31 | 2 |
| **Total** | **67** | **175** | **67** | **158** | **9** |

The three new data files total 229,364 bytes (about 229 KB uncompressed). All 67 new chapters include an offline diagram and a dry-run table. Example code is deterministic and uses Python's standard library, covering selected scaling/data transformation, OLS, kNN, forward propagation, k-means, A* and factor inference concepts. Illustrative SQL queries use portable syntax where possible.

## Integration

Three new data modules: `dist/data/da-database.js`, `dist/data/da-machine-learning.js`, `dist/data/da-artificial-intelligence.js`. The existing reader selects them by exact paper, subject, and topic; no sharing or merging of CS/DA learning records. Common GA remains one shared resource. Data files join the service-worker precache; cache version classic15 → classic16. No new runtime dependencies, storage keys, accounts, licensing change or deployment.

## References and limits

The official syllabus fixes scope. Uploaded material such as Bishop's *Pattern Recognition and Machine Learning*, Murphy's *Machine Learning: A Probabilistic Perspective*, *Mathematics for Machine Learning*, and Russell & Norvig's *Artificial Intelligence: A Modern Approach* provides relevant reference context. Lesson metadata lists reference pointers; exact source-page review and PYQ provenance remain pending. No textbook exercise or protected previous-year question is presented as an authenticated PYQ.

Online references used by the module authors include:
- [PostgreSQL SQL tutorial](https://www.postgresql.org/docs/current/tutorial-sql.html) and [CMU database systems](https://15445.courses.cs.cmu.edu/fall2024/) for relational and SQL concepts.
- [Microsoft star schema guidance](https://learn.microsoft.com/power-bi/guidance/star-schema) and [scikit-learn preprocessing](https://scikit-learn.org/stable/modules/preprocessing.html) for dimensional modelling and data transformations.
- [Stanford CS229 course materials](https://see.stanford.edu/Course/CS229) and [scikit-learn user guide](https://scikit-learn.org/stable/user_guide.html) for ML theory and algorithm conventions.
- [UC Berkeley CS188 search](https://inst.eecs.berkeley.edu/~cs188/textbook/search/summary.html), [minimax and pruning](https://inst.eecs.berkeley.edu/~cs188/textbook/games/minimax.html), and [Bayesian networks](https://inst.eecs.berkeley.edu/~cs188/textbook/bayes-nets/summary.html) for AI concepts.
- [Python standard library](https://docs.python.org/3/library/) for deterministic examples. No third-party ML dependency is required by the application.

## Verification

- `npm test`: 121 passed, 0 failed, 0 skipped (Node 24.24.0, Python 3.12.16). Six new DA tests verify the exact full inventory, chapters, rendered paper-specific content, precache ordering, nine Python example outputs using the existing CPython tracer, and three representative SQL examples using SQLite. The agent also separately executed the additional grouped AVG subquery.
- `node scripts/coverage.mjs --check`: exit 0; legacy parent inventory reports 152/152 topics have notes, 125 with linked practice-bank items, 27 without and 146 draft issues. This script does not count new chapter-reader practice exercises as scored bank items.
- `python tests/browser.py`: completed final Chromium route/theme/keyboard/studio/exam/offline regression checks; initial route/viewport axe sweep reported zero violations. Warm Pyodide CDN execution is explicitly unverified.
- `python tests/da_browser.py`: final rerun rendered all 67 new chapters per theme at 320 CSS pixels (134 chapter checks), verified diagram labels stay within viewBox, displayed formula counts, code markup, step controls and exam/practice reveals; no page overflow, no uncaught page errors, no serious/critical axe findings in representative subject/theme checks; distinct CS/DA database readers, offline ML lesson and formula after reload. The initial run exposed a clipped SVM horizontal-axis label; fixed the renderer by right-aligning the x-axis label at its existing anchor, then reran the tests.
- `python tests/update_flow.py chrome`: passed final run with supplied Chromium 158.0.8127.0; user-controlled update notice, updated cache/script offline, saved draft preservation, offline reload.
- `git diff --check`: passed.
- Graphify code index refreshed locally after final renderer change (416 nodes, 675 edges); generated graph remains untracked.
- The existing Python worker preserves a terminal newline. Two AI expected-output strings initially lacked it; corrected them and retested actual tracer output exactly.

## Remaining review items

- Independent academic review of each draft, derivation/exam answer, full educational depth, and page-level provenance; original questions are not authenticated PYQs.
- More difficult multi-step questions and complete exam-format distractors where justified, learner feedback, and question-bank review. The new exercises are in the Study Library, not automatically added to mock scoring.
- Input-changing simulations where pedagogically warranted. Current diagrams are static, with interactive trace controls.
- Real Android/iOS, Safari/Edge, low-memory device performance, and warm Pyodide CDN/offline execution are unverified. The browser tests used Chromium and emulated viewports; the Python outputs were verified by CPython tracer, not by the CDN runtime.
- SQL dialect-specific behavior and unexecuted teaching queries require separate review. No SQL runtime was added.
- Recheck the official syllabus when the intended examination year's syllabus is released.

The affected CSV rows retain review-pending status and document limitations. Existing saved records and storage keys are unchanged.
