/* Offline index of individually reviewed official PYQ references. */
(() => {
  'use strict';
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const references=()=>Array.isArray(window.PYQ_REFERENCES)?window.PYQ_REFERENCES:[];
  const subjectOf=id=>(window.SYLLABUS||[]).find(s=>s.id===id);
  const topicOf=(subject,topic)=>subjectOf(subject)?.topics.find(t=>t.id===topic);
  const filter=(rows,by={})=>rows.filter(r=>['paper','year','subject','topic'].every(k=>!by[k]||String(r[k])===String(by[k])));
  const trackerRecord=r=>({paper:r.paper,year:r.year,subject:r.subject,number:r.number,session:r.set,status:'Unsolved'});
  const sameIdentity=(a,b)=>['paper','year','number','session'].every(k=>a[k]===b[k]);
  const keyLabel=r=>r.keyStatus==='final'?'Official final key':'Official published key · final status not confirmed';
  const title=r=>r.year+' '+r.paper+' · Set '+r.set+' · Q'+r.number;
  function options(items,prompt,current=''){
    return '<option value="">'+esc(prompt)+'</option>'+items.map(([v,label])=>'<option value="'+esc(v)+'"'+(String(v)===current?' selected':'')+'>'+esc(label)+'</option>').join('');
  }
  function markup(){
    return `<details class="resource-form" id="pyq-catalogue">
      <summary><strong>Official previous-year question index</strong> · ${references().length} individually reviewed references</summary>
      <p>Find authentic GATE questions by paper and exact syllabus topic. This is a starter index, not all papers or questions. Read the master question on the official site, attempt it yourself, then open the matching answer key.</p>
      <p class="resource-fineprint">The reference index and your tracking work offline. Opening original papers and keys requires an internet connection. No exam text or PDF is bundled. Set numbers refer to the master-paper set, not the organiser's exam session number.</p>
      <div class="resource-fields">
        <div class="resource-field"><label for="pyq-filter-paper">Paper</label><select id="pyq-filter-paper"><option value="">All papers</option><option>CS</option><option>DA</option></select></div>
        <div class="resource-field"><label for="pyq-filter-year">Year</label><select id="pyq-filter-year"></select></div>
        <div class="resource-field"><label for="pyq-filter-subject">Subject</label><select id="pyq-filter-subject"></select></div>
        <div class="resource-field"><label for="pyq-filter-topic">Topic</label><select id="pyq-filter-topic"></select></div>
      </div>
      <p id="pyq-results" class="resource-result" role="status"></p>
      <p id="pyq-feedback" role="status"></p>
      <div id="pyq-cards" class="resource-grid"></div>
    </details>`;
  }
  function renderCard(r,tracked){
    const name=title(r),sub=subjectOf(r.subject),topic=topicOf(r.subject,r.topic);
    return `<article class="resource-card" data-pyq-reference="${esc(r.id)}">
      <h2>${esc(name)}</h2>
      <p>${esc(sub?.title||r.subject)} · ${esc(topic?.title||r.topic)}</p>
      <div class="resource-tags"><span>${esc(r.type)}</span><span>${r.marks} mark${r.marks===1?'':'s'}</span><span>Official session ${r.officialSession}</span></div>
      <div class="resource-actions"><a href="${esc(r.paperUrl+'#page='+r.paperPage)}" target="_blank" rel="noopener noreferrer" aria-label="Open official question paper for ${esc(name)}, page ${r.paperPage}">Paper · p. ${r.paperPage}</a>
      <button type="button" data-pyq-study="${esc(r.id)}" aria-label="Study topic for ${esc(name)}">Study topic</button></div>
      <details><summary>Show answer reference</summary><p><strong>${esc(r.answer)}</strong> · ${esc(keyLabel(r))}</p>
        <a href="${esc(r.keyUrl+'#page='+r.keyPage)}" target="_blank" rel="noopener noreferrer" aria-label="Open official answer key for ${esc(name)}, page ${r.keyPage}">Key · p. ${r.keyPage}</a></details>
      <div class="resource-actions"><button type="button" data-track-reference="${esc(r.id)}" aria-label="${esc(tracked?'Already tracking '+name:'Track '+name)}" ${tracked?'disabled':''}>${tracked?'Tracked: '+esc(tracked.status):'Track question'}</button></div>
      <small class="resource-meta">Reviewed ${esc(r.reviewed)}</small>
    </article>`;
  }
  function bind(root,tracker){
    if(!root||!tracker)return;
    const GD=window.GD;
    const byId=id=>root.querySelector('#'+id),select=k=>byId('pyq-filter-'+k);
    const rows=references(),cards=byId('pyq-cards'),feedback=byId('pyq-feedback');
    const refreshTracked=()=>{
      cards.querySelectorAll('[data-track-reference]').forEach(button=>{
        const ref=rows.find(r=>r.id===button.dataset.trackReference);
        if(!ref)return;
        const tracked=GD.state.pyqs.find(r=>sameIdentity(r,trackerRecord(ref)));
        button.disabled=!!tracked;
        button.textContent=tracked?'Tracked: '+tracked.status:'Track question';
        button.setAttribute('aria-label',tracked?'Already tracking '+title(ref):'Track '+title(ref));
      });
    };
    const pairs=(items,field,label)=>[...new Set(items.map(r=>r[field]))].map(k=>[k,label(k)]).sort((a,b)=>String(a[1]).localeCompare(String(b[1])));
    function draw(){
      const by={paper:select('paper').value,year:select('year').value,subject:select('subject').value,topic:select('topic').value};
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
      cards.innerHTML=matched.length?matched.map(r=>renderCard(r,GD.state.pyqs.find(p=>sameIdentity(p,trackerRecord(r))))).join(''):'<p class="resource-empty">No indexed references match these filters. Try another year or paper, or use the manual tracker below.</p>';
    }
    ['paper','year','subject','topic'].forEach(k=>select(k).onchange=()=>{feedback.textContent='';draw()});
    cards.onclick=e=>{
      const track=e.target.closest('[data-track-reference]'),study=e.target.closest('[data-pyq-study]');
      if(track){
        const ref=rows.find(r=>r.id===track.dataset.trackReference);
        if(!ref)return;
        if(tracker.track(trackerRecord(ref))){
          feedback.textContent=title(ref)+' added to your tracker.';
          refreshTracked();
          // Keep focus in the catalogue after the old button becomes disabled.
          track.closest('article').querySelector('[data-pyq-study]').focus();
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
  window.GD_PYQ={filter,trackerRecord,sameIdentity,keyLabel,markup,renderCard,bind};
})();
