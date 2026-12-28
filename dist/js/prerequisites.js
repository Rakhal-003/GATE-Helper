/* Exact syllabus graph. Suggested foundations for learning, not official GATE requirements.
   Keys and references are paper-specific topic IDs; no text-based matching. */
(() => {
  "use strict";
  const groups = {
    "cs-math": {
      logic: [], sets: [], orders: ["sets"], groups: ["sets"],
      "graph-theory": ["sets"], combinatorics: ["sets"], recurrences: ["combinatorics"],
      matrices: [], eigen: ["matrices"], limits: [], extrema: ["limits"], mvt: ["limits"],
      prob: ["sets","combinatorics"], rv: ["prob"], stats: []
    },
    "cs-dl": {
      boolean: ["cs-math/logic"], kmap: ["boolean"], comb: ["boolean","kmap","numbers"],
      seq: ["comb"], numbers: []
    },
    "cs-coa": {
      isa: ["cs-dl/numbers"], alu: ["cs-dl/comb","cs-dl/numbers"],
      control: ["isa","cs-dl/seq"], memory: ["isa","cs-dl/numbers"], cache: ["memory"],
      io: ["isa","memory"], pipeline: ["isa","control"]
    },
    "cs-ds": {
      c: [], recursion: ["c"], arrays: ["c"], stacks: ["arrays"], linked: ["c"],
      trees: ["linked"], bst: ["trees"], heap: ["trees","arrays"],
      graphs: ["arrays","cs-math/graph-theory"]
    },
    "cs-alg": {
      search: ["cs-ds/arrays","complexity"], sort: ["cs-ds/arrays","complexity"],
      hash: ["cs-ds/arrays","cs-ds/linked"], dc: ["cs-ds/recursion","complexity","sort"],
      complexity: ["cs-ds/c","cs-math/recurrences"], greedy: ["complexity"],
      dp: ["complexity","cs-ds/recursion"], traversal: ["cs-ds/graphs","cs-ds/stacks","cs-ds/heap"],
      mst: ["traversal","greedy"]
    },
    "cs-toc": {
      regex: ["cs-math/sets"], regular: ["regex"], cfg: ["regex","cs-ds/stacks"],
      pumping: ["regular","cfg"], cfl: ["cfg"], tm: ["cfg"]
    },
    "cs-compiler": {
      lex: ["cs-toc/regex"], parse: ["lex","cs-toc/cfg"], sdt: ["parse"],
      runtime: ["cs-ds/c","cs-ds/stacks","cs-coa/memory"], icg: ["sdt"],
      localopt: ["icg"], dataflow: ["localopt","cs-alg/traversal"]
    },
    "cs-os": {
      syscall: ["cs-coa/isa","cs-ds/c"], process: ["syscall"], sync: ["process"],
      deadlock: ["sync"], cpu: ["process"], "io-scheduling": ["cs-coa/io","process"],
      memory: ["cs-coa/memory","process"], files: ["io-scheduling","syscall"]
    },
    "cs-db": {
      er: [], rel: ["er","cs-math/sets","cs-math/logic"], sql: ["rel"], normal: ["rel"],
      storage: ["rel","cs-coa/memory"], btrees: ["storage","cs-ds/trees"],
      transactions: ["sql","cs-os/sync"]
    },
    "cs-cn": {
      layering: [], switching: ["layering"], errors: ["layering","cs-dl/numbers"],
      mac: ["layering","errors"], routing: ["switching","cs-alg/traversal"],
      ipv4: ["layering","cs-dl/numbers"], tcp: ["ipv4","switching"], "dns-http": ["tcp"]
    },
    "da-prob": {
      count: [], prob: ["count"], joint: ["prob","pmf-pdf"], condmom: ["joint","rv"],
      stats: [], rv: ["prob"], "pmf-pdf": ["rv"], "extra-dist": ["pmf-pdf"],
      clt: ["rv","stats"], tests: ["clt","extra-dist"]
    },
    "da-la": {
      spaces: [], dependence: ["spaces"], matrices: ["spaces"], eigen: ["matrices","dependence"],
      special: ["matrices","spaces"], quadratic: ["matrices"], gaussian: ["matrices"],
      svd: ["eigen","special"]
    },
    "da-opt": {
      functions: [], limits: ["functions"], extrema: ["limits"],
      taylor: ["limits"], optimize: ["extrema"]
    },
    "da-ds": {
      python: [], stacks: ["python"], linked: ["python"], trees: ["linked"],
      hash: ["python"], search: ["python"], sort: ["python"],
      dc: ["sort","python"], "graph-basic": ["python"], traversal: ["graph-basic","stacks"]
    },
    "da-db": {
      er: [], rel: ["er"], sql: ["rel"], normal: ["rel"], storage: ["rel","da-ds/trees"],
      types: ["da-prob/stats","da-ds/python"], warehouse: ["sql","types"],
      hierarchies: ["warehouse"]
    },
    "da-ml": {
      supervised: ["da-prob/stats","da-ds/python"], linear: ["supervised","da-la/matrices","da-opt/optimize"],
      logistic: ["supervised","da-prob/prob","da-opt/optimize"],
      knn: ["supervised","da-la/spaces"], bayes: ["supervised","da-prob/prob","da-prob/joint"],
      lda: ["supervised","da-prob/condmom","da-la/matrices"],
      svm: ["supervised","da-la/spaces","da-opt/optimize"],
      trees: ["supervised","da-prob/prob"], validation: ["supervised","da-prob/stats"],
      nets: ["supervised","da-la/matrices","da-opt/limits"],
      kmeans: ["da-la/spaces","da-prob/stats"], hierarchical: ["da-la/spaces","da-prob/stats"],
      pca: ["da-la/eigen","da-la/svd","da-prob/condmom"]
    },
    "da-ai": {
      uninformed: ["da-ds/traversal"], informed: ["uninformed"],
      adversarial: ["uninformed","da-ds/trees"], logic: [],
      independence: ["da-prob/joint"], elimination: ["independence"], sampling: ["independence","da-prob/rv"]
    },
    "ga": {
      grammar: [], vocabulary: [], reading: ["grammar","vocabulary"], interpret: ["numbers"],
      numbers: [], counting: ["numbers"], geometry: ["numbers"],
      statistics: ["numbers","counting"], reasoning: [], spatial: ["geometry"]
    }
  };
  const graph=Object.freeze(Object.fromEntries(Object.entries(groups).flatMap(([s,topics])=>Object.entries(topics).map(([t,refs])=>[s+'/'+t,Object.freeze(refs.map(r=>r.includes('/')?r:s+'/'+r))]))));
  // Additional explicit links within a topic where one deep lesson builds on another.
  const concepts=Object.freeze({
    "cs-math/logic/first-order-logic": "cs-math/logic/propositional-logic",
    "cs-math/sets/relations": "cs-math/sets/sets",
    "cs-math/sets/functions": "cs-math/sets/relations",
    "cs-math/orders/lattices": "cs-math/orders/partial-orders",
    "cs-math/groups/groups": "cs-math/groups/monoids",
    "cs-math/recurrences/generating-functions": "cs-math/recurrences/recurrence-relations",
    "cs-math/matrices/system-of-linear-equations": "cs-math/matrices/matrices-and-determinants",
    "da-ai/logic/predicate-logic": "da-ai/logic/propositional-logic",
    "da-prob/count/independent-and-mutually-exclusive-events": "da-prob/count/probability-axioms-sample-space-and-events",
    "da-prob/pmf-pdf/conditional-pdf": "da-prob/pmf-pdf/pmf-pdf-and-cdf",
    "da-prob/clt/confidence-intervals": "da-prob/clt/central-limit-theorem",
    "da-la/dependence/rank-and-nullity": "da-la/dependence/linear-dependence-and-independence",
    "da-la/special/projection-matrix": "da-la/special/projections",
    "da-la/special/idempotent-matrix": "da-la/special/projection-matrix",
    "da-la/matrices/systems-of-linear-equations-and-solutions": "da-la/matrices/matrices"
  });
  // Course links target the exact first chapter of an earlier course, not a title match.
  const courses=Object.freeze({
    "cs-coa/memory/memory-hierarchy-and-performance":"cs-coa/memory/memory-interfacing",
    "cs-coa/io/interrupts-and-dma":"cs-coa/io/i-o-interface",
    "cs-coa/pipeline/pipeline-hazards":"cs-coa/pipeline/instruction-pipelining",
    "cs-os/memory/virtual-memory":"cs-os/memory/memory-management",
    "cs-db/transactions/concurrency-control":"cs-db/transactions/transactions",
    "cs-toc/tm/undecidability":"cs-toc/tm/turing-machines",
    "da-ds/dc/mergesort":"da-ds/dc/divide-and-conquer",
    "da-ds/dc/quicksort":"da-ds/dc/divide-and-conquer",
    "da-ml/linear/multiple-linear-regression":"da-ml/linear/simple-linear-regression",
    "da-ml/linear/ridge-regression":"da-ml/linear/multiple-linear-regression",
    "da-ml/hierarchical/single-linkage-and-multiple-linkage":"da-ml/hierarchical/hierarchical-clustering-top-down-and-bottom-up",
    "da-ai/independence/conditional-independence-representation":"da-ai/independence/reasoning-under-uncertainty"
  });
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const topicInfo=id=>{
    const [subject,topic]=String(id).split('/');
    const s=(window.SYLLABUS||[]).find(x=>x.id===subject), t=s?.topics.find(x=>x.id===topic);
    return t?{subject,topic,title:t.title,paper:s.track,subjectTitle:s.title}:null;
  };
  const refs=(subject,topic)=> (graph[subject+'/'+topic]||[]).map(topicInfo).filter(Boolean);
  function conceptRefs(id){
    const [subject,topic]=id.split('/');
    const extra=(window.deepLessons||[]).find(l=>l.id===concepts[id]);
    return [...(extra?[{...topicInfo(subject+'/'+topic),concept:extra.id,title:extra.title}]:[]),...refs(subject,topic)];
  }
  function chapterRefs(lesson,index){
    const [subject,topic]=lesson.id.split('/');
    const info=topicInfo(subject+'/'+topic);
    const extra=index>0?{...info,course:lesson.id,chapter:index-1,title:lesson.chapters[index-1]?.title}:null;
    const prior=window.programmingTopicLessons?.(subject,topic)?.find(l=>l.id===courses[lesson.id]);
    const first=prior?{...info,course:prior.id,chapter:0,title:prior.chapters[0]?.title}:null;
    return [...(extra?[extra]:first?[first]:[]),...refs(subject,topic)];
  }
  function markup(items){
    if(!items.length)return '';
    return '<div class="learning-prerequisites"><p><strong>Suggested prerequisites</strong></p><ul>'+items.map(r=>'<li><button type="button" class="study-action" data-prereq-subject="'+esc(r.subject)+'" data-prereq-topic="'+esc(r.topic)+'"'+(r.concept?' data-prereq-concept="'+esc(r.concept)+'"':'')+(r.course?' data-prereq-course="'+esc(r.course)+'" data-prereq-chapter="'+r.chapter+'"':'')+'>'+esc(r.title)+' <small>· '+esc(r.subjectTitle)+'</small></button></li>').join('')+'</ul></div>';
  }
  function go({subject,topic,concept,course,chapter}){
    const target=topicInfo(subject+'/'+topic);
    if(!target||!window.GD)return false;
    const gd=window.GD;
    gd.openTopic=topic;gd.openConcept=concept||null;
    gd.openChapter=course?{course,index:Number(chapter)}:null;
    gd.state.subject=subject;gd.state.track=target.paper==='GA'?'All':target.paper;
    gd.save();gd.navigate('library');return true;
  }
  function bind(root){
    root.querySelectorAll('[data-prereq-subject]').forEach(b=>{
      b.onclick=()=>go({subject:b.dataset.prereqSubject,topic:b.dataset.prereqTopic,concept:b.dataset.prereqConcept,course:b.dataset.prereqCourse,chapter:b.dataset.prereqChapter});
    });
  }
  window.GD_PREREQUISITES={graph,concepts,courses,refs,conceptRefs,chapterRefs,markup,go,bind};
})();
