# Combined original CS question quality update

Base: local snapshot `5c4856e` of GitHub `ga-question-quality` at `102f7ac707443dbf5d285418fcd1eb2d7c4474f8`. GitHub blob hashes for the modified existing files and the syllabus matched. Digital Logic and Engineering Mathematics work from their earlier main-based branches was transferred as subject records, not as a merge of main or its generated files. No push or deployment.

## Scope and compatibility

| Subject | Topic rows | Previous active | Original additions | Archived duplicates | Now active | Retained records |
|---|---:|---:|---:|---:|---:|---:|
| Digital Logic | 5 | 25 | 8 | 14 | 19 | 33 |
| Engineering Mathematics | 15 | 37 | 20 | 12 | 45 | 57 |
| Programming & Data Structures | 9 | 25 | 17 | 13 | 29 | 42 |
| Operating Systems | 8 | 26 | 16 | 13 | 29 | 42 |
| Total | 37 | 113 | 61 | 52 | 122 | 174 |

The 419 unrelated records (including all GA records) are unchanged. All 532 old IDs retained; all legacy audited correct option text, correct indices/values, prompts, topic IDs, marks and types unchanged. All 37 topic rows in scope have ≥3 active questions. There are 593 stored records: 521 active and 72 archived (20 previously archived GA, 52 newly archived CS). The existing GA archive mechanism excludes retired variants from new assessments and preserves their historical reviews and correct-attempt credit; no new app behavior or storage keys were introduced. Archived items still have improved explanations. Existing incorrect choices were improved in 26 arrays while preserving the correct option. Historical reviews that reconstruct question data by ID may show updated incorrect option text. No human-reviewed flags set.

### Digital Logic

Rebased all 25 legacy explanations and eight original questions from the prior Digital Logic work. Old keys/topic IDs matched the GA base. Before editing, 21 numerical keys were independently computed and four conceptual keys manually checked; no incorrect key or topic mapping identified. Seven MCQ distractor arrays revised. The GA branch already hides retired questions for new assignments, so retire cs-dl-006–013, 015–019 and cs-dl-concept-03, keeping one representative of each numeric template and all archived IDs. Active coverage: Boolean 3, K-map 3, combinational 4, sequential 4, numbers 5. New problems cover De Morgan, minterm grouping and don't-care, JK/D state tracing, full adder, signed overflow, binary32. Existing K-map group question assumes a valid rectangle and explains the restriction. All 33 records have the method and common-mistake explanation; every wrong choice names its misconception. No copied previous-year questions.

### CS Engineering Mathematics (cs-math)

- On ga-question-quality's local matching snapshot 5c4856e: 37 active existing records; all 37 IDs match the earlier math audit records, with identical original keys, prompts, marks, correct answer text, topic and all other metadata besides explanation and six wrong-option sets. Previously released explanations were checked again against the earlier editorial audit and numerical computations. No wrong key or wrong topic mapping identified. All 37 original explanations strengthened; six distractor sets use real incorrect counting rules or determinant operations.
- Reused 17 distinct original math questions from the previous branch; added three distinct new questions (complement counting, adjacent-book arrangement, rank–nullity). No copied PYQs. Retired 12 existing number-only variants (cs-math-007–013, cs-math-015–019) using existing generic retired flag; IDs, key indices/values and correct option text preserved. One representative remains active from each family. No deletion or new numerical-only prompt clones.
- Total 57 stored records (37 existing + 20 original additions), 45 active, 12 retired. Every one of the 15 syllabus topic IDs has exactly 3 active, digit-normalized distinct question templates. All review flags remain pending.
- Independent local component verification in isolated temporary assembly: mathematical compatibility comparison succeeded; final subject-specific tests 8/8 passed (enumeration, arithmetic, calculus, probability, conceptual assertions, GF coefficients, matching, matrix row elimination). Initial test run identified a cross-VM array comparison in the new archive assertion; fixed assertion via Array.from; then 8/8 passed. No separate npm, global coverage or browser test run by this agent.
- Uncertainty / caveats: no human review claimed; digit-normalization does not prove semantic uniqueness, but added tasks are distinct by manual comparison. Historical wrong choices in the six edited records can display improved option text; correct index and value preserved. Retired records depend on existing GA archive behavior, not on new app changes.
## CS Programming & Data Structures audit (cs-ds)

Pre-edit: 25 existing rows, all nine topic IDs valid. 21 numerical keys independently recomputed (array addresses, perfect-tree counts, six concept NATs); four other conceptual questions manually reasoned. No incorrect key, duplicate options or topic mapping found. Explanations were too short. Thirteen extra number-only clones (cs-ds-006–012, cs-ds-014–019) repeat the same two operations as cs-ds-005 and cs-ds-013. Retire those copies using existing GA-branch semantics, keeping their original IDs, prompt, key and metadata. Six legacy numeric MCQ distractor sets lacked misconception-based alternatives.

After: 17 original questions across nine topic IDs, 42 stored / 29 active / 13 retired. Every stored explanation contains worked method and common mistake; every incorrect MCQ/MSQ choice has a specific named error. Six weak numeric distractor arrays rewritten while preserving correct position and text; historical wrong-answer display may show updated distractor text if rebuilt by ID. No legacy key, ID, prompt, topic mapping or marks changed. No human-reviewed flags. New tasks cover C argument passing/static lifetime/short-circuiting, recursive returns and invocation count, row-major addressing and shift costs, circular queue, link rewiring/cycle meeting, postorder traversal, BST deletion/path constraints, heap insertion/construction, directed degree and sparse graph representation.

