import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
globalThis.window=globalThis
await import('../dist/data/programming-cs.js')
const lessons=csProgrammingLessons
test('All 24 actual C sources compile and produce the lesson output under native C17',()=>{
 const dir=mkdtempSync(join(tmpdir(),'gate-cs-ds-'))
 try{for(const l of lessons)for(const c of l.chapters){
  const path=join(dir,'sample.c'),out=join(dir,'sample')
  writeFileSync(path,c.code.source);execFileSync(process.env.CC||'cc',['-std=c17','-Wall','-Wextra','-Werror','-Wno-unused-but-set-parameter',path,'-o',out],{stdio:'pipe',timeout:10000})
  assert.equal(execFileSync(out,{encoding:'utf8',timeout:5000}),c.code.output,c.title)
 }}finally{rmSync(dir,{recursive:true,force:true})}
})
