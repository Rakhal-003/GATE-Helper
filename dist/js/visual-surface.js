/* GATE Helper: optional local software 3D projection of the same regression loss.
   No WebGL context, animation loop, network dependency or alternate optimizer. */
(function(){
'use strict';
const fmt=x=>Number(x.toFixed(4)).toString();
const clamp=(x,lo,hi,fallback)=>Number.isFinite(Number(x))?Math.max(lo,Math.min(hi,Number(x))):fallback;
function mse(points,m,b){return points.reduce((sum,[x,y])=>sum+(m*x+b-y)**2,0)/points.length}
function geometry(s,steps,index){
 const path=(steps||[s]).slice(0,(index??0)+1);
 const all=steps?.length?steps:[s];
 const mMin=Math.floor(Math.min(-1,...all.map(t=>t.m)))-1,mMax=Math.ceil(Math.max(3,...all.map(t=>t.m)))+1;
 const bMin=Math.floor(Math.min(-1,...all.map(t=>t.b)))-1,bMax=Math.ceil(Math.max(2,...all.map(t=>t.b)))+1;
 const maxLoss=Math.max(1,...[mMin,mMax].flatMap(m=>[bMin,bMax].map(b=>mse(s.points,m,b))));
 const projectData=(m,b,loss)=>[2*(m-mMin)/(mMax-mMin)-1,2*(b-bMin)/(bMax-bMin)-1,loss/maxLoss];
 return {mMin,mMax,bMin,bMax,maxLoss,path,projectData}
}
function draw(s,get,camera={},steps,index){
 const g=geometry(s,steps,index),yaw=clamp(camera.yaw,-180,180,35)*Math.PI/180,pitch=clamp(camera.pitch,15,75,32)*Math.PI/180,zoom=clamp(camera.zoom,.65,1.5,1);
 const project=(m,b,z)=>{
  const [x,y,h]=g.projectData(m,b,z);
  const side=x*Math.cos(yaw)-y*Math.sin(yaw),depth=x*Math.sin(yaw)+y*Math.cos(yaw);
  return [280+side*70*zoom,255+(depth*Math.sin(pitch)-h*Math.cos(pitch)*1.7)*70*zoom];
 };
 const coord=p=>p.map(x=>x.toFixed(2)).join(',');
 const pathLine=(ps,color,width=1,dash='')=>'<polyline points="'+ps.map(coord).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
 const labels=[];
 let svg='';
 const N=10;
 for(let i=0;i<=N;i++){
  const m=g.mMin+(g.mMax-g.mMin)*i/N,b=g.bMin+(g.bMax-g.bMin)*i/N;
  svg+=pathLine(Array.from({length:N+1},(_,j)=>{const y=g.bMin+(g.bMax-g.bMin)*j/N;return project(m,y,mse(s.points,m,y))}),'var(--muted)',1);
  svg+=pathLine(Array.from({length:N+1},(_,j)=>{const x=g.mMin+(g.mMax-g.mMin)*j/N;return project(x,b,mse(s.points,x,b))}),'var(--muted)',1);
 }
 const origin=project(g.mMin,g.bMin,0);
 for(const [p,label] of [[project(g.mMax,g.bMin,0),'Slope m'],[project(g.mMin,g.bMax,0),'Intercept b'],[project(g.mMin,g.bMin,g.maxLoss),'MSE']]){
  svg+=pathLine([origin,p],'var(--text)',2);
  labels.push('<text x="'+p[0].toFixed(2)+'" y="'+(p[1]-8).toFixed(2)+'" text-anchor="middle" class="vl-value">'+label+'</text>');
 }
 const trajectory=g.path.map(t=>project(t.m,t.b,t.loss));
 if(trajectory.length>1)svg+=pathLine(trajectory,'var(--orange)',3);
 const pt=project(s.m,s.b,s.loss);
 svg+='<circle cx="'+pt[0].toFixed(2)+'" cy="'+pt[1].toFixed(2)+'" r="6" fill="var(--orange)" stroke="var(--text)" stroke-width="2"/>'+labels.join('');
 return {html:'<svg viewBox="0 0 560 420" role="img" aria-label="Projected 3D regression loss surface"><g>'+svg+'</g></svg><p class="vl-surface-note">Wireframe: MSE over slope '+fmt(g.mMin)+' to '+fmt(g.mMax)+' and intercept '+fmt(g.bMin)+' to '+fmt(g.bMax)+'. Orange point: current iteration. Height is scaled to the plotted loss range.</p>',metrics:'<div class="vl-metric"><span>Slope (m)</span><strong>'+fmt(s.m)+'</strong></div><div class="vl-metric"><span>Intercept (b)</span><strong>'+fmt(s.b)+'</strong></div><div class="vl-metric"><span>MSE</span><strong>'+Number(s.loss.toFixed(5))+'</strong></div>'};
}
function contour(s,get,camera,steps,index){
 const g=geometry(s,steps,index),w=380,h=240,x=m=>60+w*(m-g.mMin)/(g.mMax-g.mMin),y=b=>275-h*(b-g.bMin)/(g.bMax-g.bMin);
 const N=24,dm=(g.mMax-g.mMin)/N,db=(g.bMax-g.bMin)/N;
 let svg='';
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const m=g.mMin+i*dm,b=g.bMin+j*db,z=mse(s.points,m+dm/2,b+db/2);
  // Banded loss map; no claim these cell boundaries are exact iso-contours.
  const band=Math.min(5,Math.floor(6*Math.sqrt(z/g.maxLoss)));
  svg+='<rect x="'+x(m).toFixed(2)+'" y="'+y(b+db).toFixed(2)+'" width="'+(w/N+.2).toFixed(2)+'" height="'+(h/N+.2).toFixed(2)+'" fill="var(--blue)" opacity="'+(.09+.12*band).toFixed(2)+'"/>';
 }
 svg+='<rect x="60" y="35" width="380" height="240" fill="none" stroke="var(--text)"/>';
 const path=g.path.map(t=>x(t.m).toFixed(2)+','+y(t.b).toFixed(2));
 if(path.length>1)svg+='<polyline points="'+path.join(' ')+'" fill="none" stroke="var(--orange)" stroke-width="3"/>';
 svg+='<circle cx="'+x(s.m).toFixed(2)+'" cy="'+y(s.b).toFixed(2)+'" r="6" fill="var(--orange)" stroke="var(--text)" stroke-width="2"/>';
 svg+='<text x="250" y="316" text-anchor="middle" class="vl-value">Slope m</text><text x="18" y="155" text-anchor="middle" transform="rotate(-90 18 155)" class="vl-value">Intercept b</text><text x="60" y="295" class="vl-small">'+g.mMin+'</text><text x="440" y="295" text-anchor="end" class="vl-small">'+g.mMax+'</text><text x="54" y="42" text-anchor="end" class="vl-small">'+g.bMax+'</text><text x="54" y="275" text-anchor="end" class="vl-small">'+g.bMin+'</text>';
 const base=draw(s,get,camera,steps,index);
 return {html:'<svg viewBox="0 0 500 330" role="img" aria-label="2D banded loss map">'+svg+'</svg><p class="vl-surface-note">Darker cells represent higher sampled MSE; orange is the actual optimization path. Values and iteration are identical to the line and 3D views.</p>',metrics:base.metrics};
}
window.GD_VISUAL_SURFACE={mse,geometry,draw,contour};
})();
