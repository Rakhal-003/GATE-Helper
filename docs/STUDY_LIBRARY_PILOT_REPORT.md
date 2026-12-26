# GATE Helper — first content development batch

The pilot implements nine child objectives from the 239-row tracker, under five existing topic IDs. The remaining 230 are untouched. It retains the current design, offline architecture and existing learner data.

| Parent | Lessons |
|---|---|
| cs-math/logic | Propositional logic; first-order logic |
| cs-math/sets | Sets; relations; functions |
| cs-math/prob | Conditional probability and Bayes |
| da-ai/logic | Propositional logic; predicate logic for AI |
| da-prob/prob | Conditional probability and Bayes for DA |

Each draft contains a goal, prediction, explanation, reasoning steps, a visual table or diagram, worked solution, misconception, three practice explanations and revision. The CS and DA variants use different contexts and learning objectives. These introductory mathematical reasoning lessons use manual solutions; code is conditional on learning value. Reference PDFs remain private and are not bundled.

## Code and evidence

- dist/data/concepts.js holds original drafts with paper-specific identifiers.
- dist/js/concept-lessons.js renders the draft with escaped text, native disclosures, accessible tables and precise diagrams.
- dist/js/study.js adds direct access to the expanded lessons while retaining topic progress and notes.
- dist/css/study.css limits topic disclosure controls to direct summaries and styles the lessons.
- dist/index.html loads both new scripts. dist/service-worker.js precaches both and increments the shell cache.
- tests/study.mjs checks all nine IDs, lesson fields, visuals and paper separation. tests/browser.py checks expanded content at 320, 390 and 1280 px plus offline access.

| Check actually run | Result |
|---|---|
| npm test | 108 passed, zero failed |
| node scripts/coverage.mjs --check | Passed |
| python tests/browser.py | Passed using local Chromium 158; zero axe violations across sampled routes and expanded pilot lessons |
| python tests/update_flow.py chrome | Passed using local Chromium executable |
| git diff --check and patch applicability | Passed |

## Remaining limitations

Independent subject-matter review, learner trials, complete official syllabus reconciliation, review of reference page coverage and PYQ authentication remain pending. The pilot includes static illustrations and answer reveals; full input-changing visual experiments and additional advanced/GATE-style worked problems remain to be developed with the content reviewer. Warm-cache Python execution was not verified. Validation was performed locally before committing this pilot. No website deployment was performed.

Use the updated CSV to record deviations and evidence. Do not mark these nine lessons complete until educational review is finished. The next batch can extend discrete mathematics to partial orders, lattices, algebraic structures, counting and graph theory.
