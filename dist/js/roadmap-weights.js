/* Historical marks across indexed papers. No projection of future marks. */
(() => {
  'use strict';
  window.GD_ROADMAP_WEIGHTS = (references,track) => {
    const papers=new Set(), marks={};
    if(!['CS','DA'].includes(track)||!Array.isArray(references))return {paperCount:0,marks};
    const prefix=track.toLowerCase()+'-';
    for(const r of references){
      if(r?.paper!==track||r.scope!=='current'||!Number.isInteger(r.year)||!Number.isInteger(r.set))continue;
      if(typeof r.subject!=='string'||(r.subject!=='ga'&&!r.subject.startsWith(prefix)))continue;
      if(!Number.isFinite(r.marks)||r.marks<=0)continue;
      // Set identifies the paper even for older records with an unknown official session.
      papers.add(r.year+':'+r.set);
      marks[r.subject]=(marks[r.subject]||0)+r.marks;
    }
    return {paperCount:papers.size,marks};
  };
})();
