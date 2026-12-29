// Focused, dependency-free checks for the syllabus catalogue, not expert review.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInContext} from 'node:vm';
import {loadLearningData,generateArtifacts,parseCsv} from '../scripts/syllabus-depth.mjs';

const root=new URL('../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const {window,ctx}=loadLearningData();
runInContext(read('dist/data/syllabus-depth-objectives.js'),ctx);
const rows=window.GD_DEPTH.entries();
const contentText=s=>typeof s==='string'&&s.trim().length>0;
const contentSteps=s=>Array.isArray(s)&&s.length>=2&&s.every(contentText);

test('syllabus CSV parser preserves commas, escaped quotes, CRLF and multiline cells',()=>{
  assert.deepEqual(parseCsv('a,b\r\n"c,d","e""f"\r\n"g\nh",i'),[['a','b'],['c,d','e"f'],['g\nh','i']]);
  assert.throws(()=>parseCsv('"unterminated'));
  assert.throws(()=>parseCsv('"closed"garbage'));
});
test('generated static objective catalogue and combined CSV stay synchronized with source mappings',()=>{
  const generated=generateArtifacts();
  for(const f of generated.files)assert.equal(read(f.path),f.contents,f.path+' must be regenerated');
  assert.equal(rows.length,668);
  assert.deepEqual(generated.counts,{CS:446,DA:174,GA:48});
  assert.equal(generated.targets,357);
  assert.equal(new Set(rows.map(r=>[r.paper,r.section,r.objective].join('\0'))).size,rows.length);
});
test('every audited objective resolves to its precise paper, topic and lesson or chapter; all parent topics mapped',()=>{
  const mapped=new Set();
  for(const row of rows){
    const subject=window.SYLLABUS.find(s=>s.id===row.subject);
    assert.equal(subject.track,row.paper,row.objective);
    assert.ok(subject.topics.some(t=>t.id===row.topic),row.objective);
    mapped.add(row.subject+'/'+row.topic);
    const got=window.GD_DEPTH.target(row);
    assert.ok(got,row.objective);
    assert.equal(got.subject,row.subject);
    assert.equal(got.topic,row.topic);
    assert.ok(/independent/i.test(row.gap)&&/pending|still useful/i.test(row.gap),row.objective+' must not claim expert sign-off');
    if(row.chapter){
      assert.equal(got.course,row.lesson);
      const course=window.programmingTopicLessons(row.subject,row.topic).find(l=>l.id===row.lesson);
      assert.equal(course.chapters[got.chapter].title,row.chapter);
      assert.ok(!got.concept);
    }else{
      assert.equal(got.concept,row.lesson);
      assert.ok(!got.course);
    }
  }
  for(const s of window.SYLLABUS) for(const t of s.topics)assert.ok(mapped.has(s.id+'/'+t.id),s.id+'/'+t.id);
  assert.equal(mapped.size,152);
});
test('new supplementary lessons have worked reasoning, examples, original exam problems and alternate cases',()=>{
  const lessons=[...window.csFoundationDepthLessons,...window.csSystemDepthLessons,...window.daDepthLessons];
  assert.equal(lessons.length,31);
  assert.equal(new Set(lessons.map(l=>l.id)).size,31);
  for(const l of lessons){
    assert.ok(rows.some(r=>r.lesson===l.id),l.id+' not linked');
    assert.equal(window.deepLessons.find(x=>x.id===l.id),l,l.id+' not merged');
    for(const field of ['id','title','source','goal','predict','idea','mistake','revision'])assert.ok(contentText(l[field]),l.id+' missing '+field);
    assert.ok(contentSteps(l.reasoning),l.id+' lacks reasoning');
    assert.ok(contentText(l.visual.caption)&&l.visual.headers.length>=2&&l.visual.rows.length>=2,l.id+' lacks visual explanation');
    for(const row of l.visual.rows)assert.equal(row.length,l.visual.headers.length,l.id+' malformed table');
    assert.ok(l.formulas.length>=1&&l.formulas.every(f=>contentText(f.expression)&&contentText(f.meaning)),l.id+' lacks explained formulas');
    for(const ex of [l.worked,l.exam])assert.ok(contentText(ex.question)&&contentSteps(ex.steps),l.id+' lacks worked example');
    assert.ok(contentText(l.exam.answer)&&contentText(l.exam.trap),l.id+' lacks exam solution');
    assert.ok(l.practice.length>=2&&l.practice.every(p=>p.length===2&&p.every(contentText)),l.id+' lacks practice/checks');
    const {prompt,cases}=l.exploration;
    assert.ok(contentText(prompt)&&cases.length>=2,l.id+' lacks alternate worked inputs');
    assert.equal(new Set(cases.map(c=>c.label)).size,cases.length);
    // Variant prompts can be identical when the selected label changes the input.
    assert.equal(new Set(cases.map(c=>JSON.stringify([c.question,c.steps,c.answer]))).size,cases.length,l.id+' variants must change the worked reasoning or result');
    for(const c of cases)assert.ok(contentText(c.label)&&contentText(c.question)&&contentSteps(c.steps)&&contentText(c.answer),l.id+' malformed worked case');
  }
});
test('objective catalogue, lesson renderer helper and new lessons are loaded and cached offline',()=>{
  const html=read('dist/index.html'),sw=read('dist/service-worker.js');
  for(const p of ['data/syllabus-depth-cs-foundations.js','data/syllabus-depth-cs-systems.js','data/syllabus-depth-da.js','data/syllabus-depth-objectives.js','js/syllabus-depth.js']){
    assert.ok(html.includes('./'+p),p+' missing from HTML');
    assert.ok(sw.includes('./'+p),p+' missing from offline manifest');
  }
});
