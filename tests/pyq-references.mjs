import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {createHash} from 'node:crypto';

global.window=globalThis;
await import('../dist/data/syllabus.js');
await import('../dist/data/pyq-references.js');
await import('../dist/data/pyq/2024-CS1.js');
await import('../dist/data/pyq/2024-DA.js');
await import('../dist/data/pyq/2026-CS1.js');
await import('../dist/data/pyq/2026-CS2.js');
await import('../dist/data/pyq/2026-DA.js');
await import('../dist/data/pyq/2024-CS2.js');
await import('../dist/data/pyq/2025-CS1.js');
await import('../dist/data/pyq/2025-CS2.js');
await import('../dist/data/pyq/2025-DA.js');
await import('../dist/data/pyq/2022-CS1.js');
await import('../dist/data/pyq/2021-CS1.js');
await import('../dist/data/pyq/2021-CS2.js');
await import('../dist/data/pyq/2023-CS1.js');
await import('../dist/data/pyq/2020-CS1.js');
await import('../dist/data/pyq/2014-CS1.js');
await import('../dist/data/pyq/2014-CS2.js');
await import('../dist/data/pyq/2014-CS3.js');
await import('../dist/data/pyq/2019-CS2.js');
await import('../dist/data/pyq/2012-CS1.js');
await import('../dist/data/pyq/2015-CS1.js');
await import('../dist/data/pyq/2015-CS2.js');
await import('../dist/data/pyq/2015-CS3.js');
await import('../dist/data/pyq/2018-CS1.js');
await import('../dist/data/pyq/2017-CS1.js');
await import('../dist/data/pyq/2017-CS2.js');
await import('../dist/data/pyq/2016-CS1.js');
await import('../dist/data/pyq/2016-CS2.js');
await import('../dist/js/assessment.js');
await import('../dist/js/pyq.js');
const rows=window.PYQ_REFERENCES, pyq=window.GD_PYQ;
const baseline=rows.filter(r=>r.reviewed==='2026-12-28');
const one=id=>rows.find(r=>r.id===id);
const identity=r=>[r.year,r.paper,r.set,r.number].join(':');

