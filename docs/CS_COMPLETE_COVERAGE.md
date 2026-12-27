# GATE Helper — CS syllabus coverage

Status: full tracker-level CS and common GA **learning drafts**, not independent academic certification.

Historical CS release snapshot: the subsequent DA update is documented in [DA_COMPLETE_COVERAGE.md](DA_COMPLETE_COVERAGE.md).
Baseline: official GATE 2027 syllabus (IIT Madras); do not assume a later examination has an unchanged syllabus. College R25 is outside this scope.

## Coverage

The exact child-level inventory in [CONTENT_TRACKER.csv](CONTENT_TRACKER.csv) is the coverage contract. Each CS or common GA ID maps to one existing parent topic in the Study Library. The regression test fails for missing, duplicate or incorrectly attached entries.

| Subject | Tracker concepts with drafts | New chapters in this update |
|---|---:|---:|
| Engineering Mathematics | 27/27 | — (existing) |
| Digital Logic | 7/7 | 10 |
| Computer Organization & Architecture | 11/11 | 13 |
| Programming & Data Structures (C) | 10/10 | — (existing) |
| Algorithms | 10/10 | — (existing) |
| Theory of Computation | 9/9 | 12 |
| Compiler Design | 9/9 | 11 |
| Operating Systems | 11/11 | 16 |
| Databases | 12/12 | 16 |
| Computer Networks | 16/16 | 16 |
| **CS technical subtotal** | **122/122** | **94** |
| Common General Aptitude | 21/21 | 21 |
| **CS + GA total** | **143/143** | **115** |

This update fills 96 previously unimplemented tracker concepts. Each new chapter has explanations, a reasoning procedure, an offline diagram and a step table, a distinct worked GATE-style question with revealable solution and exam trap, and two practice exercises with hidden answers. Total: 115 worked exam-style questions, 230 practice exercises, and 185 formula entries where useful. C and Python examples in the existing programming chapters remain unchanged. No program is added merely to check a box.

GA is shared rather than duplicated; CS technical and DA technical topics remain separate. Existing DA work is not removed: 54 of 96 DA entries are drafted, with 42 still marked not started (17 database, 18 ML, 7 AI). This is a CS update, not a claim that DA is complete.

## Integration

- Data: `dist/data/cs-hardware.js`, `cs-theory.js`, `cs-systems.js`, `cs-networks.js`, `cs-aptitude.js`.
- Reuses existing Study Library chapter selector, previous/next controls, trace table, question reveal and diagram renderer. Formulas are rendered with descriptions using the theme-aware existing style.
- Existing quick notes and Visual Lab/Coding Studio are retained. New diagrams are localized, generated offline, and have descriptive labels and captions; trace stepping is interactive, but diagrams are not general-purpose simulations.
- Precache includes all five files; cache version moves from classic14 to classic15. The new files total 297,131 bytes uncompressed; no new runtime libraries or remote assets required. No new storage keys, draft format or account requirements.
- No deployment, licensing changes or architecture replacement.

## Reference basis

Primary scope: uploaded `CS_GATE2027_Syllabus(1).pdf` (sections 1–10) and [official IIT Madras GATE 2027 papers and syllabus](https://gate2027.iitm.ac.in/exam_papers_and_syllabus). The official [CS PDF](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf) and [GA PDF](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf) were also checked online against the subject inventory. General Aptitude is shared and worth 15 marks according to the [official paper pattern](https://gate2027.iitm.ac.in/question_paper_pattern).

Lesson reference pointers are included in the source files. Relevant references include uploaded Mano Digital Logic, Stallings Computer Organization and Architecture, operating systems material, Computer Networks GATE CS 2028 theory guide, and General Aptitude guide. Online references used for selected theory chapters include:

- [MIT OCW 18.404J Theory of Computation](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/)
- [Cornell CS 4120 compiler notes](https://courses.cs.cornell.edu/courses/cs4120/2023sp/notes/)
- [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/)
- [CMU 15-445 database systems](https://15445.courses.cs.cmu.edu/spring2026/)
- [PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html)
- RFC Editor: [IPv4](https://www.rfc-editor.org/rfc/rfc791), [CIDR](https://www.rfc-editor.org/rfc/rfc4632), [TCP](https://www.rfc-editor.org/rfc/rfc9293), [congestion control](https://www.rfc-editor.org/rfc/rfc5681), [DNS](https://www.rfc-editor.org/rfc/rfc1034), [HTTP](https://www.rfc-editor.org/rfc/rfc9110).

Explanations and exercises are original. Page-specific source citations and independent review of every lesson/solution are not completed. Original GATE-style exercises are not verified previous-year questions or predictions.

## Verification

- `npm test`: 115 passed, 0 failed, 0 skipped (Node 24.24.0, Python 3.12.16).
- `node scripts/coverage.mjs --check`: exit 0; legacy parent inventory reports 152/152 topic rows with notes, 125 with linked practice-bank items, 27 without practice-bank items and 146 draft issues. The legacy script does not count the new child reader practice questions as bank items.
- `node --test tests/cs-coverage.mjs`: all four tests passed; exact CS/GA child IDs, 115 chapter structures, valid diagrams/tables, rendered formulas, and precache ordering.
- `python tests/update_flow.py chrome`: passed using supplied Chromium executable 158.0.8127.0; update notice, offline routes, active new cache, offline updated script, and draft preservation.
- `git diff --check`: exit 0.
- Graphify code index refreshed locally (402 nodes, 657 edges); data-only lessons may yield no code symbols. Generated index remains untracked.

- `python tests/browser.py`: completed browser route, responsive layout, theme/diagram contrast, keyboard, study, exam, studio and offline regression checks; initial route/viewport axe sweep reported 0 violations. Warm Pyodide CDN execution explicitly unverified by this run (requires CDN access and GATE_TEST_PYODIDE=1).

- `python tests/cs_browser.py`: exit 0 on complete rerun; 115 chapters per theme at 320 CSS pixels, 230 rendered chapter checks total, no page overflow, trace/solution controls functional, no serious or critical axe findings in representative subject/theme checks, no uncaught page errors, and a cached network lesson/formula readable after offline reload. Initial run passed both chapter sweeps but had an ambiguous offline-check selector; scoped it to the intended topic and reran the entire test. A separate targeted offline check passed before the full rerun completed.
- Visually inspected the desktop light-theme networking layering sample with diagram, trace, formula and practice controls (not an exhaustive visual inspection).

## Open review items

- Independently review explanations, proofs, formula assumptions, edge cases, diagram pedagogy and solved answers against authoritative references. The automated tests prove coverage/structure and UI behavior, not conceptual accuracy.
- Check page-level provenance for each cited study guide and add authenticated previous-year questions only when their exact paper/year/question and permissible use are verified. Never label a generated example a PYQ.
- Add stronger multi-step practice and full exam-format distractors where needed, then test with learners. MCQ-style/NAT-style labels are illustrative teaching formats rather than a claim of full exam simulation.
- Expand the older practice bank separately if desired; the new child-level independent practice is not automatically inserted into mock scoring.
- Evaluate mobile hardware performance and actual Android/iOS/Safari/Edge behavior separately. Browser results here are emulated Chromium; offline Python warm-cache behavior is still unverified.
- Recheck against the official syllabus when the intended examination year is published.

The CSV records these limitations on the affected concepts. No changes to storage schemas or existing saved records were needed.
