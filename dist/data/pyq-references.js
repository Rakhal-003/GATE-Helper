/* Reference metadata only: no exam question text, options, scans or PDFs are bundled.
 * See docs/PYQ_AUDIT.md for the official sources, scope and remaining verification.
 */
(() => {
  'use strict';
  const currentArchive = 'https://gate2026.iitg.ac.in/QPs-answer-keys.html';
  const current = 'https://gate2026.iitg.ac.in/doc/download/2026/';
  const older = 'https://gate2025.iitr.ac.in/doc/download/2024/';
  const sources = [
    { id:'2024-CS1', year:2024, paper:'CS', set:1, officialSession:5,
      paperUrl:older+'CS124S5.pdf', keyUrl:older+'CS1FinalAnswerKey.pdf', keyStatus:'final' },
    { id:'2024-DA', year:2024, paper:'DA', set:1, officialSession:1,
      paperUrl:older+'DA24S1.pdf', keyUrl:older+'DAFinalAnswerKey.pdf', keyStatus:'final' },
    { id:'2026-CS1', year:2026, paper:'CS', set:1, officialSession:3,
      paperUrl:current+'QPs/CS1.pdf', keyUrl:current+'Keys/CS1_Keys.pdf', archiveUrl:currentArchive, keyStatus:'published' },
    { id:'2026-CS2', year:2026, paper:'CS', set:2, officialSession:4,
      paperUrl:current+'QPs/CS2.pdf', keyUrl:current+'Keys/CS2_Keys.pdf', archiveUrl:currentArchive, keyStatus:'published' },
    { id:'2026-DA', year:2026, paper:'DA', set:1, officialSession:8,
      paperUrl:current+'QPs/DA.pdf', keyUrl:current+'Keys/DA_Keys.pdf', archiveUrl:currentArchive, keyStatus:'published' }
  ];
  // [master number, question PDF page (1-based), key PDF page, subject ID, topic ID, type, marks, key entry]
  const entries = {
    '2024-CS1':[
      [11,8,1,'cs-math','limits','MCQ',1,'D'],
      [12,8,1,'cs-math','eigen','MCQ',1,'B'],
      [13,9,1,'cs-dl','numbers','MCQ',1,'B'],
      [14,9,1,'cs-math','prob','MCQ',1,'B'],
      [15,10,1,'cs-coa','io','MCQ',1,'C'],
      [19,13,1,'cs-ds','recursion','MCQ',1,'C'],
      [47,29,2,'cs-dl','boolean','MSQ',2,'A, B']
    ],
    '2024-DA':[
      [11,9,1,'da-prob','rv','MCQ',1,'A'],
      [12,9,1,'da-prob','count','MCQ',1,'A']
    ],
    '2026-CS1':[
      [11,10,1,'cs-math','prob','MCQ',1,'B'],
      [12,10,1,'cs-math','combinatorics','MCQ',1,'A'],
      [13,11,1,'cs-math','eigen','MCQ',1,'A'],
      [16,13,1,'cs-coa','pipeline','MCQ',1,'B'],
      [17,14,1,'cs-alg','complexity','MCQ',1,'A'],
      [19,15,1,'cs-cn','dns-http','MSQ',1,'A, C, D'],
      [21,16,1,'cs-dl','boolean','MSQ',1,'A, C'],
      [23,18,1,'cs-ds','heap','MSQ',1,'B, C'],
      [24,19,1,'cs-alg','hash','MSQ',1,'C'],
      [26,20,1,'cs-toc','regex','MSQ',1,'B, D'],
      [27,21,1,'cs-compiler','lex','MSQ',1,'C'],
      [29,22,1,'cs-os','deadlock','MSQ',1,'A, C'],
      [30,22,1,'cs-db','normal','MSQ',1,'C, D'],
      [32,23,1,'cs-math','limits','NAT',1,'3 to 3'],
      [33,23,1,'cs-ds','trees','NAT',1,'11 to 11'],
      [34,24,1,'cs-ds','c','NAT',1,'9 to 9'],
      [38,27,2,'cs-coa','cache','MCQ',2,'A'],
      [39,28,2,'cs-ds','linked','MCQ',2,'B'],
      [40,29,2,'cs-ds','bst','MCQ',2,'D'],
      [41,30,2,'cs-alg','traversal','MCQ',2,'A'],
      [42,31,2,'cs-compiler','dataflow','MCQ',2,'D'],
      [44,33,2,'cs-cn','tcp','MCQ',2,'B'],
      [49,37,2,'cs-alg','mst','MSQ',2,'A, D']
    ],
    '2026-CS2':[
      [12,11,1,'cs-ds','trees','MCQ',1,'A'],
      [13,12,1,'cs-toc','tm','MCQ',1,'D'],
      [14,12,1,'cs-math','rv','MCQ',1,'B'],
      [16,14,1,'cs-dl','boolean','MCQ',1,'B'],
      [17,14,1,'cs-ds','c','MCQ',1,'C'],
      [18,15,1,'cs-coa','io','MCQ',1,'C'],
      [19,16,1,'cs-ds','c','MCQ',1,'A'],
      [20,17,1,'cs-db','transactions','MCQ',1,'A'],
      [21,17,1,'cs-cn','switching','MCQ',1,'B'],
      [23,18,1,'cs-os','cpu','MCQ',1,'B'],
      [24,19,1,'cs-alg','complexity','MCQ',1,'A']
    ],
    '2026-DA':[
      [12,8,1,'da-ml','validation','MCQ',1,'C'],
      [13,9,1,'da-ai','informed','MCQ',1,'C'],
      [14,9,1,'da-ai','logic','MCQ',1,'C'],
      [15,10,1,'da-ds','dc','MCQ',1,'D'],
      [16,11,1,'da-ds','python','MCQ',1,'B'],
      [17,12,1,'da-db','normal','MCQ',1,'A'],
      [18,12,1,'da-db','hierarchies','MCQ',1,'D'],
      [19,13,1,'da-prob','count','MCQ',1,'C'],
      [20,13,1,'da-prob','count','MCQ',1,'A'],
      [21,14,1,'da-la','special','MCQ',1,'B'],
      [22,14,1,'da-la','spaces','MCQ',1,'A'],
      [24,16,1,'da-ai','logic','MSQ',1,'A, B, C'],
      [25,17,1,'da-ds','trees','MSQ',1,'A, B']
    ]
  };
  window.PYQ_REFERENCES = Object.freeze(sources.flatMap(source =>
    entries[source.id].map(([number,paperPage,keyPage,subject,topic,type,marks,answer]) =>
      Object.freeze({...source,id:source.id+'-Q'+number,number,paperPage,keyPage,
        subject,topic,type,marks,answer,reviewed:'2026-12-28'}))));
})();
