# Mathematics module coverage — GATE Helper

Baseline: user-supplied official GATE 2027 CS syllabus, section 1, and DA syllabus, sections 1–3. The PDFs remain private. Future exam years require a new syllabus check. No college R25 syllabus is included.

All 65 existing mathematics tracker child IDs have separate lesson drafts (27 CS and 38 DA); existing 38 topic-level formula cards remain available for revision. CS and DA share well-established mathematical facts, but each lesson retains its own ID, paper-specific explanation, examples, and exam practice.

The official DA wording lists Poisson among continuous distributions; the implementation correctly treats Poisson as a discrete distribution.

| Module | Child entries | Coverage |
|---|---:|---|
| CS Engineering Mathematics | 27 | Lesson drafts implemented |
| DA Probability and Statistics | 18 | Lesson drafts implemented |
| DA Linear Algebra | 15 | Lesson drafts implemented |
| DA Calculus and Optimization | 5 | Lesson drafts implemented |

## Lesson inventory

Each lesson includes beginner-friendly intuition, reasoning, formulas with symbol meanings, a labeled original diagram and table, a worked example, an original exam-style worked question, common mistakes, at least three practice prompts and revision guidance. The mathematics data includes 220 formula entries, 75 SVG diagrams (including 10 expanded distribution visuals), 65 worked original examples, 65 separate solved exam-style prompts (48 NAT, 11 MCQ, 6 MSQ) and 200 additional practice prompts. Program code is optional; mathematical reasoning comes first. Existing Coding Studio remains intact.

### CS Engineering Mathematics

| Tracker child ID | Lesson | Original exam style |
|---|---|---|
| `cs-math/logic/propositional-logic` | Propositional logic | MSQ-style |
| `cs-math/logic/first-order-logic` | First-order logic | MCQ-style |
| `cs-math/sets/sets` | Sets and set operations | NAT-style |
| `cs-math/sets/relations` | Relations and equivalence | NAT-style |
| `cs-math/sets/functions` | Functions and mappings | NAT-style |
| `cs-math/orders/partial-orders` | Partial orders and Hasse diagrams | MSQ-style |
| `cs-math/orders/lattices` | Lattices, meet and join | NAT-style |
| `cs-math/groups/monoids` | Binary operations, semigroups and monoids | MCQ-style |
| `cs-math/groups/groups` | Groups and modular arithmetic | NAT-style |
| `cs-math/graph-theory/connectivity` | Graph connectivity, bridges and cut vertices | NAT-style |
| `cs-math/graph-theory/matching` | Graph matching and bipartite matching | MCQ-style |
| `cs-math/graph-theory/colouring` | Vertex colouring and chromatic number | MCQ-style |
| `cs-math/combinatorics/counting` | Counting without enumeration | NAT-style |
| `cs-math/recurrences/recurrence-relations` | Recurrence relations | NAT-style |
| `cs-math/recurrences/generating-functions` | Generating functions | NAT-style |
| `cs-math/matrices/matrices-and-determinants` | Matrix operations and determinants | NAT-style |
| `cs-math/matrices/system-of-linear-equations` | Linear systems and solution classification | MCQ-style |
| `cs-math/eigen/eigenvalues-and-eigenvectors` | Eigenvalues, invariant directions and matrix powers | NAT-style |
| `cs-math/eigen/lu-decomposition` | LU decomposition and repeated solves | NAT-style |
| `cs-math/limits/limits-continuity-differentiability` | Limits, continuity and differentiability | NAT-style |
| `cs-math/extrema/maxima-and-minima` | Stationary points and interval extrema | NAT-style |
| `cs-math/mvt/mean-value-theorem` | Rolle’s theorem and the mean value theorem | MCQ-style |
| `cs-math/mvt/integration` | Definite and indefinite integration | NAT-style |
| `cs-math/rv/random-variables` | Random variables, expectation and variance | NAT-style |
| `cs-math/rv/uniform-normal-exponential-poisson-binomial` | Five distributions for CS systems | MCQ-style |
| `cs-math/stats/mean-median-mode-standard-deviation` | Descriptive statistics for performance data | NAT-style |
| `cs-math/prob/conditional-probability-and-bayes` | Conditional probability and Bayes theorem | NAT-style |

### DA Probability and Statistics

| Tracker child ID | Lesson | Original exam style |
|---|---|---|
| `da-prob/count/counting` | Counting samples, groups and ordered selections | NAT-style |
| `da-prob/count/probability-axioms-sample-space-and-events` | Probability axioms, sample space and events | NAT-style |
| `da-prob/count/independent-and-mutually-exclusive-events` | Independent versus mutually exclusive events | MSQ-style |
| `da-prob/joint/marginal-conditional-and-joint-probability` | Joint, marginal and conditional probability | NAT-style |
| `da-prob/prob/conditional-probability-and-bayes` | Bayes theorem and conditional evidence in DA | NAT-style |
| `da-prob/condmom/conditional-expectation-and-variance` | Conditional expectation and conditional variance | NAT-style |
| `da-prob/stats/mean-median-mode-and-standard-deviation` | Descriptive statistics and feature summaries | NAT-style |
| `da-prob/condmom/correlation-and-covariance` | Covariance and correlation | NAT-style |
| `da-prob/rv/random-variables` | Random variables as uncertain data measurements | NAT-style |
| `da-prob/pmf-pdf/pmf-pdf-and-cdf` | PMF, PDF and CDF | NAT-style |
| `da-prob/rv/discrete-uniform-and-binomial` | Discrete uniform and binomial distributions | NAT-style |
| `da-prob/extra-dist/discrete-bernoulli` | Bernoulli distribution | NAT-style |
| `da-prob/rv/continuous-uniform-exponential-poisson-normal-standard-normal` | Uniform, exponential, Poisson, normal and standardized normal models | NAT-style |
| `da-prob/extra-dist/t-distribution-and-chi-squared` | Student t and chi-squared distributions | MCQ-style |
| `da-prob/pmf-pdf/conditional-pdf` | Conditional probability density | NAT-style |
| `da-prob/clt/central-limit-theorem` | Central limit theorem | NAT-style |
| `da-prob/clt/confidence-intervals` | Confidence intervals | NAT-style |
| `da-prob/tests/z-t-and-chi-squared-tests` | z, t and chi-squared hypothesis tests | NAT-style |

