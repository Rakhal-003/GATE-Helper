/* DA machine learning and AI teaching models. All runs are deterministic, local, and bounded. */
(function(){
'use strict'
const fmt=x=>Number(Number(x).toFixed(6)).toString()
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const key=(id,name)=>'vl-dai-'+id+'-'+name
const field=(label,control)=>'<label class="vl-field"><span>'+esc(label)+'</span>'+control+'</label>'
const input=(id,name,label,v,min,max,step=1)=>field(label,'<input id="'+key(id,name)+'" type="number" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'">')
const txt=(id,name,label,v)=>field(label,'<input id="'+key(id,name)+'" type="text" value="'+esc(v)+'" maxlength="50">')
const select=(id,name,label,opts)=>field(label,'<select id="'+key(id,name)+'">'+opts.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('')+'</select>')
const num=(get,id,name,min,max,integer=false)=>{const raw=get(key(id,name)),v=Number(raw);if(raw==null||String(raw).trim()===''||!Number.isFinite(v)||v<min||v>max||integer&&!Number.isInteger(v))throw Error(name+' must be '+(integer?'an integer':'a number')+' from '+min+' to '+max+'.');return v}
const choice=(get,id,name,values)=>{const v=get(key(id,name));if(!values.includes(v))throw Error('Select a valid '+name+'.');return v}
const labels=(get,id)=>{const parts=String(get(key(id,'labels'))??'').split(',');if(parts.length!==6||parts.some(x=>!/^\s*[01]\s*$/.test(x)))throw Error('Enter exactly six binary labels, each 0 or 1.');return parts.map(Number)}
const metric=(label,value)=>'<div class="vl-metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>'
const metrics=rows=>rows.map(([k,v])=>metric(k,v)).join('')
const svg=(body,label,view='0 0 480 300')=>'<svg viewBox="'+view+'" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
const text=(x,y,t,anchor='middle')=>'<text class="vl-small" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(t)+'</text>'
const line=(a,b,color='var(--muted)',width=2,dash='')=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>'
const rect=(x,y,w,h,color='var(--surface)',stroke='var(--border)')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+color+'" stroke="'+stroke+'" stroke-width="1.5"/>'
const circle=(x,y,r,color='var(--surface)',stroke='var(--border)')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="2"/>'
const table=(caption,head,rows)=>'<div class="vl-table-wrap"><table class="vl-table"><caption class="vl-subtitle">'+esc(caption)+'</caption><thead><tr>'+head.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i===0?'<th scope="row">'+esc(v)+'</th>':'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const numQ=(prompt,n)=>({prompt,answer:fmt(n),numeric:n})
const txtQ=(prompt,answer)=>({prompt,answer})
const snap=(core,phase,message,rows,quiz,extra={})=>({...core,...extra,phase,message,rows,quiz})
const vector=v=>'('+v.map(fmt).join(', ')+')'
const gini=ys=>{const q=ys.reduce((a,b)=>a+b,0)/ys.length;return 2*q*(1-q)}
function treeSteps(get){
 const y=labels(get,'tree'),parent=gini(y),core={labels:y,parent},steps=[snap(core,0,'A split separates training rows into two children. Select a threshold with the largest impurity reduction.',[['Labels',y.join(', ')],['Parent Gini',fmt(parent)]])],candidates=[]
 for(let i=1;i<6;i++){const left=y.slice(0,i),right=y.slice(i),weighted=(left.length*gini(left)+right.length*gini(right))/6,gain=parent-weighted,candidate={threshold:i+.5,weighted,gain,left,right}
 candidates.push(candidate);steps.push(snap(core,i,'Evaluate threshold '+candidate.threshold+': compute each child impurity, weighted by its size.',[['Threshold',candidate.threshold],['Left labels',left.join(', ')],['Right labels',right.join(', ')],['Weighted Gini',fmt(weighted)],['Reduction',fmt(gain)]],numQ('Predict weighted Gini at threshold '+candidate.threshold+'.',weighted),{candidate,candidates:[...candidates]}))}
 const best=candidates.reduce((chosen,c)=>c.gain>1e-12&&(!chosen||c.gain>chosen.gain+1e-12)?c:chosen,null)
 steps.push(snap(core,6,best?'Choose the greatest positive impurity reduction. Exact ties keep the lower threshold.':'This node has no strictly improving candidate. Leave it unsplit.',[['Best threshold',best?best.threshold:'None'],['Reduction',best?fmt(best.gain):'0']],best?numQ('Predict the selected threshold.',best.threshold):txtQ('Enter None if no split improves Gini.','None'),{candidate:best,best,candidates}))
 return steps
}
function treeDraw(s){
 let b=text(240,26,'Training samples (feature positions 1 to 6)')+line([35,93],[445,93])
 s.labels.forEach((v,i)=>{const x=60+i*72;b+=circle(x,93,12,v?'var(--orange)':'var(--blue)','var(--surface)')+text(x,69,'x='+ (i+1))+text(x,129,'Class '+v)})
 if(s.candidate){const c=s.candidate,x=60+(c.threshold-1)*72;b+=line([x,48],[x,140],'var(--text)',2,'4 3')+text(x,160,'Split '+c.threshold)
 ;[[115,c.left],[365,c.right]].forEach(([cx,ys],i)=>{b+=line([x,170],[cx,194])+rect(cx-73,194,146,65)+text(cx,216,i?'Right child':'Left child')+text(cx,237,ys.join(', '))})}
 return {html:svg(b,'Class-labelled feature points and candidate decision-tree split')+(s.candidates?table('Candidate scores',['Threshold','Weighted Gini','Reduction'],s.candidates.map(c=>[c.threshold,fmt(c.weighted),fmt(c.gain)])):''),metrics:metrics([['Parent Gini',fmt(s.parent)],['Weighted Gini',s.candidate?fmt(s.candidate.weighted):'—'],['Reduction',s.candidate?fmt(s.candidate.gain):'—']])}
}
function cvSteps(get){
 const y=labels(get,'cv'),k=num(get,'cv','k',2,6,true),core={labels:y,k},folds=[],steps=[snap(core,0,'Split six rows by index modulo k. Every row is held out once. Train a fresh majority-class model on the other rows.',[['k',k],['Labels',y.join(', ')]])]
 for(let j=0;j<k;j++){const test=y.map((_,i)=>i).filter(i=>i%k===j),train=y.map((_,i)=>i).filter(i=>i%k!==j),ones=train.filter(i=>y[i]===1).length,pred=ones*2>train.length?1:0,correct=test.filter(i=>y[i]===pred).length
 const fold={train,test,pred,correct,index:j+1};folds.push(fold);steps.push(snap(core,j+1,'Fold '+(j+1)+': train the majority rule only on training rows (ties choose 0), then evaluate the held-out rows.',[['Training rows',train.map(i=>i+1).join(', ')],['Held-out rows',test.map(i=>i+1).join(', ')],['Learned class',pred],['Correct',correct+' / '+test.length]],numQ('Predict the number of correctly classified held-out rows.',correct),{fold,folds:[...folds]}))}
 const correct=folds.reduce((v,f)=>v+f.correct,0),accuracy=correct/6
 steps.push(snap(core,k+1,'Aggregate all held-out predictions: divide total correct by six. Unequal folds are weighted by their sizes.',[['Held-out correct',correct],['Accuracy',fmt(accuracy)]],numQ('Predict overall cross-validated accuracy (fraction 0–1).',accuracy),{folds,accuracy}))
 return steps
}
function cvDraw(s){
 let b=text(240,27,s.fold?'Fold '+s.fold.index+': training vs held-out':'Six labelled observations')
 s.labels.forEach((v,i)=>{const x=24+i*73,held=s.fold?.test.includes(i);b+=rect(x,62,66,72,'var(--surface)',held?'var(--orange)':'var(--blue)')+text(x+33,85,'Row '+(i+1))+text(x+33,106,'Class '+v)+text(x+33,150,s.fold?(held?'Test':'Train'):'Fold '+(i%s.k+1))})
 if(s.fold)b+=text(240,212,'Learned majority class '+s.fold.pred+' · held-out correct '+s.fold.correct+'/'+s.fold.test.length)
 if(s.accuracy!==undefined)b+=text(240,210,'Cross-validated accuracy '+fmt(s.accuracy))
 return {html:svg(b,'Rows labelled by class and training or test membership')+(s.folds?table('Completed folds',['Fold','Training majority','Correct','Test size'],s.folds.map(f=>[f.index,f.pred,f.correct,f.test.length])):''),metrics:metrics([['k',s.k],['Folds completed',s.folds?.length??0],['Accuracy',s.accuracy===undefined?'—':fmt(s.accuracy)]])}
}
const nbData=[[0,0,0],[0,0,0],[0,1,0],[1,0,1],[1,1,1],[1,1,1]]
function nbSteps(get){
 const x=num(get,'nb','x',0,1,true),y=num(get,'nb','y',0,1,true),alpha=num(get,'nb','alpha',0,2),query=[x,y],prior=[.5,.5],likelihood=[0,1].map(c=>query.map((v,j)=>(nbData.filter(row=>row[2]===c&&row[j]===v).length+alpha)/(3+2*alpha))),scores=prior.map((p,c)=>p*likelihood[c][0]*likelihood[c][1]),sum=scores[0]+scores[1],posterior=scores.map(v=>v/sum),result=scores[0]===scores[1]?'Tie':scores[1]>scores[0]?'1':'0',core={query,alpha,prior,likelihood,scores,posterior,result}
 return [snap(core,0,'Use six fixed labelled training samples with two binary features. Each class has three samples.',[['Query',vector(query)],['Smoothing α',fmt(alpha)]]),
 snap(core,1,'Estimate empirical priors and feature probabilities within each class. Add α to both binary outcomes.',[['Class priors',vector(prior)],['Class 0 likelihoods',vector(likelihood[0])],['Class 1 likelihoods',vector(likelihood[1])]],numQ('Predict P(first query feature | class 0).',likelihood[0][0])),
 snap(core,2,'Under conditional independence, multiply the two feature likelihoods by the class prior.',[['Class 0 score',fmt(scores[0])],['Class 1 score',fmt(scores[1])]],numQ('Predict unnormalized score for class 1.',scores[1])),
 snap(core,3,'Normalize the two scores to sum to one. Pick the larger posterior; a tie is reported explicitly.',[['Posteriors',vector(posterior)],['Class',result]],numQ('Predict posterior probability of class 1.',posterior[1]))]
}
function nbDraw(s){
 let html=table('Training data: original labelled rows',['Row','Feature 1','Feature 2','Class'],nbData.map((r,i)=>[i+1,...r]))
 if(s.phase>=1)html+=table('Class-conditional probability estimates',['Class','Prior','Feature 1 likelihood','Feature 2 likelihood'],[0,1].map(c=>[c,fmt(s.prior[c]),...s.likelihood[c].map(fmt)]))
 if(s.phase>=2){let b=text(240,28,s.phase===3?'Normalized posterior':'Unnormalized class score')
 for(let c=0;c<2;c++){const value=(s.phase===3?s.posterior:s.scores)[c],x=95+c*228,h=value*190;b+='<rect x="'+x+'" y="'+(235-h)+'" width="62" height="'+h+'" rx="4" fill="'+(c?'var(--orange)':'var(--blue)')+'"/>'+text(x+31,Math.max(40,225-h),fmt(value))+text(x+31,257,'Class '+c)}
 html+=svg(b,'Class score comparison; values labelled numerically')}
 return {html,metrics:metrics([['Query',vector(s.query)],['P(class 1)',s.phase===3?fmt(s.posterior[1]):'—'],['Prediction',s.phase===3?s.result:'—']])}
}
const graph={nodes:['S','A','B','C','G'],edges:[['S','A',2],['S','B',2],['A','C',2],['B','C',1],['C','G',3],['A','G',8],['B','G',6]],exact:{S:6,A:5,B:4,C:3,G:0},pos:{S:[42,146],A:[164,55],B:[164,237],C:[307,147],G:[438,147]}}
function astarSteps(get){
 const mode=choice(get,'astar','heuristic',['zero','distance']),h=Object.fromEntries(graph.nodes.map(n=>[n,mode==='zero'?0:graph.exact[n]])),g={S:0},parent={},open=['S'],expanded=[],steps=[],core={mode,h}
 const save=(message,quiz,active,extra={})=>steps.push(snap(core,steps.length,message,[['Open set',open.slice().sort((a,b)=>(g[a]+h[a])-(g[b]+h[b])||h[a]-h[b]||a.localeCompare(b)).map(n=>n+': f='+fmt(g[n]+h[n])).join(', ')||'Empty'],['Expanded',expanded.join(', ')||'None'],...(active?[['Current',active],['g',g[active]],['h',h[active]],['f',g[active]+h[active]]]:[]),...(extra.path?[['Path',extra.path.join(' → ')],['Cost',extra.cost]]:[])],quiz,{g:{...g},open:[...open],expanded:[...expanded],active,parent:{...parent},...extra}))
 save('Initialize OPEN with S at g=0. The priority is f=g+h.',null,null)
 while(open.length){
  open.sort((a,b)=>(g[a]+h[a])-(g[b]+h[b])||h[a]-h[b]||a.localeCompare(b))
  const node=open.shift();expanded.push(node)
  if(node==='G'){const path=[];let n=node;while(n){path.unshift(n);n=parent[n]}save('The goal is popped at the smallest f. With a consistent heuristic, its cost is optimal.',txtQ('Predict the next expanded node (letter).',node),node,{path,cost:g.G});break}
  for(const [a,b,w] of graph.edges){const to=a===node?b:b===node?a:null;if(!to||expanded.includes(to))continue;const cost=g[node]+w;if(!Object.hasOwn(g,to)||cost<g[to]){g[to]=cost;parent[to]=node;if(!open.includes(to))open.push(to)}}
  save('Expand '+node+' and relax adjacent edges: keep the smaller known g and recompute f.',txtQ('Predict the next expanded node (letter).',node),node)
 }
 return steps
}
function astarDraw(s){
 let b=''
 graph.edges.forEach(([a,c,w])=>{const pa=graph.pos[a],pb=graph.pos[c],path=s.path&&s.path.some((n,i)=>i>0&&((n===c&&s.path[i-1]===a)||(n===a&&s.path[i-1]===c)));b+=line(pa,pb,path?'var(--orange)':'var(--muted)',path?4:1.5)+text((pa[0]+pb[0])/2,(pa[1]+pb[1])/2-8,w)})
 graph.nodes.forEach(n=>{const [x,y]=graph.pos[n];b+=circle(x,y,19,'var(--surface)',n===s.active?'var(--orange)':s.expanded.includes(n)?'var(--green)':s.open.includes(n)?'var(--blue)':'var(--border)')+text(x,y+4,n)+text(x,y+35,'g='+ (s.g[n]??'—')+' h='+s.h[n])})
 return {html:svg(b,'Weighted graph with start S, goal G, current and expanded nodes and known costs')+table('Search state',['Node','g','h','f','Status'],graph.nodes.map(n=>[n,s.g[n]??'—',s.h[n],s.g[n]===undefined?'—':s.g[n]+s.h[n],s.expanded.includes(n)?'Expanded':s.open.includes(n)?'Open':'Unseen'])),metrics:metrics([['Expanded',s.expanded.length],['Open count',s.open.length],['Goal cost',s.cost??'—']])}
}
function clusteringSteps(get){
 const raw=String(get(key('clustering','data'))??''),parts=raw.split(',');if(parts.length<2||parts.length>7||parts.some(v=>!/^\s*[+-]?\d+\s*$/.test(v)||Math.abs(Number(v))>9))throw Error('Enter 2–7 comma-separated integers from −9 to 9.')
 const data=parts.map(Number),link=choice(get,'clustering','link',['single','complete']),core={data,link},clusters=data.map((_,i)=>({id:i,members:[i]})),merges=[],steps=[]
 const groups=()=>clusters.map(c=>({id:c.id,members:[...c.members]}))
 const label=c=>'{'+c.members.map(i=>data[i]+' (#'+(i+1)+')').join(', ')+'}'
 steps.push(snap(core,0,'Begin with each observation as a separate cluster.',[['Clusters',clusters.map(label).join(' ; ')]],null,{clusters:groups(),merges:[]}))
 while(clusters.length>1){
  let best=Infinity,pair
  for(let i=0;i<clusters.length;i++)for(let j=i+1;j<clusters.length;j++){
   const ds=clusters[i].members.flatMap(a=>clusters[j].members.map(b=>Math.abs(data[a]-data[b]))),distance=link==='single'?Math.min(...ds):Math.max(...ds)
   if(distance<best){best=distance;pair=[i,j]}}
  const [i,j]=pair,a=clusters[i],b=clusters[j],id=data.length+merges.length,c={id,members:[...a.members,...b.members]}
  merges.push({id,left:a.id,right:b.id,distance:best});clusters.splice(j,1);clusters.splice(i,1,c)
  steps.push(snap(core,merges.length,'Merge the closest pair under '+link+' linkage. Recompute inter-cluster distances; ties keep earliest pair in displayed cluster order.',[['Merged',label(a)+' + '+label(b)],['Distance',fmt(best)],['Current clusters',clusters.map(label).join(' ; ')]],numQ('Predict the next merge distance.',best),{clusters:groups(),merges:[...merges]}))
 }
 return steps
}
function clusteringDraw(s){
 const n=s.data.length,positions={},y0=247;let body=line([33,y0-18*11],[33,y0])+text(30,y0-18*11,'18','end')+text(30,y0,'0','end')+text(238,289,'Leaves (observation ID and value)')
 // Lay out leaves in current forest traversal order: each subtree stays contiguous even when input is unsorted.
 s.clusters.flatMap(c=>c.members).forEach((i,j)=>{const x=52+366*j/Math.max(1,n-1);positions[i]=[x,y0];body+=text(x,264,'#'+(i+1)+': '+s.data[i])})
 s.merges.forEach(m=>{const a=positions[m.left],b=positions[m.right],y=y0-m.distance*11,mid=(a[0]+b[0])/2;body+=line(a,[a[0],y],'var(--blue)')+line(b,[b[0],y],'var(--blue)')+line([a[0],y],[b[0],y],'var(--blue)')+circle(mid,y,3,'var(--orange)','var(--surface)')+text(mid,y-7,fmt(m.distance));positions[m.id]=[mid,y]})
 return {html:svg(body,'Agglomerative dendrogram; vertical axis is merge distance; leaves labelled by ID and value')+table('Current cluster membership',['Cluster','Members'],s.clusters.map((c,i)=>[i+1,c.members.map(n=>'#'+(n+1)+': '+s.data[n]).join(', ')])),metrics:metrics([['Linkage',s.link],['Clusters',s.clusters.length],['Last merge distance',s.merges.length?fmt(s.merges.at(-1).distance):'—']])}
}
const sigmoid=z=>1/(1+Math.exp(-z))
function mlpSteps(get){
 const x=num(get,'mlp','x',-3,3),y=num(get,'mlp','y',-3,3),activation=choice(get,'mlp','activation',['relu','sigmoid']),u=num(get,'mlp','u',-3,3),v=num(get,'mlp','v',-3,3),b=num(get,'mlp','b',-3,3),inputs=[x,y],z=[x+y,-x+2*y-1],hidden=z.map(q=>activation==='relu'?Math.max(0,q):sigmoid(q)),score=u*hidden[0]+v*hidden[1]+b,prob=sigmoid(score),core={inputs,activation,u,v,b,z,hidden,score,prob}
 return [snap(core,0,'Feed two inputs into two hidden neurons. Each has fixed weights and bias.',[['Input',vector(inputs)],['Hidden weights','(1,1), (−1,2)'],['Hidden biases','(0,−1)']]),
 snap(core,1,'Calculate the affine pre-activation of each hidden neuron.',[['Hidden z',vector(z)]],numQ('Predict the first hidden pre-activation.',z[0])),
 snap(core,2,'Apply the chosen nonlinear activation elementwise.',[['Activation',activation],['Hidden outputs',vector(hidden)]],numQ('Predict the second hidden activation.',hidden[1])),
 snap(core,3,'Multiply hidden activations by output weights and add output bias.',[['Output weights',vector([u,v])],['Output logit',fmt(score)]],numQ('Predict the output logit.',score)),
 snap(core,4,'Apply sigmoid to the output logit to obtain a binary-class probability.',[['Output probability',fmt(prob)]],numQ('Predict the class-1 probability (six decimal places).',prob))]
}
function mlpDraw(s){
 const positions=[[70,85],[70,211],[244,85],[244,211],[410,148]],edges=[[0,2,1],[1,2,1],[0,3,-1],[1,3,2],[2,4,s.u],[3,4,s.v]];let b=''
 edges.forEach(([i,j,w])=>{const a=positions[i],c=positions[j];const t=i<2?.36:.5;b+=line(a,c,'var(--muted)')+text(a[0]+t*(c[0]-a[0]),a[1]+t*(c[1]-a[1])-7,fmt(w))})
 positions.forEach(([x,y],i)=>{const val=i<2?fmt(s.inputs[i]):i<4?s.phase>=2?fmt(s.hidden[i-2]):s.phase===1?fmt(s.z[i-2]):'—':s.phase===4?fmt(s.prob):s.phase===3?fmt(s.score):'—'
 b+=circle(x,y,34,'var(--surface)',i<2?'var(--blue)':i<4?'var(--green)':'var(--orange)')+text(x,y+4,val)+text(x,y-43,['Input x₁','Input x₂','Hidden 1','Hidden 2','Output'][i])})
 b+=text(244,278,'Hidden biases: 0, −1  ·  Output bias: '+fmt(s.b))
 return {html:svg(b,'Two input neurons, two hidden neurons with weighted connections, and sigmoid output'),metrics:metrics([['Hidden output',s.phase>=2?vector(s.hidden):'—'],['Output logit',s.phase>=3?fmt(s.score):'—'],['Class 1 probability',s.phase===4?fmt(s.prob):'—']])}
}
const sim=(id,title,icon,accent,descr,intro,controls,build,draw,learn)=>({id:'da-int-'+id,title,track:'DA',icon,accent,descr,intro,controls,build,draw,learn})
const simulations=[
 sim('tree','Decision-tree split','⑂','green','Compare thresholds by Gini.','Train a one-level binary classifier by testing every threshold among six fixed feature positions.',()=>txt('tree','labels','Six binary labels','0,0,1,0,1,1'),treeSteps,treeDraw,'Weight child impurity by sample count; choose the largest reduction.'),
 sim('cv','K-fold validation','▥','blue','Train anew, test held-out rows.','Partition six editable class labels into deterministic folds and train an actual majority classifier for each.',()=>txt('cv','labels','Six binary labels','0,0,1,0,1,1')+input('cv','k','Number of folds k (6 = LOOCV)',3,2,6),cvSteps,cvDraw,'Held-out rows must never be used when fitting the model.'),
 sim('nb','Naive Bayes classifier','▦','orange','Multiply feature likelihoods.','Estimate priors and smoothed binary likelihoods from six fixed labelled samples; classify an editable binary query.',()=>select('nb','x','Feature 1',[['1','1'],['0','0']])+select('nb','y','Feature 2',[['1','1'],['0','0']])+input('nb','alpha','Additive smoothing α',1,0,2,.25),nbSteps,nbDraw,'Conditional independence is the simplifying model assumption; smoothing avoids zero frequency.'),
 sim('astar','A* informed search','⇢','blue','Expand by g+h.','Find an optimal path in a small weighted undirected graph, comparing zero heuristic and exact remaining-distance heuristic.',()=>select('astar','heuristic','Heuristic',[['distance','Exact remaining cost (teaching oracle)'],['zero','Zero (uniform-cost search)']]),astarSteps,astarDraw,'A consistent heuristic makes A* graph search optimal for this positive-weight graph.'),
 sim('clustering','Hierarchical clustering','⑂','green','Merge nearest clusters.','Build an agglomerative dendrogram of bounded editable one-dimensional integer observations, using single or complete linkage.',()=>txt('clustering','data','Observations: 2–7 integers','0,1,4,6')+select('clustering','link','Linkage',[['single','Single (nearest pair)'],['complete','Complete (farthest pair)']]),clusteringSteps,clusteringDraw,'Merge height records inter-cluster distance; linkage controls cluster shape.'),
 sim('mlp','Neural feed-forward','⊕','red','Trace weighted activations.','Evaluate a two-input, two-hidden-unit neural network, choosing hidden activation and output weights.',()=>input('mlp','x','Input x₁',1,-3,3,.25)+input('mlp','y','Input x₂',2,-3,3,.25)+select('mlp','activation','Hidden activation',[['relu','ReLU'],['sigmoid','Sigmoid']])+input('mlp','u','Output weight from hidden 1',1,-3,3,.25)+input('mlp','v','Output weight from hidden 2',-1,-3,3,.25)+input('mlp','b','Output bias',.5,-3,3,.25),mlpSteps,mlpDraw,'Nonlinear hidden activations allow compositions beyond a single affine map.')
]
const record=(id,subject,topic,title,intro,why,math,algorithm,example,question,answer,trap)=>({id:'da-int-'+id+'-lesson',paper:'DA',subject,topic,lab:'da-int-'+id,title:'DA · '+title,intro,why,math,algorithm,example,question:'Original GATE-style '+question,answer,trap,source:'Original bounded teaching example; GATE 2027 DA syllabus '+subject+'/'+topic+'. https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/DA_GATE2027_Syllabus.pdf'})
const records=[
 record('tree','da-ml','trees','Decision tree splitting',
 'A decision tree repeatedly divides examples by feature tests, such as x≤t. At each node, training chooses a test that separates classes into purer child groups. A leaf predicts from its examples.',
 'For two classes, Gini impurity is the probability that independent random class labels drawn from the node disagree, 2p(1−p). Pure nodes have zero impurity. Child impurity must be weighted by its sample proportion; the reduction from the parent determines splitting priority. This lab trains only one split, with ties choosing the lowest threshold.',
 'Gini=1−Σpᵢ². Weighted child impurity=(nL/n)Gini(L)+(nR/n)Gini(R); gain=Gini(parent)−weighted.',
 'Generate thresholds halfway between consecutive feature values → partition labels → calculate weighted child impurity → select largest positive gain.',
 'Labels [0,0,1,0,1,1] have parent Gini=.5. Threshold 2.5 leaves [0,0] and [1,0,1,1]; child Gini values 0 and .375, weighted=.25. Gain=.25. Threshold 4.5 ties, so 2.5 wins.',
 'NAT: A node contains 3 examples of class 0 and 1 of class 1. What is Gini impurity?','0.375. 1−(.75²+.25²)=.375.',
 'Do not average the two child impurities without weights. The demo uses Gini, not entropy or regression impurity, and does not train a full recursive tree.'),
 record('cv','da-ml','validation','k-fold cross-validation and held-out evaluation',
 'Validation measures generalization on data not used for fitting. k-fold CV divides a dataset into k disjoint blocks; each block is evaluated once while remaining blocks train the model. Leave-one-out uses k=n.',
 'If the model sees the held-out labels during training, the evaluation leaks information. Repeat training independently for each fold, record predictions on its held-out rows, and aggregate errors. This demo uses a majority-class classifier fitted only to labels in the training set. It weights accuracy by test fold size rather than treating unequal folds equally.',
 'For disjoint folds Fⱼ, weighted CV accuracy = Σ(correct predictions in Fⱼ)/n. Each training set is Data\\Fⱼ.',
 'Partition by index modulo k → for each fold compute majority on its complement → predict held-out classes → aggregate held-out correct counts.',
 'With labels [0,0,1,0,1,1] and k=3, first fold tests rows 1 and 4 (both 0). Training labels 0,1,1,1 give majority 1, so first fold correct=0 of 2.',
 'MCQ: For 12 examples, leave-one-out CV trains how many separate models? (A) 1 (B) 11 (C) 12.','C. Each example is held out once and each training fold contains 11 examples.',
 'Do not fit preprocessing or choose hyperparameters using the held-out test labels. This lab shows deterministic CV and LOOCV, not bias–variance decomposition or stratified/ nested CV.'),
 record('nb','da-ml','bayes','Discrete naive Bayes classification',
 'Naive Bayes estimates posterior class probabilities by combining a class prior and feature likelihoods. It assumes features are independent conditional on class, even if their unconditional observations correlate.',
 'Bayes theorem divides each class joint score by the sum of class scores. The conditional-independence assumption makes P(x₁,x₂|c) factor into P(x₁|c)P(x₂|c). Additive smoothing adds α to each of the two possible feature outcomes, producing denominator N_c+2α. This prevents zero-frequency estimates for α>0; priors here use empirical class frequencies.',
 's_c=P(c)∏P(xⱼ|c); P(c|x)=s_c/Σs_d; P(xⱼ=v|c)=(N_cjv+α)/(N_c+2α).',
 'Count class samples → estimate likelihoods for queried feature values → multiply by class prior → normalize scores → choose larger posterior.',
 'For query (1,1) and α=1 in the fixed six samples: class 0 prior .5 and likelihoods 1/5,2/5 → score .04. Class 1 likelihoods 4/5,3/5 → score .24. Posterior class 1=.24/.28=6/7.',
 'NAT: Two class unnormalized scores are 0.10 and 0.30. Find posterior of the second class.','0.75. Divide .30 by .10+.30.',
 'The product rule assumes conditional independence given class; likelihoods are not themselves posterior probabilities. This binary categorical lab is not Gaussian naive Bayes.'),
 record('astar','da-ai','informed','A* informed graph search',
 'A* searches for a least-cost path using known cost g from the start plus estimated remaining cost h to a goal. It expands the frontier node with smallest f=g+h.',
 'A consistent heuristic satisfies h(u)≤cost(u,v)+h(v) and h(goal)=0. This makes f nondecreasing along paths, so a graph-search node is settled at its best g when popped. Zero heuristic reduces to uniform-cost search. For demonstration the nonzero heuristic is an exact shortest remaining cost, an oracle available only because this graph is small and fixed.',
 'f(n)=g(n)+h(n); relaxation g(v)←min(g(v),g(u)+w(u,v)).',
 'Start OPEN at S → pop lowest f (then smaller h, lexical tie) → stop at popped goal → relax neighbors not settled → repeat.',
 'Edges S−B=2, B−C=1, C−G=3 give optimal cost 6. Exact h(B)=4 and h(C)=3, so after reaching B and C along this path f stays 6. Goal G is popped with g=6.',
 'MCQ: A* with h(n)=0 everywhere behaves as (A) DFS (B) uniform-cost search (C) greedy best-first.','B. f=g, so nodes are prioritized solely by accumulated cost.',
 'Do not stop merely when a goal is first generated; pop the goal. With inconsistent heuristics graph search may need reopen logic, and the present model does not support arbitrary heuristics.'),
 record('clustering','da-ml','hierarchical','Agglomerative hierarchical clustering',
 'Hierarchical clustering forms nested groups rather than requiring a preset flat cluster count. Agglomerative clustering starts with singleton observations and repeatedly merges the closest clusters. A dendrogram displays these merge levels.',
 'Single linkage measures the minimum cross-cluster pair distance, which can chain points through close neighbors. Complete linkage instead uses the maximum cross-cluster pair distance and tends to favor tighter clusters. Cutting a dendrogram at a distance level yields flat groups. This one-dimensional example tracks original observation IDs so duplicated values stay distinct.',
 'd_single(A,B)=min{|a−b|:a∈A,b∈B}; d_complete(A,B)=max{|a−b|:a∈A,b∈B}.',
 'Initialize singletons → compute all cluster pair distances → merge the smallest (stable pair-order tie) → repeat until one cluster.',
 'Values 0,1,4,6: merge 0 and 1 at 1; merge 4 and 6 at 2. Final single linkage distance=min(4,6,3,5)=3; complete linkage=max(...)=6.',
 'NAT: Clusters A={1,3} and B={5,9} use complete linkage. Find their distance.','8. Maximum absolute distance is |1−9|=8.',
 'Single, complete, average and Ward linkage are different criteria. The lab shows bottom-up single/complete linkage, not top-down divisive or every multiple-linkage method.'),
 record('mlp','da-ml','nets','Feed-forward neural network',
 'A multilayer perceptron passes feature values through connected layers. Each neuron computes an affine function of inputs and then an activation. Hidden nonlinear activations allow the network to model nonlinear relationships.',
 'For each hidden neuron, multiply inputs by weights, sum them and add a bias. ReLU maps negative pre-activations to zero; sigmoid maps real values to probabilities or bounded activations. The next layer receives hidden outputs, not pre-activations. This lab evaluates supplied parameters in a tiny feed-forward network; it does not train them.',
 'z=W x+b; h=ReLU(z)=max(0,z) or sigmoid(z); output score=u h₁+v h₂+bₒ; p=1/(1+e^(−score)).',
 'Calculate both hidden affine sums → apply activation → calculate output affine sum → apply sigmoid.',
 'x=(1,2), fixed z₁=x₁+x₂=3, z₂=−x₁+2x₂−1=2. ReLU gives (3,2). With output weights (1,−1) and bias .5, score=1.5 and probability≈.817574.',
 'NAT: Hidden pre-activations are −2 and 3, use ReLU, output weights (2,1) and bias 1. Find output logit.','4. Hidden activations = (0,3); affine output = 2×0+1×3+1=4.',
 'Do not apply output weights to pre-activations instead of hidden activations. This is an inference illustration; training, backpropagation and arbitrary network depth are not included.')
]
function detail(lab,s){return {reason:s.message,rows:s.rows}}
function prediction(lab,s,next){return next?.quiz?{...next.quiz,why:next.message}:null}
window.GD_VISUAL_DA_INTELLIGENCE={simulations,records,detail,prediction}
})();
