/* Bounded CS hardware and I/O models; no real machine timing claims. */
(function(){
'use strict';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const int=(x,min,max,label)=>{if(String(x).trim()===''||!Number.isInteger(Number(x))||Number(x)<min||Number(x)>max)throw Error(label+' must be an integer from '+min+' to '+max+'.');return Number(x)};
const field=(id,label,v,min,max)=>'<label class="vl-field"><span>'+esc(label)+'</span><input id="'+id+'" type="number" value="'+v+'" min="'+min+'" max="'+max+'" step="1"></label>';
const input=(id,label,v)=>'<label class="vl-field"><span>'+esc(label)+'</span><input id="'+id+'" value="'+esc(v)+'" type="text"></label>';
const select=(id,label,items)=>'<label class="vl-field"><span>'+esc(label)+'</span><select id="'+id+'">'+items.map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join('')+'</select></label>';
const metric=(k,v)=>'<div class="vl-metric"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const table=(caption,cols,rows,active=-1)=>'<div class="vl-table-wrap" tabindex="0" role="region" aria-label="'+esc(caption)+'"><table class="vl-table"><caption class="vl-subtitle">'+esc(caption)+'</caption><thead><tr>'+cols.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(active===i?' style="background:color-mix(in srgb,var(--orange) 16%,var(--surface))"':'')+'>'+r.map((x,j)=>j===0?'<th scope="row">'+esc(x)+'</th>':'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const chips=(title,values,active=-1)=>'<p class="vl-subtitle">'+esc(title)+'</p><div class="vl-flow">'+values.map((v,i)=>'<span'+(i===active?' class="vl-active"':'')+'>'+esc(v)+'</span>').join('')+'</div>';
const modes={immediate:'Immediate',direct:'Direct',indirect:'Memory indirect',indexed:'Indexed (unsigned offset)',relative:'PC-relative (unsigned offset)'};
function addressSteps(mode,xx,rr,pcc){
 if(!Object.hasOwn(modes,mode))throw Error('Choose an addressing mode.');
 const x=int(xx,0,255,'Address field'),r=int(rr,0,255,'Index register'),pc=int(pcc,0,255,'PC after fetch'),memory=a=>(3*a+7)%256;
 if((mode==='indexed'&&x+r>255)||(mode==='relative'&&x+pc>255))throw Error('Effective address exceeds the 8-bit address space in this no-wrap model.');
 let ea=null,operand=null,reads=[],steps=[],snap=message=>steps.push({mode,x,r,pc,ea,operand,reads:reads.map(a=>[...a]),message});
 snap('Instruction field '+x+' is interpreted according to '+modes[mode]+' mode.');
 if(mode==='immediate'){operand=x;snap('The field is the operand itself. No data-memory read.');return steps;}
 if(mode==='indirect'){ea=memory(x);reads.push([x,ea]);snap('Memory at the field address contains the effective address: M['+x+'] = '+ea+'.');}
 else {ea=mode==='direct'?x:mode==='indexed'?x+r:x+pc;snap('Effective address is '+ea+'. Read data memory next.');}
 operand=memory(ea);reads.push([ea,operand]);snap('Read M['+ea+'] = '+operand+'. This value is the operand, not its address.');
 return steps;
}
function controlSteps(aa,bb){
 const a=int(aa,0,255,'Accumulator'),b=int(bb,0,255,'Operand'),memAddr=8,opcode='ADD [8]';
 let AC=a,MAR=null,MDR=null,IR=null,PC=0,phase=0,steps=[];
 const snap=(operation,message)=>steps.push({a,b,AC,MAR,MDR,IR,PC,phase,operation,message});
 snap('Ready','PC points to the ADD instruction at memory word 0. Memory word 8 stores '+b+'.');
 MAR=PC;phase++;snap('MAR ← PC','Drive the current instruction address onto the memory address register.');
 MDR=opcode;PC++;phase++;snap('MDR ← M[MAR]; PC ← PC+1','Instruction fetched; next instruction address is 1.');
 IR=MDR;phase++;snap('IR ← MDR','Latch and decode the ADD direct-address instruction.');
 MAR=memAddr;phase++;snap('MAR ← IR.address','Decode address field 8 and put it in the address register.');
 MDR=b;phase++;snap('MDR ← M[MAR]','Read data operand '+b+' from memory.');
 AC=(AC+MDR)%256;phase++;snap('AC ← (AC+MDR) mod 256','ALU adds operands and writes the low eight bits into the accumulator.');
 return steps;
}
function power(s,label,max){const n=int(s,1,max,label);if(n&(n-1))throw Error(label+' must be a power of two.');return n;}
function memorySteps(tt,ww,cc,cww,adr){
 const total=power(tt,'Total words',128),w=power(ww,'Word width (bits)',32),chip=power(cc,'Words per chip',128),cw=power(cww,'Width per chip (bits)',32),addr=int(adr,0,total-1,'Word address');
 if(chip>total||cw>w)throw Error('Chip capacity/depth must not exceed the target (this model uses complete chips).');
 const banks=total/chip,parallel=w/cw,chips=banks*parallel,bank=Math.floor(addr/chip),offset=addr%chip,steps=[];
 const snap=(stage,message)=>steps.push({total,w,chip,cw,addr,banks,parallel,chips,bank,offset,stage,message});
 snap(0,'Construct a '+total+' × '+w+' bit word memory from '+chip+' × '+cw+' bit chips.');
 snap(1,'Place '+parallel+' chip(s) side by side to supply '+w+' data bits from one selected bank.');
 snap(2,'Create '+banks+' address banks, each with '+chip+' word addresses. Total chips = '+chips+'.');
 snap(3,'High address bits select bank '+bank+' and low bits select word offset '+offset+' within every chip of that bank.');
 return steps;
}
function ioSteps(mode,nn){
 if(!['interrupt','dma'].includes(mode))throw Error('Choose interrupt-driven transfer or DMA.');const n=int(nn,1,16,'Transfer units'),steps=[];
 let bytes=0,interrupts=0,cpuTransfers=0,setup=0;
 const snap=(stage,message)=>steps.push({mode,n,bytes,interrupts,cpuTransfers,setup,stage,message});
 snap('ready','Transfer '+n+' units from an I/O device into memory.');
 if(mode==='dma'){setup=1;snap('setup','CPU programs DMA address, direction and length once.');}
 for(let i=1;i<=n;i++){bytes++;if(mode==='interrupt'){interrupts++;cpuTransfers++;snap('service','Device signals readiness; CPU services interrupt and moves unit '+i+' into memory.');}else snap('transfer','DMA controller moves unit '+i+' to memory without a CPU data-move instruction.');}
 if(mode==='dma'){interrupts++;snap('complete','DMA transfer completed; device raises one completion interrupt.');}
 else snap('complete','All units transferred through CPU-serviced interrupts.');
 return steps;
}
function diskSteps(mode,hh,raw,direction){
 if(!['fcfs','sstf','look'].includes(mode)||!['up','down'].includes(direction))throw Error('Choose a scheduling policy and direction.');
 const head0=int(hh,0,199,'Head position'),tokens=String(raw).trim().split(',');
 if(tokens.length>12||tokens.some(t=>!/^\s*\d+\s*$/.test(t)))throw Error('Enter 1–12 comma-separated cylinder numbers 0–199.');
 const req=tokens.map(t=>int(t,0,199,'Cylinder')),pending=req.map((v,i)=>({v,i})),steps=[];let served=[],distance=0,lastMove=0,head=head0,dir=direction;
 const snap=message=>steps.push({mode,head0,req:[...req],pending:pending.map(p=>p.v),served:[...served],distance,lastMove,head,dir,message});
 snap('Static disk queue; start at cylinder '+head+'. No new requests arrive.');
 while(pending.length){
  let index=0;
  if(mode==='sstf'){for(let i=1;i<pending.length;i++)if(Math.abs(pending[i].v-head)<Math.abs(pending[index].v-head)||Math.abs(pending[i].v-head)===Math.abs(pending[index].v-head)&&pending[i].v<pending[index].v)index=i;}
  if(mode==='look'){let candidates=pending.map((p,i)=>({i,v:p.v})).filter(p=>dir==='up'?p.v>=head:p.v<=head);
    if(!candidates.length){dir=dir==='up'?'down':'up';candidates=pending.map((p,i)=>({i,v:p.v})).filter(p=>dir==='up'?p.v>=head:p.v<=head);}
    candidates.sort((a,b)=>(dir==='up'?a.v-b.v:b.v-a.v)||a.i-b.i);index=candidates[0].i;
  }
  const [next]=pending.splice(index,1);lastMove=Math.abs(next.v-head);distance+=lastMove;const old=head;head=next.v;served.push(head);snap('Move '+old+' → '+head+' ('+lastMove+' cylinders); total movement '+distance+'.');
 }
 return steps;
}
function addressDraw(s){return {html:chips('Instruction field',[s.x])+chips('Registers',['Index '+s.r,'PC '+s.pc])+chips('Address calculation',[s.ea===null?'No EA yet':s.ea])+table('Data memory reads (M[a]=(3a+7) mod 256)',['Address','Value'],s.reads,s.reads.length-1),metrics:metric('Effective address',s.ea??'—')+metric('Operand',s.operand??'—')+metric('Reads',s.reads.length)};}
function controlDraw(s){
 const boxes=[['PC',s.PC],['MAR',s.MAR??'—'],['MDR',s.MDR??'—'],['IR',s.IR??'—'],['AC',s.AC]];
 return {html:chips('Micro-operation',[s.operation],0)+table('Latched registers (after this micro-operation)',['Register','Value'],boxes)+table('Fixed demonstration memory',['Address','Content'],[[0,'ADD [8]'],[8,s.b]]),metrics:metric('Microstep',s.phase)+metric('AC',s.AC)+metric('PC',s.PC)};
}
function memoryDraw(s){
 const shown=Math.min(s.banks,8),cols=Math.min(s.parallel,8),base=72,dx=216/cols,dy=28,h=55+shown*dy,start=s.bank>=shown?Math.min(s.bank-shown+1,s.banks-shown):0;
 let svg='<svg viewBox="0 0 320 '+h+'" role="img" aria-label="Word memory banks and parallel chips, with selected bank highlighted"><text x="12" y="18" font-size="10" fill="currentColor">Bank</text><text x="72" y="18" font-size="10" fill="currentColor">Parallel data chips</text>';
 for(let j=0;j<shown;j++){const b=j+start,y=30+j*dy;svg+='<text x="12" y="'+(y+14)+'" font-size="10" fill="currentColor">'+b+'</text>';for(let c=0;c<cols;c++)svg+='<rect x="'+(base+c*dx)+'" y="'+y+'" width="'+(dx-3)+'" height="21" rx="2" stroke="'+(s.stage===3&&b===s.bank?'var(--orange)':'currentColor')+'" stroke-width="'+(s.stage===3&&b===s.bank?2:1)+'" fill="var(--surface)"/>';}
 svg+='<text x="12" y="'+(h-8)+'" font-size="10" fill="currentColor">Showing '+shown+' of '+s.banks+' banks, '+cols+' of '+s.parallel+' chips per bank</text></svg>';
 return {html:svg+chips('Address decode',[s.addr.toString(2).padStart(Math.log2(s.total)||1,'0'),'bank '+(s.stage===3?s.bank:'?'),'offset '+(s.stage===3?s.offset:'?')]),metrics:metric('Total chips',s.stage>=2?s.chips:'—')+metric('Banks',s.stage>=2?s.banks:'—')+metric('Parallel chips',s.stage>=1?s.parallel:'—')};
}
function ioDraw(s){return {html:chips('Transfer progress',Array.from({length:s.n},(_,i)=>i<s.bytes?'Done '+(i+1):'Unit '+(i+1)),s.bytes-1)+table('CPU and device event counts',['Counter','Count'],[['CPU setup operations',s.setup],['CPU data moves',s.cpuTransfers],['Interrupts',s.interrupts],['Units transferred',s.bytes]]),metrics:metric('Progress',s.bytes+' / '+s.n)+metric('Interrupts',s.interrupts)+metric('CPU data moves',s.cpuTransfers)};}
function diskDraw(s){
 const all=[s.head0,...s.served],x=v=>25+270*v/199,dy=23,h=46+dy*all.length;
 let svg='<svg viewBox="0 0 320 '+h+'" role="img" aria-label="Disk head movement plotted by cylinder against service order"><line x1="25" y1="18" x2="295" y2="18" stroke="currentColor"/><text x="25" y="12" font-size="10" fill="currentColor">0</text><text x="295" y="12" font-size="10" text-anchor="end" fill="currentColor">199</text>';
 svg+='<polyline points="'+all.map((v,i)=>x(v)+','+(31+i*dy)).join(' ')+'" fill="none" stroke="var(--blue)" stroke-width="2"/>'+all.map((v,i)=>'<circle cx="'+x(v)+'" cy="'+(31+i*dy)+'" r="4" fill="'+(i===all.length-1?'var(--orange)':'var(--surface)')+'" stroke="currentColor"/><text x="'+x(v)+'" y="'+(43+i*dy)+'" font-size="10" text-anchor="middle" fill="currentColor">'+v+'</text>').join('')+'</svg>';
 return {html:svg+chips('Pending cylinders',s.pending),metrics:metric('Head',s.head)+metric('Total distance',s.distance)+metric('Served',s.served.length+' / '+s.req.length)};
}
const simulations=[
 {id:'addressing-modes',title:'Instruction addressing modes',track:'CS',icon:'↗',accent:'blue',descr:'Calculate operand vs effective address.',intro:'Compare immediate, direct, indirect, indexed and PC-relative modes in a tiny byte-addressed teaching model.',controls:()=>select('hw-ad-mode','Addressing mode',Object.entries(modes))+field('hw-ad-x','Instruction field',12,0,255)+field('hw-ad-r','Index register',30,0,255)+field('hw-ad-pc','PC after fetch',50,0,255),build:g=>addressSteps(g('hw-ad-mode'),g('hw-ad-x'),g('hw-ad-r'),g('hw-ad-pc')),draw:addressDraw,learn:'The instruction field may be a value, an address, a pointer, or an offset.'},
 {id:'control-microsteps',title:'Control unit micro-operations',track:'CS',icon:'⇄',accent:'orange',descr:'Trace one ADD instruction through registers.',intro:'Follow a simplified accumulator datapath and register-transfer sequence.',controls:()=>field('hw-ct-ac','Accumulator before ADD',7,0,255)+field('hw-ct-memory','Memory word 8',21,0,255),build:g=>controlSteps(g('hw-ct-ac'),g('hw-ct-memory')),draw:controlDraw,learn:'The control unit coordinates movement between registers, memory and ALU.'},
 {id:'memory-chip-banks',title:'Memory chip organization',track:'CS',icon:'▦',accent:'purple',descr:'Construct words and decode banks.',intro:'Choose compatible power-of-two capacities and visualize parallel chips and address banks.',controls:()=>select('hw-me-total','Total words',[['16','16'],['32','32'],['64','64'],['128','128']])+select('hw-me-width','Word width (bits)',[['8','8'],['16','16'],['32','32']])+select('hw-me-chip','Words per chip',[['4','4'],['8','8'],['16','16'],['32','32']])+select('hw-me-cw','Chip width (bits)',[['4','4'],['8','8'],['16','16']])+field('hw-me-addr','Word address',11,0,127),build:g=>memorySteps(g('hw-me-total'),g('hw-me-width'),g('hw-me-chip'),g('hw-me-cw'),g('hw-me-addr')),draw:memoryDraw,learn:'Increase depth with banks and width with parallel chips.'},
 {id:'io-interrupt-dma',title:'Interrupt-driven I/O and DMA',track:'CS',icon:'↔',accent:'green',descr:'Distinguish CPU moves and interrupt counts.',intro:'Compare two explicitly declared event models rather than estimating machine speed.',controls:()=>select('hw-io-mode','Transfer model',[['interrupt','Interrupt per unit'],['dma','DMA with completion interrupt']])+field('hw-io-count','Units to transfer',8,1,16),build:g=>ioSteps(g('hw-io-mode'),g('hw-io-count')),draw:ioDraw,learn:'DMA transfers data through a controller, freeing CPU data-move instructions.'},
 {id:'disk-head-scheduling',title:'Disk head scheduling',track:'CS',icon:'↕',accent:'blue',descr:'Compare FCFS, SSTF and LOOK movement.',intro:'Replay a static queue of cylinder requests and measure successive head movements.',controls:()=>select('hw-di-mode','Policy',[['fcfs','FCFS'],['sstf','SSTF'],['look','LOOK']])+field('hw-di-head','Initial head cylinder',53,0,199)+input('hw-di-requests','Cylinder queue (0–199)','98,183,37,122,14,124,65,67')+select('hw-di-dir','Initial LOOK direction',[['up','Increasing'],['down','Decreasing']]),build:g=>diskSteps(g('hw-di-mode'),g('hw-di-head'),g('hw-di-requests'),g('hw-di-dir')),draw:diskDraw,learn:'Head movement depends on service order; LOOK reverses at its last request, not the physical disk end.'}
];
const source='Original bounded teaching example and GATE-style practice (not a PYQ). GATE 2027 CS syllabus: https://gate2027.iitm.ac.in/exam_papers_and_syllabus ; partial subtopic model.';
const record=(id,subject,topic,lab,title,intro,why,formula,algorithm,example,question,answer,trap)=>({id,paper:'CS',subject,topic,lab,title,intro,why,formula,algorithm,example,question:'Original GATE-style NAT: '+question,answer,trap,source});
const records=[
 record('cs-isa-address','cs-coa','isa','addressing-modes','CS · Instructions and effective addresses','An instruction consists of an operation and operand specification. An addressing mode defines how to obtain the operand from the specification. The effective address (EA) is the final data-memory address before reading its value.','Immediate mode embeds the value. Direct uses the field address, indirect reads a pointer first, indexed adds a register, relative adds the next PC. This small machine has unsigned 8-bit addresses and deterministic illustrative memory M[a]=(3a+7) mod 256.','Immediate operand=x; direct EA=x; indirect EA=M[x]; indexed EA=R+x; PC-relative EA=PC+x; memory operand=M[EA].','decode mode\nif immediate return field\ncalculate EA from field/register/memory\nvalidate address\nread memory at EA','x=12, R=30. Immediate value=12; direct M[12]=43; indirect EA=43 and operand=M[43]=136; indexed EA=42 and M[42]=133.','A direct addressing field is 12; M[12]=43. How many data-memory reads are needed to get the operand in memory-indirect mode?','2: read M[12] as the pointer, then M[43] as the operand. Instruction fetch is excluded.','Architectures may use signed PC-relative displacements and wrapping; this model uses unsigned offsets and rejects address overflow. EA is not always the value.'),
 record('cs-control-micro','cs-coa','control','control-microsteps','CS · Control unit and register transfer','The control unit orchestrates the fetch/decode/execute cycle. PC selects an instruction, MAR addresses memory, MDR holds transferred words, IR holds the instruction and AC is the accumulator.','Separate registers make each operation observable. A hardwired controller implements control sequencing with logic, while a microprogrammed controller stores a sequence of microinstructions. Both can realize the same logical register transfers. This is a fixed ADD example, not a timing-specific processor.','Fetch: MAR←PC; MDR←M[MAR]; PC←PC+1; IR←MDR. Execute ADD: MAR←IR.address; MDR←M[MAR]; AC←AC+MDR (mod 256).','fetch and increment PC\nlatch IR\ndecode ADD and its direct address\nread data word\nselect ALU add and write accumulator','AC=7, M[8]=21. Fetch ADD [8] from M[0]; PC becomes 1. Load operand 21 into MDR, then AC←28.','Starting AC=250 and M[8]=10, what unsigned eight-bit accumulator value is written by ADD?','4. 250+10=260; mod 256 is 4.','Micro-operations are conceptual; real controllers may overlap actions, use multi-cycle memory or pipeline instructions. This is not a complete hardwired or microprogram control design.'),
 record('cs-memory-banks','cs-coa','memory','memory-chip-banks','CS · Memory chip capacity and address decoding','An N×W memory stores N addressable words of W bits each. An m×w chip supplies m addresses and w data bits per address. Connect chips in parallel for word width and use separate selected banks for depth.','Each bank needs W/w chips to provide the full word width simultaneously. N/m banks provide the desired number of addresses. In a power-of-two organization, low log₂m address bits address all chips in a selected bank; remaining high bits select the bank.','banks=N/m; parallel chips=W/w; total chips=(N/m)(W/w); bank=⌊address/m⌋; offset=address mod m.','compute depth ratio and width ratio\narrange parallel chips per bank\nreplicate banks\nuse upper address bits for bank selection','16×8 memory from 4×4 chips needs 4 banks of 2 chips =8 total; address 11 (1011₂) selects bank 2 (10₂) and offset 3 (11₂).','64×16-word memory is built with 8×8 chips. How many chips are required?','16: 64/8=8 banks; 16/8=2 chips per bank; 8×2=16.','Bits and words are different units. This model assumes divisibility and power-of-two depths, ideal bank selection and no partial chips; cache hierarchy timings are separate.'),
 record('cs-io-dma','cs-coa','io','io-interrupt-dma','CS · Interrupt-driven I/O versus DMA','A peripheral often operates asynchronously from the CPU. Interrupt-driven I/O signals service events; DMA lets a controller transfer data between device and memory without requiring per-unit CPU move instructions.','In this model, interrupt-driven transfer raises one interrupt and one CPU move per unit. DMA requires one programming event, performs transfers autonomously and signals one completion interrupt. These are event assumptions, not universal cycle counts. DMA still uses memory bandwidth and may contend for the bus.','For N units under the declared model: interrupt-driven IRQ=N, CPU moves=N; DMA setup=1, IRQ=1, CPU moves=0.','interrupt method: for each ready unit, interrupt and move data\nDMA: program controller once; transfer N units; raise completion interrupt','For 8 units, interrupt-driven transfer has 8 service interrupts and 8 CPU moves. DMA has 1 setup, 8 controller transfers and 1 completion interrupt.','For 12 units with exactly one completion interrupt using DMA, how many fewer IRQ events occur than per-unit interrupt I/O?','11: twelve per-unit interrupts minus one completion interrupt.','Interrupt-driven interfaces may batch data; DMA modes and real interrupt overhead vary. No claim of bus-cycle savings or zero CPU workload in this model.'),
 record('cs-os-disk','cs-os','io-scheduling','disk-head-scheduling','CS · Disk scheduling and seek distance','Disk scheduling chooses an order for pending cylinder requests. FCFS preserves arrival order, SSTF chooses the nearest request and LOOK sweeps in one direction, reversing at the last request rather than the disk boundary.','If head position is h and next cylinder is c, the movement is |h−c|. Sum movements for the whole service path. SSTF minimizes the immediate move only; LOOK trades directional order for fewer reversals. Neither guarantees globally optimal distance under every workload.','Movement = Σ |hᵢ−hᵢ₋₁|; SSTF chooses minimum |c−h|; LOOK reverses only when no request remains ahead.','while queue nonempty:\n  choose next by FCFS, SSTF or LOOK\n  distance += |next−head|\n  head=next; remove one request','Head 50; queue 60,40,40: FCFS total |60−50|+|40−60|+0=30. SSTF with lower-cylinder ties serves 40,40,60 for 10+0+20=30. LOOK moving down gives same order.','Head 53, FCFS queue 65,67,37. What is total head movement in cylinders?','44: |65−53|=12, |67−65|=2, |37−67|=30, sum 44.','LOOK differs from SCAN (which travels to a boundary before reversing). Only static requests, cylinder movement, and declared SSTF tie-break are modelled; seek time, rotational latency and SSD behavior differ.')
];
function detail(lab,s){
 let rows=lab==='addressing-modes'?[['Mode',modes[s.mode]],['EA',s.ea??'—'],['Operand',s.operand??'—']]:lab==='control-microsteps'?[['Micro-operation',s.operation],['PC',s.PC],['MAR',s.MAR??'—'],['MDR',s.MDR??'—'],['IR',s.IR??'—'],['AC',s.AC]]:lab==='memory-chip-banks'?[['Address',s.addr],['Banks',s.stage>=2?s.banks:'Pending'],['Chips',s.stage>=2?s.chips:'Pending'],['Bank/offset',s.stage===3?s.bank+' / '+s.offset:'Pending']]:lab==='io-interrupt-dma'?[['Stage',s.stage],['Transferred',s.bytes],['CPU moves',s.cpuTransfers],['Interrupts',s.interrupts]]:[['Head',s.head],['Last movement',s.lastMove],['Total movement',s.distance],['Pending',s.pending.join(', ')||'None']];
 return {reason:s.message,rows};
}
function prediction(lab,s,next){
 if(!next)return null;let prompt,value;
 if(lab==='addressing-modes'){if(next.operand!==null){prompt='What is the operand value obtained next?';value=next.operand;}else{prompt='What effective address is calculated next?';value=next.ea;}}
 else if(lab==='control-microsteps'){const f=next.operation.startsWith('MAR')?'MAR':next.operation.startsWith('AC')?'AC':next.operation.includes('PC ←')?'PC':next.operation==='IR ← MDR'?'IR':'MDR';if(typeof next[f]!=='number')return {prompt:'Which instruction text is latched next? Enter ADD [8].',answer:next[f],why:next.message};prompt='What value will be in '+f+' after the next operation?';value=next[f];}
 else if(lab==='memory-chip-banks'){if(next.stage===1){prompt='How many chips must work in parallel per bank?';value=next.parallel;}else if(next.stage===2){prompt='What is the total chip count?';value=next.chips;}else{prompt='Which bank does this word address select (zero based)?';value=next.bank;}}
 else if(lab==='io-interrupt-dma'){prompt='How many total interrupts will have occurred after the next step?';value=next.interrupts;}
 else if(lab==='disk-head-scheduling'){prompt='Which cylinder will be served next under the chosen policy?';value=next.head;}
 else return null;
 return {prompt,answer:String(value),numeric:value,why:next.message};
}
window.GD_VISUAL_CS_HARDWARE={simulations,records,detail,prediction,engines:{addressSteps,controlSteps,memorySteps,ioSteps,diskSteps}};
})();
