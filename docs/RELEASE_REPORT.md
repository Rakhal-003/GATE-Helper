Historical material. Use the root README.md for current v4 instructions.

# Release report — GATE Helper v1
Date: 21 December 2026 (India).

## Shipped
The integrated build includes a responsive static application in Playful Studio and Playful Night themes. It has 18 subject records, 152 topic groups (131 canonical progress keys), 189 concise note records, 18 subject-level concept diagrams, eight interactive simulator families, 337 original GATE-style questions, and 28 curated resource entries. The app supports persistent progress, notes, confidence/revisions, bookmarks, years, custom questions, local backups, full CS/DA mock generation and assessment. Official GATE 2027 is the verified provisional syllabus basis for 2028–2030. Resource links and official PYQ archives are listed rather than copying official papers.

## Verification scope
27 independent Node integration checks passed. These validate asset references, JavaScript syntax, renderer exports, data schema, topic identifiers, question inventory, 50 randomized mock generations, exact mark distribution (including CS 13 mathematics marks), negative scoring, MSQ/NAT rules, calculator parsing and deterministic simulation samples. A minimal DOM adapter validates application startup and theme persistence. Agent-specific test findings appear in the module reports.

## Known limitations
- Browser-based visual, keyboard, mobile, service-worker offline and full interactive testing was not verified in the available managed environment. Do not interpret Node checks as browser QA.
- Starter bank has many validated parameterized foundation/moderate variants; it is not a comprehensive advanced GATE or official PYQ bank. Each starter item maps to a valid topic in its subject. Not every syllabus topic has questions; subject fallback is available.
- Official previous papers are linked, not copied into the question bank.
- Historical marks are not invented; audited per-subject historical weights are not yet provided.
- Visual Lab provides eight families, not every individual simulation from the full aspirational specification. Topic notes are concise, not a complete textbook.
- Native SVG/HTML diagrams and readable mathematical notation are used without external libraries. No KaTeX, Chart.js or Mermaid runtime.
- Data stays on each browser origin; no cross-device sync, account system, encrypted data vault or automatic online content updates. Service worker is implemented but cache behavior requires real offline browser verification. Imported backups deliberately exclude active examination continuation; local refresh restores validated mock drafts.
- Source-based resource verification does not guarantee future reachability, pricing, or availability.
