import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=globalThis;
await import('../dist/data/cs-aptitude.js');
const ls=window.gaLessons;
const advanced=id=>ls.find(l=>l.id==='ga/'+id).chapters[0].practice.filter(x=>x[0].startsWith('Original GATE-style ·'));
const a=(id,i=0)=>advanced(id)[i][1];
test('each of 21 GA lessons has two addressed original GATE-style exercises',()=>{
 assert.equal(ls.length,21);
 for(const l of ls){let p=advanced(l.id.slice(3));assert.equal(p.length,2);for(const [q,a] of p){assert.match(q,/^Original GATE-style · (NAT|MCQ):/);assert.ok(a.length>40,l.id);}}
});
test('independent combinatorial checks for committees and dice',()=>{
 let committees=0;for(let i=0;i<2**9;i++){const bits=i.toString(2).padStart(9,'0');if(bits.replace(/0/g,'').length===4&&bits.slice(0,5).replace(/0/g,'').length>=2)committees++;}
 assert.equal(committees,105); assert.match(a('counting/permutations-and-combinations',1),/^105\./);
 let favorable=0,total=0;for(let x=1;x<=6;x++)for(let y=1;y<=6;y++){if(x===6||y===6){total++;if(x+y>=10)favorable++;}}
 assert.deepEqual([favorable,total],[5,11]); assert.match(a('statistics/elementary-statistics-and-probability',1),/^5\/11\./);
});
test('numerical, spatial and geometry solutions agree with independent computations',()=>{
 const exact=19.8*50.2/4.98;assert.equal(Math.round(Math.abs(200-exact)*10)/10,.4);assert.match(a('numbers/numerical-computation-and-estimation',1),/^0\.4\./);
 let [x,y]=[2,-3];x=-x;[x,y]=[-y,x];x+=1;y+=2;assert.equal(x+y,4);assert.match(a('spatial/transformation-of-shapes-translate-rotate-scale-mirror'),/^4\./);
 const grid=new Set();for(let y=0;y<4;y++)for(let x=0;x<4;x++)if(!([0,3].includes(x)&&[0,3].includes(y)))grid.add(x+','+y);
 let edges=0;for(const p of grid){const [x,y]=p.split(',').map(Number);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(!grid.has((x+dx)+','+(y+dy)))edges++;}
 assert.equal(edges,16);assert.match(a('spatial/assembling-and-grouping',1),/^16\./);
 let counts=[0,0,0,0];for(let x=0;x<6;x++)for(let y=0;y<6;y++)for(let z=0;z<6;z++)counts[[x,y,z].filter(k=>k===0||k===5).length]++;
 assert.equal(counts[1],96);assert.match(a('spatial/patterns-in-2d-and-3d'),/^96\./);
});
test('context decision diagram has both labeled paths',()=>{
 const d=ls.find(l=>l.id.startsWith('ga/vocabulary/')).chapters[0].diagram;
 assert.equal(d.kind,'graph');assert.deepEqual(d.edges.filter(e=>e.from==='decision').map(e=>e.label).sort(),['No','Yes']);
});
