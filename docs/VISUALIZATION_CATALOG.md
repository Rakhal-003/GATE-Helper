# Visuals that explain a decision

[Lesson standard](LESSON_STANDARD.md) · [Studio links by topic](CONTENT_GAP_ANALYSIS.md) · [Acceptance checks](CONTENT_VERIFICATION.md)

Use a static illustration for structure, a table for precise values and a stepper when the sequence matters. Use animation only when timing adds information. A subject overview diagram cannot replace a worked trace.

## Live catalogue checkpoint

See [VISUAL_LAB_COMPLETION.md](VISUAL_LAB_COMPLETION.md) and [the exact runtime mappings](VISUAL_LAB_TRACKER.csv). As of this checkpoint, 71 experiments cover 87 of 152 syllabus rows; all 152 rows are discoverable via the Syllabus view, and the remaining 65 rows lack a mapped interactive lab. The table below is historical planning/reuse inventory, not the complete live catalogue.

## Reuse inventory and proposed pairings

“Studio” names an existing lesson. “Lab” identifies a simulation to inspect for reuse. “Proposed” describes a design task. Pairings do not assert an existing Library link.

| Placement | Mechanism | Learner action | Offline and accessible equivalent |
|---|---|---|---|
| cs-alg/traversal | Studio bfs, dfs | Predict which waiting vertex leaves next | Visit order, queue or stack and discovered set |
| da-ds/traversal | Studio dijkstra | Change a nonnegative edge weight and recompute a distance | Distance and predecessor table |
| cs-ds/recursion | Studio factorial, calltree | Separate entry from return | Frame, argument and return value |
| cs-alg/sort and da-ds/sort | Studio insertion | Move a key into the sorted prefix | Array snapshots and gap index |
| cs-ds/trees | Studio bst | Insert a key and justify the branch | Parent and child table |
| cs-os/cpu | Lab CPU scheduling | Compare arrival and completion | Interval and waiting-time table |
| cs-os/memory | Lab paging | Predict a page fault | Reference, frames and hit or fault |
| cs-cn/ipv4 | Lab subnet | Change prefix length | Network and host bit groups |
| cs-dl/boolean | Lab logic | Toggle one input | Truth table |
| da-ml/linear | Lab gradient | Predict the effect of a changed step size | Iteration, parameters and loss |
| cs-math/prob and da-prob/prob | Lab Bayes | Select the conditioning event in two distinct scenarios | Two-way counts with denominator explained |
| cs-math/sets | Proposed SVG | Select a set difference | Element membership table |
| da-la/eigen | Proposed coordinate plot | Identify a direction preserved up to scale | Input and transformed vector pairs |
| da-db/warehouse | Proposed data cube | Aggregate sales from city to state | Grouped rows and totals |
| ga/spatial | Proposed fold sequence | Predict reflected cuts | Ordered coordinate changes |

## Interface between a lesson and a visual

1. The lesson supplies its placement ID, input, initial state, accessible description and a question.
2. A pure step calculation produces snapshots with an action, reason, changed values and optional reference lines. The renderer consumes snapshots without modifying them. Replaying the same input must give the same steps.
3. Keep position, language and display state local to the view. Language changes preserve position. Changing the example resets stale state. Leaving the view cancels timers and listeners. Never overwrite an editor draft.
4. Use dist/js/walkthrough.js for guided examples, dist/js/studio.js for the editor and dist/js/visuals.js for simulations. Clearly distinguish a simulated decision from the actual worker replay.
5. Prefer local SVG and HTML. Give meaningful images alt text and a caption explaining what to notice. Use text or pattern alongside color. Preserve labels at zoom, supply keyboard controls and respect reduced motion.

## Worked visual specification · BFS

Original miniature graph with undirected edges A–B, A–C, B–D and C–D. Start at A and inspect neighbors alphabetically. Mark on enqueue. This example is independent of the bundled Studio inputs.

| Action | Queue after action | Reason |
|---|---|---|
| Discover A | A | Distance zero |
| Remove A and discover B, C | B, C | Both are one edge away |
| Remove B and discover D | C, D | D first becomes reachable at distance two |
| Remove C | D | D is already marked, so there is no duplicate |
| Remove D | Empty | No undiscovered neighbor remains |

Pause before processing C. Ask why D is queued only once. Highlight D and the discovery mark together. A C queue writes at the next free index and advances it. Python can append to a list and advance a separate front index. Both preserve arrival order. Verify the actual source lines before adding highlights.

## Asset checklist

Record asset path, placement, dimensions, byte size, creator or source, reuse permission, caption, keyboard alternative and reviewer. Deduplicate shared artwork. Load the active lesson into the DOM and measure offline storage separately from initial page transfer. Do not fetch remote images on the critical learning path.
