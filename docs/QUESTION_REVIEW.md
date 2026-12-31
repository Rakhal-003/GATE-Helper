# Practice bank and review ledger

The current milestone is 12 distinct prompt templates in every subject. The longer-term target is 40 per subject. Counts use the text after replacing each run of ASCII digits with #. Variants count additional rows beyond the first occurrence. This heuristic can miss paraphrases. The original v4 bank contains 337 items. Concept IDs identify newly written numerical questions. Counts exclude retired items retained solely for historical review.

| Subject | v4 templates | Now | Variants | Items | To reach 40 |
|---|---:|---:|---:|---:|---:|
| cs-math | 39 | 45 | 0 | 45 | 0 |
| cs-dl | 14 | 19 | 0 | 19 | 21 |
| cs-coa | 8 | 14 | 12 | 26 | 26 |
| cs-ds | 23 | 29 | 0 | 29 | 11 |
| cs-alg | 8 | 14 | 12 | 26 | 26 |
| cs-toc | 9 | 15 | 12 | 27 | 25 |
| cs-compiler | 9 | 15 | 12 | 27 | 25 |
| cs-os | 23 | 29 | 0 | 29 | 11 |
| cs-db | 8 | 14 | 12 | 26 | 26 |
| cs-cn | 8 | 14 | 12 | 26 | 26 |
| da-prob | 12 | 18 | 12 | 30 | 22 |
| da-la | 9 | 15 | 9 | 24 | 25 |
| da-opt | 6 | 12 | 12 | 24 | 28 |
| da-ds | 12 | 18 | 12 | 30 | 22 |
| da-db | 10 | 16 | 12 | 28 | 24 |
| da-ml | 18 | 24 | 11 | 35 | 16 |
| da-ai | 7 | 13 | 12 | 25 | 27 |
| ga | 39 | 45 | 0 | 45 | 0 |

## Independent review

Solve without consulting the stored answer. Compare the result and any tolerance. Check the explanation for assumptions and arithmetic. Confirm the topic key against the syllabus. Record each completed check and the actual reviewer in the reviews object in dist/data/questions.js. Clear the record on substantive edits. Regenerate with node tests/questions.mjs --write. An empty box means pending. A schema check alone cannot verify an answer.

