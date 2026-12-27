// Static lesson renderer. No storage side effects, no HTML supplied by lesson data.
(() => {
const render=(subject,topic)=>{
 const lessons=(window.deepLessons||[]).filter(l=>l.id.startsWith(subject+'/'+topic+'/'));
 if(!lessons.length)return '';
 const e=window.GD.escape;
 const para=t=>'<p>'+e(t)+'</p>';
 const list=(items,tag='ol')=>'<'+tag+'>'+items.map(t=>'<li>'+e(t)+'</li>').join('')+'</'+tag+'>';
 const disclosure=(title,content)=>'<details class="concept-disclosure"'+(title==='Understand the concept'?' open':'')+'><summary>'+e(title)+'</summary>'+content+'</details>';
 function diagram(l){
  if(l.id==='cs-math/sets/sets')return '<svg class="concept-figure" viewBox="0 0 320 170" role="img" aria-label="Venn diagram: A only 1 and 2, intersection 3, B only 4"><circle cx="125" cy="90" r="67" fill="var(--blue-soft)" stroke="var(--blue-ink)" stroke-width="2"/><circle cx="195" cy="90" r="67" fill="var(--orange-soft)" fill-opacity=".55" stroke="var(--orange-ink)" stroke-width="2"/><g fill="var(--text)" text-anchor="middle" font-size="17"><text x="93" y="18">A</text><text x="227" y="18">B</text><text x="102" y="83">1</text><text x="102" y="108">2</text><text x="160" y="95">3</text><text x="218" y="95">4</text></g></svg>';
  if(l.id==='cs-math/sets/functions')return '<svg class="concept-figure" viewBox="0 0 320 160" role="img" aria-label="Mapping a and b to u, c to v, w has no preimage"><g fill="none" stroke="var(--muted)" stroke-width="2"><path d="M80 44 L233 44 l-9 -4 m9 4 l-9 4 M80 88 L233 44 l-10 0 m10 0 l-7 7 M80 132 L233 88 l-10 0 m10 0 l-7 7"/></g><g fill="var(--text)" font-size="16" text-anchor="middle"><text x="59" y="18">Domain</text><text x="255" y="18">Codomain</text><text x="60" y="49">a</text><text x="60" y="93">b</text><text x="60" y="137">c</text><text x="255" y="49">u</text><text x="255" y="93">v</text><text x="255" y="137">w</text></g></svg>';
  return '';
 }
 function visual(l){
  const v=l.visual;
  return '<figure class="concept-visual"><figcaption>'+e(v.caption)+'</figcaption>'+diagram(l)+'<div class="concept-table-scroll" role="region" aria-label="'+e(l.title+' example table')+'" tabindex="0"><table><thead><tr>'+v.headers.map(h=>'<th scope="col">'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+v.rows.map((r,i)=>'<tr'+(v.focus===i?' class="concept-focus"':'')+'><th scope="row">'+e(r[0])+'</th>'+r.slice(1).map(cell=>'<td>'+e(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></figure>';
 }
 return '<section class="concept-lessons" aria-label="Detailed learning lessons for '+e(lessons[0].title)+'"><h4>Learn step by step</h4>'+lessons.map(l=>
  '<details class="concept-lesson" data-concept-id="'+e(l.id)+'"><summary>'+e(l.title)+'</summary><p class="concept-goal"><strong>Learning goal</strong> '+e(l.goal)+'</p><p><strong>Predict before reading</strong> '+e(l.predict)+'</p>'+disclosure('Understand the concept',para(l.idea)+'<h5>How and why it works</h5>'+list(l.reasoning))+visual(l)+'<h5>Worked example</h5>'+para(l.worked.question)+disclosure('Show the reasoning',list(l.worked.steps))+'<div class="study-trap"><strong>Common mistake</strong>'+para(l.mistake)+'</div><h5>Check your understanding</h5>'+l.practice.map(([q,a])=>'<div class="concept-practice">'+para(q)+disclosure('Check answer',para(a))+'</div>').join('')+'<h5>Revision</h5>'+para(l.revision)+'<small class="muted">Reference: '+e(l.source)+'. Original examples. Draft pending independent educational review.</small></details>'
 ).join('')+'</section>';
};
window.renderConceptLessons=render;
window.renderFormulaLesson=(subject,topic)=>{
 const f=window.formulaLessons?.[subject+'/'+topic];
 if(!f)return '';
 const e=window.GD.escape;
 return '<details class="formula-lesson" data-formula-topic="'+e(subject+'/'+topic)+'" open><summary>Formulas and GATE-style worked question</summary><h4>Key formulas</h4>'+
 f.formulas.map(([formula,meaning])=>'<div class="formula-line">'+e(formula)+'</div><p>'+e(meaning)+'</p>').join('')+
 '<h4>'+e(f.type)+' original practice</h4><p>'+e(f.question)+'</p><details class="concept-disclosure"><summary>How to solve this question</summary><ol>'+f.steps.map(step=>'<li>'+e(step)+'</li>').join('')+'</ol><p><strong>Answer</strong> '+e(f.answer)+'</p><p><strong>Common exam trap</strong> '+e(f.trap)+'</p></details><small class="muted">Original GATE-style illustration, not a verified previous-year question. Formula revision aid; full lesson coverage and independent review remain pending.</small></details>';
};
})();
