// node tests/runtime.mjs — no browser or external services required.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runPython, normalizeLF} from './platform.mjs'

globalThis.fetch = async url => new Response(readFileSync(new URL(url)))
globalThis.self = {}
await import('../dist/js/c-worker.mjs')
async function runC(code,input=''){
  let data
  self.postMessage=result=>{data=result}
  await self.onmessage({data:{code,input}})
  return data
}
function c(body,input=''){
  return runC('#include <stdio.h>\nint main(void){\n'+body+'\n}',input)
}
// Run the exact embedded tracer under CPython. The CDN bootstrap requires separate browser QA.
const worker=readFileSync(new URL('../dist/js/python-worker.js',import.meta.url),'utf8')
const tracer=worker.match(/const tracer = String.raw`([\s\S]*?)`;/)[1]
function py(code,input=''){
  const script='import sys,json\nuser_code,user_input=json.load(sys.stdin)\n'+tracer+'\nprint(result)'
  return JSON.parse(runPython(script,{
    input:JSON.stringify([code,input]),timeout:8000,maxBuffer:8388608
  }))
}

test('C signed input, source line mapping and output',async()=>{
  const r=await c('int x; scanf("%d",&x);\nTRACE(x); printf("%d",x*2);return 0;','-9')
  assert.equal(r.error,'')
  assert.equal(r.output,'-18')
  assert.equal(r.frames[0].line,4)
  assert.equal(r.frames[0].vars.x,-9)
})
test('C array snapshots preserve previous contents',async()=>{
  const r=await c('int a[]={-2,0};ARRAY(a,2);a[1]=4;ARRAY(a,2);return 0;')
  assert.deepEqual(r.frames.map(f=>f.vars.a),[[-2,0],[-2,4]])
})
test('C compiler reports the diagnostic and user line on each run',async()=>{
  for(const [body,message] of [
    ['int x = ;',/expression expected/],
    ['return missing;',/'missing' undeclared/],
    ['int x = 1 return x;',/';' expected/]
  ]){
    const r=await c(body)
    assert.match(r.error,/^\/?main\.c:3: error: /)
    assert.match(r.error,message)
    assert.equal(r.output,'')
  }
})
test('C nonzero exit code',async()=>assert.match((await c('return 7;')).error,/7/))
test('C trace stops at 400 frames while the program finishes',async()=>{
  const r=await c('for(int i=0;i<420;i++){TRACE(i);} printf("done");return 0;')
  assert.equal(r.frames.length,400)
  assert.equal(r.output,'done')
})
test('Python Unicode and multiline stdin',()=>{
  assert.equal(py('print(input(),int(input())+1)','హలో\n-1').output,'హలో 0\n')
})
test('Python recursion exposes nested calls',()=>{
  const r=py('def f(n):\n    return n*f(n-1) if n else 1\nprint(f(4))')
  assert.equal(r.output,'24\n')
  assert.ok(r.frames.some(f=>f.stack.filter(x=>x==='f').length===5))
})
test('Python error preserves prior output and identifies the line',()=>{
  const r=py('print("start")\n1/0')
  assert.equal(r.output,'start\n')
  assert.match(r.error,/line 2/)
  assert.match(r.error,/ZeroDivisionError/)
})
test('Python syntax error',()=>assert.match(py('if :').error,/SyntaxError/))
test('Python empty stdin',()=>assert.match(py('input()').error,/EOFError/))
test('Python replay limit',()=>{
  const r=py('for i in range(500):\n    pass\nprint(i)')
  assert.equal(r.frames.length,400)
  assert.equal(r.output,'499\n')
})
test('Python console limit',()=>assert.match(py('print("x"*34000)').error,/Console limit/))
test('Python bounds the size of a list snapshot',()=>{
  const r=py('a=list(range(100))')
  assert.deepEqual(r.frames.at(-1).vars.a.slice(31),[31,'…'])
})

test('C stdint and long long I/O beyond 32 bits',async()=>{
  const r=await runC(String.raw`#include <stdio.h>
#include <stdint.h>
int main(void){
  long long x=5;
  printf("%lld\n",x*x);
  int64_t y;
  if(scanf("%lld",&y)!=1) return 1;
  printf("%lld %llu",y,UINT64_MAX);
  return 0;
}`,'-5000000000')
  assert.equal(r.error,'')
  assert.equal(r.output,'25\n-5000000000 18446744073709551615')
})
test('C integer limits, duplicate includes and ctype functions',async()=>{
  const r=await runC(`#include <stdint.h>
#include <stdint.h>
#include <limits.h>
#include <ctype.h>
int main(void){
  uint8_t x=UINT8_MAX;
  printf("%d %d %lld %c %c %d",x,INT_MIN,LLONG_MAX,toupper('a'),tolower('B'),
    isdigit('7') && isalpha('a') && isspace(' ') && !isdigit('q'));
  return 0;
}`)
  assert.equal(r.error,'')
  assert.equal(r.output,'255 -2147483648 9223372036854775807 A b 1')
})
test('C unsupported headers report the active include and user line',async()=>{
  const r=await runC(`#if 0
#include <ignored.h>
#endif
# include <sys/types.h>
int main(void){return 0;}`)
  assert.equal(r.output,'')
  assert.match(r.error,/main\.c:4: error: Header <sys\/types\.h> is not supported in the browser runtime\. Supported: /)
  for(const h of ['stdio','stdlib','string','math','stdbool','stdint','limits','ctype'])
    assert.ok(r.error.includes(h+'.h'))
  assert.ok(!r.error.includes('ignored.h'))
})

