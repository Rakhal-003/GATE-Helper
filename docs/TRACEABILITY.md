Historical material. Use the root README.md for current v4 instructions.

# Feature traceability
| Requirement | Implementation | Evidence |
|---|---|---|
| Themes and responsive workspace | css/app.css, index.html | DESIGN_SYSTEM.md; browser QA if available |
| Official syllabus | data/syllabus.js | SYLLABUS_AUDIT.md |
| Notes, shared topics, concept maps | js/study.js, data/syllabus.js | LEARNING.md |
| Practice/MSQ/NAT/mock/calculator | js/assessment.js, data/questions.js | ASSESSMENT.md and tests |
| Simulations | js/visuals.js | VISUALS.md |
| Resource explorer | js/resources.js, data/resources.js | RESOURCES.md |
| Dashboard, years, analytics, backup | js/app.js | integration checks |
| Offline | service-worker.js | asset-list checks; network disconnection test if available |
