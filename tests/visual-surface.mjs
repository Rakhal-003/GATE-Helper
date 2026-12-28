import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const window={}
for(const f of ['visual-surface.js','visuals.js'])runInNewContext(readFileSync(new URL('../dist/js/'+f,import.meta.url),'utf8'),{window})
const S=window.GD_VISUAL_SURFACE,A=window.VisualLabAlgorithms
test('loss surface uses exact regression objective, bounds and existing iteration states',()=>{
 const steps=A.gradientSteps(-1,0,.1,30)
 const s=steps[7],g=S.geometry(s,steps,7)
 assert.ok(Math.abs(S.mse(s.points,s.m,s.b)-s.loss)<1e-14)
 assert.equal(S.mse([[0,1],[1,3]],2,1),0)
 assert.equal(g.path.length,8)
 assert.equal(g.path.at(-1),s)
 for(const t of steps){assert.ok(g.mMin<=t.m&&t.m<=g.mMax);assert.ok(g.bMin<=t.b&&t.b<=g.bMax)}
})
test('3D camera is view-only; 2D map, two cameras and underlying loss agree',()=>{
 const steps=A.gradientSteps(-5,5,.49,25),s=steps[10]
 const before=JSON.stringify(steps)
 const a=S.draw(s,null,{yaw:35,pitch:32,zoom:1},steps,10),b=S.draw(s,null,{yaw:-80,pitch:60,zoom:1.4},steps,10),c=S.contour(s,null,{},steps,10)
 assert.equal(a.metrics,b.metrics);assert.equal(a.metrics,c.metrics)
 assert.notEqual(a.html,b.html)
 assert.match(c.html,/banded loss map/)
 for(const out of [a,b,c]){assert.doesNotMatch(out.html,/NaN|Infinity/);assert.ok(out.html.includes('<svg'))}
 assert.equal(JSON.stringify(steps),before)
})
