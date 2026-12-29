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

test('3D filled mesh is bounded and sorted far-to-near at extreme supported camera settings',()=>{
 const steps=A.gradientSteps(-5,5,.49,25),s=steps[10],g=S.geometry(s,steps,10)
 for(const yaw of [-180,-90,0,35,90,180])for(const pitch of [15,75])for(const zoom of [.65,1.5]){
  const {project}=S.cameraProjection(g,{yaw,pitch,zoom}),faces=S.mesh(s,g,project)
  assert.equal(faces.length,18*18)
  for(let i=0;i<faces.length;i++){
   const f=faces[i]
   assert.equal(f.points.length,4)
   assert.ok(f.loss>=0&&f.loss<=g.maxLoss)
   assert.ok(i===0||faces[i-1].depth<=f.depth)
   for(const [x,y,z] of f.points)assert.ok(Number.isFinite(z)&&x>=80-1e-8&&x<=480+1e-8&&y>=42-1e-8&&y<=292+1e-8)
  }
 }
 assert.equal(S.color(0),'#440154')
 assert.equal(S.color(1),'#fde725')
})

test('3D and 2D reveal only the completed trajectory and share the loss color scale',()=>{
 const steps=A.gradientSteps(-1,0,.1,30)
 for(const i of [0,1,7,30]){
  const a=S.draw(steps[i],null,{},steps,i),b=S.contour(steps[i],null,{},steps,i)
  const pathLength=out=>out.html.match(/<polyline points="([^"]+)"[^>]+data-loss-path=""/)?.[1].split(' ').length||0
  assert.equal(pathLength(a),i===0?0:i+1)
  assert.equal(pathLength(b),i===0?0:i+1)
  assert.equal((a.html.match(/data-loss-face=/g)||[]).length,324)
  assert.equal((a.html.match(/data-loss-current=/g)||[]).length,1)
  assert.equal((b.html.match(/data-loss-current=/g)||[]).length,1)
  assert.ok(a.html.includes('data-loss-legend'))
  assert.ok(b.html.includes('data-loss-legend'))
  assert.equal(a.metrics,b.metrics)
  assert.doesNotMatch(a.html,/NaN|Infinity/)
 }
})
