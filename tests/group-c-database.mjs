import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
globalThis.window=globalThis;
await import('../dist/data/da-database.js');
const lessons=Object.fromEntries(daDatabaseLessons.map(l=>[l.id.split('/').at(-1),l]));
const verify=(id,...values)=>values.forEach((v,i)=>assert.equal(lessons[id].chapters.flatMap(c=>c.practice).find(([q])=>q.startsWith('Challenge '+(i+1)+':'))?.[1]?.split(' | ')[0],JSON.stringify(v),id+' challenge '+(i+1)));
test('database challenge answers computed by set operations, joins, SQL and numeric calculations',()=>{
 const customers=[1,2,3], orders=[[10,1],[11,1],[12,2]], lines=[[10,1],[10,2],[11,1],[12,1],[12,2],[12,3]];
 verify('er-model',[orders.length,lines.length,customers.filter(c=>!orders.some(o=>o[1]===c)).length],2*3*2);
 verify('relational-model', [4*3, 4*3-2], 2**2);
 const r=[[1,5],[2,5],[2,6],[3,6]], s=[[5,'A'],[6,'B'],[6,'C']];
 verify('relational-algebra',r.flatMap(([a,b])=>s.filter(([k])=>k===b).map(([k,v])=>[a,v])).length, [1,2,3].filter(a=>[5,6].every(b=>r.some(row=>row[0]===a&&row[1]===b))));
 verify('tuple-calculus',[1,2,3].filter(a=>[5,6].every(b=>r.some(row=>row[0]===a&&row[1]===b))), [1,2,3,4].filter(a=>!r.some(row=>row[0]===a)));
 const query = `import sqlite3,json
c=sqlite3.connect(':memory:')
c.executescript('CREATE TABLE t(g TEXT,x INTEGER); INSERT INTO t VALUES ("A",2),("A",NULL),("A",4),("B",3),("B",3),("B",NULL);')
print(json.dumps([c.execute("SELECT g,COUNT(*),COUNT(x),SUM(x) FROM t GROUP BY g HAVING AVG(x)>=3 ORDER BY g").fetchall(),c.execute("SELECT COUNT(DISTINCT x),COUNT(x),COUNT(*) FROM t").fetchone()]))
`;
 verify('sql',...JSON.parse(execFileSync('python',['-c',query],{encoding:'utf8'})));
 const cascade=orders.filter(o=>o[1]===1).map(o=>o[0]);
 verify('integrity-constraints',[orders.length-cascade.length,lines.filter(l=>!cascade.includes(l[0])).length], [1,2,3].filter(x=>x>=0&&x<=2).length);
 function closure(seed,fd){const s=new Set(seed);for(let i=0;i<fd.length;i++)for(const [lhs,rhs] of fd)if([...lhs].every(x=>s.has(x)))for(const x of rhs)s.add(x);return [...s].sort().join('')}
 verify('normal-forms',closure('A',[['A','B'],['B','C'],['C','D']]),closure('AC',[['AB','D'],['C','B'],['D','E']]));
 verify('file-organization-and-indexing',Math.ceil(1000/Math.floor(4096/100)), Math.ceil(Math.log(1000)/Math.log(10)));
 verify('data-types',2**(8-1)-1, [0,1,1,2].reduce((a,b)=>a+b)/4);
 const min=10,max=30;
 verify('normalization-of-data',[5,20,35].map(x=>(x-min)/(max-min)),(14-10)/2);
 verify('discretization',[0,2,4,6,8,10].map(x=>Math.min(4,Math.floor(x/2))),[[1,2,2],[2,3,4]].map(a=>a.reduce((a,b)=>a+b)/a.length));
 verify('sampling',(40*3+60*5)/100,1-(4/5)*(3/4)*(2/3));
 const chars=[...'AAAABCCCCC'];
 verify('compression',chars.length*8/(3*16), (8*1+4*2+2*2)/14);
 verify('data-warehouse-modelling',[2*10,1*20,4*5].reduce((a,b)=>a+b), (2*10+1*20+4*5)/(2+1+4));
 verify('multidimensional-schema', [4,3,2].reduce((a,b)=>a*b), [4,3,2].reduce((a,b)=>a*(b+1),1));
 verify('concept-hierarchies',[2+3,4+5],2+3+4+5);
 verify('measures-categorization-and-computations',(2+8)/(4+16),new Set([1,2,3,2,3,4,5]).size);
});
test('database Python examples match output',()=>{
 let count=0;
 for(const l of daDatabaseLessons)for(const c of l.chapters)if(c.code){const r=execFileSync('python',['-c',c.code.source],{encoding:'utf8',timeout:3000});assert.equal(r,c.code.output,l.id+': '+c.title);count++}
 assert.equal(count,3);
});
