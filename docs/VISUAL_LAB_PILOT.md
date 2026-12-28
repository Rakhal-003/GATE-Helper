# Visual Lab 2.0 — risk-reduction pilot

Baseline: main commit `6cf691f53bc9335cda0189d741ae862c1a54fc13`. This is a narrow two-family educational pilot, not a complete Visual Lab 2.0 release, not 3D, and not a claim of full syllabus coverage. The other six existing families remain available with their original notes and explicit pending teaching status. DFS retains its original simulation and step explanation; the new deep BFS material is not shown for DFS.

## Implemented safeguards

- Each mount has an independent controller, interval and abortable listeners. Re-render destroys the previous mount; the app router destroys nested lab mounts before replacing the page. The existing callable stop handle pauses a Studio panel on close, and its destroy method cleans up when the Studio lesson changes. Detached active mounts self-stop on the next tick.
- Applied and draft inputs are separate. Editing pauses and disables execution/code links; the old diagram is explicitly labeled as the last applied result. Invalid inputs are rejected; Revert restores the applied values. Pilot graph and probability input fields receive specific descriptions when attributable to one field; zero evidence is a form-level error.
- Original deterministic engines and exports retained. BFS snapshots add the actual action, parent and distance; BFS and DFS use alphabetical adjacency ordering; duplicate edges are collapsed in adjacency, source traversal reaches only its component, at most nine vertices and 18 edges. Bayes is binary exhaustive classes, finite probabilities in [0,1], positive evidence; branch probabilities calculated before rounding, labels rounded to six decimals in text.
- CS and DA BFS and Bayes each have independent original teaching records with exact syllabus IDs, formulas/reasoning, worked examples, practice solutions and explicit draft educational-review status. CS/DA links round-trip through Study Library. BFS uses existing C/Python Studio lessons, not custom-input injection. Predictions are unscored and do not touch practice scoring or mastery.
- Compact searchable experiment selector, focus view, visible playback controls, responsive layout, explicit current step text and accessible state descriptions. Visualization is labelled simulated, not program execution. No autoplay; reduced-motion CSS preserved.
- No new runtime dependencies, persistent keys, account/backend or external visual assets. New teaching script included in the existing precache, version classic27. No 3D or new syllabus simulator in this pilot.

## Reproductions before change

1. Select BFS, change the traversal selector to DFS without Apply, then click matching code. The prior diagram remains BFS while the original code link selected DFS.
2. Mount two labs, play the first, mount the second. Original global timer was cleared, first showed Pause but remained at step 1.

## Verification and limitations

Baseline npm test: 200 pass/0 fail. Baseline coverage check passed. Pilot Node regression adds four tests for exact mappings, BFS action/distance fixture, Bayes calculation and stage gating, and dynamic prediction answers. Browser regression covers all eight first offline visits, paper-specific navigation, draft/revert/apply behavior, focus, independent playback instances, contrast/overflow and embedded Studio drafts. Final pilot npm test: 204 passed, zero failed/skipped. Coverage check passed. Targeted Chromium (158.0.8127.0) browser run passed all scenarios, 320/390/768/1280 px in both themes with zero serious/critical axe findings. The existing update-flow test passed using the Chromium binary (not branded Chrome), including offline navigation, fresh script and saved draft survival. The full app browser run started before the final visual-only toolbar/graph layout refinement; its results are reported separately, not treated as testing the final layout. No runtime dependencies added.

Raw Visual Lab JS/CSS bytes: 43,128 baseline → 65,824 pilot; separately gzip-compressed bytes: 14,715 → 22,477 (+7,762 bytes); these are asset-size measurements, not device storage or network transfer guarantees. A preliminary local Chromium sample before the final layout refinement (three fresh contexts, service worker disabled) measured navigation plus graph click medians 522 ms baseline and 486 ms pilot; noisy and not a low-end-device benchmark. Memory, physical mobile responsiveness and 3D cost remain unmeasured.

The tracker lists all 152 syllabus topic rows. Non-pilot links are candidate mappings for existing demonstrations, not independently reviewed interactive coverage. Other topics are not assessed for suitable visualization; a proof or static diagram may be better.

The existing six demos still need detailed teaching, edge-case reviews, per-engine input/assumption documentation, and topic-specific navigation. No 3D was added; loss-surface prototype, performance and offline fallback require a separate decision after the pilot review. Physical device, screen-reader, 200% zoom, real Windows and warm offline Python checks require separate evidence. No external syllabus recertification or independent educational expert sign-off has occurred.
