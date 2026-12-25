import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {test} from 'node:test'
const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')
test('GD-003 cold start offers retry without browser exceptions',async()=>{
 let result
 const self={postMessage:r=>result=r}
 vm.runInNewContext(read('js/python-worker.js'),{self,importScripts(){throw Error('NetworkError')}})
 await self.onmessage({data:{code:'print(1)'}})
 assert.equal(result.retry,true)
 assert.match(result.error,/Retry/)
 assert.doesNotMatch(result.error,/NetworkError/)
})
test('GD-003 pinned runtime uses cached response on second request',async()=>{
 const events={},stored=new Map()
 const self={location:{origin:'http://localhost'},addEventListener:(k,v)=>events[k]=v}
 let calls=0
 const caches={open:async()=>({match:async r=>stored.get(r.url)?.clone(),put:async(r,v)=>stored.set(r.url,v)})}
 vm.runInNewContext(read('service-worker.js'),{self,caches,URL,fetch:async()=>{if(calls++)throw Error('offline');return new Response('runtime')}})
 function request(url){
  let reply
  events.fetch({request:new Request(url),respondWith:p=>reply=p})
  return reply
 }
 const file='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js'
 for(let i=0;i<2;i++)assert.equal(await (await request(file)).text(),'runtime')
 assert.equal(calls,1)
 assert.equal(request('https://example.org/other.js'),undefined)
})

// Simulate failed cache operations without a network dependency.
const pyFile='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js'
function loadWorker(caches, fetch, skipWaiting=()=>{}){
 const events={}
 const self={location:{origin:'http://localhost'},addEventListener:(k,v)=>events[k]=v,skipWaiting}
 vm.runInNewContext(read('service-worker.js'),{self,caches,URL,Request,Response,fetch})
 return events
}
function get(events,url){
 let reply
 events.fetch({request:new Request(url),respondWith:p=>reply=p})
 return reply
}
for(const phase of ['open','match','put']){
 test('GH-010 online Python response survives cache failure at '+phase,async()=>{
  const fail=async()=>{throw Error('storage unavailable')}
  const cache={match:async()=>undefined,put:async()=>{}}
  const caches={open:async()=>cache}
  if(phase==='open')caches.open=fail
  else cache[phase]=fail
  const events=loadWorker(caches,async()=>new Response('fresh runtime'))
  assert.equal(await (await get(events,pyFile)).text(),'fresh runtime')
 })
}
test('GH-010 interrupted Pyodide fetch can recover and reuse a complete response',async()=>{
 let saved,attempts=0
 const cache={match:async()=>saved?.clone(),put:async(_,v)=>{saved=v}}
 const events=loadWorker({open:async()=>cache},async()=>{
  if(++attempts===1)throw Error('interrupted')
  return new Response('complete')
 })
 await assert.rejects(get(events,pyFile),/interrupted/)
 assert.equal(saved,undefined)
 for(let i=0;i<2;i++)assert.equal(await (await get(events,pyFile)).text(),'complete')
 assert.equal(attempts,2)
})
test('GH-004 incomplete installation must not take over the previous worker',async()=>{
 let takeover=false,install
 const cache={addAll:async()=>{throw Error('missing asset')}}
 const events=loadWorker({open:async()=>cache},undefined,()=>{takeover=true})
 events.install({waitUntil:p=>install=p})
 await assert.rejects(install,/missing asset/)
 assert.equal(takeover,false)
})

test('GH-004 fresh script replaces a stale HTTP cache entry in the precache',async()=>{
 let install,cached
 const cache={addAll:async entries=>{
   const app=entries.find(item=>String(item.url||item).endsWith('/js/app.js'))
   cached=app.cache==='reload'?'version B':'stale A'
 }}
 const events=loadWorker({open:async()=>cache})
 events.install({waitUntil:p=>install=p})
 await install
 assert.equal(cached,'version B')
})

test('GH-004 script refresh bypasses the HTTP cache and waits for the offline copy',async()=>{
 let saved,lifetime,reply
 const cache={put:async (_,response)=>{saved=await response.text()}}
 const events=loadWorker({open:async()=>cache},async (request,options)=>{
   const response=new Response(options?.cache==='reload'?'version B':'stale A')
   Object.defineProperty(response,'type',{value:'basic'})
   return response
 })
 events.fetch({request:new Request('http://localhost/js/app.js'),respondWith:p=>reply=p,waitUntil:p=>lifetime=p})
 assert.equal(await (await reply).text(),'version B')
 assert.ok(lifetime)
 await lifetime
 assert.equal(saved,'version B')
})

test('GH-005 first acquisition is silent, replacement offers a manual reload',async()=>{
 const handlers={}
 const serviceWorker={controller:null,register:async()=>{},addEventListener:(name,cb)=>handlers[name]=cb}
 let reloads=0
 const nodes={toast:{classList:{add(){}}},'update-ready':{hidden:true},'reload-update':{}}
 const app=read('js/app.js')
 const registration=app.slice(app.lastIndexOf("if('serviceWorker'in navigator"),app.lastIndexOf('})();'))
 vm.runInNewContext(registration,{navigator:{serviceWorker},location:{protocol:'https:',reload:()=>reloads++},
   document:{getElementById:key=>nodes[key]}})
 assert.equal(typeof handlers.controllerchange,'function')
 serviceWorker.controller={}
 handlers.controllerchange()
 assert.equal(nodes['update-ready'].hidden,true)
 serviceWorker.controller={}
 handlers.controllerchange()
 assert.equal(nodes['update-ready'].hidden,false)
 assert.equal(reloads,0)
 nodes['reload-update'].onclick()
 assert.equal(reloads,1)
})

test('P2 warm shell and scripts use the installed release without a network request',async()=>{
 let network=0,release,install
 const installed=new Set()
 const cache={
  addAll:async entries=>entries.forEach(r=>installed.add(r.url)),
  match:async r=>installed.has(r.url.split('#')[0])?new Response('installed release'):undefined
 }
 const events=loadWorker({open:async name=>{
  if(!release)release=name
  assert.equal(name,release)
  return cache
 }},async()=>{network++;return new Response('incomplete next release')})
 events.install({waitUntil:p=>install=p})
 await install
 for(const path of ['/','/#studio','/index.html','/js/app.js','/css/app.css','/js/c-worker.mjs']){
  let reply,lifetime
  events.fetch({request:new Request('http://localhost'+path),respondWith:p=>reply=p,waitUntil:p=>lifetime=p})
  assert.equal(await (await reply).text(),'installed release')
  await lifetime
 }
 assert.equal(network,0)
})
