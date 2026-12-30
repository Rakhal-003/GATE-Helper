/* Paper registry: reference metadata only. Load before dist/data/pyq/*.js. */
(() => {
  'use strict';
  const papers = [], references = [], ids = new Set();
  window.GD_PYQ_REGISTER = (source, rows) => {
    if (papers.some(p => p.id === source.id)) throw new Error('Duplicate PYQ paper: ' + source.id);
    const {questionCount=65,totalMarks=100,durationMinutes=180}=source;
    if(!Number.isInteger(questionCount)||questionCount<1||questionCount>200||!Number.isInteger(totalMarks)||totalMarks<1||!Number.isInteger(durationMinutes)||durationMinutes<1)throw new Error('Invalid PYQ paper totals: '+source.id);
    papers.push(Object.freeze({...source,questionCount,totalMarks,durationMinutes}));
    for (const row of rows) {
      const id = source.id + '-Q' + row.number;
      if (ids.has(id)) throw new Error('Duplicate PYQ reference: ' + id);
      ids.add(id);
      references.push(Object.freeze({...source,id,...row}));
    }
    window.PYQ_PAPERS = Object.freeze(papers.slice());
    window.PYQ_REFERENCES = Object.freeze(references.slice());
  };
  window.PYQ_PAPERS = Object.freeze([]);
  window.PYQ_REFERENCES = Object.freeze([]);
})();
