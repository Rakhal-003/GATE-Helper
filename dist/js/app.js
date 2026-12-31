(function(){
'use strict';
const KEY='gate-devudu-v1',VERSION=1;
const defaults=()=>({version:VERSION,theme:'light',year:2028,track:'All',progress:{},notes:{},updates:{},bookmarks:[],history:[],attempts:[],mistakes:[],links:[],activity:{},mockDraft:null,subject:null,roadmaps:{},studyPlan:null,customQuestions:[],pyqs:[],pyqSheet:null,pyqAttempts:[],scratch:''});
const esc=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const array=v=>Array.isArray(v)?v:[];
const allowedStatuses=['not-started','learning','practiced','needs-revision','mastered'];
const badkey=k=>['__proto__','constructor','prototype'].includes(k);
// A real calendar date in YYYY-MM-DD form; rejects 2099-99-99 and 2027-02-29.
const validDay=v=>{
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false
 const [y,m,d]=v.split('-').map(Number),t=new Date(y,m-1,d)
 return t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d
}
function validPyq(r){
 return obj(r)&&['CS','DA'].includes(r.paper)&&Number.isInteger(r.year)&&r.year>=2007&&r.year<=new Date().getFullYear()
  &&Number.isInteger(r.session)&&r.session>=1&&r.session<=9&&Number.isInteger(r.number)&&r.number>=1&&r.number<=200
  &&['Unsolved','Solved','Revisit'].includes(r.status)&&subjects().some(s=>s.id===r.subject&&(s.track===r.paper||s.track==='GA'))
}
// Plan settings are optional for backups predating Roadmap Studio.
function validStudyPlan(p){
 const hours=n=>Number.isFinite(n)&&n>=0.25&&n<=168;
 if(!obj(p)||p.version!==1||!['CS','DA'].includes(p.track)||
    ![p.examDate,p.startDate,p.weekStart].every(validDay)||
    !Number.isFinite(p.hoursPerWeek)||p.hoursPerWeek<0||p.hoursPerWeek>168||!hours(p.topicHours)||
    !Number.isInteger(p.baseline)||p.baseline<0)return false;
 const all=subjects().filter(s=>s.track===p.track||s.track==='GA');
 const keys=new Set(all.flatMap(s=>s.topics.map(t=>s.id+'/'+t.id)));
 if(p.baseline>keys.size||p.weekStart<p.startDate||p.startDate>p.examDate)return false;
 function taskId(id){
  if(typeof id!=='string')return false;
  const split=id.indexOf(':'),kind=id.slice(0,split),value=id.slice(split+1);
  if(kind==='lesson'||kind==='practice')return keys.has(value);
  if(kind==='paper')return /^\d{4}-(?:CS\d+|DA)$/.test(value)&&value.slice(5,7)===p.track;
  const suffix=value.lastIndexOf(':');
  if(suffix<1||!validDay(value.slice(suffix+1)))return false;
  return kind==='mistake'||(kind==='revision'&&keys.has(value.slice(0,suffix)));
 }
 return Array.isArray(p.knownSubjects)&&p.knownSubjects.every(id=>all.some(s=>s.id===id))&&
   obj(p.estimates)&&Object.entries(p.estimates).every(([k,v])=>keys.has(k)&&hours(v))&&
   Array.isArray(p.weeklyTasks)&&p.weeklyTasks.every(taskId)&&
   new Set(p.weeklyTasks).size===p.weeklyTasks.length&&
   obj(p.overrides)&&Object.entries(p.overrides).every(([k,v])=>taskId(k)&&typeof v==='boolean');
}
function normalize(raw){
 if(!obj(raw))throw Error('Backup must be an object.');
 if(raw.version!==undefined&&raw.version!==VERSION) throw Error('Unsupported backup version.');
 const base=defaults();
 if(validStudyPlan(raw.studyPlan))base.studyPlan=raw.studyPlan;
 for(const k of ['theme','year','track','subject','scratch'])if(typeof raw[k]===typeof base[k]||k==='subject'&&typeof raw[k]==='string')base[k]=raw[k];
 base.theme=base.theme==='dark'?'dark':'light';base.year=[2028,2029,2030].includes(Number(base.year))?Number(base.year):2028;base.track=['All','CS','DA','Overlap'].includes(base.track)?base.track:'All';
 for(const k of ['notes','updates','roadmaps','progress','activity'])if(obj(raw[k]))for(const [id,value] of Object.entries(raw[k]))if(!badkey(id))base[k][id]=value;
 for(const k of ['bookmarks','history','attempts','mistakes','links','customQuestions'])base[k]=array(raw[k]);
 base.pyqs=array(raw.pyqs).filter(validPyq);
 base.pyqSheet=window.GD_PYQ?.normalizeSheet?.(raw.pyqSheet)||null;
 base.pyqAttempts=window.GD_PYQ?.normalizeAttempts?.(raw.pyqAttempts,base.pyqSheet)||[];
 base.mockDraft=obj(raw.mockDraft)?raw.mockDraft:null;
 for(const k of ['notes','updates'])for(const [id,v] of Object.entries(base[k]))if(typeof v!=='string')delete base[k][id];
 for(const [id,v] of Object.entries(base.progress))if(!obj(v)||!allowedStatuses.includes(v.status))delete base.progress[id];
 for(const v of Object.values(base.progress)){
  if(v.nextRevision!==undefined&&!validDay(v.nextRevision))delete v.nextRevision
  if(v.lastRevised!==undefined&&v.lastRevised!==null&&!validDay(v.lastRevised))v.lastRevised=null
 }
 for(const [id,v] of Object.entries(base.activity))if(!validDay(id)||!Number.isFinite(v)||v<0)delete base.activity[id];
 for(const k of ['history','attempts','mistakes','links','customQuestions'])base[k]=base[k].filter(obj);
 base.bookmarks=base.bookmarks.filter(v=>typeof v==='string'||obj(v));
 base.customQuestions=base.customQuestions.filter(validQuestion);
 for(const [id,v] of Object.entries(base.roadmaps))if(!['2028','2029','2030'].includes(id)||!Array.isArray(v)||v.length!==9||!v.every(x=>obj(x)&&validDay(x.date)&&typeof x.done==='boolean'))delete base.roadmaps[id];
 base.history=base.history.filter(x=>Number.isFinite(Number(x.score))&&['CS','DA'].includes(x.track));
 base.attempts=base.attempts.filter(x=>typeof (x.id||x.questionId)==='string');
 base.mistakes=base.mistakes.filter(x=>typeof (x.id||x.questionId)==='string');
 for(const m of base.mistakes){
  if(!m.id)m.id=m.questionId
  if(!validDay(m.nextRevision))m.nextRevision=day()
 }
 if(base.mockDraft){const d=base.mockDraft;const known=new Set([...array(window.QUESTIONS),...base.customQuestions].map(q=>q.id));const ok=typeof d.id==='string'&&['CS','DA'].includes(d.track)&&Array.isArray(d.questions)&&d.questions.length===65&&new Set(d.questions).size===65&&d.questions.every(id=>typeof id==='string'&&known.has(id))&&Number.isInteger(d.index)&&d.index>=0&&d.index<65&&['answers','reviews','visited','seconds'].every(k=>obj(d[k]))&&Number.isFinite(d.deadline)&&Number.isFinite(d.startedAt)&&(d.activeSince===null||Number.isFinite(d.activeSince));if(!ok)base.mockDraft=null;}
 return base;
}
function validQuestion(q){if(!obj(q)||typeof q.id!=='string'||typeof q.prompt!=='string'||!['GA','CS','DA'].includes(q.track)||!['MCQ','MSQ','NAT'].includes(q.type)||![1,2].includes(q.marks)||typeof q.explanation!=='string'||typeof q.subject!=='string')return false;
 if(!['ga',...subjects().map(s=>s.id)].includes(q.subject))return false;
 if(q.type==='NAT')return typeof q.answer==='number'&&Number.isFinite(q.answer)&&(q.tolerance===undefined||typeof q.tolerance==='number'&&q.tolerance>=0);
 if(!Array.isArray(q.options)||q.options.length!==4||q.options.some(s=>typeof s!=='string'))return false;
 if(q.type==='MCQ')return Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4;
 return Array.isArray(q.answer)&&q.answer.length>0&&new Set(q.answer).size===q.answer.length&&q.answer.every(v=>Number.isInteger(v)&&v>=0&&v<4);
}
let state=defaults(),storageProblem='';
try{const raw=localStorage.getItem(KEY);if(raw)state=normalize(JSON.parse(raw))}catch(e){storageProblem='Stored data could not be read. A fresh temporary workspace is open.'}
const originalQuestions=array(window.QUESTIONS).slice();function loadQuestions(){const ids=new Set(originalQuestions.map(q=>q.id));window.QUESTIONS=originalQuestions.concat(state.customQuestions.filter(q=>!ids.has(q.id)&&ids.add(q.id)))}
// Compare with this tab's last successful snapshot. Read storage at save time
// because the other tab's storage event may still be queued. Never replace
// live editor or exam objects with another tab's references.
let baseline=JSON.stringify(state)
function mergedStudy(){
 const raw=localStorage.getItem(KEY)
 if(raw===baseline||storageProblem)return state
 const before=JSON.parse(baseline)
 const latest=raw?normalize(JSON.parse(raw)):defaults()
 const result={...state}
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 for(const key of Object.keys(defaults())){
  if(key==='pyqSheet'||key==='pyqAttempts')continue
  if(['notes','progress','updates','activity','roadmaps'].includes(key)){
   const map={...state[key]}, remote=latest[key]
   for(const id of new Set([...Object.keys(before[key]),...Object.keys(remote)])){
    if(badkey(id)||!same(state[key][id],before[key][id]))continue
    if(Object.hasOwn(remote,id))map[id]=remote[id]
    else delete map[id]
   }
   result[key]=map
  }else if(same(state[key],before[key])){
   result[key]=latest[key]
  }
 }
 // Current and archived PYQ attempts are an atomic pair, including cross-tab saves.
 Object.assign(result,window.GD_PYQ?.mergeAttempts?.(before,state,latest)||
   {pyqSheet:state.pyqSheet,pyqAttempts:state.pyqAttempts})
 return result
}
function save(replace=false){
 try{
  const local=JSON.stringify(state)
  const merged=replace===true?state:mergedStudy()
  localStorage.setItem(KEY,merged===state?local:JSON.stringify(merged))
  baseline=local
  storageProblem=''
  return true
 }catch(e){toast('Unable to save. Export a backup before leaving.');return false}
}
function toast(msg){
 const el=document.getElementById('toast'),message=document.getElementById('toast-message')
 if(!el||!message)return
 message.textContent=msg
 el.classList.add('show')
 clearTimeout(toast.timer)
 toast.timer=setTimeout(()=>{
   message.textContent=''
   if(document.getElementById('update-ready').hidden)el.classList.remove('show')
 },3200)
}
function day(date=new Date()){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')}
function activity(){const key=day();state.activity[key]=(state.activity[key]||0)+1;save();updateStreak()}
function subjects(){return array(window.SYLLABUS)}
function topicRows(filter='All'){let rows=[];for(const s of subjects())if(filter==='All'||s.track===filter||s.track==='GA'&&['CS','DA'].includes(filter)||filter==='Overlap')for(const t of array(s.topics))if(filter!=='Overlap'||t.sharedKey||s.track==='GA')rows.push({s,t,key:t.sharedKey||s.id+":"+t.id});return rows}
function counts(track='All'){const rows=topicRows(track),keys=[...new Set(rows.map(x=>x.key))],learned=keys.filter(k=>state.progress[k]&&state.progress[k].status!=='not-started').length,mastered=keys.filter(k=>state.progress[k]?.status==='mastered').length;return{total:keys.length,learned,mastered,pct:keys.length?Math.round(mastered/keys.length*100):0}}
// Use local calendar dates rather than elapsed milliseconds across midnight and DST.
function nextReview(prev,now=new Date()){
 const intervals=[1,3,7,14,30,60]
 const count=Number.isInteger(prev.revisionCount)&&prev.revisionCount>=0?Math.min(prev.revisionCount,intervals.length-1):0
 const date=new Date(now)
 date.setDate(date.getDate()+intervals[count])
 return {lastRevised:day(now),nextRevision:day(date),revisionCount:count+1}
}
function logMistake(q,reason='Incorrect answer'){
 let item=state.mistakes.find(m=>m.id===q.id||m.questionId===q.id)
 if(!item){
  item={id:q.id,questionId:q.id,subject:q.subject,prompt:q.prompt,count:0,date:new Date().toISOString()}
  state.mistakes.push(item)
 }
 Object.assign(item,{count:(Number(item.count)||0)+1,lastDate:new Date().toISOString(),reason,resolved:false,
   revisionCount:0,nextRevision:day(),lastRevised:null})
 save()
}
function reviewMistake(id){
 const item=state.mistakes.find(m=>(m.id||m.questionId)===id&&!m.resolved)
 if(!item)return
 if(item.lastRevised!==day()){
  Object.assign(item,nextReview(item))
  activity()
 }
 toast('Next mistake review · '+item.nextRevision)
}
function reviewQueue(topics,mistakes){
 const list=topics.map(x=>'<button class="revision-row" data-topic-id="'+esc(x.t.id)+'" data-subject="'+esc(x.s.id)+'">'+esc(x.t.title)+'<small>'+esc(x.s.title)+'</small></button>').join('')
 const errors=mistakes.map(m=>'<button class="revision-row" data-go="mistakes">'+esc(String(m.prompt||m.id).slice(0,90))+'<small>Mistake Lab</small></button>').join('')
 return '<h2>Due today · '+(topics.length+mistakes.length)+'</h2><p class="muted">Includes overdue items. Mark revised once per day for reviews in 1, 3, 7, 14, 30 and then 60 days. A new mistake resets its schedule.</p>'+
  (list||errors?'<div style="max-height:18rem;overflow:auto">'+list+errors+'</div>':'<p>Nothing due yet. Mark a topic revised to get started.</p>')
}
const pages=[['dashboard','Study Hub','⌂'],['studio','Coding Studio','‹›'],['syllabus','Knowledge Atlas','◇'],['library','Study Library','▤'],['visuals','Visual Lab','▥'],['practice','Practice Arena','✎'],['mock','Exam Studio','◴'],['mistakes','Mistake Lab','◎'],['resources','Resource Explorer','▣'],['roadmap','Roadmap Studio','◫'],['learning','Learning Tools','▤'],['personal','Personal Workspace','☆']];
let page='dashboard';
const aliases={assessment:'mock',home:'dashboard',study:'library',visual:'visuals',exam:'mock',notes:'library',resource:'resources',settings:'settings',atlas:'syllabus'};
const GD=window.GD={state,save,validPyq,nextReview,reviewMistake,navigate,escape:esc,toast,recordActivity:activity,logMistake,subjects,counts,topicRows,get page(){return page}};
function updateStreak(){let d=new Date(),n=0;if(!state.activity[day(d)])d.setDate(d.getDate()-1);while(state.activity[day(d)]&&n<3660){n++;d.setDate(d.getDate()-1)}document.getElementById('streak').textContent='☀ '+n+' day'+(n===1?'':'s')}
function applyTheme(){document.documentElement.dataset.theme=state.theme;document.getElementById('theme').textContent=state.theme==='dark'?'☀':'☾';document.getElementById('theme').setAttribute('aria-label','Switch to '+(state.theme==='dark'?'light':'dark')+' theme');document.querySelector('meta[name=theme-color]').content=state.theme==='dark'?'#17171b':'#ffffff'}
function navigate(p){p=aliases[p]||p;if(!pages.some(x=>x[0]===p)&&p!=='settings')p='dashboard';if(location.hash!=='#'+p)location.hash=p;else render(p)}
function render(p){
 p=p||'dashboard'
 if(Object.hasOwn(aliases,p))p=aliases[p]
 const missing=!pages.some(x=>x[0]===p)&&p!=='settings'
 if(missing)p='not-found'
 if(page==='practice'&&p!=='practice')window.GD_EXAM?.pausePractice?.();
 if(page==='mock'&&p!=='mock')window.GD_EXAM?.pauseMock?.();
 page=p;
 document.getElementById('top-title').textContent=missing?'Page not found':(pages.find(x=>x[0]===p)||['','Settings & backup'])[1];
 for(const b of document.querySelectorAll('[data-page]')){const active=b.dataset.page===p;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 const main=document.getElementById('main');window.GD_VISUAL?.unmountWithin(main);main.innerHTML='';let f={dashboard,studio:window.studio,syllabus:window.renderSyllabus,library:window.renderLibrary,visuals:window.renderVisualLab,practice:window.renderPractice,mock:window.renderMock,mistakes:window.renderMistakes,resources:window.renderResources,roadmap:showStudyPlan,personal,settings,learning:window.GD_LEARNING?.render}[p];try{if(missing)main.innerHTML='<section class="card"><h1>Page not found</h1><a href="#dashboard">Return to Study Hub</a></section>';else if(f)f(main);else main.innerHTML='<div class="empty">This module is unavailable in this build.</div>'}catch(e){console.error('Module failure',p,e);main.textContent='This workspace could not open. Please return to Study Hub or reload.'}
 document.getElementById('shell').classList.remove('nav-open');updateStreak();window.scrollTo(0,0);
}
const btn=(label,cls='')=>'<button class="btn '+cls+'">'+esc(label)+'</button>';
function percentBar(n){return '<div class="progress-track" role="img" aria-label="'+n+'% mastered"><div class="progress-fill" style="width:'+Math.max(0,Math.min(100,n))+'%"></div></div>'}
function heatmap(){let cells='';let d=new Date();d.setDate(d.getDate()-83);for(let i=0;i<84;i++){let dt=day(d),n=Number(state.activity[dt]||0);cells+='<span class="heat-cell" role="img" style="--heat:'+Math.min(4,n)+'" title="'+dt+': '+n+' actions" aria-label="'+dt+': '+n+' actions"></span>';d.setDate(d.getDate()+1)}return '<div class="heatmap">'+cells+'</div><div class="row heat-legend"><small>Last 12 weeks</small><span>Less '+[0,1,2,3,4].map(n=>'<i class="heat-cell" style="--heat:'+n+'"></i>').join('')+' More</span></div>'}
function trend(){const h=state.history.slice(-10).filter(x=>Number.isFinite(Number(x.score)));if(!h.length)return '<div class="chart-empty"><div class="mini-chart"><span></span><span></span><span></span><span></span><span></span></div><strong>No mocks completed yet</strong><small>Your score trend appears after your first mock.</small></div>';const points=h.map((v,i)=>[h.length===1?180:25+i*350/(h.length-1),145-Math.max(0,Math.min(100,Number(v.score)))*1.15]);return '<svg class="chart" viewBox="0 0 400 175" role="img" aria-label="Recent examination scores">'+[0,25,50,75,100].map(y=>'<line x1="25" x2="380" y1="'+(145-y*1.15)+'" y2="'+(145-y*1.15)+'" stroke="var(--border)"/><text x="0" y="'+(149-y*1.15)+'" font-size="10" fill="var(--muted)">'+y+'</text>').join('')+'<polyline fill="none" stroke="var(--blue)" stroke-width="3" points="'+points.map(p=>p.join(',')).join(' ')+'"/>'+points.map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="var(--orange)"><title>'+esc(Number(h[i].score).toFixed(2))+'</title></circle>').join('')+'</svg>'}
function masterySection(){let rows=subjects().map(s=>{let topics=[...new Set(array(s.topics).map(t=>t.sharedKey||s.id+":"+t.id))];let mastered=topics.filter(k=>state.progress[k]?.status==='mastered').length;return {s,total:topics.length,pct:topics.length?Math.round(100*mastered/topics.length):0};});return '<section class="card mastery-section"><div class="section-head"><h2>Subject mastery</h2><span class="chip">Actual learning records</span></div><div class="mastery-grid">'+rows.map(({s,pct})=>'<button class="mastery-row" data-subject="'+esc(s.id)+'"><div><strong>'+esc(s.title)+'</strong><small>'+esc(s.track)+' · '+pct+'%</small></div>'+percentBar(pct)+'</button>').join('')+'</div><div class="data-note"><strong>Historical marks weightage</strong><p>Historical per-subject marks are not populated: paper-by-paper audited marks are required. Official archive is available in Resource Explorer.</p><button class="btn secondary" data-go="resources">Browse verified resources</button></div></section>'}
function dashboard(main){let c=counts(),cs=counts('CS'),da=counts('DA'),due=topicRows().filter(x=>state.progress[x.key]?.nextRevision&&state.progress[x.key].nextRevision<=day());const dueMistakes=state.mistakes.filter(m=>!m.resolved&&(!m.nextRevision||m.nextRevision<=day()));const uniqueDue=[...new Map(due.map(x=>[x.key,x])).values()];let next=topicRows().find(x=>!state.progress[x.key]||state.progress[x.key].status==='not-started');const picks=[['CS','Computer Science','⌘','blue',cs],['DA','Data Science & AI','◈','green',da],['GA','General Aptitude','✦','yellow',counts('GA')],['Overlap','Shared concepts','∞','orange',counts('Overlap')]];
main.innerHTML='<div class="page-head"><div><h1>Study Hub</h1><p>2027 official syllabus baseline · 2028–2030 provisional until released.</p></div><div class="segmented" role="group" aria-label="Target year">'+[2028,2029,2030].map(y=>'<button class="'+(state.year===y?'active':'')+'" data-year="'+y+'">'+y+'</button>').join('')+'</div></div>'+
'<section class="hero"><div class="hero-copy"><span class="hero-kicker">GATE '+state.year+' · CS + DA</span><h2>Ready to learn?</h2><p>'+ (next?'Start with '+esc(next.t.title)+' or explore your next concept.':'Keep your learning momentum with revision and practice.')+'</p><button class="btn primary" id="continue">Continue learning</button> <button class="btn" data-go="studio">‹ › Run code</button></div><img class="hero-art" src="./assets/study.svg" alt="Illustration of learning books, notes and a plant"></section>'+
'<div class="grid grid-2 dashboard-row"><section class="card progress-card"><div class="section-head"><h2>Study progress</h2><span class="chip">Mastery</span></div><div class="progress-overview"><div class="ring" style="--pct:'+c.pct+'%"><div><strong>'+c.pct+'%</strong><small>mastered</small></div></div><div class="progress-detail"><strong>'+c.mastered+' / '+c.total+'</strong><span>Unique concepts mastered</span><strong>'+c.learned+'</strong><span>Concepts started</span><strong>'+(uniqueDue.length+dueMistakes.length)+'</strong><span>Revisions due</span></div></div><div class="track-progress"><div class="row"><span>Computer Science</span><b>'+cs.pct+'%</b></div>'+percentBar(cs.pct)+'<div class="row"><span>Data Science & AI</span><b>'+da.pct+'%</b></div>'+percentBar(da.pct)+'</div></section><section class="card target-card"><h2>GATE '+state.year+'</h2><div class="target-number">85<span>+ marks</span></div><p>Personal target for both papers</p><div class="meter">'+percentBar(c.pct)+'</div><p>'+c.pct+'% of tracked concepts mastered</p><button class="btn secondary" data-go="roadmap">View roadmap</button></section></div>'+
'<div class="section-head"><h2>Explore your subjects</h2><button class="text-btn" data-go="syllabus">Full syllabus</button></div><div class="subject-grid">'+picks.map(([id,title,ic,color,n])=>'<button class="subject-card tint-'+color+'" data-track="'+id+'"><span class="subject-icon">'+ic+'</span><strong>'+title+'</strong><small>'+n.mastered+' / '+n.total+' mastered</small>'+percentBar(n.pct)+'</button>').join('')+'</div>'+
'<div class="grid grid-2 dashboard-row"><section class="card"><div class="section-head"><h2>Study activity</h2></div>'+heatmap()+'</section><section class="card next-card">'+reviewQueue(uniqueDue,dueMistakes)+'<button class="btn secondary" data-go="learning">Open daily revision & learning tools</button></section></div>'+
'<section class="card"><h2>Mock score trend</h2>'+trend()+'<div class="row"><span class="muted">'+state.history.length+' completed examinations</span><button class="btn secondary" data-go="mock">Exam Studio</button></div></section>'+masterySection();
main.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>{state.year=Number(b.dataset.year);save();dashboard(main)});main.querySelector('#continue').onclick=()=>{if(next)state.subject=next.s.id;state.track='All';save();navigate('library')};
main.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>{state.track=b.dataset.track==='GA'?'All':b.dataset.track;if(b.dataset.track==='GA')state.subject='ga';save();navigate(b.dataset.track==='GA'?'library':'syllabus')});bindLocal(main);const learning=main.querySelector('[data-go="learning"]');if(learning&&window.GD_LEARNING)learning.onclick=()=>window.GD_LEARNING.open('revision')
}
function bindLocal(main){main.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>navigate(b.dataset.go));main.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>{GD.openTopic=b.dataset.topicId;state.subject=b.dataset.subject;state.track='All';save();navigate('library')})}
function showStudyPlan(main){
 const today=day();
 const plan=settings=>window.GD_ROADMAP_PLAN(subjects(),state,{
  ...settings,graph:window.GD_PREREQUISITES.graph,
  weights:window.GD_ROADMAP_WEIGHTS(window.PYQ_REFERENCES,settings.track),
  papers:window.PYQ_PAPERS,questions:window.QUESTIONS
 },today);
 function storePlan(settings){
  const result=plan(settings);
  const updated={...settings,weekStart:result.weekStart,weeklyTasks:result.tasks.map(t=>t.id)};
  if(!validStudyPlan(updated)){toast('Check your study plan dates and time estimates.');return false}
  const prior=state.studyPlan;
  if(JSON.stringify(prior)===JSON.stringify(updated))return true;
  state.studyPlan=updated;
  if(save())return true;
  state.studyPlan=prior;
  return false;
 }
 function open(task){
  if(task.kind==='paper')return window.GD_PYQ.openPlannedPaper(task.paperId);
  if(task.kind==='mistake'||task.kind==='practice'){
   const id=task.questionId||task.mistakeId;
   if(window.QUESTIONS.some(q=>q.id===id))return window.openPracticeQuestion(id);
   if(task.kind==='mistake')return navigate('mistakes');
  }
  if(!window.GD_PREREQUISITES.go(task))toast('This topic is currently unavailable.');
 }
 if(state.studyPlan)storePlan(state.studyPlan);
 window.renderRoadmap(main,{today,plan,save:storePlan,open,
  renderMilestones:host=>window.renderRoadmapMilestones(host,{state,save,day,esc,activity,percentBar,validDay})});
}
function personal(main){let bookmarks=state.bookmarks;
main.innerHTML='<div class="page-head"><div><h1>Personal Workspace</h1><p>Keep your own learning notes and saved concepts.</p></div></div><div class="grid grid-2"><section class="card"><h2>Scratchpad</h2><textarea id="scratch" rows="12" placeholder="Write a concept, formula or question you want to remember.">'+esc(state.scratch)+'</textarea><p class="muted">Saved automatically on this browser.</p></section><section class="card"><h2>Bookmarks</h2>'+(bookmarks.length?bookmarks.map((v,i)=>{let key=typeof v==='string'?v:String(v.id||v.questionId||'');const sub=subjects().find(s=>s.id===key.replace('subject:',''));const topic=topicRows().find(x=>x.key===key.replace('topic:',''));const q=array(window.QUESTIONS).find(q=>q.id===key.replace('question:',''));return '<div class="bookmark-row"><button class="text-btn" data-bm="'+i+'">'+esc(sub?.title||topic?.t.title||q?.prompt||key)+'</button><button class="icon-btn" aria-label="Remove bookmark" data-delete="'+i+'">×</button></div>'}).join(''):'<p class="muted">Bookmark a concept or question while studying.</p>')+'</section></div>';
main.querySelector('#scratch').oninput=e=>{state.scratch=e.target.value;save()};main.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{state.bookmarks.splice(Number(b.dataset.delete),1);save();personal(main)});main.querySelectorAll('[data-bm]').forEach(b=>b.onclick=()=>{const v=bookmarks[Number(b.dataset.bm)],k=typeof v==='string'?v:String(v.id||v.questionId);let sub=subjects().find(s=>s.id===k.replace('subject:',''));let topic=topicRows().find(x=>x.key===k.replace('topic:',''));if(sub||topic){state.subject=(sub||topic.s).id;state.track='All';save();navigate('library')}else navigate('practice')})
}
function download(data,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
// Keep the local schema at v1. The v2 export envelope can carry opt-in Studio files.
const studioKey=/^gd\.(?:code\.(?:C|Python)(?:\.[\w-]+)?(?:\.input)?|checked\.v1\.(?:C|Python)\.[\w-]+)$/
function makeBackup(includeStudio){
 let study=state
 try{study=mergedStudy()}catch{} // Export local edits even when storage is inaccessible.
 const backup={version:2,app:'gate-devudu',study:{...study,mockDraft:null}}
 if(includeStudio){
  backup.studio={}
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i)
   if(studioKey.test(key))backup.studio[key]=localStorage.getItem(key)
  }
 }
 return backup
}
function readBackup(raw){
 if(!obj(raw))throw Error('Expected a GATE Helper backup.')
 if(raw.version===1)raw={version:2,app:'gate-devudu',study:raw}
 if(raw.version!==2||raw.app!=='gate-devudu')throw Error('Unsupported backup format or version.')
 const data=raw.study
 if(!obj(data)||data.version!==1||!obj(data.progress)||!obj(data.notes)||!Array.isArray(data.history)||!Array.isArray(data.bookmarks))throw Error('Missing study records.')
 // Reject bad scalar and date values up front. normalize() would otherwise repair them silently
 // and a confirmed restore could replace good data with defaults.
 const bad=k=>{throw Error('Invalid '+k+' value.')}
 if(Object.hasOwn(data,'scratch')&&typeof data.scratch!=='string')bad('scratch')
 if(Object.hasOwn(data,'theme')&&!['light','dark'].includes(data.theme))bad('theme')
 if(Object.hasOwn(data,'year')&&![2028,2029,2030].includes(data.year))bad('year')
 if(Object.hasOwn(data,'track')&&!['All','CS','DA','Overlap'].includes(data.track))bad('track')
 if(Object.hasOwn(data,'subject')&&data.subject!==null&&typeof data.subject!=='string')bad('subject')
 for(const m of data.mistakes??[])if(obj(m)&&m.nextRevision!==undefined&&!validDay(m.nextRevision))throw Error('Invalid mistakes records.')
 for(const v of Object.values(data.progress))if(obj(v)){
  // Study Library clears both dates when a topic is reset.
  // Older unscheduled records can omit the counter and the last review date.
  const unreviewed=(v.revisionCount===undefined || v.revisionCount===0) && v.lastRevised==null
  const reset=v.nextRevision===null && (v.status==='not-started' ||
    (unreviewed && v.status!=='needs-revision'))
  if(!reset && v.nextRevision!==undefined && !validDay(v.nextRevision))throw Error('Invalid progress records.')
  if(v.lastRevised!==undefined&&v.lastRevised!==null&&!validDay(v.lastRevised))throw Error('Invalid progress records.')
 }
 if(data.studyPlan!=null&&!validStudyPlan(data.studyPlan))bad('study plan')
 const candidate=normalize(data)
 if(data.pyqSheet!=null&&!candidate.pyqSheet)bad('PYQ answer sheet')
 if(Object.hasOwn(data,'pyqAttempts')&&(!Array.isArray(data.pyqAttempts)||data.pyqAttempts.length!==candidate.pyqAttempts.length))bad('PYQ attempt history')
 candidate.mockDraft=null
 for(const key of Object.keys(candidate)){
  if(!Object.hasOwn(data,key))continue
  const value=candidate[key]
  if(Array.isArray(value)?!Array.isArray(data[key])||data[key].length!==value.length:
    obj(value)&&(!obj(data[key])||Object.keys(data[key]).length!==Object.keys(value).length)){
   throw Error('Invalid '+key+' records.')
  }
 }
 if(raw.studio!==undefined&&!obj(raw.studio))throw Error('Invalid Studio data.')
 const entries=Object.entries(raw.studio||{})
 for(const [key,value] of entries){
  if(!studioKey.test(key)||typeof value!=='string'||(key.startsWith('gd.checked.')&&value!=='1'))throw Error('Invalid Studio entry.')
 }
 return {candidate,entries}
}
function restoreBackup(candidate,entries){
 // Write study data last. Restore changed Studio keys in reverse order on a failed write.
 const undo=[]
 try{
  for(const [key,value] of entries){
   const prior=localStorage.getItem(key)
   localStorage.setItem(key,value)
   undo.push([key,prior])
  }
  localStorage.setItem(KEY,JSON.stringify(candidate))
 }catch(error){
  let incomplete=false
  for(const [key,previous] of undo.reverse()){
   try{if(previous===null)localStorage.removeItem(key);else localStorage.setItem(key,previous)}
   catch{incomplete=true}
  }
  throw Error(incomplete?'Storage error. Check Studio drafts before continuing.':'Storage unavailable or full. Previous records retained.')
 }
 Object.keys(state).forEach(k=>delete state[k])
 Object.assign(state,candidate)
 baseline=JSON.stringify(state)
 storageProblem=''
 loadQuestions()
}
function previewBackup(main,raw,out){
 const {candidate,entries}=readBackup(raw)
 out.innerHTML='<div class="import-preview"><strong>Backup preview</strong><p>'+Object.keys(candidate.progress).length+' topic records, '+candidate.history.length+' exams, '+candidate.bookmarks.length+' bookmarks, '+candidate.pyqs.length+' tracked questions, '+(candidate.pyqAttempts.length+(candidate.pyqSheet?1:0))+' saved PYQ attempts. Replaces study data and closes active exams.</p>'+
  (entries.length?'<label><input type="checkbox" id="restore-studio"> Restore '+entries.length+' Studio entries. Replaces matching drafts, input and checks. Other entries stay.</label>':'')+
  '<button class="btn primary" id="restore">Confirm replace</button></div>'
 out.querySelector('#restore').onclick=()=>{
  const include=entries.length&&out.querySelector('#restore-studio').checked
  if(!confirm('Replace study progress'+(include?' and matching Studio entries':'')+' with this backup?'))return
  try{restoreBackup(candidate,include?entries:[])}
  catch(error){out.textContent=error.message;return}
  applyTheme();updateStreak();settings(main);toast('Backup restored.')
 }
}
function settings(main){main.innerHTML='<div class="page-head"><div><h1>Settings & backup</h1><p>Manage your local data, theme and target year.</p></div></div><div class="grid grid-2"><section class="card"><h2>Appearance</h2><div class="segmented"><button id="light" class="'+(state.theme==='light'?'active':'')+'">☀ Playful Studio</button><button id="dark" class="'+(state.theme==='dark'?'active':'')+'">☾ Playful Night</button></div><h3>Preparation year</h3><div class="segmented">'+[2028,2029,2030].map(y=>'<button data-year="'+y+'" class="'+(state.year===y?'active':'')+'">'+y+'</button>').join('')+'</div><p>Learn once. Keep the same study progress across target years.</p></section><section class="card"><h2>Backup & restore</h2><p>Your learning records stay in this browser. Export regularly, especially before moving to another device.</p><label class="field"><input type="checkbox" id="include-studio"> Include Studio drafts, standard input and completed checks</label><p class="muted">Move this plain JSON file manually between devices. Keep it private. It does not sync automatically.</p><button class="btn primary" id="export">Export JSON backup</button><label class="field">Import backup<input type="file" id="import" accept=".json,application/json"></label><div id="preview"></div><p class="muted">Browser storage is not encrypted by this application. Do not store confidential information.</p></section><section class="card"><h2>Import original practice questions</h2><p>Add your own questions using the same data schema. Validated records are merged without duplicate IDs.</p><button class="btn secondary" id="template">Download question template</button><label class="field">Question JSON file<input id="questions-import" type="file" accept=".json,application/json"></label><p id="question-status" role="status"></p></section><section class="card"><h2>Reset local data</h2><p>This deletes your saved progress, notes, mock history, links and preferences from this browser.</p><button class="btn danger" id="reset">Reset workspace</button></section></div>';
main.querySelector('#light').onclick=()=>{state.theme='light';applyTheme();save();settings(main)};main.querySelector('#dark').onclick=()=>{state.theme='dark';applyTheme();save();settings(main)};main.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>{state.year=Number(b.dataset.year);save();settings(main)});
main.querySelector('#export').onclick=()=>{
 try{download(makeBackup(main.querySelector('#include-studio').checked),'GATE_Helper_Backup_'+day()+'.json')}
 catch{toast('Backup could not be created. Check browser storage.')}
};
main.querySelector('#template').onclick=()=>download([{id:'my-example-001',track:'DA',subject:'da-la',difficulty:'Foundation',type:'NAT',marks:1,prompt:'What is the rank of a 2×2 identity matrix?',answer:2,tolerance:0,explanation:'Both rows are linearly independent, so rank = 2.',source:'User-imported'}],'GATE_Helper_Question_Template.json');
main.querySelector('#import').onchange=async e=>{
 const picker=e.target,file=picker.files[0],out=main.querySelector('#preview')
 out.textContent=''
 if(!file)return
 try{
  if(file.size>32*1024*1024)throw Error('Backup exceeds 32 MB.')
  const raw=JSON.parse(await file.text())
  if(file===picker.files[0])previewBackup(main,raw,out)
 }catch(err){if(file===picker.files[0])out.textContent='Import rejected: '+err.message}
};
main.querySelector('#questions-import').onchange=async e=>{const file=e.target.files[0],out=main.querySelector('#question-status');if(!file)return;try{if(file.size>5*1024*1024)throw Error('Question file exceeds 5 MB.');const data=JSON.parse(await file.text());if(!Array.isArray(data)||!data.length||!data.every(validQuestion))throw Error('Invalid question schema. Use the example template.');const known=new Set(window.QUESTIONS.map(q=>q.id));let added=0;for(const q of data)if(!known.has(q.id)){state.customQuestions.push({...q,source:'User-imported'});known.add(q.id);added++}loadQuestions();save();out.textContent=added+' new questions imported. '+(data.length-added)+' duplicates skipped.'}catch(err){out.textContent=err.message}};
main.querySelector('#reset').onclick=()=>{if(confirm('Delete all local learning records? Export a backup first.')){Object.assign(state,defaults());loadQuestions();save(true);applyTheme();updateStreak();settings(main);toast('Workspace reset.')}};
}
const nav=document.getElementById('nav');nav.innerHTML=pages.map(([id,title,icon])=>'<button class="nav-btn" data-page="'+id+'"><span aria-hidden="true">'+icon+'</span>'+title+'</button>').join('');
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page));
document.getElementById('menu').onclick=()=>document.getElementById('shell').classList.toggle('nav-open');
document.getElementById('theme').onclick=()=>{state.theme=state.theme==='light'?'dark':'light';applyTheme();save()};
const dlg=document.getElementById('command'),inp=document.getElementById('command-input'),results=document.getElementById('search-results');
function search(){const q=inp.value.trim().toLowerCase(),items=[];
for(const [p,name] of pages)if(!q||name.toLowerCase().includes(q))items.push({label:name,sub:'Workspace',page:p});
if(q){for(const s of subjects()){if(s.title.toLowerCase().includes(q))items.push({label:s.title,sub:s.track+' subject',page:'library',subject:s.id});for(const t of array(s.topics))if((t.title+' '+t.summary).toLowerCase().includes(q))items.push({label:t.title,sub:s.title,page:'library',subject:s.id})}for(const r of array(window.RESOURCES))if((r.name+' '+r.description).toLowerCase().includes(q))items.push({label:r.name,sub:'Resource',page:'resources'});for(const v of array(window.QUESTIONS))if(v.prompt.toLowerCase().includes(q))items.push({label:v.prompt,sub:v.retired?'Archived practice question':'Practice question',page:'practice'})}
const found=items.slice(0,25);results.innerHTML=found.length?found.map((i,n)=>'<button class="search-result" data-result="'+n+'"><strong>'+esc(i.label)+'</strong><small>'+esc(i.sub)+'</small></button>').join(''):'<p class="muted">No matches.</p>';results.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{const i=found[Number(b.dataset.result)];if(i.subject){state.subject=i.subject;state.track='All';save()}dlg.close();navigate(i.page)})}
function openSearch(){dlg.showModal();inp.value='';search();inp.focus()}
document.getElementById('search-open').onclick=openSearch;document.getElementById('search-close').onclick=()=>dlg.close();inp.oninput=search;document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dlg.open)dlg.close();else openSearch()}});
window.addEventListener('hashchange',()=>render(location.hash.slice(1)));
loadQuestions();applyTheme();render(location.hash.slice(1)||'dashboard');if(storageProblem)toast(storageProblem);
if('serviceWorker'in navigator&&location.protocol!=='file:'){
 const sw=navigator.serviceWorker
 let controlled=!!sw.controller
 sw.addEventListener('controllerchange',()=>{
   if(!sw.controller)return
   if(!controlled){controlled=true;return}
   document.getElementById('update-ready').hidden=false
   document.getElementById('toast').classList.add('show')
   document.getElementById('reload-update').onclick=()=>location.reload()
 })
 sw.register('./service-worker.js').catch(()=>{})
}
})();
