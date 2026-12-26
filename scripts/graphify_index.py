# /// script
# requires-python = ">=3.11.5,<3.15"
# dependencies = ["graphifyy==0.9.133"]
# ///
"""Rebuild GATE Helper's local, code-only Graphify graph from the repo root."""

import json
import os
from pathlib import Path
import subprocess
import sys


def main():
    root = Path(__file__).resolve().parents[1]
    os.chdir(root)
    # Deterministic clustering; avoid Graphify's own re-exec dropping our
    # repository-specific detector adjustment.
    if os.environ.get("PYTHONHASHSEED") != "0":
        env = dict(os.environ, PYTHONHASHSEED="0")
        return subprocess.call([sys.executable, str(Path(__file__).resolve()), *sys.argv[1:]], env=env)

    # Never use an external semantic/labeling backend.
    os.environ["GRAPHIFY_BACKEND"] = "none"
    os.environ["GRAPHIFY_QUERY_LOG_DISABLE"] = "1"
    os.environ["GRAPHIFY_OUT"] = "graphify-out"

    from importlib.metadata import version
    from graphify import detect
    from graphify.__main__ import main as graphify_main

    # Graphify 0.9.133 normally prunes dist/ as generated assets. In this
    # buildless project it IS the maintained application source.
    # This deliberately scoped adjustment is why the version is pinned.
    if version("graphifyy") != "0.9.133":
        raise SystemExit("Unsupported Graphify version; use the pinned uv script.")
    detect._SKIP_DIRS.discard("dist")

    args = sys.argv[1:]
    if args not in ([], ["--force"]):
        raise SystemExit("Usage: uv run --script scripts/graphify_index.py [--force]")
    sys.argv = ["graphify", "extract", ".", "--code-only", "--max-workers", "4", *args]
    graphify_main()

    subprocess.run([sys.executable, "-m", "graphify", "cluster-only", ".", "--no-label"], check=True)
    graph = json.loads((root / "graphify-out/graph.json").read_text(encoding="utf-8"))
    sources = {n.get("source_file", "") for n in graph["nodes"]}
    required = {"dist/js/app.js", "dist/js/study.js", "dist/js/studio.js", "dist/js/assessment.js"}
    if not required.issubset(sources):
        raise SystemExit(f"Graph missing app sources: {sorted(required - sources)}")
    if any(p.startswith("dist/tcc/") for p in sources):
        raise SystemExit("Graph unexpectedly contains the bundled TCC runtime.")
    print(f"Verified {len(graph['nodes'])} nodes and {len(graph['links'])} edges; core app modules present.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
