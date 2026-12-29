// Static lesson renderer. No storage side effects, no HTML supplied by lesson data.
(() => {
 function dataDiagram(d){
  const e=window.GD.escape;
  if(!d)return '';
  const round=n=>Math.round(Number(n)*100)/100;
  const safeNum=n=>Number.isFinite(Number(n))?round(n):0;
  const label=(x,y,t,attrs='')=>'<text x="'+safeNum(x)+'" y="'+safeNum(y)+'" '+attrs+'>'+e(t)+'</text>';
  const box=(x,y,w,h)=>'<rect x="'+safeNum(x)+'" y="'+safeNum(y)+'" width="'+safeNum(w)+'" height="'+safeNum(h)+'" rx="6" class="concept-shape"/>';
  const line=(x1,y1,x2,y2,cls='concept-edge')=>'<line x1="'+safeNum(x1)+'" y1="'+safeNum(y1)+'" x2="'+safeNum(x2)+'" y2="'+safeNum(y2)+'" class="'+cls+'"/>';
  const wrap=(t,max=21)=>{
   const words=String(t).split(/\s+/),a=[];let s='';
   for(const word of words){if(s&&s.length+word.length+1>max){a.push(s);s=word}else s+=(s?' ':'')+word}
   if(s)a.push(s);return a.slice(0,4);
  };
  let body='',height=200,viewBox=null;
  if(d.kind==='graph'&&Array.isArray(d.nodes)&&Array.isArray(d.edges)){
   viewBox='-20 -20 360 240';
   const nodes=new Map(d.nodes.map(n=>[n.id,n]));
   const radius=n=>Math.max(15,String(n.label).length*3.3+5);
   const edgeRadius=(n,dx,dy,len)=>1/Math.hypot(dx/len/radius(n),dy/len/15);
   body=d.edges.map(edge=>{
    const a=nodes.get(edge.from),b=nodes.get(edge.to);if(!a||!b)return '';
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
    if(!len)return '<circle cx="'+safeNum(a.x+16)+'" cy="'+safeNum(a.y-17)+'" r="13" class="concept-edge" fill="none"/>';
    const ar=edgeRadius(a,dx,dy,len),br=edgeRadius(b,dx,dy,len);
    const x1=a.x+dx/len*ar,y1=a.y+dy/len*ar,x2=b.x-dx/len*br,y2=b.y-dy/len*br;
    return line(x1,y1,x2,y2)+(edge.directed||d.directed?'<path d="M '+safeNum(x2)+' '+safeNum(y2)+' l '+safeNum(-dx/len*8+dy/len*4)+' '+safeNum(-dy/len*8-dx/len*4)+' m '+safeNum(dx/len*8-dy/len*4)+' '+safeNum(dy/len*8+dx/len*4)+' l '+safeNum(-dx/len*8-dy/len*4)+' '+safeNum(-dy/len*8+dx/len*4)+'" class="concept-edge" fill="none"/>':'')+(edge.label!==undefined?label((a.x+b.x)/2,(a.y+b.y)/2-5,edge.label,'class="concept-edge-label"'):'');
   }).join('');
   for(const n of d.nodes)body+='<ellipse cx="'+safeNum(n.x)+'" cy="'+safeNum(n.y)+'" rx="'+safeNum(radius(n))+'" ry="15" class="concept-shape"/>'+label(n.x,n.y+4,n.label,'class="concept-graph-label"');
  }else if(d.kind==='flow'&&Array.isArray(d.labels)&&d.labels.length){
   const blocks=d.labels.map(x=>wrap(x,35)),sizes=blocks.map(x=>Math.max(35,x.length*15+16));
   height=12+sizes.reduce((a,b)=>a+b,0)+(sizes.length-1)*25;let y=6;
   for(let i=0;i<blocks.length;i++){
    body+=box(15,y,290,sizes[i])+blocks[i].map((x,j)=>label(160,y+(sizes[i]-blocks[i].length*15)/2+j*15+11,x)).join('');
    y+=sizes[i];if(i<blocks.length-1){body+=line(160,y,160,y+22)+'<path d="M155 '+(y+15)+' L160 '+(y+22)+' L165 '+(y+15)+'" class="concept-edge" fill="none"/>';y+=25}
   }
  }else if(d.kind==='bars'&&Array.isArray(d.values)&&d.values.length&&d.values.length===d.labels?.length){
   const vals=d.values.map(Number);if(vals.some(v=>!Number.isFinite(v)))return '';
   const min=Math.min(0,...vals),max=Math.max(0,...vals),range=max-min||1;
   const y=v=>160-(v-min)/range*122,zero=y(0),w=270/vals.length;
   body=line(35,zero,307,zero)+line(35,27,35,160)+label(31,zero+4,'0','text-anchor="end"');
   vals.forEach((v,i)=>{const x=35+(i+.5)*w;body+='<rect x="'+safeNum(x-w*.3)+'" y="'+safeNum(Math.min(y(v),zero))+'" width="'+safeNum(w*.6)+'" height="'+safeNum(Math.max(1,Math.abs(y(v)-zero)))+'" class="concept-shape"/>'+label(x,v>=0?y(v)-5:y(v)+13,String(v))+wrap(d.labels[i],Math.max(5,Math.floor(w/7))).map((t,j)=>label(x,175+j*12,t,'font-size="10"')).join('')});
   height=225;
  }else if(d.kind==='plot'&&Array.isArray(d.points)&&d.points.length){
   const points=d.points.filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite));if(!points.length)return '';
   const num=a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite);
   const marks=(Array.isArray(d.marks)?d.marks:[]).filter(m=>num(m.at)),guides=(Array.isArray(d.guides)?d.guides:[]).filter(g=>num(g.from)&&num(g.to));
   const all=[...points,...marks.map(m=>m.at),...guides.flatMap(g=>[g.from,g.to])],xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),xmin=Math.min(0,...xs),xmax=Math.max(0,...xs),ymin=Math.min(0,...ys),ymax=Math.max(0,...ys);
   const x=v=>42+(v-xmin)/(xmax-xmin||1)*254,y=v=>166-(v-ymin)/(ymax-ymin||1)*137;
   body=line(42,y(0),300,y(0))+(d.yAxis===false?'':line(x(0),26,x(0),166));
   for(let i=0;i<=4;i++){const xv=xmin+(xmax-xmin)*i/4,yv=ymin+(ymax-ymin)*i/4;body+=line(x(xv),166,x(xv),170)+label(x(xv),181,round(xv),'font-size="10"');if(d.yAxis!==false)body+=line(38,y(yv),42,y(yv))+label(34,y(yv)+4,round(yv),'text-anchor="end" font-size="10"')}
   for(const g of guides)body+=line(x(g.from[0]),y(g.from[1]),x(g.to[0]),y(g.to[1]),g.solid?'concept-curve':'concept-guide');
   if(d.connect!==false)body+='<polyline points="'+points.map(p=>safeNum(x(p[0]))+','+safeNum(y(p[1]))).join(' ')+'" fill="none" class="concept-curve"/>'+points.map(p=>'<circle cx="'+safeNum(x(p[0]))+'" cy="'+safeNum(y(p[1]))+'" r="3" class="concept-point"/>').join('');
   for(const m of marks){const cx=x(m.at[0]),cy=y(m.at[1]);body+='<circle cx="'+safeNum(cx)+'" cy="'+safeNum(cy)+'" r="4.5" class="'+(m.hollow?'concept-shape':'concept-point')+'"/>'+(m.text?label(cx,cy+(m.below?15:-9),m.text,'class="concept-graph-label"'):'')}
   body+=label(300,195,d.xLabel||'x','text-anchor="end"')+(d.yAxis===false?'':label(40,15,d.yLabel||'y'));height=205;
  }
  if(!body)return '';
  return '<div class="concept-illustration"><svg class="concept-figure generated-diagram" viewBox="'+(viewBox||'0 0 320 '+height)+'" role="img" aria-label="'+e(d.caption)+'" text-anchor="middle">'+body+'</svg><p class="muted">'+e(d.caption)+'</p></div>';
 }

 window.renderLessonDiagram=dataDiagram;
