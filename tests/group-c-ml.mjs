import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runPython, normalizeLF} from './platform.mjs';
globalThis.window=globalThis;
await import('../dist/data/da-machine-learning.js');
const lessons=Object.fromEntries(daMachineLearningLessons.map(l=>[l.id.split('/').at(-1),l]));
const rounded=v=>typeof v==="number"?Number(v.toFixed(8)):Array.isArray(v)?v.map(rounded):v;
const verify=(id,...values)=>values.forEach((v,i)=>assert.equal(lessons[id].chapters.flatMap(c=>c.practice).find(([q])=>q.startsWith('Challenge '+(i+1)+':'))?.[1]?.split(' | ')[0],JSON.stringify(rounded(v)),id+' challenge '+(i+1)));
test('ML calculations and predicted challenge values',()=>{
 const sum=a=>a.reduce((s,x)=>s+x,0), mean=a=>sum(a)/a.length;
 verify('supervised-learning-regression-and-classification',mean([2,0,3].map(x=>x*x)),(2+3)/8);
 const x=[0,1,2],y=[1,2,5],xx=mean(x),yy=mean(y),b=sum(x.map((v,i)=>(v-xx)*(y[i]-yy)))/sum(x.map(v=>(v-xx)**2)),a=yy-b*xx;
 verify('simple-linear-regression',[b,a],a+b*3);
 verify('multiple-linear-regression',2+3*4-2*5,3*(4-1)-2*(5-2));
 verify('ridge-regression',(2*4)/(2*2+4), (2*4)/(2*2+12));
 verify('logistic-regression',1/(1+Math.exp(-Math.log(3))),-Math.log(.2));
 const pts=[[0,0,'A'],[1,1,'B'],[2,0,'B'],[4,1,'A']], ds=pts.map(([u,v,c])=>[(u-1)**2+v*v,c]).sort((a,b)=>a[0]-b[0]);
 verify('k-nearest-neighbours',ds.slice(0,3).map(x=>x[0]),ds.slice(0,3).filter(x=>x[1]==='B').length);
 const na=.6*.5*.2, nb=.4*.3*.8;
 verify('naive-bayes-classifier',na/(na+nb),na>nb?'A':'B');
 verify('linear-discriminant-analysis',(6-2)/4,((6-2)/4)*(4.5-(6+2)/2));
 verify('support-vector-machine', (2*3-1*2-1), (2*3-1*2-1)/Math.sqrt(5));
 const g=(a,b)=>1-(a/(a+b))**2-(b/(a+b))**2, weighted=(3*g(3,0)+5*g(1,4))/8;
 verify('decision-trees',g(4,4)-weighted,weighted);
 verify('bias-variance-trade-off',3**2+4+2,2**2+8+2);
 verify('cross-validation-leave-one-out-and-k-fold',[4,20-4],mean([.5,.75,1,.75,.5]));
 const relu=x=>Math.max(0,x), out=[relu(2*1-3*2+1),relu(1-(-1*2))];
 verify('multi-layer-perceptron-and-feed-forward-network',out,2*out[0]+out[1]-1);
 verify('unsupervised-learning-and-clustering-algorithms',sum([0,2].map(x=>(x-1)**2))+sum([8,10].map(x=>(x-9)**2)),(2+8)/2);
 verify('k-means-and-k-medoid',[mean([0,2,3]),mean([8,9,10])], [0,2,10].map(x=>sum([0,2,10].map(y=>Math.abs(x-y)))).indexOf(10));
 verify('hierarchical-clustering-top-down-and-bottom-up',2,3);
 verify('single-linkage-and-multiple-linkage',Math.min(...[2,5,6,9]),Math.max(...[2,5,6,9]));
 verify('dimensionality-reduction-and-pca',9/(9+4+1), (9+4)/(9+4+1));
});
test('ML native Python exact output',()=>{
 let count=0;
 for(const l of daMachineLearningLessons)for(const c of l.chapters)if(c.code){const r=runPython(c.code.source,{encoding:'utf8',timeout:3000});assert.equal(normalizeLF(r),normalizeLF(c.code.output),l.id+': '+c.title);count++}
 assert.equal(count,4);
});
