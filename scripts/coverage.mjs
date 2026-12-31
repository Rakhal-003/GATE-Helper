// GD-106: regenerate with node scripts/coverage.mjs, or verify using --check.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'

const root = new URL('../', import.meta.url)
const text = file => readFileSync(new URL(file,root),'utf8')
const window = {}
for(const file of ['syllabus','questions']){
  runInNewContext(text('dist/data/'+file+'.js'),{window})
}
const subjects = window.SYLLABUS
const questions = window.QUESTIONS.filter(q=>!q.retired)

// These are editorial links to specific concepts, not a keyword search.
// Node labels are checked against the actual subject diagram. An overview
// such as "Calculus" does not count as a diagram of the mean value theorem.
const diagramNodes = {
  'cs-math':{logic:'Discrete logic', 'graph-theory':'Graphs/counting', combinatorics:'Graphs/counting',prob:'Probability'},
  'cs-dl':{boolean:'Boolean expression', kmap:'K-map', comb:'Gate circuit'},
  'cs-coa':{pipeline:'Fetch'},
  'cs-ds':{arrays:'Array',stacks:'Stack/queue',linked:'Linked list',trees:'Tree',heap:'Heap',graphs:'Graph'},
  'cs-alg':{complexity:'Complexity target'},
  'cs-toc':{regex:'Regex',cfg:'Pushdown automata',tm:'Turing machine'},
  'cs-compiler':{lex:'Lexical tokens',parse:'Parse tree',sdt:'Semantic attributes',icg:'IR',localopt:'Optimized IR'},
  'cs-os':{memory:'Page table'},
  'cs-db':{er:'ER model',rel:'Relations',sql:'SQL query',storage:'Indexes'},
  'cs-cn':{layering:'Physical medium',mac:'Link: Ethernet',ipv4:'Network: IPv4',tcp:'Transport: TCP','dns-http':'Application: DNS/HTTP'},
  'da-prob':{clt:'Confidence interval/test',tests:'Confidence interval/test'},
  'da-la':{spaces:'Column space',matrices:'Matrix map',special:'Projection',svd:'SVD'},
  'da-opt':{limits:'Derivative',extrema:'Candidate points',optimize:'Optimal value'},
  'da-ds':{python:'Python',search:'Search',sort:'Sort',dc:'Sort',traversal:'Graph traversal'},
  'da-db':{warehouse:'Fact table',hierarchies:'OLAP rollup'},
  'da-ml':{validation:'Validate'},
  'da-ai':{independence:'Wet grass'}
}
// Use the runtime catalogue, whose exact paper/subject/topic mappings are regression tested.
for(const name of ['visual-pilot','visual-legacy-content','visual-cs','visual-da','visual-extra','visual-surface','visual-cs-foundations','visual-cs-algorithms','visual-da-foundations','visual-ga','visual-cs-hardware','visual-da-intelligence','visual-cs-systems','visuals']){
  runInNewContext(text('dist/js/'+name+'.js'),{window})
}
const {records,simulations}=window.GD_VISUAL
const simulators=new Map(simulations.map(s=>[s.id,s.title]))
const labLinks={}
for(const record of records){
  assert(simulators.has(record.lab),'Unknown simulator '+record.lab)
  const key=record.subject+'/'+record.topic
  const links=labLinks[record.lab] ||= []
  if(!links.includes(key))links.push(key)
}
assert.deepEqual([...simulators.keys()].sort(),Object.keys(labLinks).sort(),'Review simulator mappings')
const topics = new Map()
for(const s of subjects){
  for(const t of s.topics){
    const key=s.id+'/'+t.id
    assert(!topics.has(key),'Duplicate topic '+key)
    const note=s.notes.some(n=>n.title===t.title && n.body?.trim())
    topics.set(key,{key,s,t,note,diagram:null,labs:[],count:0})
  }
}
for(const [subject,links] of Object.entries(diagramNodes)){
  for(const [topic,label] of Object.entries(links)){
    const row=topics.get(subject+'/'+topic)
    assert(row?.s.diagram.nodes.some(n=>(n.label||n)===label),'Review '+subject+'/'+topic+' and '+label)
    row.diagram=label
  }
}
for(const [simulation,keys] of Object.entries(labLinks)){
  for(const key of keys){
    assert(topics.has(key),'Review simulator topic '+key)
    topics.get(key).labs.push(simulators.get(simulation))
  }
}
const ids=new Set()
for(const q of questions){
  assert(!ids.has(q.id),'Duplicate question '+q.id)
  ids.add(q.id)
  const row=topics.get(q.subject+'/'+q.topicId)
  assert(row,'Missing topic for '+q.id)
  row.count++
}
const rows=[...topics.values()]
const count=fn=>rows.filter(fn).length
const safe=s=>String(s).replaceAll('|','&#124;').replaceAll('\n',' ')
const report=[
  '# GD-106 · Study coverage',
  '',
  'Across '+subjects.length+' subjects, '+count(r=>r.note)+' of '+rows.length+' topic rows have notes, '+count(r=>r.diagram)+' have a linked diagram node, '+count(r=>r.labs.length)+' have a Visual Lab activity and '+count(r=>r.count)+' have practice items. **'+count(r=>!r.count)+' rows have no practice questions.**',
  '',
  'Open Study Library (#library) for the named subject and its diagram. Diagram cells identify a related node in the subject overview, not a dedicated illustration. A lab covers at least one concept in its row. For example, Graph traversal covers BFS and DFS, and the separate Dijkstra lab covers nonnegative weighted paths. A dash means no mapped resource of that kind. Practice counts include variants and do not establish quality or exam frequency.',
  '',
  'The generator matches each note by title and nonempty body, and all '+questions.length+' questions by subject and topic ID. Shared topics have separate CS and DA entries. Diagram links are curated in [the generator](../../scripts/coverage.mjs); simulation links come from the runtime catalogue. See [local issue drafts](ISSUES.md) for missing resources. No per-topic marks were supplied.',
  '',
  'From the project root, run `node scripts/coverage.mjs` to regenerate both documents or `node scripts/coverage.mjs --check` to detect drift.'
]
const tickets=[
  '# GD-106 · Local issue drafts',
  '',
  'Each row with an unmapped resource has its own draft. These have not been posted externally. No verified topic-level marks are present in the supplied dataset. Prioritize only after attaching a source, paper, year range and classification method. Question counts here describe this app only.',
  '',
  'For each draft, check the topic against the syllabus before assigning work. For a missing note add a worked example. For a diagram add a labelled concept and text equivalent. For a lab add a deterministic example with reset and playback or explain why it is unsuitable. For a practice gap add an original question with an independently checked answer and explanation. Update mappings, run the generator and check the relevant view.',
  '',
  '[Return to coverage](README.md)'
]
for(const s of subjects){
  report.push('', '## '+s.title+' ('+s.id+')','', 'Subject diagram — '+s.diagram.title,'',
    '| Topic | Note | Diagram node | Visual Lab | Questions | Draft |',
    '| --- | --- | --- | --- | ---: | --- |')
  for(const r of rows.filter(r=>r.s===s)){
    const gaps=[]
    if(!r.note)gaps.push('note')
    if(!r.diagram)gaps.push('diagram')
    if(!r.labs.length)gaps.push('simulator')
    if(!r.count)gaps.push('questions')
    const id=r.key.replace('/','-')
    const draft=gaps.length?'[Open](ISSUES.md#'+id+')':'—'
    report.push('| '+[r.t.title,r.note?'Yes':'—',r.diagram||'—',r.labs.join(', ')||'—',r.count,draft].map(safe).join(' | ')+' |')
    if(gaps.length)tickets.push('','## '+id,'','**'+s.title+' · '+r.t.title+'**','','Review missing '+gaps.join(', ')+'. Existing practice items — '+r.count+'. Use the key `'+r.key+'`.')
  }
}
const dir=new URL('docs/coverage/',root)
const check=process.argv.includes('--check')
if(!check)mkdirSync(dir,{recursive:true})
for(const [name,lines] of [['README.md',report],['ISSUES.md',tickets]]){
  const path=new URL(name,dir),body=lines.join('\n')+'\n'
  if(check)assert(text(path.href).replace(/\r\n/g,'\n')===body,'Stale '+name+'. Run node scripts/coverage.mjs')
  else writeFileSync(path,body)
}
console.log(report[2],tickets.filter(line=>line.startsWith('## ')).length+' draft issues.')
