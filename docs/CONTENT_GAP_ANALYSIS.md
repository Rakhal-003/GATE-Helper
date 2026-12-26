# Study Library gap analysis

[Register](MASTER_SYLLABUS.md) · [Review procedure](CONTENT_VERIFICATION.md)

## Findings at bd8baa8

Of 152 placements, **27 have no exact question match**. 28 return at least one Coding Studio link. 152 have nonempty summaries. 18 subjects have a diagram with nodes. A subject diagram does not establish that each topic has a useful illustration.

The scan joined dist/data/questions.js to dist/data/syllabus.js on subject and topicId and called studioLinks(subject ID, topic title) from dist/data/teaching.js with both lesson collections loaded. Question counts measure tagging only. A link can be tangential. No counts here measure correctness, depth, accessibility or mastery.

## First review queue

1. Check each zero against existing question prompts and tags. Correct a demonstrable mapping error first. Otherwise write an original exercise with reasoning and have a second reviewer solve it.
2. Audit combined titles for hidden omissions. For cs-dl/kmap verify a full tabular minimization alongside a wraparound map. For da-prob/tests distinguish when to choose each test. For ga/spatial include a fold, cut and unfold prediction with a textual equivalent.
3. Pilot cs-math/prob and da-prob/prob separately using the [lesson standard](LESSON_STANDARD.md). Check the graph traversal pair next against actual Studio traces.
4. Audit illustrations against the [visual catalog](VISUALIZATION_CATALOG.md). Record “unreviewed” until someone opens the lesson. A missing code link for a grammar lesson is acceptable.

| Subject ID | Topics | Zero exact matches | Topics with Studio links | IDs to check for question coverage |
|---|---:|---:|---:|---|
| cs-math | 15 | 6 | 0 | orders, limits, extrema, mvt, rv, stats |
| cs-dl | 5 | 0 | 0 | — |
| cs-coa | 7 | 1 | 0 | control |
| cs-ds | 9 | 0 | 9 | — |
| cs-alg | 9 | 1 | 9 | dc |
| cs-toc | 6 | 1 | 0 | pumping |
| cs-compiler | 7 | 1 | 0 | sdt |
| cs-os | 8 | 1 | 0 | syscall |
| cs-db | 7 | 1 | 0 | er |
| cs-cn | 8 | 1 | 0 | mac |
| da-prob | 10 | 3 | 0 | condmom, extra-dist, tests |
| da-la | 8 | 0 | 0 | — |
| da-opt | 5 | 0 | 0 | — |
| da-ds | 10 | 3 | 10 | linked, dc, graph-basic |
| da-db | 8 | 2 | 0 | er, storage |
| da-ml | 13 | 5 | 0 | knn, bayes, lda, svm, hierarchical |
| da-ai | 7 | 0 | 0 | — |
| ga | 10 | 1 | 0 | reading |

## Topic evidence

A dash means the current resolver returns no Studio lesson. For a content review record the missing explanation, example or visual separately in the review log.

