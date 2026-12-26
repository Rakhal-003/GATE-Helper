# Graphify for GATE Helper — codebase search

This is an **optional developer tool**, not part of the student-facing GATE Helper website. Graphify builds a persistent code knowledge graph that you can search instead of re-reading the entire repository for every question.

Official project: https://github.com/Graphify-Labs/graphify

## Requirements

- Python 3.11.5–3.14 (Graphify v8 packaging requires >=3.11.5, <3.15).
- `uv` (recommended) or `pipx`.
- Git and a local checkout of GATE Helper.
- An AI coding assistant (e.g. Codex, Claude Code, Cursor) if you want to invoke the assistant skill and extract documentation concepts. **The code-only graph works locally without an LLM.**

## Install locally (Windows PowerShell)

In your terminal:

```powershell
python --version
uv --version
uv tool install graphifyy
uv tool update-shell
```

Open a **new** PowerShell terminal if `graphify` is not found.

Clone the repository if it is not already present:

```powershell
git clone https://github.com/Rakhal-003/GATE-Helper.git
cd GATE-Helper
```

**Graphify is intentionally not added to `package.json`**. It is a Python developer CLI; the website remains dependency-free.

For the Codex assistant, install the project-scoped skill:

```powershell
graphify install --project --platform codex
```

For Claude Code, instead run `graphify install --project --platform claude`. For Cursor, use `graphify cursor install --project`. The assistant-specific skill command for Codex is `$graphify`, while Claude Code uses `/graphify`.

## Build the persistent index

Start with the deterministic local source-code pass:

```powershell
graphify extract . --code-only
```

For a complete graph with project documentation, open the repository in your configured AI assistant and run the Graphify skill against `.`; documentation/media semantic extraction requires an appropriately configured model backend. For Codex, request `$graphify .`; for Claude Code, run `/graphify .`.

Typical generated outputs are inside `graphify-out/`:

- `graph.json` — persistent graph you can query later.
- `graph.html` — interactive graph for navigating modules and dependencies.
- `GRAPH_REPORT.md` — overview of important connected components.

To investigate how code is connected, use:

```powershell
graphify query "How are the coding studio lessons connected to the visual lab?"
graphify query "Which files implement the library and search?"
graphify explain "Studio"
```

To refresh after changes, use the assistant's `--update` workflow or `graphify update .` (see current upstream help for available flags). An optional developer-only `graphify hook install` can refresh graph data after commits.

Keep `graphify-out/` on disk to reuse the graph between sessions. It is ignored by Git so that generated/possibly sensitive local indexes are not published accidentally.

## Important distinctions

1. Graphify is for **searching and understanding the project source code and connected technical documentation**. Installing it does **not** automatically create a full-text search box for the GATE exam resource library visible to students.
2. For student-facing library search, index your existing lessons, notes, questions and resources into a separate on-device search index, and connect that index to the website's Library UI. Do not load the Python CLI in the browser.
3. Don't assume Graphify lowers ChatGPT token costs. It can reduce repeat codebase-reading work for compatible coding agents, but savings depend on project size and workflow.
4. Check licensing/privacy before sending any proprietary PDF, notes, or screenshots through a model-backed semantic pass.

## Verify

```powershell
graphify --help
graphify query "coding studio"
npm test
```

The existing GATE Helper website still runs with `npm start` (Node 24), independently of Graphify.

*Graphify CLI details are based on the Graphify v8 README, checked December 26, 2026.*
