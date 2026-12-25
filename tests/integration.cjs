'use strict';
/*
 * Independent integration/data-contract audit. Uses only Node built-ins.
 * Run: node tests/integration.cjs
 * Tests actual data and available pure-JS exported APIs, not DOM layouts or
 * real browser/offline/service-worker behavior. Failures do not get skipped.
 */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const cp = require('node:child_process');
const root = path.join(__dirname, '..', 'dist');
const exists = p => fs.existsSync(path.join(root,p));
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const PASSES=[], FAILS=[], LIMITS=[];
function test(label,fn) { try {fn(); PASSES.push(label);console.log('PASS',label);}catch(e){FAILS.push(label+' — '+e.message);console.error('FAIL',label+' — '+e.message)}}
const expected=['cs-math','cs-dl','cs-coa','cs-ds','cs-alg','cs-toc','cs-compiler','cs-os','cs-db','cs-cn','da-prob','da-la','da-opt','da-ds','da-db','da-ml','da-ai','ga'];
const unique = (xs,desc)=>assert.equal(new Set(xs).size,xs.length,desc);
const nonempty = (x,desc)=>assert.ok(typeof x==='string' && x.trim(),desc);
const validURL = u=>{let x;try{x=new URL(u)}catch{}return x&&['http:','https:'].includes(x.protocol)&&x.hostname&&!x.username&&!x.password;};
const walk = dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(f=>f.isDirectory()?walk(path.join(dir,f.name)):[path.join(dir,f.name)]);
test('all JavaScript sources parse',()=>{for(const f of walk(root).filter(f=>f.endsWith('.js'))){const p=cp.spawnSync(process.execPath,['--check',f],{encoding:'utf8'});assert.equal(p.status,0,f+': '+p.stderr);}});
const html=read('index.html');
const refs=[...html.matchAll(/(?:src|href)=["'](\.\/[^"']+)["']/g)].map(m=>m[1].slice(2));
const swAssetsMatch=read('service-worker.js').match(/const\s+ASSETS\s*=\s*(\[[\s\S]*?\]);/);
const swAssets=swAssetsMatch?Array.from(vm.runInNewContext(swAssetsMatch[1])):[];
test('index relative scripts, styles, assets exist',()=>{const missing=refs.filter(r=>!exists(r));assert.deepEqual(missing,[]);});
test('offline precache lists actual existing files + index dependencies',()=>{assert.ok(swAssets.length>0,'No precache asset list parsed');assert.ok(swAssets.includes('./index.html'));assert.deepEqual(swAssets.filter(r=>r!=='./'&&!exists(r.replace(/^\.\//,''))),[]);assert.deepEqual(refs.filter(r=>!swAssets.includes('./'+r)),[]);});
test('PWA manifest valid and icon available offline',()=>{const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.name,'GATE Helper');assert.ok(m.start_url);assert.ok(m.icons.length);for(const i of m.icons){assert.ok(exists(i.src),'Missing icon: '+i.src);assert.ok(swAssets.includes('./'+i.src),'Icon absent from precache');}});
const ctx=vm.createContext({console,URL,Math,Date,Intl,setTimeout,clearTimeout,setInterval,clearInterval});
ctx.window=ctx;ctx.globalThis=ctx;
const scriptPaths=['data/syllabus.js','data/questions.js','data/resources.js','js/study.js','js/assessment.js','js/visuals.js','js/resources.js'];
for(const p of scriptPaths)test(p+' executes in JS sandbox',()=>vm.runInContext(read(p),ctx,{filename:p}));
const setEq=(a,b)=>assert.deepEqual(Array.from(a).sort(),Array.from(b).sort());
test('all 18 subject IDs present and distinct',()=>{assert.ok(Array.isArray(ctx.SYLLABUS));unique(Array.from(ctx.SYLLABUS,s=>s.id),'duplicate subject IDs');setEq(ctx.SYLLABUS.map(s=>s.id),expected);});
test('syllabus topics, notes, diagram links and sources valid',()=>{
  const ids=[];
  for(const s of ctx.SYLLABUS){
    nonempty(s.title,s.id+' title');assert.ok(['CS','DA','GA'].includes(s.track),s.id+' track');
    assert.ok(Array.isArray(s.topics)&&s.topics.length,s.id+' no topics');
    for(const t of s.topics){nonempty(t.id,s.id+' topic id');nonempty(t.title,t.id+' title');nonempty(t.summary,t.id+' summary');ids.push(s.id+':'+t.id);if(t.sharedKey!==undefined)nonempty(t.sharedKey,t.id+' shared key');}
    assert.ok(Array.isArray(s.notes)&&s.notes.length,s.id+' missing notes');for(const n of s.notes){nonempty(n.title,'note title');nonempty(n.body,'note body');}
    assert.ok(s.diagram&&Array.isArray(s.diagram.nodes)&&s.diagram.nodes.length,s.id+' missing diagram');const ni=Array.from(s.diagram.nodes,n=>n.id);unique(ni,s.id+' duplicate diagram nodes');for(const e of s.diagram.edges){const a=Array.isArray(e)?e[0]:e.from,b=Array.isArray(e)?e[1]:e.to;assert.ok(ni.includes(a)&&ni.includes(b),s.id+' invalid diagram edge '+a+'→'+b);}
    assert.ok(Array.isArray(s.sources)&&s.sources.length,s.id+' missing sources');for(const x of s.sources)assert.ok(validURL(x.url),s.id+' invalid source URL');
  }
  unique(ids,'duplicate subject-qualified topic IDs');
});
test('shared concepts include actual cross-paper overlap',()=>{const trackMap=new Map();for(const s of ctx.SYLLABUS)for(const t of s.topics)if(t.sharedKey){if(!trackMap.has(t.sharedKey))trackMap.set(t.sharedKey,new Set());trackMap.get(t.sharedKey).add(s.track);}const overlap=[...trackMap].filter(([,x])=>x.has('CS')&&x.has('DA'));assert.ok(overlap.length>=5,'only '+overlap.length+' cross-paper shared keys');console.log('  '+overlap.length+' actual CS/DA canonical overlaps');});
test('resources have unique IDs, valid URLs and applicable subject mappings',()=>{assert.ok(Array.isArray(ctx.RESOURCES)&&ctx.RESOURCES.length>=18);unique(Array.from(ctx.RESOURCES,r=>r.id),'Resource IDs');for(const r of ctx.RESOURCES){assert.ok(validURL(r.url),r.id);nonempty(r.name,r.id);nonempty(r.type,r.id);assert.ok(['CS','DA','GA','All'].includes(r.track),r.id+' invalid track');assert.ok(Array.isArray(r.subjects)&&r.subjects.every(s=>expected.includes(s)),r.id+' invalid subject mapping');assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(r.verifiedDate),r.id+' verification date');}assert.deepEqual(expected.filter(s=>!ctx.RESOURCES.some(r=>r.subjects.includes(s))),[]);console.log('  '+ctx.RESOURCES.length+' links covering '+expected.length+' subject IDs');});
test('question bank reaches minimum count and uses unique IDs/prompts',()=>{assert.ok(Array.isArray(ctx.QUESTIONS));unique(Array.from(ctx.QUESTIONS,q=>q.id),'duplicate question IDs');unique(Array.from(ctx.QUESTIONS,q=>q.prompt),'duplicate prompts');assert.ok(ctx.QUESTIONS.length>=300,'count='+ctx.QUESTIONS.length);});
test('all questions obey marks/answer/subject/source schema',()=>{for(const q of ctx.QUESTIONS){nonempty(q.id,'question ID');assert.ok(expected.includes(q.subject),q.id+' unknown subject '+q.subject);assert.equal(q.track,q.subject==='ga'?'GA':q.subject.startsWith('cs-')?'CS':'DA',q.id+' track');nonempty(q.prompt,q.id+' prompt');nonempty(q.explanation,q.id+' solution');nonempty(q.topic||q.title,q.id+' topic');nonempty(q.difficulty,q.id+' difficulty');assert.ok([1,2].includes(q.marks),q.id+' invalid marks');assert.ok(['MCQ','MSQ','NAT'].includes(q.type),q.id+' invalid type');assert.match(q.sourceType||q.source||'',/original/i,q.id+' misleading source');if(q.type==='NAT'){assert.ok(Number.isFinite(q.answer),q.id+' invalid NAT answer');assert.ok(q.tolerance==null||Number.isFinite(q.tolerance)&&q.tolerance>=0,q.id+' invalid tolerance');}else{assert.ok(Array.isArray(q.options)&&q.options.length===4,q.id+' requires 4 options');unique(Array.from(q.options),q.id+' duplicate options');for(const o of q.options)nonempty(o,q.id+' blank option');const a=q.type==='MCQ'?[q.answer]:q.answer;assert.ok(Array.isArray(a)&&a.length>0&&a.every(i=>Number.isInteger(i)&&i>=0&&i<q.options.length),q.id+' invalid answer index');unique(Array.from(a),q.id+' duplicate correct indexes');}}assert.deepEqual(expected.filter(s=>!ctx.QUESTIONS.some(q=>q.subject===s)),[]);});
test('question-bank inventory can generate exact CS and DA distributions',()=>{
  const q=ctx.QUESTIONS;const count=(f,m)=>q.filter(x=>f(x)&&x.marks===m).length;
  const c=filter=>[count(filter,1),count(filter,2)];const ga=c(x=>x.track==='GA'),cs=c(x=>x.track==='CS'),da=c(x=>x.track==='DA'),math=c(x=>x.subject==='cs-math'),other=c(x=>x.track==='CS'&&x.subject!=='cs-math');
  console.log('  inventory GA 1/2:',ga.join('/'),'CS:',cs.join('/'),'DA:',da.join('/'),'CS Math:',math.join('/'),'CS other:',other.join('/'));
  assert.ok(ga[0]>=5&&ga[1]>=5,'GA insufficient 1/2-mark inventory');assert.ok(da[0]>=25&&da[1]>=30,'DA insufficient 1/2-mark inventory');
  const mathPossibilities=Array.from({length:7},(_,m2)=>[13-2*m2,m2]).filter(([m1,m2])=>m1>=0&&m1<=math[0]&&m2<=math[1]&&25-m1>=0&&25-m1<=other[0]&&30-m2>=0&&30-m2<=other[1]);assert.ok(mathPossibilities.length>0,'Cannot allocate exactly 13 CS math marks plus 72 other marks');
});
test('module route renderer exports exist',()=>{for(const n of ['renderSyllabus','renderLibrary','renderVisualLab','renderPractice','renderMock','renderMistakes','renderResources'])assert.equal(typeof ctx[n],'function',n+' is not exported');});
test('visual lab deterministic outputs',()=>{
 const A=ctx.VisualLabAlgorithms; assert.ok(A,'Missing visual pure API');
 for(const method of ['bubble','selection','insertion'])assert.equal(JSON.stringify(A.sortSteps([4,2,2,1,6],method).at(-1).a),'[1,2,2,4,6]');
 assert.equal(JSON.stringify(A.sortSteps([4,2,2,1,6],'bubble').at(-1).a),'[1,2,2,4,6]');
 assert.equal(JSON.stringify(A.graphSteps('A-B,A-C,B-D,C-E','A','bfs').at(-1).visited),'["A","B","C","D","E"]');
 assert.equal(JSON.stringify(A.graphSteps('A-B,A-C,B-D,C-E','A','dfs').at(-1).visited),'["A","B","D","C","E"]');
 const schedule=A.scheduleSteps('0:5,1:3,2:1','fcfs',2).at(-1);
 assert.equal(schedule.t,9);assert.equal(JSON.stringify(schedule.ps.map(p=>p.finish)),'[5,8,9]');
 const fifo=A.pageSteps([7,0,1,2,0,3,0,4,2,3,0,3,2],3,'fifo').at(-1);assert.equal(fifo.faults,10);
 const lru=A.pageSteps([7,0,1,2,0,3,0,4,2,3,0,3,2],3,'lru').at(-1);assert.equal(lru.faults,9);
 const opt=A.pageSteps([7,0,1,2,0,3,0,4,2,3,0,3,2],3,'opt').at(-1);assert.equal(opt.faults,7);
 const gd=A.gradientSteps(0,0,0.05,20);assert.ok(gd.at(-1).loss<gd[0].loss);
 assert.equal(A.logicSteps('XOR',1,0).at(-1).output,1);assert.equal(A.logicSteps('XNOR',1,0).at(-1).output,0);
 const net=A.subnetSteps('192.168.1.34',27).at(-1);assert.equal(net.network,'192.168.1.32');assert.equal(net.broadcast,'192.168.1.63');assert.equal(net.hosts,30);
 assert.ok(Math.abs(A.probabilitySteps(.01,.99,.05).at(-1).post-.1666666666666667)<1e-9);
});
/* Root startup with small DOM/storage adapter. Does not represent browser UI testing. */
function bootApp(stored) {
  const listeners={},elements=new Map(),store=new Map();
  if(stored!==undefined) store.set('gate-devudu-v1',JSON.stringify(stored));
  function element(key){
    if(!elements.has(key))elements.set(key,{innerHTML:'',textContent:'',dataset:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},removeAttribute(){},addEventListener(){},querySelector:s=>element(key+' '+s),querySelectorAll:()=>[],focus(){},showModal(){},close(){}});
    return elements.get(key);
  }
  const a=vm.createContext({console,Date,URL,Math,Intl,setTimeout:()=>0,clearTimeout(){},document:{getElementById:element,querySelector:element,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},location:{protocol:'file:',hash:''},navigator:{},scrollTo(){},addEventListener:(event,fn)=>{listeners[event]=fn;}});
  a.window=a;a.globalThis=a;
  for(const rel of ['data/syllabus.js','data/questions.js','data/resources.js','js/app.js'])vm.runInContext(read(rel),a,{filename:rel});
  return {a,element,store,listeners};
}
test('app startup and theme persistence through GD state',()=>{
 const b=bootApp();
 assert.equal(b.a.GD.state.year,2028);assert.equal(b.a.GD.state.theme,'light');assert.ok(b.element('main').innerHTML.includes('Study Hub'));assert.ok(b.element('main').innerHTML.includes('No mocks completed yet'));
 b.element('theme').onclick();assert.equal(b.a.GD.state.theme,'dark');assert.equal(JSON.parse(b.store.get('gate-devudu-v1')).theme,'dark');
 const persisted=bootApp(JSON.parse(b.store.get('gate-devudu-v1')));assert.equal(persisted.a.GD.state.theme,'dark');
});
test('GD-007 legacy assessment route and explicit not-found page',()=>{
 const b=bootApp()
 b.a.renderMock=main=>{main.innerHTML='mock ready'}
 for(const hash of ['#assessment','#mock']){
   b.a.location.hash=hash
   b.listeners.hashchange()
   assert.equal(b.element('main').innerHTML,'mock ready')
   assert.equal(b.element('top-title').textContent,'Exam Studio')
 }
 for(const hash of ['#nope','#constructor','#<b>']){
   b.a.location.hash=hash
   b.listeners.hashchange()
   assert.match(b.element('main').innerHTML,/Page not found/)
   assert.match(b.element('main').innerHTML,/href="#dashboard"/)
 }
 b.a.location.hash=''
 b.listeners.hashchange()
 assert.match(b.element('main').innerHTML,/Study Hub/)
})
test('canonical progress keys agree between app and study module',()=>{
 const {a}=bootApp();vm.runInContext(read('js/study.js'),a);
 const rows=a.GD.topicRows();assert.ok(rows.length>0);
 for(const r of rows)assert.equal(r.key,a.GDStudy.keyOf(r.t),r.s.id+':'+r.t.id);
 const byKey=new Map();
 for(const r of rows){if(byKey.has(r.key)){assert.ok(r.t.sharedKey,r.s.id+' nonshared collision '+r.key);assert.equal(byKey.get(r.key).t.sharedKey,r.t.sharedKey);}else byKey.set(r.key,r);}
 console.log('  '+rows.length+' mapped topics, '+byKey.size+' unique mastery keys');
});
test('actual mock generator: 25 CS and 25 DA balanced draws',()=>{
 const exam=ctx.GD_EXAM;
 assert.ok(exam&&typeof exam.buildMock==='function','mock API unavailable');
 for(const track of ['CS','DA'])for(let i=0;i<25;i++){
   const qs=Array.from(exam.buildMock(track));
   assert.equal(qs.length,65);assert.equal(new Set(qs.map(q=>q.id)).size,65);
   assert.equal(qs.reduce((n,q)=>n+q.marks,0),100);
   const ga=qs.filter(q=>q.track==='GA'),core=qs.filter(q=>q.track===track);
   assert.equal(ga.length,10);assert.equal(ga.reduce((n,q)=>n+q.marks,0),15);
   assert.equal(core.length,55);assert.equal(core.reduce((n,q)=>n+q.marks,0),85);
   if(track==='CS'){assert.equal(core.filter(q=>q.subject==='cs-math').reduce((n,q)=>n+q.marks,0),13);assert.equal(core.filter(q=>q.subject!=='cs-math').reduce((n,q)=>n+q.marks,0),72);}
 }
 assert.throws(()=>exam.buildMock('CS',[]));
});
test('actual scoring: MCQ negatives, exact-set MSQ, NAT tolerance, summary',()=>{
 const e=ctx.GD_EXAM;const a={id:'a',subject:'cs-os',type:'MCQ',marks:1,answer:1,options:['a','b','c','d']},b={...a,id:'b',marks:2},c={id:'c',subject:'cs-os',type:'MSQ',marks:2,answer:[1,2],options:a.options},n={id:'n',subject:'cs-os',type:'NAT',marks:2,answer:3.5,tolerance:.01};
 assert.equal(e.score(a,1),1);assert.equal(e.score(a,2),-1/3);assert.equal(e.score(a,null),0);assert.equal(e.score(b,0),-2/3);
 assert.equal(e.score(c,[2,1]),2);assert.equal(e.score(c,[1]),0);assert.equal(e.score(c,[1,2,3]),0);assert.equal(e.score(c,[]),0);
 assert.equal(e.score(n,'3.509'),2);assert.equal(e.score(n,'3.52'),0);assert.equal(e.score(n,''),0);
 const s=e.summary([a,b,c,n],{a:1,b:0,c:[1,2]},{a:12,b:5,c:6});
 assert.equal(s.score,2.33);assert.equal(s.correct,2);assert.equal(s.incorrect,1);assert.equal(s.unattempted,1);assert.equal(s.total,7);
 const full=e.buildMock('DA');const answers=Object.fromEntries(Array.from(full,q=>[q.id,q.answer]));assert.equal(e.summary(full,answers).score,100);
 const empty=e.summary(full,{});assert.equal(empty.score,0);assert.equal(empty.unattempted,65);
});
test('scientific calculator safe grammar and timer format',()=>{
 const e=ctx.GD_EXAM;assert.equal(e.calculate('2+3*4'),14);assert.equal(e.calculate('2^3^2'),512);assert.equal(e.calculate('-2^2'),-4);assert.equal(e.calculate('sqrt(16)+log(100)+3!'),12);assert.ok(Math.abs(e.calculate('sin(30)',true)-.5)<1e-10);assert.equal(e.calculate('1e3/2'),500);
 for(const x of ['1/0','alert(1)','globalThis','2;;3','sqrt(-1)','999!'])assert.throws(()=>e.calculate(x),x);
 assert.equal(e.timeString(10800000),'03:00:00');assert.equal(e.timeString(-1),'00:00:00');
});
test('malformed persisted roadmap and mock draft are discarded safely',()=>{
 const b=bootApp({version:1,theme:'dark',roadmaps:{2028:Array(9).fill(null)},mockDraft:{deadline:0}});
 assert.equal(b.a.GD.state.theme,'dark');
 assert.equal(b.a.GD.state.mockDraft,null);
 assert.equal(b.a.GD.state.roadmaps[2028],undefined);
 const invalid=bootApp({version:12345});assert.equal(invalid.a.GD.state.version,1);assert.equal(invalid.a.GD.state.theme,'light');
});
test('valid active mock survives state normalization on reload',()=>{
 const qs=ctx.GD_EXAM.buildMock('CS'),now=Date.now(),id='example-session';
 const backup={version:1,mockDraft:{id,track:'CS',questions:Array.from(qs,q=>q.id),index:0,answers:{},reviews:{},visited:{[qs[0].id]:true},seconds:{},deadline:now+10800000,startedAt:now,activeSince:now}};
 const b=bootApp(backup);assert.equal(b.a.GD.state.mockDraft.id,id);assert.equal(b.a.GD.state.mockDraft.deadline,backup.mockDraft.deadline);assert.equal(b.a.GD.state.mockDraft.questions.length,65);
});
LIMITS.push('Node-based contract checks do not exercise actual browser layout, keyboard interactions, service-worker cache activation/offline operation, or mobile rendering.');
LIMITS.push('Question schemas, scoring and allocation checked; not an independent manual mathematical review of all '+ctx.QUESTIONS.length+' questions, official future syllabi, or individual external resource access.');
console.log('\n'+PASSES.length+' checks passed; '+FAILS.length+' failed.');
for(const l of LIMITS)console.log('LIMITATION:',l);
if(FAILS.length)process.exitCode=1;
