# Visual Lab — full-coverage project checkpoint

This is an implemented expansion and UI checkpoint for the full-coverage prompt, not a claim of complete or independently validated GATE syllabus teaching.

Baseline: `visual-lab-pilot` at `35cc9c6ddcd186719baac3e1fa7de576536cd9ca` (25 simulations, 34 teaching records, 30 of 152 topic rows mapped; 240 automated tests). Work is isolated on the review branch `visual-lab-full-coverage`; no main merge or deployment.

## UI and learning navigation

- Compact, searchable catalogue: left rail on wider layouts, bounded scroll region on narrow layouts. Toggle catalogue or enter/exit focus view without changing the model state.
- Experiments mode searches the actual interactive registry. Syllabus mode lists **all 152 current paper-specific topic rows**, also showing whether a lab exists. It routes to the exact Study Library topic, including GA, without claiming an unrelated simulation.
- Paper and subject filtering preserves separate CS/DA/GA educational contexts. A topic context selector is available for an engine mapped to multiple topics within one paper.
- The visual stage, settings, and structured concept reader have clearer visual hierarchy. Formula/rule, algorithm, worked example, common mistake and original practice problem each have a readable section. Direct jump buttons move keyboard focus to settings or the explanation.
- Existing apply/revert, playback, model state, 2D/3D mode, predictions and Studio navigation are preserved; playback pauses on document visibility loss.
- Uses established GATE Helper theme tokens, responsive CSS and local assets only. Existing storage keys and draft behavior remain intact.

## Official syllabus reference and tracking

Current official 2027 PDFs (IIT Madras) were opened and inspected:
- CS: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf
- DA: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf
- GA: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf

The 18 app subject groups align with the official section structure (GA is combined in one app subject). Current app topics include 2027-specific hardware/digital-logic scope. No future exam-year changes are assumed. The existing CONTENT_TRACKER has 239 subtopic identities under the 152 parent topics. The new [VISUAL_LAB_SUBTOPIC_TRACKER.csv](VISUAL_LAB_SUBTOPIC_TRACKER.csv) reconciles those IDs, existing draft learning resource paths and parent lab mappings. A file path plus concept ID is a source reference, not a browser anchor. The CSV deliberately marks exact subtopic interactive review, independent educational review and individual browser verification pending. The full line-by-line comparison of every official subtopic and lesson depth is still outstanding.

[VISUAL_LAB_TRACKER.csv](VISUAL_LAB_TRACKER.csv) records actual lab mappings and remaining work. A parent lab is not proof that every subtopic is covered. All 152 topic rows have study notes and practice items; the number of **fully independently reviewed meaningful topic rows is not established**. Original exam-style questions are not claimed as actual PYQs.

## Architecture

New modules follow the existing pure controls/build/draw/detail/prediction interface and separate paper-specific records. The shell, cache registration, exact mappings and tests stay in the existing vanilla JS/PWA architecture. No runtime dependency or new build step is introduced.

Implemented batches:
- CS foundations: propositional truth tables, divisor Hasse order, combinations, recurrence, three-variable K-map, ripple adder, signed two's complement, D flip-flop.
- CS/DA programming: row-major addressing, linked operations, BST/traversals, heap insertion, hash probing, stable merge, 0/1 knapsack, Kruskal forest, graph representations.
- DA foundations: descriptive statistics, joint and conditional moments, 2×2 elimination/eigensystem, quadratic secant, Maclaurin approximation, logistic prediction, SVM margin geometry.
- GA: bar chart and mean, successive percentages, rectangle/triangle area, 2D point transformations.
- CS hardware and OS: addressing, control micro-operations, banked memory, interrupt/DMA, disk head scheduling.
- CS systems: greedy interval selection, Banker safety, fixed regex NFA, relational closure and key/normal-form checks (separate CS/DA records), CRC, static distance-vector routing.
- DA intelligence: Gini decision split, majority-class cross-validation, categorical Naive Bayes, A* search, hierarchical clustering and supplied-weight two-unit feed-forward inference.

