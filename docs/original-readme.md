Historical material. Use the root README.md for current v4 instructions.

# GATE Helper
Personal GATE CS / DA offline-first preparation workspace. Target years 2028–2030; goal 85+ marks each.

## Start on Windows 11
Unzip the release. Open the `dist` folder and double-click `index.html` to use the local application in a modern browser. For stable browser origin and service worker offline caching, open PowerShell from the source folder and run:
```
py -m http.server 8080 --directory dist
```
Then open http://localhost:8080 in your browser. Python is required for that method. Keep the same origin/port to retain browser-local progress. The static hosted version needs no backend.

## Use
- Study Hub shows real saved progress; switch target years without losing progress.
- Knowledge Atlas and Study Library connect subject/topic data with personal notes and spaced revision.
- Visual Lab is for practicing step-by-step concepts.
- Practice Arena and Exam Studio use original GATE-style questions, not claimed official PYQs.
- Resource Explorer includes official archives and other verified learning entry points.
- Settings exports JSON backups, imports previous backups and custom practice questions; export regularly.
- To change the theme use the sun/moon control. Print notes using the browser's Print command.
- To add future syllabus differences use the subject update panel. Questions can be imported using the settings template; data files may also be extended with valid records.

See `docs/` for design, syllabus, assessment, resource and QA notes. Browser-local data is not encrypted or synced automatically. The application is not an official GATE service. Future syllabus versions can change.
