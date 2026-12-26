# Graphify for GATE Helper — reusable codebase search

Graphify is an optional developer tool, not a new website dependency. A source-code snapshot can be generated locally as `graphify-out/graph.json` and `graphify-out/GRAPH_REPORT.md`. A concise [file index](CODEBASE_INDEX.md) is available even without the graph.

## Use a generated graph

With Python 3.11.5–3.14 and uv installed:

```powershell
uv tool install graphifyy==0.9.133
graphify query "Where is the library topic search implemented?"
graphify def renderLibrary
graphify outline dist/js/study.js
```

Run from the repository root after building the graph using the refresh command below. If the CLI is not on PATH, run `uv tool update-shell`, restart the terminal, or use `uvx --from graphifyy==0.9.133 graphify query "Where is library search?"`.

## Refresh after editing source

```powershell
uv run --script scripts/graphify_index.py
```

This script pins the verified Graphify release, includes the actual application code under `dist/` (normally ignored by Graphify), excludes `dist/tcc/`, and runs the local AST-only extractor with semantic backends disabled. It refreshes the graph, report and interactive HTML. It checks for core application modules after building. The optional `--force` argument does a full re-extraction. Use this script rather than plain `graphify update .`, because the latter would skip the app's source folder.

The Graphify CLI is separate from Node; `npm start` and `npm test` are unaffected. All generated graph artifacts and caches remain untracked and private. Share a graph only with the owner’s explicit approval.

## Codex and other coding assistants

Root AGENTS.md gives graph-first navigation guidance even when the assistant skill is not installed. To install Graphify's optional Codex skill locally, use `graphify install --project --platform codex` and restart Codex. Its generic update guidance must be superseded by the project-specific refresh command above. Do not configure a strict hook that prevents checking source. ChatGPT cloud sessions still need access to the repository and a usable Graphify CLI to query the saved graph.

## Scope and limitations

- The graph maps code symbols and structural relationships. Inferred connections are not guaranteed; verify against source.
- Study data such as question text, lesson descriptions, and the syllabus may yield zero AST symbols; use the file index and targeted text search for that material. No semantic model was called for the initial build.
- This setup does not create a new student-facing full-text search UI or index the user's private ChatGPT Library files.
- Graph queries can reduce repeated reading, but do not guarantee a reduction in ChatGPT/Codex billing or usage.

Official Graphify docs: https://github.com/Graphify-Labs/graphify/tree/v8 and https://docs.graphify.com/.
