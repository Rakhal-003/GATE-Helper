/* GATE Helper — study library and syllabus atlas. No third-party dependencies. */
(() => {
  "use strict";
  const D = () => window.GD;
  const all = () => Array.isArray(window.SYLLABUS) ? window.SYLLABUS : [];
  const esc = x => String(x ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const arr = x => Array.isArray(x) ? x : [];
  const states = [["not-started","Not started"],["learning","Learning"],["practiced","Practiced"],["needs-revision","Needs revision"],["mastered","Mastered"]];
  const statusLabels = Object.fromEntries(states);
  const confidenceLabels = {red:"Low",amber:"Medium",green:"High"};
  const keyOf = t => t.sharedKey || ((all().find(s=>arr(s.topics).includes(t))?.id||"topic")+":"+t.id);
  const today = () => {const d = new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
  const dateAfter = n => {const d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
  const getState = () => {
    const s = D().state;
    s.progress ||= {}; s.notes ||= {}; s.updates ||= {}; s.bookmarks ||= [];
    return s;
  };
  const getProgress = t => getState().progress[keyOf(t)] || {};
  const isShared = t => !!t.sharedKey;
  const sharedAcross = t => {
    if (!t.sharedKey) return false;
    const trackSet = new Set(all().filter(s => arr(s.topics).some(p => p.sharedKey === t.sharedKey)).map(s => s.track));
    return trackSet.has("CS") && trackSet.has("DA");
  };
  const matchesTrack = (subject, track) => track === "All" || subject.track === track ||
    ((track === "CS" || track === "DA") && subject.track === "GA") ||
    (track === "Overlap" && (subject.track === "GA" || arr(subject.topics).some(sharedAcross)));
  const matchesQuery = (subject, q) => {
    const needle=q.trim().toLowerCase();
    return !needle || (subject.title+" "+subject.description+" "+arr(subject.topics).map(t=>t.title+" "+t.summary).join(" ")).toLowerCase().includes(needle);
  };
  function metrics(subject, onlyShared=false) {
    const topics = arr(subject.topics).filter(t => !onlyShared || subject.track === "GA" || sharedAcross(t));
    const distinct = [...new Map(topics.map(t => [keyOf(t),t])).values()];
    let complete=0, mastered=0, due=0;
    distinct.forEach(t=>{
      const p=getProgress(t);
      if(["practiced","mastered"].includes(p.status)) complete++;
      if(p.status==="mastered") mastered++;
      if(p.nextRevision && p.nextRevision <= today()) due++;
    });
    return {total:distinct.length,complete,mastered,due,pct:distinct.length?Math.round(100*complete/distinct.length):0};
  }
  function badge(subject) {
    return '<span class="study-badge '+(subject.track==='CS'?'study-blue':subject.track==='DA'?'study-green':'study-yellow')+'">'+esc(subject.track==="GA"?"General Aptitude":subject.track)+'</span>';
  }
  function iconMark(subject) {return ({"CS":"⌘","DA":"∑","GA":"✦"})[subject.track] || "•";}
  function bookmarkKey(type, id) {return type+":"+id;}
  function bookmarked(type,id) {return getState().bookmarks.includes(bookmarkKey(type,id))}
  function toggleBookmark(type,id) {
    const s = getState(), k = bookmarkKey(type,id);
    if(s.bookmarks.includes(k)) s.bookmarks=s.bookmarks.filter(x=>x!==k);
    else s.bookmarks.push(k);
    D().save(); D().toast(bookmarked(type,id)?"Saved to bookmarks":"Removed bookmark");
    return bookmarked(type,id);
  }
  function openLibrary(subjectId) {
    const s=getState(); s.subject=subjectId; D().save(); D().navigate("library");
  }
  function practiceTopicMatch(subjectId,t) {
    if(!t) return "";
    const normalize=x=>String(x||"").toLowerCase().trim();
    const bank=arr(window.QUESTIONS).filter(q=>!q.retired&&q.subject===subjectId);
    const q=bank.find(q=>q.topicId===t.id) || bank.find(q=>q.topic&&(normalize(q.topic)===normalize(t.title)||normalize(q.topic)===normalize(t.id)));
    return q?(q.topic||q.title||"Other"):"";
  }
  function openPractice(subject,topic) {
    const s=getState();s.subject=subject.id;s.practiceTopic=practiceTopicMatch(subject.id,topic);
    if(subject.track==="CS"||subject.track==="DA")s.track=subject.track;else s.track="All";
    D().save();D().navigate("practice");
  }
  function record() { if (typeof D().recordActivity==="function") D().recordActivity(); }
  function updateTopic(t, patch) {
    const s=getState(), k=keyOf(t);
    s.progress[k]={status:"not-started",...s.progress[k],...patch};
    D().save();
  }
  function revise(t) {
    const prev=getProgress(t);
    if(prev.lastRevised===today()&&prev.nextRevision>today())return D().toast("Already reviewed today.")
    const next=D().nextReview(prev);
    updateTopic(t,{status:prev.status==="mastered"?"mastered":"practiced",...next});
    record(); D().toast("Revised today · next review "+next.nextRevision);
  }
  function options(values, selected) {
    return values.map(([value,label])=>'<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(label)+'</option>').join("");
  }
  function progressBar(m) {
    return '<div class="study-progress" role="progressbar" aria-valuenow="'+m.pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="Practiced or mastered topics"><span style="width:'+m.pct+'%"></span></div>';
  }
  function cards(subjects, onlyShared=false) {
    return subjects.map(s=>{
      const m=metrics(s,onlyShared);
      const shared = arr(s.topics).filter(sharedAcross).length;
      return '<button class="atlas-subject atlas-'+esc(s.track.toLowerCase())+'" data-open-subject="'+esc(s.id)+'"><div class="atlas-subject-top"><span class="atlas-subject-icon" aria-hidden="true">'+iconMark(s)+'</span>'+badge(s)+'</div><strong>'+esc(s.title)+'</strong><p>'+esc(s.description || "")+'</p>'+progressBar(m)+'<div class="atlas-subject-bottom"><span>'+m.complete+' / '+m.total+' topics</span><span>'+m.pct+'%</span></div>'+(shared?'<small>'+shared+' shared concept'+(shared===1?"":"s")+'</small>':'')+'</button>';
    }).join("");
  }
  function assignOpen(container) {
    container.querySelectorAll("[data-open-subject]").forEach(n=>{
      const go=()=>openLibrary(n.dataset.openSubject);
      n.addEventListener("click",go);
      if(n.tagName.toLowerCase()!=="button") n.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go();}});
    });
  }
  // Graph uses real canonical shared keys and a curated set of learning prerequisite suggestions.
  const prereq = [
    ["cs-ds","cs-alg"],["cs-dl","cs-coa"],["cs-coa","cs-os"],["cs-ds","cs-os"],
    ["cs-toc","cs-compiler"],["cs-ds","cs-compiler"],["cs-math","cs-dl"],
    ["cs-math","cs-alg"],["cs-math","cs-toc"],["cs-ds","cs-db"],["cs-os","cs-cn"],
    ["da-prob","da-ml"],["da-la","da-ml"],["da-opt","da-ml"],["da-ds","da-ml"],
    ["da-ds","da-db"],["da-ds","da-ai"],["da-prob","da-ai"],["da-ml","da-ai"]
  ];
  const shortTitles = {"cs-math":"Engineering Mathematics","cs-dl":"Digital Logic","cs-coa":"Computer Architecture","cs-ds":"Data Structures","cs-alg":"Algorithms","cs-toc":"Theory of Computation","cs-compiler":"Compiler Design","cs-os":"Operating Systems","cs-db":"Databases","cs-cn":"Computer Networks","da-prob":"Probability & Statistics","da-la":"Linear Algebra","da-opt":"Calculus & Optimization","da-ds":"Programming & DSA","da-db":"Databases & Warehousing","da-ml":"Machine Learning","da-ai":"Artificial Intelligence"};
  function splitLabel(text,max=22) {
    const words=String(text).split(/\s+/);let lines=[],cur="";
    words.forEach(w=>{if(cur && (cur+" "+w).length>max){lines.push(cur);cur=w}else cur+=(cur?" ":"")+w;});
    if(cur) lines.push(cur);return lines.slice(0,3);
  }
  function mapGraph(subjects, mode) {
    const cs=subjects.filter(s=>s.track==="CS"),da=subjects.filter(s=>s.track==="DA"),ga=subjects.filter(s=>s.track==="GA");
    if(!subjects.length)return '<div class="study-empty">No subjects match your current filter.</div>';
    const colWidth=214, nodeH=53, rowStep=78, nRows=Math.max(cs.length,da.length,1);
    const h=118+nRows*rowStep+(ga.length?70:0);
    const pos=new Map();
    cs.forEach((s,i)=>pos.set(s.id,{x:20,y:66+i*rowStep,w:colWidth,h:nodeH,s}));
    da.forEach((s,i)=>pos.set(s.id,{x:682,y:66+i*rowStep,w:colWidth,h:nodeH,s}));
    ga.forEach((s,i)=>pos.set(s.id,{x:351,y:h-73+i*rowStep,w:214,h:nodeH,s}));
    // Shared concept hubs cluster by canonical shared-key identity, with count and verified links.
    const groups = [
      {id:"math",label:"Mathematics",test:k=>/prob|stat|linear|matrix|eigen|calculus|optim|vector|math|limit|differ|integr|bayes|distribution/i.test(k)},
      {id:"program",label:"Programming & DSA",test:k=>/programm|recurs|array|stack|queue|link|tree|heap|sort|search|hash|graph|travers|complex|algorithm|dynamic|greedy/i.test(k)},
      {id:"data",label:"Data & SQL",test:k=>/data|sql|relat|normal|index|schema|algebra|database/i.test(k)},
      {id:"other",label:"Other shared concepts",test:()=>true}
    ];
    const shared = new Map();
    subjects.forEach(s=>arr(s.topics).filter(sharedAcross).forEach(t=>{
      const k=t.sharedKey, g=groups.find(x=>x.test(k));
      if(!shared.has(g.id))shared.set(g.id,{...g,keys:new Set(),subjects:new Set(),topics:[]});
      const item=shared.get(g.id);item.keys.add(k);item.subjects.add(s.id); if(!item.topics.some(p=>p.key===k)) item.topics.push({key:k,title:t.title});
    }));
    const hubs=[...shared.values()];
    hubs.forEach((g,i)=>{g.x=340;g.y=88+i*Math.max(94,Math.min(150,(h-215)/Math.max(1,hubs.length)));g.w=236;g.h=64;});
    const edges=[];
    if(mode==="shared"){
      hubs.forEach(g=>g.subjects.forEach(id=>{const p=pos.get(id);if(!p)return;
        const left=p.x<g.x;
        const x1=left?p.x+p.w:p.x, x2=left?g.x:g.x+g.w,y1=p.y+p.h/2,y2=g.y+g.h/2;
        edges.push('<path d="M '+x1+' '+y1+' C '+((x1+x2)/2)+' '+y1+', '+((x1+x2)/2)+' '+y2+', '+x2+' '+y2+'" class="atlas-edge atlas-shared-edge"/>');
      }));
    }else{
      prereq.forEach(([source,target])=>{
        const a=pos.get(source),b=pos.get(target);
        if(!a||!b)return;
        const isLeft=a.x<340, x1=isLeft?a.x+a.w:a.x,x2=isLeft?b.x+b.w:b.x,y1=a.y+nodeH/2,y2=b.y+nodeH/2;
        const dx=isLeft?42:-42;
        edges.push('<path d="M '+x1+' '+y1+' C '+(x1+dx)+' '+y1+', '+(x2+dx)+' '+y2+', '+x2+' '+y2+'" class="atlas-edge atlas-prereq-edge" marker-end="url(#atlas-arrow)"/>');
      });
    }
    const nodeMarkup=[...pos.values()].map(p=>{
      const m=metrics(p.s);
      const lines=splitLabel(shortTitles[p.s.id]||p.s.title,27);
      const y1=p.y+(lines.length===1?24:17);
      return '<g class="atlas-node atlas-node-'+esc(p.s.track.toLowerCase())+'" data-open-subject="'+esc(p.s.id)+'" role="button" tabindex="0" aria-label="Open '+esc(p.s.title)+' study notes, '+m.pct+' percent practiced or mastered"><rect x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" rx="11"/>'+lines.map((l,i)=>'<text x="'+(p.x+13)+'" y="'+(y1+i*15)+'">'+esc(l)+'</text>').join("")+'<rect class="atlas-node-track" x="'+(p.x+13)+'" y="'+(p.y+p.h-8)+'" width="'+(p.w-26)+'" height="3" rx="1.5"/><rect class="atlas-node-progress" x="'+(p.x+13)+'" y="'+(p.y+p.h-8)+'" width="'+Math.round((p.w-26)*m.pct/100)+'" height="3" rx="1.5"/></g>';
    }).join("");
    const hubMarkup=mode==="shared"?hubs.map(g=>'<g class="atlas-hub" role="button" tabindex="0" data-shared-hub="'+esc(g.id)+'" aria-label="Show '+esc(g.label)+' shared topics"><rect x="'+g.x+'" y="'+g.y+'" width="'+g.w+'" height="'+g.h+'" rx="13"/><text x="'+(g.x+g.w/2)+'" y="'+(g.y+24)+'" text-anchor="middle">'+esc(g.label)+'</text><text class="atlas-hub-meta" x="'+(g.x+g.w/2)+'" y="'+(g.y+43)+'" text-anchor="middle">'+g.keys.size+' shared concept'+(g.keys.size===1?"":"s")+'</text></g>').join(""):"";
    const header = [
      cs.length?'<text x="20" y="34" class="atlas-column-title">Computer Science</text>':"",
      da.length?'<text x="682" y="34" class="atlas-column-title">Data Science &amp; AI</text>':"",
      mode==="shared"?'<text x="458" y="34" class="atlas-column-title" text-anchor="middle">Shared foundations</text>':'<text x="458" y="34" class="atlas-column-title" text-anchor="middle">Learning prerequisites</text>'
    ].join("");
    return {html:'<svg class="atlas-map-svg" viewBox="0 0 918 '+h+'" role="group" aria-label="Interactive GATE subject relationship map"><defs><marker id="atlas-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/></marker></defs>'+header+edges.join("")+nodeMarkup+hubMarkup+'</svg>',hubs};
  }
  function renderSyllabus(container) {
    const state=getState();
    let track=state.track||"All", query="", mode="shared", scale=1, showOnlyBookmarked=false;
    container.innerHTML='<div class="study-module atlas-page"><div class="page-head"><div><p class="study-kicker">Knowledge Atlas</p><h1>Find your next concept</h1><p class="muted">Explore the CS and DA syllabus, shared foundations and recommended prerequisites.</p></div></div><section class="study-syllabus-meta"><div><strong id="atlas-baseline"></strong><p class="muted" id="atlas-meta"></p></div><div class="study-baseline-links" id="atlas-sources"></div></section><div class="atlas-controls"><label class="study-label">Track <select id="atlas-track">'+options([["All","All papers"],["CS","Computer Science"],["DA","Data Science & AI"],["Overlap","CS + DA overlap"],["GA","General Aptitude"]],track)+'</select></label><label class="study-label grow">Search topics <input type="search" id="atlas-query" placeholder="Try dynamic programming or paging"></label><label class="study-label atlas-check"><input type="checkbox" id="atlas-bookmarks"> Bookmarked subjects</label></div><section class="study-panel"><div class="atlas-panel-head"><div><h2>Knowledge map</h2><p class="muted">Select a subject to open its study notes. Shared topic links follow canonical syllabus IDs.</p></div><div class="atlas-mode"><button type="button" data-mode="shared" class="active">Shared topics</button><button type="button" data-mode="prereq">Prerequisites</button></div></div><div class="atlas-map-frame"><div id="atlas-map"></div></div><div class="atlas-graph-controls"><span class="atlas-legend"><i class="dot-blue"></i> CS <i class="dot-green"></i> DA <i class="dot-yellow"></i> Shared / GA</span><div><button type="button" id="atlas-zoomout" aria-label="Zoom out">−</button><button type="button" id="atlas-reset" aria-label="Reset zoom">100%</button><button type="button" id="atlas-zoomin" aria-label="Zoom in">+</button><button type="button" id="atlas-fit">Fit</button></div></div><div id="atlas-inspector" class="atlas-inspector" aria-live="polite"></div></section><section class="atlas-subjects"><div class="section-head"><h2>Explore subjects</h2><span id="atlas-count" class="muted"></span></div><div id="atlas-subject-grid" class="atlas-subject-grid"></div></section></div>';
    const meta=window.SYLLABUS_META||{};
    container.querySelector("#atlas-baseline").textContent=meta.title || ("Official baseline: GATE "+(meta.year||meta.baselineYear||"latest verified syllabus")+(meta.organizer?" · "+meta.organizer:""));
    container.querySelector("#atlas-meta").textContent=meta.description||meta.status||meta.note||"Future-year syllabi are provisional until officially released. Subject prerequisites are suggested study dependencies.";
    const baseSources=arr(meta.sources).map(s=>({name:s.name||s.title,url:s.url}));
    container.querySelector("#atlas-sources").innerHTML=baseSources.filter(s=>/^https:\/\//.test(s.url||"")).slice(0,4).map(s=>'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name||"Official source")+'</a>').join("");
    const frame=container.querySelector(".atlas-map-frame");
    let fitted=false;
    // Scale that shows the whole diagram inside the frame. 100% is at least 680px wide.
    function fitScale(){
      const map=container.querySelector("#atlas-map"),svg=map.querySelector("svg");
      if(!svg)return 1;
      const box=svg.viewBox.baseVal,pad=parseFloat(getComputedStyle(map).paddingLeft)*2;
      const height=parseFloat(getComputedStyle(frame).maxHeight)||frame.clientHeight;
      const width=Math.min(frame.clientWidth,(height-pad)*box.width/box.height+pad);
      return Math.min(1,width/Math.max(680,frame.clientWidth));
    }
    function fit(){fitted=true;setScale(fitScale());frame.scrollLeft=0;frame.scrollTop=0}
    function setScale(n){
      scale=Math.max(Math.min(.65,fitScale()),Math.min(2.2,n));
      container.querySelector("#atlas-map").style.width="calc(max(680px, 100%) * "+scale+")";
      container.querySelector("#atlas-reset").textContent=Math.round(scale*100)+"%";
    }
    function update() {
      const subjects=all().filter(s=>matchesTrack(s,track)&&matchesQuery(s,query)&&(!showOnlyBookmarked||bookmarked("subject",s.id)));
      const graph=mapGraph(subjects,mode);
      container.querySelector("#atlas-map").innerHTML=typeof graph==="string"?graph:graph.html;
      container.querySelector("#atlas-count").textContent=subjects.length+" subject"+(subjects.length===1?"":"s");
      container.querySelector("#atlas-subject-grid").innerHTML=subjects.length?cards(subjects,track==="Overlap"):'<div class="study-empty">No subjects match. Change your filters or search.</div>';
      container.querySelector("#atlas-inspector").innerHTML=mode==="shared"?"":"<strong>Suggested learning order.</strong> Arrows point from foundational subjects to later subjects; these are study recommendations, not official eligibility requirements.";
      assignOpen(container);
      container.querySelectorAll("[data-shared-hub]").forEach(n=>{
        const open=()=>{
          const g=(graph.hubs||[]).find(x=>x.id===n.dataset.sharedHub);if(!g)return;
          container.querySelector("#atlas-inspector").innerHTML='<strong>'+esc(g.label)+'</strong><ul>'+g.topics.map(t=>'<li>'+esc(t.title)+'</li>').join("")+'</ul><p class="muted">Progress is shared by all matching syllabus topics.</p>';
        };
        n.addEventListener("click",open);n.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
      });
      if(fitted)fit();else setScale(scale);
    }
    container.querySelector("#atlas-track").addEventListener("change",e=>{track=e.target.value;if(track!=="GA"){state.track=track;D().save();}update()});
    container.querySelector("#atlas-query").addEventListener("input",e=>{query=e.target.value;update()});
    container.querySelector("#atlas-bookmarks").addEventListener("change",e=>{showOnlyBookmarked=e.target.checked;update()});
    container.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.mode;container.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("active",x===b));update();}));
    container.querySelector("#atlas-zoomin").addEventListener("click",()=>{fitted=false;setScale(scale+.15)});
    container.querySelector("#atlas-zoomout").addEventListener("click",()=>{fitted=false;setScale(scale-.15)});
    container.querySelector("#atlas-fit").addEventListener("click",fit);
    container.querySelector("#atlas-reset").addEventListener("click",()=>{fitted=false;setScale(1);frame.scrollLeft=0;frame.scrollTop=0});
    // Drag-to-pan; preserve SVG node clicks and natural touch scrolling.
    let drag=null;
    frame.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&!e.target.closest("[data-open-subject],[data-shared-hub]")){drag={x:e.clientX,y:e.clientY,left:frame.scrollLeft,top:frame.scrollTop};frame.setPointerCapture(e.pointerId)}});
    frame.addEventListener("pointermove",e=>{if(drag){frame.scrollLeft=drag.left-(e.clientX-drag.x);frame.scrollTop=drag.top-(e.clientY-drag.y)}});
    frame.addEventListener("pointerup",()=>{drag=null});frame.addEventListener("pointercancel",()=>drag=null);
    update();
  }
  function drawDiagram(diagram){
    const nodes=arr(diagram&&diagram.nodes),edges=arr(diagram&&diagram.edges);
    if(!nodes.length)return "";
    const cols=nodes.length<4?nodes.length:Math.min(4,Math.ceil(Math.sqrt(nodes.length)));
    const w=760,h=Math.ceil(nodes.length/cols)*100+38;
    const cell=(w-32)/cols,nodeW=Math.min(172,cell-21),nodeH=58;const pts=new Map();
    nodes.forEach((n,i)=>pts.set(n.id,{x:16+(i%cols)*cell+(cell-nodeW)/2,y:18+Math.floor(i/cols)*100,n}));
    let line="";
    edges.forEach(e=>{
      const a=pts.get(Array.isArray(e)?e[0]:e.from),b=pts.get(Array.isArray(e)?e[1]:e.to);
      if(!a||!b)return;
      const ax=a.x+nodeW/2,ay=a.y+nodeH/2,bx=b.x+nodeW/2,by=b.y+nodeH/2;
      const dx=bx-ax,dy=by-ay, xScale=(nodeW/2+4)/Math.abs(dx||1e-6),yScale=(nodeH/2+4)/Math.abs(dy||1e-6);const t=Math.min(xScale,yScale);
      if(!Number.isFinite(t)||t>.5)return;
      line+='<path d="M '+(ax+dx*t)+' '+(ay+dy*t)+' L '+(bx-dx*t)+' '+(by-dy*t)+'" class="subject-diagram-edge" marker-end="url(#subject-arrow)"/>';
    });
    let nmarkup="";
    Array.from(pts.values()).forEach(({x,y,n},idx)=>{
      const words=splitLabel(n.label||n.id,24), start=y+nodeH/2-(words.length-1)*7;
      nmarkup+='<g class="subject-diagram-node diagram-color-'+(idx%5)+'"><rect x="'+x+'" y="'+y+'" width="'+nodeW+'" height="'+nodeH+'" rx="10"/>'+words.map((l,j)=>'<text x="'+(x+nodeW/2)+'" y="'+(start+j*14+4)+'" text-anchor="middle">'+esc(l)+'</text>').join("")+'</g>';
    });
    return '<figure class="subject-diagram"><figcaption>'+esc(diagram.title||"Concept relationships")+'</figcaption><div class="subject-diagram-scroll" role="region" aria-label="Subject diagram" tabindex="0"><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(diagram.title||"Concept relationship diagram")+'"><defs><marker id="subject-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/></marker></defs>'+line+nmarkup+'</svg></div><ul class="study-diagram-text">'+edges.map(e=>{const a=pts.get(Array.isArray(e)?e[0]:e.from),b=pts.get(Array.isArray(e)?e[1]:e.to);return a&&b?'<li>'+esc(a.n.label||a.n.id)+' → '+esc(b.n.label||b.n.id)+'</li>':''}).join("")+'</ul></figure>';
  }
  function blockText(body){
    if(Array.isArray(body)) return body.map(x=>blockText(x)).join("");
    if(body&&typeof body==="object"){
      return Object.entries(body).map(([k,v])=>'<div class="study-note-text"><strong>'+esc(k)+'</strong>'+blockText(v)+'</div>').join("");
    }
    const chunks=String(body??"").split(/\n\s*\n/);
    return chunks.map(x=>'<p class="study-note-text">'+esc(x)+'</p>').join("");
  }
  function topicMarkup(t,subject) {
    const p=getProgress(t),k=keyOf(t),status=p.status||"not-started",conf=p.confidence||"amber";
    const shared=sharedAcross(t), practiceMatch=practiceTopicMatch(subject.id,t);
    const programming=window.renderProgrammingTopic?.(subject.id,t.id)||"";
    const detailed=window.renderConceptLessons?.(subject.id,t.id)||"";
    const formula=window.renderFormulaLesson?.(subject.id,t.id)||"";
    const revision=blockText(t.summary||"")+(t.formula?'<div class="study-formula">'+blockText(t.formula)+'</div>':'')+(t.example?'<h4>Worked example</h4>'+blockText(t.example):'')+(t.trap?'<div class="study-trap"><strong>Common trap</strong>'+blockText(t.trap)+'</div>':'');
    const explain=(!programming&&!detailed)?(window.GD_LEARNING?.explainMarkup(subject.id,t.id,"topic",t.title,[t.summary,t.formula,t.trap])||""):"";
    const labs=window.GD_VISUAL?.forTopic(subject.id,t.id)||[];
    const visual=labs.map(r=>'<button type="button" class="study-action" data-explore-visual="'+esc(r.lab)+'">Explore in Visual Lab'+(labs.length>1?' · '+esc(window.GD_VISUAL.simulations.find(s=>s.id===r.lab)?.title||r.lab):'')+'</button>').join(' ');
    const foundations=window.GD_PREREQUISITES?.markup(window.GD_PREREQUISITES.refs(subject.id,t.id))||"";
    const report=window.GD_REPORT?.button(window.GD_REPORT.forTopic(subject.id,t.id),"Report topic issue")||"";
    const lessonBody=visual+foundations+report+programming+detailed+formula+explain+((programming||detailed)?'<details class="course-overview"><summary>Quick revision notes</summary>'+revision+'</details>':revision);

    return '<details class="study-topic" data-topic="'+esc(t.id)+'"><summary><div class="study-topic-name"><strong>'+esc(t.title)+'</strong>'+(shared?'<span class="study-badge study-yellow">Shared</span>':'')+'</div><span class="study-topic-state status-'+esc(status)+'">'+esc(statusLabels[status]||"Not started")+'</span></summary><div class="study-topic-body">'+lessonBody+'<div class="study-topic-controls"><label class="study-label">Progress<select data-progress-status>'+options(states,status)+'</select></label><label class="study-label">Confidence<select data-confidence>'+options(Object.entries(confidenceLabels),conf)+'</select></label><button type="button" class="study-action study-action-revise" data-revise>Mark revised</button><button type="button" class="study-action" data-practice-topic>'+(practiceMatch?"Practice this topic":"Practice this subject")+'</button><button type="button" class="study-action" data-bookmark-topic aria-pressed="'+bookmarked("topic",k)+'">'+(bookmarked("topic",k)?"Saved ✓":"Bookmark")+'</button></div><p class="study-revision-label muted" aria-live="polite">'+(p.nextRevision?'Next revision: '+esc(p.nextRevision)+(p.nextRevision<=today()?' · due now':''):'No revision scheduled')+(p.lastRevised?' · last revised '+esc(p.lastRevised):'')+'</p><label class="study-label">Personal note<textarea data-topic-note rows="3" placeholder="What should I remember?">'+esc(getState().notes["topic:"+k]||"")+'</textarea></label></div></details>';
  }
  function renderLibrary(container) {
    const state=getState();
    let track=state.track||"All",query="", topicQuery="", dueOnly=false, bookmarksOnly=false;
    let selected=all().find(s=>s.id===state.subject)||all().find(s=>matchesTrack(s,track))||all()[0];
    // Direct Atlas navigation should always open selected subject.
    if(selected&&!matchesTrack(selected,track))track="All";
    container.innerHTML='<div class="study-module library-page"><div class="page-head"><div><p class="study-kicker">Revision Library</p><h1>Study with understanding</h1><p class="muted">Learn, revise, bookmark and measure your mastery, one concept at a time.</p></div></div><div class="library-layout"><aside class="library-subject-nav" aria-label="Subjects"><label class="study-label">Paper<select id="library-track">'+options([["All","All papers"],["CS","Computer Science"],["DA","Data Science & AI"],["Overlap","Shared concepts"],["GA","General Aptitude"]],track)+'</select></label><label class="study-label">Find a subject<input type="search" id="library-search" placeholder="Search subjects"></label><label class="study-label"><span><input type="checkbox" id="library-saved"> Bookmarked subjects</span></label><div class="library-width-controls" role="group" aria-label="Subject panel width"><span>Panel width</span><button type="button" class="study-action" data-panel-resize="-40" aria-label="Narrow subject panel">−</button><button type="button" class="study-action" data-panel-resize="40" aria-label="Widen subject panel">+</button></div><div id="library-subject-links"></div></aside><article class="library-document" id="library-document"></article></div></div>';
    const doc=container.querySelector("#library-document");
    const subjectNav=container.querySelector(".library-subject-nav");
    // Native resize remains available to pointer users. These controls also
    // allow keyboard and touch users to change width within the same bounds.
    subjectNav.querySelectorAll('[data-panel-resize]').forEach(button=>button.addEventListener('click',()=>{
      const maxWidth=Math.min(400,Math.floor(window.innerWidth*.4));
      const current=subjectNav.getBoundingClientRect().width;
      subjectNav.style.width=Math.max(200,Math.min(maxWidth,Math.round(current)+Number(button.dataset.panelResize)))+'px';
    }));
    function listSubjects() {
      const available=all().filter(s=>matchesTrack(s,track)&&matchesQuery(s,query)&&(!bookmarksOnly||bookmarked("subject",s.id)));
      container.querySelector("#library-subject-links").innerHTML=available.length?available.map(s=>{
        const m=metrics(s,track==="Overlap");
        return '<button type="button" class="library-nav-link '+(selected&&selected.id===s.id?'active':'')+'" data-library-subject="'+esc(s.id)+'" '+(selected&&selected.id===s.id?'aria-current="page"':'')+'><span><small class="library-track-tag">'+esc(s.track)+'</small><strong>'+esc(s.title)+'</strong></span><small>'+m.pct+'%</small></button>';
      }).join(""):'<p class="muted">No matching subjects.</p>';
      container.querySelectorAll("[data-library-subject]").forEach(b=>b.addEventListener("click",()=>{selected=all().find(s=>s.id===b.dataset.librarySubject);state.subject=selected.id;D().save();topicQuery="";dueOnly=false;listSubjects();renderDocument();}));
      return available;
    }
    function refreshMetric(){
      if(!selected)return;
      const m=metrics(selected,track==="Overlap");
      const el=doc.querySelector("#library-metric");if(el)el.innerHTML='<strong>'+m.pct+'%</strong><span>'+m.complete+' / '+m.total+' practiced or mastered · '+m.mastered+' mastered · '+m.due+' due</span>'+progressBar(m);
      listSubjects();
    }
    function topicsRefresh(){
      if(!selected)return;
      const topics=arr(selected.topics).filter(t=>(track!=="Overlap"||selected.track==="GA"||sharedAcross(t))&&(!dueOnly||(getProgress(t).nextRevision&&getProgress(t).nextRevision<=today()))&&(!topicQuery||(t.title+" "+t.summary+" "+(window.deepLessons||[]).filter(l=>l.id.startsWith(selected.id+"/"+t.id+"/")).map(l=>l.title+" "+l.goal).join(" ")+" "+(window.programmingTopicSearch?.(selected.id,t.id)||"")).toLowerCase().includes(topicQuery.toLowerCase())));
      const topicHost=doc.querySelector("#library-topics");
      topicHost.innerHTML=topics.length?topics.map(t=>topicMarkup(t,selected)).join(""):'<div class="study-empty">No topics match. Clear the search or revision filter.</div>';
      topicHost.querySelectorAll("[data-topic]").forEach(el=>{
        const t=topics.find(x=>x.id===el.dataset.topic),k=keyOf(t);
        if(!t)return;
        el.querySelectorAll('[data-explore-visual]').forEach(b=>b.addEventListener("click",()=>window.GD_VISUAL?.open(selected.id,t.id,b.dataset.exploreVisual)));
        const chooser=el.querySelector('[data-concept-choice]');
        if(chooser)chooser.addEventListener('change',()=>{
          const items=[...el.querySelectorAll('[data-concept-id]')];
          const match=items.find(l=>l.dataset.conceptId===chooser.value);
          if(match){items.forEach(l=>l.open=l===match);match.querySelector('summary').focus();match.scrollIntoView({block:'start'});}
        });
        window.GD_DEPTH?.bindExercises(el);
        window.bindProgrammingTopic?.(el);
        window.GD_LEARNING?.bindExplain(el);
        window.GD_PREREQUISITES?.bind(el);
        window.GD_REPORT?.bind(el);
        addFocusToggle(el);
        el.addEventListener('toggle',()=>{if(!el.open&&el.querySelector('[data-focus-topic][aria-pressed="true"]'))setFocus(null)});
        if(!el.querySelector('.course-reader')){
          for(const l of window.studioLinks?.(selected.id,t.title)||[]){
            const b=document.createElement('button');b.className='btn';b.textContent='Run '+l.title;b.onclick=()=>window.openLesson(l.id);el.append(b)
          }
        }
        const status=el.querySelector("[data-progress-status]"),conf=el.querySelector("[data-confidence]"),rev=el.querySelector(".study-revision-label"),label=el.querySelector(".study-topic-state");
        const refresh=()=>{let p=getProgress(t);status.value=p.status||"not-started";conf.value=p.confidence||"amber";label.className="study-topic-state status-"+(p.status||"not-started");label.textContent=statusLabels[p.status]||"Not started";rev.textContent=(p.nextRevision?'Next revision: '+p.nextRevision+(p.nextRevision<=today()?' · due now':''):'No revision scheduled')+(p.lastRevised?' · last revised '+p.lastRevised:'');refreshMetric();};
        status.addEventListener("change",()=>{const patch={status:status.value};if(status.value==="needs-revision")Object.assign(patch,{nextRevision:today(),revisionCount:0});if(status.value==="not-started")Object.assign(patch,{nextRevision:null,lastRevised:null,revisionCount:0});updateTopic(t,patch);if(status.value!=="not-started")record();refresh()});
        conf.addEventListener("change",()=>{updateTopic(t,{confidence:conf.value});refresh()});
        el.querySelector("[data-revise]").addEventListener("click",()=>{revise(t);refresh()});
        el.querySelector("[data-practice-topic]").addEventListener("click",()=>openPractice(selected,t));
        el.querySelector("[data-bookmark-topic]").addEventListener("click",e=>{const on=toggleBookmark("topic",k);e.currentTarget.textContent=on?"Saved ✓":"Bookmark";e.currentTarget.setAttribute("aria-pressed",String(on))});
        el.querySelector("[data-topic-note]").addEventListener("input",e=>{state.notes["topic:"+k]=e.target.value;D().save()});
      });
    }
    function setFocus(target){
      const page=doc.closest('.library-page');
      doc.querySelectorAll('.focus-hidden,.focus-heading-only').forEach(n=>n.classList.remove('focus-hidden','focus-heading-only'));
      page.classList.toggle('library-focus',!!target);
      // Keep the real page H1 available to every learner, including screen readers.
      // In focus mode it identifies the active subject and topic without hiding context.
      const head=page.querySelector('.page-head');
      const title=target?.querySelector('.study-topic-name strong')?.textContent;
      head.querySelector('h1').textContent=target&&title?selected.title+' — '+title:'Study with understanding';
      head.querySelector('p.muted').classList.toggle('focus-hidden',!!target);
      subjectNav.classList.toggle('focus-hidden',!!target);
      doc.querySelectorAll('[data-focus-topic]').forEach(b=>{const on=!!target&&target.contains(b);b.textContent=on?'Exit focus':'Focus on this topic';b.setAttribute('aria-pressed',String(on))});
      for(let n=target;n&&n!==doc;n=n.parentElement)for(const sibling of n.parentElement.children){
        if(sibling===n)continue;
        // Preserve the existing H2/H3 hierarchy for assistive technology, but
        // remove all controls and unrelated text from the hidden context.
        const heading=sibling.matches('.library-doc-header,.section-head')&&sibling.querySelector('h2,h3');
        if(heading){
          sibling.classList.add('focus-heading-only');
          for(let h=heading;h!==sibling;h=h.parentElement)
            for(const other of h.parentElement.children)if(other!==h)other.classList.add('focus-hidden');
        }else sibling.classList.add('focus-hidden');
      }
    }
    function addFocusToggle(el){
      const b=document.createElement('button');
      b.type='button';b.className='study-action library-focus-toggle';b.dataset.focusTopic='';b.textContent='Focus on this topic';b.setAttribute('aria-pressed','false');
      b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';setFocus(on?el:null);if(on)el.open=true;el.scrollIntoView({block:'start'});});
      el.querySelector('.study-topic-body').prepend(b);
    }
    function renderDocument(){
      setFocus(null);
      if(!selected){doc.innerHTML='<p class="study-empty">No subject available. Check your filters.</p>';return;}
      const notes=arr(selected.notes),traps=arr(selected.traps),source=arr(selected.sources),subKey=selected.id;
      const hasDetailed=arr(selected.topics).some(t=>window.programmingTopicLessons?.(subKey,t.id)?.length||(window.deepLessons||[]).some(l=>l.id.startsWith(subKey+'/'+t.id+'/')));
      const overviewDiagram=drawDiagram(selected.diagram);
      const overviewReport=window.GD_REPORT?.button(window.GD_REPORT.forTopic(subKey,'','subject',subKey,selected.title),"Report subject issue")||"";
      const diagramReport=overviewDiagram?(window.GD_REPORT?.button(window.GD_REPORT.forTopic(subKey,'','diagram',subKey+'/overview-diagram',selected.diagram?.title||'Subject overview diagram'),"Report diagram issue")||""):"";
      const overview='<section class="library-section"><h3>Study notes</h3>' +notes.map(n=>'<div class="library-note"><h4>'+esc(n.title||"Revision point")+'</h4>'+blockText(n.body||n.summary||"")+'</div>').join("")+(notes.length?'':'<p class="muted">Use the syllabus topics below for concise revision.</p>')+'</section>'+overviewReport+overviewDiagram+diagramReport;
      doc.innerHTML='<header class="library-doc-header"><div>'+badge(selected)+'<h2>'+esc(selected.title)+'</h2><p class="muted">'+esc(selected.description||"")+'</p></div><div class="library-tools"><button class="study-action study-action-revise" id="library-practice">Practice subject</button><button class="study-action" id="library-bookmark" aria-pressed="'+bookmarked("subject",subKey)+'">'+(bookmarked("subject",subKey)?"Saved ✓":"Bookmark")+'</button><button class="study-action" id="library-print">Print notes</button><button class="study-action" id="library-formulas">Formula sheet</button></div></header><div class="library-metric" id="library-metric"></div>' + (hasDetailed?'<details class="course-overview library-overview"><summary>Subject overview and revision diagram</summary>'+overview+'</details>':overview)+'<section class="library-section"><div class="section-head"><h3>Syllabus topics</h3><button type="button" class="study-action" id="library-expand">Expand all</button></div><div class="study-topic-filters"><input type="search" id="topic-search" aria-label="Search topics" placeholder="Search inside this subject" value="'+esc(topicQuery)+'"><label class="study-label"><span><input type="checkbox" id="topic-due" '+(dueOnly?"checked":"")+'> Revision due</span></label></div><div id="library-topics"></div></section>'+(traps.length?'<section class="study-trap"><h3>Common GATE traps</h3><ul>'+traps.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section>':'')+'<section class="library-section library-personal"><h3>Personal scratchpad</h3><label class="study-label">Your subject notes<textarea id="subject-scratchpad" rows="5" placeholder="Capture your own examples, mnemonics and questions.">'+esc(state.notes[subKey]||"")+'</textarea></label><p class="muted">Saved locally as you type.</p></section><section class="library-section library-personal"><h3>Future syllabus changes</h3><p class="muted">Record changes only after the target-year official syllabus is published. These notes do not alter the verified baseline.</p><label class="study-label">Your comparison notes<textarea id="subject-updates" rows="4" placeholder="Year, official source, added topics and removed topics">'+esc(state.updates[subKey]||"")+'</textarea></label></section><footer class="library-sources"><h3>Sources</h3>'+source.filter(s=>/^https:\/\//.test(s.url||"")).map(s=>'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name||"Official syllabus")+'</a>').join("")+'</footer>';
      refreshMetric();topicsRefresh();
      window.GD_REPORT?.bind(doc);
      doc.querySelector("#library-formulas").onclick=()=>window.GD_LEARNING?.open("formulas",subKey);
      const lessonTopics=arr(selected.topics).filter(t=>(track!=="Overlap"||selected.track==="GA"||sharedAcross(t))&&((window.deepLessons||[]).some(l=>l.id.startsWith(selected.id+'/'+t.id+'/'))||window.formulaLessons?.[selected.id+'/'+t.id]||window.programmingTopicLessons?.(selected.id,t.id)?.length));
      if(lessonTopics.length){
        const nav=document.createElement('section');
        nav.className='concept-nav';
        nav.innerHTML='<h3>Detailed learning</h3><p class="muted">Choose a topic to learn its individual concepts, explore diagrams and solve original GATE-style questions. Review status is shown in each lesson.</p><div class="library-tools">'+lessonTopics.map(t=>'<button type="button" class="study-action" data-learn-topic="'+esc(t.id)+'">'+esc(t.title)+'</button>').join('')+'</div>';
        doc.querySelector('#library-metric').after(nav);
        nav.querySelectorAll('[data-learn-topic]').forEach(b=>b.onclick=()=>{
          topicQuery='';dueOnly=false;doc.querySelector('#topic-search').value='';doc.querySelector('#topic-due').checked=false;topicsRefresh();
          const target=[...doc.querySelectorAll('[data-topic]')].find(el=>el.dataset.topic===b.dataset.learnTopic);
          if(target){doc.querySelectorAll('.study-topic').forEach(el=>el.open=el===target);const lesson=target.querySelector('.concept-lesson');if(lesson)lesson.open=true;target.querySelector('summary').focus();target.scrollIntoView({block:'start'});}
        });
      }

      doc.querySelector("#library-practice").addEventListener("click",()=>openPractice(selected));
      doc.querySelector("#library-bookmark").addEventListener("click",e=>{const saved=toggleBookmark("subject",selected.id);e.currentTarget.textContent=saved?"Saved ✓":"Bookmark";e.currentTarget.setAttribute("aria-pressed",String(saved));listSubjects()});
      doc.querySelector("#library-print").addEventListener("click",()=>{const printSections=[];doc.querySelectorAll('.course-reader').forEach(reader=>{const div=document.createElement('div');div.className='course-print';div.innerHTML=window.programmingPrintMarkup(reader.dataset.courseSubject,reader.dataset.courseTopic);reader.after(div);printSections.push(div);});let details=[...doc.querySelectorAll("details")],old=details.map(x=>x.open);details.forEach(x=>x.open=true);document.body.classList.add("study-printing");const restore=()=>{details.forEach((x,i)=>x.open=old[i]);printSections.forEach(x=>x.remove());document.body.classList.remove("study-printing");window.removeEventListener("afterprint",restore)};window.addEventListener("afterprint",restore);window.print();setTimeout(restore,1000)});
      doc.querySelector("#subject-scratchpad").addEventListener("input",e=>{state.notes[subKey]=e.target.value;D().save()});
      doc.querySelector("#subject-updates").addEventListener("input",e=>{state.updates[subKey]=e.target.value;D().save()});
      doc.querySelector("#topic-search").addEventListener("input",e=>{topicQuery=e.target.value;topicsRefresh()});
      doc.querySelector("#topic-due").addEventListener("change",e=>{dueOnly=e.target.checked;topicsRefresh()});
      doc.querySelector("#library-expand").addEventListener("click",e=>{const ds=[...doc.querySelectorAll("details.study-topic")];const open=ds.some(x=>!x.open);ds.forEach(x=>x.open=open);e.currentTarget.textContent=open?"Collapse all":"Expand all"});
    }
    container.querySelector("#library-track").addEventListener("change",e=>{track=e.target.value;if(track!=="GA"){state.track=track;D().save()}const av=listSubjects();if(!selected||!matchesTrack(selected,track)){selected=av[0];if(selected){state.subject=selected.id;D().save()}}listSubjects();topicQuery="";dueOnly=false;renderDocument()});
    container.querySelector("#library-search").addEventListener("input",e=>{query=e.target.value;listSubjects()});
    container.querySelector("#library-saved").addEventListener("change",e=>{bookmarksOnly=e.target.checked;listSubjects()});
    listSubjects();renderDocument();
    const topic=D().openTopic, concept=D().openConcept, chapter=D().openChapter;
    delete D().openTopic;delete D().openConcept;delete D().openChapter;
    if(topic){
      const item=[...doc.querySelectorAll("details.study-topic")].find(d=>d.dataset.topic===topic);
      if(item){
        item.open=true;
        const specific=concept&&[...item.querySelectorAll('[data-concept-id]')].find(l=>l.dataset.conceptId===concept);
        let destination=item;
        if(specific){specific.open=true;const chooser=item.querySelector('[data-concept-choice]');if(chooser)chooser.value=concept;specific.querySelector('summary').focus();destination=specific;}
        else if(chapter&&window.openProgrammingChapter?.(item,chapter)){destination=item.querySelector('[data-chapter-heading]')||item;}
        else item.querySelector("summary").focus();
        // app.render resets window scroll after this function; reveal the exact
        // destination in the next frame, without restoring a stale prior reader.
        if(typeof window.requestAnimationFrame==="function")window.requestAnimationFrame(()=>{if(destination.isConnected)destination.scrollIntoView({block:'start'});});
      }
    }
  }
  window.renderSyllabus=renderSyllabus;
  window.renderLibrary=renderLibrary;
  window.GDStudy={keyOf,metrics,sharedAcross,dateAfter,today};
})();
