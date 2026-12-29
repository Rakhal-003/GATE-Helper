/* DA foundations — bounded deterministic teaching models, no network or dependencies. */
(function(){
'use strict'
const fmt=x=>Number(Number(x).toFixed(6)).toString()
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const key=(lab,name)=>'vl-daf-'+lab+'-'+name
const num=(get,lab,name,min,max,integer=false)=>{const r=get(key(lab,name)),v=Number(r);if(r==null||String(r).trim()===''||!Number.isFinite(v)||v<min||v>max||integer&&!Number.isInteger(v))throw Error(name+' must be '+(integer?'an integer':'a number')+' from '+min+' to '+max+'.');return v}
const field=(label,control)=>'<label class="vl-field"><span>'+esc(label)+'</span>'+control+'</label>'
const input=(lab,name,label,v,min,max,step=1)=>field(label,'<input id="'+key(lab,name)+'" type="number" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'">')
const select=(lab,name,label,options)=>field(label,'<select id="'+key(lab,name)+'">'+options.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('')+'</select>')
const metric=(label,value)=>'<div class="vl-metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>'
const metrics=rows=>rows.map(([k,v])=>metric(k,v)).join('')
const svg=(body,label,view='0 0 480 300')=>'<svg viewBox="'+view+'" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
const text=(x,y,t,anchor='middle')=>'<text class="vl-small" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(t)+'</text>'
const line=(a,b,color='var(--muted)',width=2,dash='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const dot=(p,color='var(--blue)',r=5)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="'+color+'" stroke="var(--surface)" stroke-width="1.5"/>'
const path=(pts,color='var(--blue)',dash='')=>'<polyline points="'+pts.map(v=>v.join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2.5"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const rect=(x,y,w,h,color='var(--surface)',stroke='var(--border)')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+color+'" stroke="'+stroke+'" stroke-width="1.5"/>'
const plot=(xmin,xmax,ymin,ymax,xlabel='x',ylabel='y',equalScale=false)=>{
 const left=equalScale?132:42,right=equalScale?344:436;
 const p=([x,y])=>[left+(right-left)*(x-xmin)/(xmax-xmin),248-212*(y-ymin)/(ymax-ymin)]
 const base=line(p([xmin,ymin]),p([xmax,ymin]))+line(p([xmin,ymin]),p([xmin,ymax]))+
 text(left,266,fmt(xmin))+text(right,266,fmt(xmax))+text((left+right)/2,287,xlabel)+text(left-6,250,fmt(ymin),'end')+text(left-6,40,fmt(ymax),'end')+text(left,22,ylabel,'start')+
 (xmin<0&&xmax>0?line(p([0,ymin]),p([0,ymax]),'var(--border)',1):'')+
 (ymin<0&&ymax>0?line(p([xmin,0]),p([xmax,0]),'var(--border)',1):'')
 return {p,base}
}
function series(p,fn,lo,hi,count=64){return Array.from({length:count+1},(_,i)=>{const x=lo+(hi-lo)*i/count;return p([x,fn(x)])})}
const numberQ=(prompt,n)=>({prompt,answer:fmt(n),numeric:n})
const wordQ=(prompt,answer)=>({prompt,answer})
const vector=v=>'('+v.map(fmt).join(', ')+')'
const matrix=m=>m.map(vector).join(' ; ')
const table=(caption,head,rows)=>'<div class="vl-table-wrap"><table class="vl-table"><caption class="vl-subtitle">'+esc(caption)+'</caption><thead><tr>'+head.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
function snapshot(core,phase,message,rows,quiz,extra={}){return {...core,...extra,phase,message,rows,quiz}}
function statsSteps(get){
 const raw=get(key('stats','data')),parts=String(raw??'').split(',')
 if(parts.length>12||parts.some(v=>!/^\s*[+-]?\d+\s*$/.test(v)||Math.abs(Number(v))>20))throw Error('Enter 1–12 comma-separated integers from −20 to 20.')
 const data=parts.map(Number),n=data.length,ordered=[...data].sort((a,b)=>a-b),mean=data.reduce((a,b)=>a+b,0)/n
 const median=n%2?ordered[(n-1)/2]:(ordered[n/2-1]+ordered[n/2])/2
 const counts=new Map();ordered.forEach(x=>counts.set(x,(counts.get(x)||0)+1));const max=Math.max(...counts.values()),modes=[...counts].filter(([,c])=>c===max).map(([v])=>v)
 const variance=data.reduce((a,x)=>a+(x-mean)**2,0)/n,sd=Math.sqrt(variance),core={data,n,ordered,mean,median,modes,variance,sd}
 return [
 snapshot(core,0,'Start with the n population observations. The mean uses every value, but the median depends on order.',[['Values',data.join(', ')],['n',n]]),
 snapshot(core,1,'Sort the data, then locate the middle item (or average the two middle items).',[['Sorted',ordered.join(', ')],['Median',fmt(median)]],numberQ('What is the median?',median)),
 snapshot(core,2,'Add every observation and divide by n; the mode is every value having the largest frequency.',[['Sum',fmt(mean*n)],['Mean',fmt(mean)],['Modes',modes.join(', ')]],numberQ('Predict the population mean.',mean)),
 snapshot(core,3,'Square each deviation from the mean, average them, then take the square root for standard deviation.',[['Sum of squared deviations',fmt(variance*n)],['Population variance',fmt(variance)],['Population standard deviation',fmt(sd)]],numberQ('Predict population variance (decimal to six places).',variance))]
}
function statsDraw(s){
 const values=s.phase?s.ordered:s.data,lo=Math.min(-1,...values),hi=Math.max(1,...values),{p,base}=plot(0,values.length,lo,hi,'Observation index','Value');let body=base
 values.forEach((v,i)=>{const a=p([i+.5,v]),b=p([i+.5,0]),w=Math.min(28,310/values.length);body+='<rect x="'+(a[0]-w/2)+'" y="'+Math.min(a[1],b[1])+'" width="'+w+'" height="'+Math.abs(a[1]-b[1])+'" fill="var(--blue)" rx="2"/>'+text(a[0],Math.max(29,a[1]-9),v)})
 if(s.phase>=2)body+=line(p([0,s.mean]),p([values.length,s.mean]),'var(--orange)',2,'5 4')
 return {html:svg(body,'Bar chart of '+(s.phase?'sorted':'original')+' observations'+(s.phase>=2?'; dashed line is mean':'') ),metrics:metrics([['n',s.n],['Median',s.phase?fmt(s.median):'—'],['Mean',s.phase>=2?fmt(s.mean):'—'],['Population σ',s.phase===3?fmt(s.sd):'—']])}
}
function jointSteps(get){
 const [a,b,c,d]=['a','b','c','d'].map(k=>num(get,'joint',k,0,20,true)),given=num(get,'joint','given',0,1,true)
 const counts=[[a,b],[c,d]],total=a+b+c+d;if(!total)throw Error('Choose at least one observation.')
 const joint=counts.map(r=>r.map(v=>v/total)),px=[(a+b)/total,(c+d)/total],py=[(a+c)/total,(b+d)/total]
 const denom=counts[given][0]+counts[given][1],q=denom?counts[given][1]/denom:null,variance=q===null?null:q*(1-q)
 const core={counts,total,joint,px,py,given,denom,q,variance}
 return [snapshot(core,0,'Read the two binary variable counts: rows represent X, columns represent Y.',[['Observations',total],['Selected condition','X='+given]]),
 snapshot(core,1,'Normalize every cell by the total; this creates a joint distribution summing to one.',[['P(X=0,Y=0)',fmt(joint[0][0])],['P(X=1,Y=1)',fmt(joint[1][1])]],numberQ('Predict P(X=0,Y=0).',joint[0][0])),
 snapshot(core,2,'Sum each row for X marginal, and each column for Y marginal.',[['X marginal',vector(px)],['Y marginal',vector(py)]],numberQ('Predict marginal P(X=1).',px[1])),
 snapshot(core,3,denom?'Restrict to the selected row and divide by its total. For binary Y, its conditional mean equals the conditional chance of Y=1.':'This condition has no observations. Conditional probability and moments are undefined, not zero.',[['Condition','X='+given],['P(Y=1 | X)',q===null?'Undefined':fmt(q)],['E[Y | X]',q===null?'Undefined':fmt(q)],['Var(Y | X)',variance===null?'Undefined':fmt(variance)]],q===null?wordQ('What is the conditional probability when the row total is zero? Enter Undefined.','Undefined'):numberQ('Predict P(Y=1 | X='+given+').',q)),
 snapshot(core,4,variance===null?'No conditional distribution exists for the selected row.':'A binary variable obeys Y²=Y; conditional variance equals q(1−q).',[['P(Y=1 | X)',q===null?'Undefined':fmt(q)],['Conditional variance',variance===null?'Undefined':fmt(variance)]],variance===null?wordQ('Enter Undefined if the conditional variance is undefined.','Undefined'):numberQ('Predict conditional variance.',variance))]
}
function jointDraw(s){
 const grid=s.phase?s.joint:s.counts,caption=s.phase?'Joint mass table':'Observation counts'
 const value=(i,j)=>s.phase?fmt(grid[i][j]):grid[i][j]
 const rows=[0,1].map(i=>['X='+i,value(i,0),value(i,1),s.phase>=2?fmt(s.px[i]):'—'])
 rows.push(['Y marginal',s.phase>=2?fmt(s.py[0]):'—',s.phase>=2?fmt(s.py[1]):'—',s.phase>=2?'1':'—'])
 return {html:table(caption,['','Y=0','Y=1','X marginal'],rows)+(s.phase>=3?'<p class="vl-bit-label">Condition on row X='+s.given+'; row count '+s.denom+'.</p>':''),metrics:metrics([['Observations',s.total],['Conditional P(Y=1)',s.phase>=3?(s.q===null?'Undefined':fmt(s.q)):'—'],['Conditional variance',s.phase===4?(s.variance===null?'Undefined':fmt(s.variance)):'—']])}
}
function gaussianSteps(get){
 const [a,b,c,d,e,f]=['a','b','c','d','e','f'].map(k=>num(get,'gaussian',k,-9,9,true))
 const originals=[[a,b,c],[d,e,f]],m=originals.map(r=>r.slice()),core={originals};let pivots=[],r=0,steps=[]
 const snap=(message,quiz,active,extra={})=>steps.push(snapshot(core,steps.length,message,[['Augmented matrix',matrix(m)],['Pivot columns',pivots.map(i=>i===0?'x':'y').join(', ')||'None'],...(extra.result?[['Result',extra.result]]:[])],quiz,{m:m.map(row=>row.slice()),pivots:[...pivots],active,...extra}))
 const clean=x=>Math.abs(x)<1e-10?0:x
 snap('Start from the two equations, writing the constants in the last column.',null,[])
 for(let j=0;j<2&&r<2;j++){
  const choices=[...Array(2-r).keys()].map(i=>i+r).sort((i,k)=>Math.abs(m[k][j])-Math.abs(m[i][j]))
  const pivot=choices[0];if(Math.abs(m[pivot][j])<1e-10)continue
  if(pivot!==r){[m[r],m[pivot]]=[m[pivot],m[r]];snap('Swap the rows so the pivot coefficient is nonzero.',numberQ('Predict the new pivot coefficient.',m[r][j]),[r,j])}
  const divisor=m[r][j];m[r]=m[r].map(x=>clean(x/divisor));pivots.push(j)
  snap('Divide row '+(r+1)+' by '+fmt(divisor)+' so its pivot is 1.',numberQ('What is the normalized constant in pivot row '+(r+1)+'?',m[r][2]),[r,j])
  for(let i=0;i<2;i++)if(i!==r&&Math.abs(m[i][j])>=1e-10){const factor=m[i][j];m[i]=m[i].map((v,k)=>clean(v-factor*m[r][k]));snap('Subtract '+fmt(factor)+' times the pivot row from row '+(i+1)+'.',numberQ('What is the new constant in row '+(i+1)+'?',m[i][2]),[i,j])}
  r++
 }
 const inconsistent=m.some(row=>row[0]===0&&row[1]===0&&row[2]!==0)
 const result=inconsistent?'No solution':pivots.length===2?'Unique solution':'Infinitely many'
 const solution=result==='Unique solution'?[m[0][2],m[1][2]]:null
 snap(result==='Unique solution'?'Two pivot columns give one solution. Read x and y from the constants.':inconsistent?'A zero coefficient row with a nonzero constant is a contradiction.':'At least one free variable and no contradictory row means infinitely many solutions.',wordQ('Predict solution type: Unique solution, Infinitely many, or No solution.',result),[],{result,solution})
 return steps
}
function gaussianDraw(s){
 let b=text(240,26,'Augmented matrix [ A | b ]')
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){const x=75+j*112,y=60+i*87,active=s.active[0]===i&&s.active[1]===j
 b+=rect(x,y,106,70,'var(--surface)',active?'var(--orange)':'var(--border)')+text(x+53,y+40,fmt(s.m[i][j]))}
 b+=line([296,53],[296,231],'var(--muted)',2,'5 3')+text(128,247,'x coefficient')+text(240,247,'y coefficient')+text(352,247,'constant')
 return {html:svg(b,'Two-row augmented matrix with highlighted row operation cell')+table('Augmented values',['','x','y','b'],s.m.map((row,i)=>['R'+(i+1),...row.map(fmt)])),metrics:metrics([['Pivots',s.pivots.length],['Solution type',s.result||'—'],['(x,y)',s.solution?vector(s.solution):'—']])}
}
function eigenSteps(get){
 const [a,b,d]=['a','b','d'].map(k=>num(get,'eigen',k,-5,5,true)),gap=Math.hypot(a-d,2*b)
 const eigenvalues=[(a+d+gap)/2,(a+d-gap)/2],theta=gap===0?0:Math.atan2(2*b,a-d)/2,vectors=[[Math.cos(theta),Math.sin(theta)],[-Math.sin(theta),Math.cos(theta)]]
 const core={a,b,d,eigenvalues,vectors}
 const m='['+a+', '+b+'; '+b+', '+d+']'
 return [snapshot(core,0,'The matrix is real symmetric. Its eigenvectors have real eigenvalues and orthogonal directions. Find the directions unchanged except for scaling.',[['Matrix',m]]),
 snapshot(core,1,'Solve the characteristic quadratic. The discriminant is (a−d)²+4b², always nonnegative.',[['Trace',a+d],['Determinant',a*d-b*b],['Eigenvalues',vector(eigenvalues)]],numberQ('Predict the larger eigenvalue.',eigenvalues[0])),
 snapshot(core,2,gap===0?'Both eigenvalues coincide; every direction is an eigenvector. Choose the coordinate axes for display.':'Take perpendicular unit eigenvectors. Multiplication by A scales each one by its own eigenvalue (negative values reverse direction).',[['First direction',vector(vectors[0])],['Second direction',vector(vectors[1])],['Av₁',vector(vectors[0].map(x=>x*eigenvalues[0]))],['Av₂',vector(vectors[1].map(x=>x*eigenvalues[1]))]],numberQ('Predict the product of the two eigenvalues.',eigenvalues[0]*eigenvalues[1]))]
}
function eigenDraw(s){
 const range=Math.max(1.5,...s.eigenvalues.map(Math.abs))*1.15,{p,base}=plot(-range,range,-range,range);let b=base
 if(s.phase===2)s.vectors.forEach((v,i)=>{const color=i?'var(--orange)':'var(--blue)',image=v.map(x=>x*s.eigenvalues[i]);b+=line(p([0,0]),p(v),color,2,'4 3')+dot(p(v),color,4)+line(p([0,0]),p(image),color,3)+dot(p(image),color,6)+text(...p(image).map((x,j)=>x+(j?-12:0)),'Av'+(i+1))})
 else b+=text(240,140,s.phase===0?'Solve det(A−λI)=0':'λ₁='+fmt(s.eigenvalues[0])+'; λ₂='+fmt(s.eigenvalues[1]))
 return {html:svg(b,'Coordinate plot: dashed vectors are unit eigenvectors, solid vectors are scaled images')+'<p class="vl-bit-label">Real symmetric 2×2 case; equal eigenvalues allow any orthonormal basis.</p>',metrics:metrics([['Trace',s.a+s.d],['λ₁',s.phase?fmt(s.eigenvalues[0]):'—'],['λ₂',s.phase?fmt(s.eigenvalues[1]):'—']])}
}
function secantSteps(get){
 const a=num(get,'secant','a',-3,3),b=num(get,'secant','b',-3,3),x=num(get,'secant','x',-2,2),h=num(get,'secant','h',.125,2)
 const core={a,b,x,h},f=t=>a*t*t+b*t,trueSlope=2*a*x+b,steps=[]
 for(let i=0;i<4;i++){const d=h/2**i,slope=(f(x+d)-f(x))/d
 steps.push(snapshot(core,i,'Use two points separated by h='+fmt(d)+'. Divide the vertical difference by the horizontal difference.',[['f(x)',fmt(f(x))],['f(x+h)',fmt(f(x+d))],['h',fmt(d)],['Secant slope',fmt(slope)]],numberQ('Predict the secant slope with h='+fmt(d)+'.',slope),{d,slope}))}
 steps.push(snapshot(core,4,'Taking the limit as h approaches zero cancels the ah term. The tangent slope is 2ax+b.',[['Derivative at x',fmt(trueSlope)],['Exact expression','2ax+b']],numberQ('Predict the exact tangent slope.',trueSlope),{d:0,slope:trueSlope}))
 return steps
}
function secantDraw(s){
 const f=t=>s.a*t*t+s.b*t,lo=s.x-1.5,hi=s.x+s.h+1.5,t=s.x+s.d,sec=x=>f(s.x)+s.slope*(x-s.x)
 const values=[...Array(65)].map((_,i)=>f(lo+(hi-lo)*i/64)).concat(sec(lo),sec(hi)),ymin=Math.min(...values)-.5,ymax=Math.max(...values)+.5,{p,base}=plot(lo,hi,ymin,ymax)
 const body=base+path(series(p,f,lo,hi))+line(p([lo,sec(lo)]),p([hi,sec(hi)]),'var(--orange)',2,'5 3')+dot(p([s.x,f(s.x)]))+dot(p([t,f(t)]),'var(--orange)')
 return {html:svg(body,'Quadratic curve with two marked points and their secant, becoming tangent in final step')+'<p class="vl-bit-label">Blue: function; dashed orange: '+(s.d?'secant':'tangent')+'.</p>',metrics:metrics([['h',fmt(s.d)],['Slope',fmt(s.slope)],['Step',s.d?'Secant':'Tangent']])}
}
function factorial(n){let v=1;for(let i=2;i<=n;i++)v*=i;return v}
const coefficient=(fn,k)=>fn==='exp'?1/factorial(k):fn==='sin'?(k%2?(-1)**((k-1)/2)/factorial(k):0):(k%2?0:(-1)**(k/2)/factorial(k))
function taylorSteps(get){
 const fn=get(key('taylor','fn'));if(!['exp','sin','cos'].includes(fn))throw Error('Choose exp, sin or cos.')
 const x=num(get,'taylor','x',-2,2),n=num(get,'taylor','n',1,8,true),actual=Math[fn](x),core={fn,x,n,actual};let approx=0,steps=[]
 for(let k=0;k<=n;k++){const term=coefficient(fn,k)*x**k;approx+=term;steps.push(snapshot(core,k,'Add the degree '+k+' Maclaurin term '+fmt(term)+'. Zero terms are valid.',[['Degree',k],['Term',fmt(term)],['Approximation',fmt(approx)],['Absolute error',fmt(Math.abs(actual-approx))]],numberQ('Predict the partial sum through degree '+k+'.',approx),{term,approx}))}
 return steps
}
function taylorDraw(s){
 const poly=x=>Array.from({length:s.phase+1},(_,k)=>coefficient(s.fn,k)*x**k).reduce((a,b)=>a+b,0)
 const actual=Math[s.fn],values=Array.from({length:65},(_,i)=>-2+i/16).flatMap(x=>[actual(x),poly(x)]),{p,base}=plot(-2,2,Math.min(...values)-.2,Math.max(...values)+.2)
 return {html:svg(base+path(series(p,actual,-2,2))+path(series(p,poly,-2,2),'var(--orange)','5 3')+dot(p([s.x,actual(s.x)]),'var(--blue)')+dot(p([s.x,s.approx]),'var(--orange)'),'Actual function and degree '+s.phase+' Maclaurin approximation')+'<p class="vl-bit-label">Blue: '+esc(s.fn)+'(x); dashed orange: degree '+s.phase+' polynomial.</p>',metrics:metrics([['Degree',s.phase],['Approximation',fmt(s.approx)],['Actual',fmt(s.actual)],['Absolute error',fmt(Math.abs(s.actual-s.approx))]])}
}
const sigmoid=z=>1/(1+Math.exp(-z))
function logisticSteps(get){
 const w=num(get,'logistic','w',-5,5),b=num(get,'logistic','b',-5,5),x=num(get,'logistic','x',-3,3),t=num(get,'logistic','t',.05,.95),z=w*x+b,p=sigmoid(z),result=p>=t?'1':'0',core={w,b,x,t,z,p,result}
 return [snapshot(core,0,'A binary logistic model uses a linear logit, then maps it into a probability.',[['Feature',fmt(x)],['Weight',fmt(w)],['Bias',fmt(b)]]),
 snapshot(core,1,'Calculate the weighted feature plus the bias.',[['z = wx+b',fmt(z)]],numberQ('Predict the logit z.',z)),
 snapshot(core,2,'Apply the sigmoid to map the score into (0,1).',[['P(class 1)',fmt(p)],['P(class 0)',fmt(1-p)]],numberQ('Predict P(class 1), rounded to six decimal places.',p)),
 snapshot(core,3,'Compare probability with the threshold; equality goes to class 1 in this demonstration.',[['Threshold',fmt(t)],['P(class 1)',fmt(p)],['Class',result]],wordQ('Predict the class label 0 or 1.',result))]
}
function logisticDraw(s){
 const {p,base}=plot(-3,3,0,1,'Feature x','P(class 1)'),curve=x=>sigmoid(s.w*x+s.b)
 let body=base+path(series(p,curve,-3,3))+line(p([-3,s.t]),p([3,s.t]),'var(--orange)',2,'5 3')
 if(s.phase>=2)body+=dot(p([s.x,s.p]),'var(--orange)',6)
 return {html:svg(body,'Sigmoid probability curve, dashed class threshold; query marked when probability calculated'),metrics:metrics([['Logit',s.phase>=1?fmt(s.z):'—'],['Probability',s.phase>=2?fmt(s.p):'—'],['Class',s.phase>=3?s.result:'—']])}
}
function svmSteps(get){
 const [w1,w2,b,x,y]=['w1','w2','b','x','y'].map(k=>num(get,'svm',k,-5,5))
 const norm=Math.hypot(w1,w2);if(norm<.01)throw Error('Use a nonzero normal vector of length at least 0.01.')
 const score=w1*x+w2*y+b,distance=score/norm,margin=2/norm,result=Math.abs(score)<1e-10?'Boundary':score>0?'+1':'−1',core={w1,w2,b,x,y,norm,score,distance,margin,result}
 return [snapshot(core,0,'The linear decision function is w·x+b. A positive score predicts +1 and a negative one predicts −1.',[['Normal',vector([w1,w2])],['Point',vector([x,y])],['Bias',fmt(b)]]),
 snapshot(core,1,'Form the dot product, then add bias. The zero-score line is the decision boundary.',[['Score',fmt(score)],['Class',result]],numberQ('Predict the decision score.',score)),
 snapshot(core,2,'Normalize the score by the length of the normal. This is signed Euclidean distance from the boundary.',[['Normal length',fmt(norm)],['Signed distance',fmt(distance)]],numberQ('Predict signed distance to the boundary.',distance)),
 snapshot(core,3,'The canonical parallel lines w·x+b=±1 are separated by 2/‖w‖. This illustrates geometry, not model fitting.',[['Distance between margin lines',fmt(margin)],['Class',result]],numberQ('Predict the total margin width.',margin))]
}
function svmDraw(s){
 const lo=-5,hi=5,{p,base}=plot(lo,hi,lo,hi,'x','y',true),borders=(level)=>{
 const points=[]
 if(Math.abs(s.w2)>1e-10)for(const x of [lo,hi]){const y=(level-s.b-s.w1*x)/s.w2;if(y>=lo-1e-9&&y<=hi+1e-9)points.push([x,Math.max(lo,Math.min(hi,y))])}
 if(Math.abs(s.w1)>1e-10)for(const y of [lo,hi]){const x=(level-s.b-s.w2*y)/s.w1;if(x>=lo-1e-9&&x<=hi+1e-9)points.push([Math.max(lo,Math.min(hi,x)),y])}
 return points.filter((v,i)=>!points.slice(0,i).some(w=>Math.hypot(v[0]-w[0],v[1]-w[1])<1e-8))
 }
 let b=base
 for(const level of s.phase===3?[-1,0,1]:[0]){const v=borders(level);if(v.length>=2)b+=line(p(v[0]),p(v[1]),level?'var(--orange)':'var(--blue)',level?2:3,level?'5 3':'')}
 b+=dot(p([s.x,s.y]),'var(--orange)')
 if(s.phase>=2){const projection=[s.x-s.score*s.w1/s.norm**2,s.y-s.score*s.w2/s.norm**2];if(projection.every(v=>v>=lo&&v<=hi))b+=line(p([s.x,s.y]),p(projection),'var(--green)',2,'3 3')+dot(p(projection),'var(--green)',4)}
 return {html:svg(b,'Linear decision boundary, point, perpendicular projection when in viewport, and canonical margin lines')+'<p class="vl-bit-label">Solid blue: score 0. Dashed orange: score ±1 (final step). Boundaries outside the viewport are not drawn.</p>',metrics:metrics([['Score',s.phase>=1?fmt(s.score):'—'],['Signed distance',s.phase>=2?fmt(s.distance):'—'],['Margin width',s.phase>=3?fmt(s.margin):'—']])}
}
function binomialSteps(get){
 const n=num(get,'binomial','n',1,12,true),p=num(get,'binomial','p',0,1),k=num(get,'binomial','k',0,n,true)
 const choose=(n,k)=>{let c=1;for(let i=1;i<=k;i++)c=c*(n-i+1)/i;return c}
 const mass=Array.from({length:n+1},(_,j)=>choose(n,j)*p**j*(1-p)**(n-j)),coefficient=choose(n,k),cdf=mass.slice(0,k+1).reduce((a,b)=>a+b,0),core={n,p,k,mass,coefficient,cdf,mean:n*p,variance:n*p*(1-p)}
 return [
 snapshot(core,0,'Each independent trial has success probability p. X counts successes, so X is an integer from 0 to n.',[['Trials n',n],['Success probability p',p],['Target successes k',k]]),
 snapshot(core,1,'Choose which k trials succeed. There are C(n,k) distinct success-position patterns.',[['C(n,k)',coefficient]],numberQ('How many patterns contain exactly k successes?',coefficient)),
 snapshot(core,2,'Each pattern has probability pᵏ(1−p)ⁿ⁻ᵏ. Multiply by the number of disjoint patterns to obtain the mass at k.',[['Pattern probability',fmt(p**k*(1-p)**(n-k))],['P(X=k)',fmt(mass[k])]],numberQ('Predict P(X=k).',mass[k])),
 snapshot(core,3,'P(X≤k) adds all disjoint masses from 0 through k. A CDF is a cumulative sum, not the mass at k.',[['P(X≤k)',fmt(cdf)],['P(X>k)',fmt(1-cdf)]],numberQ('Predict P(X≤k).',cdf)),
 snapshot(core,4,'The count is a sum of independent Bernoulli indicators. Expectation adds; independence makes their variances add.',[['E[X]',fmt(n*p)],['Var(X)',fmt(n*p*(1-p))]],numberQ('Predict E[X].',n*p))]
}
function binomialDraw(s){
 const {p}=plot(-.5,s.n+.5,0,1);let body=line(p([-.5,0]),p([s.n+.5,0]))+line(p([-.5,0]),p([-.5,1]))+text(36,250,'0','end')+text(36,40,'1','end')+text(42,22,'Probability','start')+text(239,288,'Number of successes')
 for(let j=0;j<=s.n;j++){
  const a=p([j,0]),b=p([j,s.phase>=2?s.mass[j]:0]),w=Math.min(23,300/(s.n+1)),selected=s.phase===2&&j===s.k||s.phase>=3&&j<=s.k
  body+='<rect x="'+(a[0]-w/2)+'" y="'+b[1]+'" width="'+w+'" height="'+(a[1]-b[1])+'" rx="2" fill="'+(selected?'var(--orange)':'var(--blue)')+'"/>'+text(a[0],260,j)
 }
 return {html:svg(body,'Binomial probability masses. Orange bars show '+(s.phase===2?'the selected count':s.phase>=3?'counts at or below k':'no selected mass yet'))+'<p class="vl-bit-label">'+(s.phase<2?'Predict before the probability bars appear.':s.phase===2?'Orange: exactly k successes.':'Orange: all counts from 0 through k; sum their masses.')+'</p>',metrics:metrics([['P(X=k)',s.phase>=2?fmt(s.mass[s.k]):'—'],['P(X≤k)',s.phase>=3?fmt(s.cdf):'—'],['E[X]',s.phase>=4?fmt(s.mean):'—'],['Var(X)',s.phase>=4?fmt(s.variance):'—']])}
}
function densitySteps(get){
 const kind=get(key('density','kind')),parameter=num(get,'density','parameter',.25,5),lo=num(get,'density','lo',0,10),hi=num(get,'density','hi',lo,10)
 if(!['uniform','exponential'].includes(kind))throw Error('Select a supported distribution.')
 const uniform=kind==='uniform',cdf=x=>uniform?Math.min(1,Math.max(0,x/parameter)):1-Math.exp(-parameter*x),mass=cdf(hi)-cdf(lo),mean=uniform?parameter/2:1/parameter,variance=uniform?parameter**2/12:1/parameter**2,core={kind,parameter,lo,hi,mass,mean,variance,lowerCDF:cdf(lo),upperCDF:cdf(hi)}
 return [
 snapshot(core,0,'A continuous random variable uses density. Probability comes from area, not the density height at one point.',[['Distribution',kind],['Parameter',parameter],['Interval',lo+' to '+hi]]),
 snapshot(core,1,uniform?'For uniform [0,L], constant density 1/L integrates to 1. Outside [0,L] it is zero.':'For exponential rate λ, density λe^(−λx) on x≥0 integrates to 1.',[['Density at zero',fmt(uniform?1/parameter:parameter)],['Total area',1]],numberQ('What is the density at x=0?',uniform?1/parameter:parameter)),
 snapshot(core,2,'Use F(b)−F(a) for the probability of the interval. Both distributions assign zero probability to an exact point.',[['F(a)',fmt(cdf(lo))],['F(b)',fmt(cdf(hi))],['Interval probability',fmt(mass)]],numberQ('Predict P(a≤X≤b).',mass)),
 snapshot(core,3,'Mean and variance describe the location and spread. The parameter changes both the density shape and the summary values.',[['Mean',fmt(mean)],['Variance',fmt(variance)]],numberQ('Predict the mean.',mean))]
}
function densityDraw(s){
 const u=s.kind==='uniform',L=s.parameter,xmax=Math.max(s.hi+.3,u?L+.3:5/L,1),height=u?1/L:L,{p,base}=plot(0,xmax,0,height*1.15,'x','Density'),f=x=>u?(x<=L?1/L:0):L*Math.exp(-L*x)
 let body=base
 if(s.phase>=1){
  const curve=u?[p([0,1/L]),p([L,1/L]),p([L,0]),p([xmax,0])]:series(p,f,0,xmax,100)
  if(s.phase>=2){const upper=u?Math.min(s.hi,L):s.hi;if(upper>s.lo){const region=[p([s.lo,0]),...series(p,f,s.lo,upper,60),p([upper,0])];body+='<polygon points="'+region.map(v=>v.join(',')).join(' ')+'" fill="var(--orange)" fill-opacity=".45"/>'}}
  body+=path(curve)
 }
 if(s.phase>=2){for(const x of [...new Set([s.lo,s.hi])])body+=line(p([x,0]),p([x,height*1.08]),'var(--orange-ink)',1.4,'4 4')}
 return {html:svg(body,'Density curve with shaded interval probability once revealed')+'<p class="vl-bit-label">'+(s.phase<2?'Predict the probability before the area is highlighted.':'Orange area represents the interval probability.')+'</p>',metrics:metrics([['F(a)',s.phase>=2?fmt(s.lowerCDF):'—'],['F(b)',s.phase>=2?fmt(s.upperCDF):'—'],['Probability',s.phase>=2?fmt(s.mass):'—'],['Mean',s.phase>=3?fmt(s.mean):'—'],['Variance',s.phase>=3?fmt(s.variance):'—']])}
}
// Orthographic camera keeps numerical states independent of the image orientation.
const V3={
 add:(a,b)=>a.map((v,i)=>v+b[i]),sub:(a,b)=>a.map((v,i)=>v-b[i]),scale:(a,k)=>a.map(v=>v*k),
 dot:(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 norm:a=>Math.hypot(...a)
}
const unit=a=>V3.scale(a,1/V3.norm(a))
function camera3(camera={},extent=1){
 const safe=(v,lo,hi,d)=>Number.isFinite(Number(v))?Math.min(hi,Math.max(lo,Number(v))):d
 const yaw=safe(camera.yaw,-180,180,35)*Math.PI/180,pitch=safe(camera.pitch,15,75,32)*Math.PI/180,scale=142*safe(camera.zoom,.65,1.5,1)/Math.max(extent,.01)
 const convert=([x,y,z])=>{const side=x*Math.cos(yaw)-y*Math.sin(yaw),dep=x*Math.sin(yaw)+y*Math.cos(yaw);return [260+scale*side,220+scale*(dep*Math.sin(pitch)-z*Math.cos(pitch)),dep*Math.cos(pitch)+z*Math.sin(pitch)]}
 return {p:v=>convert(v).slice(0,2),depth:v=>convert(v)[2]}
}
const pointsAttr=ps=>ps.map(p=>p.map(n=>n.toFixed(2)).join(',')).join(' ')
const poly3=(ps,fill,stroke='var(--border)',opacity=1)=>'<polygon points="'+pointsAttr(ps)+'" fill="'+fill+'" fill-opacity="'+opacity+'" stroke="'+stroke+'" stroke-width=".7"/>'
const mean3=ps=>V3.scale(ps.reduce(V3.add,[0,0,0]),1/ps.length)
const vecFmt=v=>'('+v.map(fmt).join(', ')+')'
function projectionSteps(get){
 const v=['x','y','z'].map(k=>num(get,'plane',k,-4,4)),n=['nx','ny','nz'].map(k=>num(get,'plane',k,-3,3))
 const nn=V3.dot(n,n);if(nn<.0001)throw Error('The plane normal must be nonzero.')
 const vn=V3.dot(v,n),q=V3.sub(v,V3.scale(n,vn/nn)),r=V3.sub(v,q),dist=vn/Math.sqrt(nn)
 const core={v,n,q,r,nn,vn,dist}
 return [
 snapshot(core,0,'A plane through the origin consists of every vector perpendicular to its nonzero normal n.',[['Point v',vecFmt(v)],['Plane normal n',vecFmt(n)]]),
 snapshot(core,1,'The dot product measures how much of v points in the normal direction. Divide by ‖n‖² to get the scalar multiple of n.',[['v·n',fmt(vn)],['n·n',fmt(nn)],['Coefficient',fmt(vn/nn)]],numberQ('Predict v·n.',vn)),
 snapshot(core,2,'Subtract the normal component from v to obtain the closest point q in the plane. Now n·q=0.',[['Normal component',vecFmt(r)],['Projection q',vecFmt(q)],['n·q',fmt(V3.dot(n,q))]],numberQ('Predict the z-coordinate of the projected point.',q[2])),
 snapshot(core,3,'The residual v−q is orthogonal to the plane, so its length is the shortest distance to the plane. Projecting q again leaves q unchanged.',[['Signed distance',fmt(dist)],['Distance',fmt(Math.abs(dist))],['Projection length',fmt(V3.norm(q))]],numberQ('Predict the distance from v to the plane.',Math.abs(dist)))]
}
function projectionMetrics(s){return metrics([['v',vecFmt(s.v)],['v·n',s.phase>=1?fmt(s.vn):'—'],['Projected point',s.phase>=2?vecFmt(s.q):'—'],['Distance',s.phase>=3?fmt(Math.abs(s.dist)):'—']])}
function projection2d(s){
 const q=V3.norm(s.q),d=s.dist,span=Math.max(1,Math.hypot(q,d)),scale=90/span,O=[112,150],xy=(x,y)=>[O[0]+x*scale,O[1]-y*scale],point=xy(q,d),foot=xy(q,0)
 let body=line([30,150],[440,150],'var(--muted)',2)+line([112,30],[112,270],'var(--border)',1)+text(420,170,'plane')+text(112,23,'normal')+dot(point,'var(--orange)')+text(point[0]+12,point[1]-10,'v','start')
 if(s.phase>=2){body+=line(O,foot,'var(--blue)',3)+line(foot,point,'var(--green)',2,'5 4')+dot(foot,'var(--blue)')+text(foot[0]+12,foot[1]+22,'q','start');if(q>.01&&Math.abs(d)>.01)body+=path([xy(q-.12*span,0),xy(q-.12*span,Math.sign(d)*.12*span),xy(q,Math.sign(d)*.12*span)],'var(--text)')}
 return {html:svg(body,'Orthogonal cross-section through the point and normal; projection foot appears at step three')+'<p class="vl-surface-note">2D cross-section: horizontal length is the length of the in-plane projection, not a Cartesian x-coordinate.</p>',metrics:projectionMetrics(s)}
}
function projection3d(s,get,camera){
 const n=unit(s.n),seed=Math.abs(n[2])<.8?[0,0,1]:[1,0,0],u=unit(V3.cross(n,seed)),w=V3.cross(n,u),extent=Math.max(1.8,V3.norm(s.v)*1.13)
 const plane=(a,b)=>V3.add(V3.scale(u,a*extent),V3.scale(w,b*extent))
 const {p,depth}=camera3(camera,extent*Math.SQRT2)
 const corners=[plane(-1,-1),plane(1,-1),plane(1,1),plane(-1,1)]
 let body=poly3(corners.map(p),'var(--blue)', 'var(--blue-ink)',.14)
 for(let i=-4;i<=4;i++){const t=i/4;body+=line(p(plane(-1,t)),p(plane(1,t)),'var(--blue-ink)',.65)+line(p(plane(t,-1)),p(plane(t,1)),'var(--blue-ink)',.65)}
 const O=[0,0,0];for(const [i,label] of [[0,'x'],[1,'y'],[2,'z']]){const a=[0,0,0];a[i]=extent;body+=line(p(O),p(a),'var(--muted)',1.2,'3 3')+text(p(a)[0],p(a)[1]+12,label)}
 const normal=V3.scale(n,extent*.85);body+=line(p(O),p(normal),'var(--muted)',2,'5 3')+text(p(normal)[0],p(normal)[1]-12,'n')
 body+=line(p(O),p(s.v),'var(--orange-ink)',3)+dot(p(s.v),'var(--orange)')+text(p(s.v)[0]+13,p(s.v)[1]-9,'v','start')
 if(s.phase>=2){body+=line(p(O),p(s.q),'var(--blue-ink)',3)+line(p(s.q),p(s.v),'var(--green-ink)',2,'5 3')+dot(p(s.q),'var(--blue)')+text(p(s.q)[0]-9,p(s.q)[1]+16,'q','end')}
 if(s.phase===3&&Math.abs(s.dist)<1e-10)body+=text(260,410,'v already lies in the plane')
 return {html:svg(body,'Rotatable three-dimensional plane, normal vector, input point and orthogonal projection','0 0 520 440')+'<p class="vl-surface-note">Blue grid: n·x=0. Orange: input vector v. Blue: projection q. Dashed green: shortest residual (after step 3). Angles in the projected screen view are not exact.</p>',metrics:projectionMetrics(s)}
}
function quadSteps(get){
 const [a,b,c]=['a','b','c'].map(k=>num(get,'quad',k,-3,3,true)),[x,y]=['x','y'].map(k=>num(get,'quad',k,-2,2))
 const det=a*c-b*b,trace=a+c,disc=Math.hypot(a-c,2*b),eigen=[(trace+disc)/2,(trace-disc)/2]
 const kind=det<0?'indefinite':det>0?(a>0?'positive definite':'negative definite'):trace>0?'positive semidefinite':trace<0?'negative semidefinite':'zero form'
 const q=a*x*x+2*b*x*y+c*y*y,core={a,b,c,x,y,det,trace,eigen,kind,q}
 return [
 snapshot(core,0,'A symmetric 2×2 matrix defines a quadratic form q(x,y)=ax²+2bxy+cy². Evaluate it at a chosen vector.',[['A','['+a+', '+b+'; '+b+', '+c+']'],['Vector',vecFmt([x,y])]]),
 snapshot(core,1,'Compute the three terms and add them. The height above or below zero represents the sign of q.',[['ax²',fmt(a*x*x)],['2bxy',fmt(2*b*x*y)],['cy²',fmt(c*y*y)],['q',fmt(q)]],numberQ('Predict q at the chosen vector.',q)),
 snapshot(core,2,'Find the eigenvalues from the characteristic polynomial λ²−tr(A)λ+det(A)=0. Their signs determine the overall form.',[['det(A)',det],['tr(A)',trace],['Eigenvalues',vecFmt(eigen)]],numberQ('Predict det(A).',det)),
 snapshot(core,3,'Classify every direction using eigenvalues: mixed signs mean a saddle; all positive or negative mean bowl or dome; zeros permit flat directions.',[['Classification',kind],['Eigenvalues',vecFmt(eigen)]],wordQ('Predict the classification (e.g. indefinite, positive definite, positive semidefinite, zero form).',kind))]
}
const quadValue=(s,x,y)=>s.a*x*x+2*s.b*x*y+s.c*y*y
const quadRange=s=>Math.max(1,4*(Math.abs(s.a)+2*Math.abs(s.b)+Math.abs(s.c)))
const quadMetrics=s=>metrics([['q(x,y)',s.phase>=1?fmt(s.q):'—'],['det(A)',s.phase>=2?s.det:'—'],['Eigenvalues',s.phase>=2?vecFmt(s.eigen):'—'],['Form',s.phase>=3?s.kind:'—']])
const quadColor=z=>z<0?'var(--blue)':'var(--orange)'
function quad2d(s){
 const {p,base}=plot(-2,2,-2,2,'x','y',true),cells=16,range=quadRange(s);let body=base
 if(s.phase>=1){for(let i=0;i<cells;i++)for(let j=0;j<cells;j++){const x=-2+4*i/cells,y=-2+4*j/cells,d=4/cells,Z=quadValue(s,x+d/2,y+d/2)/range,A=p([x,y+d]),B=p([x+d,y]);body+='<rect x="'+A[0]+'" y="'+A[1]+'" width="'+(B[0]-A[0])+'" height="'+(B[1]-A[1])+'" fill="'+quadColor(Z)+'" fill-opacity="'+(.06+.88*Math.abs(Z))+'"/>'}}
 body+=dot(p([s.x,s.y]),'var(--text)',4)
 return {html:svg(body,'Top-down sampled sign and magnitude map of the quadratic form')+'<p class="vl-surface-note">Blue = negative, orange = positive; deeper color = larger magnitude. This is a sampled map, not exact contour lines. Dot: chosen vector.</p>',metrics:quadMetrics(s)}
}
function quad3d(s,get,camera){
 const range=quadRange(s),{p,depth}=camera3(camera,Math.sqrt(3)),f=(x,y)=>[x/2,y/2,quadValue(s,x,y)/range]
 let body=poly3([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]].map(p),'var(--surface2)','var(--muted)',.65)
 for(let i=-4;i<=4;i++){const t=i/4;body+=line(p([-1,t,0]),p([1,t,0]),'var(--border)',.7)+line(p([t,-1,0]),p([t,1,0]),'var(--border)',.7)}
 if(s.phase>=1){const cells=[],N=16;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=-2+4*i/N,y=-2+4*j/N,d=4/N,points=[f(x,y),f(x+d,y),f(x+d,y+d),f(x,y+d)],center=mean3(points);cells.push({points,center})}
 cells.sort((a,b)=>depth(a.center)-depth(b.center));for(const {points,center} of cells)body+=poly3(points.map(p),quadColor(center[2]),'var(--surface)',.35+.6*Math.abs(center[2]))
 const base=[s.x/2,s.y/2,0],height=f(s.x,s.y);body+=line(p(base),p(height),'var(--text)',2,'4 3')+dot(p(height),'var(--text)',5)}
 for(const [v,label] of [[[1,0,0],'x'],[[0,1,0],'y'],[[0,0,1],'q']])body+=line(p([0,0,0]),p(v),'var(--text)',1.5)+text(p(v)[0],p(v)[1]-9,label)
 return {html:svg(body,'Rotatable quadratic form surface, signed heights, base plane and selected vector','0 0 520 440')+'<p class="vl-surface-note">Blue below zero, orange above zero; gray grid is q=0. Height scaled by '+fmt(range)+'. Axes show direction, not equal x/y/q physical units.</p>',metrics:quadMetrics(s)}
}
const sim=(id,title,icon,accent,descr,intro,controls,build,draw,learn)=>({id:'da-found-'+id,title,track:'DA',icon,accent,descr,intro,controls,build,draw,learn})
const simulations=[
 {...sim('plane','Orthogonal projection onto a plane','⊥','blue','Find the closest point in three dimensions.','Enter a point and a plane normal, then inspect the perpendicular residual and shortest distance.',()=>[['x','Point x',3],['y','Point y',2],['z','Point z',4],['nx','Normal x',1],['ny','Normal y',1],['nz','Normal z',1]].map(([k,l,v])=>input('plane',k,l,v,k.startsWith('n')?-3:-4,k.startsWith('n')?3:4,.25)).join(''),projectionSteps,projection2d,'Subtract the normal component; the remaining vector is perpendicular to the normal.'),draw3d:projection3d},
 {...sim('quad','Quadratic forms in 3D','◈','orange','Explore bowls, domes and saddles.','Adjust a symmetric matrix and a vector. Inspect the sign and height of xᵀAx from every view.',()=>[['a','A₁₁',1],['b','A₁₂=A₂₁',0],['c','A₂₂',-1],['x','Vector x',1],['y','Vector y',.5]].map(([k,l,v])=>input('quad',k,l,v,k==='x'||k==='y'?-2:-3,k==='x'||k==='y'?2:3,k==='x'||k==='y'?.25:1)).join(''),quadSteps,quad2d,'The signs of the eigenvalues classify the quadratic form.'),draw3d:quad3d},
 sim('binomial','Binomial mass and cumulative probability','▥','blue','Change trials, probability and target count.','Explore the difference between exactly k successes and at most k successes in independent trials.',()=>input('binomial','n','Trials n',4,1,12)+input('binomial','p','Probability of success',.5,0,1,.05)+input('binomial','k','Target successes k',2,0,12),binomialSteps,binomialDraw,'Count positions and multiply by the probability of each pattern.'),
 sim('density','Continuous density and interval area','∿','green','Compare uniform and exponential models.','Adjust support length or rate and the integration bounds; see the exact interval probability and shaded area.',()=>select('density','kind','Distribution',[['uniform','Uniform on [0,L]'],['exponential','Exponential on x ≥ 0']])+input('density','parameter','Support length L / rate λ',2,.25,5,.25)+input('density','lo','Lower bound a',.5,0,10,.25)+input('density','hi','Upper bound b',1.5,0,10,.25),densitySteps,densityDraw,'Integrate density to get probabilities, rather than treating a height as a probability.'),
 sim('stats','Descriptive statistics','▤','blue','Sort, summarize, measure spread.','Enter a small integer population and see its median, mean, modes and population variance.',()=>field('Data (comma-separated integers)','<input id="'+key('stats','data')+'" type="text" value="1,2,2,3" maxlength="60">'),statsSteps,statsDraw,'Median is resistant to extreme observations; squared deviations quantify population spread.'),
 sim('joint','Joint and conditional mass','▦','green','Normalize counts and condition.','A binary joint distribution from four counts reveals margins and conditional moments.',()=>[['a','Count X=0,Y=0',3],['b','Count X=0,Y=1',1],['c','Count X=1,Y=0',2],['d','Count X=1,Y=1',4]].map(([k,l,v])=>input('joint',k,l,v,0,20)).join('')+select('joint','given','Condition on',[['1','X=1'],['0','X=0']]),jointSteps,jointDraw,'A conditional probability normalizes only the selected event; its denominator cannot be zero.'),
 sim('gaussian','Gaussian elimination','▧','blue','Reduce an augmented matrix.','Solve or classify two equations in two variables through elementary row operations.',()=>[['a','R1: x coefficient',2],['b','R1: y coefficient',1],['c','R1: right side',5],['d','R2: x coefficient',1],['e','R2: y coefficient',-1],['f','R2: right side',1]].map(([k,l,v])=>input('gaussian',k,l,v,-9,9)).join(''),gaussianSteps,gaussianDraw,'Nonzero pivots reveal rank; contradictions or free variables determine the solution type.'),
 sim('eigen','Symmetric eigenvectors','◇','green','Find scaling directions.','Change entries of a real symmetric 2×2 matrix and see its orthogonal eigendirections.',()=>[['a','A₁₁',2],['b','A₁₂=A₂₁',1],['d','A₂₂',2]].map(([k,l,v])=>input('eigen',k,l,v,-5,5)).join(''),eigenSteps,eigenDraw,'An eigenvector is nonzero and remains along its line under multiplication.'),
 sim('secant','Secant to tangent','∕','green','Approach a derivative.','Watch the secant slope of a quadratic approach its exact derivative as h halves.',()=>input('secant','a','Quadratic coefficient a',1,-3,3,.25)+input('secant','b','Linear coefficient b',0,-3,3,.25)+input('secant','x','Point x',2,-2,2,.25)+input('secant','h','Initial h',1,.125,2,.125),secantSteps,secantDraw,'The derivative is a limit, not a difference quotient with h set to zero.'),
 sim('taylor','Taylor approximation','∿','blue','Build a polynomial term by term.','Compare Maclaurin polynomial approximations to exp, sin or cos.',()=>select('taylor','fn','Function',[['exp','exp(x)'],['sin','sin(x)'],['cos','cos(x)']])+input('taylor','x','Evaluation point',1,-2,2,.25)+input('taylor','n','Maximum polynomial degree',5,1,8),taylorSteps,taylorDraw,'The Taylor polynomial matches derivatives at the expansion point; truncation introduces error.'),
 sim('logistic','Logistic classification','∫','orange','Map logit to probability.','Explore a one-feature logistic model with editable weight, bias, query and classification threshold.',()=>input('logistic','w','Weight w',2,-5,5,.25)+input('logistic','b','Bias b',-1,-5,5,.25)+input('logistic','x','Feature x',1,-3,3,.25)+input('logistic','t','Threshold',.5,.05,.95,.05),logisticSteps,logisticDraw,'Sigmoid is a probability transform; a threshold turns the probability into a class.'),
 sim('svm','SVM margin geometry','⊥','red','Compare score, distance and margin.','Examine a given two-feature linear separating hyperplane and its canonical margin lines.',()=>[['w1','Normal w₁',3],['w2','Normal w₂',4],['b','Bias b',-5],['x','Point x',1],['y','Point y',2]].map(([k,l,v])=>input('svm',k,l,v,-5,5,.25)).join(''),svmSteps,svmDraw,'Maximum-margin SVM fitting optimizes a hyperplane; this diagram only evaluates a supplied hyperplane.')
]
const record=(id,subject,topic,lab,title,intro,why,math,algorithm,example,question,answer,trap)=>({id:'da-found-'+id,paper:'DA',subject,topic,lab:'da-found-'+lab,title:'DA · '+title,intro,why,math,algorithm,example,question:'Original GATE-style '+question,answer,trap,source:'Original instructional fixture; GATE 2027 DA syllabus '+subject+'/'+topic+'. https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf'})
const records=[
 record('plane','da-la','special','plane','Orthogonal projection matrix and closest point','A projection maps a vector to the closest point in a subspace. A plane through the origin has a nonzero normal n; the projected point is perpendicular to n.','Decompose v=q+r where q is in the plane and r is parallel to n. Solving n·q=0 gives r=(v·n)/(n·n)n. Every other plane point adds a perpendicular in-plane displacement to the residual, increasing squared distance. P=I−nnᵀ/(nᵀn), with P²=P and Pᵀ=P; applying it twice has no further effect.','q=v−(v·n)/(n·n)n; distance=|v·n|/‖n‖.','Compute both dot products → subtract the normal component → verify n·q=0 → find residual length.','v=(3,2,4), n=(1,1,1): v·n=9,n·n=3; subtract (3,3,3), q=(0,−1,1), distance=3√3.','NAT-style: Project (1,2,3) onto the plane z=0. What is the distance?','3. Projection (1,2,0); residual (0,0,3).','The zero vector cannot define a normal. This lab uses a plane through the origin, not a translated affine plane.'),
 record('plane-subspace','da-la','spaces','plane','Plane as a vector subspace','A plane given by n·x=0 is a two-dimensional linear subspace of R³.','The zero vector satisfies the equation. Addition and scalar multiplication preserve n·x=0 by linearity, so the plane is closed under linear combinations. Its orthogonal complement is the line spanned by n.','W={x:n·x=0}; dim W=2 for n≠0; W⊥=span(n).','Choose n → inspect the plane and normal → decompose a point into W and W⊥.','For n=(0,0,1), the plane consists of (x,y,0), spanned by (1,0,0),(0,1,0).','MCQ-style: Is z=2 a vector subspace of R³?','No: it does not contain the zero vector.','A shifted plane is affine, not a linear subspace.'),
 record('quad','da-la','quadratic','quad','Quadratic forms and definiteness','A quadratic form assigns a scalar to each vector. In two variables a surface shows positive and negative directions.','For symmetric A, the spectral theorem gives A=QΛQᵀ with Q orthogonal. Write y=Qᵀx; then xᵀAx=Σλᵢyᵢ². Each squared component is nonnegative, so eigenvalue signs determine definiteness. A mixed-sign pair makes a saddle.','q(x,y)=ax²+2bxy+cy²; λ=(a+c±√((a−c)²+4b²))/2.','Expand xᵀAx → evaluate at a sample → compute eigenvalues → classify signs.','A=diag(1,−1), vector (1,.5): q=1−.25=.75, eigenvalues ±1, so the form is indefinite despite the positive sample.','MCQ-style: Which describes A=[[2,1],[1,2]]?','Positive definite: eigenvalues 3 and 1 are both positive.','One positive sample does not prove positive definiteness. The model covers real symmetric 2×2 forms.'),
 record('binomial','da-prob','rv','binomial','Binomial count model','A binomial count models a fixed number of independent equal-probability Bernoulli trials.','Each ordered success/failure pattern with k successes has equal probability. There are C(n,k) choices for the positions. Disjoint probabilities add; the count is a sum of independent Bernoulli indicators.','P(X=k)=C(n,k)pᵏ(1−p)ⁿ⁻ᵏ; E[X]=np; Var(X)=np(1−p).','Choose success positions → multiply by one pattern probability → sum masses for cumulative probability.','n=4,p=1/2,k=2: there are 6 patterns, each 1/16, so exact mass=3/8. P(X≤2)=(1+4+6)/16=11/16.','NAT-style: n=3, p=1/4. P(X=0)?','(3/4)³=27/64.','Independence and constant probability are required; the count is not the outcome sequence.'),
 record('binomial-pmf','da-prob','pmf-pdf','binomial','Discrete PMF versus CDF','A PMF assigns mass to an exact discrete value, whereas a CDF accumulates the mass at all values up to its argument.','Events X=0 through X=k are mutually exclusive, so their probabilities add. Subtracting CDF values gives an interval mass; include or exclude the lower endpoint carefully.','F(k)=Σⱼ₌₀ᵏ P(X=j); P(X=k)=F(k)−F(k−1).','List support → compute masses → accumulate through the chosen count.','For n=2,p=1/2, masses at 0,1,2 are 1/4,1/2,1/4. F(1)=3/4.','NAT-style: Given F(1)=.75 and F(0)=.25, find P(X=1).','0.5. Subtract the previous cumulative value.','A cumulative probability is not generally the probability of exactly one outcome.'),
 record('density-pdf','da-prob','pmf-pdf','density','Continuous density and CDF','A density is a curve whose total area equals one. A point has zero probability even when its density is large.','For uniform [0,L] the rectangle area is 1; an interval inside the support has length divided by L. For exponential rate λ, integrate λe^(−λx) to obtain F(x)=1−e^(−λx). Subtract CDF values at the endpoints.','P(a≤X≤b)=F(b)−F(a). Uniform F(x)=clamp(x/L,0,1) for support [0,L]; exponential F(x)=1−e^(−λx) for x≥0.','Choose support or rate → compute lower and upper CDF → subtract → interpret shaded area.','Uniform [0,2], P(.5≤X≤1.5)=(1.5−.5)/2=.5.','NAT-style: For Exp(rate 2), P(0≤X≤1)=?','1−e^(−2)≈0.864665.','The density at a point may exceed 1; area must stay in [0,1].'),
 record('stats','da-prob','stats','stats','Population descriptive statistics',
 'Imagine a small collection of measurements. Mean summarizes their arithmetic center, median the middle after sorting, and mode the most frequent value. Variance measures spread around the mean, while standard deviation has the same units as the measurements.',
 'The mean uses the total and count; the median splits the sorted order. Subtracting deviations from the mean would cancel because their sum is zero, so variance uses squared deviations. A large deviation has greater influence than a small one. Population variance divides by n; unbiased sample variance instead divides by n−1 when the sample estimates a population variance.',
 'μ=(Σxᵢ)/n; median=middle sorted value or average of two middle values; σ²=(Σ(xᵢ−μ)²)/n; σ=√σ².',
 'Sort values → identify middle position(s) → compute sum and count → count occurrences → average squared deviations.',
 'For [1,2,2,3], sum=8 and n=4 → μ=2; median=(2+2)/2=2; mode=2. Deviations (−1,0,0,1) have squared sum 2, so σ²=2/4=.5; σ≈.707107.',
 'NAT: A population consists of 1, 1, 3, 3. Find its variance.','1. Mean=2, all four squared deviations are 1, so population variance=4/4.',
 'Do not confuse population and sample denominators. This lab reports every value with maximum frequency; if all frequencies are equal, there is no uniquely informative mode.'),
 record('joint','da-prob','joint','joint','Joint, marginal and conditional probability',
 'A joint table represents two random variables simultaneously. Each entry is the probability that both variables take specific values. A marginal ignores one variable. A conditional probability restricts attention to a known value of one variable.',
 'The four cells are mutually exclusive and exhaustive. Divide all counts by the same total to normalize the joint distribution. Summing the row or column removes the other variable. Conditioning changes the denominator: the selected row becomes the new sample space.',
 'pₓ(x)=Σᵧp(x,y); pᵧ(y)=Σₓp(x,y); P(Y=y|X=x)=p(x,y)/pₓ(x), defined only for pₓ(x)>0.',
 'Sum all cells → normalize cells → sum rows and columns → divide selected row entries by its total.',
 'Counts [[3,1],[2,4]] total 10. P(X=1)=6/10=.6; P(Y=1)=5/10=.5; P(X=1,Y=1)=4/10=.4. Condition on X=1: P(Y=1|X=1)=4/6=2/3.',
 'NAT: In that table, find P(X=0|Y=1).','0.2. Restrict to Y=1, count 5; of those, count 1 has X=0. Divide 1 by 5.',
 'The joint and conditional probabilities differ because the denominator differs. A zero-probability conditioning event gives no defined conditional probability.'),
 record('conditional-moments','da-prob','condmom','joint','Conditional expectation and variance',
 'Conditional moments summarize only the outcomes consistent with the given condition. Here Y is binary, so the conditional expected value is the conditional probability that Y=1.',
 'For binary Y, Y²=Y. Its conditional second moment therefore equals its conditional first moment. The variance identity E[Y²|X]−E[Y|X]² reduces to q−q², where q is the selected row’s conditional probability. Non-binary variables require summing every weighted value and squared value.',
 'E[Y|X=x]=Σᵧ yP(Y=y|X=x); Var(Y|X=x)=E[Y²|X=x]−E[Y|X=x]². Binary case: q(1−q).',
 'Condition on a row → find q=P(Y=1|X=x) → compute mean q and variance q(1−q).',
 'In counts [[3,1],[2,4]], conditioning on X=1 gives q=4/6=2/3; expected Y=2/3; variance=2/3−(2/3)²=2/9.',
 'NAT: Given P(Y=1|X=0)=.25 and Y∈{0,1}, find Var(Y|X=0).','0.1875, because .25×.75=.1875.',
 'Do not condition each numerator separately with the full sample denominator. The binary identity is not valid for arbitrary random variables.'),
 record('gaussian','da-la','gaussian','gaussian','Gaussian elimination and solution classification',
 'A linear system asks for unknown coordinates that satisfy every equation. Elementary row operations preserve its solution set, so elimination turns the equations into a simpler equivalent system. This example uses two equations and two unknowns.',
 'Swap rows when the intended pivot vanishes, scale a row by a nonzero number, and subtract multiples of one row from another. These operations are invertible and preserve the equation set. A pivot in both variable columns fixes both variables. A row 0x+0y=nonzero is contradictory. A consistent system with a free variable has infinitely many real solutions.',
 'Augmented matrix [A|b]; rank(A)=rank([A|b])=n → unique; equal ranks <n → infinitely many; unequal ranks → inconsistent.',
 'Find nonzero pivot → swap if necessary → normalize pivot → eliminate that column in other rows → repeat → compare ranks and read solutions.',
 '2x+y=5, x−y=1. Divide row 1 by 2: x+.5y=2.5. Subtract it from row 2: −1.5y=−1.5, so y=1. Then x=2.',
 'MCQ: Equations x+y=2 and 2x+2y=5 have (A) unique (B) infinite (C) no solution.','C. Subtract twice the first equation from the second to obtain 0=1.',
 'Never divide a row by a zero pivot. This bounded 2×2 lab uses small integer entries and floating row operations; it is not an arbitrary-size or numerically ill-conditioned solver.'),
 record('eigen','da-la','eigen','eigen','Eigenvalues and eigenvectors of symmetric matrices',
 'An eigenvector is a nonzero vector whose direction, as a line through the origin, is preserved by a matrix. Multiplication stretches, shrinks, reverses or collapses that direction by its eigenvalue.',
 'Av=λv implies (A−λI)v=0. A nonzero solution exists only when the coefficient matrix is singular. A symmetric 2×2 matrix has a real discriminant and orthogonal eigendirections for distinct eigenvalues; repeated values allow any orthonormal basis in this restricted repeated-eigenvalue case.',
 'det(A−λI)=0; λ±=(a+d ±√((a−d)²+4b²))/2 for A=[[a,b],[b,d]].',
 'Find trace and determinant → solve characteristic quadratic → take unit eigenvectors → visualize Av compared with v.',
 'For [[2,1],[1,2]], λ₁=3 and λ₂=1. Directions (1,1) and (−1,1) satisfy Av=3v and Av=v respectively after normalization.',
 'NAT: For symmetric matrix [[4,0],[0,−2]], what is the larger eigenvalue?','4. The coordinate axes are already eigenvectors and their eigenvalues are the diagonal entries.',
 'Do not count the zero vector as an eigenvector. This lab covers real symmetric 2×2 eigensystems; it does not demonstrate LU decomposition or arbitrary nonsymmetric matrices.'),
 record('secant','da-opt','limits','secant','Secant limit and differentiation',
 'A derivative measures instantaneous change. When two points are far apart, their secant slope measures average change. Bring the second point closer to the first to see the secant approach a tangent.',
 'For f(x)=ax²+bx, the slope quotient expands to 2ax+b+ah for h≠0. As h approaches zero from either side, ah vanishes. The remaining expression gives the exact derivative. A finite secant estimate is not the derivative unless the error happens to be zero.',
 'f′(x)=limₕ→₀ (f(x+h)−f(x))/h; for ax²+bx, f′(x)=2ax+b.',
 'Choose x and nonzero h → compute two function values → divide difference by h → halve h repeatedly → compute analytic limit.',
 'For f=x² and x=2, h=1 gives (9−4)/1=5; h=.5 gives (6.25−4)/.5=4.5; h=.25 gives 4.25. The exact tangent slope is 4.',
 'NAT: Find the derivative of f(x)=2x²−x at x=3.','11. Differentiate to f′(x)=4x−1, then substitute 3.',
 'Do not plug h=0 into the quotient; use its limit. This lab shows a smooth quadratic, not discontinuities, nondifferentiable cusps or every continuity case.'),
 record('taylor','da-opt','taylor','taylor','Taylor and Maclaurin polynomial approximation',
 'A Taylor polynomial approximates a smooth function near an expansion point by matching its value and derivatives. Maclaurin means the expansion point is zero.',
 'Term k is f^(k)(0)x^k/k!. Each added degree matches another derivative at zero. Some derivatives vanish, so corresponding terms vanish. Increasing degree changes the approximating curve; the finite error depends on the function, point and degree, rather than every polynomial being exact everywhere.',
 'Tₙ(x)=Σₖ₌₀ⁿ f^(k)(0)x^k/k!. exp(x): Σ x^k/k!; sin(x): x−x³/3!+…; cos(x): 1−x²/2!+… .',
 'Select function and x → generate coefficients from its derivatives at 0 → add successive degree terms → compare to true value.',
 'exp(1) through degree 3: 1+1+1/2+1/6=8/3≈2.666667, below e≈2.718282. Next term 1/24 gives ≈2.708333.',
 'NAT: Using the Maclaurin polynomial of degree 3, approximate sin(1).','5/6≈0.833333: sin(1)≈1−1³/3!=1−1/6.',
 'Degree and number of nonzero terms differ. This lab illustrates expansion at zero for three entire functions over a small input range, not arbitrary Taylor remainder bounds.'),
 record('logistic','da-ml','logistic','logistic','Logistic regression score and probability',
 'Logistic regression predicts the probability of a binary class. It first evaluates a linear score called the logit, then applies a sigmoid. The resulting value between zero and one is compared with a decision threshold.',
 'The sigmoid is monotone: σ(z)=1/(1+e^(−z)); σ(0)=.5. Changing the weight changes the slope and orientation, while bias shifts the midpoint. If weight is zero, the probability is constant. Threshold=.5 corresponds to logit=0; other thresholds correspond to log-odds log(t/(1−t)).',
 'z=wx+b; p=σ(z); class=1 if p≥t, otherwise 0. log(p/(1−p))=z.',
 'Compute weighted score → evaluate sigmoid → compare probability to threshold → explain which class is assigned.',
 'With w=2, b=−1, x=1: z=1, p=1/(1+e⁻¹)≈.731059. With threshold .5 predict class 1; with .8 predict class 0.',
 'MCQ: For z=0 and threshold t=.6, predict class (A) 0 (B) 1.','A. Sigmoid(0)=.5, below .6.',
 'Despite its name it is commonly used for classification. This lab evaluates supplied parameters; training via likelihood/cross-entropy and regularization are not visualized.'),
 record('svm','da-ml','svm','svm','Linear SVM decision and canonical margins',
 'A linear support vector classifier uses a hyperplane to separate classes. In two dimensions it is a line. Its normal vector gives the perpendicular direction, while bias positions the line.',
 'For the decision score g(x)=w·x+b, the boundary is g=0. Moving one unit along the normalized normal changes g by ‖w‖. Hence signed distance is g/‖w‖; each canonical line g=±1 lies 1/‖w‖ away, giving band width 2/‖w‖. In a fitted hard-margin SVM, training support vectors lie on margin lines and maximizing this width minimizes ‖w‖ under constraints.',
 'g=w·x+b; signed distance=g/‖w‖; canonical margin band=2/‖w‖. Hard-margin constraints yᵢ(w·xᵢ+b)≥1.',
 'Compute dot product and bias → identify decision side → normalize to signed distance → compute canonical margin band.',
 'w=(3,4), b=−5, x=(1,2): score=3+8−5=6, ‖w‖=5, distance=1.2 and margin band width=.4.',
 'NAT: If a canonical margin separator has normal w=(0,2), what is the total margin band width?','1, since 2/‖(0,2)‖=2/2.',
 'Raw score is not distance; normalize by the normal length. The lab evaluates a supplied hyperplane, does not train support vectors, and does not claim that every given separator is optimal.')
]
const csRecord=(id,topic,lab,title,intro,why,math,algorithm,example,question,answer,trap)=>({id:'cs-depth-'+id,paper:'CS',subject:'cs-math',topic,lab,title:'CS · '+title,intro,why,formula:math,algorithm,example,question:'Original GATE-style '+question,answer,trap,source:'Official GATE 2027 CS Engineering Mathematics; original worked examples.'})
records.push(
 csRecord('matrix','matrices','da-found-gaussian','Systems of linear equations','Each linear equation is a constraint. Solving both finds their shared solution.','Swapping equations, multiplying by a nonzero scalar or adding a multiple of one equation to another preserves the solution set. Contradictory zero rows mean inconsistent constraints; a free variable means infinitely many solutions.','Ax=b; consistent iff rank(A)=rank([A|b]).','Pick a nonzero pivot → eliminate the other coefficient → solve the remaining equation → substitute.','2x+y=5 and x−y=1 imply 3x=6, so x=2 and y=1.','NAT-style: 2x+y=5, x−y=1. Find x.','2. Add the equations to eliminate y.','A zero determinant does not automatically mean no solution. The model is two equations and two variables.'),
 csRecord('eigen','eigen','da-found-eigen','Eigenvalues and eigenvectors','Some directions keep their line after a matrix acts on them. Their scale factor is an eigenvalue.','A nonzero v satisfying Av=λv solves (A−λI)v=0. Such a nonzero solution exists precisely when det(A−λI)=0. Symmetric real matrices permit perpendicular eigenvectors.','det(A−λI)=0; Av=λv, v≠0.','Construct characteristic equation → solve roots → solve null space for each root.','[[2,1],[1,2]] maps (1,1) to (3,3) and (1,−1) to (1,−1); eigenvalues 3,1.','NAT-style: Larger eigenvalue of [[2,1],[1,2]]?','3. Check by multiplying (1,1).','This symmetric 2×2 demonstration is not LU decomposition or a general eigensolver.'),
 csRecord('derivative','limits','da-found-secant','Difference quotient and derivative','A derivative is the limiting slope of a curve at a point. The secant joins two distinct nearby points.','For f(x)=ax²+bx, expand f(x+h)−f(x)=h(2ax+b+ah). Division by nonzero h gives the secant slope; letting h approach zero removes the last term.','f′(x)=lim h→0 [f(x+h)−f(x)]/h.','Calculate two values → divide their difference by h → reduce h → compare exact derivative.','For x² at x=2, h=1 gives slope 5, h=.5 gives 4.5; limit 4.','NAT-style: derivative of 3x²−2x at x=1?','4. Use 6x−2.','Continuity does not always imply differentiability; the simulation is a smooth quadratic.'),
 csRecord('stats','stats','da-found-stats','Descriptive statistics for observations','Mean measures balance, median the middle ordered observations and mode the most frequent values.','Subtracting the mean centers data. Squaring deviations prevents cancellation; dividing by the population count yields variance, and its square root restores original units.','μ=Σx/n; σ²=Σ(x−μ)²/n.','Sort values → find middle → compute mean/modes → average squared deviations.','For 2,4,6 the mean=4, median=4, population variance=(4+0+4)/3=8/3.','NAT-style: Mean of 2,4,6,8?','5. Sum 20 divided by 4.','Do not use the population denominator for unbiased sample variance; this lab uses the population formula.'),
 csRecord('binomial','rv','da-found-binomial','Binomial distribution in repeated independent trials','Count successes across independent trials with equal chance p.','Choose the k success positions; multiply pᵏ(1−p)ⁿ⁻ᵏ, the probability of one fixed pattern, by the number of patterns. Use disjoint addition for cumulative probability.','P(X=k)=C(n,k)pᵏ(1−p)ⁿ⁻ᵏ; mean np; variance np(1−p).','Identify n,p,k → compute binomial coefficient and mass → sum if an interval is requested.','Three fair bits: probability exactly two ones=3/8.','NAT-style: Four independent fair bits all one?','1/16. Exactly one pattern, each bit probability 1/2.','This model excludes dependent trials and variable success probability.'),
 csRecord('density','rv','da-found-density','Uniform and exponential random variables','A continuous variable distributes probability over intervals. A uniform model has constant density over its support, and exponential models nonnegative waiting times.','Interval probability is an integral of the density. For uniform [0,L], integrate height 1/L over the overlap; for exponential integrate λe^(−λx).','P(a≤X≤b)=F(b)−F(a); Fexp(x)=1−e^(−λx) for x≥0.','Check support → calculate each endpoint CDF → subtract.','Uniform [0,4], P(1≤X≤3)=2/4=.5.','NAT-style: Uniform [0,4], probability X≤1?','.25. Length 1 divided by length 4.','Density height is not probability. This covers two continuous families, not every CS distribution.')
)
function detail(lab,s){return {reason:s.message,rows:s.rows}}
function prediction(lab,s,next){return next?.quiz?{...next.quiz,why:next.message}:null}
window.GD_VISUAL_DA_FOUNDATIONS={simulations,records,detail,prediction}
})();