| ID | Exact questions | Studio lesson IDs |
|---|---:|---|
| cs-math/logic | 1 | — |
| cs-math/sets | 2 | — |
| cs-math/orders | 0 | — |
| cs-math/groups | 1 | — |
| cs-math/graph-theory | 2 | — |
| cs-math/combinatorics | 8 | — |
| cs-math/recurrences | 1 | — |
| cs-math/matrices | 7 | — |
| cs-math/eigen | 1 | — |
| cs-math/limits | 0 | — |
| cs-math/extrema | 0 | — |
| cs-math/mvt | 0 | — |
| cs-math/prob | 2 | — |
| cs-math/rv | 0 | — |
| cs-math/stats | 0 | — |
| cs-dl/boolean | 2 | — |
| cs-dl/kmap | 1 | — |
| cs-dl/comb | 9 | — |
| cs-dl/seq | 2 | — |
| cs-dl/numbers | 11 | — |
| cs-coa/isa | 2 | — |
| cs-coa/alu | 1 | — |
| cs-coa/control | 0 | — |
| cs-coa/memory | 1 | — |
| cs-coa/cache | 11 | — |
| cs-coa/io | 1 | — |
| cs-coa/pipeline | 8 | — |
| cs-ds/c | 2 | swapstruct, bits, transpose, sum |
| cs-ds/recursion | 1 | factorial, calltree, hanoi, predict, gcd |
| cs-ds/arrays | 8 | sum, prefix, kadane, transpose |
| cs-ds/stacks | 2 | stack, queue |
| cs-ds/linked | 1 | listops |
| cs-ds/trees | 8 | traversals, bst |
| cs-ds/bst | 1 | bst |
| cs-ds/heap | 1 | heap |
| cs-ds/graphs | 1 | bfs, dfs |
| cs-alg/search | 1 | linear, binary |
| cs-alg/sort | 8 | bubble, selection, insertion |
| cs-alg/hash | 1 | chains, probing |
| cs-alg/dc | 0 | quick, merge |
| cs-alg/complexity | 9 | linear, binary, merge |
| cs-alg/greedy | 1 | kruskal, prim |
| cs-alg/dp | 2 | fib, knapsack, coins, lis, lcs, matrixchain |
| cs-alg/traversal | 1 | bfs, dfs, dijkstra |
| cs-alg/mst | 1 | kruskal, prim |
| cs-toc/regex | 10 | — |
| cs-toc/regular | 10 | — |
| cs-toc/cfg | 3 | — |
| cs-toc/pumping | 0 | — |
| cs-toc/cfl | 1 | — |
| cs-toc/tm | 1 | — |
| cs-compiler/lex | 2 | — |
| cs-compiler/parse | 11 | — |
| cs-compiler/sdt | 0 | — |
| cs-compiler/runtime | 1 | — |
| cs-compiler/icg | 8 | — |
| cs-compiler/localopt | 2 | — |
| cs-compiler/dataflow | 1 | — |
| cs-os/syscall | 0 | — |
| cs-os/process | 2 | — |
| cs-os/sync | 1 | — |
| cs-os/deadlock | 1 | — |
| cs-os/cpu | 8 | — |
| cs-os/io-scheduling | 1 | — |
| cs-os/memory | 10 | — |
| cs-os/files | 1 | — |
| cs-db/er | 0 | — |
| cs-db/rel | 10 | — |
| cs-db/sql | 2 | — |
| cs-db/normal | 2 | — |
| cs-db/storage | 7 | — |
| cs-db/btrees | 1 | — |
| cs-db/transactions | 2 | — |
| cs-cn/layering | 1 | — |
| cs-cn/switching | 9 | — |
| cs-cn/errors | 2 | — |
| cs-cn/mac | 0 | — |
| cs-cn/routing | 2 | — |
| cs-cn/ipv4 | 7 | — |
| cs-cn/tcp | 2 | — |
| cs-cn/dns-http | 1 | — |
| da-prob/count | 1 | — |
| da-prob/prob | 2 | — |
| da-prob/joint | 1 | — |
| da-prob/condmom | 0 | — |
| da-prob/stats | 8 | — |
| da-prob/rv | 10 | — |
| da-prob/pmf-pdf | 1 | — |
| da-prob/extra-dist | 0 | — |
| da-prob/clt | 1 | — |
| da-prob/tests | 0 | — |
| da-la/spaces | 9 | — |
| da-la/dependence | 2 | — |
| da-la/matrices | 7 | — |
| da-la/eigen | 2 | — |
| da-la/special | 1 | — |
| da-la/quadratic | 1 | — |
| da-la/gaussian | 1 | — |
| da-la/svd | 1 | — |
| da-opt/functions | 2 | — |
| da-opt/limits | 7 | — |
| da-opt/extrema | 2 | — |
| da-opt/taylor | 2 | — |
| da-opt/optimize | 11 | — |
| da-ds/python | 11 | sum, linear, fib |
| da-ds/stacks | 1 | stack, queue |
| da-ds/linked | 0 | listops |
| da-ds/trees | 1 | traversals, bst |
| da-ds/hash | 2 | chains, probing |
| da-ds/search | 7 | linear, binary |
| da-ds/sort | 1 | bubble, selection, insertion |
| da-ds/dc | 0 | quick, merge |
| da-ds/graph-basic | 0 | bfs, dfs |
| da-ds/traversal | 1 | bfs, dfs, dijkstra |
| da-db/er | 0 | — |
| da-db/rel | 1 | — |
| da-db/sql | 2 | — |
| da-db/normal | 2 | — |
| da-db/storage | 0 | — |
| da-db/types | 10 | — |
| da-db/warehouse | 8 | — |
| da-db/hierarchies | 1 | — |
| da-ml/supervised | 1 | — |
| da-ml/linear | 9 | — |
| da-ml/logistic | 1 | — |
| da-ml/knn | 0 | — |
| da-ml/bayes | 0 | — |
| da-ml/lda | 0 | — |
| da-ml/svm | 0 | — |
| da-ml/trees | 2 | — |
| da-ml/validation | 8 | — |
| da-ml/nets | 1 | — |
| da-ml/kmeans | 2 | — |
| da-ml/hierarchical | 0 | — |
| da-ml/pca | 1 | — |
| da-ai/uninformed | 10 | — |
| da-ai/informed | 8 | — |
| da-ai/adversarial | 1 | — |
| da-ai/logic | 2 | — |
| da-ai/independence | 2 | — |
| da-ai/elimination | 1 | — |
| da-ai/sampling | 1 | — |
| ga/grammar | 1 | — |
| ga/vocabulary | 1 | — |
| ga/reading | 0 | — |
| ga/interpret | 1 | — |
| ga/numbers | 15 | — |
| ga/counting | 1 | — |
| ga/geometry | 1 | — |
| ga/statistics | 1 | — |
| ga/reasoning | 3 | — |
| ga/spatial | 6 | — |