| Topic | Before | Active after |
|---|---:|---:|
| c | 2 | 5 |
| recursion | 1 | 3 |
| arrays | 8 | 3 |
| stacks | 2 | 3 |
| linked | 1 | 3 |
| trees | 8 | 3 |
| bst | 1 | 3 |
| heap | 1 | 3 |
| graphs | 1 | 3 |

Checks actually run: pre-edit Node numeric audit (21/21); native C17 compilation/execution verified six stored answers including sizeof, function parameters, static local, short circuit and recursion cases (6/6). Focused Node tests on a detached synthesized data snapshot (first run revealed two cross-realm prototype assertions; after converting VM arrays, 6/6 passed). Baseline record-by-record comparison: 25/25 all existing non-explanation/non-option fields equal; six distractor arrays changed, correct values unchanged. No npm, coverage or browser run by this subject agent.

Uncertainties / limitations: legacy cs-ds-001 asks about an “ordinary C object”; its x-> option is incomplete as an expression, but is kept as an operator-level distraction and explained. The legacy linked-list insertion complexity assumes constant pointer manipulation once a node is available. No official PYQ or external review claimed. Simulated/model-based checks validate stored numerical keys and conceptual cases but cannot substitute for independent human review or full syllabus-depth coverage. Archived IDs retained; the baseline application already supports retirement.
## Operating Systems (cs-os)

### Before editing
- Audited all 26 existing bank items against eight topic IDs. 21 numerical answers recomputed with integer arithmetic or simulation; 5 conceptual keys checked manually. No incorrect key or mismapped topic ID found.
- Questions cs-os-005–012 (VPN width) and cs-os-013–018 (same-arrival FCFS total wait) were number-only variants. cs-os-gap-01 repeats the fork-doubling reasoning from cs-os-concept-02; the former additionally counts only new children.
- Weak distractors: cs-os-007,009,010 and cs-os-013,015 contain arbitrary neighboring values. cs-os-002 lists two near-equivalent FIFO policies. cs-os-004 has implausible deadlock/compiler distractors.
- All explanations were very short. Every existing ID, prompt, key index/value, correct option text and topic ID will remain. Historical retired variants retain IDs and original marks. No human review is claimed. Existing fork questions assume every successful fork returns into the sequence in both parent and child; retained explanations explicitly state this.

### After editing

Retired 13 number-only or semantic duplicates while retaining accessible historical records: cs-os-006–012, cs-os-014–018, and cs-os-gap-01. cs-os-005 and cs-os-013 remain as the first versions of their respective calculation templates; the average-waiting-time concept item is retained as a distinct requested output. Added 16 original questions with distinct reasoning tasks; 42 total, 29 active.

| Topic | Before active | After active |
|---|---:|---:|
| System calls | 2 | 3 |
| Processes, threads & IPC | 2 | 4 |
| Concurrency & synchronization | 1 | 3 |
| Deadlock | 1 | 3 |
| CPU scheduling | 8 | 5 |
| I/O scheduling | 1 | 3 |
| Memory management & virtual memory | 10 | 5 |
| File systems | 1 | 3 |

All active and retired questions now have explicit method/common-mistake explanations. Each wrong answer in all existing and new choice questions names a specific misconception. Seven legacy wrong-option sets were revised, preserving the original correct option text/index. System-call round trip and argument checking, process isolation and shared-memory IPC, lost updates and semaphore ordering, Banker and rank-based prevention, SRTF and round robin, SSTF and SCAN, translation and TLB, indexed and linked file allocation add different skills, not just substitute numbers.

Uncertainties: terminology assumes the conventional abstract OS models explicitly stated in prompts/explanations. The existing two fork questions assume the calls return to the remaining sequence in both parent and child; historical gap question preserved and retired. The existing ordinary fixed-block file question assumes no compression or inline storage. Question review flags remain pending. This covers every current OS topic row, not every GATE subtopic or difficulty. Before editing, Python verified all 21 old numerical keys; the combined suite includes independent JS calculations/simulations for those keys and all new quantitative answers. No standalone npm, browser or coverage checks run by this agent; the lead runs the combined suite.

## Integration notes

- One cache bump from classic38 to classic39; no changes to the service worker's caching logic.
- GA-specific regression fixtures select the GA subject explicitly so adding archived CS items does not inadvertently change the fixture. Existing assertions are intact.
- The combined subject-specific tests independently recompute numerical answers and check active topic minimums, unique IDs, explanations, and retired historical scoring. Digit normalization is a heuristic, not proof of semantic diversity.
- Existing GA content, original PYQ metadata and all other subjects left unchanged.
- Browser tests intentionally skipped. Full independent human review pending.
- Optional private Graphify refresh could not run: pinned graphifyy 0.9.133 unavailable in the offline dependency cache. No dependency added.

## Combined verification (actual results)

- Node 24.24.0 / Python 3.12.16. One `npm test` run: 384 passed, 1 failed of 385; no skips or cancellations. The failure was the old Roadmap fixture expecting one correct logic answer to complete practice after lesson completion. Logic now has three distinct active questions. Updated the fixture to assert no completion after duplicated attempts or just two distinct correct answers, completion after three, and preserved the one-question-topic behavior using an explicit single-question pool. No production logic changed.
- As requested, did not rerun the full suite. Targeted `node --test tests/roadmap-plan.mjs` after this fixture correction: 15/15 passed. This confirms the only observed failure is resolved in the targeted run, not a second full-suite pass.
- `node tests/questions.mjs --write`: passed; 521 active questions, 369 distinct digit-normalized templates, 200 mock papers checked.
- Coverage generator executed, followed by one `node scripts/coverage.mjs --check`: passed. All 152 current topic rows have at least one practice item (scope-specific minimum is 3).
- Browser tests not run per instruction. All human review remains pending.
