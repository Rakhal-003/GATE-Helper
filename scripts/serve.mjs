// Loopback-only server for this static app. Serve only files under dist.
import {createServer} from 'node:http'
import {readFile, realpath} from 'node:fs/promises'
import {resolve, sep, extname} from 'node:path'

const root=await realpath(new URL('../dist/',import.meta.url))
const port=Number(process.argv[2]??8080)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Choose a port between 1 and 65535')
const types=new Map(Object.entries({
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml', '.json':'application/json', '.webmanifest':'application/manifest+json',
  '.wasm':'application/wasm', '.png':'image/png', '.ico':'image/x-icon'
}))
const app=createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){
    res.writeHead(405,{Allow:'GET, HEAD'}).end()
    return
  }
  try{
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
    const file=await realpath(resolve(root,path==='/'?'index.html':'.'+path))
    if(!file.startsWith(root+sep))throw Error('Outside dist')
    const body=await readFile(file)
    res.writeHead(200,{
      'Content-Type':types.get(extname(file))||'application/octet-stream',
      'Content-Length':body.length,
      'Cache-Control':'no-cache',
      'X-Content-Type-Options':'nosniff'
    })
    res.end(req.method==='GET'?body:undefined)
  }catch{
    res.writeHead(404).end('File not found')
  }
})
app.on('error',e=>{
  console.error(e.code==='EADDRINUSE'?'Port in use. Try npm start -- '+(port===8080?8181:8080):e.message)
  process.exitCode=1
})
app.listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port+'/#studio  (Ctrl+C to stop)'))
