/* GATE Helper: local, view-only software 3D projection of the same regression
   objective. No WebGL context, animation loop, network dependency or optimizer. */
(function(){
'use strict';
const fmt=x=>Number(x.toFixed(4)).toString();
const clamp=(x,lo,hi,fallback)=>Number.isFinite(Number(x))?Math.max(lo,Math.min(hi,Number(x))):fallback;
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
// Sequential viridis samples: increasing luminance shows increasing objective.
const palette=['#440154','#472d7b','#3b528b','#2c728e','#21918c','#27ad81','#5cc863','#aadc32','#fde725'];
function color(lossFraction){
 const i=Math.max(0,Math.min(1,lossFraction))*(palette.length-1),a=Math.floor(i),b=Math.min(a+1,palette.length-1),t=i-a;
 const rgb=(c,k)=>parseInt(c.slice(1+2*k,3+2*k),16);
 return '#'+[0,1,2].map(k=>Math.round(rgb(palette[a],k)*(1-t)+rgb(palette[b],k)*t).toString(16).padStart(2,'0')).join('');
}
function mse(points,m,b){return points.reduce((sum,[x,y])=>sum+(m*x+b-y)**2,0)/points.length}
function geometry(s,steps,index){
 const all=steps?.length?steps:[s],i=Number.isInteger(index)?index:Math.max(0,all.indexOf(s));
 // Bounds remain fixed as the learner steps; only the path up through i is shown.
 const path=all.slice(0,Math.max(0,Math.min(i,all.length-1))+1);
 const mMin=Math.floor(Math.min(-1,...all.map(t=>t.m)))-1,mMax=Math.ceil(Math.max(3,...all.map(t=>t.m)))+1;
 const bMin=Math.floor(Math.min(-1,...all.map(t=>t.b)))-1,bMax=Math.ceil(Math.max(2,...all.map(t=>t.b)))+1;
 // MSE is convex in (m,b), so a maximum on the parameter rectangle occurs at a corner.
 const maxLoss=Math.max(1,...[mMin,mMax].flatMap(m=>[bMin,bMax].map(b=>mse(s.points,m,b))));
 const projectData=(m,b,loss)=>[2*(m-mMin)/(mMax-mMin)-1,2*(b-bMin)/(bMax-bMin)-1,loss/maxLoss];
 return {mMin,mMax,bMin,bMax,maxLoss,path,projectData}
}
function cameraProjection(g,camera={}){
 const yaw=clamp(camera.yaw,-180,180,35)*Math.PI/180,pitch=clamp(camera.pitch,15,75,32)*Math.PI/180,zoom=clamp(camera.zoom,.65,1.5,1);
 const cosY=Math.cos(yaw),sinY=Math.sin(yaw),cosP=Math.cos(pitch),sinP=Math.sin(pitch);
 function view(m,b,z){
  const [x,y,height]=g.projectData(m,b,z),h=height*1.5,v=x*sinY+y*cosY;
  // Positive depth is toward the viewer. Orthographic projection preserves parallel lines.
  return [x*cosY-y*sinY,v*sinP-h*cosP,v*cosP+h*sinP];
 }
 const corners=[g.mMin,g.mMax].flatMap(m=>[g.bMin,g.bMax].flatMap(b=>[0,g.maxLoss].map(z=>view(m,b,z))));
 const xs=corners.map(v=>v[0]),ys=corners.map(v=>v[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 // Fit the entire parameter box at maximum zoom. Reserve room around it for axes,
 // tick labels and the fixed color legend, including quarter-turn camera positions.
 const scale=Math.min(400/(maxX-minX),249/(maxY-minY))*(.73+.27*(zoom-.65)/(.85));
 const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 const project=(m,b,z)=>{const [x,y,d]=view(m,b,z);return [280+(x-cx)*scale,167+(y-cy)*scale,d]};
 return {project,nearM:sinY>=0?g.mMax:g.mMin,nearB:cosY>=0?g.bMax:g.bMin};
}
function mesh(s,g,project,N=18){
 // Reuse projected vertices on adjacent faces. Painter order is far-to-near,
 // using each small face's average camera depth. Heights remain the exact MSE.
 const grid=Array.from({length:N+1},(_,i)=>Array.from({length:N+1},(_,j)=>{
  const m=g.mMin+(g.mMax-g.mMin)*i/N,b=g.bMin+(g.bMax-g.bMin)*j/N,z=mse(s.points,m,b);
  return {p:project(m,b,z),z};
 }));
 const faces=[];
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const v=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]],depth=mean(v.map(v=>v.p[2])),loss=mean(v.map(v=>v.z));
  faces.push({points:v.map(v=>v.p),loss,depth});
 }
 return faces.sort((a,b)=>a.depth-b.depth);
}
const round=x=>x.toFixed(2),coord=p=>round(p[0])+','+round(p[1]);
const poly=(ps,attrs)=>'<polyline points="'+ps.map(coord).join(' ')+'" fill="none" '+attrs+'/>';
const text=(p,label,anchor='middle',size=13,weight='500')=>'<text x="'+round(p[0])+'" y="'+round(p[1])+'" text-anchor="'+anchor+'" dominant-baseline="middle" fill="var(--text)" stroke="var(--surface2,var(--surface))" stroke-width="3.2" paint-order="stroke" stroke-linejoin="round" font-size="'+size+'" font-weight="'+weight+'">'+label+'</text>';
const metricHTML=s=>'<div class="vl-metric"><span>Slope (m)</span><strong>'+fmt(s.m)+'</strong></div><div class="vl-metric"><span>Intercept (b)</span><strong>'+fmt(s.b)+'</strong></div><div class="vl-metric"><span>MSE</span><strong>'+Number(s.loss.toFixed(5))+'</strong></div>';
function legend(maxLoss,y=355,x=100,w=360){
 const N=24,sz=w/N;
 let out='<g data-loss-legend="" aria-hidden="true">';
 for(let i=0;i<N;i++)out+='<rect x="'+round(x+i*sz)+'" y="'+y+'" width="'+round(sz+.05)+'" height="12" fill="'+color((i+.5)/N)+'"/>';
 out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="12" fill="none" stroke="var(--text)" stroke-opacity=".6"/>';
 return out+text([x,y-11],'0','middle',13)+text([x+w/2,y-11],'MSE / loss','middle',13,'700')+text([x+w,y-11],fmt(maxLoss),'middle',13)+text([x,y+24],'Lower','middle',12)+text([x+w,y+24],'Higher','middle',12)+'</g>';
}
function traceMarker(project,g,s){
 const pt=project(s.m,s.b,s.loss),base=project(s.m,s.b,0);
 // The path is deliberately drawn over the mesh (not hidden by its faces) so
 // that completed states are visible from every angle. It joins actual iterates.
 let out=poly([base,pt],'stroke="var(--text)" stroke-width="1.6" stroke-dasharray="4 4" stroke-opacity=".7"');
 out+='<circle cx="'+round(base[0])+'" cy="'+round(base[1])+'" r="3.6" fill="var(--surface)" stroke="var(--text)" stroke-width="1.6"/>';
 const trajectory=g.path.map(t=>project(t.m,t.b,t.loss));
 if(trajectory.length>1){
  out+=poly(trajectory,'data-loss-path="" stroke="#142039" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"');
  out+=poly(trajectory,'stroke="var(--orange)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"');
  for(const p of trajectory.slice(0,-1))out+='<circle cx="'+round(p[0])+'" cy="'+round(p[1])+'" r="2.6" fill="var(--orange)" stroke="#142039" stroke-width="1"/>';
 }
 return out+'<circle data-loss-current="" cx="'+round(pt[0])+'" cy="'+round(pt[1])+'" r="7.5" fill="#142039" stroke="var(--surface)" stroke-width="1.8"/><circle cx="'+round(pt[0])+'" cy="'+round(pt[1])+'" r="4.6" fill="var(--orange)" stroke="#142039" stroke-width="1.1"/>';
}
function draw(s,get,camera={},steps,index){
 const g=geometry(s,steps,index),{project,nearM,nearB}=cameraProjection(g,camera);
 const mMid=(g.mMin+g.mMax)/2,bMid=(g.bMin+g.bMax)/2;
 const corners=[[g.mMin,g.bMin],[g.mMax,g.bMin],[g.mMax,g.bMax],[g.mMin,g.bMax]],floor=corners.map(([m,b])=>project(m,b,0));
 let svg='<polygon points="'+floor.map(coord).join(' ')+'" fill="var(--surface)" fill-opacity=".9" stroke="var(--muted)" stroke-opacity=".65" stroke-width="1"/>';
 const gridLine='stroke="var(--muted)" stroke-opacity=".21" stroke-width="1"';
 // Base plane grid, independent of surface tessellation.
 for(let i=1;i<4;i++){
  const m=g.mMin+(g.mMax-g.mMin)*i/4,b=g.bMin+(g.bMax-g.bMin)*i/4;
  svg+=poly([project(m,g.bMin,0),project(m,g.bMax,0)],gridLine)+poly([project(g.mMin,b,0),project(g.mMax,b,0)],gridLine);
 }
 for(const f of mesh(s,g,project)){
  svg+='<polygon data-loss-face="" points="'+f.points.map(coord).join(' ')+'" fill="'+color(f.loss/g.maxLoss)+'" stroke="#152d3a" stroke-opacity=".32" stroke-width=".5" stroke-linejoin="round"/>';
 }
 svg+=traceMarker(project,g,s);
 // Draw axis ticks on the two visible floor edges. Labels point away from
 // the floor center instead of assuming fixed screen-left/screen-right axes.
 const center=project(mMid,bMid,0),axisLine='stroke="var(--text)" stroke-width="1.65" stroke-linecap="round"';
 const labels=[];
 function queueLabel(p,value,anchor,size=13,weight='500',priority=0){labels.push({p,value,anchor,size,weight,priority})}
 function renderLabels(){
  // Limit labels to the chart area and avoid writing two tick labels on top
  // of one another when the floor is very foreshortened. Tick marks remain.
  const used=[];
  let out='';
  for(const l of labels.sort((a,b)=>b.priority-a.priority)){
   const w=String(l.value).length*l.size*.61+4,h=l.size*1.25;
   let placed=false;
   for(const [dx,dy] of [[0,0],[0,-12],[0,12],[-10,0],[10,0],[-12,-12],[12,12]]){
    const offset=l.anchor==='middle'?-w/2:l.anchor==='end'?-w:0;
    const x=Math.max(5,Math.min(555-w,l.p[0]+dx+offset)),y=Math.max(3,Math.min(333-h,l.p[1]+dy-h/2));
    if(used.some(r=>x<r.x+r.w+3&&x+w+3>r.x&&y<r.y+r.h+2&&y+h+2>r.y))continue;
    used.push({x,y,w,h});
    out+=text([x-offset,y+h/2],l.value,l.anchor,l.size,l.weight);placed=true;break;
   }
   // Titles have highest priority; the rare colliding numeric labels can
   // be read from the stated parameter range instead of being overlapped.
   if(!placed&&l.priority===2)out+=text(l.p,l.value,l.anchor,l.size,l.weight);
  }
  return out;
 }
 function horizontalAxis(a,b,values,title){
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1;
  let nx=-dy/length,ny=dx/length;
  if(nx*(mid[0]-center[0])+ny*(mid[1]-center[1])<0){nx=-nx;ny=-ny}
  const offset=(p,n)=>[p[0]+nx*n,p[1]+ny*n];
  const anchor=nx>.45?'start':nx<-.45?'end':'middle';
  let out=poly([a,b],axisLine);
  // Short edges at low elevation have two endpoint ticks, not overlapping midticks.
  const ticks=length<100?[values[0],values[values.length-1]]:values;
  for(const [p,value] of ticks){
   const lp=offset(p,15);
   out+=poly([p,offset(p,5)],axisLine);queueLabel(lp,fmt(value),anchor,13,'500',value===values[1]?.[1]?0:1);
  }
  queueLabel(offset(mid,34),title,anchor,14,'700',2);return out;
 }
 svg+=horizontalAxis(project(g.mMin,nearB,0),project(g.mMax,nearB,0),[[project(g.mMin,nearB,0),g.mMin],[project(mMid,nearB,0),mMid],[project(g.mMax,nearB,0),g.mMax]],'Slope m');
 svg+=horizontalAxis(project(nearM,g.bMin,0),project(nearM,g.bMax,0),[[project(nearM,g.bMin,0),g.bMin],[project(nearM,bMid,0),bMid],[project(nearM,g.bMax,0),g.bMax]],'Intercept b');
 // Leftmost projected corner gives a readable vertical scale even when rotated.
 const zCorner=corners.map(([m,b])=>({m,b,p:project(m,b,0)})).sort((a,b)=>a.p[0]-b.p[0]||a.p[1]-b.p[1])[0];
 const zp=z=>project(zCorner.m,zCorner.b,z),low=zp(0),high=zp(g.maxLoss);
 svg+=poly([low,high],axisLine);
 for(const v of [0,g.maxLoss/2,g.maxLoss]){
  const p=zp(v);
  svg+=poly([p,[p[0]-5,p[1]]],axisLine);queueLabel([p[0]-10,p[1]],fmt(v),'end',13,'500',v===g.maxLoss/2?0:1);
 }
 queueLabel([high[0]-3,high[1]-13],'MSE','end',14,'700',2);svg+=renderLabels()+legend(g.maxLoss);
 return {html:'<svg viewBox="0 0 560 393" role="img" aria-label="Projected 3D regression loss surface; slope and intercept set horizontal coordinates, height and color represent mean squared error; orange marks completed optimization states."><g>'+svg+'</g></svg><p class="vl-surface-note">Height and color encode MSE (purple low, yellow high). The orange path joins completed optimizer states and the dashed guide shows the current point on the parameter plane. It is not a second optimizer: the metrics and step stay identical in every view. Parameter ranges: m '+fmt(g.mMin)+' to '+fmt(g.mMax)+', b '+fmt(g.bMin)+' to '+fmt(g.bMax)+'. Vertical height is scaled to this loss range.</p>',metrics:metricHTML(s)};
}
function contour(s,get,camera,steps,index){
 const g=geometry(s,steps,index),w=380,h=240,x=m=>60+w*(m-g.mMin)/(g.mMax-g.mMin),y=b=>275-h*(b-g.bMin)/(g.bMax-g.bMin);
 const N=24,dm=(g.mMax-g.mMin)/N,db=(g.bMax-g.bMin)/N;
 let svg='';
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const m=g.mMin+i*dm,b=g.bMin+j*db,z=mse(s.points,m+dm/2,b+db/2);
  // Banded sampled loss map; cell boundaries are not exact iso-contours.
  const band=Math.min(11,Math.floor(12*z/g.maxLoss));
  svg+='<rect x="'+round(x(m))+'" y="'+round(y(b+db))+'" width="'+round(w/N+.2)+'" height="'+round(h/N+.2)+'" fill="'+color(band/11)+'"/>';
 }
 svg+='<rect x="60" y="35" width="380" height="240" fill="none" stroke="var(--text)"/>';
 const path=g.path.map(t=>[x(t.m),y(t.b)]);
 if(path.length>1)svg+=poly(path,'stroke="#142039" stroke-width="5" stroke-linejoin="round"')+poly(path,'data-loss-path="" stroke="var(--orange)" stroke-width="3" stroke-linejoin="round"');
 svg+='<circle data-loss-current="" cx="'+round(x(s.m))+'" cy="'+round(y(s.b))+'" r="6.5" fill="var(--orange)" stroke="#142039" stroke-width="2.5"/>';
 svg+='<text x="250" y="316" text-anchor="middle" class="vl-value">Slope m</text><text x="18" y="155" text-anchor="middle" transform="rotate(-90 18 155)" class="vl-value">Intercept b</text><text x="60" y="295" class="vl-small">'+g.mMin+'</text><text x="440" y="295" text-anchor="end" class="vl-small">'+g.mMax+'</text><text x="54" y="42" text-anchor="end" class="vl-small">'+g.bMax+'</text><text x="54" y="275" text-anchor="end" class="vl-small">'+g.bMin+'</text>';
 svg+=legend(g.maxLoss,346,80,340);
 return {html:'<svg viewBox="0 0 500 382" role="img" aria-label="2D banded loss map; purple cells are lower loss and yellow cells higher loss; orange is completed optimization path.">'+svg+'</svg><p class="vl-surface-note">Cells sample MSE using the same color scale as 3D. Orange joins only completed optimizer states. Values and iteration are identical to the line and 3D views.</p>',metrics:metricHTML(s)};
}
window.GD_VISUAL_SURFACE={mse,geometry,cameraProjection,mesh,color,draw,contour};
})();
