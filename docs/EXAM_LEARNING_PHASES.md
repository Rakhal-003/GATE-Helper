# Exam learning phases

GATE Helper extends the local study workflow from guided concept learning to independent problem identification and exam decisions. The existing original-question bank remains separate from official PYQ references. This release requires no new runtime libraries, account, backend, or storage keys.

## Workstreams

| Phase | Scope |
|---|---|
| 1 | Mixed practice with topic cues hidden; confidence-based answer/skip decisions and actual GATE-style points |
| 2 | Progressive hints; exact paper-specific prerequisite lesson links |
| 3 | Local issue reports for learning content and questions; explicit Markdown export |
| 4 | A verified starter index of official question references, with coverage and evidence labels; not a complete PYQ reproduction |
| 5 | Independent merge, automated and browser regression, accessibility and offline tests |

### Data compatibility and privacy

- Practice decisions extend the existing attempt records. Deliberate skips are not wrong answers, have zero points and do not create mistakes. Weak-area accuracy excludes skips; deliberate practice skips are shown separately from unanswered mock items. The daily queue treats a deliberate skip as today's decision, but does not mark that item as permanently answered.
- Question hints are learning aids; assisted attempts are distinguishable from independent attempts. Original practice questions remain labelled original, and imported questions remain user-imported.
- Issue reports are stored locally in the existing notes map. Only a manually initiated Markdown export includes the fields deliberately entered in the issue report. The rest of the learner's saved notes and draft code are not part of that export. Local backups continue to include learning records.
- Official PYQ references store metadata and links, not bundled official papers or full copied questions. Learners can consult the source paper and key when connected and use the local reference index and tracker offline. Metadata verified against the published official key is not represented as explicitly final unless the source confirms that status.
- Existing marks, numeric tolerance, absolute exam deadline, draft keys, localStorage version and backup format stay compatible. The normal service worker update notice remains user-controlled.

### How to review

Use Practice Arena for topic, mixed and guess-or-skip practice; use Study Library for prerequisites and content reporting. Open Resource Explorer for official PYQ references and Learning Tools → Issue reports for saved issue drafts.

Tests and content audit scope are recorded in the related source test files and PYQ audit documentation. Verification of every official paper, key and topic is a separate ongoing editorial task; do not promote an unverified candidate to the verified index merely to increase the count.

## Coverage and next steps

- Mixed and guess-or-skip modes operate on the existing 499 original scored questions.
- Twenty-one questions have authored three-stage hints; 478 use clearly labelled general solving prompts. Remaining question-specific hints require editorial work and review.
- All 152 syllabus topic rows have explicit prerequisite mappings (including foundations with no prerequisite); 208 topic-to-topic links have valid targets and are acyclic. Selected subtopics and programming chapters include more specific links.
- The official reference index contains 56 entries across five 2024/2026 CS and DA master-paper sets. Nine use an explicitly labelled final answer key and 47 use published keys whose final status is not confirmed. See [PYQ audit](PYQ_AUDIT.md) and [remaining references](PYQ_REMAINING.csv). Question text, PDFs and solutions are not bundled, and the reference index is separate from scored original practice.
- Reports from active mocks are intentionally available after submission in the result review, not during the timed exam. This prevents accidental interruption or topic disclosure. Blind practice shows question report controls only after the decision is submitted.

## Regression commands

Run `npm test` and `node scripts/coverage.mjs --check`. With a locally running server, Python Playwright and axe-core, run `tests/exam_phases_browser.py`, `tests/practice_modes_browser.py`, `tests/learning_support_browser.py` and `tests/pyq_browser.py`. The integrated browser test deliberately disconnects the network after app installation, verifies local reports and export, prerequisite and PYQ topic routing, and audits the three new/updated surfaces in both themes at three screen widths.
