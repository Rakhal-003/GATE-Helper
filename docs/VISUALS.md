Historical material. Use the root README.md for current v4 instructions.

# Visual Lab implementation and verification

## Integration
Load `css/visuals.css` and `js/visuals.js` prior to the application router. The global `renderVisualLab(container)` mounts a responsive, keyboard-operable workspace into an existing DOM node. The optional `GD.recordActivity()` callback increments study activity when a simulation is advanced or run. All functionality is local; no external visual libraries, requests, or expression evaluation.

## Eight implemented simulators
- Sorting: Bubble, selection, insertion; comparisons/swaps and array state, custom integer list.
- Undirected graph: BFS/DFS, editable edges/source, queue or recursion stack, tree edges, visited ordering, alphabetical neighbor sequence.
- CPU scheduling: FCFS, nonpreemptive SJF, SRTF, Round Robin; editable arrival/burst pairs and quantum; Gantt chart with per-unit clock, remaining and finish times and waiting calculation. Assumes zero context-switch overhead, integer arrivals and bursts, input-order tie-breaks via process IDs, arrivals at a quantum boundary before interrupted process.
- Paging: FIFO/LRU/optimal on a custom reference stream, up to 5 frames. Faults, hits, residency and ratio.
- Machine learning: batch gradient descent on a fixed five-point example for y=mx+b, configurable learning rate, initial parameters and iterations; MSE and residual plot.
- Digital logic: seven gates with user-assigned inputs and a highlighted truth table. NOT ignores B.
- IPv4: binary address, prefix and subnet mask, bitwise AND, network and last address, conventional host counts including /31 point-to-point and /32 host routes.
- Bayes: editable prior, likelihood, and false-positive likelihood. Probability tree, evidence and posterior. Zero-probability evidence rejected.

All algorithms use precomputed immutable steps, next/previous/reset, play/pause, scrubber and adjustable speed. Input edits become effective only on Apply. Invalid input produces an inline error. Theming uses the application's semantic CSS variables.

## Algorithm validation
Ran Node syntax check and deterministic assertions using the exported `VisualLabAlgorithms` pure functions:
- Three sorts with duplicate input values.
- Known BFS and recursive DFS ordering.
- Four CPU scheduling algorithms: total CPU duration and all completion states, inspected individual finish times.
- Standard 13-reference, three-frame stream: FIFO 10, LRU 9, optimal 7 faults.
- MSE decreased over 30 gradient descent iterations.
- XOR and XNOR expected results.
- IPv4 /27 network and range plus boundary /31.
- Bayes posterior for P(H)=.3, P(E|H)=.8, P(E|¬H)=.2.
All assertions passed. Browser-incremental interaction testing belongs to the integrated QA run; these are not claims of browser-level verification.

## Scope and future improvements
The lab includes eight functioning simulations rather than full visual simulation of every syllabus topic. Notes and syllabus contain their own static diagrams; more simulations (pipelining, DFA/NFA construction, compiler parsing, relational normalization, protocol windows, advanced ML) are future additions. The logic drawing is a functional block diagram rather than conventional circuit-symbol artwork. Regression data points are fixed; slope/intercept and update parameters are editable. Graph node coordinates use a circular layout for small graphs. The subnetting module covers IPv4 only.
