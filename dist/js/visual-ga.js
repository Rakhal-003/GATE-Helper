/* Shared GATE General Aptitude teaching models. Original bounded examples. */
(function(){
'use strict'
const source='Official GATE 2027 General Aptitude, sections 2 and 4: https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/GA_GATE2027_Syllabus.pdf. Original teaching example.'
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const fmt=v=>String(Number(v.toFixed(6)))
const field=(id,label,value)=>'<label class="vl-field"><span>'+esc(label)+'</span><input id="'+id+'" value="'+esc(value)+'"></label>'
const sel=(id,label,opts)=>'<label class="vl-field"><span>'+esc(label)+'</span><select id="'+id+'">'+opts.map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('')+'</select></label>'
function num(raw,min,max,integer=false){const n=Number(raw);if(String(raw).trim()===''||!Number.isFinite(n)||n<min||n>max||integer&&!Number.isInteger(n))throw Error('Enter '+(integer?'a whole number':'a number')+' from '+min+' to '+max+'.');return n}
const metric=(label,value)=>'<div class="vl-metric"><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>'
const svg=(label,body,view='0 0 420 260')=>'<svg role="img" aria-label="'+esc(label)+'" viewBox="'+view+'">'+body+'</svg>'
const txt=(x,y,v,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" class="vl-value">'+esc(v)+'</text>'
function barSteps(raw){
 const vals=String(raw).split(',').map(x=>num(x,0,100,true));if(vals.length>8)throw Error('Enter at most eight comma-separated nonnegative values.')
 const max=Math.max(...vals),mean=vals.reduce((a,b)=>a+b,0)/vals.length
 const out=[{vals,n:0,total:0,max,mean:null,message:'Read the bar heights before comparing or adding them.'}]
 for(let i=0,total=0;i<vals.length;i++){total+=vals[i];out.push({vals,n:i+1,total,max,mean:i+1===vals.length?mean:null,message:'Add bar '+(i+1)+' ('+vals[i]+') to obtain the running total '+total+(i+1===vals.length?'. Divide by '+vals.length+' for mean '+fmt(mean)+'.':'.')})}
 return out
}
function percentSteps(base,p,q){
 base=num(base,0,10000);p=num(p,-100,100);q=num(q,-100,100)
 const first=base*(100+p)/100;
 const values=[base,first,first*(100+q)/100]
 return values.map((value,i)=>({base,p,q,values,i,value,message:i===0?'The initial quantity is '+fmt(base)+'.':i===1?'Multiply the original quantity by '+fmt(1+p/100)+'.':'Apply the second multiplier '+fmt(1+q/100)+' to the changed quantity, not the original.'}))
}
function areaSteps(b,h,mode){
 b=num(b,1,20);h=num(h,1,20);if(!['rectangle','triangle'].includes(mode))throw Error('Choose a rectangle or triangle.')
 return [{b,h,mode,i:0,area:null,message:'Identify base and perpendicular height.'},{b,h,mode,i:1,area:b*h,message:'The enclosing rectangle has area base × perpendicular height.'},{b,h,mode,i:2,area:mode==='triangle'?b*h/2:b*h,message:mode==='triangle'?'The diagonal cuts this rectangle into two equal triangles; divide by two.':'The whole rectangle is the answer.'}]
}
function transformSteps(x,y,mode,dx,dy){
 x=num(x,-5,5,true);y=num(y,-5,5,true);dx=num(dx,-3,3,true);dy=num(dy,-3,3,true)
 const origin=[x,y],out=mode==='rotate'?[-y,x]:mode==='mirror'?[-x,y]:mode==='translate'?[x+dx,y+dy]:null;if(!out)throw Error('Choose a transformation.')
 return [{origin,out,mode,dx,dy,i:0,message:'Locate the original point using its x and y coordinates.'},{origin,out,mode,dx,dy,i:1,message:mode==='rotate'?'Rotate 90° counterclockwise about the origin: (x,y) → (−y,x).':mode==='mirror'?'Mirror across the vertical axis: (x,y) → (−x,y).':'Add the horizontal and vertical displacement to the original coordinates.'}]
}
function drawBars(s){
 const w=300/s.vals.length,scale=156/Math.max(1,s.max),body='<path d="M42 22V199H393" fill="none" stroke="var(--text)" stroke-width="1.5"/>'+txt(33,24,s.max)+txt(33,204,0)+s.vals.map((n,i)=>{const x=52+i*w,h=n*scale;return '<rect x="'+x+'" y="'+(199-h)+'" width="'+Math.max(10,w-8)+'" height="'+h+'" fill="'+(i<s.n?'var(--orange)':'var(--blue)')+'" stroke="var(--text)" stroke-width="1"/>'+txt(x+(w-8)/2,Math.max(15,193-h),n)+txt(x+(w-8)/2,218,i+1)}).join('')
 return {html:svg('Numbered bar chart; heights are '+s.vals.join(', '),body),metrics:metric('Total so far',s.total)+metric('Largest bar',s.max)+metric('Mean',s.mean===null?'—':fmt(s.mean))}
}
function drawPercent(s){
 const m=Math.max(1,4*s.base),body=s.values.map((x,i)=>'<text x="14" y="'+(40+i*73)+'" class="vl-small">'+['Start','After first change','After second change'][i]+'</text>'+(i<=s.i?'<rect x="14" y="'+(49+i*73)+'" width="'+260*x/m+'" height="26" fill="'+(i===s.i?'var(--orange)':'var(--blue)')+'" stroke="var(--text)"/>'+txt(288,68+i*73,fmt(x),'start'):txt(14,68+i*73,'Not yet revealed','start'))).join('')
 return {html:svg('Bars showing initial quantity and successive changes; later values are unrevealed',body),metrics:metric('Current amount',fmt(s.value))+metric('First change',s.p+'%')+metric('Second change',s.q+'%')}
}
function drawArea(s){
 const scale=148/Math.max(s.b,s.h),w=s.b*scale,h=s.h*scale,x=135,y=205,top=y-h
 let body='<rect x="'+x+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="'+(s.i>0?'var(--blue-soft)':'none')+'" stroke="var(--text)" stroke-width="2"/>'
 if(s.mode==='triangle')body+='<path d="M'+x+' '+y+'L'+(x+w)+' '+y+'L'+x+' '+top+'Z" fill="'+(s.i===2?'var(--orange-soft)':'none')+'" stroke="var(--orange)" stroke-width="2"/>'
 body+=txt(x+w/2,y+19,'Base '+s.b)+txt(x-12,top+h/2,'h='+s.h,'end')+'<path d="M'+x+' '+(y-12)+'h12v12" stroke="var(--text)" fill="none"/>'
 return {html:svg('Right triangle or rectangle with base '+s.b+' and perpendicular height '+s.h,body),metrics:metric('Shape',s.mode)+metric('Area',s.area===null?'—':fmt(s.area)+' square units')}
}
function drawTransform(s){
 const pos=([x,y])=>[210+12*x,130-12*y],a=pos(s.origin),b=pos(s.out)
 let grid='';for(let i=-8;i<=8;i++){grid+='<path d="M'+(210+12*i)+' 34V226 M114 '+(130+12*i)+'H306" stroke="var(--border)" fill="none"/>'}
 grid+='<path d="M100 130H320 M210 26V234" stroke="var(--text)" stroke-width="1.5"/>'+txt(327,134,'x')+txt(210,20,'y')+txt(197,147,'0')
 grid+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="5" fill="var(--blue)" stroke="var(--text)"/>'+txt(a[0],a[1]-8,'P')
 if(s.i)grid+='<path d="M'+a.join(' ')+'L'+b.join(' ')+'" stroke="var(--orange)" stroke-width="2" stroke-dasharray="4 3"/><circle cx="'+b[0]+'" cy="'+b[1]+'" r="5" fill="var(--orange)" stroke="var(--text)"/>'+txt(b[0],b[1]+17,'P′')
 return {html:svg('Cartesian coordinate plane; P is input and P prime is image',grid),metrics:metric('Original','('+s.origin.join(', ')+')')+metric('Image',s.i?'('+s.out.join(', ')+')':'?')}
}
const sim=(id,title,icon,accent,descr,intro,controls,build,draw)=>({id,title,track:'GA',icon,accent,descr,intro,controls,build,draw,learn:intro})
const simulations=[
 sim('ga-bars','Read a bar chart','▥','blue','Compare data and compute a mean.','Read explicit heights, add observations and calculate the arithmetic mean.',()=>field('vl-ga-bars','Values (1–8 whole numbers)','4,8,12,0'),get=>barSteps(get('vl-ga-bars')),drawBars),
 sim('ga-percent','Successive percentages','%','orange','Track changing bases.','Apply two percentage changes to an initial quantity; compare the result with the starting value.',()=>field('vl-ga-base','Initial amount','100')+field('vl-ga-p','First change (%)','25')+field('vl-ga-q','Second change (%)','-20'),get=>percentSteps(get('vl-ga-base'),get('vl-ga-p'),get('vl-ga-q')),drawPercent),
 sim('ga-area','Area and height','△','green','See why a triangle has half the area.','Compare rectangle and right triangle areas using perpendicular height.',()=>field('vl-ga-b','Base','6')+field('vl-ga-h','Height','4')+sel('vl-ga-shape','Shape',[['triangle','Right triangle'],['rectangle','Rectangle']]),get=>areaSteps(get('vl-ga-b'),get('vl-ga-h'),get('vl-ga-shape')),drawArea),
 sim('ga-transform','Spatial transformations','↻','blue','Rotate, mirror or translate a point.','Trace 2D coordinate changes. A rigid transformation changes position without changing distances.',()=>field('vl-ga-x','x','3')+field('vl-ga-y','y','2')+sel('vl-ga-mode','Transformation',[['rotate','90° counterclockwise'],['mirror','Mirror across y-axis'],['translate','Translate']])+field('vl-ga-dx','Horizontal translation','1')+field('vl-ga-dy','Vertical translation','-2'),get=>transformSteps(get('vl-ga-x'),get('vl-ga-y'),get('vl-ga-mode'),get('vl-ga-dx'),get('vl-ga-dy')),drawTransform)
]
const record=(topic,lab,title,intro,why,formula,algorithm,example,question,answer,trap)=>({id:'ga-'+topic+'-'+lab,paper:'GA',subject:'ga',topic,lab,title,intro,why,formula,algorithm,example,question,answer,trap,source})
const records=[
 record('interpret','ga-bars','GA · Reading data graphs','Bar heights represent values on the same numeric scale. Read labels and units rather than visually guessing relative sizes.','A common baseline makes heights proportional to observations. Use numeric values for exact comparison and compute totals before ratios.','Total = Σ observations; share = observation / total (total > 0).','Read the axis and unit. Record each height. Add or compare as required.','Bars 4, 8, 12, 0 total 24; bar 3 contributes 12/24 = 50%.','Original NAT-style: If the highest bar represents 12 units out of 24, what percentage is it?','50%; divide 12 by 24 and multiply by 100.','Do not confuse differences in heights with percentage changes.'),
 record('statistics','ga-bars','GA · Arithmetic mean','The arithmetic mean is the amount each observation would have if the same total were divided evenly.','Redistribution preserves the sum; dividing by the number of observations gives the balance level. Even a zero observation is included.','Mean = Σxᵢ/n, n > 0.','Sum all values, including zeros. Count observations. Divide.','4 + 8 + 12 + 0 = 24; 24/4 = 6.','Original NAT-style: The values are 7, 5, 0 and 8. Find the mean.','5, since the total is 20 and there are four values.','Do not drop zero or confuse mean with median.'),
 record('numbers','ga-percent','GA · Successive percentage changes','A percentage is a fraction of the current base, not a fixed amount. Increasing 100 by 25% gives 125; reducing 125 by 20% returns 100.','Each change multiplies the current value by its factor. Multiplication automatically accounts for the change in base.','Final = initial × (1 + p/100) × (1 + q/100).','Convert each signed percent to a multiplier. Apply in order. Compare with initial.','100 × 1.25 × 0.80 = 100. A 10% rise then 10% fall gives 99.','Original NAT-style: A quantity 200 rises by 20% and then falls by 25%. Final value?','180: 200 × 1.2 × 0.75 = 180.','Adding signed percentages gives a wrong result unless the cross term is zero.'),
 record('geometry','ga-area','GA · Rectangle and triangle areas','Area measures the interior of a 2D shape in square units; height is perpendicular to the base.','A diagonal divides a rectangle into congruent right triangles. A triangle of the same base and perpendicular height has half the area.','Rectangle: A = bh. Triangle: A = bh/2.','Identify perpendicular height. Multiply base by height. Halve for a triangle.','A right triangle with b=6, h=4 has A=12 square units; rectangle=24.','Original NAT-style: A triangle has base 9 cm, perpendicular height 8 cm. Area?','36 cm²: 9×8/2.','A slanted side is not necessarily the perpendicular height.'),
 record('spatial','ga-transform','GA · Coordinates and spatial transformations','Rotation, reflection and translation change position or orientation, but preserve distances. Follow a point on a grid to learn the rules before transforming a shape.','A 90-degree counterclockwise turn changes the old x contribution into positive y and the old y contribution into negative x; reflection changes the horizontal sign; translation adds the same vector to every point.','90° CCW: (x,y)→(−y,x); y-axis mirror: (−x,y); translate: (x+dx,y+dy).','Identify the center/axis/direction, apply the coordinate rule, then check the new point.','P=(3,2) becomes (−2,3) under 90° counterclockwise rotation; (−3,2) under y-axis mirroring.','Original NAT-style: The x-coordinate after rotating (2,5) 90° counterclockwise about the origin?','−5. The old y becomes negative x.','Do not interchange clockwise and counterclockwise or rotate about an unstated center.')
]
function detail(lab,s){
 const rows=lab==='ga-bars'?[['Observations',s.vals.join(', ')],['Read so far',s.n],['Total',s.total],['Mean',s.mean===null?'pending':fmt(s.mean)]]:lab==='ga-percent'?[['Current amount',fmt(s.value)],['Base',fmt(s.base)],['Changes',s.p+'%, '+s.q+'%']]:lab==='ga-area'?[['Base',s.b],['Perpendicular height',s.h],['Area',s.area===null?'pending':fmt(s.area)]]:[['Original',s.origin.join(', ')],['Image',s.i?s.out.join(', '):'pending'],['Rule',s.mode]]
 return {reason:s.message,rows:rows.map(([a,b])=>[a,String(b)])}
}
function prediction(lab,s,next){
 if(!next)return null
 const v=lab==='ga-bars'?next.total:lab==='ga-percent'?next.value:lab==='ga-area'?next.area:next.out[0]
 const prompt=lab==='ga-bars'?'What will the running total be after the next bar?':lab==='ga-percent'?'What quantity results after the next change?':lab==='ga-area'?'What area appears at the next step?':'What will be the x-coordinate of the transformed point?'
 return {prompt,answer:fmt(v),numeric:v,why:next.message}
}
window.GD_VISUAL_GA={simulations,records,detail,prediction,engines:{barSteps,percentSteps,areaSteps,transformSteps}}
})()
