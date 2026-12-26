# Content verification and release checklist

[Register](MASTER_SYLLABUS.md) · [Gap analysis](CONTENT_GAP_ANALYSIS.md) · [Lesson template](LESSON_STANDARD.md) · [Visual catalog](VISUALIZATION_CATALOG.md)

## When is a concept complete?

Track **inventory**, **teaching quality** and **learner mastery** separately. A passing application test does not certify a proof. An authored lesson never changes learner progress.

| State | Evidence required to advance |
|---|---|
| Mapped | Paper, year, PDF section, parent placement, child objective and prerequisites |
| Draft | Explanation, derivation, example, misconception and independent practice |
| Checked | Independent solution, verified code where applicable, accessible visual or justified omission |
| Learner-tested | A learner explains the key step and solves a changed input without the solution open |
| Published | Links, offline behavior, storage compatibility and regression tests verified against a commit |

Record the last verified state and the blocking reason separately. Reopen affected checks after a syllabus, formula, code or asset change. Do not silently mark unchecked items complete.

## Review procedure

- [ ] Inventory each official phrase. Assign one or more child objectives. Reverse-check every objective against its paper or mark it enrichment. Compare year changes explicitly.
- [ ] Confirm unique placement IDs, existing prerequisites, no prerequisite cycles and valid cross-paper destinations. Review similar titles manually. Keep shared progress keys compatible.
- [ ] Check each worked example independently. Define units, denominator, quantifiers and boundary cases. For probability, reconstruct counts and check that disjoint cases sum correctly.
- [ ] Verify every explanation and answer independently of its author. Confirm a single correct option for single-answer questions and all valid choices for multiple-select. Label generated exercises as original. Require paper, year, question identifier and verified source for historical questions.
- [ ] Execute applicable C and Python examples with the same inputs. Check ordinary, boundary and invalid inputs where defined. Compare intermediate states, highlighted lines and the final result. A matching output alone can hide a wrong trace.
- [ ] Check images for correct labels and axes, missing paths, meaningful alternative text and permission. Disable animation. Ensure the learner can recover every important step from a table or text.
- [ ] Open both paper variants from the Atlas. Verify the correct heading and example, keyboard focus, Back navigation, and survival of notes and drafts. Test 320, 390, 768 and 1280 CSS pixels, 200% zoom, both themes and keyboard-only use.
- [ ] Test first online load, offline reload after installation, a previously unopened lesson, interrupted downloads and update recovery. Record whether CDN Python was actually available. Reading and static reasoning must work without the interpreter.
- [ ] Record content bytes, service worker cache size and request count before and after adding assets. Investigate duplicate images and lessons loaded unnecessarily. Preserve localStorage keys and test backup round trips.

## Reproduce the structural scan

Run from the repository root with Node 24. This read-only check loads the local data scripts in a fresh context. Compare the output with the gap table. Inspect unexpected zeros manually before rewriting questions.

~~~js
const fs = require('node:fs')
const vm = require('node:vm')
const ctx = vm.createContext({})
ctx.window = ctx
for (const name of ['syllabus','questions','lessons','extra-lessons','teaching']) {
  vm.runInContext(fs.readFileSync('dist/data/' + name + '.js', 'utf8'), ctx)
}
const rows = ctx.SYLLABUS.flatMap(s => s.topics.map(t => ({
  id: s.id + '/' + t.id,
  questions: ctx.QUESTIONS.filter(q => q.subject === s.id && q.topicId === t.id).length,
  links: ctx.studioLinks(s.id, t.title).map(l => l.id)
})))
if (new Set(rows.map(r => r.id)).size !== rows.length) throw Error('Duplicate placement')
console.table(rows.filter(r => !r.questions))
console.log(rows.length, rows.filter(r => !r.questions).length, rows.filter(r => r.links.length).length)
~~~

Baseline at bd8baa8 is 152 placements, 27 without exact question tags and 28 with links. Recompute after changes. The denominator for full syllabus coverage is the independently reconciled list of official objectives, still pending. Report reviewed objectives divided by total audited objectives per paper. List unknowns explicitly.

## Integration checks for future application changes

Use the repository README for prerequisites. Run npm test and node scripts/coverage.mjs --check. Serve the app on 127.0.0.1 port 8181 for python tests/browser.py. Run python tests/update_flow.py chrome with the documented browser setup. Record failures and checks that could not run. The existing suite is a starting point. Add tests for new lesson behavior before relying on it.

## System design decisions and handoff

Keep the runtime static. Make data changes backward compatible. For an offline content release, version the shell and related lesson assets together, validate the complete cache before activation and retain the previous working version on installation failure. Offer a user-controlled reload. For a documentation-only change leave the service worker untouched.

Write a short decision record when changing the content model. Include problem, options, chosen approach, cost, failure mode, rollback and a test. For example, sharing a diagram renderer while keeping two paper-specific lessons reduces duplicated code but requires testing both inputs. Roll back the renderer change without changing lesson IDs.

| Placement and child | Source section | Reviewer and date | Evidence revision | State | Open issue and next action |
|---|---|---|---|---|---|
| da-prob/prob · conditioning | DA 1 | Pending | bd8baa8 inventory | Draft example only | Independently check the changed class mix and ask a learner to explain the denominator |

Assign one editor per file during parallel work. The syllabus editor owns scope, the educator owns the lesson, the visual editor owns assets and an independent reviewer records evidence. Publish only the agreed files. Keep personal study data and generated Graphify output private.
