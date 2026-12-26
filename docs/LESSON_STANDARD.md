# How to write a GATE Helper lesson

[Choose a topic](MASTER_SYLLABUS.md) · [Choose a visual](VISUALIZATION_CATALOG.md) · [Review a lesson](CONTENT_VERIFICATION.md)

A learner should be able to explain an idea, predict what changes and solve a new problem without copying a solution. Write for someone encountering the idea for the first time.

## System design for contributors

| Principle | Rule for Markdown and implementation | Failure it prevents |
|---|---|---|
| Single source of truth | The official PDF controls scope. The syllabus data controls existing IDs. Link to a canonical derivation when maintaining shared facts. Each learner-facing lesson must still read independently. | Conflicting formulas and drifting IDs |
| Separation of concerns | Keep concept text, worked inputs, drawing instructions and assessment answers in separate sections. Reference Studio IDs instead of copying the engine. | A UI change forcing a rewrite of the mathematics |
| Stable identity | Use paper-specific subject/topic plus a child slug. Titles are editable. Never use a translated heading as a key. | Renaming a topic breaks links or saved progress |
| Dependency graph | List only essential prerequisites. A prerequisite chain must terminate. Put optional cross-links under Related. | Two beginner lessons sending the learner back and forth |
| Progressive disclosure | Lead with a question, brief intuition and one small visual. Expand derivation, code and solutions on demand. | A long page overwhelming a mobile reader |
| Versioning | Record baseline year, evidence revision and last independent review. Update related examples and tests together. | Old questions surviving a changed rule |
| Graceful degradation | Always supply a readable table or text trace. Provide the reasoning even when Python, images or scripts cannot load. | Offline learners losing the lesson |

### Copy this outline into a lesson draft

~~~markdown
# A question the learner can answer
- Placement and child slug
- Paper, syllabus year, section and source URL
- Prerequisites and optional related topics
- Observable learning objective
- State, author, reviewer and evidence revision

## Predict
Give a concrete input and ask for an answer before revealing the rule.
## Understand
Explain the need, define terms and connect one small visual to the input.
## Derive
Define symbols, assumptions and boundary cases. Show why each step follows.
## Work through one example
Record intermediate states, the final answer and an independent check.
## Explore
Give one changed input and ask which part changes first.
## Implement when useful
Describe pseudocode, correctness, complexity, Studio IDs and equivalent C/Python steps.
## Diagnose a mistake
Show the first wrong step, a hint, the correction and a similar retry.
## Practise independently
Include basic, intermediate, advanced and GATE-style prompts. Separate answers.
## Revise
Summarize the rule, its conditions and one common trap.
## Evidence
Record source, visual fallback, tests, provenance and unresolved review items.
~~~

These fields are an editorial convention. The current app does not parse Markdown. Keep published content in the existing static app format unless a later change is reviewed. No build step is needed for these guides.

## Two distinct openings for the same mathematical rule

### CS · cs-math/prob · Which server handled a failure?

Server A receives 80 requests and fails on 5%. B receives 20 and fails on 20%. A failed request was selected uniformly from all failures. Which server is more likely?

| Server | Failed | Succeeded |
|---|---:|---:|
| A | 4 | 76 |
| B | 4 | 16 |

Cover the successful requests. The evidence leaves eight cases and four came from B. The answer is 4/8, or 50%. Using 20% would divide by all requests sent to B. That answers the reverse question.

Let F denote failure. Among all requests the fraction that both failed and came from B is P(F given B) × P(B). Restrict the denominator to failures by dividing this product by P(F), which must be positive. If A's rate doubles, its failures rise to eight and B's share drops to 4/12. Explain why B's rate could stay unchanged.

### DA · da-prob/prob · Can we trust a spam flag?

A filter flags 90% of spam and 10% of legitimate mail. In 1,000 messages, 100 are spam. Predict the fraction of flags that are correct.

| Actual class | Flagged | Unflagged |
|---|---:|---:|
| Spam | 90 | 10 |
| Legitimate | 90 | 810 |

The evidence is a flag. Keep the flagged column. True flags contribute 90 of 180, so only half of flags are correct. Catching 90 of 100 spam messages measures a different quantity. In general divide the fraction of all messages that are true flags by the fraction flagged. With no flags that ratio is undefined.

Change the class mix to 500 spam messages. Now 450 true flags compete with 50 false alarms. The answer rises to 90% despite unchanged filter rates. Ask the learner why the class mix matters before showing the table.

Both are original teaching examples. Keep the DA classification application distinct from the separate Naive Bayes algorithm lesson. These openings illustrate the standard and still need independent assessment review.
