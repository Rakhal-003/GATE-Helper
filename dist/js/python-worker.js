// Disposable classic worker. One interpreter per run, cancelled by the host.
const base = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
const tracer = String.raw`
import sys, io, json, math, traceback, linecache
class Console(io.StringIO):
    def write(self, s):
        if self.tell()+len(s)>32768:
            raise RuntimeError('Console limit reached (32 KiB)')
        return super().write(s)
def value(x):
    if type(x) is int and abs(x)<2**53 or type(x) is float and math.isfinite(x):
        return x
    if type(x) is str:
        return x[:100]
    if type(x) in (bool,type(None)):
        return x
    if type(x) in (list,tuple):
        return [value(v) if type(v) in (int,float,str,bool,type(None)) else '…' for v in x[:32]] + (['…'] if len(x)>32 else [])
    if type(x) in (int,float):
        return str(x) if abs(x)<10**100 else 'large number'
    return '<'+type(x).__name__[:60]+'>'
out=Console()
frames=[]
err=''
def trace(f,event,arg):
    if f.f_code.co_filename != 'main.py':
        return None
    if event in ('line','return') and len(frames)<400:
        local={}
        for k,v in f.f_locals.items():
            if not k.startswith('__'):
                local[k[:64]]=value(v)
            if len(local)>=12: break
        chain=[]
        caller=f
        while caller and caller.f_code.co_filename=='main.py' and len(chain)<14:
            chain.append(caller.f_code.co_name[:40])
            caller=caller.f_back
        frames.append(dict(stack=chain[::-1],line=max(1,f.f_lineno),vars=local,output=out.getvalue()[-2048:],event=event,function=f.f_code.co_name[:60]))
    return trace
streams=sys.stdin,sys.stdout,sys.stderr
try:
    sys.stdin=io.StringIO(user_input)
    sys.stdout=sys.stderr=out
    linecache.cache['main.py']=(len(user_code),None,user_code.splitlines(True),'main.py')
    compiled=compile(user_code,'main.py','exec')
    sys.settrace(trace)
    exec(compiled,{'__name__':'__main__','__file__':'main.py'})
except BaseException as e:
    sys.settrace(None)
    if not isinstance(e,SystemExit) or e.code not in (None,0):
        err=''.join(traceback.format_exception(type(e),e,e.__traceback__.tb_next))[-4096:]
finally:
    sys.settrace(None)
    sys.stdin,sys.stdout,sys.stderr=streams
result=json.dumps(dict(output=out.getvalue(),error=err,frames=frames))
result
`;
self.onmessage = async ({data:{code,input,offlineOnly=false}}) => {
  try {
    const runtimeBase=offlineOnly?new URL('../__python_offline__/',self.location.href).href:base;
    importScripts(runtimeBase+'pyodide.js');
    const py = await loadPyodide({indexURL:runtimeBase});
    py.globals.set('user_code', String(code));
    py.globals.set('user_input', String(input ?? ''));
    self.postMessage(JSON.parse(py.runPython(tracer)));
  } catch(e) {
    self.postMessage({output:'',retry:true,error:'Python could not start. Connect to the internet for the first run or if cached files are missing, then select Retry.',frames:[]});
  }
};
