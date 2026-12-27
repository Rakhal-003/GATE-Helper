# Diagram contrast and mathematics revision aid update

## Confirmed defect

In drawDiagram in dist/js/study.js, Map.forEach passed a node ID string as the second callback argument. Applying modulo five to a string ID such as n0 produced NaN, leaving the color custom property undefined. Chromium returned black fill and dark text in light mode. Iterate over the Map values array to get a numeric index. Use explicit theme soft and ink colors with fallbacks.

## Content update

dist/data/math-formulas.js contains 38 paper-specific parent cards: 15 CS engineering mathematics, 10 DA probability/statistics, 8 DA linear algebra, 5 DA calculus/optimization. Each contains symbolic formulas, symbol meanings/conditions, one original GATE-style question, a step-by-step solution, answer and trap. These are revision aids, not complete child-level lessons or authenticated PYQs. The 239-row CSV identifies 65 child rows belonging to these parents. Nine full lesson drafts remain; all independent content and learner reviews remain pending.

Corrected formula heading order and duplicate landmark names when expanding lessons. Added both new content and existing renderer to the updated shell cache through its asset list; no dependency changes. Existing progress/storage keys unchanged.

## Verification performed

- npm test: 109/109, zero failures.
- node scripts/coverage.mjs --check: passed.
- python tests/browser.py: passed; 190 diagram node/theme combinations met 4.5:1 contrast, sampled route and expanded pilot checks had zero axe violations; formula navigation passed.
- Additional Chromium tests expanded all 38 mathematics cards at 320 CSS px in each theme: no horizontal page overflow and zero axe violations in these scans.
- python tests/update_flow.py chrome: passed using local Chromium.
- Graphify local refresh: 356 nodes, 606 edges, verified core modules.
- Warm Python offline execution and independent subject-matter accuracy still unverified. No deployment performed.
