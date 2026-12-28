function writeStudioValue(key,value,warning){
 try{localStorage.setItem(key,value);return true}
 catch{if(warning)GD.toast(warning);return false}
}
window.openLesson=function(term,language){
 const lesson=lessons.find(l=>l.id===term)||lessons.find(l=>(l.id+' '+l.title).toLowerCase().includes(term.toLowerCase()))
 if(lesson)writeStudioValue('gd.lesson',lesson.id,'Could not save the lesson selection.')
 if(language==='C'||language==='Python')writeStudioValue('gd.language',language,'Could not save the language selection.')
 GD.navigate('studio')
}
window.studio=function(main){
const examples={C:`#include <stdio.h>
int main(void) {
    int a[] = {7, 3, 9, 2, 5};
    int sum = 0;
    ARRAY(a, 5);
    for (int i = 0; i < 5; i++) {
        TRACE(i);
        sum += a[i];
        TRACE(sum);
    }
    printf("%d\\n", sum);
    return 0;
}`,Python:`a = [7, 3, 9, 2, 5]
total = 0
for i in range(len(a)):
    total += a[i]
print(total)`}
main.innerHTML=`<div class="page-head"><div><h1>Coding Studio</h1><p>Choose a concept and step through its example in C or Python. Run uses your input. Check all tests the saved examples without changing your input.</p></div><select id="lesson" aria-label="Algorithm"></select></div>
<div id="labProgress"></div><section class="guide card"></section>
<div class="coding"><section class="card"><div class="tools"><select aria-label="Language"><option>C</option><option>Python</option></select><button class="btn" id="sample">Reset</button><button class="btn" id="download">Save file</button><button class="btn" id="run">▶ Run</button><button class="btn" id="checkAll">Check all</button></div>
<div id="saveWarning" role="status"></div>
<div class="sourceBox"><div id="numbers" aria-hidden="true"></div><textarea wrap="off" aria-describedby="editorKeys" spellcheck="false" autocapitalize="off" aria-label="Source code" id="src"></textarea></div><small id="editorKeys">Tab indents · Shift+Tab outdents · Esc then Tab leaves the editor</small>
<label>Standard input<textarea rows="2" id="stdin"></textarea></label><small id="help"></small></section>
<div><section class="card"><h2>Console</h2><p id="check" aria-live="polite" style="white-space:pre-wrap;overflow-wrap:anywhere"></p><pre aria-live="polite" id="consoleOut"></pre><button class="btn" id="retryPython" hidden>Retry</button></section>
<section class="card"><h2>Execution replay</h2><p id="step"></p><pre id="current"></pre><p id="explainStep"></p><div id="variables"></div><fieldset disabled><input aria-label="Execution step" type="range" min="0" value="0"><div class="tools"><button class="btn">Back</button><button class="btn">Play</button><button class="btn">Next</button><select aria-label="Replay speed"><option>1×</option><option>2×</option><option>4×</option></select></div></fieldset></section></div></div><details class="studio-demo card"><summary>Visual Lab · Simulated demonstrations</summary><div id="studioLab"></div></details>`
const $=s=>main.querySelector(s),lang=$('.coding select'),src=$('#src'),run=$('#run'),out=$('#consoleOut'),fs=$('fieldset'),slider=$('fieldset input'),[back,play,next]=fs.querySelectorAll('button')
const checkAll=$('#checkAll'),status=$('#check')
const checkedKey=l=>'gd.checked.v1.'+lang.value+'.'+l.id
let worker,timer,clock,frames=[],lines=[],key
function pause(){clearInterval(clock);play.textContent='Play'}
function stop(){pause();clearTimeout(timer);worker?.terminate();worker=null;checkAll.disabled=false;run.textContent='▶ Run'}
const retry=$('#retryPython')
retry.onclick=()=>run.click()
const numbers=$('#numbers')
function numberLines(){
 numbers.textContent=src.value.split('\n').map((_,i)=>i+1).join('\n')
 numbers.scrollTop=src.scrollTop
}
src.onscroll=()=>{numbers.scrollTop=src.scrollTop}
function clear(){$('#explainStep').textContent='';src.style.removeProperty('--replay');stop();retry.hidden=true;fs.disabled=true;$('#check').textContent='';out.textContent='Ready';$('#variables').replaceChildren();$('#current').textContent='';$('#step').textContent='Run to see up to 400 steps.'}
const picker=$('#lesson'),esc=GD.escape
let lesson,closeLab
const demo=$('.studio-demo')
demo.ontoggle=()=>{
 if(!demo.open){closeLab?.();return}
 if(!closeLab)closeLab=window.renderVisualLab($('#studioLab'),lesson?.id)
}
for(const l of lessons)picker.add(new Option(l.group+' · '+l.title,l.id))
picker.add(new Option('Personal scratchpad','custom'))
picker.value=localStorage.getItem('gd.lesson')||lessons[0].id
if(!picker.value)picker.selectedIndex=0
lang.value=localStorage.getItem('gd.language')||'C'
function progress(){
let count=0
for(const [i,l] of lessons.entries()){
 const ok=localStorage.getItem(checkedKey(l))==='1'
 if(ok)count++
 picker.options[i].textContent=(ok?'✓ ':'')+(i+1)+'. '+l.group+' · '+l.title
}
$('#labProgress').innerHTML='<progress max="'+lessons.length+'" value="'+count+'" aria-label="Lessons with all cases matched"></progress> '+lang.value+' · '+count+' of '+lessons.length+' lessons checked successfully · Recommended order from 1 to '+lessons.length
}
const saveWarning=$('#saveWarning')
let codeUnsaved=false,inputUnsaved=false
function showSaveWarning(){
 const message=[
   codeUnsaved?'Code not saved. Use Save file before leaving.':'',
   inputUnsaved?'Standard input not saved. Copy it separately before leaving.':''
 ].filter(Boolean).join(' ')
 if(saveWarning.textContent!==message)saveWarning.textContent=message
}
function load(){
if(closeLab){closeLab.destroy?.();closeLab();closeLab=null;$('#studioLab').replaceChildren();demo.open=false}
codeUnsaved=inputUnsaved=false
showSaveWarning()
progress()
clear()
lesson=lessons.find(l=>l.id===picker.value)
writeStudioValue('gd.lesson',picker.value,'Could not save the lesson selection.')
writeStudioValue('gd.language',lang.value,'Could not save the language selection.')
key='gd.code.'+lang.value+(lesson?'.'+lesson.id:'')
src.value=localStorage.getItem(key)??(lesson||examples)[lang.value]
numberLines()
$('#stdin').value=localStorage.getItem(key+'.input')??lesson?.input??''
$('.guide').hidden=!lesson
checkAll.hidden=!lesson
if(lesson){
 const l=lesson
 const hints=[l.steps[0],l.steps.slice(1,-1).join(' '),l.steps.at(-1)+' Watch for · '+l.trap]
 checkAll.textContent='Check all ('+l.tests.length+')'
 $('.guide').innerHTML=`<div><h2>${esc(l.title)}</h2><p>${esc(l.idea)}</p><div class="metrics"><span>Time · ${esc(l.time)}</span><span>Space · ${esc(l.space)}</span></div></div><div><button class="btn" id="hint">Show hint 1 of 3</button><ol id="hintSteps" aria-live="polite"></ol></div><details><summary>Compare reference programs</summary><div class="coding"><div>C<pre></pre></div><div>Python<pre></pre></div></div></details>`
 if(window.mountLessonWalk){
  const box=document.createElement('details'),walk=document.createElement('div')
  box.className='lesson-walk'
  box.innerHTML='<summary>Step-by-step walkthrough</summary>'
  box.append(walk)
  $('.guide details').before(box)
  window.mountLessonWalk(walk,l,lang.value)
 }
 const teaching=window.studioTeaching?.[l.id]
 if(teaching){
   const [c,py,why,predict,answer]=teaching
   const test=l.tests[1]
   const statement=(lang,n)=>'<strong>'+lang+' · '+n+'</strong><code>'+esc(l[lang].split('\n')[n-1].trim())+'</code>'
   $('.guide').insertAdjacentHTML('beforeend',`
    <details class="studio-concept"><summary>Why it works · Compare C and Python</summary>
    <p>${esc(why)}</p><ol>${l.steps.map(step=>'<li>'+esc(step)+'</li>').join('')}</ol>
    <p>Same idea in the reference programs</p>${statement('C',c)}${statement('Python',py)}
    <p><strong>Common mistake</strong> · ${esc(l.trap)}</p></details>
    <details class="studio-concept"><summary>Predict before running · ${esc(predict)}</summary>
    <details><summary>Show answer</summary><p>${esc(answer)}</p></details>
    <p>Practice on paper. What will the reference program print for this input? Explain your answer.</p>
    <code>${esc(test.input)}</code><details><summary>Check my prediction</summary><code>${esc(test.expected)}</code></details></details>`)
 }
 let level=0
 const hint=$('#hint')
 hint.onclick=()=>{
   if(level>=hints.length)return
   const item=document.createElement('li')
   item.textContent=hints[level++]
   $('#hintSteps').append(item)
   hint.disabled=level===hints.length
   hint.textContent=hint.disabled?'All hints shown':'Show hint '+(level+1)+' of 3'
 }
 $('.guide pre').textContent=l.C
 main.querySelectorAll('.guide pre')[1].textContent=l.Python
}
$('#help').textContent=lang.value==='C'?'TinyCC · WebAssembly. Use TRACE(x); for an integer or ARRAY(a, n); for n integer elements. Use valid bounds. Limited stdio, stdlib, math, string, stdbool, stdint, limits and ctype support.':'Python · Pyodide downloads on run. Only run trusted code. Replay shows locals before each line and at function return.'}
picker.onchange=lang.onchange=load;load()
$('#download').onclick=()=>{
const a=document.createElement('a')
a.href=URL.createObjectURL(new Blob([lang.value==='C'?'#ifndef TRACE\n#define TRACE(x) ((void)0)\n#define ARRAY(a,n) ((void)0)\n#endif\n':'',src.value],{type:'text/plain'}))
a.download=picker.value+(lang.value==='C'?'.c':'.py');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
src.oninput=()=>{clear();numberLines();codeUnsaved=!writeStudioValue(key,src.value);showSaveWarning()}
$('#stdin').oninput=()=>{clear();inputUnsaved=!writeStudioValue(key+'.input',$('#stdin').value);showSaveWarning()}
$('#sample').onclick=()=>{if(confirm('Restore the example code and input?')){localStorage.removeItem(key);localStorage.removeItem(key+'.input');load()}}
// Compare actual snapshots only. C checkpoints may retain earlier values.
function explainStep(f,previous){
 const changes=[]
 for(const [name,value] of Object.entries(f.vars)){
   const prior=previous?.vars[name]
   if(Array.isArray(value)){
     const j=value.findIndex((v,j)=>JSON.stringify(v)!==JSON.stringify(prior?.[j]))
     if(Array.isArray(prior)&&prior.length!==value.length)changes.push(name+' length '+prior.length+' → '+value.length)
     if(j>=0&&Array.isArray(prior))changes.push(name+'['+j+'] '+JSON.stringify(prior[j]??'—')+' → '+JSON.stringify(value[j]))
     else if(!Array.isArray(prior))changes.push(name+' has '+value.length+' recorded entries')
   }else if(prior!==value)changes.push(name+(prior===undefined?' = '+JSON.stringify(value):' '+JSON.stringify(prior)+' → '+JSON.stringify(value)))
 }
 const python=lang.value==='Python'
 const label=python?(f.event==='return'?'Returning from this call':'Before this line runs'):'C · last recorded values only'
 const note=window.studioTeaching?.[lesson?.id]
 const reference=note&&src.value===lesson[lang.value]
 const watched=reference&&(python?f.line===note[1]&&f.event==='line':f.line===window.studioCheckpoints[lesson.id])
 let context=''
 if(watched){
   const v=f.vars
   const n=python?note[1]:note[0]
   const statement=lines[n-1].trim()
   context=' Line '+n+' · '+statement+' — '+note[2]
   if(lesson.id==='sum'&&Array.isArray(v.a)&&Number.isInteger(v.i)&&Number.isFinite(v.total)){
     const x=v.a[v.i],before=python?v.total:v.total-x
     context=' Line '+n+' · '+statement+' uses a['+v.i+'] = '+x+'. '+before+' + ('+x+') = '+(before+x)+'.'
   }
   if(lesson.id==='linear'&&Array.isArray(v.a)&&Number.isInteger(v.i)){
     context=' Line '+n+' compares a['+v.i+'] = '+v.a[v.i]+' with the target. An equal value ends the search. Otherwise advance one position.'
   }
 }
 return label+'. '+(changes.slice(0,3).join(' · ')||'No new values in this snapshot.')+context
}
function show(i){
i=Math.max(0,Math.min(i,frames.length-1));slider.value=i
const f=frames[i];back.disabled=i===0;next.disabled=i===frames.length-1;if(next.disabled)pause()
$('#step').textContent='Step '+(i+1)+' / '+frames.length+' · Line '+f.line+' · '+(f.stack?.join(' → ')||f.function||'C checkpoint')
$('#explainStep').textContent=explainStep(f,frames[i-1])
$('#current').textContent=lines[f.line-1]||''
src.style.setProperty('--replay',((f.line-1)*24+12)+'px')
const start=lines.slice(0,f.line-1).reduce((n,l)=>n+l.length+1,0)
if(document.activeElement!==src)src.setSelectionRange(start,start+(lines[f.line-1]||'').length)
src.scrollTop=Math.max(0,(f.line-1)*parseFloat(getComputedStyle(src).lineHeight)-src.clientHeight/2)
const box=$('#variables');box.replaceChildren()
for(const [name,v] of Object.entries(f.vars)){
if(Array.isArray(v)&&v.length>1&&v.length<=32&&v.every(Number.isFinite)){
 const chart=document.createElement('div');chart.className='tracebars';chart.setAttribute('aria-hidden','true')
 const hi=Math.max(0,...v),lo=Math.min(0,...v),range=hi-lo||1
 v.forEach((x,j)=>{const bar=document.createElement('i');bar.title=name+'['+j+'] = '+x
 bar.style.height=Math.max(2,Math.abs(x)/range*100)+'%'
 bar.style.bottom=(Math.min(x,0)-lo)/range*100+'%'
 if(x<0)bar.style.background='var(--red)'
 if(i&&frames[i-1].vars[name]?.[j]!==x)bar.style.background='var(--orange)'
 chart.append(bar)})
 box.append(chart)
}
let row=document.createElement('div');row.className='cells';row.textContent=name
for(const [j,x] of (Array.isArray(v)?v:[v]).entries()){let b=document.createElement('b');b.textContent=JSON.stringify(x)
const prior=frames[i-1]?.vars[name]
if(i&&JSON.stringify(Array.isArray(v)?prior?.[j]:prior)!==JSON.stringify(x)){b.className='changed';b.title='Changed this step'}
if(Array.isArray(v)){let k=document.createElement('small');k.textContent='['+j+']';b.append(k)}row.append(b)}box.append(row)}
let log=document.createElement('pre');log.textContent='Output so far  '+(f.output||'—');box.append(log)}
slider.oninput=()=>{pause();show(+slider.value)}
back.onclick=()=>{pause();show(+slider.value-1)}
next.onclick=()=>{pause();show(+slider.value+1)}
play.onclick=()=>{if(play.textContent==='Pause')return pause();if(next.disabled)show(0);play.textContent='Pause';clock=setInterval(()=>show(+slider.value+1),900/parseInt($('fieldset select').value))}
function mismatch(test,output){
 const expected=test.expected.trim().split('\n'),actual=output.trim().split('\n')
 const index=Array.from({length:Math.max(expected.length,actual.length)},(_,i)=>i)
   .find(i=>expected[i]!==actual[i])
 if(index===undefined)return ''
 const display=line=>line===undefined?'(missing line)':JSON.stringify(line.slice(0,200))+(line.length>200?'…':'')
 const want=expected[index],got=actual[index]
 const reason=got===undefined?'Missing output line. Check when the program exits.':
   want===undefined?'Extra output line. Check for debug prints or prompts.':
   want.trim().split(/\s+/).join(' ')===got.trim().split(/\s+/).join(' ')?'The values match. Check spaces between them.':
   'Check your logic. '+(window.studioTeaching?.[lesson?.id]?.[5]||lesson?.trap||'Trace the first different value.')
 return 'Line '+(index+1)+' differs\nExpected  '+display(expected[index])+'\nActual  '+display(actual[index])+'\n'+reason
}
function execute(all){
 if(worker){stop();status.textContent='';out.textContent='Stopped';return}
 if(all&&!lesson)return
 clear()
 const code=src.value
 lines=code.split('\n')
 const input=$('#stdin').value
 const tests=all?lesson.tests:[{input}]
 retry.onclick=()=>execute(all)
 function failed(reason){
   stop()
   const python=lang.value==='Python'
   retry.hidden=!python
   out.textContent=python ? (reason==='timeout'?'Stopped after 60 seconds. ':'')+'Check your Python program and internet connection, then select Retry.' : reason==='timeout'?'Stopped after 60 seconds.':reason||'Runtime could not load.'
 }
 function start(i){
   if(!main.contains(src))return
   const test=tests[i],label='Case '+(i+1)+' of '+tests.length
   run.textContent='Stop'
   checkAll.disabled=true
   out.textContent='Loading '+lang.value+'…'
   if(all)status.textContent=label
   try{
     const current=lang.value==='C'?new Worker('./js/c-worker.mjs',{type:'module'}):new Worker('./js/python-worker.js')
     worker=current
     current.onmessage=({data:d})=>{
       if(worker!==current)return
       stop()
       if(!main.contains(src))return
       retry.hidden=!d.retry
       out.textContent=[d.output,d.error].filter(Boolean).join('\n')||'Finished without output'
       if(all){
         const diff=d.error?'Execution failed':mismatch(test,d.output)
         if(diff)status.textContent=label+' · Input '+JSON.stringify(test.input)+'\n'+diff
         else if(i+1<tests.length){start(i+1);return}
         else{
           status.textContent='✓ All '+tests.length+' cases matched. Showing the last case for input '+JSON.stringify(test.input)
           writeStudioValue(checkedKey(lesson),'1','Tests passed, but lesson progress could not be saved.')
           progress()
           GD.recordActivity()
         }
       }else if(lesson&&!d.error&&input===lesson.input){
         status.textContent=mismatch(lesson,d.output)||'✓ Sample output matches · Use Check all to record progress.'
       }
       replay(d)
     }
     current.onerror=e=>{
       if(worker!==current)return
       failed(e.message)
     }
     timer=setTimeout(()=>failed('timeout'),60000)
     current.postMessage({code,input:test.input})
   }catch(e){failed(e.message)}
 }
 start(0)
}
run.onclick=()=>execute(false)
checkAll.onclick=()=>execute(true)
function replay(d){
const diagnostic=lang.value==='C' && d.error.match(/^\/?main\.c:(\d+): error:/m)
if(diagnostic && src.value===lines.join('\n')){
  const index=Number(diagnostic[1])-1
  if(index>=0 && index<lines.length){
    const start=lines.slice(0,index).join('\n').length+(index?1:0)
    src.focus()
    src.setSelectionRange(start,start+lines[index].length)
  }
}
frames=d.frames;if(frames.length){fs.disabled=false;slider.max=frames.length-1;show(0)}else $('#step').textContent='No steps captured.'}
let escapeTab=false
src.onblur=()=>{escapeTab=false}
src.onkeydown=e=>{
 if(e.key==='Escape'){escapeTab=true;return}
 if(e.key==='Shift')return
 const leave=escapeTab
 escapeTab=false
 if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();run.click();return}
 if(leave||e.key!=='Tab'||e.ctrlKey||e.altKey||e.metaKey)return
 e.preventDefault()
 const a=src.selectionStart,b=src.selectionEnd,text=src.value
 if(a===b&&!e.shiftKey)src.setRangeText('    ',a,b,'end')
 else{
   const first=text.slice(0,a).lastIndexOf('\n')+1
   const last=text.indexOf('\n',b>a?b-1:b)
   const end=last<0?text.length:last
   const rows=text.slice(first,end).split('\n')
   const changed=rows.map(row=>e.shiftKey?row.replace(/^(?: {1,4}|\t)/,''):'    '+row)
   const replacement=changed.join('\n')
   const start=Math.max(first,a+changed[0].length-rows[0].length)
   src.setRangeText(replacement,first,end)
   src.setSelectionRange(start,Math.max(start,b+replacement.length-(end-first)))
 }
 src.dispatchEvent(new Event('input',{bubbles:true}))
}
window.addEventListener('hashchange',stop,{once:true})
}
