const CACHE='gate-helper-v4-1-1-rc1-classic38';
const ASSETS=['./css/roadmap.css','./js/roadmap-weights.js','./js/roadmap-plan.js','./js/roadmap-milestones.js','./js/roadmap.js','./data/syllabus-depth-cs-foundations.js','./data/syllabus-depth-cs-systems.js','./data/syllabus-depth-da.js','./data/syllabus-depth-objectives.js','./js/syllabus-depth.js','./css/learning-support.css','./js/prerequisites.js','./js/issue-reports.js','./data/pyq-references.js','./data/pyq/2024-CS1.js','./data/pyq/2024-DA.js','./data/pyq/2026-CS1.js','./data/pyq/2026-CS2.js','./data/pyq/2026-DA.js','./data/pyq/2024-CS2.js','./data/pyq/2025-CS1.js','./data/pyq/2025-CS2.js','./data/pyq/2025-DA.js','./data/pyq/2022-CS1.js','./data/pyq/2021-CS1.js','./data/pyq/2021-CS2.js','./data/pyq/2023-CS1.js','./data/pyq/2020-CS1.js','./data/pyq/2014-CS1.js','./data/pyq/2014-CS2.js','./data/pyq/2014-CS3.js','./data/pyq/2019-CS2.js','./data/pyq/2012-CS1.js','./data/pyq/2015-CS1.js','./data/pyq/2015-CS2.js','./data/pyq/2015-CS3.js','./data/pyq/2018-CS1.js','./data/pyq/2017-CS1.js','./data/pyq/2017-CS2.js','./data/pyq/2016-CS1.js','./data/pyq/2016-CS2.js','./js/pyq.js','./js/learning-tools.js','./css/learning-tools.css','./data/da-database.js','./data/da-machine-learning.js','./data/da-artificial-intelligence.js','./data/cs-hardware.js','./data/cs-theory.js','./data/cs-systems.js','./data/cs-networks.js','./data/cs-aptitude.js','./data/programming-cs.js','./data/programming-algorithms.js','./data/programming-da.js','./js/programming-lessons.js','./data/concepts-cs.js','./data/concepts-da.js','./data/concepts-shared.js','./data/concepts-merge.js',"./data/math-formulas.js",'./data/concepts.js','./js/concept-lessons.js','./js/walkthrough.js','./data/teaching.js','./data/lessons.js','./data/extra-lessons.js','./tcc/vfs-store.mjs','./tcc/wasi-fd-layer.mjs','./tcc/tcc-wasm32-wasi.tinyc.js','./tcc/sysroot-manifests.mjs','./tcc/runtime-shims-files.mjs','./tcc/worker.mjs','./tcc/package.json','./tcc/runtime-core.mjs','./tcc/index.mjs','./tcc/runtime-shims.mjs','./tcc/sysroot-manifest.json','./tcc/threads.mjs','./tcc/sysroot-manifests/riscv64-linux-gnu.json','./tcc/sysroot-manifests/arm64-apple-darwin.json','./tcc/sysroot-manifests/aarch64-linux-android.json','./tcc/sysroot-manifests/x86_64-apple-darwin.json','./tcc/sysroot-manifests/x86_64-linux-android.json','./tcc/sysroot-manifests/aarch64-none.json','./tcc/sysroot-manifests/wasm32-wasi.json','./tcc/sysroot-manifests/aarch64-linux-gnu.json','./tcc/sysroot-manifests/x86_64-linux-gnu.json','./tcc/sysroot-manifests/x86_64-windows.json','./tcc/sysroot-manifests/x86_64-none.json','./tcc/sysroot-manifests/riscv64-none.json','./js/studio.js','./js/python-worker.js','./js/c-worker.mjs','./','./index.html','./manifest.webmanifest','./assets/logo.svg','./assets/study.svg','./css/app.css','./css/study.css','./css/visuals.css','./css/assessment.css','./data/syllabus.js','./data/questions.js','./data/resources.js','./js/app.js','./js/study.js','./js/assessment.js','./js/visual-pilot.js','./js/visual-legacy-content.js','./js/visual-cs.js','./js/visual-da.js','./js/visual-surface.js','./js/visual-extra.js','./js/visual-cs-foundations.js','./js/visual-cs-algorithms.js','./js/visual-da-foundations.js','./js/visual-ga.js','./js/visual-cs-hardware.js','./js/visual-da-intelligence.js','./js/visual-cs-systems.js','./js/visuals.js','./js/resources.js'];
// Keep each release together. Bump CACHE whenever a precached file changes.
const shell=new Set(ASSETS.map(path=>new URL(path,self.location.href||self.location.origin).href))
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(Array.from(shell,url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('gate-devudu-')||k.startsWith('gate-helper-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{
 if(event.data?.type!=='learning-cache-status'||!event.ports?.[0])return;
 event.waitUntil((async()=>{
   let cached=0;
   try{const cache=await caches.open(CACHE);for(const url of shell)if(await cache.match(url))cached++}catch{}
   event.ports[0].postMessage({cached,total:shell.size});
 })());
});
self.addEventListener('fetch',event=>{const request=event.request
if(request.method!=='GET')return
// A cache-only virtual URL for the optional Python verification worker.
// No network fallback here: a successful probe demonstrates cached execution.
const offlineBase=new URL('./__python_offline__/',self.location.href||self.location.origin+'/').href;
if(request.url.startsWith(offlineBase)){
  event.respondWith((async()=>{
    try{
      const file=request.url.slice(offlineBase.length);
      if(!/^[a-zA-Z0-9_.-]+$/.test(file)||file==='.'||file==='..')return Response.error();
      const response=await (await caches.open('pyodide-0.27.7')).match(new Request('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'+file));
      if(!response||!response.ok||response.type==='opaque')return Response.error();
      const headers=new Headers(response.headers);headers.delete('content-encoding');headers.delete('content-length');
      return new Response(response.body,{status:response.status,headers});
    }catch{return Response.error()}
  })());return
}
if(request.url.startsWith('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/')){
  event.respondWith((async()=>{
    let cache
    try{
      cache=await caches.open('pyodide-0.27.7')
      const hit=await cache.match(request)
      if(hit&&(hit.type!=='opaque'||request.mode==='no-cors'))return hit
    }catch{} // A disabled or unreadable cache must not block an online run.
    const response=await fetch(request)
    if(cache && (response.ok || response.type==='opaque')){
      try{await cache.put(request,response.clone())}catch{}
    }
    return response
  })())
  return
}
if(new URL(request.url).origin!==self.location.origin)return;
// Serve the active shell immediately, even on a slow connection. Other paths
// retain network-first behavior. Repair missing entries from a fresh response.
const result=(async()=>{
  if(shell.has(request.url.split('#',1)[0])){
    try{
      const hit=await (await caches.open(CACHE)).match(request)
      if(hit)return {response:hit}
    }catch{} // An inaccessible cache must not block online access.
  }
  const response=await fetch(request,{cache:'reload'})
  if(response.ok&&response.type==='basic'){
    const copy=response.clone()
    return {response,write:caches.open(CACHE).then(cache=>cache.put(request,copy))}
  }
  return {response}
})()
event.waitUntil(result.then(({write})=>write).catch(()=>{}))
event.respondWith(result.then(({response})=>response,async()=>{
  const cache=await caches.open(CACHE)
  return await cache.match(request)||(request.mode==='navigate'?await cache.match('./index.html'):Response.error())
}))
})
