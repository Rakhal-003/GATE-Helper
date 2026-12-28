/* Offline issue notebook. Metadata and the text intentionally entered in the
   report form are the only content exported. No network requests or GitHub API. */
(() => {
  "use strict";
  const PREFIX='issue-report:';
  const RELEASE='GATE Helper v4.1.1 rc1 classic26';
  const kinds=['topic','lesson','chapter','diagram','formula','question','subject'];
  const categories=['Incorrect answer or solution','Incorrect explanation','Formula or notation','Diagram or visualization','Typo or clarity','Other'];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function location(input){
    if(!input||!kinds.includes(input.kind)||typeof input.id!=='string'||!input.id.trim())return null;
    const cut=(s,n)=>typeof s==='string'?s.slice(0,n):'';
    return {kind:input.kind,id:cut(input.id,300),paper:['CS','DA','GA'].includes(input.paper)?input.paper:'',subject:cut(input.subject,80),topic:cut(input.topic,80),title:cut(input.title,250)};
  }
  function forTopic(subject,topic,kind='topic',id, title){
    const s=(window.SYLLABUS||[]).find(s=>s.id===subject),t=s?.topics.find(t=>t.id===topic);
    return location({kind,id:id||subject+(topic?'/'+topic:''),paper:s?.track,subject,topic,title:title||t?.title||s?.title});
  }
  function button(target,label='Report an issue'){
    const data=location(target);
    return data?'<button type="button" class="study-action issue-report-button" data-issue-location="'+esc(JSON.stringify(data))+'">'+esc(label)+'</button>':'';
  }
  function questionMarkup(q){
    if(!q||typeof q.id!=='string')return '';
    return button({kind:'question',id:q.id,paper:q.track||q.paper,subject:q.subject,topic:q.topicId,title:'Question '+q.id});
  }
  function notes(){return window.GD.state.notes;}
  function valid(report){
    return report&&typeof report==='object'&&typeof report.id==='string'&&report.id.length<=100&&location(report.location)&&categories.includes(report.category)
      &&typeof report.description==='string'&&report.description.trim()&&report.description.length<=4000
      &&typeof report.reference==='string'&&report.reference.length<=1000&&typeof report.created==='string'&&report.created.length<=60&&typeof report.release==='string'&&report.release.length<=100;
  }
  function list(){
    const result=[];
    for(const [key,value] of Object.entries(notes()))if(key.startsWith(PREFIX)&&typeof value==='string'){
      try{const report=JSON.parse(value);if(valid(report)&&key===PREFIX+report.id)result.push(report)}catch{}
    }
    return result.sort((a,b)=>b.created.localeCompare(a.created));
  }
  function create(target,category,description,reference=''){
    const loc=location(target);
    if(!loc||!categories.includes(category)||typeof description!=='string'||!description.trim()||description.length>4000||typeof reference!=='string'||reference.length>1000)return null;
    const id=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const record={id,location:loc,category,description:description.trim(),reference:reference.trim(),created:new Date().toISOString(),release:RELEASE};
    notes()[PREFIX+id]=JSON.stringify(record);
    if(window.GD.save()===false){delete notes()[PREFIX+id];return null;}
    return record;
  }
  function remove(id){
    const key=PREFIX+id,prior=notes()[key];
    if(!list().some(r=>r.id===id))return false;
    delete notes()[key];
    if(window.GD.save()===false){notes()[key]=prior;return false;}
    return true;
  }
  function block(value){
    const raw=String(value??'').replace(/\r\n?/g,'\n');
    const fence='`'.repeat(Math.max(3,...[...raw.matchAll(/`+/g)].map(m=>m[0].length+1)));
    return fence+'text\n'+raw+'\n'+fence;
  }
  function markdown(r){
    if(!valid(r))return '';
    const loc=location(r.location);
    return '# Content issue\n\n## Location and release\n\n'+block([
      'Report ID: '+r.id,'Kind: '+loc.kind,'Content ID: '+loc.id,'Paper: '+(loc.paper||'Not specified'),
      'Subject ID: '+(loc.subject||'Not specified'),'Topic ID: '+(loc.topic||'Not specified'),
      'Title: '+(loc.title||'Not specified'),'Release: '+r.release,'Created: '+r.created,'Category: '+r.category
    ].join('\n'))+'\n\n## What is wrong and what should change?\n\n'+block(r.description)+(r.reference?'\n\n## Supporting reference\n\n'+block(r.reference):'')+'\n';
  }
  function exportReports(items){
    const content=items.map(markdown).filter(Boolean).join('\n---\n\n');
    if(!content)return false;
    const url=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=items.length===1?'gate-helper-issue-'+String(items[0].id).replace(/[^a-zA-Z0-9_-]/g,'_')+'.md':'gate-helper-issues.md';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    return true;
  }
  function open(target,trigger){
    const loc=location(target);if(!loc)return;
    // A single native modal supplies keyboard focus trapping and Esc. Do not
    // append a duplicate if the existing modal is still open.
    if(document.getElementById('issue-report-dialog'))return;
    const dialog=document.createElement('dialog');
    dialog.id='issue-report-dialog';dialog.className='issue-report-dialog';dialog.setAttribute('aria-labelledby','issue-report-title');
    dialog.innerHTML='<form><div class="row issue-heading"><h2 id="issue-report-title">Report an issue</h2><button type="button" class="icon-btn" aria-label="Close report" data-issue-close>×</button></div><p class="issue-location"><strong>'+esc(loc.title||loc.id)+'</strong><br><small>'+esc(loc.kind+' · '+loc.id)+'</small></p><p class="muted">Your report stays in this browser until you explicitly export it. Avoid personal or confidential information.</p><label class="field">Category<select name="category">'+categories.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></label><label class="field">Describe the problem and suggested correction<textarea name="description" required maxlength="4000" rows="5"></textarea></label><label class="field">Supporting reference (optional)<textarea name="reference" rows="2" maxlength="1000" placeholder="Official paper or reference page, URL, or example"></textarea></label><p role="status" data-issue-status></p><div class="issue-actions"><button type="submit" class="btn primary">Save report locally</button><button type="button" class="btn" data-issue-cancel>Cancel</button></div></form>';
    document.body.append(dialog);
    if(typeof dialog.showModal!=='function'){dialog.remove();window.GD.toast('This browser does not support the report form.');return;}
    dialog.addEventListener('close',()=>{dialog.remove();if(trigger?.isConnected)trigger.focus();});
    const form=dialog.querySelector('form');
    dialog.querySelector('[data-issue-close]').onclick=dialog.querySelector('[data-issue-cancel]').onclick=()=>dialog.close();
    form.onsubmit=e=>{
      e.preventDefault();
      const {category,description,reference}=form.elements;
      if(!description.value.trim()){dialog.querySelector('[data-issue-status]').textContent='Describe the problem before saving.';description.focus();return;}
      const record=create(loc,category.value,description.value,reference.value);
      if(!record){dialog.querySelector('[data-issue-status]').textContent='Report was not saved. Check available browser storage.';return;}
      dialog.close();window.GD.toast('Issue report saved locally. Find it in Learning Tools → Issue reports.');
    };
    dialog.showModal();
    form.elements.description.focus();
  }
  function bind(root){
    root.querySelectorAll('[data-issue-location]').forEach(b=>b.onclick=()=>{
      try{open(JSON.parse(b.dataset.issueLocation),b)}catch{/* Invalid attribute cannot open a report. */}
    });
  }
  function render(root){
    const reports=list();
    root.innerHTML='<section class="issue-report-list"><h2>Issue reports</h2><p class="muted">Report problems from the Study Library or Practice Arena. These drafts are local and included in a normal workspace backup. Export Markdown to review and manually submit an issue on GitHub. Nothing is submitted automatically.</p>'+(reports.length?'<div class="issue-actions"><button type="button" class="btn primary" data-issue-export-all>Export all reports (.md)</button></div><ul class="issue-records">'+reports.map(r=>'<li class="card"><h3>'+esc(r.location.title||r.location.id)+'</h3><p class="muted">'+esc(r.location.kind+' · '+r.location.id+' · '+r.category)+'</p><p class="issue-description">'+esc(r.description)+'</p>'+(r.reference?'<p><strong>Reference:</strong> <span class="issue-description">'+esc(r.reference)+'</span></p>':'')+'<div class="issue-actions"><button class="btn" type="button" data-issue-export="'+esc(r.id)+'">Export report (.md)</button><button class="btn" type="button" data-issue-remove="'+esc(r.id)+'">Delete report</button></div></li>').join('')+'</ul>':'<p class="empty">No saved reports yet.</p>')+'</section>';
    root.querySelector('[data-issue-export-all]')?.addEventListener('click',()=>exportReports(reports));
    root.querySelectorAll('[data-issue-export]').forEach(b=>b.onclick=()=>exportReports(reports.filter(r=>r.id===b.dataset.issueExport)));
    root.querySelectorAll('[data-issue-remove]').forEach(b=>b.onclick=()=>{
      if(window.confirm('Delete this local issue report?')&&remove(b.dataset.issueRemove)){
        render(root);root.querySelector('[data-issue-export-all]')?.focus();
      }
    });
  }
  window.GD_REPORT={button,questionMarkup,forTopic,bind,render,list,create,remove,markdown};
})();
