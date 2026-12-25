Historical material. Use the root README.md for current v4 instructions.

# GATE Helper design system
The approved visual reference is the cheerful two-theme mockup: white/warm-white Studio with orange, yellow, red, blue, and green; Night with charcoal backgrounds and peach, butter yellow, coral, pastel blue, and mint. CSS in dist/css/app.css implements centralized semantic tokens, accessible ink tokens, semantic tints, and grid/layout primitives. It uses local system font fallback to remain offline-capable; no remote font dependency. Original SVG logo and book/plant illustration are included at assets/logo.svg and assets/study.svg.

Set `document.documentElement.dataset.theme = "dark"` for Playful Night and `"light"` for Playful Studio. Use the accent tokens for visuals and corresponding *-ink tokens for smaller text. Use dark text on solid accents. Navigation receives .active or aria-current=page. Mobile sidebar requires .open, .show, or a shell .nav-open class; controls must be wired by app.js. CSS includes 1100, 850, and 580px media breakpoints, print rules, and prefers-reduced-motion support.

Design differs by workspace: warm hero and subject tiles for Study Hub; contextual graph inspector for Knowledge Atlas; notebook layout with sticky topic tree for Study Library; unbounded graph layout on mobile; larger examination interaction canvas. Avoid decorative cards and placeholder stats. All images are SVG and locally available. 

Visual acceptance requires actual device viewport testing of integrated pages, not merely CSS inspection. Check keyboard focus, semantic theme switching (including chart labels), and app-specific controls at 360/390/768/1024/1440 widths. No browser test is claimed by this design workstream alone.
