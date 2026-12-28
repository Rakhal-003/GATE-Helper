// Native test processes must use UTF-8 on every host, including Windows.
import {execFileSync} from 'node:child_process'

export function runPython(source, options={}){
  return execFileSync(process.env.PYTHON||'python',['-c',source],{
    ...options,encoding:'utf8',
    env:{...process.env,...options.env,PYTHONIOENCODING:'utf-8'}
  })
}

// Treat CRLF and LF as equivalent, but retain all other characters and whitespace.
export const normalizeLF = text => text.replace(/\r\n/g,'\n')
