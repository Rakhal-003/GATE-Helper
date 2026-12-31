import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';

globalThis.window=globalThis;
await import('../dist/data/syllabus.js');
await import('../dist/data/pyq-references.js');
for(const file of readdirSync(new URL('../dist/data/pyq/',import.meta.url))){
  if(file.endsWith('.js'))await import('../dist/data/pyq/'+file);
}
await import('../dist/js/roadmap-weights.js');
const weights=window.GD_ROADMAP_WEIGHTS;

for(const track of ['CS','DA']){
  test(track+' subject priorities match an independent paper-by-paper count',()=>{
    const papers=PYQ_PAPERS.filter(p=>p.paper===track);
    const subjects=SYLLABUS.filter(s=>s.track===track||s.track==='GA');
    const expected={};
    for(const paper of papers){
      const rows=PYQ_REFERENCES.filter(r=>r.id.startsWith(paper.id+'-Q')&&r.scope==='current');
      assert.ok(rows.length,paper.id);
      for(const row of rows){
        assert.ok(subjects.some(s=>s.id===row.subject&&s.topics.some(t=>t.id===row.topic)),row.id);
      }
      for(const subject of subjects){
        const sum=rows.filter(r=>r.subject===subject.id).reduce((total,r)=>total+r.marks,0);
        if(sum)expected[subject.id]=(expected[subject.id]||0)+sum;
      }
    }
    const result=weights(PYQ_REFERENCES,track);
    assert.deepEqual(result,{paperCount:papers.length,marks:expected});
    assert.equal(Object.values(result.marks).reduce((a,b)=>a+b,0),track==='CS'?2212:281);
  });
}

test('count current marks per set, including GA only from that track',()=>{
  const row={year:2026,paper:'CS',set:1,subject:'cs-math',scope:'current',marks:2};
  const inputs=[row,{...row,marks:1},{...row,set:2,subject:'ga'},
    {...row,year:2025,scope:'legacy'},{...row,year:2024,scope:'unresolved'},
    {...row,year:2023,scope:undefined},{...row,year:2022,marks:NaN},
    {...row,paper:'DA',subject:'ga',marks:1}];
  assert.deepEqual(weights(inputs,'CS'),{paperCount:2,marks:{'cs-math':3,ga:2}});
  assert.deepEqual(weights(inputs,'DA'),{paperCount:1,marks:{ga:1}});
  assert.deepEqual(weights([], 'CS'),{paperCount:0,marks:{}});
  assert.deepEqual(weights(inputs,'All'),{paperCount:0,marks:{}});
});
