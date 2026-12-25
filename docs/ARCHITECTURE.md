# Current v4 architecture

The root README.md is the setup and route reference. The rest of this file preserves historical design notes.

1. The static entry point dist/index.html loads data and view scripts. The hash router in dist/js/app.js chooses a renderer for the main element and handles aliases.
2. Progress, preferences and study notes use the gate-devudu-v1 localStorage entry. Studio saves language, lesson, code, input and full-check results separately under gd.* keys. The v2 backup can optionally carry drafts, input and completion keys.
3. Studio starts a disposable worker on Run or for each Check all case and sends code and input. The C module worker uses the bundled TinyC compiler. The Python classic worker loads Pyodide. Both return output, error and replay frames. Stop terminates the worker.
4. The service worker precaches the shell, uses network-first for same-origin requests and keeps a separate cache for the pinned Pyodide directory. Cache availability depends on browser storage.

---

Historical material. Use the root README.md for current v4 instructions.

# Architecture
Static buildless HTML, CSS and classic JavaScript modules. No server database or external runtime dependencies. Source lives in dist/. App router uses hash routes. Every workspace exports a render function; core GD provides state, persistence, navigation, safe escaping, activity and mistake logging. Canonical concept IDs unify genuinely shared topics. Data arrays are loaded before workspace scripts. All stored user content should be rendered as text or escaped HTML. Backups carry v1 schema, limits and restore confirmation. localStorage used for this sized dataset (static data not copied into state); IndexedDB may become necessary as personal history grows. Resource sites require internet; service worker caches app assets after successful first load.
