// The Study Library reads one chapter at a time. No new persisted state or interpreter.
(() => {
  'use strict';
  const courses=()=>[...(window.csProgrammingLessons||[]),...(window.csAlgorithmLessons||[]),...(window.daProgrammingLessons||[]),...(window.csHardwareLessons||[]),...(window.csTheoryLessons||[]),...(window.csSystemsLessons||[]),...(window.csNetworkLessons||[]),...(window.gaLessons||[]),...(window.daDatabaseLessons||[]),...(window.daMachineLearningLessons||[]),...(window.daArtificialIntelligenceLessons||[])];
  const topicLessons=(subject,topic)=>courses().filter(l=>l.id.startsWith(subject+'/'+topic+'/'));
  const esc=x=>window.GD.escape(String(x??''));
  const paragraphs=items=>items.map(x=>'<p>'+esc(x)+'</p>').join('');
  const list=items=>'<ol>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>';
  const reveal=(title,body)=>'<details class="course-reveal"><summary>'+esc(title)+'</summary>'+body+'</details>';
  const chapterList=(subject,topic)=>topicLessons(subject,topic).flatMap(l=>l.chapters.map((c,i)=>({l,c,i})));
  window.programmingTopicLessons=topicLessons;
  window.programmingTopicSearch=(subject,topic)=>topicLessons(subject,topic).flatMap(l=>[l.title,l.goal,...l.chapters.map(c=>c.title)]).join(' ');
  function trace(t,title){
    if(!t)return '';
    return '<div class="course-trace-controls"><button type="button" class="study-action" data-trace-back disabled>Back</button><span data-trace-status aria-live="polite">Step 1 of '+t.rows.length+'</span><button type="button" class="study-action" data-trace-next '+(t.rows.length===1?'disabled':'')+'>Next step</button></div><div class="concept-table-scroll course-trace" role="region" tabindex="0" aria-label="'+esc(title+' dry run')+'"><table><thead><tr>'+t.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map((r,n)=>'<tr'+(n===0?' class="concept-focus" aria-current="step"':'')+'>'+r.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  function chapter(entry){
    const {l,c}=entry,q=c.exam,code=c.code;
    const links=(c.studio||l.studio||[]).map(id=>window.lessons?.find(x=>x.id===id)).filter(Boolean);
    const language=code?.language||(l.id.startsWith('da-')?'Python':'C');
    const [subject,topic]=l.id.split('/'),chapterId=l.id+'/chapter/'+entry.i;
    const prereq=window.GD_PREREQUISITES?.markup(window.GD_PREREQUISITES.chapterRefs(l,entry.i))||'';
    const report=window.GD_REPORT?.button(window.GD_REPORT.forTopic(subject,topic,'chapter',chapterId,c.title),'Report chapter issue')||'';
    const diagram=window.renderLessonDiagram(c.diagram);
    const diagramReport=diagram?(window.GD_REPORT?.button(window.GD_REPORT.forTopic(subject,topic,'diagram',chapterId+'/diagram',c.diagram?.caption||c.title),'Report diagram issue')||''):'';
    return '<article class="course-chapter"><header class="course-head"><p class="course-context">'+esc(l.title)+'</p><h5 tabindex="-1" data-chapter-heading>'+esc(c.title)+'</h5><p>'+esc(l.goal)+'</p>'+(l.prerequisites?.length?'<p class="muted course-prerequisite"><strong>Prerequisites:</strong> '+esc(l.prerequisites.join(' · '))+'</p>':'')+'</header>'+prereq+report+
      '<section class="course-section"><h6>Understand the concept</h6>'+paragraphs(c.explanation)+'</section>'+
      '<section class="course-section"><h6>How it works</h6>'+list(c.steps)+diagram+diagramReport+'<h6>Dry run</h6>'+trace(c.trace,c.title)+'</section>'+
      (c.formulas?.length?'<section class="course-section"><h6>Formulas and why they work</h6>'+c.formulas.map(f=>'<div class="formula-line">'+esc(f.expression)+'</div><p>'+esc(f.meaning)+'</p>').join('')+'</section>':'')+
      (code?'<section class="course-section"><div class="course-code-header"><h6>'+esc(language)+' implementation</h6><button type="button" class="study-action" data-course-copy>Copy code</button></div><p class="muted">Complete example. Predict the output before revealing it.</p><pre class="course-code" role="region" aria-label="'+esc(c.title+' source code')+'" tabindex="0"><code>'+esc(code.source)+'</code></pre>'+reveal('Expected output','<pre class="course-output" tabindex="0" role="region" aria-label="'+esc(c.title+' expected output')+'">'+esc(code.output)+'</pre>')+'</section>':'')+
      '<section class="course-section"><h6>'+(code?'Efficiency and correctness':'Key properties and assumptions')+'</h6><p>'+esc(c.complexity)+'</p></section>'+
      (links.length?'<section class="course-section course-studio"><h6>Try it in Coding Studio</h6><p>Open a related runnable lesson with step controls. Your existing drafts stay saved.</p><div class="library-tools">'+links.map(x=>'<button class="study-action" type="button" data-course-studio="'+esc(x.id)+'">'+esc(x.title)+' · '+esc(language)+'</button>').join('')+'</div></section>':'')+
      '<section class="course-section course-exam"><h6>GATE-style worked question</h6><p class="course-type">'+esc(q.type)+' · original practice</p><p>'+esc(q.question)+'</p>'+reveal('Show step-by-step solution',list(q.steps)+'<p><strong>Answer:</strong> '+esc(q.answer)+'</p><div class="study-trap"><strong>Exam trap</strong><p>'+esc(q.trap)+'</p></div>')+'</section>'+
      '<section class="course-section"><h6>Practice independently</h6>'+c.practice.map(([prompt,answer])=>'<div class="course-practice"><p>'+esc(prompt)+'</p>'+reveal('Check answer','<p>'+esc(answer)+'</p>')+'</div>').join('')+'</section>'+
      (window.GD_LEARNING?.explainMarkup(l.id.split('/')[0],l.id.split('/')[1],l.id+'/'+entry.i,c.title,[...c.steps,c.complexity,c.exam.trap])||'')+
      '<footer class="course-source"><small>References: '+esc(l.source)+'. Original examples; independent educational review pending.</small></footer></article>';
  }
  window.renderProgrammingTopic=(subject,topic)=>{
    const items=chapterList(subject,topic);if(!items.length)return '';
    return '<section class="course-reader" data-course-subject="'+esc(subject)+'" data-course-topic="'+esc(topic)+'"><h4>Learn step by step</h4><div class="course-toolbar"><label class="study-label">Choose a chapter<select data-course-select>'+items.map(({l,c},i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join('')+'</select></label><span class="course-count" aria-live="polite" data-course-count>1 / '+items.length+'</span></div><div data-course-content>'+chapter(items[0])+'</div><div class="course-pager"><button type="button" class="study-action" data-course-prev disabled>← Previous</button><button type="button" class="study-action" data-course-next '+(items.length===1?'disabled':'')+'>Next chapter →</button></div></section>';
  };
  window.bindProgrammingTopic=root=>{
    const reader=root.querySelector('.course-reader');if(!reader)return;
    const items=chapterList(reader.dataset.courseSubject,reader.dataset.courseTopic);
    const picker=reader.querySelector('[data-course-select]'),content=reader.querySelector('[data-course-content]');
    const previous=reader.querySelector('[data-course-prev]'),next=reader.querySelector('[data-course-next]');
    let index=0;
    function bindChapter(){
      window.GD_LEARNING?.bindExplain(content);
      window.GD_PREREQUISITES?.bind(content);
      window.GD_REPORT?.bind(content);
      const {l,c}=items[index];const language=c.code?.language||(l.id.startsWith('da-')?'Python':'C');
      const copy=content.querySelector('[data-course-copy]');
      if(copy)copy.addEventListener('click',async()=>{
        try{await navigator.clipboard.writeText(c.code.source);window.GD.toast('Code copied.');}
        catch{window.GD.toast('Copy unavailable. Select the code and copy it manually.');}
      });
      content.querySelectorAll('[data-course-studio]').forEach(b=>b.onclick=()=>window.openLesson(b.dataset.courseStudio,language));
      const traceRows=[...content.querySelectorAll('.course-trace tbody tr')],back=content.querySelector('[data-trace-back]'),forward=content.querySelector('[data-trace-next]');
      let step=0;
      function showTrace(i){
        if(i<0||i>=traceRows.length)return;
        step=i;
        traceRows.forEach((row,j)=>{row.classList.toggle('concept-focus',j===step);if(j===step)row.setAttribute('aria-current','step');else row.removeAttribute('aria-current');});
        back.disabled=step===0;forward.disabled=step===traceRows.length-1;
        content.querySelector('[data-trace-status]').textContent='Step '+(step+1)+' of '+traceRows.length;
      }
      if(back&&forward){back.onclick=()=>showTrace(step-1);forward.onclick=()=>showTrace(step+1);}

    }
    function go(i,focus){
      if(!Number.isInteger(i)||i<0||i>=items.length)return;
      index=i;picker.value=String(i);reader.querySelector('[data-course-count]').textContent=(i+1)+' / '+items.length;
      content.innerHTML=chapter(items[i]);previous.disabled=i===0;next.disabled=i===items.length-1;bindChapter();
      if(focus){const heading=content.querySelector('[data-chapter-heading]');heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});}
    }
    picker.addEventListener('change',()=>go(Number(picker.value),true));
    previous.addEventListener('click',()=>go(index-1,true));
    next.addEventListener('click',()=>go(index+1,true));
    bindChapter();
  };
  window.openProgrammingChapter=(root,target)=>{
    if(!target)return false;
    const reader=root.querySelector('.course-reader');if(!reader)return false;
    const items=chapterList(reader.dataset.courseSubject,reader.dataset.courseTopic);
    const index=items.findIndex(({l,i})=>l.id===target.course&&i===target.index);if(index<0)return false;
    const picker=reader.querySelector('[data-course-select]');
    picker.value=String(index);picker.dispatchEvent(new Event('change'));return true;
  };
  window.programmingPrintMarkup=(subject,topic)=>chapterList(subject,topic).map(chapter).join('');
})();
