// Paper-specific syllabus objectives resolve to existing teaching resources.
// No added storage, network access or general-purpose evaluator.
(() => {
 'use strict';
 const escape = x => window.GD.escape(String(x ?? ''));
 const entries = () => window.GATE_DEPTH_OBJECTIVES || [];
 function target(row) {
   if (!row) return null;
   const subject=window.SYLLABUS?.find(s=>s.id===row.subject), topic=subject?.topics.find(t=>t.id===row.topic);
   if(!subject||!topic)return null;
   if(row.chapter) {
     const course=window.programmingTopicLessons?.(row.subject,row.topic)?.find(l=>l.id===row.lesson);
     const index=course?.chapters.findIndex(c=>c.title===row.chapter);
     if(Number.isInteger(index)&&index>=0)return {subject:row.subject,topic:row.topic,course:row.lesson,chapter:index};
   } else if(window.deepLessons?.some(l=>l.id===row.lesson)) {
     return {subject:row.subject,topic:row.topic,concept:row.lesson};
   }
   return null;
 }
 const casesFor=l=>l.exploration?.cases?.length?l.exploration.cases:[{label:'Worked example',question:l.worked.question,steps:l.worked.steps,answer:''}];
 function exercise(l) {
   const cases=casesFor(l);
   return '<section class="depth-exercise" data-depth-exercise="'+escape(l.id)+'"><h5>Try the reasoning yourself</h5><p>'+escape(l.exploration?.prompt||'Predict the result before revealing each step of the worked example.')+'</p>'+
     (cases.length>1?'<label class="study-label">Choose an input or situation<select data-depth-case>'+cases.map((c,i)=>'<option value="'+i+'">'+escape(c.label)+'</option>').join('')+'</select></label>':'')+
     '<div data-depth-question class="depth-question"></div><div class="depth-exercise-actions"><button type="button" class="study-action" data-depth-prev>Previous step</button><button type="button" class="study-action depth-next" data-depth-next>Reveal next step</button><button type="button" class="study-action" data-depth-reset>Reset</button></div><p class="depth-step-count" data-depth-progress role="status" aria-live="polite"></p><ol class="depth-steps" data-depth-steps></ol><p data-depth-answer hidden></p></section>';
 }
 function bindExercises(root) {
   root.querySelectorAll('[data-depth-exercise]').forEach(el=>{
     if(el.dataset.depthBound)return;
     const l=window.deepLessons.find(l=>l.id===el.dataset.depthExercise);if(!l)return;
     el.dataset.depthBound='true';
     const cases=casesFor(l),picker=el.querySelector('[data-depth-case]'),question=el.querySelector('[data-depth-question]'),steps=el.querySelector('[data-depth-steps]'),progress=el.querySelector('[data-depth-progress]'),answer=el.querySelector('[data-depth-answer]'),prev=el.querySelector('[data-depth-prev]'),next=el.querySelector('[data-depth-next]');
     let caseIndex=0,index=0;
     function draw(){
       const c=cases[caseIndex];question.textContent=c.question;
       steps.replaceChildren(...c.steps.slice(0,index).map((step,i)=>{const li=document.createElement('li');li.textContent=step;if(i===index-1)li.setAttribute('aria-current','step');return li}));
       prev.disabled=index===0;next.disabled=index===c.steps.length;
       progress.textContent=index+' of '+c.steps.length+' steps revealed';
       answer.hidden=index!==c.steps.length||!c.answer;answer.textContent=c.answer?'Answer: '+c.answer:'';
     }
     picker?.addEventListener('change',()=>{caseIndex=Number(picker.value);index=0;draw()});
     prev.addEventListener('click',()=>{index=Math.max(0,index-1);draw()});
     next.addEventListener('click',()=>{index=Math.min(cases[caseIndex].steps.length,index+1);draw()});
     el.querySelector('[data-depth-reset]').addEventListener('click',()=>{index=0;draw()});
     draw();
   });
 }
 function mount(root,row,{onBack,onExperiment}={}) {
   const ref=target(row),subject=window.SYLLABUS.find(s=>s.id===row.subject),topic=subject?.topics.find(t=>t.id===row.topic);
   const labs=window.GD_VISUAL?.forTopic(row.subject,row.topic)||[];
   root.innerHTML='<article class="depth-reader"><header class="depth-header"><div class="depth-breadcrumb">'+escape(row.paper+' / '+(subject?.title||row.subject)+' / '+(topic?.title||row.topic))+'</div><h2 tabindex="-1">'+escape(row.objective)+'</h2><p>'+escape('Official syllabus: '+row.phrase)+'</p><div class="depth-header-actions"><button type="button" class="vl-btn" data-depth-back>Back to experiment</button>'+(ref?'<button type="button" class="vl-btn" data-depth-library>Open in Study Library</button>':'')+'</div></header>'+
   '<div class="depth-reader-body">'+(ref?.concept?window.renderConceptLessons(row.subject,row.topic,ref.concept):ref?.course?window.renderProgrammingTopic(row.subject,row.topic):'<div class="study-trap"><strong>Lesson gap</strong><p>'+escape(row.gap||'A dedicated explanation is not yet available.')+'</p></div>')+
   (labs.length?'<section class="depth-related"><h3>Explore related simulations</h3><p>These experiments illustrate the parent topic; they do not necessarily cover this exact objective.</p><div class="depth-related-actions">'+labs.map(r=>'<button type="button" class="vl-btn" data-depth-lab="'+escape(r.lab)+'">'+escape(window.GD_VISUAL.simulations.find(s=>s.id===r.lab)?.title||r.lab)+'</button>').join('')+'</div></section>':'')+'</div></article>';
   root.querySelector('[data-depth-back]').onclick=()=>onBack?.();
   const lib=root.querySelector('[data-depth-library]');if(lib)lib.onclick=()=>window.GD_PREREQUISITES.go(ref);
   root.querySelectorAll('[data-depth-lab]').forEach(b=>b.onclick=()=>onExperiment?.(row.subject,row.topic,b.dataset.depthLab));
   window.bindProgrammingTopic?.(root);
   if(ref?.course)window.openProgrammingChapter?.(root,{course:ref.course,index:ref.chapter});
   window.GD_PREREQUISITES?.bind(root);window.GD_REPORT?.bind(root);window.GD_LEARNING?.bindExplain(root);bindExercises(root);
   const heading=root.querySelector('.depth-header h2');heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});
 }
 window.GD_DEPTH={entries,target,exercise,bindExercises,mount};
})();
