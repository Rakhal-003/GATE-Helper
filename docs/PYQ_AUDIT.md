# Official previous-year question reference audit

> **Historical CS update (2026-12-30):** 24 CS papers (2012 booklet A and all indexed 2014–2026 sets), 1,560 CS references plus the unchanged 195 DA references. Of the CS references, 1,437 current, 25 legacy, 98 unresolved. The 2027 practice mode includes only the 1,437 current entries; original answer sheets retain all indexed questions. Six earlier years (2007–2011, 2013) are blocked on organiser key evidence. See [release report](PYQ_CS_2007_2026_REPORT.md) and [remaining CSV](PYQ_REMAINING.csv). The earlier audit below is historical.

> **Wave 3 update (2026-12-30):** All nine 2024–2026 CS/DA paper sets have 65 indexed questions and 100 marks each (585 references, 900 marks). Three independent year-by-year reviews matched all records against official answer keys and the supplied master-paper page anchors. 195 records use explicitly final keys; 390 use published keys with final status unconfirmed. Scope flags remain separate from key verification. See [Wave 3 report](PYQ_WAVE3_REPORT.md) and [remaining work](PYQ_REMAINING.csv). Earlier content below is historical.

> Pilot update (2026-12-29): Wave 1 split the reference catalogue into nine paper files, and Wave 2 added 63 DA 2024 references. See [2024 DA evidence](pyq/2024-DA.md) and [the remaining tracker](PYQ_REMAINING.csv). The pilot now contains all 65 questions / 100 marks; the whole catalogue has 119 of 585 recent question references. 466 remain unindexed across the other eight papers. Final-key entries are 72 (2024) and published-key entries are 47 (2026). Original question PDFs remain external. The earlier audit below is retained as historical evidence, not a current total.

Review date: **2026-12-28**. Scope: a starter reference catalogue for GATE CS
and DA, not a complete question bank. The 56 references are mapped to the
paper-specific syllabus topic IDs already present in GATE Helper. No exam
question text, official solutions, images of the questions, or PDFs are
distributed. The app links to the official master paper and key at the
relevant PDF pages. Answer metadata is available only on deliberate reveal.

## Official sources and status

Each reference was checked by reading the master paper and its corresponding
answer-key row, matching the question number, paper/set, official session,
question type, marks and answer. Topic tags were assigned by inspecting
each question; the tag is an app editorial classification, not an official
GATE topic label. Page values count physical PDF pages from 1, regardless
of printed pagination. PDF viewers may ignore page anchors; the master
question number is also provided.

| Paper | Master question paper | Answer key | Official session | Status | Indexed / paper |
| --- | --- | --- | --- | --- | --- |
| 2024 CS1 | [Paper](https://gate2025.iitr.ac.in/doc/download/2024/CS124S5.pdf) | [Final key](https://gate2025.iitr.ac.in/doc/download/2024/CS1FinalAnswerKey.pdf) | 5 | Explicit final key | 7 / 65 |
| 2024 DA | [Paper](https://gate2025.iitr.ac.in/doc/download/2024/DA24S1.pdf) | [Final key](https://gate2025.iitr.ac.in/doc/download/2024/DAFinalAnswerKey.pdf) | 1 | Explicit final key | 2 / 65 |
| 2026 CS1 | [Paper](https://gate2026.iitg.ac.in/doc/download/2026/QPs/CS1.pdf) | [Published key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS1_Keys.pdf) | 3 | Published key; final status not confirmed | 23 / 65 |
| 2026 CS2 | [Paper](https://gate2026.iitg.ac.in/doc/download/2026/QPs/CS2.pdf) | [Published key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS2_Keys.pdf) | 4 | Published key; final status not confirmed | 11 / 65 |
| 2026 DA | [Paper](https://gate2026.iitg.ac.in/doc/download/2026/QPs/DA.pdf) | [Published key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/DA_Keys.pdf) | 8 | Published key; final status not confirmed | 13 / 65 |

The 2024 sources are hosted in the official IIT Roorkee GATE 2025 archive
(the 2024 exam was organised by IISc Bengaluru). The 2026 sources are linked
by the official [IIT Guwahati master-paper and answer-key page](https://gate2026.iitg.ac.in/QPs-answer-keys.html).
The latter page confirms the publication of master papers and keys, but
does not establish that the linked PDF versions are final; the PDFs are
labelled answer key, not final answer key. Do not treat the 47 records as
final-key verified until a final version is confirmed. The 9 explicitly final
2024 records remain distinguished from those 47 published-key records.

## Remaining work

These 56 selected references leave 269 questions unindexed in the five
reviewed papers. The exact unindexed master numbers are in
[PYQ_REMAINING.csv](PYQ_REMAINING.csv). That CSV also tracks known unreviewed
sessions and the other historical CS years as work items, without claiming
unexamined session counts. DA started in 2024. The scope of the existing
manual tracker starts in 2007; older archive years, if desired, require
separate scope review. Future exams are not included.

For 2024 CS2 and 2025 CS/DA, obtain the actual official master question paper
and final key for each set before entering any records. For 2007–2023 CS,
establish official archives, session and question counts, and availability
of official final answer keys; do not promote third-party compiled material
to official verification. 2025 official direct PDFs were not successfully
reviewed in this task. Some archive links may change. Uploaded question
compilations are useful for locating candidate topics but do not substitute
for official sources.

For each additional reference:
1. Locate the organiser's archive and compare the official paper and
   answer-key header identities. Confirm whether the key is final.
2. Read the master question, record the physical PDF page, then match the
   same numbered row in the key and record its page, type, marks and answer.
3. Tag the exact subject and topic in the correct CS or DA syllabus. If no
   reliable tag is available, leave it unindexed pending review.
4. Keep only the metadata and official links in the repository; obtain
   appropriate redistribution rights before considering exam text or PDFs.
5. Run the index tests and update the remaining CSV.

## Offline and compatibility

The reference data is small static JavaScript, with no new runtime
dependency or new localStorage key. For an offline-capable deployed app,
precache both index assets with the app shell. Original exam PDFs remain
online external links and are not cached by opening this catalogue. The
existing tracker can be used manually for questions not indexed.

Adding a catalogue reference uses the existing tracker schema and existing
save/backup pathway. Its `session` field is the app's master-paper set
(1 or 2 here), not the organiser's global exam-session number; the catalogue
shows both. Adding an already tracked reference preserves its subject and
status instead of replacing them. Existing tracker records using a different
session numbering convention are not migrated.

## Tests

`node --test tests/pyq-references.mjs` passed five tests for identity uniqueness,
paper-specific topic mappings, key status and formatting, known key/page
samples, filter behaviour, tracker compatibility, offline markup and lack
of new storage/network calls. This unit check is not additional independent
verification of source documents. A Chromium mobile-size browser smoke test passed filters, hidden-answer reveal,
tracker save/status update, duplicate prevention, horizontal layout, topic routing
and persistence after reload. The two new assets were injected into the isolated
copy because the entry-point change is owned by the integration lead. Service
workers were blocked for that smoke test. The equivalent integrated regression is
provided as `tests/pyq_browser.py`, which passed against the merged entry point.
The integrated `tests/exam_phases_browser.py` also passed offline loading,
reference and prerequisite routing and accessibility checks in both themes.
