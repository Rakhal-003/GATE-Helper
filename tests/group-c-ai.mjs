import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runPython, normalizeLF} from './platform.mjs';
globalThis.window=globalThis;
await import('../dist/data/da-artificial-intelligence.js');
const lessons=Object.fromEntries(daArtificialIntelligenceLessons.map(l=>[l.id.split('/').at(-1),l]));
const verify=(id,...values)=>values.forEach((v,i)=>assert.equal(lessons[id].chapters.flatMap(c=>c.practice).find(([q])=>q.startsWith('Challenge '+(i+1)+':'))?.[1]?.split(' | ')[0],JSON.stringify(v),id+' challenge '+(i+1)));
test('AI search, probability and inference questions independently calculated',()=>{
 const adjacency=[[1,2],[3,4],[4,5],[5],[],[]], queue=[0], d=[0,-1,-1,-1,-1,-1], order=[];
 for(let i=0;i<queue.length;i++){let u=queue[i];order.push(u);for(const v of adjacency[u])if(d[v]<0){d[v]=d[u]+1;queue.push(v)}}
 verify('uninformed-search',[order,d[5]],(2**4-1));
 const edges=[[0,1,4],[0,2,1],[2,1,1],[1,3,2],[2,3,7]],h=[4,2,3,0],dist=[0,Infinity,Infinity,Infinity];
 let frontier=[0],expanded=[];
 while(frontier.length){frontier.sort((a,b)=>dist[a]+h[a]-dist[b]-h[b]);const u=frontier.shift();expanded.push(u);if(u===3)break;for(const [x,y,w] of edges)if(x===u&&dist[x]+w<dist[y]){dist[y]=dist[x]+w;if(!frontier.includes(y))frontier.push(y)}}
 verify('informed-search',[expanded,dist[3]],edges.filter(([u,v,w])=>h[u]>w+h[v]).length);
 const a=[[5,2],[3,7],[1,9]],mins=a.map(x=>Math.min(...x));
 verify('adversarial-search',Math.max(...mins), [5,2,3,7,1].length);
 verify('reasoning-under-uncertainty',[.2*.8,.8*.1].map(x=>Math.round(x*100)),12/15);
 const p=.4, q=.75, r=.2;
 verify('conditional-independence-representation',Number((p*q*q+(1-p)*r*r).toFixed(3)),(p*q*q)/(p*q*q+(1-p)*r*r));
 const mass=[.6*.1*.8, .6*.9*.2, .4*.7*.8, .4*.3*.2];
 verify('exact-inference-variable-elimination',mass.reduce((a,b)=>a+b), (mass[2]+mass[3])/mass.reduce((a,b)=>a+b))
 verify('approximate-inference-sampling',3/5, (1+4)/(1+2+4+3));
});
test('AI Python examples match output',()=>{
 let count=0;
 for(const l of daArtificialIntelligenceLessons)for(const c of l.chapters)if(c.code){const r=runPython(c.code.source,{encoding:'utf8',timeout:3000});assert.equal(normalizeLF(r),normalizeLF(c.code.output),l.id+': '+c.title);count++}
 assert.equal(count,2);
});
