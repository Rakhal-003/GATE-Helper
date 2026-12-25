# GATE Helper · Paper edition

## Reference audit

[English homepage](https://brewdistrict24.com/en) · [shared CSS](https://brewdistrict24.com/assets/dynamic/group_default_ae2f9b177621006e53f84a2939c6186a.css) · [page CSS](https://brewdistrict24.com/assets/dynamic/group_page_bf329d726da01a91cc7d2fc9aff915fa.css) · [page script](https://brewdistrict24.com/assets/dynamic/group_page_cd51efc5e11bb9e972a035f8df5bff41.js)

Values below come from the delivered HTML, CSS and scripts. Motion observations describe code paths, without live timing measurements. Descriptions of mood and hierarchy are design judgments. No sampled or estimated HEX codes are presented as source values.

### Identity

BrewDistrict24 combines a near-black stage and warm lettering with a different pair of colors for each can. The repeated title treatments and navigation keep the brand recognizable as the colors change. This creates a playful, print-like identity. The substrate and type have strong contrast. Product colors serve as artwork and should be checked separately before use for text.

| Verified role | HEX and RGB | Partner HEX and RGB |
|---|---|---|
| Base and type | #1D1D1D (29,29,29) | #F8F7E5 (248,247,229) |
| HerfstBok | #583328 (88,51,40) | #B39C4F (179,156,79) |
| IPA | #6F8E99 (111,142,153) | #FF834F (255,131,79) |
| Stout | #AE6667 (174,102,103) | #7ECF86 (126,207,134) |
| Blood Orange | #E09744 (224,151,68) | #5EBCD0 (94,188,208) |
| Blond | #75846A (117,132,106) | #F9AF42 (249,175,66) |
| NEIPA | #596F61 (89,111,97) | #D397B1 (211,151,177) |
| Additional CSS reds | #CB4242 (203,66,66) | #A00707 (160,7,7) |

The verified gradient below fades the edges of a mask. The burgundy and parchment gradients in the app are original choices.

`linear-gradient(90deg,rgba(0,0,0,0) 0%,#000000 3.125vw,#000000 calc(100% - 3.125vw),rgba(0,0,0,0) 100%)`

### Type and layout

Roseford 400 provides uppercase display text. Freudian 400 changes the rhythm within large headlines and labels. Eczar supplies regular, medium, semibold and bold text (400–700). The body starts at 1vw. The main title uses 9.5625vw size and 8.125vw line height, about 153/130px at 1600px. Medium titles use 4/4.375vw and normal titles 1.5/1.75vw. The huge title has no explicit tracking in its base rule. Some individual elements specify tracking, so avoid a universal setting.

At 1080px and below the huge title switches to 10.463/9.259vw. At 580px and below it uses 11.207/10.345vw, about 44/40px at 390px. Horizontal wrapper padding grows proportionally from 1.75vw to 2.778vw to 5.172vw. Full-width sections, header columns, a central product model and horizontal selector organize the page. The about, availability and location sections each have their own composition. I found no single universal section gap or fixed card grid. Space around the model and tight headline spacing establish priority. Rounded solid buttons, outlined alternatives, icon glyphs and color inversion do more to define controls than elevation.

### Interaction decisions

| Reference behavior found in source | Purpose and GATE decision |
|---|---|
| Top menu, hamburger and open-header styles | Keep the app's existing collapsible navigation and visible active route. |
| Inverted hover backgrounds, 0.3s link color easing | Useful feedback. Use 180ms transitions and keyboard outlines. |
| Selector moves horizontally over 0.3 or 0.6s | Keeps product selection in view. Prefer direct topic navigation during revision. |
| Lenis scrolling, GSAP and SVG section transitions with staggered 0.8s layers | Decorative continuity. Preserve native scrolling and immediate page changes. Exact scroll trigger points were not verified. |
| Three.js loads a Draco-compressed GLTF can | A product showcase benefits from rotation and changing imagery. Use a fixed local vector landscape for studying. No loading overlay or image crossfade was verified. |
| Transition code temporarily stops scrolling | Avoid blocking input during an exam. No new loading sequence. |

## Implementation guide

The original archive contains a static HTML shell, hash routing in dist/js/app.js, page modules, local data files, a service worker and browser storage under gate-devudu-v1. Existing study cards, progress indicators, heatmap, review queues, notes, diagrams, coding workers, mock timer, submissions, result history, roadmap, bookmarks and backup controls remain in place. No migration or fabricated study records. Keep the same browser profile and origin to retain saved data. Export a backup before moving domains.

### Light palette

| Role | HEX | RGB |
|---|---|---|
| Canvas | #FFF9EF | 255,249,239 |
| Paper | #F5EAD8 | 245,234,216 |
| Brand | #742C36 | 116,44,54 |
| Hover | #54212B | 84,33,43 |
| Illustration accent | #D97841 | 217,120,65 |
| Action highlight | #F2BD64 | 242,189,100 |
| Text | #292521 | 41,37,33 |
| Secondary | #65594E | 101,89,78 |
| Card | #FFFEFA | 255,254,250 |
| Divider | #E8DCCB | 232,220,203 |
| Selected | #375D70 | 55,93,112 |
| Success | #38654E | 56,101,78 |
| Error | #A32A38 | 163,42,56 |

Secondary text replaces #756B61 for more contrast on parchment. Keep orange decorative and pair gold with dark ink. The light divider is for grouping. Options use a stronger outline and selected inset stripe.

- #292521 on #FFF9EF gives 14.52 to 1.
- #65594E on #F5EAD8 gives 5.71 to 1.
- #FFFEFA on #742C36 gives 9.65 to 1.
- #292521 on #F2BD64 gives 8.86 to 1.
- #FFF9EF on #A34734 gives 5.71 to 1.

### Components and tokens

- dist/css/paper.css contains the reusable light tokens and styles loaded after the original four stylesheets. Hero uses `linear-gradient(112deg,#54212b 0%,#742c36 54%,#a34734 100%)`. Goal card uses `linear-gradient(125deg,#fff5df,#f5ead8)`.
- Georgia with Times and serif fallbacks gives titles a printed feel. The welcome heading scales from 32 to 64px with 1.05 leading and −0.04em tracking. Keep system sans at 16px for reading, 1.75 leading and 70ch maximum for lesson paragraphs. Retain local monospace fallbacks for code.
- Use an 8px spacing unit, 16–28px fluid inset, 18px cards, 10px controls and a 0 3px 12px #54212b08 shadow. Subject cards lift 3px on hover. The hero settles over 240ms and progress fills over 420ms. Reduced motion disables CSS transitions, animations and smooth scrolling.
- dist/js/app.js adds a daily goal of three recorded actions from existing activity. It counts actions, including roadmap updates, rather than elapsed study time. The original mastery and target calculations are unchanged.
- The local dist/assets/ridge.svg occupies reserved space and hides at 760px or below. Mobile navigation, filter and year controls have 44px minimum targets. Topic accents, formula panels, scrollable code, timer contrast and answer selection use the existing component structure. Exam results and diagrams inherit theme tokens. Scoring and diagram content are unchanged.
- dist/index.html, manifest.webmanifest and service-worker.js load the stylesheet, update browser colors and precache the new assets under a new cache version. No new JavaScript library, web font or remote art. Modern browsers with CSS nesting support are recommended.

### Running and verification

Extract the archive. From GATE_Helper run `python -m http.server 8181 --directory dist` and open http://localhost:8181/ . For hosting, serve dist over HTTPS. Allow the initial service worker installation to complete. The original Python worker still fetches Pyodide from jsDelivr on first use. External learning links need connectivity.

The supplied npm test suite passed under Node 24. Chromium loaded all 12 route entry screens offline after initial caching at 320, 390 and 1440px with reduced motion and no document-level horizontal overflow. The dashboard survived an offline refresh. These are smoke checks. They do not establish full accessibility compliance, real-device performance, every exam flow, or cross-browser support.
