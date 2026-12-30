# Exam Studio — official PYQ answer-sheet pilot

Date: 29 December 2026 (IST). Based on the verified GitHub main commit
`f65c62119af914523f18d318c6bd8a0fa6526d29`.
Wave 1 and Wave 2 implemented in local review branch `pyq-answer-sheet`.
The local branch uses an exact tracked-tree snapshot of that commit; its
synthetic local parent SHA is not the remote commit ID. The handoff patch is
against the exact GitHub base tree. No GitHub push, merge or deployment.

## Delivered

- Nine paper metadata registries; existing 56 reference IDs and original
  fields preserved. Each has a new scope flag, initially unresolved.
- 2024 DA complete: 65 references (63 added), 100 marks; 62 current and
  3 unresolved scope labels. Independent reviewer compared every key row
  and physical page with the official two-page final-key screenshots and
  supplied master PDF, with no discrepancies. No official key PDF was saved
  locally; visual review online resolved merged digits in text extraction.
  See [source evidence](pyq/2024-DA.md). Topic classifications not
  independently audited; final-key review is not independent mathematical
  re-solving.
- Exam Studio previous-year paper picker, verified coverage, CS/DA filters,
  original PDF links; complete papers first. Zero-indexed papers cannot
  start. Partial papers may be tried but cannot receive full-paper scores.
- Answer sheet includes MCQ/MSQ/NAT input, 65-question palette, mark for
  review, clear, previous/next, 180-minute absolute timer, automatic
  submission, save/exit/resume, and the existing scientific calculator.
- Official-key scoring: exact option sets, alternate answers, inclusive
  decimal intervals, negative MCQ marking, MTA including blanks, invalid
  key returns no score. The generated-mock scoring path is unchanged.
- Subject results with study links, key and scope labels after submission.
  Resource reference catalogue supports relevance filtering.
- Single saved PYQ sheet in existing study storage/backup, optional field
  with backward-compatible normalization. No new storage key or runtime
  dependency. As with local study tools, this is not a secure proctored
  exam; other tabs and external keys remain accessible. Concurrent edits
  to the same PYQ sheet in multiple tabs have not been tested. Only one
  PYQ answer sheet/result is retained; replacing it asks for confirmation.
- All nine static metadata files precached (cache classic32). Official PDFs
  remain external; learners can use their downloaded copies offline.
  No question text, options, figures or PDF included.

## Evidence and tests

| Check | Executed result |
|---|---|
| Baseline registry + offline targeted tests | 16/16 passed after Wave 1 |
| Scoring agent: scoring and practice modes | 37/37 passed |
| Final combined targeted Node suite (scoring, practice modes, references, offline, backup) | 79/79 passed |
| Last reference-only schema and scope assertions | 7/7 passed |
| Integrated `tests/pyq_browser.py` with local Chromium | Passed after final UI refinements; previous catalogue flow, 9 cards, pilot first, empty disabled, mobile 320px, review, save/reload/resume, dark/light, correct score, partial guard, auto-submit |
| Independent key and page cross-check | 65/65 no discrepancies; all-correct 100, all blank 2 (Q59 MTA) |
| Independent Chromium active sheet | 320px, no page errors/overflow; MCQ/MSQ/NAT, invalid NAT preserves last valid answer, review, expiry; axe 0 on checked UI |
| Independent warm-offline browser | SW controlled; offline reload, resume exact draft, answer and submit offline, correct score 4/100, GA study routing, no JS errors; dark result axe 0, no overflow |
| Desktop visual inspection | Picker and answer sheet visually inspected at 1440px; existing layout retained |
| Graphify refresh | Attempted offline; pinned graphifyy dependency unavailable |
| Full npm suite, other browsers/devices, live official PDF download in browser, concurrent PYQ edits, independently audited syllabus tags | Not run / not established |

Tests used Node 24 and locally available Chromium. Browser test runs use
a development-only browser/axe installation; no new app dependency.
No full-suite reruns at the pilot stage; full integration is due at Wave 5.

## Gate and outstanding work

119/585 indexed; 466 remain. 2024 DA is the only complete paper.
The other eight: 2024 CS1 (58), CS2 (65), 2025 CS1/CS2/DA (65 each),
2026 CS1 (42), CS2 (54), DA (52). Official source files from the user stay
outside Git. Official keys must be reviewed visually where text is ambiguous.
Do not promote published keys to final without evidence. Older papers,
written solutions, interactive explanations and mixed exams remain later scope.

Owner must try the 2024 DA screen and approve before Wave 3. Do not push
or deploy without separate explicit permission.
