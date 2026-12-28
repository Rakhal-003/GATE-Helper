# Learning tools

A local, buildless extension of the existing study workspace. Open **Learning Tools** from the sidebar, or **Open daily revision & learning tools** in Study Hub.

| Tool | How it works |
| --- | --- |
| Daily revision | Uses the existing revision dates and unresolved mistake records. Up to three new questions per paper filter are selected from the bank, prioritising different subjects. Completion removes today's selected questions without continuously replacing them. Review dates change only through the normal revision actions. |
| Weak areas | Uses real practice and finished mock records. Groups by paper, subject and topic. Accuracy is correct / attempted; blanks have zero marks and are excluded from accuracy. Cumulative GATE-style marks missed include negative MCQ marks; this combines attempts and is not a predicted exam score. Means use only measured answered attempts. Older unmeasured attempts are not given invented times. |
| Formula sheets | Reads existing formula revision data, detailed concepts and programming/other course chapters. Where no formula is applicable, course key properties or complexity are available. Select a subject, reveal a flashcard, link to derivations and examples, or print a compact sheet (first entry per topic) or the full sheet. Quick sheets for all 18 subjects fit one A4 page in headless Chromium; actual pagination varies by printer. Full sheets may be multiple pages. |
| Question timer | Practice records elapsed foreground time on Check answer; it pauses when navigating away or hiding the tab. Mock timing uses the existing wall-clock timing and deadline. Suggested thresholds are 90 seconds for one mark and 180 seconds for two marks (150 minutes of the 180-minute paper if followed across 100 marks); advisory only, not an official GATE rule. |
| Calculator | The existing safe expression engine is available in Practice Arena and Exam Studio, with inverse trig, exp, abs, degrees/radians and backspace. This is a GATE-style practice utility, not the official examination calculator. No expression evaluation via eval. |
| Explain it back | Each applicable subtopic or chapter provides a self-assessment checklist drawn from its actual lesson steps and explanation. Personal responses and selected key points are stored in the existing notes map under paper-specific keys and included in standard backups. No automated grading or AI service. |
| Offline downloads | App precache completeness is checked via the current service worker. Python 0.27.7 is an optional user-initiated download of its base runtime files. Verification runs a worker using a cache-only URL; no network fallback is allowed on that virtual route. Other packages, storage eviction, or a missing runtime resource may require connection. The shown storage usage is the browser estimate for the entire origin. |

## Compatibility and QA

- No runtime dependencies, build step, new account, or storage key. Existing local study records and Coding Studio drafts remain compatible.
- Original scoring logic, mark rules and absolute mock deadline are unchanged. Cache release advanced to classic25; the normal update notice remains user-controlled.
- Formula collection and checklist content reuse existing draft educational materials; this is not independent verification of each source formula.
- Browser cache-only Python testing uses a stand-in runtime when the CDN is unavailable. This is not proof that real Pyodide can be installed or executed offline. With CDN access, open Learning Tools → Offline downloads → Download Python and wait for verification, then disable the network, open Coding Studio, choose Python and run a lesson. Verify cached Python again after reload. Repeat on iOS/Android.
- Test: `npm test`, `node scripts/coverage.mjs --check`.
- Browser regression: serve the app on 8181, then `python tests/learning_tools_browser.py`. Optional overrides: `GATE_TEST_URL`, `GATE_CHROME_EXECUTABLE`, `GATE_AXE_PATH`. Existing `tests/browser.py` and `tests/library_focus.py` remain applicable.