These are bounded teaching models. In particular, they do not implement arbitrary formulas, every circuit type, all C behavior, all data structures, every numerical matrix or full ML training; existing 2D and optional projected 3D remain available. Scope and assumptions are explained in each record and its tests.

## Coverage at this checkpoint

| Paper | Topic rows | Interactive mapped | No mapped experiment |
|---|---:|---:|---:|
| CS | 81 | 47 | 34 |
| DA | 61 | 35 | 26 |
| GA | 10 | 5 | 5 |
| Total | 152 | 87 | 65 |

71 simulations (+46), 91 teaching records (+57), 87 mapped topics (+57). The 239 subtopic entries report existing draft resources and parent experiment links, not verified individual simulation coverage. Exact subtopic scope remains pending. Runtime files: 82 → 89, approximately +236 KB raw and +89 KB individually gzip-compressed file sizes (measurement is not device-memory or install size). All are local; no additional runtime library.

## Verification procedure

```sh
npm test
node scripts/coverage.mjs --check
npm start -- 8181
# Separate terminal, with Playwright Chromium and axe-core available:
python tests/visual_workspace_browser.py
python tests/visual_expansion_browser.py
python tests/visual_browser.py
python tests/browser.py
python tests/update_flow.py chrome
```

Record final actual results below. Independent QA reviewed first-wave engines, verified 39 targeted Node tests and browser-tested all 34 new first-wave labs at width 320 in both themes. It found unequal axis scaling in the SVM projection and future percentages revealed by bar lengths; both were corrected and regression tested. The same-paper concept selector suggestion was implemented. Independent QA was not an educational specialist review.

## Remaining work

- Complete the remaining genuinely useful interactive models and static/proof resources following the exact tracker. Audit subtopics already mapped, rather than duplicating engines.
- Obtain independent GATE subject-specialist feedback, source/page verification, actual Android/iOS/low-end physical device checks and manual assistive-technology checks. Run warm Python with actual CDN access. Do not mark these done based on automated emulation.
- Preserve no-deployment rule. Review the tested branch, then request approval for main merge.

## Verified test evidence

| Check | Result |
|---|---|
| Baseline Node suite | 240/240, no failures |
| Final Node suite | 295/295, no failures |
| Coverage generator | Passed, 87 linked topic rows; 152 with notes and practice |
| Expansion browser | 71/71 default lab routes working offline; prediction checks, multi-lab routes, filters, 3D view and fallback; zero serious/critical axe findings at 390px, both themes |
| Workspace browser | All 152 catalogue identities, search/paper filters and exact GA route, alternate topic context preserving step, jump to explanation, catalogue toggle; four emulated widths in light/dark, zero serious/critical axe findings |
| Original Visual Lab browser regression | Passed (eight historical labs, graph/Bayes predictions, identical mounts, focus, draft preservation, widths 320–1280) |
| Independent QA first wave | 39 targeted unit tests and 34 new labs × two themes at width 320; no serious/critical axe or overflow |
| Independent QA second wave | 15 targeted unit tests; 12 new labs × two themes × two widths (320/390), no serious/critical axe or overflow |
| Independent QA fixes | Equal-axis SVM projection, hidden future percentage bars, non-overlapping MLP weight labels, dendrogram axis alignment; dedicated regressions and offline rechecked final states |
| Service-worker update flow | Passed: update notice, new cache and script offline, draft preserved |
| Original full app browser suite | Initial run caught missing visible “Simulated” label in embedded Studio. Label restored (no test modification). Full corrected suite rerun exited 0: routes, theme, mock, Studio, keyboard, Atlas, diagram contrast, maths/programming readers, offline reload and cold Python retry passed. Warm Python explicitly unverified. |
| Graphify | Refreshed local graph (856 nodes / 1,365 edges); generated graph not committed |

No physical device or external subject-specialist verification. Python first-use CDN remains dependent on connectivity; warm Python was not verified.
