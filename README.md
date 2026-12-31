# GATE Helper • Coding Studio
This README is the current v4 reference. See [architecture](docs/ARCHITECTURE.md), [coverage](docs/coverage/README.md), [question review](docs/QUESTION_REVIEW.md) and [contributor instructions](CONTRIBUTING.md). Files marked historical describe previous releases.

## Quick start

With Node 24 run `npm start` from the folder containing package.json. No build or app dependency installation is needed. Alternatively use the Python server below.

Extract the entire ZIP first. Open the extracted folder with Visual Studio (File > Open > Folder) or VS Code. Install Python 3.10+ for the local web server. Double-click Start.bat on Windows or run the default VS Code build task with Ctrl+Shift+B. On other platforms run
```
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```
Open http://127.0.0.1:8080/#studio in a current Chrome or Edge browser. Keep the terminal open, Ctrl+C stops the server. Direct file URLs cannot load workers. If edits appear stale unregister the service worker in DevTools and reload. Use a consistent hostname and port. Local and hosted browser storage are separate. Download drafts via Save file before clearing site data. Use the optional Studio export for drafts.

## Using the lab
Select a lesson, compare reference code, choose C or Python, then Run or Ctrl+Enter. Replay highlights changed values. The 39 lessons each have three cases. Run uses your input. Check all tests all three without changing your input. It records completion per language only when all three match and reports the first differing line on mismatch. Legacy single-sample flags remain stored but no longer count. Use the numbered path and reveal up to three hints. Passing examples cannot establish general correctness. Custom inputs must match the format and bounds in each lesson. Reset restores both code and input. Visual Lab links open corresponding examples with their own inputs.
C uses tinyc-web 0.5.25 for wasm32-wasi (LGPL, https://github.com/xnetsc/tinyc-in-one). Only selected header declarations are supported. TRACE(x) records one integer and ARRAY(a,n) records n valid integers. Downloaded C includes no-op tracing macros for native compilation. Python downloads Pyodide 0.27.7 from jsDelivr. Only execute trusted programs. Each run has a 60 second limit and a 400-frame display cap. Python displays up to 12 locals and 32 list items.

## C browser runtime

The worker supplies these eight small headers in memory. Each row lists the available declarations and macros. Include the relevant header before use. No system SDK or external C libraries are loaded.

| Header | Available names |
| --- | --- |
| `stdio.h` | `printf`, `scanf`, `puts`, `putchar`, `getchar`, `EOF` |
| `stdlib.h` | `malloc`, `calloc`, `realloc`, `free`, `abs`, `atoi` |
| `string.h` | `strlen`, `strcmp`, `strcpy`, `strcat` |
| `math.h` | `sqrt`, `pow`, `sin`, `cos`, `floor`, `ceil` |
| `stdbool.h` | `bool`, `true`, `false` |
| `stdint.h` | For N = 8, 16, 32, 64, use `intN_t`, `uintN_t`, `INTN_MIN`, `INTN_MAX`, `UINTN_MAX`. Also `intptr_t`, `uintptr_t`, `intmax_t`, `uintmax_t`, `SIZE_MAX` |
| `limits.h` | `CHAR_BIT`, minimum and maximum for `CHAR`, `SCHAR`, `SHRT`, `INT`, `LONG`, `LLONG` (for example `INT_MIN` and `INT_MAX`), plus `UCHAR_MAX`, `USHRT_MAX`, `UINT_MAX`, `ULONG_MAX`, `ULLONG_MAX` |
| `ctype.h` | `isalnum`, `isalpha`, `isblank`, `iscntrl`, `isdigit`, `isgraph`, `islower`, `isprint`, `ispunct`, `isspace`, `isupper`, `isxdigit`, `tolower`, `toupper` |

The prelude provides `NULL`, `size_t`, `printf`, `TRACE` and `ARRAY`. On wasm32, pointers, `int` and `long` are 32 bits. Use `%lld` for signed `long long` or `int64_t`, and `%llu` for their unsigned counterparts. Pass an address to `scanf`. Trace macros cast values to 32-bit `int`, so use `printf` to inspect larger values. For other headers or missing functions, use a local C toolchain with the required libraries.

## Offline use

GD-003 uses strategy B. Open the app online on localhost or HTTPS, wait for the service worker to activate, reload and run Python once online. The service worker caches requested Pyodide 0.27.7 files from the pinned jsDelivr directory. Repeat the same lesson offline to check availability. First use, new packages, evicted data or blocked browser storage can require a connection. Reconnect and select Retry if initialization fails. The runtime cache is separate from the app cache.

## Editor

Tab inserts four spaces or indents selected lines. Shift+Tab removes one level. Press Esc then Tab to move focus out. The gutter follows vertical scrolling and the blue band marks the replay line. We retained the native textarea because CodeMirror 6 would require additional module distribution and maintenance for offline use. Syntax colouring and bracket matching remain optional future improvements.

## Routes

Use #dashboard, #studio, #syllabus, #library, #visuals, #practice, #mock, #mistakes, #resources, #roadmap, #personal or #settings. Exam Studio uses #mock. The legacy #assessment link also opens Exam Studio. Unknown addresses offer a link home.

## Study tools and backups

- Expand **Previous-year question tracker** in Resources. Track each attempt by paper, year, session, question and subject. Papers stay on the official archive. There is no sourced weightage table yet.
- **Due today** includes overdue topics and mistakes. Review intervals are 1, 3, 7, 14, 30 and 60 local calendar days, repeating 60 thereafter. A new mistake restarts its schedule. Resolved mistakes leave the queue.
- **Settings & backup** exports a version 2 JSON file. Optionally include code, input and full checks. Imports accept version 1 study backups. Restoring replaces study records on confirmation. Studio restore separately replaces matching entries and leaves unrelated drafts alone. Active mocks are excluded. Make a backup first. This is manual transfer in plain text. Treat the file as private.
- The app includes 521 active practice questions (45 General Aptitude). 72 retired numerical variants are retained for historical review, not new mocks or new practice assignments. Review flags identify items awaiting independent review.

## Learning tools

Open **Learning Tools** for the daily revision queue, topic-wise weak-area report, subject formula sheets with flashcards and optional Python offline download/verification. Practice and mock questions show advisory individual timing; practice also has the scientific calculator. Detailed Study Library lessons include locally saved Explain it back self-assessment. See [Learning tools](docs/LEARNING_TOOLS.md) for details and limitations.

## Visual Lab

The Visual Lab contains 75 local experiments and 105 simulation teaching records (98 of 152 parent topic rows have mapped parameterized simulators). The **Subtopics** catalogue maps 668 explicit learning objectives to 357 lesson or chapter destinations, covering all 152 existing parent topics. It opens the matching detailed reader directly within the Lab; a chapter trace, interactive worked-example steps or a relevant parameterized experiment can be explored without leaving it. The 31 new detailed lessons include 62 alternate cases. CS and DA keep separate objective contexts even when a model is reusable. Four rotatable 3D models (regression loss, matrix transform, orthogonal plane projection and quadratic forms) preserve the same numerical state and provide 2D alternatives.

See [the syllabus-depth and 3D report](docs/VISUAL_LAB_DEPTH_3D.md), [combined objective tracker](docs/SYLLABUS_DEPTH_COMBINED.csv), [simulator tracker](docs/VISUAL_LAB_TRACKER.csv), and [previous checkpoint](docs/VISUAL_LAB_COMPLETION.md). A mapped learning objective is not a guarantee of independently reviewed instructional completeness or a dedicated simulator. 54 parent topics still lack a parameterized experiment. Regenerate the static objective catalogue after editing its source CSVs with `node scripts/syllabus-depth.mjs`.

## Exam learning phases

Practice Arena includes mixed-topic recognition, guess/skip decision practice and staged hints. Study Library offers prerequisite links and local content issue reporting. Resource Explorer indexes 1,755 official question references across 24 CS papers (2012 and 2014–2026) and three DA papers (2024–2026). Exam Studio offers timed answer sheets with official key scoring, saved responses, attempt history and topic links; CS syllabus practice selects 1,437 current-syllabus questions. Original question PDFs are not bundled. Final status is confirmed for 2024 CS/DA and 2025 CS only; syllabus relevance is labelled separately. See [the historical CS audit](docs/PYQ_CS_2007_2026_REPORT.md) for missing sources and limitations. See [Exam learning phases](docs/EXAM_LEARNING_PHASES.md) for scope and privacy.

## Development and testing

Edit dist/data/lessons.js and dist/data/extra-lessons.js for lesson content. Update the cache version for releases. Run `npm test` with Node 24 and Python 3.10+. The Python tracer runs under CPython in these tests. Native Python subprocesses use UTF-8; raw output and the question-review ledger treat CRLF and LF as equivalent while preserving other whitespace and characters. Set the optional PYTHON environment variable to select a Python executable. The offline unit tests simulate the cache. Refresh coverage with `node scripts/coverage.mjs` and the question checklist with `node tests/questions.mjs --write`.

For optional browser checks run the following in a disposable development copy. These tools are only for QA.

```sh
python -m pip install playwright==1.56.0
python -m playwright install chromium
npm install --no-save --ignore-scripts --no-package-lock axe-core@4.10.3
npm start -- 8181
```

In a second terminal run `python tests/browser.py`. Review axe-report.json for findings. With installed Chrome and Edge run `python tests/update_flow.py chrome` and `python tests/update_flow.py msedge` for GD-008. Keep the two browser reports separate. Review the project licence and [third-party notices](THIRD_PARTY_NOTICES.md) before publication.
