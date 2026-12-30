import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const load=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const KEY='gate-devudu-v1';
const plain=v=>JSON.parse(JSON.stringify(v));
const stamp=1_780_000_000_000;
const sheet=(paperId='2024-CS1',extra={})=>({
 version:1,paperId,startedAt:stamp,deadline:stamp+10800000,index:1,
 answers:{1:'A'},reviews:{1:true},visited:{1:true},submittedAt:null,...extra
});

function boot(saved){
 const data=new Map(),nodes=new Map();
 if(saved)data.set(KEY,JSON.stringify(saved));
 const el=id=>{
  if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',dataset:{},classList:{add(){},remove(){},toggle(){}},
    setAttribute(){},removeAttribute(){},addEventListener(){},querySelector:s=>el(id+' '+s),querySelectorAll:()=>[],focus(){}});
  return nodes.get(id);
 };
 const localStorage={get length(){return data.size},key:i=>Array.from(data.keys())[i],
  getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),setItem:(k,v)=>data.set(k,v)};
 const ctx=vm.createContext({console,Date,URL,Math,Intl,localStorage,setTimeout:()=>0,clearTimeout(){},
  document:{getElementById:el,querySelector:el,querySelectorAll:()=>[],documentElement:{dataset:{}},addEventListener(){}},
  location:{protocol:'file:',hash:''},navigator:{},scrollTo(){},addEventListener(){}});
 ctx.window=ctx;
 for(const path of ['data/syllabus.js','data/pyq-references.js','data/pyq/2024-CS1.js','data/pyq/2026-CS1.js','js/assessment.js','js/pyq.js'])vm.runInContext(load(path),ctx);
 vm.runInContext(load('js/app.js').replace('const nav=document','window.backupAPI={makeBackup,readBackup,restoreBackup};const nav=document'),ctx);
 return {ctx,data,gd:ctx.GD,pyq:ctx.GD_PYQ,api:ctx.backupAPI};
}

test('old current PYQ sheet survives upgrade, v1/v2 backups, and restore',()=>{
 const old=sheet();
 const {gd,api}=boot({version:1,progress:{},notes:{},history:[],bookmarks:[],pyqSheet:old});
 assert.deepEqual(plain(gd.state.pyqSheet),old);
 assert.deepEqual(plain(gd.state.pyqAttempts),[]);
 const legacy=plain(api.makeBackup(false)).study;
 delete legacy.pyqAttempts;
 assert.deepEqual(plain(api.readBackup(legacy).candidate.pyqSheet),old);
 assert.deepEqual(plain(api.readBackup(legacy).candidate.pyqAttempts),[]);
 const {candidate,entries}=api.readBackup({version:2,app:'gate-devudu',study:legacy});
 api.restoreBackup(candidate,entries);
 assert.deepEqual(plain(gd.state.pyqSheet),old);
});

test('history backup preserves active and submitted responses with distinct same-ms attempt IDs',()=>{
 const {gd,api,pyq}=boot();
 gd.state.pyqSheet=sheet('2024-CS1',{attemptId:'active'});
 gd.state.pyqAttempts=[sheet('2024-CS1',{attemptId:'submitted',submittedAt:stamp+900}),sheet('2026-CS1')];
 const raw=plain(api.makeBackup(false));
 const {candidate,entries}=api.readBackup(raw);
 api.restoreBackup(candidate,entries);
 assert.deepEqual(plain(gd.state.pyqSheet),raw.study.pyqSheet);
 assert.deepEqual(plain(gd.state.pyqAttempts),raw.study.pyqAttempts);
 const all=[gd.state.pyqSheet,...gd.state.pyqAttempts];
 assert.equal(new Set(all.map(pyq.sheetIdentity)).size,3);
});

test('malformed or duplicate attempts are rejected on backup import',()=>{
 const {gd,api}=boot();
 gd.state.pyqSheet=sheet('2024-CS1',{attemptId:'active'});
 for(const bad of [
  null,{},[null],[sheet('unknown')],[sheet('2024-CS1',{attemptId:'bad <id>'})],
  [sheet('2024-CS1',{attemptId:'active'})],
  [sheet('2026-CS1'),sheet('2026-CS1')],
  [sheet('2026-CS1',{deadline:stamp+1})],
  [sheet('2026-CS1',{answers:{66:'A'}})],
  [sheet('2026-CS1',{submittedAt:stamp-1})]
 ]){
  const raw=plain(api.makeBackup(false));raw.study.pyqAttempts=bad;
  assert.throws(()=>api.readBackup(raw),/Invalid PYQ attempt history/);
 }
});

test('separate tab additions merge without discarding saved attempts or reviving submitted ones',()=>{
 const {pyq}=boot();
 const a=sheet(),b=sheet('2024-CS1',{attemptId:'b'}),c=sheet('2026-CS1',{attemptId:'c'});
 const before={pyqSheet:a,pyqAttempts:[]};
 const local={pyqSheet:b,pyqAttempts:[a]};
 const remote={pyqSheet:c,pyqAttempts:[a]};
 const merged=plain(pyq.mergeAttempts(before,local,remote));
 assert.deepEqual(merged.pyqSheet,b);
 assert.deepEqual(new Set(merged.pyqAttempts.map(pyq.sheetIdentity)),new Set([a,c].map(pyq.sheetIdentity)));
 const submitted={...a,submittedAt:stamp+5000};
 const saved=plain(pyq.mergeAttempts(before,{pyqSheet:{...a,answers:{1:'B'}},pyqAttempts:[]},{pyqSheet:submitted,pyqAttempts:[]}));
 assert.deepEqual(saved.pyqSheet,submitted);
 const reset=plain(pyq.mergeAttempts(before,before,{pyqSheet:null,pyqAttempts:[]}));
 assert.deepEqual(reset,{pyqSheet:null,pyqAttempts:[]});
});

test('official printed question labels are distinct from the app slot for section-numbered papers',()=>{
 const {ctx,pyq}=boot();
 const r=ctx.PYQ_REFERENCES.find(q=>q.id==='2024-CS1-Q11');
 const card=pyq.renderCard({...r,sourceNumber:1,sourceSection:'CS'});
 assert.match(card,/2024 CS · Set 1 · CS Q1/);
 assert.match(pyq.renderCard({...r,scopeReason:'<test>'}),/&lt;test&gt;/);
 assert.match(card,/data-pyq-reference="2024-CS1-Q11"/);
 assert.equal(pyq.trackerRecord({...r,sourceNumber:1,sourceSection:'CS'}).number,11);
 assert.match(pyq.renderCard(r),/2024 CS · Set 1 · Q11/);
});

test('aligned attempts survive backup and restore separately from full paper attempts',()=>{
 const {gd,api,pyq}=boot();
 const original=sheet();
 const practice=pyq.freshSheet('2024-CS1',stamp,'current2027');
 practice.answers[practice.index]='A';
 gd.state.pyqSheet=practice;
 gd.state.pyqAttempts=[original];
 const raw=plain(api.makeBackup(false));
 const {candidate,entries}=api.readBackup(raw);
 api.restoreBackup(candidate,entries);
 assert.deepEqual(plain(gd.state.pyqSheet),raw.study.pyqSheet);
 assert.deepEqual(plain(gd.state.pyqAttempts),[original]);
 const bad=plain(raw);
 bad.study.pyqSheet.answers[54]='B';
 assert.throws(()=>api.readBackup(bad),/Invalid PYQ answer sheet/);
});
