import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

global.window=globalThis;
await import('../dist/data/syllabus.js');
await import('../dist/data/pyq-references.js');
await import('../dist/js/pyq.js');
const rows=window.PYQ_REFERENCES, pyq=window.GD_PYQ;
const one=id=>rows.find(r=>r.id===id);
const identity=r=>[r.year,r.paper,r.set,r.number].join(':');

test('PYQ index contains unique official master question references and exact syllabus mappings',()=>{
  assert.equal(rows.length,56);
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
  assert.equal(new Set(rows.map(identity)).size,rows.length);
  const sessions=new Set();
  for(const r of rows){
    const subject=SYLLABUS.find(s=>s.id===r.subject&&s.track===r.paper);
    assert.ok(subject?.topics.some(t=>t.id===r.topic),r.id+' syllabus topic');
    assert.ok(r.number>=1&&r.number<=65,r.id);
    assert.ok(Number.isInteger(r.paperPage)&&r.paperPage>0,r.id+' paper page');
    assert.ok(Number.isInteger(r.keyPage)&&r.keyPage>0,r.id+' key page');
    assert.ok([1,2].includes(r.marks),r.id+' marks');
    assert.ok(['MCQ','MSQ','NAT'].includes(r.type),r.id+' type');
    assert.ok(r.type==='MCQ'?/^[A-D]$/.test(r.answer):r.type==='MSQ'?/^[A-D](, [A-D])*$/.test(r.answer):/^-?\d+(\.\d+)? to -?\d+(\.\d+)?$/.test(r.answer),r.id+' key format');
    assert.equal(r.reviewed,'2026-12-28');
    assert.equal(r.keyStatus,r.year===2024?'final':'published',r.id+' final distinction');
    for(const url of [r.paperUrl,r.keyUrl]){
      const u=new URL(url);
      assert.equal(u.protocol,'https:');
      assert.ok(['gate2025.iitr.ac.in','gate2026.iitg.ac.in'].includes(u.hostname));
      assert.match(u.pathname,/\.pdf$/);
    }
    assert.ok(!('prompt' in r)&&!('options' in r)&&!('questionText' in r),'reference-only data');
    sessions.add([r.year,r.paper,r.set,r.officialSession].join(':'));
  }
  assert.deepEqual([...sessions],['2024:CS:1:5','2024:DA:1:1','2026:CS:1:3','2026:CS:2:4','2026:DA:1:8']);
});

test('official key evidence and final-key label remain distinct',()=>{
  const old=one('2024-CS1-Q47'),current=one('2026-CS1-Q34');
  assert.equal(old.answer,'A, B');
  assert.equal(old.keyPage,2);
  assert.equal(old.marks,2);
  assert.equal(pyq.keyLabel(old),'Official final key');
  assert.equal(current.answer,'9 to 9');
  assert.equal(current.paperPage,24);
  assert.equal(current.keyPage,1);
  assert.match(pyq.keyLabel(current),/final status not confirmed/);
  assert.equal(one('2026-CS2-Q17').officialSession,4);
  assert.equal(one('2026-DA-Q12').answer,'C');
});

test('filtering separates CS and DA even when a topic ID overlaps',()=>{
  assert.equal(pyq.filter(rows,{paper:'DA',year:'2024'}).length,2);
  assert.equal(pyq.filter(rows,{paper:'CS',year:'2026',subject:'cs-ds',topic:'c'}).length,3);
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
  assert.match(pyq.markup(),/starter index, not all papers or questions/);
  assert.match(pyq.markup(),/internet connection/);
  assert.doesNotMatch(pyq.markup(),/<script|<iframe|<img/);
  const source=fs.readFileSync(new URL('../dist/js/pyq.js',import.meta.url),'utf8');
  assert.doesNotMatch(source,/\b(?:fetch|localStorage|indexedDB)\b/,'catalogue does not fetch or introduce storage');
});