test('GH-006 math.h declares fabs with a double result',async()=>{
  const r=await runC('#include <stdio.h>\n#include <math.h>\nint main(void){printf("%.2f %.2f",fabs(-3.75),fabs(-0.5));return 0;}')
  assert.equal(r.error,'')
  assert.equal(r.output,'3.75 0.50')
})
test('GH-006 a missing fabs declaration cannot silently yield an incorrect result',async()=>{
  const r=await runC('#include <math.h>\nint main(){printf("%.2f",fabs(-3.75));return 0;}')
  if(!r.error)assert.equal(r.output,'3.75')
  else assert.match(r.error,/fabs/i)
})
for(const [name,input,expected] of [
  ['preserves a newline','a\n','[a\n]EOF'],
  ['limits each read to capacity minus one','abcdef\n','[abc][def][\n]EOF'],
  ['reports EOF on empty input','','EOF']
]){
  test('GH-007 fgets and stdin '+name,async()=>{
    const r=await c('char s[4];while(fgets(s,sizeof s,stdin))printf("[%s]",s);printf("EOF");return 0;',input)
    assert.equal(r.error,'')
    assert.equal(r.output,expected)
  })
}
test('GH-008 ctype classification and conversion cover both positive and negative cases',async()=>{
  const r=await runC(`#include <ctype.h>
int main(void){
  printf("%d %d %d %d %c %c",!!isdigit('1'),!!isdigit('Q'),!!isalpha('3'),!!isalpha('b'),toupper('a'),tolower('Z'));
  return 0;
}`)
  assert.equal(r.error,'')
  assert.equal(r.output,'1 0 0 1 A z')
})
test('C unknown function gives a diagnostic and does not taint the next run',async()=>{
  const r=await c('printf("%d",gd_missing_function(7));return 0;')
  assert.match(r.error,/gd_missing_function/)
  assert.equal(r.output,'')
  assert.deepEqual(await c('printf("fresh");return 0;'),{frames:[],output:'fresh',error:''})
})
test('C console output cap reports truncation',async()=>{
  const r=await c('for(int i=0;i<66000;i++)putchar(97);return 0;')
  assert.equal(r.output.length,65536)
  assert.match(r.error,/Output limited/)
})

test('GH-006 implicit runtime calls cannot return guessed integers',async()=>{
  for(const [name,expression] of [['sqrt','sqrt(2.0)'],['exp','exp(1.0)'],['atof','atof("3.25")']]){
    const r=await c('printf("%.2f",'+expression+');return 0;')
    assert.match(r.error,new RegExp('main\\.c:3: error: .*'+name))
    assert.equal(r.output,'')
  }
})
test('GH-006 preprocessor aliases require a declaration and respect explicit prototypes',async()=>{
  const code='#define calculate exp\nint main(void){printf("%.2f",calculate /* input */ (0.0));return 0;}'
  assert.match((await runC(code)).error,/exp.*undeclared/)
  const r=await runC('double exp(double);\n'+code)
  assert.equal(r.error,'')
  assert.equal(r.output,'1.00')
})
test('GH-007 stdin is a FILE pointer shared by fgets and getchar',async()=>{
  const r=await c('FILE *f=stdin; char s[8]; if(fgets(s,sizeof s,f)!=s)return 1; printf("%s%c",s,getchar());return 0;','one\nX')
  assert.equal(r.error,'')
  assert.equal(r.output,'one\nX')
})
test('GH-006 guards preserve headerless line numbers and struct methods',async()=>{
  const missing=await runC('#undef fabs\nint main(){printf("%f",fabs(-2.5));return 0;}')
  assert.match(missing.error,/main\.c:2: error: .*fabs/)
  assert.equal(missing.output,'')
  const method=await runC('int id(int x){return x;} struct S{int(*log)(int);}; int main(){struct S s={id};printf("exp(%d)",s.log(1));return 0;}')
  assert.equal(method.error,'')
  assert.equal(method.output,'exp(1)')
})

test('GH-006 common library calls work with their standard headers',async()=>{
  const r=await runC('#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <math.h>\nint main(void){char a[4],b[4],d[4]={0};memset(a,65,3);a[3]=0;memcpy(b,"xyz",4);strncpy(d,"pqr",3);printf("%s %s %s %d %.2f %.2f",a,b,d,strncmp("ab","ac",2)<0,exp(1.0),log(exp(2.0)));exit(0);}')
  assert.equal(r.error,'')
  assert.equal(r.output,'AAA xyz pqr 1 2.72 2.00')
})

for(const status of [0,7]){
  test('GH-006 exit stops execution and preserves status '+status,async()=>{
    const r=await runC('#include <stdio.h>\n#include <stdlib.h>\nint main(void){printf("before");exit('+status+');printf("after");return 0;}')
    assert.equal(r.output,'before')
    assert.equal(r.error.trim(),status?'Exit code '+status:'')
  })
}

test('Native Python test subprocess uses UTF-8 despite a legacy host encoding',()=>{
  const text='హలో café'
  const output=runPython('import sys; print(sys.stdin.read(), end="")',{
    input:text,env:{PYTHONIOENCODING:'cp1252'},timeout:8000
  })
  assert.equal(output,text)
})

test('Platform line ending normalization preserves all non-CRLF content',()=>{
  assert.equal(normalizeLF('a\r\nb\r\n'),'a\nb\n')
  assert.equal(normalizeLF('a\n b\r'),'a\n b\r')
  assert.notEqual(normalizeLF('a\r\nb '),'a\nb')
  assert.notEqual(normalizeLF('a\r\nb'),'a\nb\n')
})
