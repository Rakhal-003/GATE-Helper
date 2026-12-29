// Maintainer-only generator; the app consumes checked-in static JavaScript.
// CSV source rows are audited mappings, not a claim of independent review.
import { readFileSync, writeFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const fields = ['paper','section','official_phrase','objective','subject_id','topic_id','lesson_id','chapter_title','status','gap'];
const sources = ['CS_FOUNDATIONS','CS_SYSTEMS','DA','GA'].map(name => 'docs/SYLLABUS_DEPTH_'+name+'.csv');
const output = ['dist/data/syllabus-depth-objectives.js','docs/SYLLABUS_DEPTH_COMBINED.csv'];
const read = path => readFileSync(new URL(path, root), 'utf8');
const compare = (a,b) => a.length === b.length && a.every((v,i) => v === b[i]);
const ensure = (ok,message) => { if (!ok) throw Error(message); };

// Deliberately handles escaped quotes, CRLF and line breaks inside quoted cells.
export function parseCsv(text) {
  const rows=[]; let row=[],cell='',quoted=false,closed=false;
  text=text.replace(/^\uFEFF/,'');
  const pushCell=()=>{row.push(cell);cell='';closed=false};
  const pushRow=()=>{pushCell();rows.push(row);row=[]};
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(quoted){
      if(ch==='"'){
        if(text[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}
      }else cell+=ch;
    }else if(ch===',' ){pushCell()}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;pushRow()}
    else if(ch==='"'&&!cell&&!closed){quoted=true}
    else {ensure(!closed&&ch!=='"','Malformed CSV quoted field');cell+=ch}
  }
  ensure(!quoted,'Unterminated quoted CSV field');
  if(cell||closed||row.length) pushRow();
  return rows;
}
const serializeCsv = rows => rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';

// Use the browser's actual script order rather than creating a parallel data model.
export function loadLearningData(){
  const window={}, ctx=createContext({window});
  const scripts=[...read('dist/index.html').matchAll(/<script\b[^>]*\bsrc="\.\/([^"]+)"/g)].map(m=>m[1]);
  const names=new Set(['data/syllabus.js','data/concepts.js','data/concepts-cs.js','data/concepts-da.js','data/concepts-shared.js',
    'data/syllabus-depth-cs-foundations.js','data/syllabus-depth-cs-systems.js','data/syllabus-depth-da.js','data/concepts-merge.js',
    'data/programming-cs.js','data/programming-algorithms.js','data/programming-da.js','data/cs-hardware.js','data/cs-theory.js',
    'data/cs-systems.js','data/cs-networks.js','data/cs-aptitude.js','data/da-database.js','data/da-machine-learning.js',
    'data/da-artificial-intelligence.js','js/programming-lessons.js','js/syllabus-depth.js']);
  for(const p of scripts){
    if(!names.delete(p))continue;
    runInContext(read('dist/'+p),ctx,{filename:p});
  }
  ensure(names.size===0,'Missing learning scripts from HTML: '+[...names].join(', '));
  return {window,ctx};
}
export function generateArtifacts(){
  const {window}=loadLearningData();
  const csvRows=[],objectives=[],seen=new Set();
  const counts={CS:0,DA:0,GA:0};
  const byTarget=new Set();
  for(const source of sources){
    const [header,...rows]=parseCsv(read(source));
    ensure(compare(header,fields),'Unexpected CSV header: '+source);
    for(let i=0;i<rows.length;i++){
      const cells=rows[i],at=source+':'+(i+2);
      ensure(cells.length===fields.length,'Unexpected CSV field count at '+at);
      const r=Object.fromEntries(fields.map((f,j)=>[f,cells[j]]));
      const {paper,section,official_phrase:phrase,objective,subject_id:subject,topic_id:topic,lesson_id:lesson,chapter_title:title,status,gap}=r;
      ensure(paper in counts&&/^\d+$/.test(section)&&phrase&&objective&&status&&gap,'Missing audit identity at '+at);
      const key=[paper,section,objective].join('\x00');
      ensure(!seen.has(key),'Duplicate paper/section/objective at '+at); seen.add(key);
      const s=window.SYLLABUS.find(s=>s.track===paper&&s.id===subject);
      ensure(s?.topics.some(t=>t.id===topic),'Invalid paper/subject/topic at '+at);
      ensure(lesson.startsWith(subject+'/'+topic+'/'),'Lesson outside its exact parent at '+at);
      const course=window.programmingTopicLessons(subject,topic).find(l=>l.id===lesson);
      const concept=window.deepLessons.find(l=>l.id===lesson);
      ensure(!(course&&concept),'Lesson ID ambiguous between course and concept at '+at);
      let chapter='';
      if(course){
        ensure(course.chapters.filter(c=>c.title===title).length===1,'Unresolved or ambiguous chapter at '+at+': '+title);
        chapter=title;
      }else{
        ensure(concept&&(!title||title===concept.title),'Unresolved or mismatched concept at '+at+': '+lesson);
      }
      const item={paper,section:Number(section),phrase,objective,subject,topic,lesson,chapter,status,gap};
      ensure(window.GD_DEPTH.target(item),'Runtime could not resolve target at '+at);
      counts[paper]++; byTarget.add(lesson+'\x00'+chapter); objectives.push(item); csvRows.push(cells);
    }
  }
  const result=[
    '// Generated by node scripts/syllabus-depth.mjs; edit the source CSVs, not this file.\n// Each entry is an audited objective mapping; independent educational review is still pending.\nwindow.GATE_DEPTH_OBJECTIVES = [\n'+objectives.map(r=>'  '+JSON.stringify(r)).join(',\n')+'\n];\n',
    serializeCsv([fields,...csvRows])
  ];
  return {files:output.map((path,i)=>({path,contents:result[i]})),counts,objectives,targets:byTarget.size};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  ensure(args.length===0||compare(args,['--check']),'Usage: node scripts/syllabus-depth.mjs [--check]');
  const generated=generateArtifacts();
  for(const file of generated.files){
    if(args[0]==='--check')ensure(read(file.path)===file.contents,file.path+' is stale; run node scripts/syllabus-depth.mjs');
    else writeFileSync(new URL(file.path,root),file.contents);
  }
  console.log('Syllabus objective mappings: '+JSON.stringify(generated.counts)+'; '+generated.targets+' unique exact lesson/chapter targets.');
}
