# Visual Lab — syllabus-depth catalogue and spatial learning upgrade

This update resumes the previous [checkpoint](VISUAL_LAB_COMPLETION.md).
It preserves the static, offline-first PWA, saved progress keys and existing Studio lessons.
No runtime dependency, build step or deployment has been added. Review branch only.

## Coverage: distinguish teaching from simulation

The original 152 parent topic rows and 239 legacy concept inventory were not treated as the complete official syllabus. The CS/DA 2027 official PDFs supplied by the learner and the official 2027 GA syllabus were decomposed into independently searchable learning objectives:
- [CS](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf), sections 1–10
- [DA](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf), sections 1–7
- [GA](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf), sections 1–4

| Paper | Objective rows with exact lesson/chapter destination |
|---|---:|
| CS | 446 |
| DA | 174 |
| GA | 48 |
| Total | 668 |

The [combined audit](SYLLABUS_DEPTH_COMBINED.csv) links 668 objectives to 357 distinct lessons or chapters across all 152 parent topics. The 31 new lessons contain original theory, formulas where relevant, worked examples, original exam-style questions, common errors and 62 alternate worked inputs/situations. Existing detailed chapters are reused, including their diagrams, traces, examples and Studio connections. Shared CS and DA topics retain their own learning objectives and paper-specific destinations.

The objective count is an editorial breakdown of the syllabus, not a claim that GATE officially lists 668 units or that every entry has independent educational sign-off. Exact target resolution is automated; educational review is not. The source CSVs retain unresolved depth limitations including DA variance-test examples and the wording of hierarchical linkage. The previous concept tracker remains a historical parent-lab map, not the objective inventory.

The [simulation tracker](VISUAL_LAB_TRACKER.csv) separately records 75 parameterized experiments, 105 simulation teaching records and 98 mapped parent topics. **54 parent topics still do not have a dedicated parameterized experiment.** A guided chapter, a static proof, a change-of-example exercise and a computational simulator are different resources; do not represent them as equivalent. Not all proofs, grammar concepts or symbolic reasoning benefit from 3D.

## Learning interface

Visual Lab → Subtopics searches official objectives, filters by paper or subject and opens the precise lesson/chapter inside the Lab without redirecting to a parent summary. Existing chapter trace controls and Studio links remain available. New concept exercises reveal the reasoning one step at a time and support alternate concrete inputs/situations when authored. These are guided examples, not arbitrary-input solvers. A related lab is explicitly labelled as a parent-topic simulation, not an exact simulation of every subtopic. The learner can return to the unchanged experiment state, use focus mode or open the exact library destination.

## 3D architecture and design

All 3D views use local software-projected SVG, with no WebGL dependency, GPU requirement or separate optimizer. The numerical state is unchanged by camera motion. The larger spatial stage uses the lesson width, keeps controls and settings accessible, and retains a 2D view on request. Pointer orbit, camera presets, rotation/elevation/zoom sliders, value readouts, focus view and keyboard-accessible controls are supplied.

| Model | Meaningful visual |
|---|---|
| Regression loss | 324 depth-sorted colored surface faces; matched heatmap and loss scale; real axes, actual completed optimization trajectory, current point and projected parameter location. |
| Matrix transformation | Original and transformed cube, arrows for scaled columns, depth cues, coordinate axes, determinant/volume/orientation classification; singular transformations do not imply positive filled volume. |
| Orthogonal plane projection | Editable input vector and plane normal; plane grid, normal, closest point, residual, distance, idempotence; accurate 2D perpendicular cross-section. |
| Quadratic forms | Editable symmetric 2×2 matrix and test vector, colored signed height surface, base plane, eigenvalue-based positive/negative/semidefinite/indefinite classification; sampled 2D sign map. |

Two additional 2D computational experiments explain binomial PMF/CDF and continuous uniform/exponential density interval areas. Compatible mathematical engines were mapped to separate CS teaching records rather than duplicating implementation. SVG models are bounded original learning examples, not arbitrary mathematical solvers, physical CAD or true volume rendering; perspective/scale caveats are explained inside the diagram.

## Test evidence

- Integrated Node suite: **309/309 passed** (one complete run after integration; no full-suite rerun for the subsequent CSS/3D layout polish).
- Targeted agent tests: matrix 10/10; loss surface 4/4; objective catalogue 5/5. The exact visual-extra question-prefix check initially failed, was corrected at its source and passed its targeted rerun. The three changed-input regex reasoning steps were also expanded after a targeted test identified a shallow case.
- `node scripts/coverage.mjs --check` passed; `node scripts/syllabus-depth.mjs --check` passed.
- Final focused Chromium run `python tests/visual_depth_3d_browser.py` passed: offline first reload, all 668 entries present, DA filter, exact concept and exact chapter reading, alternate worked-input/reset behavior; all four 3D models, drag/presets, unchanged state and 2D switch, 390px light/dark overflow and zero serious/critical axe results. The restored browser binary used the existing development-only Chromium package.
- Local Graphify refreshed (914 nodes / 1,466 edges); generated graph stays private and untracked.
- Not rerun in this update: complete historical browser suite, dedicated update-flow browser script, warm Python CDN startup, physical Android/iOS devices or manual assistive-technology testing. Educational SME review remains pending.

## Contributor commands

```sh
node scripts/syllabus-depth.mjs       # regenerate objective catalogue and merged CSV
node scripts/syllabus-depth.mjs --check
node scripts/coverage.mjs --check
npm test
npm start -- 8181
# in a separate terminal with Playwright Chromium and axe-core:
python tests/visual_depth_3d_browser.py
```

Edit the four audit CSVs and lesson files together; keep paper-specific IDs stable. Review only the affected lesson and simulation during development. Run the integrated release suite once before publishing a new code checkpoint.