| Question | Answer | Explanation | Topic | Reviewed by |
|---|---|---|---|---|
| cs-math-001 | ☐ | ☐ | ☐ | Pending |
| cs-math-002 | ☐ | ☐ | ☐ | Pending |
| cs-math-003 | ☐ | ☐ | ☐ | Pending |
| cs-math-004 | ☐ | ☐ | ☐ | Pending |
| cs-math-005 | ☐ | ☐ | ☐ | Pending |
| cs-math-006 | ☐ | ☐ | ☐ | Pending |
| cs-math-007 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-008 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-009 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-010 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-011 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-012 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-013 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-014 | ☐ | ☐ | ☐ | Pending |
| cs-math-015 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-016 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-017 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-018 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-019 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-001 | ☐ | ☐ | ☐ | Pending |
| cs-dl-002 | ☐ | ☐ | ☐ | Pending |
| cs-dl-003 | ☐ | ☐ | ☐ | Pending |
| cs-dl-004 | ☐ | ☐ | ☐ | Pending |
| cs-dl-005 | ☐ | ☐ | ☐ | Pending |
| cs-dl-006 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-007 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-008 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-009 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-010 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-011 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-012 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-013 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-014 | ☐ | ☐ | ☐ | Pending |
| cs-dl-015 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-016 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-017 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-018 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-019 | ☐ | ☐ | ☐ | Archived · pending |
| cs-coa-001 | ☐ | ☐ | ☐ | Pending |
| cs-coa-002 | ☐ | ☐ | ☐ | Pending |
| cs-coa-003 | ☐ | ☐ | ☐ | Pending |
| cs-coa-004 | ☐ | ☐ | ☐ | Pending |
| cs-coa-005 | ☐ | ☐ | ☐ | Pending |
| cs-coa-006 | ☐ | ☐ | ☐ | Pending |
| cs-coa-007 | ☐ | ☐ | ☐ | Pending |
| cs-coa-008 | ☐ | ☐ | ☐ | Pending |
| cs-coa-009 | ☐ | ☐ | ☐ | Pending |
| cs-coa-010 | ☐ | ☐ | ☐ | Pending |
| cs-coa-011 | ☐ | ☐ | ☐ | Pending |
| cs-coa-012 | ☐ | ☐ | ☐ | Pending |
| cs-coa-013 | ☐ | ☐ | ☐ | Pending |
| cs-coa-014 | ☐ | ☐ | ☐ | Pending |
| cs-coa-015 | ☐ | ☐ | ☐ | Pending |
| cs-coa-016 | ☐ | ☐ | ☐ | Pending |
| cs-coa-017 | ☐ | ☐ | ☐ | Pending |
| cs-coa-018 | ☐ | ☐ | ☐ | Pending |
| cs-ds-001 | ☐ | ☐ | ☐ | Pending |
| cs-ds-002 | ☐ | ☐ | ☐ | Pending |
| cs-ds-003 | ☐ | ☐ | ☐ | Pending |
| cs-ds-004 | ☐ | ☐ | ☐ | Pending |
| cs-ds-005 | ☐ | ☐ | ☐ | Pending |
| cs-ds-006 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-007 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-008 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-009 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-010 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-011 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-012 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-013 | ☐ | ☐ | ☐ | Pending |
| cs-ds-014 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-015 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-016 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-017 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-018 | ☐ | ☐ | ☐ | Archived · pending |
| cs-ds-019 | ☐ | ☐ | ☐ | Archived · pending |
| cs-alg-001 | ☐ | ☐ | ☐ | Pending |
| cs-alg-002 | ☐ | ☐ | ☐ | Pending |
| cs-alg-003 | ☐ | ☐ | ☐ | Pending |
| cs-alg-004 | ☐ | ☐ | ☐ | Pending |
| cs-alg-005 | ☐ | ☐ | ☐ | Pending |
| cs-alg-006 | ☐ | ☐ | ☐ | Pending |
| cs-alg-007 | ☐ | ☐ | ☐ | Pending |
| cs-alg-008 | ☐ | ☐ | ☐ | Pending |
| cs-alg-009 | ☐ | ☐ | ☐ | Pending |
| cs-alg-010 | ☐ | ☐ | ☐ | Pending |
| cs-alg-011 | ☐ | ☐ | ☐ | Pending |
| cs-alg-012 | ☐ | ☐ | ☐ | Pending |
| cs-alg-013 | ☐ | ☐ | ☐ | Pending |
| cs-alg-014 | ☐ | ☐ | ☐ | Pending |
| cs-alg-015 | ☐ | ☐ | ☐ | Pending |
| cs-alg-016 | ☐ | ☐ | ☐ | Pending |
| cs-alg-017 | ☐ | ☐ | ☐ | Pending |
| cs-alg-018 | ☐ | ☐ | ☐ | Pending |
| cs-toc-001 | ☐ | ☐ | ☐ | Pending |
| cs-toc-002 | ☐ | ☐ | ☐ | Pending |
| cs-toc-003 | ☐ | ☐ | ☐ | Pending |
| cs-toc-004 | ☐ | ☐ | ☐ | Pending |
| cs-toc-005 | ☐ | ☐ | ☐ | Pending |
| cs-toc-006 | ☐ | ☐ | ☐ | Pending |
| cs-toc-007 | ☐ | ☐ | ☐ | Pending |
| cs-toc-008 | ☐ | ☐ | ☐ | Pending |
| cs-toc-009 | ☐ | ☐ | ☐ | Pending |
| cs-toc-010 | ☐ | ☐ | ☐ | Pending |
| cs-toc-011 | ☐ | ☐ | ☐ | Pending |
| cs-toc-012 | ☐ | ☐ | ☐ | Pending |
| cs-toc-013 | ☐ | ☐ | ☐ | Pending |
| cs-toc-014 | ☐ | ☐ | ☐ | Pending |
| cs-toc-015 | ☐ | ☐ | ☐ | Pending |
| cs-toc-016 | ☐ | ☐ | ☐ | Pending |
| cs-toc-017 | ☐ | ☐ | ☐ | Pending |
| cs-toc-018 | ☐ | ☐ | ☐ | Pending |
| cs-toc-019 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-001 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-002 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-003 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-004 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-005 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-006 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-007 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-008 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-009 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-010 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-011 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-012 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-013 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-014 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-015 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-016 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-017 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-018 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-019 | ☐ | ☐ | ☐ | Pending |
| cs-os-001 | ☐ | ☐ | ☐ | Pending |
| cs-os-002 | ☐ | ☐ | ☐ | Pending |
| cs-os-003 | ☐ | ☐ | ☐ | Pending |
| cs-os-004 | ☐ | ☐ | ☐ | Pending |
| cs-os-005 | ☐ | ☐ | ☐ | Pending |
| cs-os-006 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-007 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-008 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-009 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-010 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-011 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-012 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-013 | ☐ | ☐ | ☐ | Pending |
| cs-os-014 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-015 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-016 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-017 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-018 | ☐ | ☐ | ☐ | Archived · pending |
| cs-db-001 | ☐ | ☐ | ☐ | Pending |
| cs-db-002 | ☐ | ☐ | ☐ | Pending |
| cs-db-003 | ☐ | ☐ | ☐ | Pending |
| cs-db-004 | ☐ | ☐ | ☐ | Pending |
| cs-db-005 | ☐ | ☐ | ☐ | Pending |
| cs-db-006 | ☐ | ☐ | ☐ | Pending |
| cs-db-007 | ☐ | ☐ | ☐ | Pending |
| cs-db-008 | ☐ | ☐ | ☐ | Pending |
| cs-db-009 | ☐ | ☐ | ☐ | Pending |
| cs-db-010 | ☐ | ☐ | ☐ | Pending |
| cs-db-011 | ☐ | ☐ | ☐ | Pending |
| cs-db-012 | ☐ | ☐ | ☐ | Pending |
| cs-db-013 | ☐ | ☐ | ☐ | Pending |
| cs-db-014 | ☐ | ☐ | ☐ | Pending |
| cs-db-015 | ☐ | ☐ | ☐ | Pending |
| cs-db-016 | ☐ | ☐ | ☐ | Pending |
| cs-db-017 | ☐ | ☐ | ☐ | Pending |
| cs-db-018 | ☐ | ☐ | ☐ | Pending |
| cs-cn-001 | ☐ | ☐ | ☐ | Pending |
| cs-cn-002 | ☐ | ☐ | ☐ | Pending |
| cs-cn-003 | ☐ | ☐ | ☐ | Pending |
| cs-cn-004 | ☐ | ☐ | ☐ | Pending |
| cs-cn-005 | ☐ | ☐ | ☐ | Pending |
| cs-cn-006 | ☐ | ☐ | ☐ | Pending |
| cs-cn-007 | ☐ | ☐ | ☐ | Pending |
| cs-cn-008 | ☐ | ☐ | ☐ | Pending |
| cs-cn-009 | ☐ | ☐ | ☐ | Pending |
| cs-cn-010 | ☐ | ☐ | ☐ | Pending |
| cs-cn-011 | ☐ | ☐ | ☐ | Pending |
| cs-cn-012 | ☐ | ☐ | ☐ | Pending |
| cs-cn-013 | ☐ | ☐ | ☐ | Pending |
| cs-cn-014 | ☐ | ☐ | ☐ | Pending |
| cs-cn-015 | ☐ | ☐ | ☐ | Pending |
| cs-cn-016 | ☐ | ☐ | ☐ | Pending |
| cs-cn-017 | ☐ | ☐ | ☐ | Pending |
| cs-cn-018 | ☐ | ☐ | ☐ | Pending |
| da-prob-001 | ☐ | ☐ | ☐ | Pending |
| da-prob-002 | ☐ | ☐ | ☐ | Pending |
| da-prob-003 | ☐ | ☐ | ☐ | Pending |
| da-prob-004 | ☐ | ☐ | ☐ | Pending |
| da-prob-005 | ☐ | ☐ | ☐ | Pending |
| da-prob-006 | ☐ | ☐ | ☐ | Pending |
| da-prob-007 | ☐ | ☐ | ☐ | Pending |
| da-prob-008 | ☐ | ☐ | ☐ | Pending |
| da-prob-009 | ☐ | ☐ | ☐ | Pending |
| da-prob-010 | ☐ | ☐ | ☐ | Pending |
| da-prob-011 | ☐ | ☐ | ☐ | Pending |
| da-prob-012 | ☐ | ☐ | ☐ | Pending |
| da-prob-013 | ☐ | ☐ | ☐ | Pending |
| da-prob-014 | ☐ | ☐ | ☐ | Pending |
| da-prob-015 | ☐ | ☐ | ☐ | Pending |
| da-prob-016 | ☐ | ☐ | ☐ | Pending |
| da-prob-017 | ☐ | ☐ | ☐ | Pending |
| da-prob-018 | ☐ | ☐ | ☐ | Pending |
| da-la-001 | ☐ | ☐ | ☐ | Pending |
| da-la-002 | ☐ | ☐ | ☐ | Pending |
| da-la-003 | ☐ | ☐ | ☐ | Pending |
| da-la-004 | ☐ | ☐ | ☐ | Pending |
| da-la-005 | ☐ | ☐ | ☐ | Pending |
| da-la-006 | ☐ | ☐ | ☐ | Pending |
| da-la-007 | ☐ | ☐ | ☐ | Pending |
| da-la-008 | ☐ | ☐ | ☐ | Pending |
| da-la-009 | ☐ | ☐ | ☐ | Pending |
| da-la-010 | ☐ | ☐ | ☐ | Pending |
| da-la-011 | ☐ | ☐ | ☐ | Pending |
| da-la-012 | ☐ | ☐ | ☐ | Pending |
| da-la-013 | ☐ | ☐ | ☐ | Pending |
| da-la-014 | ☐ | ☐ | ☐ | Pending |
| da-la-015 | ☐ | ☐ | ☐ | Pending |
| da-la-016 | ☐ | ☐ | ☐ | Pending |
| da-la-017 | ☐ | ☐ | ☐ | Pending |
| da-la-018 | ☐ | ☐ | ☐ | Pending |
| da-opt-001 | ☐ | ☐ | ☐ | Pending |
| da-opt-002 | ☐ | ☐ | ☐ | Pending |
| da-opt-003 | ☐ | ☐ | ☐ | Pending |
| da-opt-004 | ☐ | ☐ | ☐ | Pending |
| da-opt-005 | ☐ | ☐ | ☐ | Pending |
| da-opt-006 | ☐ | ☐ | ☐ | Pending |
| da-opt-007 | ☐ | ☐ | ☐ | Pending |
| da-opt-008 | ☐ | ☐ | ☐ | Pending |
| da-opt-009 | ☐ | ☐ | ☐ | Pending |
| da-opt-010 | ☐ | ☐ | ☐ | Pending |
| da-opt-011 | ☐ | ☐ | ☐ | Pending |
| da-opt-012 | ☐ | ☐ | ☐ | Pending |
| da-opt-013 | ☐ | ☐ | ☐ | Pending |
| da-opt-014 | ☐ | ☐ | ☐ | Pending |
| da-opt-015 | ☐ | ☐ | ☐ | Pending |
| da-opt-016 | ☐ | ☐ | ☐ | Pending |
| da-opt-017 | ☐ | ☐ | ☐ | Pending |
| da-opt-018 | ☐ | ☐ | ☐ | Pending |
| da-ds-001 | ☐ | ☐ | ☐ | Pending |
| da-ds-002 | ☐ | ☐ | ☐ | Pending |
| da-ds-003 | ☐ | ☐ | ☐ | Pending |
| da-ds-004 | ☐ | ☐ | ☐ | Pending |
| da-ds-005 | ☐ | ☐ | ☐ | Pending |
| da-ds-006 | ☐ | ☐ | ☐ | Pending |
| da-ds-007 | ☐ | ☐ | ☐ | Pending |
| da-ds-008 | ☐ | ☐ | ☐ | Pending |
| da-ds-009 | ☐ | ☐ | ☐ | Pending |
| da-ds-010 | ☐ | ☐ | ☐ | Pending |
| da-ds-011 | ☐ | ☐ | ☐ | Pending |
| da-ds-012 | ☐ | ☐ | ☐ | Pending |
| da-ds-013 | ☐ | ☐ | ☐ | Pending |
| da-ds-014 | ☐ | ☐ | ☐ | Pending |
| da-ds-015 | ☐ | ☐ | ☐ | Pending |
| da-ds-016 | ☐ | ☐ | ☐ | Pending |
| da-ds-017 | ☐ | ☐ | ☐ | Pending |
| da-ds-018 | ☐ | ☐ | ☐ | Pending |
| da-db-001 | ☐ | ☐ | ☐ | Pending |
| da-db-002 | ☐ | ☐ | ☐ | Pending |
| da-db-003 | ☐ | ☐ | ☐ | Pending |
| da-db-004 | ☐ | ☐ | ☐ | Pending |
| da-db-005 | ☐ | ☐ | ☐ | Pending |
| da-db-006 | ☐ | ☐ | ☐ | Pending |
| da-db-007 | ☐ | ☐ | ☐ | Pending |
| da-db-008 | ☐ | ☐ | ☐ | Pending |
| da-db-009 | ☐ | ☐ | ☐ | Pending |
| da-db-010 | ☐ | ☐ | ☐ | Pending |
| da-db-011 | ☐ | ☐ | ☐ | Pending |
| da-db-012 | ☐ | ☐ | ☐ | Pending |
| da-db-013 | ☐ | ☐ | ☐ | Pending |
| da-db-014 | ☐ | ☐ | ☐ | Pending |
| da-db-015 | ☐ | ☐ | ☐ | Pending |
| da-db-016 | ☐ | ☐ | ☐ | Pending |
| da-db-017 | ☐ | ☐ | ☐ | Pending |
| da-db-018 | ☐ | ☐ | ☐ | Pending |
| da-ml-001 | ☐ | ☐ | ☐ | Pending |
| da-ml-002 | ☐ | ☐ | ☐ | Pending |
| da-ml-003 | ☐ | ☐ | ☐ | Pending |
| da-ml-004 | ☐ | ☐ | ☐ | Pending |
| da-ml-005 | ☐ | ☐ | ☐ | Pending |
| da-ml-006 | ☐ | ☐ | ☐ | Pending |
| da-ml-007 | ☐ | ☐ | ☐ | Pending |
| da-ml-008 | ☐ | ☐ | ☐ | Pending |
| da-ml-009 | ☐ | ☐ | ☐ | Pending |
| da-ml-010 | ☐ | ☐ | ☐ | Pending |
| da-ml-011 | ☐ | ☐ | ☐ | Pending |
| da-ml-012 | ☐ | ☐ | ☐ | Pending |
| da-ml-013 | ☐ | ☐ | ☐ | Pending |
| da-ml-014 | ☐ | ☐ | ☐ | Pending |
| da-ml-015 | ☐ | ☐ | ☐ | Pending |
| da-ml-016 | ☐ | ☐ | ☐ | Pending |
| da-ml-017 | ☐ | ☐ | ☐ | Pending |
| da-ml-018 | ☐ | ☐ | ☐ | Pending |
| da-ml-019 | ☐ | ☐ | ☐ | Pending |
| da-ai-001 | ☐ | ☐ | ☐ | Pending |
| da-ai-002 | ☐ | ☐ | ☐ | Pending |
| da-ai-003 | ☐ | ☐ | ☐ | Pending |
| da-ai-004 | ☐ | ☐ | ☐ | Pending |
| da-ai-005 | ☐ | ☐ | ☐ | Pending |
| da-ai-006 | ☐ | ☐ | ☐ | Pending |
| da-ai-007 | ☐ | ☐ | ☐ | Pending |
| da-ai-008 | ☐ | ☐ | ☐ | Pending |
| da-ai-009 | ☐ | ☐ | ☐ | Pending |
| da-ai-010 | ☐ | ☐ | ☐ | Pending |
| da-ai-011 | ☐ | ☐ | ☐ | Pending |
| da-ai-012 | ☐ | ☐ | ☐ | Pending |
| da-ai-013 | ☐ | ☐ | ☐ | Pending |
| da-ai-014 | ☐ | ☐ | ☐ | Pending |
| da-ai-015 | ☐ | ☐ | ☐ | Pending |
| da-ai-016 | ☐ | ☐ | ☐ | Pending |
| da-ai-017 | ☐ | ☐ | ☐ | Pending |
| da-ai-018 | ☐ | ☐ | ☐ | Pending |
| da-ai-019 | ☐ | ☐ | ☐ | Pending |
| ga-001 | ☐ | ☐ | ☐ | Pending |
| ga-002 | ☐ | ☐ | ☐ | Pending |
| ga-003 | ☐ | ☐ | ☐ | Pending |
| ga-004 | ☐ | ☐ | ☐ | Pending |
| ga-005 | ☐ | ☐ | ☐ | Archived · pending |
| ga-006 | ☐ | ☐ | ☐ | Archived · pending |
| ga-007 | ☐ | ☐ | ☐ | Archived · pending |
| ga-008 | ☐ | ☐ | ☐ | Archived · pending |
| ga-009 | ☐ | ☐ | ☐ | Archived · pending |
| ga-010 | ☐ | ☐ | ☐ | Archived · pending |
| ga-011 | ☐ | ☐ | ☐ | Archived · pending |
| ga-012 | ☐ | ☐ | ☐ | Archived · pending |
| ga-013 | ☐ | ☐ | ☐ | Archived · pending |
| ga-014 | ☐ | ☐ | ☐ | Archived · pending |
| ga-015 | ☐ | ☐ | ☐ | Archived · pending |
| ga-016 | ☐ | ☐ | ☐ | Archived · pending |
| ga-017 | ☐ | ☐ | ☐ | Archived · pending |
| ga-018 | ☐ | ☐ | ☐ | Archived · pending |
| ga-019 | ☐ | ☐ | ☐ | Archived · pending |
| ga-020 | ☐ | ☐ | ☐ | Archived · pending |
| ga-021 | ☐ | ☐ | ☐ | Archived · pending |
| ga-022 | ☐ | ☐ | ☐ | Archived · pending |
| ga-023 | ☐ | ☐ | ☐ | Archived · pending |
| ga-024 | ☐ | ☐ | ☐ | Archived · pending |
| cs-math-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-math-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-math-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-math-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-math-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-math-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-dl-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-dl-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-dl-concept-03 | ☐ | ☐ | ☐ | Archived · pending |
| cs-dl-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-dl-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-dl-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-coa-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-coa-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-coa-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-coa-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-coa-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-coa-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-ds-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-ds-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-ds-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-ds-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-ds-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-ds-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-alg-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-alg-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-alg-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-alg-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-alg-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-alg-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-toc-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-toc-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-toc-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-toc-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-toc-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-toc-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-os-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-os-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-os-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-os-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-os-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-os-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-db-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-db-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-db-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-db-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-db-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-db-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-cn-concept-01 | ☐ | ☐ | ☐ | Pending |
| cs-cn-concept-02 | ☐ | ☐ | ☐ | Pending |
| cs-cn-concept-03 | ☐ | ☐ | ☐ | Pending |
| cs-cn-concept-04 | ☐ | ☐ | ☐ | Pending |
| cs-cn-concept-05 | ☐ | ☐ | ☐ | Pending |
| cs-cn-concept-06 | ☐ | ☐ | ☐ | Pending |
| da-prob-concept-01 | ☐ | ☐ | ☐ | Pending |
| da-prob-concept-02 | ☐ | ☐ | ☐ | Pending |
| da-prob-concept-03 | ☐ | ☐ | ☐ | Pending |
| da-prob-concept-04 | ☐ | ☐ | ☐ | Pending |
| da-prob-concept-05 | ☐ | ☐ | ☐ | Pending |
| da-prob-concept-06 | ☐ | ☐ | ☐ | Pending |
| da-la-concept-01 | ☐ | ☐ | ☐ | Pending |
| da-la-concept-02 | ☐ | ☐ | ☐ | Pending |
| da-la-concept-03 | ☐ | ☐ | ☐ | Pending |
| da-la-concept-04 | ☐ | ☐ | ☐ | Pending |
| da-la-concept-05 | ☐ | ☐ | ☐ | Pending |
| da-la-concept-06 | ☐ | ☐ | ☐ | Pending |
| da-opt-concept-01 | ☐ | ☐ | ☐ | Pending |
| da-opt-concept-02 | ☐ | ☐ | ☐ | Pending |
| da-opt-concept-03 | ☐ | ☐ | ☐ | Pending |
| da-opt-concept-04 | ☐ | ☐ | ☐ | Pending |
| da-opt-concept-05 | ☐ | ☐ | ☐ | Pending |
| da-opt-concept-06 | ☐ | ☐ | ☐ | Pending |
| da-ds-concept-01 | ☐ | ☐ | ☐ | Pending |
| da-ds-concept-02 | ☐ | ☐ | ☐ | Pending |
| da-ds-concept-03 | ☐ | ☐ | ☐ | Pending |
| da-ds-concept-04 | ☐ | ☐ | ☐ | Pending |
| da-ds-concept-05 | ☐ | ☐ | ☐ | Pending |
| da-ds-concept-06 | ☐ | ☐ | ☐ | Pending |
| da-db-concept-01 | ☐ | ☐ | ☐ | Pending |
| da-db-concept-02 | ☐ | ☐ | ☐ | Pending |
| da-db-concept-03 | ☐ | ☐ | ☐ | Pending |
| da-db-concept-04 | ☐ | ☐ | ☐ | Pending |
| da-db-concept-05 | ☐ | ☐ | ☐ | Pending |
| da-db-concept-06 | ☐ | ☐ | ☐ | Pending |
| da-ml-concept-01 | ☐ | ☐ | ☐ | Pending |
| da-ml-concept-02 | ☐ | ☐ | ☐ | Pending |
| da-ml-concept-03 | ☐ | ☐ | ☐ | Pending |
| da-ml-concept-04 | ☐ | ☐ | ☐ | Pending |
| da-ml-concept-05 | ☐ | ☐ | ☐ | Pending |
| da-ml-concept-06 | ☐ | ☐ | ☐ | Pending |
| da-ai-concept-01 | ☐ | ☐ | ☐ | Pending |
| da-ai-concept-02 | ☐ | ☐ | ☐ | Pending |
| da-ai-concept-03 | ☐ | ☐ | ☐ | Pending |
| da-ai-concept-04 | ☐ | ☐ | ☐ | Pending |
| da-ai-concept-05 | ☐ | ☐ | ☐ | Pending |
| da-ai-concept-06 | ☐ | ☐ | ☐ | Pending |
| ga-concept-01 | ☐ | ☐ | ☐ | Pending |
| ga-concept-02 | ☐ | ☐ | ☐ | Pending |
| ga-concept-03 | ☐ | ☐ | ☐ | Pending |
| ga-concept-04 | ☐ | ☐ | ☐ | Pending |
| ga-concept-05 | ☐ | ☐ | ☐ | Pending |
| ga-concept-06 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-01 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-02 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-03 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-04 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-05 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-06 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-07 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-08 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-09 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-10 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-11 | ☐ | ☐ | ☐ | Pending |
| cs-math-gap-12 | ☐ | ☐ | ☐ | Pending |
| cs-coa-gap-01 | ☐ | ☐ | ☐ | Pending |
| cs-coa-gap-02 | ☐ | ☐ | ☐ | Pending |
| cs-alg-gap-01 | ☐ | ☐ | ☐ | Pending |
| cs-alg-gap-02 | ☐ | ☐ | ☐ | Pending |
| cs-toc-gap-01 | ☐ | ☐ | ☐ | Pending |
| cs-toc-gap-02 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-gap-01 | ☐ | ☐ | ☐ | Pending |
| cs-compiler-gap-02 | ☐ | ☐ | ☐ | Pending |
| cs-os-gap-01 | ☐ | ☐ | ☐ | Archived · pending |
| cs-os-gap-02 | ☐ | ☐ | ☐ | Pending |
| cs-db-gap-01 | ☐ | ☐ | ☐ | Pending |
| cs-db-gap-02 | ☐ | ☐ | ☐ | Pending |
| cs-cn-gap-01 | ☐ | ☐ | ☐ | Pending |
| cs-cn-gap-02 | ☐ | ☐ | ☐ | Pending |
| da-prob-gap-01 | ☐ | ☐ | ☐ | Pending |
| da-prob-gap-02 | ☐ | ☐ | ☐ | Pending |
| da-prob-gap-03 | ☐ | ☐ | ☐ | Pending |
| da-prob-gap-04 | ☐ | ☐ | ☐ | Pending |
| da-prob-gap-05 | ☐ | ☐ | ☐ | Pending |
| da-prob-gap-06 | ☐ | ☐ | ☐ | Pending |
| da-ds-gap-01 | ☐ | ☐ | ☐ | Pending |
| da-ds-gap-02 | ☐ | ☐ | ☐ | Pending |
| da-ds-gap-03 | ☐ | ☐ | ☐ | Pending |
| da-ds-gap-04 | ☐ | ☐ | ☐ | Pending |
| da-ds-gap-05 | ☐ | ☐ | ☐ | Pending |
| da-ds-gap-06 | ☐ | ☐ | ☐ | Pending |
| da-db-gap-01 | ☐ | ☐ | ☐ | Pending |
| da-db-gap-02 | ☐ | ☐ | ☐ | Pending |
| da-db-gap-03 | ☐ | ☐ | ☐ | Pending |
| da-db-gap-04 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-01 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-02 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-03 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-04 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-05 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-06 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-07 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-08 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-09 | ☐ | ☐ | ☐ | Pending |
| da-ml-gap-10 | ☐ | ☐ | ☐ | Pending |
| ga-gap-01 | ☐ | ☐ | ☐ | Pending |
| ga-gap-02 | ☐ | ☐ | ☐ | Pending |
| ga-quality-01 | ☐ | ☐ | ☐ | Pending |
| ga-quality-02 | ☐ | ☐ | ☐ | Pending |
| ga-quality-03 | ☐ | ☐ | ☐ | Pending |
| ga-quality-04 | ☐ | ☐ | ☐ | Pending |
| ga-quality-05 | ☐ | ☐ | ☐ | Pending |
| ga-quality-06 | ☐ | ☐ | ☐ | Pending |
| ga-quality-07 | ☐ | ☐ | ☐ | Pending |
| ga-quality-08 | ☐ | ☐ | ☐ | Pending |
| ga-quality-09 | ☐ | ☐ | ☐ | Pending |
| ga-quality-10 | ☐ | ☐ | ☐ | Pending |
| ga-quality-11 | ☐ | ☐ | ☐ | Pending |
| ga-quality-12 | ☐ | ☐ | ☐ | Pending |
| ga-quality-13 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-01 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-02 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-03 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-04 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-05 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-06 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-07 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-08 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-09 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-10 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-11 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-12 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-13 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-14 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-15 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-16 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-17 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-18 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-19 | ☐ | ☐ | ☐ | Pending |
| ga-reasoned-20 | ☐ | ☐ | ☐ | Pending |
| cs-dl-quality-01 | ☐ | ☐ | ☐ | Pending |
| cs-dl-quality-02 | ☐ | ☐ | ☐ | Pending |
| cs-dl-quality-03 | ☐ | ☐ | ☐ | Pending |
| cs-dl-quality-04 | ☐ | ☐ | ☐ | Pending |
| cs-dl-quality-05 | ☐ | ☐ | ☐ | Pending |
| cs-dl-quality-06 | ☐ | ☐ | ☐ | Pending |
| cs-dl-quality-07 | ☐ | ☐ | ☐ | Pending |
| cs-dl-quality-08 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-01 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-02 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-03 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-04 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-05 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-06 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-07 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-08 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-09 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-10 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-11 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-12 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-13 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-14 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-15 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-16 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-17 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-18 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-19 | ☐ | ☐ | ☐ | Pending |
| cs-math-quality-20 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-01 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-02 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-03 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-04 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-05 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-06 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-07 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-08 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-09 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-10 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-11 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-12 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-13 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-14 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-15 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-16 | ☐ | ☐ | ☐ | Pending |
| cs-ds-quality-17 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-01 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-02 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-03 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-04 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-05 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-06 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-07 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-08 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-09 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-10 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-11 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-12 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-13 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-14 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-15 | ☐ | ☐ | ☐ | Pending |
| cs-os-quality-16 | ☐ | ☐ | ☐ | Pending |
