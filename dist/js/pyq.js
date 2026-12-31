/* Offline index of individually reviewed official PYQ references. */
(() => {
  'use strict';
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const references=()=>Array.isArray(window.PYQ_REFERENCES)?window.PYQ_REFERENCES:[];
  const subjectOf=id=>(window.SYLLABUS||[]).find(s=>s.id===id);
  const topicOf=(subject,topic)=>subjectOf(subject)?.topics.find(t=>t.id===topic);
  const filter=(rows,by={})=>rows.filter(r=>['paper','year','subject','topic','scope'].every(k=>!by[k]||String(r[k])===String(by[k])));
  const trackerRecord=r=>({paper:r.paper,year:r.year,subject:r.subject,number:r.number,session:r.set,status:'Unsolved'});
  const sameIdentity=(a,b)=>['paper','year','number','session'].every(k=>a[k]===b[k]);
  const keyLabel=r=>r.keyStatus==='final'?'Official final key':'Official published key · final status not confirmed';
  const printedQuestion=r=>Number.isInteger(r?.sourceNumber)&&r.sourceNumber>0&&['GA','CS','DA'].includes(r.sourceSection)?r.sourceSection+' Q'+r.sourceNumber:null;
  const title=r=>r.year+' '+r.paper+' · Set '+r.set+' · '+(printedQuestion(r)||'Q'+r.number);
  function options(items,prompt,current=''){
    return '<option value="">'+esc(prompt)+'</option>'+items.map(([v,label])=>'<option value="'+esc(v)+'"'+(String(v)===current?' selected':'')+'>'+esc(label)+'</option>').join('');
  }
  function indexedCoverage(){
    const indexed=['CS','DA'].map(track=>{
      const years=[...new Set(papers().filter(p=>p.paper===track&&
        references().some(r=>r.year===p.year&&r.paper===track&&r.set===p.set)).map(p=>p.year))].sort((a,b)=>a-b);
      const spans=[];
      for(const year of years){
        const last=spans[spans.length-1];
        if(last&&year===last[1]+1)last[1]=year;
        else spans.push([year,year]);
      }
      return spans.length?track+' '+spans.map(([first,last])=>first===last?String(first):first+'–'+last).join(', '):null;
    }).filter(Boolean);
    return indexed.length?'This index covers '+indexed.join(' and ')+'; earlier years are not indexed.':'No official paper references are indexed yet.';
  }
  function markup(){
    return `<details class="resource-form" id="pyq-catalogue">
      <summary><strong>Official previous-year question index</strong> · ${references().length} individually reviewed references</summary>
      <p>Find authentic GATE questions by paper and syllabus topic. ${esc(indexedCoverage())} Read the master question on the official site, attempt it yourself, then open the matching answer key.</p>
      <p class="resource-fineprint">The reference index and your tracking work offline. Opening original papers and keys requires an internet connection. No exam text or PDF is bundled. Set numbers refer to the master-paper set, not the organiser's exam session number. When the original paper restarts question numbering in a new section, the printed section and question number are shown; the sheet and tracker use sequential slots.</p>
      <div class="resource-fields">
        <div class="resource-field"><label for="pyq-filter-paper">Paper</label><select id="pyq-filter-paper"><option value="">All papers</option><option>CS</option><option>DA</option></select></div>
        <div class="resource-field"><label for="pyq-filter-year">Year</label><select id="pyq-filter-year"></select></div>
        <div class="resource-field"><label for="pyq-filter-subject">Subject</label><select id="pyq-filter-subject"></select></div>
        <div class="resource-field"><label for="pyq-filter-topic">Topic</label><select id="pyq-filter-topic"></select></div><div class="resource-field"><label for="pyq-filter-scope">Syllabus relevance</label><select id="pyq-filter-scope"><option value="">All relevance labels</option><option value="current">Current syllabus</option><option value="legacy">Historical topic</option><option value="unresolved">Relevance pending</option></select></div>
      </div>
      <p id="pyq-results" class="resource-result" role="status"></p>
      <p id="pyq-feedback" role="status"></p>
      <div id="pyq-cards" class="resource-grid"></div>
      <div class="resource-actions" id="pyq-pagination" role="group" aria-label="Question index pages" hidden><button type="button" id="pyq-page-prev">Previous page</button><span id="pyq-page-number" aria-live="polite"></span><button type="button" id="pyq-page-next">Next page</button></div>
    </details>`;
  }
  function renderCard(r,tracked){
    const name=title(r),sub=subjectOf(r.subject),topic=topicOf(r.subject,r.topic);
    return `<article class="resource-card" data-pyq-reference="${esc(r.id)}">
      <h2>${esc(name)}</h2>
      <p>${esc(sub?.title||r.subject)} · ${esc(topic?.title||r.topic)}</p>
      <div class="resource-tags"><span>${esc(r.type)}</span><span>${r.marks} mark${r.marks===1?'':'s'}</span><span>Official session ${esc(r.officialSession??'unconfirmed')}</span><span>${esc(scopeLabel(r.scope))}</span></div>
      <div class="resource-actions"><a href="${esc(r.paperUrl+'#page='+r.paperPage)}" target="_blank" rel="noopener noreferrer" aria-label="Open official question paper for ${esc(name)}, page ${r.paperPage}">Paper · p. ${r.paperPage}</a>
      ${topic?'<button type="button" data-pyq-study="'+esc(r.id)+'" aria-label="Study topic for '+esc(name)+'">Study topic</button>':''}</div>
      <details><summary>Show answer reference</summary><p><strong>${esc(r.answer)}</strong> · ${esc(keyLabel(r))}</p>
        <a href="${esc(r.keyUrl+'#page='+r.keyPage)}" target="_blank" rel="noopener noreferrer" aria-label="Open official answer key for ${esc(name)}, page ${r.keyPage}">Key · p. ${r.keyPage}</a></details>
      <div class="resource-actions"><button type="button" ${!sub?"disabled":""} data-track-reference="${esc(r.id)}" aria-label="${esc(tracked?'Already tracking '+name:'Track '+name)}" ${tracked?'disabled':''}>${tracked?'Tracked: '+esc(tracked.status):'Track question'}</button></div>
      ${r.scopeReason?'<small class="resource-meta">'+esc(r.scopeReason)+'</small>':''}
      <small class="resource-meta">Reviewed ${esc(r.reviewed)}</small>
    </article>`;
  }
  function bind(root,tracker){
    if(!root||!tracker)return;
    const GD=window.GD;
    const byId=id=>root.querySelector('#'+id),select=k=>byId('pyq-filter-'+k);
    const rows=references(),cards=byId('pyq-cards'),feedback=byId('pyq-feedback');
    const pageSize=24;
    let page=0;
    const refreshTracked=()=>{
      cards.querySelectorAll('[data-track-reference]').forEach(button=>{
        const ref=rows.find(r=>r.id===button.dataset.trackReference);
        if(!ref)return;
        const tracked=GD.state.pyqs.find(r=>sameIdentity(r,trackerRecord(ref)));
        button.disabled=!!tracked||!subjectOf(ref.subject);
        button.textContent=tracked?'Tracked: '+tracked.status:'Track question';
        button.setAttribute('aria-label',tracked?'Already tracking '+title(ref):'Track '+title(ref));
      });
    };
    const pairs=(items,field,label)=>[...new Set(items.map(r=>r[field]))].map(k=>[k,label(k)]).sort((a,b)=>String(a[1]).localeCompare(String(b[1])));
    function draw(){
      const by={paper:select('paper').value,year:select('year').value,subject:select('subject').value,topic:select('topic').value,scope:select('scope').value};
      select('year').innerHTML=options(pairs(rows,'year',y=>y).reverse(),'All indexed years',by.year);
      const pool=filter(rows,{paper:by.paper,year:by.year});
      select('subject').innerHTML=options(pairs(pool,'subject',s=>subjectOf(s)?.title||s),'All indexed subjects',by.subject);
      by.subject=select('subject').value;
      const subjectPool=filter(pool,{subject:by.subject});
      select('topic').innerHTML=options(pairs(subjectPool,'topic',t=>by.subject?topicOf(by.subject,t)?.title||t:t),'All indexed topics',by.topic);
      // A topic ID can be shared by separate syllabuses. Choose a subject first
      // to avoid conflating the CS and DA versions of a topic.
      select('topic').disabled=!by.subject;
      if(!by.subject)select('topic').value='';
      by.topic=select('topic').value;
      const matched=filter(rows,by);
      const finalCount=matched.filter(r=>r.keyStatus==='final').length;
      byId('pyq-results').textContent=matched.length+' references · '+finalCount+' final-key entries · '+(matched.length-finalCount)+' published-key entries';
      const pages=Math.max(1,Math.ceil(matched.length/pageSize));
      page=Math.min(page,pages-1);
      const first=page*pageSize;
      byId('pyq-pagination').hidden=pages===1;
      byId('pyq-page-number').textContent='Page '+(page+1)+' of '+pages;
      byId('pyq-page-prev').disabled=page===0;
      byId('pyq-page-next').disabled=page===pages-1;
      cards.innerHTML=matched.length?matched.slice(first,first+pageSize).map(r=>renderCard(r,GD.state.pyqs.find(p=>sameIdentity(p,trackerRecord(r))))).join(''):'<p class="resource-empty">No indexed references match these filters. Try another year or paper, or use the manual tracker below.</p>';
    }
    ['paper','year','subject','topic','scope'].forEach(k=>select(k).onchange=()=>{feedback.textContent='';page=0;draw()});
    byId('pyq-page-prev').onclick=()=>{if(page>0){page--;draw()}};
    byId('pyq-page-next').onclick=()=>{page++;draw()};
    cards.onclick=e=>{
      const track=e.target.closest('[data-track-reference]'),study=e.target.closest('[data-pyq-study]');
      if(track){
        const ref=rows.find(r=>r.id===track.dataset.trackReference);
        if(!ref)return;
        if(tracker.track(trackerRecord(ref))){
          feedback.textContent=title(ref)+' added to your tracker.';
          refreshTracked();
          // Keep focus in the catalogue after the old button becomes disabled.
          track.closest('article').querySelector('[data-pyq-study]')?.focus();
        }else feedback.textContent='Could not save this question. Your existing tracker records have not been replaced.';
      }else if(study){
        const ref=rows.find(r=>r.id===study.dataset.pyqStudy);
        if(!ref)return;
        GD.openTopic=ref.topic;
        GD.state.subject=ref.subject;
        GD.state.track=ref.paper;
        GD.save();
        GD.navigate('library');
      }
    };
    tracker.onChange(refreshTracked);
    draw();
  }
  // The answer sheet deliberately stores only the learner's responses, never exam text or key data.
  const papers=()=>Array.isArray(window.PYQ_PAPERS)?window.PYQ_PAPERS:[];
  const paperOf=id=>papers().find(p=>p.id===id);
  const paperRows=id=>references().filter(r=>r.id.startsWith(id+'-Q')).sort((a,b)=>a.number-b.number);
  const letters=['A','B','C','D'];
  const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const validNumberKey=(k,slots)=>/^[1-9][0-9]*$/.test(k)&&slots.includes(Number(k));
  const fullSlots=p=>Array.from({length:p.questionCount},(_,i)=>i+1);
  const slotsFor=s=>s.mode==='current2027'?s.questionNumbers:fullSlots(paperOf(s.paperId));
  function alignedRows(p){
    if(p.paper!=='CS')return [];
    const candidates=paperRows(p.id).filter(r=>r.scope==='current'&&Number.isFinite(scoreRow(r,undefined).score)&&topicOf(r.subject,r.topic)&&['CS','GA'].includes(subjectOf(r.subject)?.track));
    // A linked second question has no standalone official score.
    return candidates.filter(r=>!r.linkedTo||candidates.some(first=>first.number===r.linkedTo));
  }
  const alignedMinutes=(p,rows)=>Math.max(1,Math.ceil(p.durationMinutes*rows.reduce((sum,r)=>sum+r.marks,0)/p.totalMarks));
  const sheetTitle=s=>paperTitle(paperOf(s.paperId))+(s.mode==='current2027'?' · 2027 syllabus practice':'');
  const validNAT=v=>typeof v==='string'&&v.length<=120&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d{1,3})?$/.test(v.trim())&&Number.isFinite(Number(v));
  function validResponse(v,type){
    if(type==='MCQ')return letters.includes(v);
    if(type==='MSQ')return Array.isArray(v)&&v.length>0&&v.length<=4&&new Set(v).size===v.length&&v.every(x=>letters.includes(x));
    if(type==='NAT')return validNAT(v);
    return letters.includes(v)||validNAT(v)||validResponse(v,'MSQ');
  }
  function normalizeSheet(raw){
    if(!plain(raw)||raw.version!==1||!paperOf(raw.paperId)||!Number.isSafeInteger(raw.startedAt)||raw.startedAt<0||
      !Number.isSafeInteger(raw.deadline)||!Number.isInteger(raw.index)||
      !(raw.submittedAt===null||Number.isSafeInteger(raw.submittedAt)&&raw.submittedAt>=raw.startedAt&&raw.submittedAt<=raw.deadline))return null;
    const p=paperOf(raw.paperId),full=fullSlots(p);
    let slots=full,minutes=p.durationMinutes;
    if(own(raw,'mode')){
      if(raw.mode!=='current2027'||p.paper!=='CS'||!Array.isArray(raw.questionNumbers)||!raw.questionNumbers.length||
         raw.questionNumbers.some((n,i)=>!full.includes(n)||(i>0&&raw.questionNumbers[i-1]>=n)))return null;
      slots=raw.questionNumbers;
      // Keep original membership across future syllabus reclassification.
      const rows=paperRows(p.id).filter(r=>slots.includes(r.number));
      if(rows.length!==slots.length||rows.some(r=>r.linkedTo&&!slots.includes(r.linkedTo)))return null;
      minutes=alignedMinutes(p,rows);
    }else if(own(raw,'questionNumbers'))return null;
    if(!slots.includes(raw.index)||raw.deadline!==raw.startedAt+minutes*60000)return null;
    const clean={version:1,paperId:raw.paperId,startedAt:raw.startedAt,deadline:raw.deadline,index:raw.index,answers:{},reviews:{},visited:{},submittedAt:raw.submittedAt};
    if(raw.mode==='current2027'){clean.mode=raw.mode;clean.questionNumbers=slots.slice()}
    // v1 backups before attempt history have no attemptId; preserve them exactly.
    if(own(raw,'attemptId')){
      if(typeof raw.attemptId!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(raw.attemptId))return null;
      clean.attemptId=raw.attemptId;
    }
    for(const field of ['answers','reviews','visited']){
      if(!plain(raw[field]))return null;
      for(const [n,v] of Object.entries(raw[field])){
        if(!validNumberKey(n,slots)||(field==='answers'?!validResponse(v):v!==true))return null;
        clean[field][n]=Array.isArray(v)?v.slice():v;
      }
    }
    return clean;
  }
  // Legacy attempts have a stable identity without altering their saved schema.
  const sheetIdentity=s=>s.attemptId?'id:'+s.attemptId:'legacy:'+s.paperId+':'+s.startedAt;
  function normalizeAttempts(raw,current){
    if(!Array.isArray(raw))return [];
    const seen=new Set(current?[sheetIdentity(current)]:[]);
    return raw.map(normalizeSheet).filter(s=>{
      if(!s||seen.has(sheetIdentity(s)))return false;
      seen.add(sheetIdentity(s));return true;
    });
  }
  // Merge additions by attempt identity, not by replacing the entire history array.
  // A submitted attempt must not become editable because a second tab saved a stale draft.
  function mergeAttempts(before,local,remote){
    const map=v=>new Map([...(v.pyqAttempts||[]),...(v.pyqSheet?[v.pyqSheet]:[])].map(s=>[sheetIdentity(s),s]));
    const b=map(before),l=map(local),r=map(remote),merged=new Map();
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    for(const key of new Set([...r.keys(),...l.keys()])){
      const left=l.get(key),right=r.get(key),prior=b.get(key);
      let choice;
      if(!left||!right){
        // Honor a deliberate backup restore/reset from the other tab when this
        // attempt is unchanged. Concurrent new/edited attempts are retained.
        if(prior&&same(left||right,prior))continue;
        choice=left||right;
      }
      else if(left.submittedAt!==null&&right.submittedAt===null)choice=left;
      else if(right.submittedAt!==null&&left.submittedAt===null)choice=right;
      else choice=same(left,prior)?right:left;
      merged.set(key,choice);
    }
    const current=same(local.pyqSheet,before.pyqSheet)?remote.pyqSheet:local.pyqSheet;
    const key=current?sheetIdentity(current):null;
    return {pyqSheet:key?merged.get(key)||current:null,pyqAttempts:[...merged].filter(([id])=>id!==key).map(([,s])=>s)};
  }
  let answerSheetOpen=false, sheetView='picker', paperFilter='All', attemptSequence=0;
  const state=()=>window.GD?.state?.pyqSheet||null;
  const attempts=()=>window.GD?.state?.pyqAttempts||[];
  function freshSheet(paperId,now=Date.now(),mode){
    const p=paperOf(paperId),rows=mode==='current2027'?alignedRows(p):null;
    if(rows&&!rows.length)return null;
    const slots=rows?rows.map(r=>r.number):fullSlots(p),minutes=rows?alignedMinutes(p,rows):p.durationMinutes;
    const known=new Set([state(),...attempts()].filter(Boolean).map(sheetIdentity));
    let next;
    do{
      // Separate identities also cover retakes started in the same millisecond.
      const random=window.crypto?.randomUUID?.()||Math.random().toString(36).slice(2);
      next={version:1,paperId,startedAt:now,deadline:now+minutes*60000,index:slots[0],answers:{},reviews:{},visited:{[slots[0]]:true},submittedAt:null,attemptId:now+'-'+random+'-'+(++attemptSequence)};
    }while(known.has(sheetIdentity(next)));
    if(rows){next.mode='current2027';next.questionNumbers=slots}
    return next;
  }
  function saveSheet(next){
    const G=window.GD,prev=G.state.pyqSheet,history=G.state.pyqAttempts;
    if(prev&&sheetIdentity(prev)!==sheetIdentity(next)){
      // The old current sheet is archived and the reopened sheet is removed from
      // the archive in one persistent write; failure rolls both changes back.
      G.state.pyqAttempts=[prev,...attempts().filter(s=>sheetIdentity(s)!==sheetIdentity(next)&&sheetIdentity(s)!==sheetIdentity(prev))];
    }else if(!prev){
      G.state.pyqAttempts=attempts().filter(s=>sheetIdentity(s)!==sheetIdentity(next));
    }
    G.state.pyqSheet=next;
    if(G.save())return true;
    G.state.pyqSheet=prev;G.state.pyqAttempts=history;
    G.toast('Could not save your answer sheet. Your previous saved responses were retained.');
    return false;
  }
  const paperTitle=p=>'GATE '+p.paper+' '+p.year+(p.sourceCode?' · Booklet '+p.sourceCode:p.paper==='CS'?' · Set '+p.set:'');
  const present=v=>Array.isArray(v)?v.length>0:typeof v==='string'&&v.trim()!=='';
  const fmt=v=>Number(v.toFixed(2)).toString();
  const scopeLabel=v=>({current:'Current syllabus',legacy:'Historical topic',unresolved:'Syllabus relevance pending'})[v]||'Syllabus relevance pending';
  const scoreRow=(r,a)=>window.GD_EXAM?.scorePYQ?.(r,a)||{answered:present(a),correct:false,score:null};
  // Older linked-answer pairs are scored using their original instructions.
  function evaluateRows(rows,answers){
    const prior=new Map();
    return rows.map(r=>{
      let out=scoreRow(r,answers[r.number]);
      if(r.linkedTo&&Number.isFinite(out.score)){
        const first=prior.get(r.linkedTo);
        if(!first||!Number.isFinite(first.score))out={...out,correct:null,score:null};
        else if(!first.answered||!first.correct)out={...out,correct:false,score:0,linkedBlocked:true};
        else if(!out.correct)out={...out,score:0};
      }
      prior.set(r.number,out);
      return {r,out};
    });
  }
  function completePaper(p,rows){
    return rows.length===p.questionCount&&new Set(rows.map(r=>r.number)).size===p.questionCount&&
      rows.every((r,i)=>r.number===i+1&&[1,2].includes(r.marks)&&Number.isFinite(scoreRow(r,undefined).score))&&
      rows.reduce((sum,r)=>sum+r.marks,0)===p.totalMarks;
  }
  function finishSheet(s,now=Date.now()){
    if(s.submittedAt!==null)return true;
    return saveSheet({...s,submittedAt:Math.max(s.startedAt,Math.min(now,s.deadline))});
  }
  const clock=ms=>window.GD_EXAM?.timeString?.(ms)||'00:00:00';
  function backToExams(main){answerSheetOpen=false;window.renderMock(main)}
  function picker(main){
    window.GD_EXAM?.pauseMock?.();
    answerSheetOpen=true;sheetView='picker';
    const saved=state(),past=attempts().slice().sort((a,b)=>b.startedAt-a.startedAt);
    main.innerHTML='<div class="page-head"><div><h1>Previous-year papers</h1><p>Use an official PDF and record answers in a lightweight GATE answer sheet.</p></div><button class="btn secondary" id="pyq-back-exams">Back to Exam Studio</button></div>'+
      '<div class="card pyq-intro"><div><span class="as-pill">Official papers</span><h2>Practice the real examination</h2><p>Choose an original paper, or CS 2027 syllabus practice to skip legacy and unresolved questions. Practice uses the selected marks and proportional time, not a full official exam score.</p><p>Open the original question paper in a separate tab or use a copy you already downloaded. Question text and PDFs are not bundled. Your responses and timer work offline after the app is cached.</p></div>'+
      '<div class="pyq-stat-row"><span><strong>65</strong>questions</span><span><strong>100</strong>marks</span><span><strong>180</strong>minutes</span></div></div>'+
      (saved?'<div class="card pyq-resume"><div><h2>'+esc(sheetTitle(saved))+'</h2><p id="pyq-resume-status">'+ (saved.submittedAt===null?'Saved answer sheet · '+clock(saved.deadline-Date.now())+' remaining':'Submitted answer sheet')+'</p></div><button class="btn primary" id="pyq-resume">'+(saved.submittedAt===null?'Resume':'View result')+'</button></div>':'')+
      (past.length?'<section class="card as-section pyq-attempt-history"><h2>Saved attempts · '+past.length+'</h2><p class="muted">Resume or review a previous attempt. The timer continues while a paper is not open; expired attempts are locked when reopened.</p>'+past.map(s=>'<button type="button" class="as-history-row" data-pyq-attempt="'+esc(sheetIdentity(s))+'"><strong>'+esc(sheetTitle(s))+'</strong><span>'+esc(new Date(s.startedAt).toLocaleString())+'</span><span>'+(s.submittedAt!==null?'View result':Date.now()>=s.deadline?'Time ended · view result':'Resume attempt')+'</span></button>').join('')+'</section>':'')+
      '<div class="pyq-picker-head"><h2>Choose a paper</h2><div role="group" aria-label="Filter previous-year papers" class="pyq-filter">'+['All','CS','DA'].map(f=>'<button type="button" class="btn secondary" data-pyq-filter="'+f+'" aria-pressed="'+(paperFilter===f)+'">'+(f==='All'?'All papers':f)+'</button>').join('')+'</div></div>'+
      '<div class="pyq-paper-grid">'+papers().filter(p=>paperFilter==='All'||p.paper===paperFilter).slice().sort((a,b)=>Number(completePaper(b,paperRows(b.id)))-Number(completePaper(a,paperRows(a.id)))||b.year-a.year||a.paper.localeCompare(b.paper)||a.set-b.set).map(p=>{
        const rows=paperRows(p.id),complete=completePaper(p,rows),coverage=rows.length,aligned=alignedRows(p),practiceMarks=aligned.reduce((sum,r)=>sum+r.marks,0);
        // Combined archives can have several sets in one PDF. Open at this set's first question.
        const firstPage=rows.find(r=>r.number===1)?.paperPage,paperLink=p.paperUrl+(Number.isInteger(firstPage)&&firstPage>0?'#page='+firstPage:'');
        return '<article class="card pyq-paper"><div class="pyq-paper-top"><span class="as-pill track-'+p.paper.toLowerCase()+'">'+p.paper+'</span><span class="pyq-status">'+(complete?'Complete':coverage?'Pilot / partial':'Not indexed yet')+'</span></div><h3>'+esc(paperTitle(p))+'</h3><p class="muted">'+esc(keyLabel(p))+'</p><p><strong>'+coverage+' / '+p.questionCount+'</strong> indexed questions</p><progress value="'+coverage+'" max="'+p.questionCount+'" aria-label="Indexed questions for '+esc(paperTitle(p))+'"></progress><div class="pyq-paper-actions"><a class="btn secondary" href="'+esc(paperLink)+'" target="_blank" rel="noopener noreferrer">Open PDF ↗</a><button type="button" class="btn primary" data-pyq-start="'+esc(p.id)+'" '+(!coverage&&saved?.paperId!==p.id?'disabled':'')+'>'+(saved?.paperId===p.id&&!saved.mode?'Open saved sheet':complete?'Start paper':coverage?'Try answer sheet':'Not available yet')+'</button></div>'+(p.paper==='CS'?'<div class="pyq-paper-actions"><button type="button" class="btn secondary" data-pyq-aligned="'+esc(p.id)+'" '+(!aligned.length?'disabled':'')+'>'+(saved?.paperId===p.id&&saved.mode==='current2027'?'Open saved 2027 practice':'2027 syllabus practice')+'</button><small class="muted">'+aligned.length+' current questions · '+practiceMarks+' marks'+(aligned.length?' · '+alignedMinutes(p,aligned)+' min':'')+'</small></div>':'')+'</article>' ;
      }).join('')+'</div><p class="muted pyq-note">Incomplete papers cannot produce a full examination score. Key status and syllabus relevance are shown separately.</p>';
    main.querySelector('#pyq-back-exams').onclick=()=>backToExams(main);
    main.querySelector('#pyq-resume')?.addEventListener('click',()=>renderAnswerSheet(main));
    main.querySelectorAll('[data-pyq-attempt]').forEach(b=>b.onclick=()=>{
      const previous=attempts().find(s=>sheetIdentity(s)===b.dataset.pyqAttempt);
      if(previous&&saveSheet(previous))renderAnswerSheet(main);
    });
    main.querySelectorAll('[data-pyq-filter]').forEach(b=>b.onclick=()=>{paperFilter=b.dataset.pyqFilter;picker(main);main.querySelector('[data-pyq-filter="'+paperFilter+'"]')?.focus()});
    main.querySelectorAll('[data-pyq-start]').forEach(b=>b.onclick=()=>{
      const p=paperOf(b.dataset.pyqStart),existing=state();
      if(existing?.paperId===p.id&&!existing.mode){renderAnswerSheet(main);return}
      if(!confirm('Start a '+p.durationMinutes+'-minute answer sheet? Time continues even if you leave the page. Your other saved attempts will be retained.'))return;
      if(saveSheet(freshSheet(p.id)))renderAnswerSheet(main);
    });
    main.querySelectorAll('[data-pyq-aligned]').forEach(b=>b.onclick=()=>{
      const p=paperOf(b.dataset.pyqAligned),existing=state();
      if(existing?.paperId===p.id&&existing.mode==='current2027'){renderAnswerSheet(main);return}
      const next=freshSheet(p.id,Date.now(),'current2027');
      if(next&&confirm('Start 2027 syllabus practice? Only currently verified questions are included. Other attempts will be retained.')&&saveSheet(next))renderAnswerSheet(main);
    });
  }
  function paletteState(s,n){
    if(s.reviews[n])return present(s.answers[n])?'reviewed-answered':'reviewed';
    if(present(s.answers[n]))return 'answered';
    return s.visited[n]?'visited':'unvisited';
  }
  const paletteLabel=k=>({answered:'Answered',visited:'Visited, unanswered',reviewed:'Marked for review','reviewed-answered':'Answered and marked for review',unvisited:'Not visited'})[k];
  function sheet(main,s,p,rows){
    const r=rows.find(q=>q.number===s.index),response=s.answers[s.index],printed=printedQuestion(r),slots=slotsFor(s),position=slots.indexOf(s.index),last=position===slots.length-1;
    main.innerHTML='<div class="pyq-workspace"><div class="as-exam-head pyq-exam-head"><div><h1>'+esc(sheetTitle(s))+'</h1><p>'+(s.mode==='current2027'?'Syllabus practice · '+slots.length+' selected':'Previous-year answer sheet · '+rows.length+' / '+p.questionCount+' indexed')+'</p></div><div class="as-timer" role="timer" aria-label="Time remaining"><strong id="pyq-time">'+clock(s.deadline-Date.now())+'</strong></div><button class="btn primary" id="pyq-submit">Submit sheet</button><button class="btn secondary" id="pyq-exit">Save & exit</button></div>'+
      '<div class="pyq-sheet-layout"><section class="card pyq-response"><div class="as-topline"><span class="as-pill">Question '+(position+1)+' of '+slots.length+'</span>'+(r?'<span class="as-pill">'+esc(r.type)+'</span><span class="as-pill">'+r.marks+' mark'+(r.marks===2?'s':'')+'</span>':'<span class="as-pill">Metadata pending</span>')+'</div>'+
      '<div class="pyq-reading"><h2 tabindex="-1" id="pyq-question-title">'+(printed?'Read '+esc(printed):'Read question '+s.index)+'</h2><p class="muted">'+(r?'Find this question in the official PDF. Use the controls below to record only your response.':'This question is not indexed yet. You can read it and mark it for review, but answer entry is disabled until its type is verified.')+'</p><a href="'+esc(p.paperUrl+(r?'#page='+r.paperPage:''))+'" target="_blank" rel="noopener noreferrer" class="btn secondary">Open original PDF'+(printed?' · '+esc(printed):'')+(r?' · page '+r.paperPage:'')+' ↗</a></div>'+
      (r&&r.type==='MCQ'?'<fieldset class="pyq-choice-field"><legend>Choose one option</legend><div class="pyq-option-grid">'+letters.map(l=>'<label class="pyq-choice"><input type="radio" name="pyq-option" value="'+l+'" '+(response===l?'checked':'')+'><span>'+l+'</span></label>').join('')+'</div></fieldset>':
       r&&r.type==='MSQ'?'<fieldset class="pyq-choice-field"><legend>Select every applicable option</legend><div class="pyq-option-grid">'+letters.map(l=>'<label class="pyq-choice"><input type="checkbox" name="pyq-option" value="'+l+'" '+(Array.isArray(response)&&response.includes(l)?'checked':'')+'><span>'+l+'</span></label>').join('')+'</div></fieldset>':
       r&&r.type==='NAT'?'<label class="as-field pyq-nat">Numerical answer<input id="pyq-nat" inputmode="decimal" autocomplete="off" maxlength="120" value="'+esc(typeof response==='string'?response:'')+'" aria-describedby="pyq-input-help"></label><p id="pyq-input-help" class="muted">Enter a decimal number. Changes save when the number is valid.</p>':'<p class="pyq-unavailable">No verified response type is available for this question.</p>')+
      (r?.linkedTo?'<p class="muted">Linked answer: scored only if question '+r.linkedTo+' is answered correctly; no penalty for a wrong second answer.</p>':'')+'<p id="pyq-save-status" class="muted" role="status">Your saved responses remain on this device.</p><div class="as-actions pyq-sheet-actions"><button type="button" class="btn secondary" id="pyq-prev" '+(position===0?'disabled':'')+'>Previous</button><button type="button" class="btn secondary" id="pyq-review" aria-pressed="'+!!s.reviews[s.index]+'">'+(s.reviews[s.index]?'Unmark review':'Mark for review')+'</button><button type="button" class="btn secondary" id="pyq-clear" '+(!r?'disabled':'')+'>Clear response</button><button type="button" class="btn primary" id="pyq-next">'+(last?'Save response':'Save & next')+'</button></div></section>'+
      '<aside class="pyq-side"><section class="card as-palette"><h2>Question palette</h2><p class="muted" id="pyq-palette-count"></p><div class="as-palette-grid pyq-palette" id="pyq-palette"></div><div class="as-palette-legend"><span><i class="answered"></i> Answered</span><span><i class="visited"></i> Not answered</span><span><i class="reviewed"></i> Review</span><span><i class="reviewed-answered"></i> Answered + review</span><span><i class="unvisited"></i> Not visited</span></div></section>'+
      (window.GD_EXAM?.calculatorMarkup?.()||'')+'</aside></div></div>';
    const $=id=>main.querySelector('#'+id);
    function updatePalette(next){
      $('pyq-palette-count').textContent=Object.values(next.answers).filter(present).length+' answered · '+Object.keys(next.reviews).length+' marked for review';
      $('pyq-palette').innerHTML=slots.map(n=>{const k=paletteState(next,n);return '<button type="button" class="as-number '+k+(n===next.index?' current':'')+'" data-pyq-goto="'+n+'" '+(n===next.index?'aria-current="step"':'')+' aria-label="Question '+n+', '+paletteLabel(k)+'">'+n+'</button>'}).join('');
    }
    function current(){
      const now=state();
      if(!now||sheetIdentity(now)!==sheetIdentity(s)||now.submittedAt!==null){renderAnswerSheet(main);return null}
      if(Date.now()>=now.deadline){if(finishSheet(now))renderAnswerSheet(main);return null}
      return now;
    }
    function updateAnswer(v){
      const now=current();if(!now)return false;
      const next={...now,answers:{...now.answers}};
      if(present(v))next.answers[now.index]=v;else delete next.answers[now.index];
      if(!saveSheet(next)){renderAnswerSheet(main);return false}
      $('pyq-save-status').textContent='Response saved.';updatePalette(next);return true;
    }
    function validateInput(){
      const input=$('pyq-nat');if(!input)return true;
      if(input.value.trim()===''||validNAT(input.value))return true;
      $('pyq-save-status').textContent='Enter a valid number or clear your response before continuing.';input.focus();return false;
    }
    function goto(n,focusPalette=false){
      if(!slots.includes(n)||!validateInput())return;
      const now=current();if(!now)return;
      const next={...now,index:n,visited:{...now.visited,[n]:true}};
      if(saveSheet(next)){renderAnswerSheet(main);(focusPalette?main.querySelector('[data-pyq-goto="'+n+'"]'):main.querySelector('#pyq-question-title'))?.focus()}
    }
    updatePalette(s);
    $('pyq-palette').onclick=e=>{const b=e.target.closest('[data-pyq-goto]');if(b)goto(Number(b.dataset.pyqGoto),true)};
    main.querySelectorAll('[name="pyq-option"]').forEach(el=>el.onchange=()=>{
      const v=r.type==='MCQ'?el.value:[...main.querySelectorAll('[name="pyq-option"]:checked')].map(x=>x.value);updateAnswer(v)
    });
    if($('pyq-nat'))$('pyq-nat').oninput=e=>{
      const v=e.target.value;
      if(v.trim()===''||validNAT(v)){e.target.removeAttribute('aria-invalid');updateAnswer(v.trim())}
      else{e.target.setAttribute('aria-invalid','true');$('pyq-save-status').textContent='Incomplete number. Your last valid response is still saved.'}
    };
    $('pyq-prev').onclick=()=>goto(slots[position-1]);
    $('pyq-next').onclick=()=>{if(!last)goto(slots[position+1]);else if(validateInput())window.GD.toast('Response saved.')};
    $('pyq-review').onclick=()=>{
      const now=current();if(!now)return;const next={...now,reviews:{...now.reviews}};
      if(next.reviews[now.index])delete next.reviews[now.index];else next.reviews[now.index]=true;
      if(saveSheet(next)){$('pyq-review').setAttribute('aria-pressed',String(!!next.reviews[now.index]));$('pyq-review').textContent=next.reviews[now.index]?'Unmark review':'Mark for review';updatePalette(next)}
    };
    $('pyq-clear').onclick=()=>{if(updateAnswer('')){renderAnswerSheet(main);main.querySelector('#pyq-clear')?.focus()}};
    $('pyq-exit').onclick=()=>{if(validateInput())backToExams(main)};
    $('pyq-submit').onclick=()=>{
      if(!validateInput())return;
      const now=current();if(!now)return;
      if(confirm('Submit this answer sheet? Your responses will be locked.')&&finishSheet(now))renderAnswerSheet(main);
    };
    window.GD_EXAM?.bindCalculator?.(main,renderAnswerSheet);
  }
  function result(main,s,p,rows){
    const evaluated=evaluateRows(rows,s.answers),scored=evaluated.filter(x=>Number.isFinite(x.out.score));
    const practice=s.mode==='current2027',denominator=practice?rows.reduce((sum,r)=>sum+r.marks,0):p.totalMarks,expected=practice?slotsFor(s).length:p.questionCount;
    const total=scored.reduce((sum,x)=>sum+x.out.score,0),full=practice?scored.length===expected:completePaper(p,rows)&&scored.length===p.questionCount;
    const bySubject={};
    for(const {r,out} of scored){
      const id=r.subject||'unresolved',entry=bySubject[id]||={marks:0,total:0,count:0};
      entry.marks+=out.score;entry.total+=r.marks;entry.count++;
    }
    const responseText=v=>Array.isArray(v)?v.join(', '):v||'No response';
    main.innerHTML='<div class="page-head"><div><h1>Answer sheet submitted</h1><p>'+esc(sheetTitle(s))+' · '+esc(keyLabel(p))+'</p></div><button class="btn secondary" id="pyq-back-exams">Back to Exam Studio</button></div>'+
      '<div class="card pyq-result-banner"><span class="as-pill">'+(practice?'2027 syllabus practice · not an official exam score':full?'Complete official metadata':'Incomplete paper')+'</span><h2>'+(full?'Score: '+fmt(total)+' / '+denominator:'Full score unavailable')+'</h2><p>'+(full?'Practice raw marks from the indexed key; not a normalized official GATE score. Standard third-mark deductions are used unless a different paper rule is documented. Published keys may change.':'Only '+scored.length+' of '+expected+' questions have usable answer metadata. No full-paper score has been calculated.')+'</p><div class="pyq-stat-row"><span><strong>'+Object.values(s.answers).filter(present).length+'</strong>responses saved</span><span><strong>'+scored.length+'</strong>scorable</span><span><strong>'+Object.keys(s.reviews).length+'</strong>review marks</span></div></div>'+
      '<div class="card as-section"><h2>Subject performance'+(full?'':' (indexed subset only)')+'</h2>'+(Object.entries(bySubject).map(([id,v])=>'<div class="pyq-subject-row"><span>'+esc(subjectOf(id)?.title||id)+' <small class="muted">('+v.count+' questions)</small></span><strong>'+fmt(v.marks)+' / '+v.total+'</strong></div>').join('')||'<p class="muted">No questions can be scored yet.</p>')+'</div>'+
      '<div class="card as-section pyq-result-list"><h2>Review indexed questions</h2><p class="muted">Relevance labels are independent of your result. A pending audit does not imply that a topic is outside the syllabus.</p>'+
      evaluated.map(({r,out})=>'<details class="as-review"><summary><span class="as-mark '+(Number.isFinite(out.score)?out.correct?'ok':out.answered?'bad':'blank':'blank')+'">'+r.number+'</span><span>'+(printedQuestion(r)?esc(printedQuestion(r))+' · ':'')+esc(subjectOf(r.subject)?.title||'Unresolved topic')+'</span><span>'+(!Number.isFinite(out.score)?'Unscored':fmt(out.score)+' / '+r.marks)+'</span></summary><p>Your response: '+esc(responseText(s.answers[r.number]))+'</p><p>Key: '+esc(r.answer||'Unresolved')+' · '+esc(scopeLabel(r.scope))+'</p>'+(out.linkedBlocked?'<p class="muted">Not evaluated: the preceding linked answer was incorrect or blank.</p>':'')+'<div class="as-actions"><a class="btn secondary" href="'+esc(r.paperUrl+'#page='+r.paperPage)+'" target="_blank" rel="noopener noreferrer">Original question'+(printedQuestion(r)?' · '+esc(printedQuestion(r)):'')+' ↗</a>'+(topicOf(r.subject,r.topic)?'<button type="button" class="btn secondary" data-repeat-study="'+esc(r.id)+'">Study topic</button>':'')+'</div></details>').join('')+'</div><div class="as-actions pyq-bottom-actions"><button type="button" class="btn primary" id="pyq-new-sheet">Choose another paper</button><button type="button" class="btn secondary" id="pyq-restart">Retake this paper</button></div>';
    main.querySelector('#pyq-back-exams').onclick=()=>backToExams(main);
    main.querySelector('#pyq-new-sheet').onclick=()=>picker(main);
    main.querySelector('#pyq-restart').onclick=()=>{
      if(!confirm('Start another attempt? This submitted answer sheet will remain in your saved attempts.'))return;
      const next=freshSheet(p.id,Date.now(),s.mode);if(next&&saveSheet(next))renderAnswerSheet(main);
    };
    main.querySelectorAll('[data-repeat-study]').forEach(b=>b.onclick=()=>{
      const r=rows.find(x=>x.id===b.dataset.repeatStudy);if(!r)return;
      const G=window.GD;G.openTopic=r.topic;G.state.subject=r.subject;G.state.track=r.paper;G.save();G.navigate('library');
    });
  }
  function renderAnswerSheet(main){
    answerSheetOpen=true;sheetView='sheet';
    const s=state();
    if(!s||!paperOf(s.paperId)){picker(main);return}
    if(s.submittedAt===null&&Date.now()>=s.deadline){if(finishSheet(s))renderAnswerSheet(main);else picker(main);return}
    const p=paperOf(s.paperId),rows=paperRows(p.id).filter(r=>slotsFor(s).includes(r.number));
    if(s.submittedAt===null)sheet(main,s,p,rows);else result(main,s,p,rows);
  }
  function resumeAnswerSheet(main){
    if(!answerSheetOpen)return false;
    if(sheetView==='picker')picker(main);else renderAnswerSheet(main);return true;
  }
  if(typeof document!=='undefined'&&typeof setInterval==='function')setInterval(()=>{
    const s=state();if(!s||s.submittedAt!==null)return;
    const el=document.getElementById('pyq-time');
    const savedStatus=document.getElementById('pyq-resume-status');
    if(Date.now()>=s.deadline){if(finishSheet(s)&&window.GD?.page==='mock'&&answerSheetOpen){if(el)renderAnswerSheet(document.getElementById('main'));else if(savedStatus)picker(document.getElementById('main'))}return}
    if(el)el.textContent=clock(s.deadline-Date.now());
    if(savedStatus)savedStatus.textContent='Saved answer sheet · '+clock(s.deadline-Date.now())+' remaining';
  },1000);
  // Reuse the saved sheet and its deadline, including an archived active attempt.
  function openPlannedPaper(id){
    const paper=paperOf(id);
    if(!paper)return;
    const known=[state(),...attempts()].filter(s=>s?.paperId===id);
    const previous=known.find(s=>s.submittedAt===null)||known[0];
    if(!previous&&!confirm('Start a '+paper.durationMinutes+'-minute answer sheet? The timer continues when you leave.'))return;
    if(previous!==state()&&!saveSheet(previous||freshSheet(id)))return;
    answerSheetOpen=true;
    sheetView='sheet';
    window.GD.navigate('mock');
  }
  window.GD_PYQ={openPlannedPaper,evaluateRows,alignedRows,freshSheet,slotsFor,filter,trackerRecord,sameIdentity,keyLabel,markup,renderCard,bind,normalizeSheet,normalizeAttempts,mergeAttempts,sheetIdentity,openAnswerSheet:picker,renderAnswerSheet,resumeAnswerSheet,isAnswerSheetOpen:()=>answerSheetOpen};
})();
