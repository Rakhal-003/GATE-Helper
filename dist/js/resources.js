(function () {
  'use strict';
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels = {'cs-math':'Engineering Mathematics','cs-dl':'Digital Logic','cs-coa':'COA','cs-ds':'C & Data Structures','cs-alg':'Algorithms','cs-toc':'Theory of Computation','cs-compiler':'Compiler Design','cs-os':'Operating Systems','cs-db':'Databases','cs-cn':'Computer Networks','da-prob':'Probability & Statistics','da-la':'Linear Algebra','da-opt':'Calculus & Optimization','da-ds':'Python & Algorithms','da-db':'DB & Warehousing','da-ml':'Machine Learning','da-ai':'Artificial Intelligence','ga':'General Aptitude'};
  const types = ['Official syllabus','Official rules','PYQ archive','PYQ discussions','Mock test','Video lectures','Open course','Open textbook','Lecture notes','Reference','Interactive course','Practice platform','Coaching course','Test series'];
  function safeURL(value) {
    try {
      const u = new URL(String(value).trim());
      if (!['http:', 'https:'].includes(u.protocol) || !u.hostname || u.username || u.password) return null;
      return u.href;
    } catch (_) { return null; }
  }
  function getLinks() {
    const state = window.GD.state;
    if (!Array.isArray(state.links)) state.links = [];
    return state.links;
  }
  function addStyle() {
    if (document.getElementById('resource-styles')) return;
    const s = document.createElement('style');
    s.id = 'resource-styles';
    s.textContent = `
      .resource-hero{display:flex;align-items:center;justify-content:space-between;gap:1.25rem;margin:0 0 1.2rem}
      .resource-hero .resource-count{font-size:2.2rem;font-weight:800;line-height:1.05}
      .resource-filters{display:grid;grid-template-columns: minmax(150px,2fr) repeat(3,minmax(130px,1fr));gap:.8rem;padding:1rem;border:1px solid var(--border);border-radius:16px;background:var(--surface);margin-bottom:1rem}
      .resource-field{display:flex;flex-direction:column;gap:.35rem;min-width:0}
      .resource-field label{font-size:.78rem;font-weight:650;color:var(--muted)}
      .resource-field input,.resource-field select,.resource-field textarea{width:100%;padding:.65rem .75rem;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:9px;font:inherit;min-height:42px}
      .resource-field textarea{min-height:80px;resize:vertical}
      .resource-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:1rem}
      .resource-card{border:1px solid var(--border);border-radius:15px;overflow:hidden;padding:1rem;background:var(--surface);min-width:0;display:flex;flex-direction:column;gap:.7rem}
      .resource-card h2{font-size:1rem;line-height:1.4;margin:0;color:var(--text)}
      .resource-card p{line-height:1.6;font-size:.89rem;margin:0;color:var(--muted)}
      .resource-card .resource-icon{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-size:1.15rem;background:color-mix(in srgb,var(--blue) 17%,var(--surface));color:var(--blue)}
      .resource-card[data-track=DA] .resource-icon{background:color-mix(in srgb,var(--green) 18%,var(--surface));color:var(--green)}
      .resource-card[data-track=GA] .resource-icon{background:color-mix(in srgb,var(--yellow) 25%,var(--surface));color:var(--text)}
      .resource-card[data-track=All] .resource-icon{background:color-mix(in srgb,var(--orange) 18%,var(--surface));color:var(--orange)}
      .resource-tags,.resource-actions{display:flex;gap:.4rem;flex-wrap:wrap;align-items:center}
      .resource-tags span{padding:.2rem .55rem;border:1px solid var(--border);border-radius:99px;font-size:.72rem;color:var(--muted)}
      .resource-tags .resource-free{color:var(--text);background:color-mix(in srgb,var(--green) 16%,var(--surface));}
      .resource-tags .resource-paid{color:var(--text);background:color-mix(in srgb,var(--yellow) 22%,var(--surface));}
      .resource-meta{display:flex;justify-content:space-between;gap:.5rem;align-items:center;margin-top:auto;font-size:.71rem;color:var(--muted);overflow-wrap:anywhere}
      .resource-actions button,.resource-actions a,.resource-action{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font:inherit;font-size:.82rem;font-weight:650;padding:.6rem .85rem;border:1px solid var(--border);border-radius:9px;background:var(--bg);color:var(--text);text-decoration:none}
      .resource-actions .resource-open,.resource-action.primary{border-color:transparent;background:var(--orange);color:var(--on-accent)}
      .resource-actions button:focus-visible,.resource-actions a:focus-visible,.resource-action:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
      .resource-tabs{display:flex;gap:.5rem;flex-wrap:wrap;margin:0 0 1rem}
      .resource-tabs button[aria-pressed=true]{background:var(--text);color:var(--bg)}
      .resource-form{padding:1rem;border:1px solid var(--border);border-radius:15px;background:var(--surface);margin:0 0 1rem}
      .resource-form[hidden]{display:none}
      .resource-form .resource-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}
      .resource-form .resource-wide{grid-column:1/-1}
      #pyq-catalogue summary{cursor:pointer}
      #pyq-catalogue article details p{margin:.65rem 0 .35rem}
      #pyq-catalogue article details a{overflow-wrap:anywhere}
      #pyq-catalogue button:disabled{cursor:default;opacity:1;color:var(--muted)}
      .resource-empty{border:1px dashed var(--border);border-radius:14px;text-align:center;padding:2.5rem 1rem;color:var(--muted);grid-column:1/-1}
      .resource-result{color:var(--muted);font-size:.83rem;margin-bottom:.85rem}
      .resource-fineprint{font-size:.78rem;color:var(--muted);line-height:1.5;margin:.8rem 0}
      @media(max-width:850px){.resource-filters{grid-template-columns:repeat(2,minmax(0,1fr))}.resource-hero{align-items:flex-start}}
      @media(max-width:460px){.resource-filters,.resource-form .resource-fields{grid-template-columns:minmax(0,1fr)}.resource-hero{flex-wrap:wrap}.resource-actions a,.resource-actions button{flex:1}}
    `;
    document.head.appendChild(s);
  }
  function bindPyqs(container) {
    const GD=window.GD, state=GD.state, form=container.querySelector('#pyq-form')
    const f=form.elements, rows=container.querySelector('#pyq-rows')
    let onChange=()=>{};
    function subjects(){
      f.subject.innerHTML=GD.subjects().filter(s=>s.track===f.paper.value||s.track==='GA')
        .map(s=>`<option value="${esc(s.id)}">${esc(s.title)}</option>`).join('')
    }
    function update(records){
      const old=state.pyqs
      state.pyqs=records
      const saved=GD.save()
      if(!saved)state.pyqs=old
      draw()
      onChange()
      return saved
    }
    function draw(){
      const solved=state.pyqs.filter(r=>r.status==='Solved').length
      container.querySelector('#pyq-total').textContent=solved+' of '+state.pyqs.length+' tracked questions solved'
      rows.innerHTML=state.pyqs.map((r,i)=>{
        const name=r.year+' '+r.paper+' · Set '+r.session+' · Q'+r.number
        return `<div class="resource-actions"><strong>${esc(name)}</strong> <span>${esc(labels[r.subject]||r.subject)}</span>
          <select data-pyq="${i}" aria-label="Status for ${esc(name)}">${['Unsolved','Solved','Revisit'].map(x=>'<option '+(r.status===x?'selected':'')+'>'+x+'</option>').join('')}</select>
          <button type="button" data-remove-pyq="${i}" aria-label="Remove ${esc(name)}">Remove</button></div>`
      }).join('')
      rows.querySelectorAll('[data-pyq]').forEach(el=>el.onchange=()=>update(state.pyqs.map((r,i)=>i===Number(el.dataset.pyq)?{...r,status:el.value}:r)))
      rows.querySelectorAll('[data-remove-pyq]').forEach(el=>el.onclick=()=>{
        if(confirm('Remove this tracked question?'))update(state.pyqs.filter((r,i)=>i!==Number(el.dataset.removePyq)))
      })
    }
    f.paper.onchange=subjects
    form.onsubmit=e=>{
      e.preventDefault()
      const record={paper:f.paper.value,subject:f.subject.value,year:Number(f.year.value),number:Number(f.number.value),session:Number(f.session.value),status:f.status.value}
      if(!GD.validPyq(record))return GD.toast('Check paper, year, set, subject and question number.')
      const next=state.pyqs.slice()
      const index=next.findIndex(r=>['paper','year','number','session'].every(k=>r[k]===record[k]))
      if(index<0)next.unshift(record)
      else if(confirm('Replace the subject and status for this question?'))next[index]=record
      else return
      if(update(next)){f.number.value='';f.number.focus()}
    }
    subjects()
    draw()
    return {
      onChange(callback){onChange=callback},
      track(record){
        if(!GD.validPyq(record))return false;
        if(state.pyqs.some(r=>['paper','year','number','session'].every(k=>r[k]===record[k])))return true;
        return update([record,...state.pyqs]);
      }
    }
  }
  window.renderResources = function (container) {
    addStyle();
    const cur = Array.isArray(window.RESOURCES) ? window.RESOURCES : [];
    const GD = window.GD;
    const state = GD.state;
    const archive=safeURL(cur.find(x=>x.id==='official-pyq')?.url)
    let tab = 'curated', editing = null;
    const personal = () => getLinks().filter(x=>x && typeof x === 'object' && typeof x.id === 'string' && typeof x.name === 'string' && safeURL(x.url)).map(x=>({id:x.id,name:x.name,url:safeURL(x.url),track:['CS','DA','GA','All'].includes(x.track)?x.track:'All',subjects:Array.isArray(x.subjects)?x.subjects.filter(s=>typeof s==='string'&&Object.prototype.hasOwnProperty.call(labels,s)):[],type:typeof x.type==='string'?x.type:'Personal reference',price:['Free','Paid','Freemium','Unknown'].includes(x.price)?x.price:'Unknown',description:typeof x.description==='string'?x.description:'',verifiedDate:null}));
    const typeOptions = types.map(t=>'<option>'+esc(t)+'</option>').join('');
    const subjectOptions = Object.entries(labels).map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('');
    container.innerHTML = `
      <div class="resource-hero">
        <div><h1 style="margin:0 0 .4rem">Resource Explorer</h1><p style="color:var(--muted);margin:0">Find trusted learning material by subject, paper, and format.</p></div>
        <button class="resource-action primary" id="resource-add" type="button">+ Add personal link</button>
      </div>
      ${window.GD_PYQ?.markup()||''}
      <details class="resource-form">
        <summary style="cursor:pointer"><strong>Previous-year question tracker</strong> · <span id="pyq-total" aria-live="polite"></span></summary>
        <p>${archive?`<a href="${esc(archive)}" target="_blank" rel="noopener noreferrer">Open the official GATE paper archive ↗</a>`:''} Check your answer against the key, then record the question number here. Use set 1 for a single session.</p>
        <form id="pyq-form" class="resource-fields">
          <label class="resource-field">Paper<select name="paper"><option>CS</option><option>DA</option></select></label>
          <label class="resource-field">Year<input name="year" type="number" required min="2007" max="${new Date().getFullYear()}" placeholder="Exam year"></label>
          <label class="resource-field">Set / session<input name="session" type="number" value="1" required min="1" max="9"></label>
          <label class="resource-field">Question number<input name="number" type="number" required min="1" max="200"></label>
          <label class="resource-field">Subject<select name="subject" required></select></label>
          <label class="resource-field">Status<select name="status"><option>Unsolved</option><option>Solved</option><option>Revisit</option></select></label>
          <button type="submit" class="resource-action primary">Save question</button>
        </form>
        <div id="pyq-rows" style="display:grid;gap:.75rem;margin-top:1rem"></div>
      </details>
      <div class="resource-tabs" role="group" aria-label="Resource collections">
       <button class="resource-action" type="button" data-collection="curated" aria-pressed="true">Verified library</button>
       <button class="resource-action" type="button" data-collection="personal" aria-pressed="false">My links <span id="resource-personal-count"></span></button>
      </div>
      <form id="resource-form" class="resource-form" hidden>
        <h2 id="resource-form-title" style="margin:0 0 .85rem">Add a personal resource</h2>
        <div class="resource-fields">
          <div class="resource-field"><label for="resource-name">Name</label><input required maxlength="150" id="resource-name" placeholder="e.g. My algorithms playlist"></div>
          <div class="resource-field"><label for="resource-url">Web address</label><input required type="url" maxlength="1000" id="resource-url" placeholder="https://..."></div>
          <div class="resource-field"><label for="resource-subject">Subject</label><select id="resource-subject"><option value="">General / all subjects</option>${subjectOptions}</select></div>
          <div class="resource-field"><label for="resource-form-type">Resource type</label><select id="resource-form-type">${typeOptions}<option>Personal reference</option></select></div>
          <div class="resource-field"><label for="resource-form-price">Access</label><select id="resource-form-price"><option>Free</option><option>Paid</option><option>Freemium</option><option>Unknown</option></select></div>
          <div class="resource-field resource-wide"><label for="resource-description">Notes (optional)</label><textarea id="resource-description" maxlength="1000" placeholder="Which concepts does this link help with?"></textarea></div>
        </div>
        <div class="resource-actions" style="margin-top:1rem"><button type="submit" class="resource-open">Save resource</button><button type="button" id="resource-cancel">Cancel</button></div>
        <p role="alert" id="resource-error" style="color:var(--red);margin:0"></p>
      </form>
      <div class="resource-filters">
        <div class="resource-field"><label for="resource-search">Search resources</label><input id="resource-search" type="search" placeholder="Try algorithms, NPTEL, PYQ…"></div>
        <div class="resource-field"><label for="resource-track">Paper</label><select id="resource-track"><option value="">All papers</option><option value="CS">CS</option><option value="DA">DA</option><option value="GA">GA</option></select></div>
        <div class="resource-field"><label for="resource-filter-subject">Subject</label><select id="resource-filter-subject"><option value="">All subjects</option>${subjectOptions}</select></div>
        <div class="resource-field"><label for="resource-type">Format</label><select id="resource-type"><option value="">All formats</option>${typeOptions}<option>Personal reference</option></select></div>
        <div class="resource-field"><label for="resource-access">Access</label><select id="resource-access"><option value="">All access types</option><option>Free</option><option>Paid</option><option>Freemium</option><option>Unknown</option></select></div>
      </div>
      <div id="resource-result" class="resource-result" role="status"></div>
      <div class="resource-grid" id="resource-grid"></div>
      <p class="resource-fineprint">External links require internet access. Verification dates refer to public provider pages, not a guarantee of future availability. Personal links are not independently verified.</p>
    `;
    const $ = id => container.querySelector('#'+id);
    const tracker=bindPyqs(container);
    window.GD_PYQ?.bind(container.querySelector('#pyq-catalogue'),tracker);
    const form = $('resource-form');
    const getSubject = s=>Object.prototype.hasOwnProperty.call(labels,s)?labels[s]:String(s);
    function selectTab(t) {
      tab=t;
      container.querySelectorAll('[data-collection]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.collection===t)));
      draw();
    }
    function draw() {
      const query = $('resource-search').value.trim().toLowerCase(),
        track = $('resource-track').value, subject=$('resource-filter-subject').value,
        type=$('resource-type').value, access=$('resource-access').value;
      const items = (tab==='curated' ? cur : personal()).filter(r=>{
        const sub = Array.isArray(r.subjects) ? r.subjects : [];
        const words = [r.name,r.description,r.type,r.track,...sub.map(getSubject)].join(' ').toLowerCase();
        const trackMatch= !track || r.track===track || (r.track==='All' && (!sub.length || sub.some(s=>track==='GA'?s==='ga':s.startsWith(track.toLowerCase()+'-'))));
        return safeURL(r.url) && (!query || query.split(/\s+/).every(w=>words.includes(w))) && trackMatch && (!subject || sub.includes(subject)) && (!type||r.type===type) && (!access||r.price===access);
      });
      $('resource-personal-count').textContent='('+personal().length+')';
      $('resource-result').textContent=items.length+' resource'+(items.length===1?'':'s')+(tab==='curated'?' · curated library':' · your personal links');
      $('resource-grid').innerHTML = items.length?items.map(r=>{
        const personalFlag=tab==='personal';
        const sub=(Array.isArray(r.subjects)?r.subjects:[]).map(getSubject);
        const topicText=sub.length<=3?sub.join(' · '):sub.slice(0,3).join(' · ')+' · +'+(sub.length-3)+' more';
        const id=esc(r.id), url=safeURL(r.url);
        const host=new URL(url).hostname.replace(/^www\./,'');
        const saved=personal().some(x=>safeURL(x.url)===url);
        return `<article class="resource-card" data-track="${esc(r.track)}">
          <div class="resource-icon" aria-hidden="true">${r.type?.includes('PYQ')?'▤':r.type==='Mock test'?'✓':r.type?.includes('course')?'▶':'↗'}</div>
          <h2>${esc(r.name)}</h2>
          <div class="resource-tags"><span>${esc(r.track==='All'?'Shared / multi-paper':r.track)}</span><span>${esc(r.type||'Reference')}</span><span class="${r.price==='Free'?'resource-free':r.price==='Paid'?'resource-paid':''}">${esc(r.price||'Unknown')}</span></div>
          <p>${esc(r.description)}</p>
          ${topicText?'<p style="font-size:.76rem">'+esc(topicText)+'</p>':''}
          <div class="resource-meta"><span>${esc(host)}</span><span>${personalFlag?'Personal · unverified':'Verified: '+esc(r.verifiedDate)}</span></div>
          <div class="resource-actions"><a class="resource-open" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open resource</a>
          ${personalFlag?`<button type="button" data-edit="${id}">Edit</button><button type="button" data-delete="${id}">Remove</button>`:`<button type="button" data-save="${id}" ${saved?'disabled':''}>${saved?'Saved':'Save link'}</button>`}</div>
        </article>`;
      }).join(''):'<div class="resource-empty">No resources match. Try fewer filters or add a personal link.</div>';
    }
    function resetForm() {
      editing=null;form.reset();$('resource-error').textContent='';form.hidden=true;
    }
    function openForm(r) {
      editing=r?.id||null;
      $('resource-form-title').textContent=r?'Edit personal resource':'Add a personal resource';
      form.reset();
      if(r) {
        $('resource-name').value=r.name;
        $('resource-url').value=r.url;
        $('resource-subject').value=r.subjects?.[0]||'';
        $('resource-form-type').value=types.includes(r.type)?r.type:'Personal reference';
        $('resource-form-price').value=['Free','Paid','Freemium','Unknown'].includes(r.price)?r.price:'Unknown';
        $('resource-description').value=r.description||'';
      }
      $('resource-error').textContent='';
      form.hidden=false;
      $('resource-name').focus();
    }
    function uid(){return 'personal-'+(typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));}
    $('resource-add').onclick=()=>openForm();
    $('resource-cancel').onclick=resetForm;
    container.querySelectorAll('[data-collection]').forEach(b=>b.onclick=()=>selectTab(b.dataset.collection));
    $('resource-search').addEventListener('input',draw);
    ['resource-track','resource-filter-subject','resource-type','resource-access'].forEach(id=>$(id).addEventListener('change',draw));
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const url=safeURL($('resource-url').value),name=$('resource-name').value.trim(),sub=$('resource-subject').value;
      if(!url||!name){$('resource-error').textContent='Enter a name and valid HTTP or HTTPS web address.';return;}
      if(personal().some(x=>safeURL(x.url)===url&&x.id!==editing)){$('resource-error').textContent='This link is already in your collection.';return;}
      const r={id:editing||uid(),name,url,subjects:Object.prototype.hasOwnProperty.call(labels,sub)?[sub]:[],track:sub=== 'ga'?'GA':sub.startsWith('cs-')?'CS':sub.startsWith('da-')?'DA':'All',type:$('resource-form-type').value,price:$('resource-form-price').value,description:$('resource-description').value.trim(),verifiedDate:null};
      const links=getLinks(), index=links.findIndex(x=>x&&x.id===editing);
      if(index!==-1) links[index]=r;else links.push(r);
      GD.save(); GD.toast?.('Personal link saved');resetForm();selectTab('personal');
    });
    $('resource-grid').addEventListener('click',e=>{
      const edit=e.target.closest('button[data-edit]'), del=e.target.closest('button[data-delete]'),save=e.target.closest('button[data-save]');
      if(edit){const r=personal().find(x=>x.id===edit.dataset.edit);if(r)openForm(r);}
      if(del){const r=personal().find(x=>x.id===del.dataset.delete);if(r&&confirm('Remove this personal link?')){state.links=getLinks().filter(x=>x&&x.id!==r.id);GD.save();GD.toast?.('Link removed');draw();}}
      if(save){const r=cur.find(x=>x.id===save.dataset.save);if(r&&safeURL(r.url)&&!personal().some(x=>safeURL(x.url)===safeURL(r.url))){getLinks().push({...r,id:uid(),verifiedDate:null});GD.save();GD.toast?.('Added to My links');draw();}}
    });
    draw();
  };
})();
