Historical material. Use the root README.md for current v4 instructions.

# Assessment engine
## Bank audit
337 original GATE-style questions, not official PYQs. All question IDs and stems are unique. Every record has a canonical subject and topic ID found in the official-baseline syllabus; topic labels are human-readable. Structured questions have four choices, zero-based MCQ answers, exact-set MSQ answers, or finite NAT answer and tolerance. The bank is numerically weighted; many questions use mathematically checked parameter variations. It is a starter bank, not complete coverage of every subtopic.

| Track | 1 mark | 2 marks | Total |
|---|---:|---:|---:|
| CS | 102 | 83 | 185 |
| DA | 71 | 57 | 128 |
| GA | 13 | 11 | 24 |
| Total | 186 | 151 | 337 |

Types: 175 MCQ, 22 MSQ, 140 NAT. Each item includes answer, explanation, sourceType, difficulty, topic and topicId. No official question years, sessions, historical rank data, or proprietary question source claims are fabricated.

## Full mock generation
CS mock: GA 5×1 + 5×2 = 15; engineering mathematics 5×1 + 4×2 = 13; remaining core 20×1 + 26×2 = 72. DA: GA 15, paper core 25×1 + 30×2 = 85. Both: 65 unique questions and 100 marks. Randomized within subject buckets, round-robin subject selection; not intended to reproduce any specific official paper's difficulty or exact type proportions.

MCQ wrong = -marks/3; MSQ exact set only; wrong MSQ/NAT and blank responses = 0. NAT compares numeric response to tolerance. Exam deadline is absolute wall-clock time. Stored draft resumes after refresh, and automatically submits on the next app tick after the deadline (including reopen after closing the browser). Session progress is saved locally; response and review state persist. Time per question is an approximation of foreground active question time, not a precise attention measure.

Draft keys: id, track, questions (IDs), index, answers, reviews, visited, seconds, deadline, startedAt, activeSince. Results calculate raw score, positive and negative marks, counts, accuracy, question-type and subject aggregates, and response-level timing. Incorrect and unattempted questions are automatically logged in Mistake Lab. Timer cannot prevent deliberate browser storage manipulation in a local-only personal simulator.

## QA
Verified through the root's independent Node integration checks (including 65/100 exact generation, CS math allocation, MCQ negative scoring, MSQ exact matching, NAT tolerance, calculator arithmetic, bank integrity and schema). UI features: practice filters, exact feedback, bookmarks, confidence, submitted response summary, palette and review state, mock recovery, scientific calculator with a bounded expression parser (no JS eval), error classification and retry links. Browser-level QA and visual status are tracked in the release report. No claims of official examination rank or exhaustive PYQ collection are made.
