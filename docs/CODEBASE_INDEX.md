# GATE Helper quick file index

For an unfamiliar task, query the local Graphify code graph when available first. Use this compact file map for data-only content and navigation. It describes the current v4 repository; verify the relevant source lines before edits.

| Area | Main files |
| --- | --- |
| Entry point, hash routes, navigation, global search, theme, dashboard, backup | `dist/index.html`, `dist/js/app.js` |
| Library, topic filters, study notes, concept maps, revision, bookmarks, syllabus views | `dist/js/study.js` |
| GATE syllabus subjects, topics and topic summaries | `dist/data/syllabus.js` |
| Practice questions and answer/explanation data | `dist/data/questions.js` |
| Practice, mock exam, calculator, mistakes, scoring | `dist/js/assessment.js` |
| Coding Studio editor, execution, replay, tests | `dist/js/studio.js`, `dist/js/c-worker.mjs`, `dist/js/python-worker.js` |
| C/Python exercise content and learning support | `dist/data/lessons.js`, `dist/data/extra-lessons.js`, `dist/data/teaching.js` |
| Visual Lab and interactive simulations | `dist/js/visuals.js` (catalogue, controls, legacy engines), `visual-pilot.js`, `visual-legacy-content.js`, `visual-cs.js`, `visual-da.js`, `visual-extra.js`, `visual-surface.js`, `visual-cs-foundations.js`, `visual-cs-algorithms.js`, `visual-cs-hardware.js`, `visual-cs-systems.js`, `visual-da-foundations.js`, `visual-da-intelligence.js` and `visual-ga.js` in the same directory |
| Official syllabus objective catalogue, guided example controls | `dist/js/syllabus-depth.js`, `dist/data/syllabus-depth-*.js`, `scripts/syllabus-depth.mjs`, `docs/SYLLABUS_DEPTH_*.csv` |
| External resource directory, PYQ tracking | `dist/js/resources.js`, `dist/data/resources.js` |
| Theme/layout/visual styling | `dist/css/app.css`, `dist/css/study.css`, `dist/css/assessment.css`, `dist/css/visuals.css` |
| Offline and local server | `dist/service-worker.js`, `scripts/serve.mjs` |
| Architecture and design docs | `README.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/LEARNING.md`, `docs/ASSESSMENT.md`, `docs/VISUALS.md` |
| QA and coverage | `tests/`, `scripts/coverage.mjs`, `docs/coverage/`, `docs/QUESTION_REVIEW.md` |

## Known entry points

- `graphify def search` — global search in app.js (check for ambiguous matches).
- `graphify def renderLibrary` — Library renderer in study.js.
- `graphify outline dist/js/study.js` — topic and library functions, with line numbers.
- `graphify query "coding studio worker replay"` — trace execution and related code.

The graph does not index each individual practice question or note as a searchable concept; those are data and should be looked up in the appropriate source files. The third-party `dist/tcc/` runtime is intentionally excluded.
