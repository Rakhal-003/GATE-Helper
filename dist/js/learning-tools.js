// Local learning tools: reuse syllabus, question history, reviewed lesson material and the existing notes store.
(() => {
'use strict';
const G=()=>window.GD, E=v=>G().escape(v), arr=v=>Array.isArray(v)?v:[];
const day=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const paperMatch=(track,q)=>track==='All'||q.track===track||(track!=='GA'&&q.track==='GA');
const bank=()=>arr(window.QUESTIONS);
function queue(rows,state,questions,today,track='All'){
 const seen=new Set(), topics=rows.filter(r=>paperMatch(track,r.s)&&state.progress[r.key]?.nextRevision&&state.progress[r.key].nextRevision<=today&&!seen.has(r.key)&&seen.add(r.key))
 .sort((a,b)=>state.progress[a.key].nextRevision.localeCompare(state.progress[b.key].nextRevision));
 const byId=new Map(questions.map(q=>[q.id,q]));
 const mistakes=arr(state.mistakes).filter(m=>!m.resolved&&(!m.nextRevision||m.nextRevision<=today)&&paperMatch(track,byId.get(m.id||m.questionId)||{track:rows.find(r=>r.s.id===m.subject)?.s.track})).sort((a,b)=>String(a.nextRevision||'').localeCompare(String(b.nextRevision||'')));
 const prior=new Set(),doneToday=new Set();
 function mark(id,date,skipped=false){
  if(!id)return;
  const d=new Date(date);
  const local=Number.isFinite(d.getTime())?[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'):'';
  if(local===today)doneToday.add(id);else if(!skipped)prior.add(id);
 }
 for(const a of arr(state.attempts))mark(a.id||a.questionId,a.date,a.status==='skipped'||a.decision==='skip');
 for(const h of arr(state.history))for(const d of arr(h.questions))if(d.status==='correct'||d.status==='incorrect'||(!d.status&&typeof d.correct==='boolean'))mark(d.id,h.date);
 // Select a stable cohort from questions not attempted before today. Do not
 // replace a completed daily item with an unlimited stream of new questions.
 const newQuestions=questions.filter(q=>!q.retired&&paperMatch(track,q)&&!prior.has(q.id));
 // Mix subjects rather than repeatedly assigning adjacent variants from the same subject.
 const selected=[],subjects=new Set();
 for(const q of newQuestions)if(!subjects.has(q.subject)&&selected.length<3){selected.push(q);subjects.add(q.subject)}
 for(const q of newQuestions)if(selected.length<3&&!selected.includes(q))selected.push(q);
 return {topics,mistakes,newQuestions:selected.filter(q=>!doneToday.has(q.id)&&!mistakes.some(m=>(m.id||m.questionId)===q.id))};
}
function report(state,questions,subjects,track='All'){
 const byId=new Map(questions.map(q=>[q.id,q])), rows=new Map();
 const norm=x=>String(x??'').trim().toLowerCase();
 function record(id,status,seconds){
  const q=byId.get(id);if(!q||!paperMatch(track,q)||!['correct','incorrect','unattempted','skipped'].includes(status))return;
  const s=subjects.find(s=>s.id===q.subject), t=arr(s?.topics).find(t=>q.topicId===t.id||norm(q.topic)===norm(t.title)||norm(q.topic)===norm(t.id));
  const topic=t?.title||q.topic||q.title||'Unmapped topic',key=q.track+'/'+q.subject+'/'+(t?.id||topic);
  if(!rows.has(key))rows.set(key,{track:q.track,subject:q.subject,subjectTitle:s?.title||q.subject,topic,topicId:t?.id,questionId:q.id,correct:0,incorrect:0,unattempted:0,skipped:0,timed:0,seconds:0,lost:0});
  const r=rows.get(key);r[status]++;
  if((status==='correct'||status==='incorrect')&&typeof seconds==='number'&&Number.isFinite(seconds)&&seconds>=0){r.timed++;r.seconds+=seconds}
  if(status==='incorrect')r.lost+=q.marks+(q.type==='MCQ'?q.marks/3:0);
  if(status==='unattempted')r.lost+=q.marks;
 }
 for(const a of arr(state.attempts)){if(a.status==='skipped'||a.decision==='skip')record(a.id||a.questionId,'skipped');else if(typeof a.correct==='boolean')record(a.id||a.questionId,a.correct?'correct':'incorrect',a.seconds);}
 for(const h of arr(state.history))for(const d of arr(h.questions))record(d.id,d.status||(typeof d.correct==='boolean'?(d.correct?'correct':'incorrect'):''),d.seconds>0?d.seconds:undefined);
 return [...rows.values()].map(r=>({...r,accuracy:r.correct+r.incorrect?100*r.correct/(r.correct+r.incorrect):null,average:r.timed?r.seconds/r.timed:null})).sort((a,b)=>b.lost-a.lost||a.topic.localeCompare(b.topic));
}
function formulas(subject){
 const out=[], seen=new Set();
 for(const t of arr(subject?.topics)){
  const add=(expression,meaning,source)=>{
   if(typeof expression!=='string'||!expression.trim())return;
   const key=t.id+'\0'+expression.trim();if(seen.has(key))return;seen.add(key);
   out.push({topic:t.title,topicId:t.id,expression,meaning:typeof meaning==='string'?meaning:'',source});
  };
  for(const [f,m] of arr(window.formulaLessons?.[subject.id+'/'+t.id]?.formulas))add(f,m,'Formula revision');
  for(const l of arr(window.deepLessons).filter(l=>l.id.startsWith(subject.id+'/'+t.id+'/')))for(const f of arr(l.formulas))add(f.expression,f.meaning,l.title);
  for(const l of arr(window.programmingTopicLessons?.(subject.id,t.id)))for(const c of arr(l.chapters)){
   for(const f of arr(c.formulas))add(f.expression,f.meaning,c.title);
   if(!arr(c.formulas).length&&c.complexity)add(c.complexity,'Recall the complexity or key properties, including assumptions, for '+c.title+'.',c.title+' · key properties');
  }
  if(typeof t.formula==='string')add(t.formula,'See the topic for assumptions and worked examples.','Quick revision');
 }
 return out;
}
function explainMarkup(subject,topic,unit,title,points){
 const key='explain:'+subject+'/'+topic+'/'+unit;
 const checklist=arr(points).filter(p=>typeof p==='string'&&p.trim()).slice(0,6);
 if(!checklist.length)return '';
 const notes=G().state.notes, answer=notes[key]||'';
 let checked=[];try{const v=JSON.parse(notes[key+':check']||'[]');if(Array.isArray(v))checked=v.filter(i=>Number.isInteger(i)&&i>=0&&i<checklist.length)}catch{}
 return '<details class="lt-explain" data-explain="'+E(key)+'"><summary>Explain it back — '+E(title)+'</summary><p>Without looking at the lesson, explain what it means, how it works and why. Then compare your explanation with the key points.</p><label class="field">Your explanation<textarea rows="4" maxlength="10000" data-explain-text>'+E(answer)+'</textarea></label><button type="button" class="btn secondary" data-explain-reveal aria-expanded="false">Compare with key points</button><div data-explain-points hidden><p class="muted">Self-assessment, not an automatic score. Check only the points you can explain correctly.</p>'+checklist.map((p,i)=>'<label class="lt-check"><input type="checkbox" data-explain-check="'+i+'" '+(checked.includes(i)?'checked':'')+'><span>'+E(p)+'</span></label>').join('')+'<p data-explain-count>'+checked.length+' / '+checklist.length+' points covered</p></div><p class="muted">Your response and checklist are saved locally, separately for each paper.</p></details>';
}
function bindExplain(root){
 root.querySelectorAll('[data-explain]').forEach(el=>{
  const key=el.dataset.explain,input=el.querySelector('[data-explain-text]'),button=el.querySelector('[data-explain-reveal]'),points=el.querySelector('[data-explain-points]');
  input.oninput=()=>{G().state.notes[key]=input.value;G().save()};
  button.onclick=()=>{points.hidden=!points.hidden;button.setAttribute('aria-expanded',String(!points.hidden));button.textContent=points.hidden?'Compare with key points':'Hide key points'};
  el.querySelectorAll('[data-explain-check]').forEach(c=>c.onchange=()=>{const all=[...el.querySelectorAll('[data-explain-check]')],checked=all.filter(x=>x.checked).map(x=>Number(x.dataset.explainCheck));G().state.notes[key+':check']=JSON.stringify(checked);G().save();el.querySelector('[data-explain-count]').textContent=checked.length+' / '+all.length+' points covered'});
 });
}
let tab='revision',track='All',subjectId=null,flash=0,shown=false;
function open(name,id){tab=name;if(id){subjectId=id;flash=0;shown=false}G().navigate('learning')}
function topicLink(subject,topic){G().openTopic=topic;G().state.subject=subject;G().state.track='All';G().save();G().navigate('library')}
function qButton(q,label){return '<button class="btn secondary" data-question="'+E(q.id)+'">'+E(label)+'</button>'}
function render(main){
 const state=G().state,subjects=G().subjects(),questions=bank();
 main.innerHTML='<div class="page-head"><div><h1>Learning tools</h1><p>Revise, identify gaps and recall what you learned.</p></div></div><div class="lt-toolbar" role="group" aria-label="Learning tool">'+[['revision','Daily revision'],['report','Weak areas'],['formulas','Formula sheets'],['offline','Offline downloads'],['reports','Issue reports']].map(([id,label])=>'<button class="btn '+(tab===id?'primary':'secondary')+'" data-tool="'+id+'" aria-pressed="'+(tab===id)+'">'+label+'</button>').join('')+'</div><div id="lt-content"></div>';
 main.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tab=b.dataset.tool;render(main);main.querySelector('[data-tool="'+tab+'"]').focus()});
 const host=main.querySelector('#lt-content');
 const trackSelect='<label class="field lt-narrow">Paper<select id="lt-track">'+['All','CS','DA','GA'].map(t=>'<option '+(t===track?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 if(tab==='revision'){
  const q=queue(G().topicRows(),state,questions,day(),track);
  host.innerHTML='<section class="card lt-panel"><h2>Today’s learning queue</h2><p class="muted">Due and overdue reviews first, then up to three questions you have not answered. Completing the actual lesson revision or question updates the queue.</p>'+trackSelect+'<h3>Due topics ('+q.topics.length+')</h3>'+ (q.topics.length?q.topics.map(r=>'<div class="lt-row"><div><strong>'+E(r.t.title)+'</strong><p class="muted">'+E(r.s.track+' · '+r.s.title+' · '+state.progress[r.key].nextRevision)+'</p></div><button class="btn secondary" data-learn-sub="'+E(r.s.id)+'" data-learn-topic="'+E(r.t.id)+'">Revise</button></div>').join(''):'<p class="muted">No topics due.</p>')+'<h3>Due mistakes ('+q.mistakes.length+')</h3>'+(q.mistakes.length?q.mistakes.map(m=>'<div class="lt-row"><div><strong>'+E(m.prompt||m.id)+'</strong><p class="muted">Due '+E(m.nextRevision||'today')+'</p></div>'+(questions.some(q=>q.id===(m.id||m.questionId))?qButton({id:m.id||m.questionId},'Retry'):'<span class="muted">Question unavailable</span>')+'<button class="btn secondary" data-revised-mistake="'+E(m.id||m.questionId)+'">Mark revised</button></div>').join(''):'<p class="muted">No mistakes due.</p>')+'<h3>New questions</h3>'+(q.newQuestions.length?q.newQuestions.map(q=>'<div class="lt-row"><div><strong>'+E(q.topic||q.title||q.prompt)+'</strong><p class="muted">'+E(q.track+' · '+q.marks+' mark(s)')+'</p></div>'+qButton(q,'Practise')+'</div>').join(''):'<p class="muted">Today’s new-question selection is complete or no unattempted questions remain.</p>')+'</section>';
  host.querySelectorAll('[data-revised-mistake]').forEach(b=>b.onclick=()=>{G().reviewMistake(b.dataset.revisedMistake);render(main)});
 }else if(tab==='report'){
  const rows=report(state,questions,subjects,track);
  host.innerHTML='<section class="card lt-panel"><h2>Weak-area report</h2><p class="muted">Practice and completed mock attempts, grouped by paper and topic. Sorted by cumulative GATE-style marks missed (including negative marks; not a predicted exam score). Accuracy excludes blanks; average time excludes unmeasured attempts and blanks. Deliberate practice skips are counted separately and do not affect accuracy or weakness ranking. Repeated attempts count separately.</p>'+trackSelect+(rows.length?'<div class="lt-report">'+rows.map(r=>'<article class="lt-row"><div><h3>'+E(r.topic)+'</h3><p class="muted">'+E(r.track+' · '+r.subjectTitle)+'</p><p>'+r.correct+' correct · '+r.incorrect+' wrong · '+r.unattempted+' mock blank · '+r.skipped+' practice skipped</p></div><div><strong>'+ (r.accuracy===null?'—':Math.round(r.accuracy)+'%')+' accuracy</strong><p>'+ (r.average===null?'Time unmeasured':Math.round(r.average)+'s avg · '+r.timed+' timed')+'</p><p>'+Number(r.lost.toFixed(2))+' marks missed</p></div>'+(r.topicId?'<button class="btn secondary" data-learn-sub="'+E(r.subject)+'" data-learn-topic="'+E(r.topicId)+'">Review topic</button>':qButton({id:r.questionId},'Review question'))+'</article>').join('')+'</div>':'<p>Complete practice questions or a mock to see your actual results here.</p>')+'</section>';
 }else if(tab==='formulas'){
  const subject=subjects.find(s=>s.id===subjectId)||subjects[0],cards=formulas(subject);
  subjectId=subject?.id;flash=Math.min(flash,Math.max(0,cards.length-1));const card=cards[flash];
  host.innerHTML='<section class="card lt-panel"><h2>Formula sheets and flashcards</h2><label class="field lt-narrow">Subject<select id="lt-formula-sub">'+subjects.map(s=>'<option value="'+E(s.id)+'" '+(s.id===subjectId?'selected':'')+'>'+E(s.track+' · '+s.title)+'</option>').join('')+'</select></label><p class="muted">Collected from existing lessons, including complexity and key properties where formulas are not applicable. Quick print selects one entry per topic; full print includes all entries.</p>'+(card?'<div class="lt-flash"><h3>Flashcard '+(flash+1)+' / '+cards.length+'</h3><p>'+E(card.topic+' · '+card.source)+'</p><p class="lt-formula">'+E(shown?card.expression:card.meaning)+'</p>'+(shown?'<p>'+E(card.meaning)+'</p>':'')+'<div class="lt-toolbar"><button class="btn secondary" id="lt-flash-prev" '+(!flash?'disabled':'')+'>Previous</button><button class="btn primary" id="lt-flash-show">'+(shown?'Hide formula':'Reveal formula')+'</button><button class="btn secondary" id="lt-flash-next" '+(flash===cards.length-1?'disabled':'')+'>Next</button></div></div><div class="lt-toolbar"><button class="btn secondary" id="lt-print-quick">Print quick sheet</button><button class="btn secondary" id="lt-print">Print full sheet</button></div>':'<p>No formula entries yet for this subject.</p>')+'<div id="lt-sheet"><h2>'+E(subject?.track+' · '+subject?.title)+'</h2>'+cards.map((c,i)=>'<article class="lt-formula-row'+(cards.findIndex(x=>x.topicId===c.topicId)===i?' lt-quick-entry':'')+'"><h3>'+E(c.topic+' — '+c.source)+'</h3><p class="lt-formula">'+E(c.expression)+'</p><p>'+E(c.meaning)+'</p><button class="btn secondary" data-learn-sub="'+E(subjectId)+'" data-learn-topic="'+E(c.topicId)+'">Derivation & examples</button></article>').join('')+'</div></section>';
  host.querySelector('#lt-formula-sub').onchange=e=>{subjectId=e.target.value;flash=0;shown=false;render(main)};
  if(card){
   const move=(n,id)=>{flash+=n;shown=false;render(main);main.querySelector(id)?.focus()};
   host.querySelector('#lt-flash-prev').onclick=()=>move(-1,'#lt-flash-prev');
   host.querySelector('#lt-flash-next').onclick=()=>move(1,'#lt-flash-next');
   host.querySelector('#lt-flash-show').onclick=()=>{shown=!shown;render(main);main.querySelector('#lt-flash-show').focus()};
   function print(quick){document.body.classList.add('lt-printing');document.body.classList.toggle('lt-print-quick',quick);const cleanup=()=>{document.body.classList.remove('lt-printing','lt-print-quick');window.removeEventListener('afterprint',cleanup)};window.addEventListener('afterprint',cleanup);try{window.print()}catch{cleanup()}}
   host.querySelector('#lt-print').onclick=()=>print(false);
   host.querySelector('#lt-print-quick').onclick=()=>print(true);
  }
 }else if(tab==='reports'){if(window.GD_REPORT)window.GD_REPORT.render(host);else host.textContent='Issue reports unavailable in this release.';}else renderOffline(host);
 host.querySelector('#lt-track')?.addEventListener('change',e=>{track=e.target.value;render(main);main.querySelector('#lt-track')?.focus()});
 host.querySelectorAll('[data-learn-sub]').forEach(b=>b.onclick=()=>topicLink(b.dataset.learnSub,b.dataset.learnTopic));
 host.querySelectorAll('[data-question]').forEach(b=>b.onclick=()=>window.openPracticeQuestion(b.dataset.question));
}
// Download only on request; verify by executing a worker whose requests cannot use the network.
const PY_FILES=['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'];
const PY_BASE='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let offlineBusy=false,offlineMessage='Check the installed app and Python runtime.';
function pythonProbe(offline){
 return new Promise((resolve,reject)=>{
  const worker=new Worker('./js/python-worker.js'), timer=setTimeout(()=>finish(Error('Python check timed out. Retry when the connection is stable.')),120000);
  function finish(err){clearTimeout(timer);worker.terminate();err?reject(err):resolve()}
  worker.onmessage=e=>{const r=e.data;finish(!r.error&&r.output.trim()==='42'?null:Error('Python runtime could not execute a test program.'))};
  worker.onerror=()=>finish(Error('Python worker could not start.'));
  worker.postMessage({code:'print(6 * 7)',input:'',offlineOnly:offline});
 });
}
async function offlineCheck(download,notify){
 if(!navigator.serviceWorker?.controller||!window.caches)throw Error('Offline storage is not active yet. Open this app through localhost or HTTPS and reload once after installation.');
 if(download){
  for(let i=0;i<PY_FILES.length;i++){
   notify('Downloading runtime file '+(i+1)+' / '+PY_FILES.length+'…');
   const response=await fetch(PY_BASE+PY_FILES[i],{mode:'cors'});if(!response.ok)throw Error('Runtime download failed. Reconnect and retry.');
   // Consume the response before continuing; the service worker stores a copy.
   await response.body?.cancel();
  }
 }
 notify('Checking Python using only cached runtime files…');
 await pythonProbe(true);
 return 'Python verified: a test program ran using only the cached runtime. Additional packages may still need internet.';
}
function renderOffline(host){
 host.innerHTML='<section class="card lt-panel"><h2>Offline downloads</h2><p>Study notes, questions, diagrams and the C compiler are part of the normal app installation. Python is an optional separate download.</p><p id="lt-shell-status">Checking app installation…</p><h3>Python 0.27.7</h3><p class="muted">This uses browser storage and can be larger than the app. Cache eviction and additional packages can require downloading again. No runtime is downloaded automatically from this screen.</p><div class="lt-toolbar"><button class="btn primary" id="lt-download" '+(offlineBusy?'disabled':'')+'>Download Python</button><button class="btn secondary" id="lt-check" '+(offlineBusy?'disabled':'')+'>Verify cached Python</button></div><p id="lt-offline-status" role="status">'+E(offlineMessage)+'</p><p id="lt-storage" class="muted"></p></section>';
 const shell=host.querySelector('#lt-shell-status');
 (async()=>{try{
  const controller=navigator.serviceWorker?.controller;
  if(!controller)throw Error('App cache not active. Open online and reload after installation.');
  const result=await new Promise((resolve,reject)=>{
   const channel=new MessageChannel(), timer=setTimeout(()=>{channel.port1.close();reject(Error('Cache check unavailable. Reload after installation.'))},5000);
   channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};
   controller.postMessage({type:'learning-cache-status'},[channel.port2]);
  });
  shell.textContent=result.total&&result.cached===result.total?'App assets cached ('+result.cached+'/'+result.total+'). Study tools and C runtime files are present.':'App cache incomplete ('+result.cached+'/'+result.total+'). Reconnect and reload.';
  const estimate=await navigator.storage?.estimate?.();if(Number.isFinite(estimate?.usage))host.querySelector('#lt-storage').textContent='Browser-reported storage for this site: '+(estimate.usage/1048576).toFixed(1)+' MiB (all site data).';
 }catch(e){shell.textContent=e.message||'Browser cache information is unavailable.'}})();
 async function start(download){
  if(offlineBusy)return;offlineBusy=true;const notify=msg=>{offlineMessage=msg;const status=document.querySelector('#lt-offline-status');if(status)status.textContent=msg};
  host.querySelectorAll('#lt-download,#lt-check').forEach(b=>b.disabled=true);
  try{notify(await offlineCheck(download,notify))}catch(e){notify(e.message+' Connect online and download Python if needed.')}finally{offlineBusy=false;document.querySelectorAll('#lt-download,#lt-check').forEach(b=>b.disabled=false)}
 }
 host.querySelector('#lt-download').onclick=()=>start(true);host.querySelector('#lt-check').onclick=()=>start(false);
}
window.GD_LEARNING={queue,report,formulas,explainMarkup,bindExplain,render,open};
})();
