// GATE 2027 CS §5. Original explanations, exercises and executable examples.
// Source pointers are for further reading; not reproduced PYQs.
(() => {
const source='Official GATE 2027 CS syllabus §5; Cormen et al., Introduction to Algorithms (uploaded, 3rd ed., relevant chapters below); MIT OCW 6.006 Spring 2020';
const flow=(caption,...labels)=>({kind:'flow',labels,caption});
const bars=(caption,labels,values)=>({kind:'bars',labels,values,caption});
const code=(body,output,helpers='')=>({language:'C',source:'#include <stdio.h>\n'+helpers+'\nint main(void) {\n'+body+'\n    return 0;\n}\n',output:output+'\n'});
const sortPrint='    for(int i=0;i<5;i++) printf("%s%d",i?" ":"",a[i]);\n    puts("");';
const sortBody='    int a[]={5,2,4,1,3};\n';
const exam=(type,question,steps,answer,trap)=>({type:type+'-style',question,steps,answer,trap});
const ch=(title,explanation,steps,diagram,headers,rows,code,complexity,exam,practice)=>({title,explanation,steps,diagram,trace:{headers,rows},code,complexity,exam,practice});
const lessons=[];
const add=(parent,slug,title,ref,goal,prerequisites,studio,chapters)=>lessons.push({id:'cs-alg/'+parent+'/'+slug,title,source:source+' — '+ref,goal,prerequisites,studio,chapters});
add('search','searching','Searching: finding a key and proving it is absent','Ch. 2, 6.006 lectures on searching','Derive the search invariant, trace comparisons, respect sortedness and calculate complexity.',['Arrays and zero-based indices','Loops and bounds'],['linear','binary'],[
ch('Linear search',
['Imagine locating a particular roll number in a pile of unsorted answer sheets. There is no reliable way to discard an unchecked sheet, so visit every candidate until the first matching key is found. The algorithm also works with duplicates: deciding to stop at the first equal value returns its first occurrence, not every occurrence.',
'The invariant before checking a[i] is that no index less than i contained the target. If equality holds, i is the desired first index. Otherwise the invariant extends to i+1. When i reaches n, every position failed and −1 is a safe “not found” sentinel. An empty array naturally fails without a comparison.'],
['Initialize i to zero.','While i<n, compare a[i] with target. Return i if equal; otherwise increment i.','Return −1 only after the loop finishes.'],
flow('Sequential decisions: continue only after a failed comparison','i=0','Check i<n','Compare a[i]','Match → return i; else i++','Exhausted → −1'),
['i','a[i]','Target=4','Decision'],[['0','5','4','continue'],['1','2','4','continue'],['2','4','4','return 2']],
code('    int a[]={5,2,4,1,3}, target=4, pos=-1;\n    for(int i=0;i<5;i++) if(a[i]==target) { pos=i; break; }\n    printf("%d\\n",pos);','2'),
'Best Θ(1), worst Θ(n), successful average (n+1)/2 comparisons if each position equally likely, Θ(1) auxiliary space.',
exam('NAT','An unsorted array of 8 distinct elements is searched; the sought key is known absent. Count key equality comparisons.',['No element can be discarded without checking.','The loop visits indices 0 through 7, once each.','All 8 comparisons fail.'],'8','Do not count loop-bound comparisons unless the question asks for them.'),
[['Index of first 3 in [3,1,3]?','0.'],['Worst comparisons if n=0?','0.']]),
ch('Binary search',
['A sorted array is like a dictionary: comparing with its midpoint rules out half the remaining positions. This works only when the comparison order agrees with the array order. Keep inclusive bounds lo and hi. The target, if present and not yet found, lies within that interval.',
'On a failed comparison, exclude the midpoint itself. A smaller midpoint implies every earlier key is smaller too, so move lo to mid+1; the opposite case moves hi to mid−1. Use lo+(hi−lo)/2 to avoid overflow from adding two large nonnegative indices. Standard binary search may return any equal occurrence; lower bound uses a separate invariant.'],
['Set lo=0 and hi=n−1.','While lo≤hi, compute mid, compare with target, and return mid on equality.','Shrink the interval toward the only possible half; when empty, return −1.'],
flow('Eliminating sorted candidates','[1,3,5,7,9,11]','mid=2, value 5 < 9','lo=3, hi=5','mid=4, value 9 → found'),
['lo','hi','mid','Decision'],[['0','5','2','5<9; lo=3'],['3','5','4','9=9; return 4']],
code('    int a[]={1,3,5,7,9,11}, lo=0, hi=5, target=9, pos=-1;\n    while(lo<=hi){ int m=lo+(hi-lo)/2;\n        if(a[m]==target){pos=m;break;}\n        if(a[m]<target)lo=m+1; else hi=m-1;\n    }\n    printf("%d\\n",pos);','4'),
'Best Θ(1), worst Θ(log n) midpoint tests, iterative auxiliary Θ(1); recursive implementation uses Θ(log n) call frames.',
exam('NAT','What maximum number of midpoint tests can ordinary binary search make on 64 sorted distinct elements?',['At most 64 candidates remain initially.','The worst sequence of nonempty lengths is 64,32,16,8,4,2,1.','There are seven midpoint tests before success or an empty interval.'],'7','Log₂64=6 does not include the last one-element interval.'),
[['Can it search an unsorted list reliably?','No: the half elimination is invalid.'],['After lo=2, hi=8, mid=5, a[5]>key, what is hi?','4.']])
]);
add('sort','sorting','Sorting: algorithms, invariants and comparisons','Ch. 2, 6–8; 6.006 sorting lectures','Compare sorting methods using passes, invariants, stability, storage and worst-case cost.',['Arrays','Comparisons and swaps','Recursion for recursive sorts'],['bubble','selection','insertion','merge','quick','heap'],[
ch('Selection sort',
['Build a sorted prefix by repeatedly finding the minimum of the unsorted suffix. Unlike bubble sort, a full scan finds a single best candidate before making a swap. After pass i the first i+1 entries are the smallest entries in sorted order.',
'Selection sort is useful when writes are expensive: at most n−1 swaps, though it still compares Θ(n²) pairs. Its ordinary swapping implementation is not stable. For labeled keys [2a,2b,1], swapping the 1 with 2a yields [1,2b,2a], reversing equal keys.'],
['For i=0…n−2, initialize m=i.','Scan j=i+1…n−1 and update m if a[j]<a[m].','Swap a[i],a[m] to extend the sorted prefix.'],
flow('Choose one smallest element per pass','5 2 4 1 3','1 | 2 4 5 3','1 2 | 4 5 3','1 2 3 | 5 4','1 2 3 4 | 5'),
['Pass','Minimum','Array'],[['0','1','1 2 4 5 3'],['1','2','1 2 4 5 3'],['2','3','1 2 3 5 4'],['3','4','1 2 3 4 5']],
code(sortBody+'    for(int i=0;i<4;i++){int m=i;\n        for(int j=i+1;j<5;j++)if(a[j]<a[m])m=j;\n        if(m!=i){int t=a[i];a[i]=a[m];a[m]=t;}\n    }\n'+sortPrint,'1 2 3 4 5'),
'Θ(n²) comparisons in every case; n(n−1)/2 comparisons; O(n) swaps; Θ(1) extra space; normally unstable.',
exam('NAT','Count key comparisons for selection sort on 10 already sorted entries.',['The first scan has 9 comparisons, the next 8.','Continue to the final scan with 1 comparison.','9+8+…+1=10×9/2.'],'45','Sorted input does not shorten scans.'),
[['Maximum swaps on 5 entries?','4.'],['Stable with arbitrary swaps?','No.']]),
ch('Bubble sort',
['Adjacent inversions are out-of-order neighbors. A left-to-right pass swaps each adjacent pair whose left key is larger. Any large value bubbles toward the end because it is carried one position right at each comparison. At pass end the largest unsorted key is in final position.',
'After r passes the last r entries are settled. The next pass must stop before that suffix. Swapping only strict inversions preserves the order of equal keys, so the ordinary adjacent version is stable. With a changed flag the algorithm can stop after a swap-free pass.'],
['Set the right unsorted boundary to n−1.','Compare neighbors from index 0 up to the boundary; swap if left>right.','Shrink boundary by one; stop if no swap occurred.'],
flow('Passes settle a suffix','5 2 4 1 3','2 4 1 3 | 5','2 1 3 | 4 5','1 2 | 3 4 5'),
['First pass comparison','Action','Array'],[['5,2','swap','2 5 4 1 3'],['5,4','swap','2 4 5 1 3'],['5,1','swap','2 4 1 5 3'],['5,3','swap','2 4 1 3 5']],
code(sortBody+'    for(int end=4;end>0;end--){int changed=0;\n        for(int i=0;i<end;i++)if(a[i]>a[i+1]){int t=a[i];a[i]=a[i+1];a[i+1]=t;changed=1;}\n        if(!changed)break;\n    }\n'+sortPrint,'1 2 3 4 5'),
'Worst Θ(n²), early-exit best Θ(n), Θ(1) extra, adjacent swaps equal inversion count; stable with strict >.',
exam('NAT','How many swaps sort [4,1,3,2] by strict adjacent bubble sort?',['Inversions with 4: (4,1),(4,3),(4,2), three.','With 3, pair (3,2) is one more.','Each adjacent inversion swap reduces this count by exactly one.'],'4','Count swaps, not comparisons.'),
[['First pass on [3,1,2]?','[1,2,3].'],['Best comparison count with early exit, n=6 sorted?','5.']]),
ch('Insertion sort',
['Think of inserting a playing card into an already sorted hand. Save the next key before shifting larger prefix values right. The hole moves left until the target slot is found. A prefix is sorted at the start; insertion preserves every earlier value and extends it.',
'An already sorted prefix needs just one comparison to insert the next key; a reversed prefix shifts all previous values. Strictly greater-than shifts are stable because equal predecessors are not moved past the new key. In-place insertion is often effective for small or nearly sorted arrays.'],
['Start i=1 with a[0] as the sorted prefix.','Save key=a[i]; while j≥0 and a[j]>key, move a[j] one cell right.','Place key in the hole j+1 and advance i.'],
flow('One key enters the sorted prefix','5 | 2 4 1 3','2 5 | 4 1 3','2 4 5 | 1 3','1 2 4 5 | 3','1 2 3 4 5'),
['i','key','Sorted prefix'],[['1','2','2 5'],['2','4','2 4 5'],['3','1','1 2 4 5'],['4','3','1 2 3 4 5']],
code(sortBody+'    for(int i=1;i<5;i++){int k=a[i],j=i-1;\n        while(j>=0&&a[j]>k){a[j+1]=a[j];j--;}\n        a[j+1]=k;\n    }\n'+sortPrint,'1 2 3 4 5'),
'Best Θ(n), worst Θ(n²), Θ(1) extra; shifts equal inversion count; stable under strict >.',
exam('NAT','Count right shifts when insertion sorting [1,4,2,3].',['Insert 4: no smaller insertion position needed.','Insert 2: shift 4 once.','Insert 3: shift 4 once again; total 2.'],'2','Final key writes to holes are not right shifts.'),
[['Why save key before shifting?','A shift may overwrite its original cell.'],['Worst shifts on n reverse-sorted distinct keys?','n(n−1)/2.']]),
ch('Merge sort',
['Split array into two subranges and sort them recursively. Merging sorted halves is easy: the smallest remaining output must be one of their first unused elements. Move that smaller head to a temporary array, then repeat until one half is exhausted and copy the rest.',
'The merge invariant says the temporary prefix contains the smallest already-consumed keys in sorted order; the remaining values cannot be smaller than its last key. Each recursion level processes Θ(n) values, and halving gives Θ(log n) levels. Choose left on equality to preserve original equal-key order.'],
['Use half-open ranges [lo,hi); stop if hi−lo≤1.','Sort [lo,mid) and [mid,hi).','Merge both sorted ranges by two indices, exhausting either remainder; copy temporary data back.'],
flow('Split and merge','5 2 4 1 3','[5 2] | [4 1 3]','[2 5] | [1 3 4]','1 2 3 4 5'),
['Left unused','Right unused','Output'],[['2 5','1 3 4','1'],['2 5','3 4','1 2'],['5','3 4','1 2 3'],['5','4','1 2 3 4'],['5','empty','1 2 3 4 5']],
code(sortBody+'    int tmp[5];\n    sort(a,tmp,0,5);\n'+sortPrint,'1 2 3 4 5','void sort(int a[],int t[],int l,int r){\n    if(r-l<2)return;\n    int m=l+(r-l)/2,i=l,j=m,k=l;\n    sort(a,t,l,m);sort(a,t,m,r);\n    while(i<m&&j<r)t[k++]=a[i]<=a[j]?a[i++]:a[j++];\n    while(i<m)t[k++]=a[i++];\n    while(j<r)t[k++]=a[j++];\n    for(i=l;i<r;i++)a[i]=t[i];\n}'),
'Θ(n log n) time all cases for ordinary mergesort, Θ(n) temporary storage plus Θ(log n) frames; stable with left-first ties.',
exam('NAT','Maximum comparisons to merge sorted lists of lengths 4 and 7?',['Each key comparison moves exactly one element to output.','When only one unprocessed element remains, a comparison is not required.','Maximum 4+7−1=10, achieved by a suitably interleaved order.'],'10','Not 4×7: no pairwise comparison of all elements is required.'),
[['What makes merge stable?','Take equal left keys first.'],['Recurrence with equal halves?','T(n)=2T(n/2)+Θ(n).']]),
ch('Quicksort: partition before recursion',
['Quicksort selects a pivot, partitions around it, and then recursively sorts only the two sides. In Lomuto partition with final pivot p, while scanning j, [l,i) holds processed values ≤p and [i,j) holds processed values >p. If a[j]≤p, swap it into the first region and increase i.',
'At scan end place pivot at i; no later recursion needs to include that fixed pivot. If each split is roughly balanced, depth is logarithmic; if the pivot is always an extreme, only one item is removed at each level. Random pivot selection gives expected Θ(n log n) for distinct keys but does not remove the quadratic worst case.'],
['Choose pivot a[r] for inclusive range [l,r].','Move qualifying scanned values to left region, maintaining both invariants.','Put pivot into index i; recurse on [l,i−1] and [i+1,r], stopping for size≤1.'],
flow('Pivot 3 partitions sample','5 2 4 1 | 3','2 1 | 4 5 | 3','2 1 | 3 | 5 4','1 2 3 4 5'),
['j','value','i after scan','Action'],[['0','5','0','keep right'],['1','2','1','swap positions 0,1'],['2','4','1','keep right'],['3','1','2','swap positions 1,3'],['end','3','2','place pivot']],
code(sortBody+'    quick(a,0,4);\n'+sortPrint,'1 2 3 4 5','void swap(int *a,int *b){int t=*a;*a=*b;*b=t;}\nvoid quick(int a[],int l,int r){\n    if(l>=r)return;\n    int p=a[r],i=l;\n    for(int j=l;j<r;j++)if(a[j]<=p){swap(&a[i],&a[j]);i++;}\n    swap(&a[i],&a[r]);quick(a,l,i-1);quick(a,i+1,r);\n}'),
'Best/expected for random distinct pivots Θ(n log n), worst Θ(n²); typical recursive auxiliary stack Θ(log n) balanced, Θ(n) worst; unstable.',
exam('NAT','With last pivot and sorted ascending 6 distinct keys, total partition key comparisons?',['Last key is always the maximum, so one side is empty.','Partition lengths are 6,5,4,3,2.','Comparisons 5+4+3+2+1=15.'],'15','Partitioning omits comparing pivot with itself.'),
[['Why exclude pivot from recursive ranges?','Its position is settled; repeating it may never shrink.'],['Does random pivot guarantee O(n log n) worst-case?','No, only expected time for distinct keys.']]),
ch('Heap sort',
['A max heap is a complete binary tree stored in an array with every parent ≥ its children. This guarantees the largest value at index 0, not sorted order for every element. Build by sifting internal nodes from the last parent down to root. Children subtrees are heaps before their parent is repaired.',
'Exchange root with the last unsorted cell and shrink heap size. The new root may violate the order; sift it down by swapping with its larger child. Repeat until only one heap element remains. Build costs Θ(n) because most nodes have small height; repeated removals cost O(n log n).'],
['Build heap by sift-down for i=⌊n/2⌋−1…0.','Swap maximum root with cell end, exclude that cell.','Sift root inside remaining heap and repeat.'],
flow('Max-heap shrink','Build: 5 3 4 1 2','Extract 5: 4 3 2 1 | 5','Extract 4: 3 1 2 | 4 5','Extract 3: 2 1 | 3 4 5','1 2 3 4 5'),
['Remaining heap size','Settled suffix'],[['5','empty'],['4','5'],['3','4 5'],['2','3 4 5'],['1','2 3 4 5']],
code(sortBody+'    for(int i=1;i>=0;i--)down(a,5,i);\n    for(int end=4;end>0;end--){int t=a[0];a[0]=a[end];a[end]=t;down(a,end,0);}\n'+sortPrint,'1 2 3 4 5','void down(int a[],int n,int i){\n    while(2*i+1<n){int k=2*i+1;\n        if(k+1<n&&a[k+1]>a[k])k++;\n        if(a[i]>=a[k])break;\n        int t=a[i];a[i]=a[k];a[k]=t;i=k;\n    }\n}'),
'Build heap Θ(n), sorting worst Θ(n log n), Θ(1) extra with iterative sift-down; unstable.',
exam('NAT','In an array max heap of 10 elements indexed from 0, number of leaves?',['Children of i start at 2i+1.','Internal indices are 0…4 because index 5 has left child 11 outside.','Indices 5…9 are five leaves.'],'5','Complete binary heap is not necessarily perfect.'),
[['Parent of index 6?','⌊(6−1)/2⌋=2.'],['Why heap is not a sorted array?','Only parent–child ordering is required.']]),
ch('Stability, lower bounds and counting sort',
['A stable sort preserves original order within equal-key groups, which matters when sorting records by multiple fields. In-place means only small auxiliary storage; it does not imply stability. Comparison sort decisions can be represented as a binary tree: distinct n keys have n! possible initial orders. At least n! leaves imply worst depth ≥⌈log₂(n!)⌉=Ω(n log n).',
'Counting sort bypasses this comparison bound by indexing a bounded integer key domain. Build frequencies of keys 0…k−1, compute cumulative counts to determine destinations, then traverse original records backward while decrementing those destinations. Backward placement makes equal keys stable. Radix sort uses a stable digit sort from least significant to most significant; d digits and base k cost Θ(d(n+k)).'],
['Count each key; cumulative counts tell how many keys are ≤ each value.','For input records from right to left, decrement cumulative count for that key and place record at resulting index.','Copy result; use only when key domain size is practical.'],
bars('Counts for input [2,0,2,1,0]', ['0','1','2'],[2,1,2]),
['Key','Frequency','Cumulative'],[['0','2','2'],['1','1','3'],['2','2','5']],
code('    int a[]={2,0,2,1,0},c[3]={0},b[5];\n    for(int i=0;i<5;i++)c[a[i]]++;\n    for(int i=1;i<3;i++)c[i]+=c[i-1];\n    for(int i=4;i>=0;i--)b[--c[a[i]]]=a[i];\n    for(int i=0;i<5;i++)printf("%s%d",i?" ":"",b[i]);\n    puts("");','0 0 1 2 2'),
'Comparison lower bound Ω(n log n) for distinct keys; counting sort Θ(n+k) time and Θ(n+k) auxiliary memory, stable with backward placement.',
exam('MSQ','Which statements hold for standard implementations? A: insertion with strict shifts is stable. B: merge with left-first ties is stable. C: comparison sorting worst-case o(n log n) for all permutations. D: counting sort time depends on key range.',['Insertion does not cross equal predecessors, so A holds.','Left-first merge preserves ties, so B holds.','Decision-tree lower bound rejects C; frequency array size confirms D.'],'A, B, D','Lower bound applies to comparison sorts, not every integer sort.'),
[['Why radix sort needs stable digit sorting?','Earlier lower-digit order must survive equal higher digits.'],['For n=100, k=10^9, is counting sort attractive?','Usually no: key domain storage and initialization dominate.']])
]);
add('hash','hashing','Hashing: mapping keys into buckets','Ch. 11','Choose a hash table method, trace collisions and distinguish expected from worst-case guarantees.',['Arrays','Linked lists','Modulo arithmetic'],['chains','probing'],[
ch('Hash functions and separate chaining',
['A direct-address table can allocate a slot for every possible key, but this wastes space when the key universe is large. Hashing computes h(key) in a smaller range. For example h(k)=k mod 5 maps 12 and 7 both to bucket 2: collision is normal, not an error. A hash table must compare full keys, not only bucket numbers.',
'Separate chaining stores each bucket as a collection of entries, commonly a linked list. For n records over m buckets, load factor α=n/m measures average bucket occupancy. Under simple uniform hashing, the expected length of a searched chain is O(1+α) including constant hash computation. All entries could collide, causing Θ(n) search in the worst case.'],
['Compute bucket k mod m (for nonnegative integer keys).','Search existing chain by exact key equality.','If inserting a new key, link it at head or tail; for deleting, preserve neighboring links.'],
flow('Buckets after insertion 2,7,4,12','0: empty','1: empty','2: 12 → 7 → 2','3: empty','4: 4'),
['Inserted key','h(k)','Bucket contents'],[['2','2','2'],['7','2','7→2'],['4','4','4'],['12','2','12→7→2']],
code('    int head[5]={-1,-1,-1,-1,-1},keys[]={2,7,4,12},next[4];\n    for(int i=0;i<4;i++){int b=keys[i]%5;next[i]=head[b];head[b]=i;}\n    int steps=0;for(int i=head[2];i!=-1;i=next[i]){steps++;if(keys[i]==7)break;}\n    printf("%d\\n",steps);','2'),
'Expected O(1+α) search under uniform assumptions; worst Θ(n); chaining storage Θ(m+n).',
exam('NAT','Keys 5,10,15,20 inserted at head, h(k)=k mod 5. Successful lookup of 5 compares how many keys?',['All four map to bucket 0.','Head insertion leaves 20→15→10→5.','Visit four nodes to find 5.'],'4','A hash function does not uniquely identify a key.'),
[['Load factor if 12 keys and 6 buckets?','2.'],['Can chain load factor exceed 1?','Yes.']]),
ch('Open addressing, probing and deletion',
['Open addressing keeps entries in table slots instead of separate lists. Linear probing visits h(k), h(k)+1, … modulo m. A lookup follows the same sequence as insertion. Search stops when an unused slot is reached or the key is found. Deleting a slot as never-used would incorrectly stop searches for later collided keys; mark a tombstone instead.',
'Linear probing clusters contiguous occupied slots. Quadratic probing uses squared steps; double hashing uses a second hash for step length. A full probe cycle requires appropriate table size and step (for double hashing, coprime to m). Load factor must remain below 1 for an unused slot, and performance degrades as it approaches 1.'],
['Compute probe sequence and inspect at most m slots.','On insert, find vacant slot or reusable tombstone; detect existing key if uniqueness required.','On search, skip tombstones, stop only at truly never-used slot or full cycle.'],
flow('Linear probe with wraparound','h(9)=4 → slot 4','h(14)=4 occupied → slot 0','h(19)=4 occupied → 0 occupied → slot 1'),
['Key','Probes','Slot'],[['9','4','4'],['14','4,0','0'],['19','4,0,1','1']],
code('    int a[5]={-1,-1,-1,-1,-1},keys[]={9,14,19};\n    for(int i=0;i<3;i++){for(int j=0;j<5;j++){int p=(keys[i]%5+j)%5;if(a[p]==-1){a[p]=keys[i];break;}}}\n    for(int i=0;i<5;i++)printf("%s%d",i?" ":"",a[i]);\n    puts("");','14 19 -1 -1 9'),
'Worst Θ(m) probes; expected O(1) under suitable hashing and α bounded below 1; storage Θ(m).',
exam('NAT','A 7-slot linear-probe table starts empty. Insert 5,12,19,26 using mod 7. Index of 26?',['All hash to 5.','First three occupy 5,6,0.','Next probe crosses 7 via modulo, finds slot 1.'],'1','Wrap around using modulo.'),
[['Why tombstone?','A key beyond it may have originally collided there.'],['When double-hash step shares a factor with m?','Some slots cannot be visited; choose a coprime step.']])
]);
add('complexity','asymptotic-time-and-space-complexity','Complexity: exact operations and asymptotic bounds','Ch. 3–4','Count operations and memory, reason about worst-case input families and recurrences.',['Loops','Powers and logarithms'],['linear','binary','merge'],[
ch('Big-O, Ω, Θ and counting nested loops',
['Time complexity models how many basic operations an algorithm needs as input size n grows. Big-O is an eventual upper bound: f(n)≤c g(n) for some c>0 and n≥n₀. Ω is an eventual lower bound and Θ is both. These symbols describe functions; Big-O does not intrinsically mean worst case. First pick best, average or worst cost function, then bound it.',
'Do not mechanically multiply loop limits. Independent n-by-n loops give n² iterations, but triangular loops sum 1+…+n=n(n+1)/2. A doubling loop visits powers of two, so its number of iterations grows logarithmically. Sequential loops add costs; dominant order gives tight asymptotic bound when costs are nonnegative. Auxiliary space excludes input and includes temporary structures and call frames.'],
['Pick input size and counted operation.','Write the exact summation or number of iterations as a function of size.','Simplify growth; give tight bound and explicitly name best/worst case and extra storage.'],
bars('Body visits per outer iteration, n=4',['1','2','3','4'],[1,2,3,4]),
['i','j values','Visits so far'],[['1','1','1'],['2','1,2','3'],['3','1,2,3','6'],['4','1,2,3,4','10']],
code('    int count=0;\n    for(int i=1;i<=4;i++)for(int j=1;j<=i;j++)count++;\n    printf("%d\\n",count);','10'),
'Triangular loop Θ(n²) time, Θ(1) auxiliary; a doubling loop Θ(log n) time. Constants and lower-order terms do not change Θ.',
exam('NAT','For i=1; i<=16; i*=2, inner loop j=0; j<i; ++j. Count total inner iterations.',['Outer i takes values 1,2,4,8,16.','Inner iterations equal current i.','Geometric sum=1+2+4+8+16=31.'],'31','Not n log n: variable inner bound gives Θ(n).'),
[['Is n² also O(n³)?','Yes, although not tight.'],['Two sequential loops n and n²?','Θ(n²).']]),
ch('Recurrences, recursion trees and Master theorem',
['A recurrence describes total work as recursive subproblem work plus local work. In T(n)=aT(n/b)+f(n), one call makes a children of size n/b, and each level has a^i nodes. If f(n)=Θ(n^d), that level costs Θ(n^d(a/b^d)^i). Compare ratio with 1 to know whether upper, lower or all levels dominate.',
'For positive constants a≥1,b>1 with polynomial f(n)=Θ(n^d), T(n)=Θ(n^d) when d>log_b a, Θ(n^d log n) when equal, Θ(n^(log_b a)) when smaller (under standard balanced-size assumptions). More general Master theorem needs conditions; uneven splits and T(n)=T(n−1)+n are not directly covered. Use substitution, expansion or other applicable methods. Sequential recursive calls reuse stack frames; depth, not total call count, governs stack space.'],
['Write base case T(1)=Θ(1) and non-base recurrence.','Calculate depth and work per level or compare d to log_b(a).','Sum level costs; count peak live data for auxiliary space separately.'],
bars('For 2T(n/2)+n, n=8: equal work by level',['0','1','2','3'],[8,8,8,8]),
['Level','Nodes','Size','Work'],[['0','1','8','8'],['1','2','4','8'],['2','4','2','8'],['3','8','1','8']],
code('    printf("%d\\n",work(8));','32','int work(int n){if(n==1)return 1;return n+2*work(n/2);}'),
'2T(n/2)+Θ(n) gives Θ(n log n); 4T(n/2)+Θ(n) gives Θ(n²); T(n/2)+Θ(1) gives Θ(log n).',
exam('MCQ','T(n)=3T(n/2)+n, T(1)=1. Tight order? A: Θ(n) B: Θ(n log n) C: Θ(n^(log₂3)) D: Θ(n²)',['a=3,b=2,d=1.','log₂3≈1.585>1, so leaves dominate.','Master theorem gives Θ(n^(log₂3)).'],'C','Do not confuse number of subcalls with recursion depth.'),
[['T(n)=T(n−1)+1?','Θ(n) by expansion.'],['T(n)=T(n/2)+n?','Θ(n) by geometric sum.']])
]);
add('greedy','greedy-technique','Greedy design: prove local choices','Ch. 16','Recognize when a local choice can be proved optimal, and when it fails.',['Sorting','Exchange argument','Priority queues'],['kruskal','prim','coins'],[
ch('Activity selection and exchange arguments',
['Greedy algorithms commit to a locally attractive choice without later reconsidering it. A correct greedy solution requires a proof, not just a plausible rule. For maximum count of non-overlapping intervals, choose the interval finishing earliest among currently compatible choices. That leaves as much room as possible for the remaining activities.',
'Suppose an optimal schedule starts with activity x rather than earliest-finish f. Since finish(f)≤finish(x), replace x with f; all later activities still fit. Therefore an optimal schedule exists containing the greedy choice. Repeating that argument on the remaining compatible intervals proves optimality. Earliest start or shortest duration can fail; weighted activity selection may need DP.'],
['Sort activities by nondecreasing finish time.','Choose first activity, remember its finish.','Scan in finish order, accept if start≥last finish; update last finish.'],
flow('Sorted by finish time; accept compatible intervals','A [1,3] accept','B [2,5] skip','C [3,6] accept','D [6,8] accept'),
['Interval','Previous finish','Decision'],[['A 1–3','none','accept'],['B 2–5','3','skip'],['C 3–6','3','accept'],['D 6–8','6','accept']],
code('    int s[]={1,2,3,6},f[]={3,5,6,8},last=0,count=0;\n    for(int i=0;i<4;i++)if(s[i]>=last){last=f[i];count++;}\n    printf("%d\\n",count);','3'),
'Θ(n log n) sorting + Θ(n) scan, Θ(1) scan memory if sorted and output excluded.',
exam('NAT','Intervals [0,3],[1,2],[2,4],[4,5],[3,7]. Maximum number of pairwise compatible intervals?',['Sort by finish: [1,2],[0,3],[2,4],[4,5],[3,7].','Take [1,2], skip [0,3], then take [2,4] and [4,5].','Skip [3,7]; exchange argument proves maximum 3.'],'3','An activity may begin exactly at previous finish.'),
[['Does earliest start always work?','No: [0,10] blocks [1,2] and [2,3].'],['Does greedy maximize total weight for weighted intervals?','Not generally.']]),
ch('Huffman coding and greedy counterexamples',
['A prefix code lets a decoder find symbol boundaries without separators: no complete codeword prefixes another. Model codewords as leaf paths in a binary tree, with length=depth. For symbol frequencies fᵢ, total encoded length is Σfᵢ depthᵢ. Huffman repeatedly merges the two lowest frequencies into a new node with their sum.',
'Why the two smallest? In an optimal full binary prefix tree, deepest sibling leaves can be assigned the two lowest frequencies by exchanging larger weights upward without increasing cost. Treat the siblings as one combined symbol; an optimal smaller tree then expands to an optimal original tree. Greedy does not generalize to every problem: taking largest denomination first for coins {1,3,4}, amount 6, gives 4+1+1 rather than 3+3.'],
['Insert symbol frequencies into a min priority queue.','Remove two smallest, create their parent with summed weight, and reinsert.','Repeat until one tree remains. Total weighted path length equals sum of merge weights.'],
flow('Weights 2,3,7,8','2+3=5','5+7=12','8+12=20','Total cost=37'),
['Remaining weights','Merge cost','Accumulated'],[['2,3,7,8','5','5'],['5,7,8','12','17'],['8,12','20','37']],
code('    int a[4]={2,3,7,8},n=4,total=0;\n    while(n>1){int x=take(a,&n),y=take(a,&n);a[n++]=x+y;total+=x+y;}\n    printf("%d\\n",total);','37','int take(int a[],int *n){int j=0;for(int i=1;i<*n;i++)if(a[i]<a[j])j=i;int x=a[j];a[j]=a[--*n];return x;}'),
'Heap Huffman Θ(n log n) time & Θ(n) nodes; above simple linear minimum scan Θ(n²) for clarity.',
exam('NAT','Symbol frequencies 1,2,4,8. Total bits for a Huffman encoded multiset?',['Merge 1+2=3, queue 3,4,8.','Merge 3+4=7, then 7+8=15.','Sum internal weights 3+7+15=25.'],'25','Do not return just final root weight 15.'),
[['Can an optimal code tree vary when weights tie?','Yes.'],['Why largest coin rule may fail?','Local amount reduction does not ensure minimum global coin count.']])
]);
add('dp','dynamic-programming','Dynamic programming: states and optimal substructure','Ch. 15','Derive recurrence, base cases, computation order and reconstruction; distinguish from greedy.',['Recursion','Arrays','Asymptotic complexity'],['fib','knapsack','coins','lis','lcs','matrixchain'],[
ch('0/1 knapsack',
['Choose a subset of items, each with weight and value, to maximize value within capacity W. Each item can be taken at most once. A locally high value-to-weight ratio can fail because splitting items is forbidden. Define dp[i][c] as the best value using first i items with capacity c.',
'For item i, any feasible optimal subset either excludes it (dp[i−1][c]) or includes it (vᵢ+dp[i−1][c−wᵢ]) when it fits. This split exhausts possibilities. Start with zero items value 0. You can compress to one dimension by processing capacities descending, ensuring right-hand state belongs to previous item iteration. Ascending order would allow repeated use.'],
['Initialize dp[0…W]=0.','For each item (w,v), update c from W down to w: dp[c]=max(dp[c],v+dp[c−w]).','Read dp[W]. For item reconstruction keep row choices or full table.'],
flow('Weights [2,3,4], values [3,4,5], capacity 5','Initial 0 0 0 0 0 0','After item 2/3: 0 0 3 3 3 3','After item 3/4: 0 0 3 4 4 7','After item 4/5: 0 0 3 4 5 7'),
['Item','c=0','1','2','3','4','5'],[['none','0','0','0','0','0','0'],['w2 v3','0','0','3','3','3','3'],['w3 v4','0','0','3','4','4','7'],['w4 v5','0','0','3','4','5','7']],
code('    int w[]={2,3,4},v[]={3,4,5},d[6]={0};\n    for(int i=0;i<3;i++)for(int c=5;c>=w[i];c--){int a=v[i]+d[c-w[i]];if(a>d[c])d[c]=a;}\n    printf("%d\\n",d[5]);','7'),
'Θ(nW) time, Θ(W) memory compressed or Θ(nW) table; pseudo-polynomial because W is numeric, not bit length.',
exam('NAT','Capacity 4 with two items (w=2,v=3), (w=3,v=5), each usable once. Optimal value?',['First item gives value 3 at capacities 2…4.','Second item at capacity 4 compares skip=3 versus take=5+dp[1]=5.','Both items cannot fit because 2+3=5; answer 5.'],'5','Taking first item twice yields 6 but violates 0/1 constraint.'),
[['Why descending capacities?','dp[c−w] must still come from previous items.'],['Why pseudo-polynomial?','W may be exponential in bits needed to encode W.']]),
ch('Longest common subsequence (LCS)',
['A subsequence keeps order but may skip characters; a substring must be contiguous. For strings X and Y define L(i,j) as length of a longest common subsequence of their first i and j characters. Empty prefix shares length zero with any other prefix.',
'If last characters match, some optimal subsequence uses this common final symbol, extending L(i−1,j−1)+1. If they differ, no common subsequence needs both unmatched endings; dropping either one gives max(L(i−1,j),L(i,j−1)). Compute row by row from shorter prefixes. To recover one sequence, backtrack through equal choices; multiple optimal subsequences may exist.'],
['Initialize top row and left column to 0.','Fill each cell using diagonal plus one on equality, otherwise max(up,left).','Answer bottom right; reconstruct by following predecessor cells.'],
flow('Prefixes of X=ABC and Y=AC','Empty prefixes → 0','A matches A → 1','B differs C → keep 1','C matches C → 2'),
['X prefix','ε','A','AC'],[['ε','0','0','0'],['A','0','1','1'],['AB','0','1','1'],['ABC','0','1','2']],
code('    char x[]="ABC",y[]="AC";int d[4][3]={0};\n    for(int i=1;i<=3;i++)for(int j=1;j<=2;j++)d[i][j]=x[i-1]==y[j-1]?d[i-1][j-1]+1:(d[i-1][j]>d[i][j-1]?d[i-1][j]:d[i][j-1]);\n    printf("%d\\n",d[3][2]);','2'),
'Θ(mn) time and Θ(mn) table; length-only memory Θ(min(m,n)) by rolling rows.',
exam('NAT','LCS length of ABCD and ACBD?',['ABC is not in second order; ABD and ACD both appear as subsequences.','All four cannot match because B and C exchange positions.','Length ≥3 and <4, so 3.'],'3','Subsequence may skip characters; no contiguity requirement.'),
[['LCS with empty string?','0.'],['On mismatch reset to zero?','No; use maximum of two shorter prefixes.']]),
ch('Matrix chain multiplication',
['Matrix multiplication is associative but changing parenthesization changes the amount of arithmetic. A p×q matrix times a q×r matrix costs pqr scalar multiplications by the standard algorithm. Chain dimensions fix the final shape, but not total work.',
'Let m[i][j] be minimal cost to multiply matrices i…j. Single matrices have zero product cost. Every complete parenthesization has a final split k. Add optimal left cost, optimal right cost, and p[i−1]p[k]p[j] to multiply their results. Taking min over k proves optimality by replacing any suboptimal subchain with its optimum. Compute increasing interval length.'],
['Initialize m[i][i]=0.','For length 2…n, compute m[i][j] as min over splits k.','Record optimal split if parentheses must be reconstructed.'],
flow('A=10×30, B=30×5, C=5×60','(AB)C: 1500+3000=4500','A(BC): 9000+18000=27000','Choose (AB)C'),
['Subchain','Minimum cost'],[['A,B','1500'],['B,C','9000'],['A,B,C','4500']],
code('    int p[]={10,30,5,60},d[4][4]={0};\n    for(int len=2;len<=3;len++)for(int i=1;i+len-1<=3;i++){int j=i+len-1;d[i][j]=100000000;\n        for(int k=i;k<j;k++){int c=d[i][k]+d[k+1][j]+p[i-1]*p[k]*p[j];if(c<d[i][j])d[i][j]=c;}}\n    printf("%d\\n",d[1][3]);','4500'),
'Θ(n³) time for all intervals and splits, Θ(n²) space, excluding actual matrix multiplication.',
exam('NAT','A=5×20, B=20×2, C=2×10. Minimum scalar multiplications?',['(AB)C costs 5×20×2 + 5×2×10=200+100.','A(BC) costs 20×2×10 + 5×20×10=400+1000.','Choose min=300.'],'300','Cost is scalar products, not number of matrix multiplications.'),
[['Cost of singleton interval?','0.'],['For four matrices, how many possible last splits for full chain?','3.']]),
ch('Minimum coins and overlapping subproblems',
['Dynamic programming is useful when recursive subproblems overlap and the answers have optimal substructure. For unlimited positive denominations, define d[x] as fewest coins for amount x. Every optimal combination has a last coin c, leaving optimal solution for x−c; otherwise replacing that partial solution improves original.',
'Unlike 0/1 knapsack, using a coin again is allowed. Process amounts ascending, since every positive denomination subtracts to a smaller amount. Treat unreachable amounts as infinity and never add one to a sentinel if overflow is possible. A one-dimensional table caches overlapping subproblem results, unlike naive recursion.'],
['Initialize d[0]=0, all others to safe infinity.','For each amount x, consider c≤x with reachable d[x−c].','Set d[x]=minimum 1+d[x−c], or leave unreachable.'],
flow('Coins {1,3,4}, amount 6','d[0]=0','d[1]=1,d[2]=2','d[3]=1,d[4]=1','d[5]=2,d[6]=2'),
['Amount','Best count','Last choice'],[['1','1','1'],['2','2','1'],['3','1','3'],['4','1','4'],['5','2','1'],['6','2','3']],
code('    int c[]={1,3,4},d[7]={0};\n    for(int x=1;x<=6;x++){d[x]=99;for(int i=0;i<3;i++)if(c[i]<=x&&d[x-c[i]]!=99&&d[x-c[i]]+1<d[x])d[x]=d[x-c[i]]+1;}\n    printf("%d\\n",d[6]);','2'),
'Θ(Ak) time, Θ(A) space for amount A and k denominations.',
exam('NAT','Unlimited coins {2,5}, amount 9. Minimum count?',['9=5+2+2 is three coins.','No one coin equals 9; two coins can total 4,7 or 10.','Minimum is 3.'],'3','Choosing largest available coin must still leave reachable amount.'),
[['Coins {2,4}, amount 3?','Unreachable.'],['Base value for zero amount?','0 coins.']])
]);
add('dc','divide-and-conquer','Divide and conquer: split, solve, combine','Ch. 4','Derive recursive algorithms, including binary search and mergesort, by identifying subproblem contracts and combination cost.',['Recursion and invariants','Recurrence relations'],['binary','merge','quick'],[
ch('Divide-and-conquer framework with inversion counting',
['A divide-and-conquer algorithm reduces a problem to smaller problems of the same form and combines their correct results. Binary search only solves one half; mergesort solves both halves. Quicksort performs most combining work before recursion by partitioning. Compare with DP: independently solved halves generally do not overlap.',
'Inversion counting finds pairs i<j and a[i]>a[j]. Count inversions inside each half recursively. When merging sorted halves, if right head is less than left head, it is also less than every remaining left element, giving mid−i cross inversions at once. Equal keys are not inversions, so take left on ties. This reduces quadratic checking to Θ(n log n).'],
['Split into two half-open ranges and recurse until singleton.','Combine sorted halves; add remaining left length when emitting smaller right head.','Return sum of left, right and cross inversions while producing sorted subrange.'],
flow('Inversions of [3,1,4,2]','Left [3,1]: 1','Right [4,2]: 1','Merge [1,3] and [2,4]: 1 cross','Total 3'),
['Stage','Count'],[['Left (3,1)','1'],['Right (4,2)','1'],['Cross (3,2)','1'],['Total','3']],
code('    int a[]={3,1,4,2},t[4];\n    printf("%d\\n",inv(a,t,0,4));','3','int inv(int a[],int t[],int l,int r){\n    if(r-l<=1)return 0;\n    int m=l+(r-l)/2,c=inv(a,t,l,m)+inv(a,t,m,r),i=l,j=m,k=l;\n    while(i<m&&j<r){if(a[i]<=a[j])t[k++]=a[i++];else{c+=m-i;t[k++]=a[j++];}}\n    while(i<m)t[k++]=a[i++];\n    while(j<r)t[k++]=a[j++];\n    for(i=l;i<r;i++)a[i]=t[i];\n    return c;\n}'),
'Θ(n log n) time, Θ(n) auxiliary buffer and Θ(log n) recursion depth; inversion count can exceed int for large n, use wide count in production.',
exam('NAT','Number of inversions in [4,3,2,1,1]?',['First 4 exceeds all 4 later entries.','3 exceeds 2,1,1: 3; 2 exceeds 1,1: 2.','The equal final ones are not an inversion, total 4+3+2=9.'],'9','Equal keys do not count as strict inversions.'),
[['Recurrence for inversion merge?','2T(n/2)+Θ(n).'],['Why add mid−i?','All unmerged left keys exceed the current right key.']])
]);
const graph=(caption,vertices,edges,directed=false)=>({kind:'graph',caption,directed,nodes:vertices.map(([id,x,y])=>({id,label:id,x,y})),edges:edges.map(([from,to,label])=>({from,to,...(label!==undefined?{label:String(label)}:{}),directed}))});
const g1=graph('Undirected graph; neighbors considered in numeric order',[['0',45,90],['1',130,40],['2',130,150],['3',250,90]],[['0','1'],['0','2'],['1','3'],['2','3']]);
const matrix='int a[4][4]={{0,1,1,0},{1,0,0,1},{1,0,0,1},{0,1,1,0}};';
add('traversal','graph-traversals','Graph traversals and topological ordering','Ch. 22','Trace BFS and DFS, forest structure, reachability and DAG ordering using invariants.',['Stacks and queues','Graph representations'],['bfs','dfs','topo'],[
ch('Breadth-first search',
['BFS explores by hop distance from a source on an unweighted graph. A FIFO queue stores discovered but not fully explored vertices. Mark a vertex when enqueued, not when dequeued: otherwise two parents can enqueue the same vertex, increasing work and confusing parent tracking.',
'The invariant is that queued vertices appear in nondecreasing distance, because every newly discovered neighbor receives current distance+1. That first discovery is a shortest path: any shorter route would have reached its preceding vertex in an earlier BFS layer. Set its parent when discovered. BFS visits only reachable vertices from one start; launch again at unvisited vertices to cover an undirected disconnected graph.'],
['Mark source visited and enqueue it (distance 0).','Repeatedly dequeue u; for each neighbor v not visited, mark it, set parent and distance, enqueue.','When queue empty, all reachable vertices are explored; follow parent backward to recover shortest hop path.'],
g1,['Dequeued','New neighbors','Queue after scan'],[['0','1,2','1,2'],['1','3','2,3'],['2','none','3'],['3','none','empty']],
code('    '+matrix+'\n    int q[4],seen[4]={1,0,0,0},front=0,end=0;q[end++]=0;\n    while(front<end){int u=q[front++];printf("%s%d",front==1?"":" ",u);\n        for(int v=0;v<4;v++)if(a[u][v]&&!seen[v]){seen[v]=1;q[end++]=v;}}\n    puts("");','0 1 2 3'),
'Adjacency list Θ(V+E) time, Θ(V) queue/visited extra; this adjacency matrix scans Θ(V²) for fully reachable graph.',
exam('MCQ','Unweighted graph edges A–B,A–C,B–D,C–D,D–E. BFS starts A. Distance of E? A:1 B:2 C:3 D:4',['A is layer zero; B,C layer 1.','Both discover D at layer 2.','D discovers E at layer 3.'],'C','BFS gives shortest edge count, not necessarily weighted distance.'),
[['What prevents duplicate enqueues?','Mark visited at enqueue.'],['Distance of an unreachable vertex?','Infinity or a chosen not-reached sentinel.']]),
ch('Depth-first search',
['DFS follows one branch until there is no unseen neighbor, then backtracks to the most recent unfinished vertex. A recursive implementation stores each frame’s neighbor scan position on the call stack; an explicit stack can implement the same search. Discovery and finish timestamps provide a nested-interval property useful for reasoning about ancestors.',
'In directed DFS, an edge to a currently active (gray) ancestor is a back edge and proves there is a cycle. A finished (black) neighbor alone does not prove one. In undirected DFS, immediately seeing the parent again is just the reverse of a tree edge; ignore that edge in cycle detection for simple graphs. A disconnected graph requires a DFS forest.'],
['Mark u visited at entry; record discovery.','For each unseen neighbor v, recurse on v before continuing scanning u.','Record finish on return. Repeat from unvisited vertices for complete traversal.'],
g1,['Event','Active call path','Visited'],[['enter 0','0','0'],['enter 1','0,1','0,1'],['enter 3','0,1,3','0,1,3'],['enter 2','0,1,3,2','0,1,3,2'],['return all','empty','0,1,2,3']],
code('    dfs(0);puts("");','0 1 3 2',matrix+'\nint seen[4]={0};int count=0;\nvoid dfs(int u){seen[u]=1;printf("%s%d",count++?" ":"",u);for(int v=0;v<4;v++)if(a[u][v]&&!seen[v])dfs(v);}'),
'Adjacency list Θ(V+E) time and Θ(V) visited/stack; matrix scanning Θ(V²) worst. Recursion depth may be V.',
exam('NAT','Undirected edges 0–1,0–2,1–3,2–3. DFS from 0 visits smallest numbered unseen neighbor first. Which is the third vertex (one-based visit number)?',['0 visits 1 before 2.','1 has unseen neighbor 3 after ignoring 0.','Third visited is 3.'],'3','DFS behavior depends on neighbor order.'),
[['Why mark on entry?','Prevents recursive re-entry on a cycle.'],['Does DFS always find shortest paths?','No.']]),
ch('Topological sort: dependencies and directed cycles',
['A topological order lists each directed edge u→v with u before v. Course prerequisites are an example. A directed cycle cannot have such an order: following its edges would force a vertex to precede itself. A directed acyclic graph (DAG) always has some zero-indegree vertex; otherwise tracing incoming edges forever would eventually repeat a vertex.',
'Kahn’s algorithm uses this fact by repeatedly removing a zero-indegree vertex. Its outgoing edges disappear, reducing successors’ indegree; the remaining graph still admits a valid ordering when acyclic. If no ready vertex remains before processing all vertices, a cycle prevents completion. Another method reverses DFS finishing order for a DAG.'],
['Compute each vertex indegree; enqueue zero-indegree vertices.','Remove a ready vertex, emit it and decrement indegrees of outgoing neighbors; enqueue each newly zero neighbor.','If count <V, report cycle; otherwise emitted sequence is topological.'],
graph('Dependencies must appear before their dependents',[['0',40,90],['1',140,40],['2',140,150],['3',260,90]],[['0','1'],['0','2'],['1','3'],['2','3']],true),
['Removed','Indegree remaining','Ready'],[['0','1:0,2:0,3:2','1,2'],['1','2:0,3:1','2'],['2','3:0','3'],['3','empty','empty']],
code('    int a[4][4]={{0,1,1,0},{0,0,0,1},{0,0,0,1},{0,0,0,0}},d[]={0,1,1,2},q[4],f=0,r=0;\n    for(int i=0;i<4;i++)if(d[i]==0)q[r++]=i;\n    while(f<r){int u=q[f++];printf("%s%d",f==1?"":" ",u);for(int v=0;v<4;v++)if(a[u][v]&&--d[v]==0)q[r++]=v;}\n    puts("");','0 1 2 3'),
'Θ(V+E) time with adjacency list and Θ(V) extra; matrix implementation Θ(V²).',
exam('NAT','DAG 0→1,0→2,1→3,2→3. How many topological orders?',['0 must be first and 3 last.','1 and 2 are incomparable.','They can occur as 1,2 or 2,1, yielding two orders.'],'2','Topological sort is not necessarily unique.'),
[['What if every vertex indegree>0?','At least one directed cycle.'],['Topological order of a two-vertex directed cycle?','None.']])
]);
const wg=graph('Weighted connected graph, weights shown on edges',[['0',45,90],['1',130,35],['2',130,155],['3',260,90]],[['0','1',1],['0','2',4],['1','2',2],['1','3',5],['2','3',3]]);
add('mst','minimum-spanning-trees','Minimum spanning trees: safe edges','Ch. 23','Explain cut property, distinguish MST from shortest-path trees, trace Prim and Kruskal.',['Graphs, weighted edges','Disjoint sets','Priority queues'],['kruskal','prim','unionfind'],[
ch('Kruskal and the cut property',
['A spanning tree connects every vertex with V−1 edges and no cycles. An MST is a spanning tree minimizing total edge weight; it need not minimize paths from any source. The cut property says a minimum-weight edge crossing a cut that respects already chosen edges is safe. If an MST excludes it, adding it creates a cycle crossing the cut; replacing an equal or heavier crossing edge preserves connectivity and cannot increase weight.',
'Kruskal starts with isolated components and scans edges globally in ascending weight. If endpoints lie in different components, accept edge and union the components; otherwise it would create a cycle. Stop at V−1 edges or after all edges. With a disconnected graph it yields a minimum spanning forest. Distinct weights guarantee unique MST, but equal weights do not necessarily imply non-uniqueness.'],
['Sort edges by weight; initialize disjoint sets.','For each edge, find representatives and accept only if different; union endpoints.','Stop after V−1 accepted edges when connected.'],
wg,['Edge in weight order','Decision','Total'],[['0–1 (1)','accept','1'],['1–2 (2)','accept','3'],['2–3 (3)','accept','6'],['0–2 (4)','cycle if considered','6']],
code('    int u[]={0,1,2,0,1},v[]={1,2,3,2,3},w[]={1,2,3,4,5},p[]={0,1,2,3},sum=0;\n    for(int i=0;i<5;i++){int a=root(p,u[i]),b=root(p,v[i]);if(a!=b){p[a]=b;sum+=w[i];}}\n    printf("%d\\n",sum);','6','int root(int p[],int x){while(p[x]!=x)x=p[x];return x;}'),
'Standard Kruskal Θ(E log E) sorting + near-linear union-find with path compression and rank; code assumes sorted edges and uses a simple parent forest.',
exam('NAT','Triangle edge weights 2,4,7; add vertex D linked to one triangle vertex by weight 3. MST weight?',['D edge is a bridge and must appear.','Triangle is connected with its two lightest edges; 7 would make an expensive cycle.','2+4+3=9.'],'9','MST uses exactly V−1 edges, not all affordable edges.'),
[['Can MST have negative weights?','Yes.'],['Why reject same component?','Adding edge would create a cycle.']]),
ch('Prim: grow one tree',
['Prim starts from any vertex and grows one connected component. For every outside vertex store its cheapest known edge into the current tree, called key. Choose the outside vertex with minimum key and add its connecting edge. This is safe by the cut property using current tree versus outside vertices.',
'Unlike Dijkstra, key is just one edge weight, not accumulated path distance. Start key[source]=0 to insert the initial vertex without adding any edge; others infinity. After adding u, inspect its neighbors and lower key[v] if edge u–v is lighter. On a disconnected graph, infinite selected key means no remaining vertex can attach to that component.'],
['Mark all vertices outside; choose start vertex with key 0.','Choose smallest outside key, attach its parent edge (except root), mark in tree.','Relax neighbor keys by edge weight alone until tree includes all vertices.'],
wg,['Added','Connecting edge','Total'],[['0','root','0'],['1','0–1, weight 1','1'],['2','1–2, weight 2','3'],['3','2–3, weight 3','6']],
code('    int a[4][4]={{0,1,4,99},{1,0,2,5},{4,2,0,3},{99,5,3,0}},key[]={0,99,99,99},in[4]={0},sum=0;\n    for(int i=0;i<4;i++){int u=-1;for(int v=0;v<4;v++)if(!in[v]&&(u<0||key[v]<key[u]))u=v;\n        if(key[u]==99){break;}\n        in[u]=1;sum+=key[u];for(int v=0;v<4;v++)if(!in[v]&&a[u][v]<key[v])key[v]=a[u][v];}\n    printf("%d\\n",sum);','6'),
'Matrix Θ(V²) time, Θ(V) extra; adjacency list with binary heap O(E log V) on connected graph.',
exam('MCQ','Prim has selected vertices {A,B}; crossing edges A–C=7, A–D=2, B–C=3, B–D=5. Next accepted edge? A:A–C B:A–D C:B–C D:B–D',['Cut separates {A,B} from {C,D}.','Minimum crossing edge weight is 2.','Cut property makes A–D safe.'],'B','Use individual edge weight, not path length from start.'),
[['Does starting root matter for total optimal weight?','No, connected graph minimum cost is the same.'],['Can Prim use negative edges?','Yes.']])
]);
add('traversal','shortest-paths','Shortest paths: relaxation and algorithm choice','Ch. 24–25','Select BFS, Dijkstra, Bellman–Ford or Floyd–Warshall using assumptions and trace relaxations.',['Weighted graphs','Priority queues','Dynamic programming'],['bfs','dijkstra'],[
ch('Dijkstra: nonnegative single-source shortest paths',
['Shortest paths minimize sum of edge weights, not number of edges except when every edge weight is identical positive. Dijkstra maintains tentative distances d[v], initialized ∞ except source 0. Relaxing u→v improves d[v] when d[u]+w(u,v)<d[v]; record parent on improvement.',
'With nonnegative weights, the minimum unsettled tentative distance is final: if a better path existed, its first unsettled vertex would be reached from a settled predecessor with no greater distance, contradicting the choice. Negative edges break this argument by allowing a later detour to lower an already finalized distance. Unreachable vertices remain infinity.'],
['Initialize distances/settled flags.','Pick unsettled vertex of smallest distance; stop if infinity.','Settle it and relax all outgoing edges to unsettled neighbors; repeat.'],
wg,['Settled','d[0]','d[1]','d[2]','d[3]'],[['0','0','1','4','∞'],['1','0','1','3','6'],['2','0','1','3','6'],['3','0','1','3','6']],
code('    int a[4][4]={{0,1,4,99},{1,0,2,5},{4,2,0,3},{99,5,3,0}},d[]={0,99,99,99},done[4]={0};\n    for(int i=0;i<4;i++){int u=-1;for(int v=0;v<4;v++)if(!done[v]&&(u<0||d[v]<d[u]))u=v;\n        if(d[u]==99){break;}\n        done[u]=1;for(int v=0;v<4;v++)if(!done[v]&&a[u][v]!=99&&d[u]+a[u][v]<d[v])d[v]=d[u]+a[u][v];}\n    printf("%d\\n",d[3]);','6'),
'Matrix Θ(V²), Θ(V) extra; adjacency list and binary heap O((V+E)log V) time; safe infinity must exceed all finite sample path lengths.',
exam('NAT','Directed edges A→B=2,A→C=6,B→C=1,C→D=2,B→D=7. Shortest A→D?',['After A, d[B]=2,d[C]=6.','After B, d[C]=3,d[D]=9.','After C, d[D]=3+2=5, then settle.'],'5','Choose min total tentative distance, not edge weight.'),
[['Can zero-weight edges be used?','Yes; use a separate absence marker.'],['Can a negative edge always be handled?','No.']]),
ch('Bellman–Ford: negative edges and cycle detection',
['If a graph has negative edges but no reachable negative cycle, some shortest path is simple and uses at most V−1 edges. Repeatedly relax every directed edge. After i full passes every distance is no worse than the best route with at most i edges; in-place updates can propagate faster depending on edge order.',
'After V−1 passes the shortest finite distances are found if no reachable negative cycle. One further improvement means a reachable negative cycle exists: otherwise all shortest distances would satisfy every edge inequality. A negative cycle unreachable from the source is irrelevant to that single-source result. Guard against relaxing from infinity.'],
['Initialize source 0 and other distances infinity.','Perform up to V−1 full edge-relaxation sweeps; terminate early if none changes.','Scan once more: if a reachable edge can improve, report reachable negative cycle.'],
graph('Directed graph with negative edge but no directed cycle',[['0',30,90],['1',130,40],['2',130,150],['3',260,90]],[['0','1',4],['0','2',5],['1','2',-2],['2','3',3]],true),
['Pass','d0','d1','d2','d3'],[['Start','0','∞','∞','∞'],['1 (given edge order)','0','4','2','5'],['2','0','4','2','5'],['3','0','4','2','5']],
code('    int u[]={0,0,1,2},v[]={1,2,2,3},w[]={4,5,-2,3},d[]={0,999,999,999};\n    for(int p=0;p<3;p++)for(int i=0;i<4;i++)if(d[u[i]]!=999&&d[u[i]]+w[i]<d[v[i]])d[v[i]]=d[u[i]]+w[i];\n    int bad=0;for(int i=0;i<4;i++)if(d[u[i]]!=999&&d[u[i]]+w[i]<d[v[i]])bad=1;\n    printf("%d %d\\n",d[3],bad);','5 0'),
'O(VE) worst time, Θ(V) distance and parent extra; early-exit can help.',
exam('MCQ','Edges A→B=1, B→C=−3, C→B=1. Source A. What can Bellman–Ford conclude? A: finite all distances B: reachable negative cycle C: graph disconnected from A D: cannot use negative edges',['B and C reachable from A.','Cycle B→C→B has weight −3+1=−2.','Repeating cycle decreases path cost indefinitely, so a reachable negative cycle is detected.'],'B','A negative edge is not itself proof of a negative cycle.'),
[['Maximum full passes before final check?','V−1.'],['Why avoid adding to infinity?','It can create false finite routes or overflow.']]),
ch('Floyd–Warshall: all-pairs dynamic programming',
['Floyd–Warshall computes distances between every ordered vertex pair. Define Dₖ[i][j] as the minimum i→j path cost allowing only intermediate vertices 0…k. Before allowing any intermediate vertex, initialize direct edge weights, zero diagonal and infinity for missing edges.',
'An optimal path either avoids new intermediate k (old distance) or passes through k, splitting into two previously permitted parts. Hence D[i][j]=min(D[i][j],D[i][k]+D[k][j]). Keep k in the outer loop; changing loop order generally violates the allowed-intermediate invariant. Works with negative edges but negative diagonal afterward signals a negative cycle; pairs able to reach and leave it have no finite shortest cost.'],
['Initialize distance matrix.','For k=0…V−1, for each i and j, relax via k, checking both parts reachable.','Inspect diagonal for negative cycles; use next-hop table if paths are required.'],
flow('A→B=3, B→C=4, A→C=10','Initial A→C=10','Allow A as intermediate: unchanged','Allow B: 3+4=7 <10','Allow C: unchanged; answer 7'),
['Allowed intermediary','A→B','B→C','A→C'],[['none','3','4','10'],['A','3','4','10'],['A,B','3','4','7'],['A,B,C','3','4','7']],
code('    int d[3][3]={{0,3,10},{999,0,4},{999,999,0}};\n    for(int k=0;k<3;k++)for(int i=0;i<3;i++)for(int j=0;j<3;j++)if(d[i][k]!=999&&d[k][j]!=999&&d[i][k]+d[k][j]<d[i][j])d[i][j]=d[i][k]+d[k][j];\n    printf("%d\\n",d[0][2]);','7'),
'Θ(V³) time, Θ(V²) distance matrix; in-place update adds Θ(1) beyond matrix.',
exam('NAT','Distances initially D[A,C]=12,D[A,B]=5,D[B,C]=4. After allowing B as intermediate, new D[A,C]?',['Compare direct/old cost 12 with route via B.','Route via B costs 5+4=9.','Minimum is 9.'],'9','Do not add a third edge or take maximum.'),
[['What if D[k][k]<0?','A negative cycle exists.'],['Why k outermost?','All cells must use a consistent allowed-intermediate set.']])
]);
window.csAlgorithmLessons=lessons;

// Original, fully worked advanced practice; independent of the scored question bank.
const advancedPractice = {
  "cs-alg/search/searching": [
    [
      "Binary-search the 16 sorted keys 2,4,…,32 for absent 31 using floor midpoint and inclusive bounds. Give all inspected keys and midpoint checks (one three-way key comparison per check).",
      "16,24,28,30,32; 5 comparisons. Bounds become [8,15],[12,15],[14,15],[15,15],[15,14]; empty interval proves absence."
    ],
    [
      "For uniformly distributed successful searches among 16 distinct sorted keys, compare average linear checks with an unsuccessful binary search for 33 (count midpoint checks, not individual C operators). Which is smaller and by how much?",
      "Linear mean (1+…+16)/16=8.5; binary checks 16,24,28,30,32=5. Binary uses 3.5 fewer comparisons on this comparison of workloads."
    ]
  ],
  "cs-alg/sort/sorting": [
    [
      "Sort [4,1,3,2,0] by adjacent swaps on strict inversions. How many swaps are required, and how many comparisons does ordinary selection sort make?",
      "8 swaps: contributions 4+1+2+1=8. Each adjacent inversion swap removes exactly one inversion. Selection compares 4+3+2+1=10 key pairs."
    ],
    [
      "Merge sorted lists [1,4,7] and [2,3,5,6]. List comparisons until exhaustion; can the same lengths need only three?",
      "Six comparisons: 1:2,4:2,4:3,4:5,7:5,7:6. Copy remaining 7. Yes, [1,2,3] and [4,5,6,7] exhaust first list with three."
    ]
  ],
  "cs-alg/hash/hashing": [
    [
      "Linear probing, m=7, h(k)=k mod 7. Insert 5,12,19,26, delete 12 with tombstone, search 26; then insert 33. Give probes and final location.",
      "Slots 5,6,0,1. Search 26 visits 5,6(tombstone),0,1, four probes. Insertion remembers 6, checks onward to empty 2 for duplicates, then reuses 6."
    ],
    [
      "Separate chaining with m=5 and h(k)=k mod 5. Insert 7,12,17,2 at each chain head; search 7 and absent 22. Give comparisons and contrast a search for 2.",
      "Bucket 2 is [2,17,12,7]. Search 7: four comparisons. Search 22: four before null. Search 2: one. Load factor 4/5 does not prevent a single long chain."
    ]
  ],
  "cs-alg/complexity/asymptotic-time-and-space-complexity": [
    [
      "For i=1,2,4,… while i<64, run i inner iterations. Count exactly and give Θ bound for n a power of two instead of 64.",
      "1+2+4+8+16+32=63. For n=2^k, geometric sum n−1, hence Θ(n), not Θ(n log n). The doubling loop has k passes but they have different costs."
    ],
    [
      "T(1)=1, T(n)=4T(n/2)+n for powers of two. Compute T(8) and Θ growth.",
      "T(2)=6, T(4)=28, T(8)=120. Per-level work grows by factor 2; leaves contribute n², so Θ(n²)."
    ]
  ],
  "cs-alg/greedy/greedy-technique": [
    [
      "Half-open intervals [0,2),[1,4),[2,3),[3,5),[4,6),[5,7). Pick maximal count with earliest finish, and justify excluding [1,4).",
      "Choose [0,2),[2,3),[3,5),[5,7): 4. Replacing earliest finish with [1,4) delays all remaining selections; exchange argument proves no larger count."
    ],
    [
      "Huffman frequencies 2,3,4,7,10. List merges and weighted encoded length; compare with fixed length 3 bits per symbol.",
      "Merge 2+3=5,4+5=9,7+9=16,10+16=26. Weighted length 5+9+16+26=56 bits versus 78 bits fixed-length. Each merge increases depths of its leaves by one."
    ]
  ],
  "cs-alg/dp/dynamic-programming": [
    [
      "0/1 knapsack capacity 7, weights (2,3,4,5), values (4,5,7,9). Compute optimal value, chosen objects, and why value/weight sorting is not used as a proof.",
      "13 from weights 2+5; other fitting pairs give 9,11,12; no triple fits. DP compares take/leave at each remaining capacity; fractional ratio reasoning is not valid for indivisible items."
    ],
    [
      "With coins 1,3,4 unlimited, compute minimum coins for amounts 1…6 using d[i]=1+min d[i−coin]. Which amount disproves greedy largest-first?",
      "d[0…6]=0,1,2,1,1,2,2. At 6 greedy gives 4+1+1 (3) while 3+3 uses 2. The recurrence considers every valid final coin."
    ]
  ],
  "cs-alg/dc/divide-and-conquer": [
    [
      "Count strict inversions in [7,3,5,2,2] by splitting after index 1. Count within halves and across halves, not equal pairs.",
      "Left [7,3] has 1; right [5,2,2] has 2; cross inversions 7 with all three and 3 with both 2s =5. Total 8; equal 2s do not count."
    ],
    [
      "Worst-case merge-sort key comparisons satisfy T(1)=0, T(n)=2T(n/2)+n−1. Compute T(16) and infer closed form.",
      "T(2)=1,T(4)=5,T(8)=17,T(16)=49. Level k has n−2^k comparisons; sum n log₂n−n+1. The recursion tree has log₂n merge levels; the single-element leaves cost zero comparisons."
    ]
  ],
  "cs-alg/traversal/graph-traversals": [
    [
      "Directed edges 0→1,0→2,1→3,2→3,3→4. BFS from 0: give distance of each vertex and number of shortest routes to 4.",
      "Distances 0,1,1,2,3. Count paths by increasing distance: ways[0]=1; ways[1]=ways[2]=1; ways[3]=2; ways[4]=2. Marking visited alone counts no multiplicities."
    ],
    [
      "DAG constraints 0→2,1→2,1→3. Enumerate topological orders; what changes if 2→1 is added?",
      "5: 0123,0132,1023,1032,1302. Adding 2→1 makes cycle 1→2→1; no topological order. Kahn's algorithm cannot consume all four nodes."
    ]
  ],
  "cs-alg/mst/minimum-spanning-trees": [
    [
      "Undirected weighted edges AB1,AC4,BC2,BD5,CD3,AD7. Compute MST, then raise BC to 6 and recompute.",
      "Initially AB,BC,CD cost 6. After change, AB,CD,AC cost 8; choose smallest safe connecting edges, not shortest paths from A."
    ],
    [
      "A triangle ABC has edges weight 1, and vertex D is attached only by CD of weight 2. Count MSTs and total weights. What if AB weight becomes 3?",
      "Each of three choices of two triangle edges spans ABC and must include CD. Three MSTs cost 4. After AB=3, only AC,BC,CD cost 4; AB is strictly heaviest in its cycle."
    ]
  ],
  "cs-alg/traversal/shortest-paths": [
    [
      "Edges A→B4,A→C1,C→B2,B→D1,C→D8. Trace Dijkstra from A with settled distances and predecessor path to D.",
      "Settle A0,C1 (B becomes3,D9),B3 (D becomes4),D4. Predecessors D←B←C←A. Greedy settlement needs nonnegative weights."
    ],
    [
      "Edges A→B2,A→C5,C→B−4,B→D3. Compare actual shortest A→D to settling B before C; is there a negative cycle?",
      "Route A,C,B,D costs 5−4+3=4 versus A,B,D cost5. Dijkstra may finalize B too soon; graph acyclic so no negative cycle. Bellman–Ford allows later relaxation."
    ]
  ]
};
for(const lesson of window.csAlgorithmLessons){
  const pairs=advancedPractice[lesson.id];
  if(pairs) pairs.forEach(([q,a],i)=>lesson.chapters[i===0?0:lesson.chapters.length-1].practice.push(["GATE challenge: "+q,a]));
}

const chapter=(id,i=0)=>window.csAlgorithmLessons.find(l=>l.id.endsWith('/'+id)).chapters[i];
const linear=chapter('searching');
linear.diagram={kind:'graph',directed:true,caption:'Linear search: each branch has a distinct destination; unsuccessful equality returns to the bound check.',nodes:[['start','i=0',160,20],['bound','i<n?',160,65],['compare','a[i]=key?',160,115],['miss','return −1',38,65],['found','return i',42,115],['next','i++',265,165]].map(([id,label,x,y])=>({id,label,x,y})),edges:[['start','bound',''],['bound','compare','true'],['bound','miss','false'],['compare','found','true'],['compare','next','false'],['next','bound','repeat']].map(([from,to,label])=>({from,to,label,directed:true}))};
linear.complexity='For n≥1: best Θ(1), worst Θ(n), uniform successful mean (n+1)/2 key comparisons. Empty array has zero key comparisons. Θ(1) extra space.';
const merge=chapter('sorting',3);
merge.trace.rows=[['2 5','1 3 4','empty'],['2 5','3 4','1'],['5','3 4','1 2'],['5','4','1 2 3'],['5','empty','1 2 3 4'],['empty','empty','1 2 3 4 5']];
const hash=chapter('hashing');
hash.diagram={kind:'graph',directed:true,caption:'Five independent bucket heads. Only bucket 2 has multiple nodes; entries link within the same bucket.',nodes:[['b0','0: empty',42,25],['b1','1: empty',160,25],['b2','2',42,90],['k12','12',117,90],['k7','7',192,90],['k2','2',267,90],['b3','3: empty',42,155],['b4','4',160,155],['k4','4',267,155]].map(([id,label,x,y])=>({id,label,x,y})),edges:[['b2','k12'],['k12','k7'],['k7','k2'],['b4','k4']].map(([from,to])=>({from,to,directed:true}))};
const probing=chapter('hashing',1);
probing.explanation.push('For insert with unique keys, remember the first tombstone, but continue until finding the key, a never-used slot, or finishing a full probe cycle. If no duplicate exists, reuse the remembered tombstone; if there is neither a tombstone nor an unused slot, report table full. The fixed C example inserts only distinct positive keys into a table with never-used slots.');
probing.steps[1]='Remember first tombstone; continue checking for duplicates; insert at remembered tombstone or never-used slot, or report full after a cycle.';
const activity=chapter('greedy-technique');
activity.code.source=activity.code.source.replace('if(s[i]>=last)','if(count==0||s[i]>=last)');
const topo=chapter('graph-traversals',2);
topo.code.source=topo.code.source.replace('d[]={0,1,1,2}','d[4]={0}').replace('    for(int i=0;i<4;i++)if(d[i]==0)','    for(int u=0;u<4;u++)for(int v=0;v<4;v++)if(a[u][v])d[v]++;\n    for(int i=0;i<4;i++)if(d[i]==0)').replace('    puts("");','    if(f<4) puts(" cycle"); else puts("");');
chapter('minimum-spanning-trees').complexity+=' Without path compression or rank, a find may follow Θ(V) parents; this simplified example can take O(EV) after sorting.';
chapter('minimum-spanning-trees',1).explanation.push('In this fixed example 99 means no edge; every real weight must be strictly below 99. If the graph is disconnected, this simple loop stops at the boundary instead of producing a full spanning tree. A general implementation needs a separate absence representation and explicit connectivity result.');
chapter('shortest-paths',2).explanation.push('The sample uses 999 as infinity and small integer weights. Real finite path costs must not collide with the sentinel or overflow on addition. After the dynamic program, inspect every diagonal entry; a negative d[k][k] indicates a negative cycle, and reachable pairs passing through it have no finite shortest path.');

})();
