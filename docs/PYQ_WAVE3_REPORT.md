# GATE Helper — Wave 3 recent previous-year papers

Date: 2026-12-30 (IST). This local release expands the Wave 1–2 answer-sheet pilot from 119 to 585 question references. It does not distribute the original questions, options, figures, or PDFs.

## Coverage

| Paper | Questions | Marks | Official key status | Current scope | Unresolved scope |
|---|---:|---:|---|---:|---:|
| [2024 CS1](pyq/2024-CS1.md) | 65 | 100 | Final | 56 | 9 |
| [2024 CS2](pyq/2024-CS2.md) | 65 | 100 | Final | 64 | 1 |
| [2024 DA](pyq/2024-DA.md) | 65 | 100 | Final | 62 | 3 |
| [2025 CS1](pyq/2025-CS1.md) | 65 | 100 | Published | 63 | 2 |
| [2025 CS2](pyq/2025-CS2.md) | 65 | 100 | Published | 61 | 4 |
| [2025 DA](pyq/2025-DA.md) | 65 | 100 | Published | 65 | 0 |
| [2026 CS1](pyq/2026-CS1.md) | 65 | 100 | Published | 40 | 25 |
| [2026 CS2](pyq/2026-CS2.md) | 65 | 100 | Published | 52 | 13 |
| [2026 DA](pyq/2026-DA.md) | 65 | 100 | Published | 50 | 15 |
| **Total** | **585** | **900** | **195 final / 390 published rows** | **513** | **72** |

All 9 have 15 GA and 85 paper-specific marks; DA alone has 195 questions and 300 marks. After initial paper extraction and tagging, three separate reviewers independently checked all 585 question numbers, types, marks, answer keys, key page positions and local master-paper physical pages, reporting no discrepancies. Sources: the official archive and organiser key URLs in each evidence document. They did not independently re-solve all questions or independently reclassify each syllabus tag. 2025–2026 key final status is not established; published keys are explicitly labelled. Historical (legacy) flags: zero assigned, not proof of absence of historical content. The original 56 metadata records and storage keys remain unchanged.

## UI and offline changes

- All nine Exam Studio paper cards are complete; each opens a 180-minute sheet, allows MCQ, MSQ and NAT entry, flags review, persists responses and scores with official-key metadata. PDF reading remains external; use a separately downloaded official PDF when offline.
- Resource Explorer filters by year, paper, subject, topic and relevance; new pagination renders up to 24 cards instead of all 585 simultaneously.
- Service worker cache version advanced from classic32 to classic33; the metadata ships as nine small local files (about 97 KB total, uncompressed). No new runtime dependencies, storage key changes or licensing changes.
- Original 2024 DA marks-to-all rule and inclusive NAT ranges retained. Missing or invalid metadata still prevents a full score.

## Verification

| Check | Observed result |
|---|---|
| Independent official metadata audits | 585/585 match |
| Focused PYQ reference and scoring tests | 38 passed, 0 failed |
| npm test (Node 24.24.0) | 316 passed, 0 failed, 0 skipped |
| Python Playwright / Chromium | Passed catalogue pagination, filtering, topic navigation, tracking, mobile 320px layout, themes, timer, reload, complete scoring, and synthetic incomplete/empty-paper handling |
| Real service worker / offline Playwright | Passed offline reload with 585 records, all nine complete paper cards, response persistence and scoring |
| Coverage check | Passed; unchanged curriculum metrics |
| Git diff whitespace check | Passed |

The initial new offline browser test had an invalid regex locator; this test-only selector was corrected and the browser suite passed on rerun. No full-suite reruns were necessary after that Python-only fix. Graphify refresh was attempted offline but blocked because the pinned graphifyy dependency was unavailable in the local cache. No fresh axe sweep, Firefox/Safari, physical mobile hardware, mathematical re-solving, live external PDF load in the app or deployment was performed.

## Remaining work

- Review the 72 unresolved primary syllabus scope flags, including retained legacy review flags in the original 56 records (these flags are not assertions that the referenced topics are out of scope).
- Establish final-key status for six 2025–2026 papers.
- Older CS years 2007–2023 remain unindexed; verify archived master papers, keys and syllabus changes before adding them. DA began in 2024.
- See [remaining tracker](PYQ_REMAINING.csv) for each unresolved question number and older-year work.

No external GitHub branch or deployment was updated by this local release.
