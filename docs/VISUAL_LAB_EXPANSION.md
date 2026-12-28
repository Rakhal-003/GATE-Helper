# Visual Lab — expansion after the pilot

This is a staged upgrade of the existing static GATE Helper project, based on the Visual Lab pilot commit `33a6df08401f15fa14c672d85a06c46d01bb1402`. No new runtime libraries, build step, accounts, storage keys, or backend services are introduced.

## Scope and architecture

- The existing eight-simulator experience is preserved and expanded to 25 interactive experiments.
- 34 draft teaching records cover 30 distinct paper-specific topic rows (out of 152). Sharing a simulation engine does not merge CS and DA teaching records. BFS and DFS have separate explanations; Dijkstra is separately selectable under the same weighted/unweighted traversal topic.
- `dist/js/visuals.js`: shell, catalogue search and paper/subject filter, applied-input state, focus view, control lifecycle, exact Study Library navigation, prediction feedback and optional renderers.
- `visual-pilot.js` and `visual-legacy-content.js`: existing teaching records and detailed explanations for the remaining legacy engines. `visual-cs.js`, `visual-da.js`, and `visual-extra.js`: deterministic, bounded simulation engines and their teaching content.
- `visual-surface.js`: optional loss map and camera-controlled SVG wireframe for the same gradient descent states.
- `dist/js/study.js`: reads exact catalogue links instead of guessing via title; multiple relevant experiments get separate buttons.
- `dist/css/visuals.css`: responsive catalogue, workspace controls, formula and text equivalents, model-independent view controls.
- `dist/index.html` and `dist/service-worker.js`: local scripts loaded in dependency order and precached for offline use. Cache bumped to classic28. Existing Studio storage is untouched.

## Phase results

| Phase | Implemented scope |
|---|---|
| Existing tools | Sorting, DFS, CPU scheduling, paging, gradient descent, logic gates and subnetting now include draft teaching material, step explanations, formulas/rules and prediction exercises; BFS/Bayes retained |
| CS expansion | Binary search, stack/queue, recursion, direct-mapped cache, ideal pipeline, DFA, Dijkstra; sets, relational equijoin and predictive parser |
| DA expansion | Matrix/vector maps, binomial distribution, KNN, K-means, minimax, PCA, scalar quadratic optimization; separate DA search, stack/queue, graph and database explanations |
| Optional 3D | Regression loss surface, plus a 2D banded loss map; matrix/vector 3D projection. Native SVG orthographic projection, not WebGL. Rotation, elevation and zoom are view only; step index and metrics persist. |
| Integration | Search/filter, multiple explicit links, existing C/Python Studio examples where appropriate, no automatic draft replacement; keyboard-accessible scroll regions |

Teaching records contain the concept, reasoning, formula/pseudocode where appropriate, worked example, misconception, original GATE-style question and explained solution. Simulation state is labelled independent of actual code execution. Questions are original practice, not asserted to be official PYQs.

## Scope limits

- A mapped topic row can contain many subtopics: one simulation is not evidence of complete teaching coverage. The 122 unmapped rows are explicitly marked not assessed in [VISUAL_LAB_TRACKER.csv](VISUAL_LAB_TRACKER.csv). Do not create animation just for coverage; proofs, diagrams and derivations may be better.
- Bounded teaching models: direct-mapped cache, ideal hazard-free pipeline, small nonnegative undirected Dijkstra graph, simple grammar for balanced parentheses, finite integer sets, set-semantic joins (not SQL bags/NULL), convex quadratic optimization, restricted block-diagonal 3×3 transform, and small probability/ML/AI fixtures.
- The software-projected 3D option is deliberately limited to two cases where additional dimensions aid understanding; no physically realistic 3D engine. Browser fallback retains 2D and the same current iteration.
- Independent GATE syllabus/content specialist review, actual Android/iOS/tablet/low-end hardware profiling, assistive technology manual review, and broader 3D accessibility/usability study remain pending. No claim of full syllabus visual coverage or certification.

## Verification commands

```sh
npm test
node scripts/coverage.mjs --check
npm start -- 8181
# In another terminal with Playwright Chromium and axe-core available:
python tests/visual_browser.py
python tests/visual_expansion_browser.py
python tests/browser.py
python tests/update_flow.py chrome
```

The expansion test exercises each registered experiment offline, validates the displayed prediction answers against the production checker, tests exact multi-lab navigation, filters, camera state and fallback, and audits emulated mobile layouts in both themes.

The runtime footprint was measured from the pilot and expanded dist directories before final minor integration edits: approximately 122 KB additional raw assets and 46 KB additional individually gzip-compressed assets. This is an estimate of file sizes, not a measured install or memory budget.

## Recorded evidence

- Node 24: 240 tests passed, 0 failed.
- Coverage generator: --check passed (152 topic rows, 30 mapped to experiments).
- Expansion browser suite: 25/25 offline experiments, prediction answers, filters, exact navigation, 3D fallback, and no serious/critical axe violations at a 390 px emulated viewport in both themes.
- Full browser suite: Chromium, zero axe violations across its route/viewport checks; offline, keyboard and study/studio reader checks passed. Warm Python explicitly unverified because CDN access was not available.
- Chromium update flow: new cache activated, update notice shown, new script worked offline, draft survived controller takeover and reload.
- Graphify local-only refreshed (707 nodes, 1162 edges); generated graph not committed.

Physical-device and independent educational review remain unverified.