### DA Linear Algebra

| Tracker child ID | Lesson | Original exam style |
|---|---|---|
| `da-la/spaces/vector-spaces-and-subspaces` | Vector spaces and subspaces | MSQ-style |
| `da-la/dependence/linear-dependence-and-independence` | Linear dependence and independence | NAT-style |
| `da-la/matrices/matrices` | Matrices as data and linear transformations | MCQ-style |
| `da-la/special/projection-matrix` | Projection matrix | NAT-style |
| `da-la/special/orthogonal-matrix` | Orthogonal matrix | MSQ-style |
| `da-la/special/idempotent-matrix` | Idempotent matrix | NAT-style |
| `da-la/special/partitioned-matrices` | Partitioned matrices | NAT-style |
| `da-la/quadratic/quadratic-forms` | Quadratic forms | NAT-style |
| `da-la/matrices/systems-of-linear-equations-and-solutions` | Linear constraints and identifiable model parameters | MCQ-style |
| `da-la/gaussian/gaussian-elimination` | Gaussian elimination | MCQ-style |
| `da-la/eigen/eigenvalues-eigenvectors-and-determinant` | Eigenvectors, determinants and principal directions | NAT-style |
| `da-la/dependence/rank-and-nullity` | Rank and nullity | NAT-style |
| `da-la/special/projections` | Projections of vectors | NAT-style |
| `da-la/eigen/lu-decomposition` | LU factorization for solving repeated data systems | NAT-style |
| `da-la/svd/singular-value-decomposition` | Singular value decomposition | NAT-style |

### DA Calculus and Optimization

| Tracker child ID | Lesson | Original exam style |
|---|---|---|
| `da-opt/functions/functions-of-a-single-variable` | Functions of one variable | NAT-style |
| `da-opt/limits/limit-continuity-and-differentiability` | Limit, continuity and derivative of a learning function | MSQ-style |
| `da-opt/taylor/taylor-series` | Taylor series | NAT-style |
| `da-opt/extrema/maxima-and-minima` | Single-variable extrema and optimization of model loss | NAT-style |
| `da-opt/optimize/single-variable-optimization` | Single-variable optimization | NAT-style |

## Parallel work and integration

- CS-specific agent: 11 lessons.
- DA-specific agent: 26 lessons.
- Shared mathematics agent: 11 CS and 12 DA placement-specific lessons.
- Lead: improved the five existing CS lesson drafts, preserved and enhanced two DA AI logic lessons, added the renderer, subtopic navigation, theme-aware visuals, cache version, tests and tracker.

The new CS, DA, and shared data files plus merger add approximately 180 KiB uncompressed, with no externally hosted images or runtime dependencies. Existing trace and study progress keys were not changed.

## Review boundaries

- These are initial complete tracker-level lesson drafts, not a claim of exhaustive independently certified coverage of every possible GATE question.
- Original MCQ/MSQ/NAT-style examples are not previous-year questions. Do not label them as PYQs without checking official paper, year, session, question and answer key.
- Independent mathematical, pedagogical and source-page review and learner trials remain open in CONTENT_TRACKER.csv. 172 of 239 tracker rows (outside the 65 mathematics and two existing DA AI logic lessons) are not implemented at this level. The Practice Arena bank is unchanged; the new practice is embedded in the Study Library. The diagrams are static with text/table equivalents; interactive simulations and deeper question banks remain optional additions.
- No new runtime libraries, storage keys, or build step. No uploaded reference PDFs or private study progress are included.

## Verification

- `npm test`: 109/109 passed, 0 failures; includes exact inventory, data integrity, saved-data compatibility and runtime regression checks.
- `node scripts/coverage.mjs --check`: passed. This checks existing syllabus and question-bank inventory; the existing report still notes 27 parent rows without Practice Arena questions and 146 draft issues.
- `python tests/browser.py`: passed using Chromium 158 with emulated viewport sizes; zero axe violations across existing route/width scans and eight full expanded-math scans (all 65 entries, 320 CSS px, both light and dark). No horizontal page overflow in those scans. Existing subject-diagram contrast checked across 190 node/theme combinations. Existing pilot lessons tested at 320, 390 and 1280 CSS px.
- Offline reload: verified CS lattices, DA SVD, DA Taylor series and DA Bayes with the network disabled after installation.
- `python tests/update_flow.py chrome`: passed, including user-controlled update prompt, offline execution of the updated script and draft survival.
- `uv run --script scripts/graphify_index.py`: passed (367 nodes, 616 edges; core modules present). Generated local index is not committed.
- `git diff --check`: passed.

Not run: real-device iOS/Android testing, Safari/Firefox, warm offline Python via the CDN, an independent educator proof/solution audit, and learner trials. No deployment was performed.