const render=(subject,topic,exactId)=>{
 const lessons=(window.deepLessons||[]).filter(l=>l.id.startsWith(subject+'/'+topic+'/')&&(!exactId||l.id===exactId));
 if(!lessons.length)return '';
 const e=window.GD.escape;
 const para=t=>'<p>'+e(t)+'</p>';
 const list=(items,tag='ol')=>'<'+tag+'>'+items.map(t=>'<li>'+e(t)+'</li>').join('')+'</'+tag+'>';
 const disclosure=(title,content)=>'<details class="concept-disclosure"'+(title==='Understand the concept'?' open':'')+'><summary>'+e(title)+'</summary>'+content+'</details>';

 function diagram(l){
  if(l.id==='cs-math/sets/sets')return '<svg class="concept-figure" viewBox="0 0 320 170" role="img" aria-label="Venn diagram: A only 1 and 2, intersection 3, B only 4"><circle cx="125" cy="90" r="67" fill="var(--blue-soft)" stroke="var(--blue-ink)" stroke-width="2"/><circle cx="195" cy="90" r="67" fill="var(--orange-soft)" fill-opacity=".55" stroke="var(--orange-ink)" stroke-width="2"/><g fill="var(--text)" text-anchor="middle" font-size="17"><text x="93" y="18">A</text><text x="227" y="18">B</text><text x="102" y="83">1</text><text x="102" y="108">2</text><text x="160" y="95">3</text><text x="218" y="95">4</text></g></svg>';
  if(l.id==='cs-math/sets/functions')return '<svg class="concept-figure" viewBox="0 0 320 160" role="img" aria-label="Mapping a and b to u, c to v, w has no preimage"><g fill="none" stroke="var(--muted)" stroke-width="2"><path d="M80 44 L233 44 l-9 -4 m9 4 l-9 4 M80 88 L233 44 l-10 0 m10 0 l-7 7 M80 132 L233 88 l-10 0 m10 0 l-7 7"/></g><g fill="var(--text)" font-size="16" text-anchor="middle"><text x="59" y="18">Domain</text><text x="255" y="18">Codomain</text><text x="60" y="49">a</text><text x="60" y="93">b</text><text x="60" y="137">c</text><text x="255" y="49">u</text><text x="255" y="93">v</text><text x="255" y="137">w</text></g></svg>';
  return dataDiagram(l.diagram);
 }
 function formulas(l){
  if(!l.formulas?.length)return '';
  return '<h5>Formulas and why they work</h5>'+l.formulas.map(f=>'<div class="formula-line">'+e(f.expression)+'</div>'+para(f.meaning)).join('');
 }
 function exam(l){
  if(!l.exam)return '';
  const q=l.exam;
  return '<h5>How GATE may ask this concept</h5><p><strong>'+e(q.type)+' · original example</strong></p>'+para(q.skill)+para(q.question)+disclosure('Solve the exam-style question',list(q.steps)+'<p><strong>Answer</strong> '+e(q.answer)+'</p><p><strong>Exam trap</strong> '+e(q.trap)+'</p>');
 }
 function visual(l){
  const v=l.visual;
  const diagrams=[diagram(l),...(l.extraDiagrams||[]).map(dataDiagram)];
  const diagramMarkup=diagrams.map((html,index)=>html?html+(window.GD_REPORT?.button(window.GD_REPORT.forTopic(subject,topic,'diagram',l.id+'/diagram/'+index,index===0?(l.diagram?.caption||v.caption):(l.extraDiagrams[index-1]?.caption||l.title)),'Report diagram issue')||''):'').join('');
  return '<figure class="concept-visual"><figcaption>'+e(v.caption)+'</figcaption>'+diagramMarkup+'<div class="concept-table-scroll" role="region" aria-label="'+e(l.title+' example table')+'" tabindex="0"><table><thead><tr>'+v.headers.map(h=>'<th scope="col">'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+v.rows.map((r,i)=>'<tr'+(v.focus===i?' class="concept-focus"':'')+'><th scope="row">'+e(r[0])+'</th>'+r.slice(1).map(cell=>'<td>'+e(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></figure>';
 }
 return '<section class="concept-lessons" aria-label="Detailed learning lessons for '+e(lessons[0].title)+'"><h4>Learn step by step</h4>'+(lessons.length>1?'<label class="study-label">Choose subtopic<select data-concept-choice><option value="">Select…</option>'+lessons.map(l=>'<option value="'+e(l.id)+'">'+e(l.title)+'</option>').join('')+'</select></label>':'')+lessons.map(l=>
  '<details class="concept-lesson" data-concept-id="'+e(l.id)+'"'+(exactId?' open':'')+'><summary>'+e(l.title)+'</summary>'+(window.GD_PREREQUISITES?.markup(window.GD_PREREQUISITES.conceptRefs(l.id))||'')+(window.GD_REPORT?.button(window.GD_REPORT.forTopic(subject,topic,'lesson',l.id,l.title),'Report lesson issue')||'')+'<p class="concept-goal"><strong>Learning goal</strong> '+e(l.goal)+'</p><p><strong>Predict before reading</strong> '+e(l.predict)+'</p>'+disclosure('Understand the concept',para(l.idea)+'<h5>How and why it works</h5>'+list(l.reasoning))+formulas(l)+visual(l)+'<h5>Worked example</h5>'+para(l.worked.question)+disclosure('Show the reasoning',list(l.worked.steps))+(window.GD_DEPTH?.exercise(l)||'')+exam(l)+'<div class="study-trap"><strong>Common mistake</strong>'+para(l.mistake)+'</div><h5>Check your understanding</h5>'+l.practice.map(([q,a])=>'<div class="concept-practice">'+para(q)+disclosure('Check answer',para(a))+'</div>').join('')+(window.GD_LEARNING?.explainMarkup(subject,topic,l.id,l.title,[l.idea,...l.reasoning,l.mistake])||'')+'<h5>Revision</h5>'+para(l.revision)+'<small class="muted">Reference: '+e(l.source)+'. Original examples. Draft pending independent educational review.</small></details>'
 ).join('')+'</section>';
};
window.renderConceptLessons=render;
window.renderFormulaLesson=(subject,topic)=>{
 const f=window.formulaLessons?.[subject+'/'+topic];
 if(!f)return '';
 const e=window.GD.escape;
 return '<details class="formula-lesson" data-formula-topic="'+e(subject+'/'+topic)+'" open><summary>Formulas and GATE-style worked question</summary>'+(window.GD_REPORT?.button(window.GD_REPORT.forTopic(subject,topic,'formula',subject+'/'+topic+'/formulas','Formula revision aid'),'Report formula issue')||'')+'<h4>Key formulas</h4>'+
 f.formulas.map(([formula,meaning])=>'<div class="formula-line">'+e(formula)+'</div><p>'+e(meaning)+'</p>').join('')+
 '<h4>'+e(f.type)+' original practice</h4><p>'+e(f.question)+'</p><details class="concept-disclosure"><summary>How to solve this question</summary><ol>'+f.steps.map(step=>'<li>'+e(step)+'</li>').join('')+'</ol><p><strong>Answer</strong> '+e(f.answer)+'</p><p><strong>Common exam trap</strong> '+e(f.trap)+'</p></details><small class="muted">Original GATE-style illustration, not a verified previous-year question. Formula revision aid; full lesson coverage and independent review remain pending.</small></details>';
};
})();
