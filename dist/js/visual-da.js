/* Offline DA Visual Lab extensions. All engines use finite, bounded data and fresh snapshots. */
(function(){
'use strict'
const fmt=x=>Number(Number(x).toFixed(6)).toString()
const vector=v=>'('+v.map(fmt).join(', ')+')'
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const field=(name,control)=>'<label class="vl-field"><span>'+esc(name)+'</span>'+control+'</label>'
const input=(id,value,min,max,step=1)=>'<input id="'+id+'" type="number" value="'+value+'" min="'+min+'" max="'+max+'" step="'+step+'">'
const select=(id,values)=>'<select id="'+id+'">'+values.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('')+'</select>'
const num=(get,id,min,max,integral=false)=>{
 const raw=get(id),n=Number(raw);if(raw==null||String(raw).trim()===''||!Number.isFinite(n)||n<min||n>max||integral&&!Number.isInteger(n))throw Error(id.slice(3)+' must be '+(integral?'a whole number':'a number')+' from '+min+' to '+max+'.')
 return n
}
const metric=(label,value)=>'<div class="vl-metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>'
const svg=(body,label,view='0 0 480 300')=>'<svg viewBox="'+view+'" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
const line=(a,b,color='var(--text)',width=2,dash='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const text=(x,y,t,anchor='middle')=>'<text class="vl-small" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(t)+'</text>'
const dot=(x,y,color,r=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="var(--surface)" stroke-width="1.5"/>'
const colors=['var(--blue)','var(--orange)']
const plot=(range=5)=>{const p=([x,y])=>[240+115*x/range,150-115*y/range];return {p,base:line(p([-range,0]),p([range,0]),'var(--muted)')+line(p([0,-range]),p([0,range]),'var(--muted)')+text(367,145,'x')+text(253,25,'y')+text(115,165,-range)+text(365,165,range)+text(225,35,range)+text(225,265,-range)}}
function arrow(p,a,b,color){const from=p(a),to=p(b),dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy)
 if(len<1e-9)return dot(to[0],to[1],color,4)
 const ux=dx/len,uy=dy/len,k=Math.min(len/2,10)
 return line(from,to,color,3)+line(to,[to[0]-k*ux+0.45*k*uy,to[1]-k*uy-0.45*k*ux],color,3)+line(to,[to[0]-k*ux-0.45*k*uy,to[1]-k*uy+0.45*k*ux],color,3)
}
function matrixSteps(get){
 const [a,b,c,d,e]=['a','b','c','d','e'].map(k=>num(get,'vl-matrix-'+k,-3,3))
 const v=['x','y','z'].map(k=>num(get,'vl-matrix-'+k,-3,3)),[x,y,z]=v
 const terms=[[a*x,c*x,0],[b*y,d*y,0],[0,0,e*z]],out=[a*x+b*y,c*x+d*y,e*z],partial=[0,0,0]
 const core={matrix:[[a,b,0],[c,d,0],[0,0,e]],v,terms,out,det:(a*d-b*c)*e}
 const steps=[{...core,stage:0,partial:[...partial],message:'Start with vector '+vector(v)+'. Each coefficient scales an image of one basis vector.'}]
 for(let i=0;i<3;i++){terms[i].forEach((n,j)=>partial[j]+=n);steps.push({...core,stage:i+1,partial:[...partial],message:'Add column '+(i+1)+' scaled by '+fmt(v[i])+': '+vector(terms[i])+'.'})}
 return steps
}
function matrixDraw(s){
 const range=Math.max(1,...s.v.map(Math.abs),...s.terms.flat().map(Math.abs),...s.out.map(Math.abs)),{p,base}=plot(range)
 const p2=v=>p(v),origin=[0,0,0],parts=s.terms.slice(0,s.stage);let current=origin,body=base
 body+=arrow(p2,origin,s.v,'var(--blue)')
 parts.forEach(t=>{const next=current.map((x,i)=>x+t[i]);body+=arrow(p2,current,next,'var(--green)');current=next})
 if(s.stage)body+=arrow(p2,origin,s.partial,'var(--orange)')
 body+=text(240,287,'Blue: input; orange: partial output; green: scaled columns')
 return {html:svg(body,'XY projection of input and transformed vector; Z values are listed below')+'<p class="vl-bit-label">XY projection only. Input z = '+fmt(s.v[2])+'; current output z = '+fmt(s.partial[2])+'.</p>',metrics:metric('Input',vector(s.v))+metric('Partial image',vector(s.partial))+metric('Determinant',fmt(s.det))}
}
function matrix3d(s,get,camera={}){
 const yaw=(Number.isFinite(camera.yaw)?camera.yaw:35)*Math.PI/180,pitch=(Number.isFinite(camera.pitch)?camera.pitch:25)*Math.PI/180,zoom=Math.max(.7,Math.min(1.2,Number(camera.zoom)||1))
 const r=Math.max(1,...s.v.map(Math.abs),...s.terms.flat().map(Math.abs),...s.out.map(Math.abs)),sc=67*zoom/r
 // Orthographic projection: rotate about original z then camera x. Numeric model state is identical to the 2D view.
 const p=([x,y,z])=>{const u=Math.cos(yaw)*x-Math.sin(yaw)*y,w=Math.sin(yaw)*x+Math.cos(yaw)*y;return [240+sc*u,150-sc*(Math.sin(pitch)*w+Math.cos(pitch)*z)]}
 let body='';for(let i=0;i<3;i++){const a=[0,0,0],b=[0,0,0];a[i]=-r;b[i]=r;body+=line(p(a),p(b),'var(--muted)',1.5,'3 3');const tip=p(b);body+=text(tip[0]+5,tip[1]-5,['x','y','z'][i])}
 body+=arrow(p,[0,0,0],s.v,'var(--blue)')
 if(s.stage)body+=arrow(p,[0,0,0],s.partial,'var(--orange)')
 body+=text(240,290,'Orthographic 3D · blue input, orange partial image')
 return {html:svg(body,'Software projected 3D x, y, z axes, input and partial output')+'<p class="vl-bit-label">The camera only changes the projection, not the matrix or result.</p>',metrics:metric('Input',vector(s.v))+metric('Partial image',vector(s.partial))+metric('Determinant',fmt(s.det))}
}
function binomialSteps(get){
 const n=num(get,'vl-bin-n',1,12,true),p=num(get,'vl-bin-p',0,1);let total=0,choose=1,steps=[{n,p,k:-1,masses:[],cdf:0,message:'A binomial count records successes in n independent trials.'}],masses=[]
 for(let k=0;k<=n;k++){if(k)choose=choose*(n-k+1)/k;const mass=choose*p**k*(1-p)**(n-k);total+=mass;masses.push(mass);steps.push({n,p,k,masses:[...masses],cdf:total,mass,choose,message:'P(X='+k+') = C('+n+','+k+') × p^'+k+' × (1−p)^'+(n-k)+'. Add this mass to the CDF.'})}
 return steps
}
function binomialDraw(s){
 let b=line([35,238],[452,238],'var(--muted)')+line([35,238],[35,30],'var(--muted)')+text(22,34,'1')+text(22,240,'0')+text(240,285,'Count of successes k')
 const w=396/(s.n+1)
 for(let k=0;k<=s.n;k++){const x=43+w*k,h=(s.masses[k]??0)*200;b+='<rect x="'+x+'" y="'+(238-h)+'" width="'+Math.max(3,w-6)+'" height="'+h+'" fill="'+(k===s.k?'var(--orange)':'var(--blue)')+'"/>'+text(x+(w-6)/2,256,k)}
 return {html:svg(b,'Binomial probability masses already calculated at this step'),metrics:metric('Trials',s.n)+metric('PMF at k',s.k<0?'—':fmt(s.mass))+metric('CDF so far',fmt(s.cdf))}
}
const points=[[-3,-1,'A'],[-2,1,'A'],[-1,-2,'A'],[1,2,'B'],[2,-1,'B'],[3,1,'B']]
function knnSteps(get){
 const q=['x','y'].map(k=>num(get,'vl-knn-'+k,-4,4)),k=num(get,'vl-knn-k',1,6,true)
 const ordered=points.map(([x,y,label],i)=>({i:i+1,x,y,label,d2:(x-q[0])**2+(y-q[1])**2})).sort((a,b)=>a.d2-b.d2||a.i-b.i)
 const steps=[{q,k,neighbors:[],votes:{A:0,B:0},message:'Compute squared Euclidean distance to each training sample.'}]
 const votes={A:0,B:0}
 for(let i=0;i<k;i++){const n=ordered[i];votes[n.label]++;steps.push({q,k,neighbors:ordered.slice(0,i+1),votes:{...votes},message:'Neighbor '+n.i+' (class '+n.label+') contributes one vote.'})}
 steps.push({...steps.at(-1),result:votes.A===votes.B?'Tie':votes.A>votes.B?'A':'B',message:'Compare votes. An equal vote count is reported as a tie, not silently resolved.'})
 return steps
}
function knnDraw(s){
 const {p,base}=plot(4),q=p(s.q);let b=base
 s.neighbors.forEach(n=>b+=line(q,p([n.x,n.y]),'var(--green)',2,'4 3'))
 points.forEach(([x,y,label],i)=>{const [a,c]=p([x,y]);b+=dot(a,c,colors[label==='A'?0:1],7)+text(a,c-11,(i+1)+' · '+label)})
 b+='<rect x="'+(q[0]-5)+'" y="'+(q[1]-5)+'" width="10" height="10" fill="var(--text)"/>'+text(q[0]+8,q[1]-8,'Q','start')
 return {html:svg(b,'K nearest neighbors: training labels A and B; Q query'),metrics:metric('A votes',s.votes.A)+metric('B votes',s.votes.B)+metric('Prediction',s.result??'—')}
}
const clusterPoints=[[-3,-1],[-2,0],[-1,1],[1,-1],[2,0],[3,1]]
const dist2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2
function kmeansSteps(get){
 const start=[[num(get,'vl-km-x1',-4,4),num(get,'vl-km-y1',-4,4)],[num(get,'vl-km-x2',-4,4),num(get,'vl-km-y2',-4,4)]],limit=num(get,'vl-km-rounds',1,8,true)
 let centers=start,steps=[{centers:start,phase:'initial',round:0,assign:null,loss:null,message:'Start from two user-selected centers.'}]
 for(let round=1;round<=limit;round++){
  const assign=clusterPoints.map(v=>dist2(v,centers[0])<=dist2(v,centers[1])?0:1),loss=clusterPoints.reduce((sum,v,i)=>sum+dist2(v,centers[assign[i]]),0)
  steps.push({centers,phase:'assign',round,assign,loss,message:'Assign each point to its closest center; an exact distance tie goes to cluster 1.'})
  const counts=[0,0],newCenters=centers.map((old,j)=>{const members=clusterPoints.filter((v,i)=>assign[i]===j);counts[j]=members.length;return members.length?[0,1].map(i=>members.reduce((a,v)=>a+v[i],0)/members.length):old.slice()})
  const stable=newCenters.every((v,j)=>dist2(v,centers[j])<1e-18),newLoss=clusterPoints.reduce((sum,v,i)=>sum+dist2(v,newCenters[assign[i]]),0)
  steps.push({centers:newCenters,phase:'update',round,assign,loss:newLoss,counts,stable,message:'Recompute each center from the assigned points'+(counts.includes(0)?'; an empty cluster keeps its previous center':'')+(stable?'; centers unchanged, stop.':'.')})
  centers=newCenters;if(stable)break
 }
 return steps
}
function kmeansDraw(s){
 const {p,base}=plot(4);let b=base
 clusterPoints.forEach((v,i)=>{const [x,y]=p(v),color=s.assign?colors[s.assign[i]]:'var(--muted)';b+=dot(x,y,color,6)+text(x,y-10,String(i+1)+(s.assign?' · C'+(s.assign[i]+1):''))})
 s.centers.forEach((v,i)=>{const [x,y]=p(v);b+=line([x-8,y],[x+8,y],colors[i],3)+line([x,y-8],[x,y+8],colors[i],3)+text(x+10,y+15,'C'+(i+1),'start')})
 return {html:svg(b,'K means points and two centroid crosses'),metrics:metric('Iteration',s.round)+metric('Phase',s.phase)+metric('Within-cluster SSE',s.loss==null?'—':fmt(s.loss))}
}
function minimaxSteps(get){
 const leaves=[1,2,3,4].map(i=>num(get,'vl-mm-'+i,-20,20,true)),left=Math.min(leaves[0],leaves[1]),right=Math.min(leaves[2],leaves[3]),root=Math.max(left,right)
 return [{leaves,values:[null,null,null],message:'MAX moves first. MIN responds to either move, producing four evaluated terminal outcomes.'},
 {leaves,values:[null,left,null],message:'Left MIN node: choose the smaller terminal score.'},
 {leaves,values:[null,left,right],message:'Right MIN node: choose the smaller terminal score.'},
 {leaves,values:[root,left,right],choice:left>=right?'Left':'Right',message:'MAX chooses the larger of the two backed-up MIN scores (left first on a tie).'}]
}
function minimaxDraw(s){
 const pos=[[240,42],[125,128],[355,128],[55,220],[165,220],[315,220],[425,220]]
 let body='';[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]].forEach(([a,b])=>body+=line(pos[a],pos[b],'var(--muted)'))
 pos.forEach(([x,y],i)=>{const val=i<3?s.values[i]:s.leaves[i-3];body+='<rect x="'+(x-28)+'" y="'+(y-20)+'" width="56" height="40" rx="7" fill="var(--surface)" stroke="'+(i===0&&val!==null?'var(--orange)':'var(--border)')+'" stroke-width="2"/>'+text(x,y+4,val??'?')+text(x,y-28,i===0?'MAX':i<3?'MIN':'Leaf '+(i-2))})
 return {html:svg(body,'Two ply minimax tree with four terminal evaluations'),metrics:metric('Left MIN',s.values[1]??'—')+metric('Right MIN',s.values[2]??'—')+metric('MAX score',s.values[0]??'—')}
}
const pcaSets={positive:[[-2,-1],[-1,-1],[1,1],[2,1]],negative:[[-2,1],[-1,1],[1,-1],[2,-1]],axis:[[-3,0],[-1,0],[1,0],[3,0]],equal:[[-1,-1],[-1,1],[1,-1],[1,1]],offset:[[0,1],[1,1],[3,3],[4,3]]}
function pcaSteps(get){
 const key=get('vl-pca-data')
 if(!Object.hasOwn(pcaSets,key))throw Error('Select a valid dataset.')
 const data=pcaSets[key],mean=[0,1].map(j=>data.reduce((z,v)=>z+v[j],0)/data.length),centered=data.map(v=>v.map((x,j)=>x-mean[j])),n=data.length
 const [a,b,c]=[centered.reduce((z,v)=>z+v[0]**2,0)/(n-1),centered.reduce((z,v)=>z+v[0]*v[1],0)/(n-1),centered.reduce((z,v)=>z+v[1]**2,0)/(n-1)]
 const eig1=(a+c+Math.hypot(a-c,2*b))/2,eig2=(a+c-Math.hypot(a-c,2*b))/2,theta=Math.atan2(2*b,a-c)/2,axis=[Math.cos(theta),Math.sin(theta)],scores=centered.map(v=>v[0]*axis[0]+v[1]*axis[1]),projection=scores.map(score=>axis.map(x=>x*score)),core={data,mean,centered,a,b,c,eig1,eig2,axis,scores,projection,retained:eig1/(eig1+eig2)}
 return [{...core,stage:0,message:'Inspect the original data. PCA first centers each feature.'},{...core,stage:1,message:'Subtract feature means; calculate sample covariance using n−1.'},{...core,stage:2,message:'Choose the unit eigenvector of covariance with largest eigenvalue.'},{...core,stage:3,message:'Project centered points onto the first principal component.'}]
}
function pcaDraw(s){
 const {p,base}=plot(5);let body=base
 if(s.stage>=2){const from=s.axis.map(x=>-4*x),to=s.axis.map(x=>4*x);body+=line(p(from),p(to),'var(--orange)',3,'5 3')}
 ;(s.stage===0?s.data:s.centered).forEach((v,i)=>{const [x,y]=p(v);if(s.stage===3){const q=p(s.projection[i]);body+=line([x,y],q,'var(--muted)',1.5,'2 3')+dot(...q,'var(--green)',5)}body+=dot(x,y,'var(--blue)',6)+text(x,y-10,i+1)})
 return {html:svg(body,'PCA samples, principal component and projections at the current step'),metrics:metric('Mean',s.stage?vector(s.mean):'—')+metric('Largest variance',s.stage>=2?fmt(s.eig1):'—')+metric('Retained variance',s.stage===3?fmt(s.retained*100)+'%':'—')}
}
const simulations=[
 {id:'da-matrix',title:'Matrix transform',track:'DA',icon:'▱',accent:'blue',descr:'Transform vectors in 2D and 3D.',intro:'Apply a block-diagonal 3×3 linear map with editable XY coefficients and Z scaling.',controls:()=>[['a',1],['b',1],['c',0],['d',1],['e',2],['x',1],['y',2],['z',1]].map(([k,v])=>field(({a:'A₁₁',b:'A₁₂',c:'A₂₁',d:'A₂₂',e:'A₃₃ / z scale',x:'Vector x',y:'Vector y',z:'Vector z'})[k],input('vl-matrix-'+k,v,-3,3,.25))).join(''),build:matrixSteps,draw:matrixDraw,draw3d:matrix3d,learn:'Matrix-vector products are linear combinations of columns. Determinant zero implies a singular square matrix.'},
 {id:'da-binomial',title:'Binomial distribution',track:'DA',icon:'▥',accent:'yellow',descr:'Build PMF and CDF.',intro:'Calculate the probability of k successes out of n independent Bernoulli trials.',controls:()=>field('Trial count n',input('vl-bin-n',5,1,12))+field('Success probability p',input('vl-bin-p',.2,0,1,.05)),build:binomialSteps,draw:binomialDraw,learn:'The PMF sums to 1 and the CDF is nondecreasing. E[X]=np; Var(X)=np(1−p).'},
 {id:'da-knn',title:'K-nearest neighbors',track:'DA',icon:'◎',accent:'green',descr:'Vote by proximity.',intro:'Classify a query against six fixed, labelled points. Euclidean distance and uniform vote; exact distance ties go to the lower point ID.',controls:()=>field('Query x',input('vl-knn-x',0,-4,4,.25))+field('Query y',input('vl-knn-y',0,-4,4,.25))+field('Neighbors k',input('vl-knn-k',3,1,6)),build:knnSteps,draw:knnDraw,learn:'KNN is instance-based; distance and scale matter, and class vote can tie.'},
 {id:'da-kmeans',title:'K-means clustering',track:'DA',icon:'⊕',accent:'orange',descr:'Assign points, update centroids.',intro:'Cluster six fixed unlabelled points into two groups; choose initial centers and maximum rounds.',controls:()=>[['x1',-3],['y1',0],['x2',3],['y2',0]].map(([k,v])=>field('Center '+k,input('vl-km-'+k,v,-4,4,.25))).join('')+field('Maximum rounds',input('vl-km-rounds',5,1,8)),build:kmeansSteps,draw:kmeansDraw,learn:'Alternating assignments and mean updates cannot increase squared within-cluster error, but local minima and empty clusters are possible.'},
 {id:'da-minimax',title:'Minimax game tree',track:'DA',icon:'⑂',accent:'red',descr:'Back up adversarial scores.',intro:'Evaluate an explicit two-ply deterministic zero-sum game tree from four supplied terminal scores.',controls:()=>[3,5,2,9].map((v,i)=>field('Leaf '+(i+1),input('vl-mm-'+(i+1),v,-20,20))).join(''),build:minimaxSteps,draw:minimaxDraw,learn:'MIN chooses smaller backed-up values; MAX chooses larger values under optimal play.'},
 {id:'da-pca',title:'Principal components',track:'DA',icon:'∿',accent:'green',descr:'Center, rotate, project.',intro:'Compute the leading principal component of one of five small 2D datasets using sample covariance.',controls:()=>field('Dataset',select('vl-pca-data',[['positive','Positive trend'],['negative','Negative trend'],['axis','Horizontal line'],['equal','Equal eigenvalues'],['offset','Shifted positive trend']])),build:pcaSteps,draw:pcaDraw,learn:'PCA finds directions of largest centered variance. Equal top eigenvalues mean the first direction is not unique.'}
]
const records=[
 {id:'da-matrix-transform',paper:'DA',subject:'da-la',topic:'matrices',lab:'da-matrix',title:'DA · Matrices and linear transformations',intro:'A matrix maps a vector to another vector. For a block-diagonal map with XY block [[a,b],[c,d]] and Z scale e, each output coordinate is a weighted sum of input coordinates.',why:'Write v as x e₁ + y e₂ + z e₃. By linearity Av=xAe₁+yAe₂+zAe₃, so the image is the sum of the scaled columns. The determinant (ad−bc)e scales oriented volume; if zero the map is not invertible. This laboratory is a restricted 3×3 form, not an arbitrary matrix.',math:'Av = (ax+by, cx+dy, ez). det(A) = (ad−bc)e. A 2D plot shows XY; a 3D view shows the z component without changing the values.',example:'For a=1,b=1,c=0,d=1,e=2 and v=(1,2,1), add (1,0,0), (2,2,0), (0,0,2). Output (3,2,2); determinant is 2.',question:'Original GATE-style NAT: If a=2,b=1,c=1,d=2,e=3, what is det(A)?',answer:'9. (2×2−1×1)×3=9.',trap:'Do not multiply rows by the wrong vector coordinate. A camera rotation is only a viewing operation, not a change to A.',source:'Original demonstration and matrix multiplication fixture; repo syllabus da-la/matrices.'},
 {id:'da-binomial-pmf',paper:'DA',subject:'da-prob',topic:'rv',lab:'da-binomial',title:'DA · Random variables and binomial distribution',intro:'Binomial X counts the number of successes over n independent trials with constant success probability p. A probability mass function assigns a probability to each integer value k.',why:'There are C(n,k) ways to choose the successful trials. Each has probability p^k(1−p)^(n−k) by independence. Summing the mutually exclusive outcomes gives the probability mass. The CDF sums masses for every value up to k.',math:'P(X=k)=C(n,k)p^k(1−p)^(n−k); E[X]=np, Var(X)=np(1−p).',example:'n=5,p=.2,k=1: C(5,1)×.2×.8⁴=.4096. P(X≤1)=.32768+.4096=.73728.',question:'Original GATE-style NAT: For four independent fair trials, find P(exactly two successes).',answer:'0.375. C(4,2)(.5)^4=6/16.',trap:'Do not assume independence merely because each trial has the same success probability. Binomial is discrete; the PMF is probability, unlike PDF height.',source:'Original derivation and independent binomial fixture; repo syllabus da-prob/rv.'},
 {id:'da-knn-classifier',paper:'DA',subject:'da-ml',topic:'knn',lab:'da-knn',title:'DA · k-nearest neighbors',intro:'KNN compares a query to labelled training samples. A classification prediction commonly uses majority vote among the k closest points; a regression prediction commonly averages neighbors’ targets.',why:'Squared Euclidean distance preserves the same ordering as Euclidean distance. Select the lowest distances then count class labels; if votes tie the demonstration reports a tie. Increasing k can smooth local decisions but may blur real boundaries. Features need suitable scaling.',math:'d²(x,q)=Σ(xᵢ−qᵢ)²; prediction = argmax class count among k nearest points.',example:'For query (0,0), the points (−2,1) A, (−1,−2) A and (1,2) B all have squared distance 5 and are the top three by point ID tie-break. Votes 2 to 1 predict A.',question:'Original GATE-style MCQ: If k=5 and the five labels are A,B,B,A,B, which class wins uniform majority vote?',answer:'B, by three votes to two.',trap:'A distance tie at the k boundary can affect the chosen neighbors. The demo breaks exact distance ties by point ID and exposes equal class votes.',source:'Original 2D labelled sample and independent distance fixture; repo syllabus da-ml/knn.'},
 {id:'da-kmeans-cluster',paper:'DA',subject:'da-ml',topic:'kmeans',lab:'da-kmeans',title:'DA · k-means clustering',intro:'K-means groups unlabelled observations into clusters whose members are close to their arithmetic mean. The centers and cluster labels are estimated together.',why:'For fixed centers the nearest-center assignment minimizes within-cluster squared Euclidean error point by point. For fixed assignments the arithmetic mean minimizes squared error; alternating these operations never increases SSE. Initialization influences local minima. Empty clusters keep their previous center in this bounded demonstration.',math:'WCSS=Σᵢ||xᵢ−μ_{cᵢ}||²; μⱼ=(1/nⱼ)Σ_{i:cᵢ=j}xᵢ.',example:'Initial centers (−3,0),(3,0) assign the three negative-x points left and positive-x points right. New means are (−2,0) and (2,0), with four points squared distance 2 and two distance 0, SSE 8.',question:'Original GATE-style NAT: Three assigned 1D points are 1, 4, 7. What is the updated centroid?',answer:'4, the arithmetic mean.',trap:'Means need not be observed points (unlike medoids). A fixed iteration limit is not a guarantee of convergence or a global optimum.',source:'Original two-cluster fixture; repo syllabus da-ml/kmeans.'},
 {id:'da-minimax-tree',paper:'DA',subject:'da-ai',topic:'adversarial',lab:'da-minimax',title:'DA · Adversarial search and minimax',intro:'Minimax chooses a move assuming both players act optimally in a deterministic two-player zero-sum game, with scores from MAX’s perspective. A two-ply tree models two successive decisions.',why:'At a MIN node the adversary selects the child with the smallest outcome for MAX. MAX chooses the largest of the backed-up child values. Terminal values are given. A deeper tree repeats this recurrence; alpha-beta pruning can skip children without changing the minimax value when implemented correctly.',math:'V(MAX)=max V(children), V(MIN)=min V(children). Terminal V is its evaluation.',example:'Terminal values 3,5,2,9: MIN backs up min(3,5)=3 and min(2,9)=2. MAX selects left with value max(3,2)=3.',question:'Original GATE-style NAT: Leaf scores are −4,6,2,1 from left to right in this two-ply tree. What is MAX’s minimax value?',answer:'1. MIN values are −4 and 1; MAX takes 1.',trap:'Do not choose the largest leaf directly: MIN controls the second move. This demo is full minimax, not a claim that alpha-beta pruning has run.',source:'Original minimax tree; repo syllabus da-ai/adversarial.'},
 {id:'da-pca-projection',paper:'DA',subject:'da-ml',topic:'pca',lab:'da-pca',title:'DA · Principal component analysis',intro:'PCA maps centered observations onto orthogonal axes ordered by retained variance. Compress two features to one principal coordinate while preserving as much sample variance as possible.',why:'Subtract the sample mean and calculate S=XᵀX/(n−1). The variance of projections onto unit u is uᵀSu. This is maximized by an eigenvector for the largest eigenvalue. Project centered samples onto u using dot products; the variance fraction is λ₁/(λ₁+λ₂). The sign of an eigenvector is arbitrary and a repeated largest eigenvalue does not determine a unique axis.',math:'S = XᵀX/(n−1); S u=λu; principal score tᵢ=uᵀ(xᵢ−mean); retained fraction λ₁/Σλ.',example:'For data (−3,0),(−1,0),(1,0),(3,0), the mean is (0,0); covariance is diagonal (20/3,0). Principal direction is horizontal; 100% of variance is retained by one component.',question:'Original GATE-style NAT: Eigenvalues of a covariance matrix are 5, 3, 2. What fraction of total variance is retained by the leading two components?',answer:'0.8 (80%). (5+3)/(5+3+2).',trap:'Center data first. Scaling can change PCA and maximizing variance need not preserve class separation.',source:'Original small data covariance fixture; repo syllabus da-ml/pca.'}
]
function detail(lab,s){
 switch(lab){
  case 'da-matrix':return {reason:'Linear transformations preserve sums: add one scaled column at a time.',rows:[['Matrix',s.matrix.map(vector).join(' ; ')],['Input',vector(s.v)],['Columns added',s.stage],['Partial image',vector(s.partial)],...(s.stage===3?[['Image',vector(s.out)]]:[]),['Determinant',fmt(s.det)]]}
  case 'da-binomial':return {reason:s.k<0?'An experiment produces outcomes with integer success counts.':"The combination factor counts choices; independence multiplies success and failure probabilities.",rows:[['n',s.n],['p',fmt(s.p)],['Computed k',s.k<0?'None':s.k],...(s.k<0?[]:[['Combination',fmt(s.choose)],['Mass at k',fmt(s.mass)],['CDF',fmt(s.cdf)]]),['Expected count',fmt(s.n*s.p)],['Variance',fmt(s.n*s.p*(1-s.p))]]}
  case 'da-knn':return {reason:s.result?'The final vote is based only on the k selected labels.':'Pick in increasing squared Euclidean distance, breaking exact ties by sample ID.',rows:[['Query',vector(s.q)],['k',s.k],['Selected neighbors',s.neighbors.map(n=>n.i+': '+n.label+' (d²='+fmt(n.d2)+')').join('; ')||'None'],['Votes A / B',s.votes.A+' / '+s.votes.B],...(s.result?[['Result',s.result]]:[])]}
  case 'da-kmeans':return {reason:s.phase==='assign'?'Nearest-center assignments minimize error for fixed centroids.':s.phase==='update'?'A cluster mean minimizes squared distances to its assigned members; retain an empty center unchanged.':'Initialization can affect the final clustering.',rows:[['Round',s.round],['Centers',s.centers.map(vector).join(' ; ')],['Assignment',s.assign?s.assign.map(i=>i+1).join(', '):'Not assigned'],['SSE',s.loss===null?'—':fmt(s.loss)],...(s.counts?[['Cluster sizes',s.counts.join(', ')],['Converged',s.stable?'Yes':'No']]:[])]}
  case 'da-minimax':return {reason:'MIN backs up a minimum and MAX backs up a maximum. This exact tree is evaluated bottom-up.',rows:[['Terminal scores',s.leaves.join(', ')],['Left MIN',s.values[1]??'Unknown'],['Right MIN',s.values[2]??'Unknown'],['MAX',s.values[0]??'Unknown'],...(s.choice?[['Chosen side',s.choice]]:[])]}
  case 'da-pca':return {reason:['Centering removes the original feature offsets.','Sample covariance measures centered variation and co-variation.','The leading unit eigenvector maximizes projected variance; sign is arbitrary.','Dot products are the 1D scores, and multiplying by the axis reconstructs on that line.'][s.stage],rows:[['Original samples',s.data.map(vector).join(' ; ')],...(s.stage>=1?[['Mean',vector(s.mean)],['Covariance','['+fmt(s.a)+', '+fmt(s.b)+'; '+fmt(s.b)+', '+fmt(s.c)+']']]:[]),...(s.stage>=2?[['Eigenvalues',vector([s.eig1,s.eig2])],['Principal direction',vector(s.axis)],['Repeated-eigenvalue choice',Math.abs(s.eig1-s.eig2)<1e-12?'Any unit direction is optimal; showing horizontal':'Not repeated']]:[]),...(s.stage===3?[['Scores',s.scores.map(fmt).join(', ')],['Variance fraction',fmt(s.retained)]]:[])]}
 }
 return null
}
function prediction(lab,s,next){
 if(!next)return null
 let value,prompt,why
 switch(lab){
  case 'da-matrix':value=next.partial[next.stage===3?2:0];prompt='Predict the '+(next.stage===3?'z':'x')+' component after the next column is added. Enter a number.';why=next.message;break
  case 'da-binomial':value=next.mass;prompt='Predict P(X='+next.k+'). Enter a decimal rounded to at least six places.';why=next.message;break
  case 'da-knn':if(next.result)return {prompt:'Predict final class A, B, or Tie.',answer:next.result,why:next.message};return {prompt:'Predict the next selected neighbor label A or B.',answer:next.neighbors.at(-1).label,why:next.message}
  case 'da-kmeans':if(next.phase==='assign'){value=next.assign[0]+1;prompt='Which cluster contains sample 1 after assignment? Enter 1 or 2.'}else{value=next.centers[0][0];prompt='Predict the next x coordinate of center 1.'}why=next.message;break
  case 'da-minimax':value=next.values[s.values[1]===null?1:s.values[2]===null?2:0];prompt='Predict the next backed-up minimax value.';why=next.message;break
  case 'da-pca':if(next.stage===1){value=next.mean[0];prompt='Predict the mean x coordinate.'}else if(next.stage===2){value=next.eig1;prompt='Predict the larger sample covariance eigenvalue (decimal).'}else{value=next.retained;prompt='Predict the first component variance fraction (0 to 1).'}why=next.message;break
  default:return null
 }
 return {prompt,answer:fmt(value),numeric:value,why}
}
window.GD_VISUAL_DA={simulations,records,detail,prediction}
})();
