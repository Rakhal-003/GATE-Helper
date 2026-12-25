import {clearTargetModuleCache,loadTinyc} from '../tcc/index.mjs'
import {createDefaultShims} from '../tcc/runtime-shims.mjs'
import {createFileShims} from '../tcc/runtime-shims-files.mjs'

// The bundled wasm target accepts implicit int calls even with -Werror.
// Make the compiler resolve each runtime callee as a declared expression.
// Preprocess first to avoid changing comments, macros or excluded branches.
const runtime=createDefaultShims({fileShimsFactory:createFileShims}).env
function checkCalls(source){
  const tokens=/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|->|[a-zA-Z_]\w*|\S/g
  let previous
  return source.replace(tokens,(token,pos)=>{
    const member=previous==='.' || previous==='->'
    previous=token
    if(member || !Object.hasOwn(runtime,token))return token
    const open=/\s*\(/y
    open.lastIndex=pos+token.length
    return open.test(source)?'('+token+')':token
  })
}
const headers={
// TinyC's streamGetByte uses handle zero for stdin (same as getchar).
stdio:`typedef struct __gd_file FILE;
#define stdin ((FILE*)0)
char *fgets(char*,int,FILE*);
int printf(const char*,...); int scanf(const char*,...); int puts(const char*); int putchar(int); int getchar(void);
#define EOF (-1)`,
stdlib:'void *malloc(unsigned); void *calloc(unsigned,unsigned); void *realloc(void*,unsigned); void free(void*); int abs(int); int atoi(const char*); void exit(int);',
string:'unsigned strlen(const char*); int strcmp(const char*,const char*); char *strcpy(char*,const char*); char *strcat(char*,const char*); void *memset(void*,int,unsigned); void *memcpy(void*,const void*,unsigned); char *strncpy(char*,const char*,unsigned); int strncmp(const char*,const char*,unsigned);',
math:'double fabs(double); double sqrt(double); double pow(double,double); double sin(double); double cos(double); double floor(double); double ceil(double); double log(double); double exp(double);',
stdint:`typedef signed char int8_t;
typedef unsigned char uint8_t;
typedef short int16_t;
typedef unsigned short uint16_t;
typedef int int32_t;
typedef unsigned int uint32_t;
typedef long long int64_t;
typedef unsigned long long uint64_t;
typedef int intptr_t;
typedef unsigned int uintptr_t;
typedef long long intmax_t;
typedef unsigned long long uintmax_t;
#define INT8_MIN (-127-1)
#define INT8_MAX 127
#define UINT8_MAX 255
#define INT16_MIN (-32767-1)
#define INT16_MAX 32767
#define UINT16_MAX 65535
#define INT32_MIN (-2147483647-1)
#define INT32_MAX 2147483647
#define UINT32_MAX 4294967295U
#define INT64_MIN (-9223372036854775807LL-1)
#define INT64_MAX 9223372036854775807LL
#define UINT64_MAX 18446744073709551615ULL
#define SIZE_MAX UINT32_MAX`,
limits:`#define CHAR_BIT 8
#define SCHAR_MIN (-127-1)
#define SCHAR_MAX 127
#define UCHAR_MAX 255
#define CHAR_MIN SCHAR_MIN
#define CHAR_MAX SCHAR_MAX
#define SHRT_MIN (-32767-1)
#define SHRT_MAX 32767
#define USHRT_MAX 65535
#define INT_MIN (-2147483647-1)
#define INT_MAX 2147483647
#define UINT_MAX 4294967295U
#define LONG_MIN (-2147483647L-1L)
#define LONG_MAX 2147483647L
#define ULONG_MAX 4294967295UL
#define LLONG_MIN (-9223372036854775807LL-1)
#define LLONG_MAX 9223372036854775807LL
#define ULLONG_MAX 18446744073709551615ULL`,
ctype:'isalnum isalpha isblank iscntrl isdigit isgraph islower isprint ispunct isspace isupper isxdigit tolower toupper'
  .split(' ').map(name=>`int ${name}(int);`).join('\n'),
stdbool:'#define bool _Bool\n#define true 1\n#define false 0'}
const pre=tag=>String.raw`#define NULL ((void*)0)
typedef unsigned size_t;
int printf(const char*,...);
static unsigned gd_steps;
#define TRACE(x) do { int gd_value=(int)(x); if(gd_steps<400){ gd_steps++; printf("${tag}%d:%s:%d@@",__LINE__,#x,gd_value); } } while(0)
#define ARRAY(a,n) do { int gd_len=(n); if(gd_steps<400){ gd_steps++; printf("${tag}%d:%s:",__LINE__,#a); for(int gd_i=0;gd_i<gd_len && gd_i<32;gd_i++) printf("%d,",(a)[gd_i]); if(gd_len>32) printf("~"); printf("@@"); } } while(0)
`
self.onmessage=async({data:{code,input}})=>{
// A per-run delimiter keeps ordinary printf text out of the trace stream.
const tag='@@GD'+crypto.getRandomValues(new Uint32Array(4)).join('-')+':'
let raw='',error='',frames=[],output=''
try{
// Cached native modules retain the first run’s printErr callback.
clearTargetModuleCache()
const t=await loadTinyc({sysroot:false,io:{
  out:s=>{if(raw.length+s.length>262144)throw Error('Output limit reached');raw+=s},
  err:s=>error=(error+s).slice(0,8192)
}})
// Use TinyC's preprocessor so comments, conditional includes and line numbers work.
for(const [name,body] of Object.entries(headers)){
  const guard='__GD_'+name+'_H'
  await t.addFile('/gd/'+name+'.h',`#ifndef ${guard}\n#define ${guard}\n${body}\n#endif\n`)
}
await t.addFile('/prelude.h',pre(tag))
await t.addFile('/main.c',code)
let rc=await t.callMain(['-I/gd','-include','/prelude.h','-E','-P1','/main.c','-o','/pre.i'])
if(!rc){
  const source=new TextDecoder().decode(t.exportFile('/pre.i'))
  await t.addFile('/checked.c',checkCalls(source))
  rc=await t.callMain(['-run','/checked.c'],{stdin:new TextEncoder().encode(input)})
}
if(rc){
  error=error.replace(/include file '(.+)' not found/g,(_,name)=>
    `Header <${name}> is not supported in the browser runtime. Supported: ${Object.keys(headers).map(h=>h+'.h').join(', ')}.`)
  error+=' Exit code '+rc
}
}catch(e){error+=' '+e.message}
let last=0
const vars=new Map()
const records=new RegExp(tag+String.raw`(\d+):([^@]*?):([,\d-]*~?)@@`,'g')
for(const m of raw.matchAll(records)){
  output+=raw.slice(last,m.index)
  last=m.index+m[0].length
  const name=m[2].slice(0,96), value=m[3]
  let parsed=Number(value)
  if(!value || value.includes(',')){
    parsed=value.split(',').slice(0,-1).map(Number)
    if(value.endsWith('~'))parsed.push('…')
  }
  vars.delete(name)
  vars.set(name,parsed)
  if(vars.size>16)vars.delete(vars.keys().next().value)
  if(frames.length<400)frames.push({line:+m[1],output:output.slice(-2048),vars:Object.fromEntries(vars)})
}
output+=raw.slice(last)
if(output.length>65536)error+=' Output limited to 64 KiB.'
self.postMessage({frames,output:output.slice(0,65536),error})
}
