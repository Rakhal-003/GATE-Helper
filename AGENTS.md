# GATE Helper — contributor context

Read the root README.md for current project instructions. Historical documentation is identified in docs/AGENTS.md.

## Search the codebase efficiently

- When a local code-only Graphify snapshot is available in `graphify-out/graph.json`, use it. Prefer a focused `graphify query "question"`, `graphify def NAME`, `graphify callers NAME`, or `graphify outline FILE` before broad repository scans. If Graphify or its generated graph is unavailable, use the concise [file map](docs/CODEBASE_INDEX.md). If the local generated report exists, it is useful for broad architecture review.
- Use the graph as an index, not a substitute for source verification. Read the indicated source lines and relevant tests, particularly for inferred edges or when the snapshot is older than the source.
- Data-only JavaScript study resources, question text, HTML, and Markdown may not have symbols in the code graph. Use docs/CODEBASE_INDEX.md to locate these and search their actual contents when appropriate.
- After changing code, refresh the index using `uv run --script scripts/graphify_index.py`. This pinned, local-only wrapper includes the real source in `dist/`, which generic Graphify scanning would otherwise skip, and excludes bundled third-party TCC code.
- Keep the generated graph, report, HTML and caches private and untracked. Do not commit user backups, query logs or internal paths. Do not publish study records. See docs/GRAPHIFY_SETUP.md.