test('PYQ index contains unique official master question references and exact syllabus mappings',()=>{
  assert.equal(baseline.length,56);
  assert.equal(createHash('sha256').update(JSON.stringify(baseline.map(({scope,scopeReason,...row})=>row))).digest('hex'),'3841e562d6f16f4de713224b73683ba5559350f718f1696219e9c56e00e0f2e0','original 56 reference records unchanged');
  // Immutable metadata is checked for every previously released paper, not
  // just the 56 earliest records. Scope annotations may be revised by audit.
  const released=rows.filter(r=>r.year>=2024);
  assert.equal(released.length,585);
  const immutable=({scope,scopeReason,keyStatus,...row})=>row;
  assert.equal(createHash('sha256').update(JSON.stringify(released.map(immutable))).digest('hex'),'880ccb5639448c9f619d734d1fa777f14d3df89d4d0d027e9fcba4075d210f7e');
  assert.equal(window.PYQ_PAPERS.length,27);
  assert.equal(new Set(window.PYQ_PAPERS.map(p=>p.id)).size,27);
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
  assert.equal(new Set(rows.map(identity)).size,rows.length);
  const sessions=new Set();
  for(const r of rows){
    const subject=SYLLABUS.find(s=>s.id===r.subject&&(s.track===r.paper||s.track==='GA'));
    assert.ok(['current','legacy','unresolved'].includes(r.scope),r.id+' scope');
    assert.ok(subject?.topics.some(t=>t.id===r.topic)||(r.scope!=='current'&&['legacy','unresolved'].includes(r.subject)&&typeof r.scopeReason==='string'),r.id+' syllabus topic');
    assert.ok(r.number>=1&&r.number<=65,r.id);
    assert.ok(Number.isInteger(r.paperPage)&&r.paperPage>0,r.id+' paper page');
    assert.ok(Number.isInteger(r.keyPage)&&r.keyPage>0,r.id+' key page');
    assert.ok([1,2].includes(r.marks),r.id+' marks');
    assert.ok(['MCQ','MSQ','NAT'].includes(r.type),r.id+' type');
    assert.notEqual(window.GD_EXAM.scorePYQ(r,null).score,null,r.id+' validated key format');
    assert.match(r.reviewed,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(['final','published'].includes(r.keyStatus),r.id+' key status');
    for(const url of [r.paperUrl,r.keyUrl]){
      const u=new URL(url);
      assert.equal(u.protocol,'https:');
      assert.ok(['gate2025.iitr.ac.in','gate2026.iitg.ac.in','gate2027.iitm.ac.in','gate2024.iisc.ac.in','gate.iitk.ac.in'].includes(u.hostname));
      assert.match(u.pathname,/\.pdf$/);
    }
    assert.ok(!('prompt' in r)&&!('options' in r)&&!('questionText' in r),'reference-only data');
    if(baseline.includes(r)) sessions.add([r.year,r.paper,r.set,r.officialSession].join(':'));
  }
  assert.deepEqual([...sessions],['2024:CS:1:5','2024:DA:1:1','2026:CS:1:3','2026:CS:2:4','2026:DA:1:8']);
});

test('official key evidence and final-key label remain distinct',()=>{
  const old=one('2024-CS1-Q47'),current=one('2026-CS1-Q34');
  assert.equal(old.answer,'A, B');
  assert.equal(old.keyPage,2);
  assert.equal(old.marks,2);
  assert.equal(pyq.keyLabel(old),'Official final key');
  for(const id of ['2025-CS1','2025-CS2'])assert.equal(pyq.keyLabel(window.PYQ_PAPERS.find(p=>p.id===id)),'Official final key');
  assert.match(pyq.keyLabel(window.PYQ_PAPERS.find(p=>p.id==='2025-DA')),/final status not confirmed/);
  assert.equal(current.answer,'9 to 9');
  assert.equal(current.paperPage,24);
  assert.equal(current.keyPage,1);
  assert.match(pyq.keyLabel(current),/final status not confirmed/);
  assert.equal(one('2026-CS2-Q17').officialSession,4);
  assert.equal(one('2026-DA-Q12').answer,'C');
});

test('CS scope review retains 54 audited flags with syllabus-linked reasons',()=>{
  const audited=rows.filter(r=>r.year>=2024&&r.paper==='CS'&&r.scopeReason);
  assert.equal(audited.length,54);
  assert.equal(audited.filter(r=>r.scope==='current').length,42);
  assert.equal(audited.filter(r=>r.scope==='unresolved').length,12);
  for(const r of audited){
    assert.ok(r.scopeReason.length>40,r.id);
    assert.match(r.scopeReason,/GATE 2027|gate2027\.iitm\.ac\.in/i,r.id);
  }
  assert.ok(rows.filter(r=>r.paper==='DA').every(r=>!r.scopeReason),'DA outside this audit');
});

test('filtering separates CS and DA even when a topic ID overlaps',()=>{
  assert.equal(pyq.filter(baseline,{paper:'DA',year:'2024'}).length,2);
  assert.equal(pyq.filter(baseline,{paper:'CS',year:'2026',subject:'cs-ds',topic:'c'}).length,3);
  assert.deepEqual(pyq.filter(rows,{paper:'DA',subject:'cs-math',topic:'rv'}),[]);
  assert.equal(pyq.filter(rows,{paper:'CS',year:2007}).length,0);
});

test('tracker records keep legacy schema and sets, not global official session numbers',()=>{
  const ref=one('2026-CS2-Q17');
  const record=pyq.trackerRecord(ref);
  assert.deepEqual(record,{paper:'CS',year:2026,number:17,subject:'cs-ds',session:2,status:'Unsolved'});
  assert.ok(pyq.sameIdentity(record,{...record,status:'Solved',subject:'cs-alg'}));
  assert.ok(!pyq.sameIdentity(record,{...record,session:1}));
  assert.ok(!pyq.sameIdentity(record,{...record,session:ref.officialSession}));
  assert.ok(!pyq.sameIdentity(record,{...record,paper:'DA'}));
});

test('offline catalogue displays source page anchors, answer reveal and existing status',()=>{
  const ref=one('2024-CS1-Q47');
  const card=pyq.renderCard(ref,{status:'Solved'});
  assert.match(card,/#page=29"/);
  assert.match(card,/#page=2"/);
  assert.match(card,/<details><summary>Show answer reference<\/summary>/);
  assert.match(card,/<strong>A, B<\/strong>/);
  assert.match(card,/Tracked: Solved/);
  assert.match(card,/disabled/);
  assert.match(card,/Official final key/);
  assert.match(pyq.renderCard(one('2026-CS1-Q11')),/final status not confirmed/);
  assert.match(pyq.markup(),/earlier years are not indexed/);
  assert.match(pyq.markup(),/internet connection/);
  assert.doesNotMatch(pyq.markup(),/<script|<iframe|<img/);
  const source=fs.readFileSync(new URL('../dist/js/pyq.js',import.meta.url),'utf8');
  assert.doesNotMatch(source,/\b(?:fetch|localStorage|indexedDB)\b/,'catalogue does not fetch or introduce storage');
});

test('2024-DA pilot retains marks-to-all and key ranges; all registered papers are complete',()=>{
  const pilot=rows.filter(r=>r.year===2024&&r.paper==='DA');
  assert.deepEqual(pilot.map(r=>r.number).sort((a,b)=>a-b),Array.from({length:65},(_,i)=>i+1));
  assert.equal(pilot.reduce((s,r)=>s+r.marks,0),100);
  assert.equal(pilot.filter(r=>r.subject==='ga').length,10);
  assert.equal(pyq.filter(pilot,{scope:'current'}).length,62);
  assert.equal(pyq.filter(pilot,{scope:'unresolved'}).length,3);
  assert.ok(pilot.every(r=>r.keyStatus==='final'));
  assert.equal(one('2024-DA-Q59').answer,'MTA');
  assert.equal(one('2024-DA-Q62').answer,'0.12 to 0.13');
  assert.equal(one('2024-DA-Q65').answer,'0.062 to 0.063');
  assert.equal(rows.length,1755);
  for(const p of window.PYQ_PAPERS){
    const group=rows.filter(r=>r.id.startsWith(p.id+'-Q'));
    assert.deepEqual(group.map(r=>r.number).sort((a,b)=>a-b),Array.from({length:65},(_,i)=>i+1),p.id);
    assert.equal(group.reduce((sum,r)=>sum+r.marks,0),100,p.id);
    assert.equal(group.filter(r=>r.subject==='ga').reduce((sum,r)=>sum+r.marks,0),15,p.id);
    // Check every accepted key through the real scoring engine, not only metadata.
    let total=0;
    for(const r of group){
      for(const a of r.answer.split(/\s+OR\s+/)){
        const input=a==='MTA'?null:r.type==='MSQ'?a.split(',').map(x=>x.trim()):r.type==='NAT'?a.split(/\s+to\s+/)[0]:a;
        assert.equal(window.GD_EXAM.scorePYQ(r,input).score,r.marks,r.id+' key '+a);
        if(r.type==='NAT'&&a.includes(' to '))assert.equal(window.GD_EXAM.scorePYQ(r,a.split(' to ')[1]).score,r.marks,r.id+' upper bound');
      }
      total+=r.marks;
    }
    assert.equal(total,100,p.id);
  }
});

test('all registered paper scripts are loaded in dependency order and precached for offline use',()=>{
  const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  const worker=fs.readFileSync(new URL('../dist/service-worker.js',import.meta.url),'utf8');
  const registry=html.indexOf('./data/pyq-references.js'),ui=html.indexOf('./js/pyq.js');
  assert.ok(registry>=0&&ui>registry);
  for(const paper of window.PYQ_PAPERS){
    const path='./data/pyq/'+paper.id+'.js';
    assert.ok(html.indexOf(path)>registry&&html.indexOf(path)<ui,paper.id+' order');
    assert.ok(worker.includes("'"+path+"'"),paper.id+' precache');
  }
});

test('2027 practice selects only exact current CS topic and verified keys, without changing source IDs',()=>{
  for(const p of window.PYQ_PAPERS){
    const selected=pyq.alignedRows(p);
    if(p.paper==='DA'){assert.deepEqual(selected,[]);continue;}
    const source=rows.filter(r=>r.id.startsWith(p.id+'-Q'));
    assert.deepEqual(selected.map(r=>r.number),source.filter(r=>r.scope==='current'&&(!r.linkedTo||source.some(first=>first.number===r.linkedTo&&first.scope==='current'))).map(r=>r.number));
    const sheet=pyq.freshSheet(p.id,100000,'current2027');
    assert.deepEqual(sheet.questionNumbers,selected.map(r=>r.number));
    assert.equal(sheet.mode,'current2027');
    assert.equal(sheet.index,selected[0].number);
    assert.equal(sheet.deadline,100000+Math.ceil(p.durationMinutes*selected.reduce((sum,r)=>sum+r.marks,0)/p.totalMarks)*60000);
    assert.deepEqual(pyq.normalizeSheet(sheet),sheet);
    assert.equal(pyq.normalizeSheet({...sheet,questionNumbers:[1,1]}),null);
    assert.equal(pyq.normalizeSheet({...sheet,index:p.questionCount+1}),null);
    const excluded=source.find(r=>r.scope!=='current');
    if(excluded)assert.equal(pyq.normalizeSheet({...sheet,answers:{[excluded.number]:'A'}}),null);
    const original=pyq.freshSheet(p.id,100000);
    assert.equal(original.mode,undefined);
    assert.equal(original.deadline,100000+p.durationMinutes*60000);
    assert.deepEqual(pyq.normalizeSheet(original),original);
  }
});
test('2021 labels preserve sectional numbering, key alternatives and actual source anchors',()=>{
  const a=one('2021-CS1-Q9'),b=one('2021-CS1-Q33');
  assert.equal(a.sourceNumber,9);assert.equal(a.sourceSection,'GA');
  assert.equal(b.sourceNumber,23);assert.equal(b.sourceSection,'CS');
  assert.equal(one('2021-CS2-Q1').paperPage,46);
  for(const v of ['C','D'])assert.equal(GD_EXAM.scorePYQ(a,v).score,a.marks);
  for(const v of ['819','820','205'])assert.equal(GD_EXAM.scorePYQ(b,v).score,b.marks);
  assert.equal(GD_EXAM.scorePYQ(b,'500').score,0);
  assert.match(pyq.markup(),/–2026 and DA 2024–2026/);
});

test('2012 linked questions obey original negative-marking and gate rules',()=>{
  const pair=[{number:52,type:'MCQ',marks:2,answer:'A',keyStatus:'published'},
              {number:53,type:'MCQ',marks:2,answer:'B',keyStatus:'published',linkedTo:52}];
  const evalPair=responses=>pyq.evaluateRows(pair,responses).map(x=>x.out.score);
  assert.deepEqual(evalPair({52:'A',53:'B'}),[2,2]);
  assert.deepEqual(evalPair({52:'A',53:'D'}),[2,0]);
  assert.deepEqual(evalPair({52:'C',53:'B'}),[-2/3,0]);
  assert.deepEqual(evalPair({53:'B'}),[0,0]);
  assert.deepEqual(evalPair({}),[0,0]);
  assert.equal(pyq.evaluateRows(pair,{53:'B'})[1].out.linkedBlocked,true);
  assert.equal(pyq.evaluateRows([pair[1]],{53:'B'})[0].out.score,null);
});

test('2012 booklet A linked metadata uses exact original slot and official score',()=>{
  const group=rows.filter(r=>r.id.startsWith('2012-CS1-Q'));
  assert.deepEqual(group.filter(r=>r.linkedTo).map(r=>[r.number,r.linkedTo]),[[53,52],[55,54]]);
  const responses=Object.fromEntries(group.filter(r=>r.answer!=='MTA').map(r=>[r.number,r.answer]));
  assert.equal(pyq.evaluateRows(group,responses).reduce((n,r)=>n+r.out.score,0),100);
  assert.equal(one('2012-CS1-Q56').sourceSection,'GA');
  assert.equal(one('2012-CS1-Q1').officialSession,null);
});

test('2017 scoring follows the printed decimal penalties without altering previous papers',()=>{
  for(const id of ['2017-CS1','2017-CS2']){
    const group=rows.filter(r=>r.id.startsWith(id+'-Q'));
    for(const r of group.filter(r=>r.type==='MCQ'&&r.answer!=='MTA')){
      const wrong=['A','B','C','D'].find(v=>!r.answer.includes(v));
      if(wrong)assert.equal(GD_EXAM.scorePYQ(r,wrong).score,r.marks===1?-.33:-.66);
    }
  }
  const modern=one('2024-CS1-Q11');
  assert.equal(GD_EXAM.scorePYQ(modern,'A').score,-modern.marks/3);
});
