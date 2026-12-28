import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
globalThis.window=globalThis;
await import('../dist/data/programming-da.js');
const ch=Object.fromEntries(daProgrammingLessons.map(l=>[l.id.split('/').at(-1),l.chapters]));
const get=(id,n)=>ch[id].flatMap(c=>c.practice).find(([q])=>q.startsWith('Challenge '+n+':'))?.[1]?.split(' | ')[0];
const verify=(id,values)=>values.forEach((v,i)=>assert.equal(get(id,i+1),JSON.stringify(v),id+' challenge '+(i+1)));
function py(s){return JSON.parse(execFileSync('python',['-c','import json\n'+s],{encoding:'utf8'}))}
test('14 concept-specific challenge pairs independently recompute',()=>{
 verify('programming-in-python',[py('a=[[1],[2]]; b=a[:]; b[0].append(3); b[1]=[4]; print(json.dumps([a,b]))'),py('print(json.dumps(sum(i*j for i in range(1,5) for j in range(i) if (i+j)%2==1)))')]);
 verify('stacks',[py('s=[];m=0\nfor c in "(([])[])":\n if c in "([": s.append(c);m=max(m,len(s))\n else:s.pop()\nprint(json.dumps([m,len(s)]))'),py('s=[]\nfor x in "5 3 - 4 2 + *".split():\n if x.isdigit(): s.append(int(x))\n else:\n  b=s.pop();a=s.pop();s.append(a-b if x=="-" else a+b if x=="+" else a*b)\nprint(json.dumps(s[0]))')]);
 verify('queues',[py('from collections import deque\nq=deque([3,4,5]); x=q.popleft(); q.append(2*x); y=q.popleft();q.append(2*y);print(json.dumps(list(q)))'),py('from collections import deque\nq=deque([1,2,3,4,5]);out=[]\nwhile len(q)>1: q.append(q.popleft());out.append(q.popleft())\nprint(json.dumps([out,q[0]]))')]);
 verify('linked-lists',[py('a=[4,7,8,2];a.insert(2,6);a.pop(0);a.reverse();print(json.dumps(a))'),py('a=list(range(1,8));j=0\nfor i in range(0,len(a),2):j=i\nprint(json.dumps([len(a)//2,len(a)-j-1]))')]);
 verify('trees',[py('a=[8,4,12,2,6,10,14,5];t=None\ndef ins(t,x):\n if t is None:return [x,None,None]\n i=1 if x<t[0] else 2;t[i]=ins(t[i],x);return t\nfor x in a:t=ins(t,x)\ndef post(t):return post(t[1])+post(t[2])+[t[0]] if t else []\nprint(json.dumps(post(t)))'),py('a=[8,4,12,2,6,10,14,5];p=0;t=None\ndef ins(t,x):\n global p\n if t is None:return [x,None,None]\n p+=1;i=1 if x<t[0] else 2;t[i]=ins(t[i],x);return t\nfor x in a:t=ins(t,x)\nprint(json.dumps(p))')]);
 verify('hash-tables',[py('a=[None]*7;n=0\nfor x in [12,19,26,6]:\n i=x%7\n while a[i]!=None:n+=1;i=(i+1)%7\n n+=1;a[i]=x\nprint(json.dumps([a,n]))'),py('a=[0]*5\nfor x in [2,7,12,1,6,16,8]:a[x%5]+=1\nprint(json.dumps([max(a),sum(k*(k-1)//2 for k in a)]))')]);
 verify('linear-and-binary-search',[py('a=[1,3,3,3,6,9,11];l=0;r=len(a);v=[]\nwhile l<r:\n m=(l+r)//2;v.append(m)\n if a[m]<3:l=m+1\n else:r=m\nprint(json.dumps([v,l]))'),py('a=[5,2,8,2,7,2,1];q=[2,7,9];print(json.dumps(sum((a.index(x)+1) if x in a else len(a) for x in q)))')]);
 verify('selection-bubble-and-insertion-sort',[py('a=[5,1,4,2,3];print(json.dumps(sum(a[i]>a[j] for i in range(len(a)) for j in range(i+1,len(a)))))'),py('a=[5,1,4,2,3];c=s=0\nfor i in range(len(a)-1):\n k=i\n for j in range(i+1,len(a)):\n  c+=1\n  if a[j]<a[k]:k=j\n if k!=i:a[i],a[k]=a[k],a[i];s+=1\nprint(json.dumps([c,s]))')]);
 verify('divide-and-conquer',[py('def t(n):return 1 if n==1 else 2*t(n//2)+n\nprint(json.dumps(t(16)))'),py('def t(n):return 1 if n==1 else 3*t(n//2)+1\nprint(json.dumps(t(8)))')]);
 verify('mergesort',[py('a=[1,4,8];b=[2,5,6,9];i=j=k=0\nwhile i<len(a) and j<len(b):\n k+=1\n if a[i]<=b[j]:i+=1\n else:j+=1\nprint(json.dumps(k))'),py('a=[8,3,6,1,7,2,5,4];print(json.dumps(sum(a[i]>a[j] for i in range(len(a)) for j in range(i+1,len(a)))))')]);
 verify('quicksort',[py('a=[9,4,7,2,6];p=a[-1];i=0\nfor j in range(len(a)-1):\n if a[j]<=p:a[i],a[j]=a[j],a[i];i+=1\na[i],a[-1]=a[-1],a[i];print(json.dumps([a,i]))'),py('print(json.dumps(sum(range(1,9))))')]);
 verify('introduction-to-graph-theory',[py('e=[(0,1),(0,2),(1,2),(2,3),(3,4),(4,0)];d=[0]*5\nfor a,b in e:d[a]+=1;d[b]+=1\nprint(json.dumps([d,sum(d)]))'),py('e=[(0,1),(1,2),(2,0),(2,3),(3,1)];i=[0]*4;o=[0]*4\nfor a,b in e:o[a]+=1;i[b]+=1\nprint(json.dumps([i,o]))')]);
 verify('graph-traversals',[py('from collections import deque\na=[[1,2],[3],[3,4],[5],[5],[]];d=[-1]*6;d[0]=0;q=deque([0])\nwhile q:\n u=q.popleft()\n for v in a[u]:\n  if d[v]<0:d[v]=d[u]+1;q.append(v)\nprint(json.dumps(d))'),py('a=[[1,2],[3],[3,4],[5],[5],[]];s=set();o=[]\ndef dfs(u):\n if u in s:return\n s.add(u);o.append(u)\n for v in a[u]:dfs(v)\ndfs(0);print(json.dumps(o))')]);
 verify('shortest-path-algorithms',[py('e=[(0,1,7),(0,2,2),(2,1,1),(1,3,2),(2,3,9),(3,4,3)];d=[float("inf")]*5;d[0]=0\nfor _ in range(4):\n for u,v,w in e:d[v]=min(d[v],d[u]+w)\nprint(json.dumps(d))'),py('e=[(0,1,4),(0,2,7),(1,2,-5),(2,3,2),(0,3,10)];d=[float("inf")]*4;d[0]=0\nfor _ in range(3):\n for u,v,w in e:d[v]=min(d[v],d[u]+w)\nprint(json.dumps(d))')]);
});
test('published 28 Python examples exactly match stated output',()=>{
 let count=0;
 for(const l of daProgrammingLessons)for(const c of l.chapters){const r=execFileSync('python',['-c',c.code.source],{encoding:'utf8',timeout:3000});assert.equal(r,c.code.output,l.id+': '+c.title);count++}
 assert.equal(count,28);
});
test('control graph has actual labelled true and false paths and reference arrows',()=>{
 const d=ch['programming-in-python'][1].diagram;
 assert.equal(d.kind,'graph');assert.ok(d.edges.some(e=>e.label==='True'));assert.ok(d.edges.some(e=>e.label==='False'));assert.ok(d.directed);
 for(const c of [ch['programming-in-python'][5],ch['programming-in-python'][6],ch['linked-lists'][0]]) assert.ok(c.diagram.directed);
});
