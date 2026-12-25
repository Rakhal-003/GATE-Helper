window.lessons=[];
window.lessons.push(
{
id:'sum',title:'Array sum',group:'Arrays',
idea:'Enter five integers between −10000 and 10000. A running total stores the sum of the prefix already visited.',
steps:['Read five numbers into an array.','Start with total = 0.','Add each value once. After index i the prefix contains i + 1 values.'],
time:'O(n)',space:'O(1) extra beyond the input array',trap:'Index 5 is outside a five-element array. Stop after index 4.',
input:'7 3 9 2 5',expected:'26',
C:`#include <stdio.h>
int main(void) {
    int a[5], total = 0;
    for (int i = 0; i < 5; i++) {
        if (scanf("%d", &a[i]) != 1 || a[i] < -10000 || a[i] > 10000) return 1;
    }
    ARRAY(a, 5);
    for (int i = 0; i < 5; i++) {
        TRACE(i);
        total += a[i];
        TRACE(total);
    }
    printf("%d\\n", total);
    return 0;
}`,
Python:`a = list(map(int, input().split()))
if len(a) != 5 or any(abs(x) > 10000 for x in a):
    raise ValueError("Use five integers from -10000 to 10000")
total = 0
for i in range(len(a)):
    total += a[i]
print(total)`
},
{
id:'factorial',title:'Recursive factorial',group:'Recursion',
idea:'Enter an integer from 0 to 12. Each call waits for the factorial of the next smaller number.',
steps:['Return 1 at n = 0.','Otherwise call factorial(n − 1).','Multiply the returned value by n as the calls unwind.'],
time:'O(n)',space:'O(n) call stack',trap:'0! is 1. A signed 32-bit integer cannot hold 13!, so the example stops at 12.',
input:'5',expected:'120',
C:`#include <stdio.h>
int factorial(int n) {
    TRACE(n);
    if (n == 0) return 1;
    int result = n * factorial(n - 1);
    TRACE(n);
    TRACE(result);
    return result;
}
int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n < 0 || n > 12) return 1;
    printf("%d\\n", factorial(n));
    return 0;
}`,
Python:`def factorial(n):
    if n == 0:
        return 1
    result = n * factorial(n - 1)
    return result

n = int(input())
if not 0 <= n <= 12:
    raise ValueError("Use 0 to 12")
print(factorial(n))`
},
{
id:'fib',title:'Fibonacci table',group:'Dynamic programming',
idea:'Enter an index from 0 to 30. Store each Fibonacci number once so that later states can reuse it.',
steps:['Set F[0] = 0 and F[1] = 1.','For i from 2 through n, add F[i − 1] and F[i − 2].','Read the answer at index n.'],
time:'O(n)',space:'O(n) table',trap:'The value at index n needs n + 1 entries. Handle n = 0 before writing index 1.',
input:'8',expected:'21',
C:`#include <stdio.h>
int main(void) {
    int n, f[31] = {0};
    if (scanf("%d", &n) != 1 || n < 0 || n > 30) return 1;
    if (n > 0) f[1] = 1;
    ARRAY(f, n + 1);
    for (int i = 2; i <= n; i++) {
        TRACE(i);
        f[i] = f[i - 1] + f[i - 2];
        ARRAY(f, n + 1);
    }
    printf("%d\\n", f[n]);
    return 0;
}`,
Python:`n = int(input())
if not 0 <= n <= 30:
    raise ValueError("Use 0 to 30")
f = [0] * (n + 1)
if n > 0:
    f[1] = 1
for i in range(2, n + 1):
    f[i] = f[i - 1] + f[i - 2]
print(f[n])`
},
{
id:'knapsack',title:'0/1 knapsack',group:'Dynamic programming',
idea:'Enter a capacity W from 0 to 20. Choose each item at most once. Items weigh 2, 3 and 4 units and are worth 4, 5 and 7 points respectively.',
steps:['Set the best value for each capacity to zero.','For each item, visit capacities from W down to its weight.','Keep the larger of skipping it and adding its value to the best value for the remaining capacity.'],
time:'O(nW) for n items',space:'O(W) extra',trap:'Ascending capacity order can reuse the current item. At capacity 4 it would incorrectly allow two copies of the first item.',
input:'5',expected:'9',
C:`#include <stdio.h>
int main(void) {
    int W, weight[] = {2, 3, 4}, value[] = {4, 5, 7};
    int best[21] = {0};
    if (scanf("%d", &W) != 1 || W < 0 || W > 20) return 1;
    ARRAY(best, W + 1);
    for (int i = 0; i < 3; i++) {
        TRACE(i);
        for (int c = W; c >= weight[i]; c--) {
            TRACE(c);
            int take = best[c - weight[i]] + value[i];
            if (take > best[c]) best[c] = take;
            ARRAY(best, W + 1);
        }
    }
    printf("%d\\n", best[W]);
    return 0;
}`,
Python:`W = int(input())
if not 0 <= W <= 20:
    raise ValueError("Use 0 to 20")
weight = [2, 3, 4]
value = [4, 5, 7]
best = [0] * (W + 1)
for i in range(len(weight)):
    for c in range(W, weight[i] - 1, -1):
        take = best[c - weight[i]] + value[i]
        best[c] = max(best[c], take)
print(best[W])`
},
{
id:'gcd',title:'Euclidean GCD',group:'Number theory',
idea:'Enter two nonnegative integers up to 1000000, at least one positive. The common divisors of a and b are also the common divisors of b and the remainder a % b.',
steps:['If b is zero, return a.','Compute the remainder before overwriting a.','Replace a with b and b with the remainder. Repeat until b reaches zero.'],
time:'O(log(max(a, b) + 1))',space:'O(1)',trap:'Check the divisor before using %. A zero divisor makes the operation invalid.',
input:'48 18',expected:'6',
C:`#include <stdio.h>
int main(void) {
    int a, b;
    if (scanf("%d%d", &a, &b) != 2) return 1;
    if (a < 0 || b < 0 || a > 1000000 || b > 1000000 || a + b == 0) return 1;
    while (b != 0) {
        TRACE(a);
        TRACE(b);
        int r = a % b;
        TRACE(r);
        a = b;
        b = r;
    }
    TRACE(a);
    TRACE(b);
    printf("%d\\n", a);
    return 0;
}`,
Python:`a, b = map(int, input().split())
if min(a, b) < 0 or max(a, b) > 1000000 or a + b == 0:
    raise ValueError("Use 0 to 1000000 with at least one positive")
while b != 0:
    r = a % b
    a, b = b, r
print(a)`
})
;
(() => {
  const add = (id,title,idea,steps,time,space,trap,c,py,fn='') => {
    const search = ['linear','binary'].includes(id)
    const input = search ? '2 4 7 9 12 18\n9' : '7 3 9 2 5 3'
    const expected = search ? '3' : '2 3 3 5 7 9'
    const C = `#include <stdio.h>
${fn}int main(void) {
    int a[6], n = 6;
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &a[i]) != 1) return 1;
    }
    ARRAY(a, n);
${search ? '    int target, found = -1;\n    if (scanf("%d", &target) != 1) return 1;\n' : ''}${c}
${search ? '    printf("%d\\n", found);' : '    for (int i = 0; i < n; i++) {\n        if (i) printf(" ");\n        printf("%d", a[i]);\n    }\n    printf("\\n");'}
    return 0;
}`
    const Python = `a = list(map(int, input().split()))
n = len(a)
assert n == 6, "Enter six integers"
${search ? 'target = int(input())\nfound = -1\n' : ''}${py}
print(${search ? 'found' : '*a'})`
    window.lessons.push({id,title,group:search?'Searching':'Sorting',idea,steps:[search?'Enter six integers on line one and the target on line two.':'Enter six integers on one line.',...steps],time,space,trap,C,Python,input,expected})
  }
  add('linear','Linear search','Check each element from left to right. The first match gives the smallest matching index, even in an unsorted array.',
    ['Start with −1 for a missing target.','Compare each value with the target.','Stop at the first match and print its zero-based index.'],
    'O(n) worst, O(1) best','O(1)','Index 0 is a successful match. Reserve −1 for failure.',
`    for (int i = 0; i < n; i++) {
        TRACE(i);
        if (a[i] == target) {
            found = i;
            TRACE(found);
            break;
        }
    }`,
`for i in range(n):
    if a[i] == target:
        found = i
        break`)
  add('binary','Binary search','Use ascending order to discard half the remaining interval after each unsuccessful comparison.',
    ['Keep the first line sorted in ascending order. Start with both endpoints included.','Inspect the middle value. Move the lower bound past a smaller value or the upper bound before a larger one.','Print a matching index, or −1 when the interval becomes empty.'],
    'O(log n) worst, O(1) best','O(1)','Using low < high would skip a final one-element interval. With duplicates this version can return any matching index.',
`    int low = 0, high = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        TRACE(low);
        TRACE(high);
        TRACE(mid);
        if (a[mid] == target) {
            found = mid;
            TRACE(found);
            break;
        }
        if (a[mid] < target) low = mid + 1;
        else high = mid - 1;
    }`,
`low, high = 0, n - 1
while low <= high:
    mid = low + (high - low) // 2
    if a[mid] == target:
        found = mid
        break
    if a[mid] < target:
        low = mid + 1
    else:
        high = mid - 1`)
  add('bubble','Bubble sort','Compare adjacent values and swap inversions. Each pass puts a maximum at the right end of the active range.',
    ['Compare neighbors from the left.','Swap only when the left value is larger.','Shrink the range after a pass. Stop if no swap occurred.'],
    'O(n²) worst, O(n) best','O(1)','Early termination requires a complete pass without swaps. Swapping equal values would lose stability.',
`    for (int end = n - 1; end > 0; end--) {
        int swapped = 0;
        for (int j = 0; j < end; j++) {
            TRACE(j);
            if (a[j] > a[j + 1]) {
                int tmp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = tmp;
                swapped = 1;
                ARRAY(a, n);
            }
        }
        if (!swapped) break;
    }`,
`for end in range(n - 1, 0, -1):
    swapped = False
    for j in range(end):
        if a[j] > a[j + 1]:
            a[j], a[j + 1] = a[j + 1], a[j]
            swapped = True
    if not swapped:
        break`)
  add('insertion','Insertion sort','Grow a sorted prefix one element at a time, like placing a new card in your hand.',
    ['Save the next element as the key.','Shift larger prefix values one place to the right.','Write the key into the gap.'],
    'O(n²) worst, O(n) best','O(1)','Save the key before shifting. Moving only strictly larger values preserves the order of equal keys.',
`    for (int i = 1; i < n; i++) {
        int key = a[i], j = i;
        TRACE(key);
        while (j > 0 && a[j - 1] > key) {
            a[j] = a[j - 1];
            j--;
            TRACE(j);
            ARRAY(a, n);
        }
        a[j] = key;
        ARRAY(a, n);
    }`,
`for i in range(1, n):
    key, j = a[i], i
    while j > 0 and a[j - 1] > key:
        a[j] = a[j - 1]
        j -= 1
    a[j] = key`)
  add('selection','Selection sort','Select the minimum from the unsorted suffix and move it to its final position.',
    ['Treat the first unsorted position as the candidate.','Scan the suffix and update the index of the smallest value.','Swap once if necessary and extend the sorted prefix.'],
    'Θ(n²) in all cases','O(1)','Even sorted input needs n(n−1)/2 comparisons. The long-distance swap can reverse equal keys.',
`    for (int i = 0; i < n - 1; i++) {
        int best = i;
        for (int j = i + 1; j < n; j++) {
            if (a[j] < a[best]) best = j;
            TRACE(best);
        }
        if (i != best) {
            int tmp = a[i];
            a[i] = a[best];
            a[best] = tmp;
        }
        ARRAY(a, n);
    }`,
`for i in range(n - 1):
    best = i
    for j in range(i + 1, n):
        if a[j] < a[best]:
            best = j
    if i != best:
        a[i], a[best] = a[best], a[i]`)
  add('merge','Merge sort','Recursively sort the two halves, then merge them by repeatedly choosing the smaller remaining front element.',
    ['Split each half-open interval [lo, hi) at its midpoint until at most one element remains.','Read the two sorted halves into one temporary buffer. Take ties from the left.','Copy the merged range back before returning to the caller.'],
    'Θ(n log n)','O(n) buffer and O(log n) stack','A half-open interval excludes hi. Check that a half still has elements before reading its front.',
`    int tmp[6];
    sort(a, tmp, 0, n);`,
`def sort(a, tmp, lo, hi):
    if hi - lo <= 1:
        return
    mid = (lo + hi) // 2
    sort(a, tmp, lo, mid)
    sort(a, tmp, mid, hi)
    i, j = lo, mid
    for k in range(lo, hi):
        if j == hi or (i < mid and a[i] <= a[j]):
            tmp[k] = a[i]
            i += 1
        else:
            tmp[k] = a[j]
            j += 1
    for k in range(lo, hi):
        a[k] = tmp[k]

sort(a, [0] * n, 0, n)`,
`void sort(int a[], int tmp[], int lo, int hi) {
    if (hi - lo <= 1) return;
    int mid = (lo + hi) / 2;
    sort(a, tmp, lo, mid);
    sort(a, tmp, mid, hi);
    int i = lo, j = mid;
    for (int k = lo; k < hi; k++) {
        if (j == hi || (i < mid && a[i] <= a[j])) {
            tmp[k] = a[i++];
        } else {
            tmp[k] = a[j++];
        }
    }
    for (int k = lo; k < hi; k++) a[k] = tmp[k];
    TRACE(lo);
    TRACE(hi);
    ARRAY(a, 6);
}

`)
})()
;
;(() => {
const graphC = `#include <stdio.h>
int g[5][5] = {
    {0,1,1,0,0},
    {1,0,0,1,1},
    {1,0,0,0,1},
    {0,1,0,0,0},
    {0,1,1,0,0}
};
int seen[5] = {0};
`
const graphPy = `g = [[0,1,1,0,0],
     [1,0,0,1,1],
     [1,0,0,0,1],
     [0,1,0,0,0],
     [0,1,1,0,0]]
seen = [0] * 5
`
window.lessons.push({
id:'bfs',title:'Breadth-first search',group:'Graphs',
idea:'Visit the vertices reachable from a starting vertex in increasing distance. Use this to count hops in an unweighted network.',
steps:['Read a starting vertex from 0 to 4. Mark it and enqueue it.','Remove the oldest vertex and print it.','Scan its matrix row from left to right. Mark and enqueue each unseen neighbor. Repeat until empty.'],
time:'O(V²) with a matrix',space:'O(V) auxiliary',trap:'Mark on insertion. Waiting until removal can queue a vertex more than once.',
input:'0',expected:'0 1 2 3 4',
C:graphC+`int main(void) {
    int start, q[5], first=0, end=0;
    if (scanf("%d",&start)!=1 || start<0 || start>4) return 1;
    seen[start]=1;
    q[end++]=start;
    while (first<end) {
        int u=q[first++];
        TRACE(u);
        printf("%s%d",first==1?"":" ",u);
        for (int v=0; v<5; v++) {
            if (g[u][v] && !seen[v]) {
                seen[v]=1;
                q[end++]=v;
                ARRAY(seen,5);
                ARRAY(q,end);
                TRACE(first);
            }
        }
    }
    printf("\\n");
    return 0;
}`,
Python:graphPy+`start = int(input())
if not 0 <= start < 5:
    raise ValueError("Choose 0 to 4")
seen[start] = 1
q = [start]
first = 0
while first < len(q):
    u = q[first]
    first += 1
    print(u, end="\\n" if first == 5 else " ")
    for v in range(5):
        if g[u][v] and not seen[v]:
            seen[v] = 1
            q.append(v)`
},{
id:'dfs',title:'Depth-first search',group:'Graphs',
idea:'Explore one branch fully before returning to a previous choice. Each recursive call remembers where to resume.',
steps:['Choose a starting vertex from 0 to 4.','Mark and print the current vertex.','For each unvisited neighbor in increasing index order, recurse. Return when the row is exhausted.'],
time:'O(V²) with a matrix',space:'O(V) auxiliary',trap:'Without a visited check, an undirected edge can send the recursion straight back to its parent.',
input:'0',expected:'0 1 3 4 2',
C:graphC+`int count=0;
void visit(int u) {
    seen[u]=1;
    TRACE(u);
    ARRAY(seen,5);
    printf("%s%d",count++?" ":"",u);
    for (int v=0; v<5; v++) {
        if (g[u][v] && !seen[v]) visit(v);
    }
}
int main(void) {
    int start;
    if (scanf("%d",&start)!=1 || start<0 || start>4) return 1;
    visit(start);
    printf("\\n");
    return 0;
}`,
Python:graphPy+`order = []
def visit(u, seen, order):
    seen[u] = 1
    order.append(u)
    for v in range(5):
        if g[u][v] and not seen[v]:
            visit(v, seen, order)

start = int(input())
if not 0 <= start < 5:
    raise ValueError("Choose 0 to 4")
visit(start, seen, order)
print(*order)`
},{
id:'dijkstra',title:'Dijkstra’s shortest paths',group:'Graphs',
idea:'Find the cheapest route from one vertex to every other vertex. Here −1 means no edge, while 0 is a valid cost.',
steps:['Start with distance 0 at the source and a large sentinel elsewhere.','Finalize the unsettled vertex with the smallest finite distance.','Try each outgoing edge. Replace a distance if going through the current vertex costs less. Repeat.'],
time:'O(V²) with a matrix',space:'O(V) auxiliary',trap:'Negative edge weights invalidate the greedy choice. The sentinel must exceed all finite shortest distances.',
input:'0',expected:'0 3 1 4 7',
C:`#include <stdio.h>
int main(void) {
    int g[5][5]={{0,4,1,-1,-1},{4,0,2,1,-1},
        {1,2,0,5,-1},{-1,1,5,0,3},{-1,-1,-1,3,0}};
    int d[5]={999,999,999,999,999}, done[5]={0}, s;
    if (scanf("%d",&s)!=1 || s<0 || s>4) return 1;
    d[s]=0;
    for (int i=0; i<5; i++) {
        int u=-1;
        for (int v=0; v<5; v++)
            if (!done[v] && (u<0 || d[v]<d[u])) u=v;
        if (u<0 || d[u]==999) break;
        done[u]=1;
        TRACE(u);
        ARRAY(done,5);
        for (int v=0; v<5; v++) {
            if (g[u][v]>=0 && d[u]+g[u][v]<d[v]) {
                d[v]=d[u]+g[u][v];
                ARRAY(d,5);
            }
        }
    }
    for (int i=0; i<5; i++) printf("%s%d",i?" ":"",d[i]);
    printf("\\n");
    return 0;
}`,
Python:`g = [[0,4,1,-1,-1], [4,0,2,1,-1],
     [1,2,0,5,-1], [-1,1,5,0,3], [-1,-1,-1,3,0]]
d = [999] * 5
done = [0] * 5
s = int(input())
if not 0 <= s < 5:
    raise ValueError("Choose 0 to 4")
d[s] = 0
for i in range(5):
    u = -1
    for v in range(5):
        if not done[v] and (u < 0 or d[v] < d[u]):
            u = v
    if u < 0 or d[u] == 999:
        break
    done[u] = 1
    for v in range(5):
        if g[u][v] >= 0 and d[u] + g[u][v] < d[v]:
            d[v] = d[u] + g[u][v]
print(*d)`
})
for(const stack of [true,false]){
const name=stack?'stack':'queue'
window.lessons.push({
id:name,title:stack?'Stack · push and pop':'Queue · enqueue and dequeue',group:'Data structures',
idea:stack?'The newest item leaves first, like undoing the most recent edit.':'The oldest item leaves first, like serving a line of customers.',
steps:['Read four integers on one line.',stack?'Push each item at the top.':'Append each item at the rear.',stack?'Decrease the size before reading the top item. Repeat until empty.':'Read the front item and advance the front index. Repeat until empty.'],
time:'O(n) total, O(1) per fixed-array operation',space:'O(n) storage',
trap:stack?'The size points just past the top. Never pop an empty stack.':'The consumed prefix is still in memory. A circular buffer can reuse it.',
input:'2 8 5 9',expected:stack?'9 5 8 2':'2 8 5 9',
C:`#include <stdio.h>
int main(void) {
    int ${name}[4], size=0${stack?'':', front=0'};
    while (size<4) {
        int x;
        if (scanf("%d",&x)!=1) return 1;
        ${name}[size++]=x;
        ARRAY(${name},size);
        TRACE(size);
    }
    while (${stack?'size>0':'front<size'}) {
        int x=${name}[${stack?'--size':'front++'}];
        TRACE(x);
        TRACE(${stack?'size':'front'});
        printf("%d%s",x,${stack?'size>0':'front<size'}?" ":"");
    }
    printf("\\n");
    return 0;
}`,
Python:`values = list(map(int, input().split()))
if len(values) != 4:
    raise ValueError("Enter four integers")
${name} = [0] * 4
size = 0
for x in values:
    ${name}[size] = x
    size += 1
${stack?`while size > 0:
    size -= 1
    x = stack[size]
    print(x, end=" " if size else "\\n")`:`front = 0
while front < size:
    x = queue[front]
    front += 1
    print(x, end=" " if front < size else "\\n")`}`
})
}
})();
;
;(()=>{
const readC=`int a[6];
int main(void) {
    for (int i=0; i<6; i++) {
        if (scanf("%d",&a[i])!=1 || a[i]<-10000 || a[i]>10000) return 1;
    }
    ARRAY(a,6);`
const readPy=`a = list(map(int, input().split()))
if len(a) != 6 or any(abs(x) > 10000 for x in a):
    raise ValueError("Use six integers between -10000 and 10000")`
const sortEnd=`    for (int i=0; i<6; i++) printf("%d%s",a[i],i==5?"\\n":" ");
    return 0;
}`
const sort={group:'Sorting',input:'6 3 -2 8 3 1',expected:'-2 1 3 3 6 8'}
const prompt='Enter six integers from −10000 to 10000 on one line. '
window.lessons.push({
...sort,id:'quick',title:'Quick sort',
idea:prompt+'Partition around the final element, then recursively sort both sides.',
steps:['Choose the last value as pivot.','Move smaller values to the left, then put the pivot between the two regions.','Exclude the pivot from both recursive calls.'],
time:'Average O(n log n), worst O(n²)',space:'Average O(log n), worst O(n) stack',
trap:'Sorted or equal input produces one-sided partitions with this pivot rule.',
C:`#include <stdio.h>
void quick(int a[], int lo, int hi) {
    if (lo >= hi) return;
    int pivot=a[hi], p=lo;
    TRACE(pivot);
    for (int j=lo; j<hi; j++) {
        if (a[j]<pivot) {
            int t=a[p]; a[p]=a[j]; a[j]=t;
            p++;
            ARRAY(a,6);
        }
    }
    a[hi]=a[p]; a[p]=pivot;
    TRACE(p);
    ARRAY(a,6);
    quick(a,lo,p-1);
    quick(a,p+1,hi);
}
${readC}
    quick(a,0,5);
${sortEnd}`,
Python:`${readPy}
def quick(lo, hi):
    if lo >= hi:
        return
    pivot = a[hi]
    p = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[p], a[j] = a[j], a[p]
            p += 1
    a[hi], a[p] = a[p], a[hi]
    quick(lo, p-1)
    quick(p+1, hi)

quick(0, 5)
print(*a)`
},{
...sort,id:'heap',title:'Heap sort',
idea:prompt+'A max heap places the largest remaining value at the root.',
steps:['Sift each internal node down, starting with the last parent.','Swap the root with the final heap element.','Shrink the heap and restore its order by sifting down.'],
time:'Worst O(n log n)',space:'O(1) auxiliary',
trap:'Use the reduced heap size so the sorted suffix stays untouched.',
C:`#include <stdio.h>
void sift(int a[], int i, int n) {
    while (2*i+1<n) {
        int child=2*i+1;
        if (child+1<n && a[child+1]>a[child]) child++;
        if (a[i]>=a[child]) break;
        int t=a[i]; a[i]=a[child]; a[child]=t;
        i=child;
        ARRAY(a,6);
    }
}
${readC}
    for (int i=2; i>=0; i--) sift(a,i,6);
    for (int end=5; end>0; end--) {
        int t=a[0]; a[0]=a[end]; a[end]=t;
        TRACE(end);
        ARRAY(a,6);
        sift(a,0,end);
    }
${sortEnd}`,
Python:`${readPy}
def sift(a, i, n):
    while 2*i+1 < n:
        child = 2*i+1
        if child+1 < n and a[child+1] > a[child]:
            child += 1
        if a[i] >= a[child]:
            break
        a[i], a[child] = a[child], a[i]
        i = child

for i in range(2, -1, -1):
    sift(a, i, 6)
for end in range(5, 0, -1):
    a[0], a[end] = a[end], a[0]
    sift(a, 0, end)
print(*a)`
},{
id:'prefix',title:'Prefix sums',group:'Arrays',input:'3 7 -2 5 4 6',expected:'14',
idea:prompt+'Compute the sum from index 1 through 4 inclusive, using zero-based indices.',
steps:['Start the prefix array with zero.','Append the running total after each value.','Subtract prefix[1] from prefix[5] to isolate indices 1 through 4.'],
time:'O(n) build, O(1) per query',space:'O(n) auxiliary',
trap:'For an inclusive range [L,R], subtract prefix[L] from prefix[R+1].',
C:`#include <stdio.h>
${readC}
    int prefix[7]={0};
    for (int i=0; i<6; i++) {
        prefix[i+1]=prefix[i]+a[i];
        ARRAY(prefix,i+2);
    }
    int result=prefix[5]-prefix[1];
    TRACE(result);
    printf("%d\\n",result);
    return 0;
}`,
Python:`${readPy}
prefix = [0]
for x in a:
    prefix.append(prefix[-1] + x)
result = prefix[5] - prefix[1]
print(result)`
},{
id:'kadane',title:'Kadane’s maximum subarray',group:'Dynamic programming',input:'-2 4 -1 3 -7 2',expected:'6',
idea:prompt+'Find the largest sum of any nonempty contiguous block.',
steps:['Initialize both sums with the first value.','At each value, start a new block or extend the old one, whichever is larger.','Keep the largest sum seen anywhere.'],
time:'O(n)',space:'O(1) auxiliary',trap:'Starting best at zero gives a wrong answer when every value is negative.',
C:`#include <stdio.h>
${readC}
    int ending=a[0], best=a[0];
    for (int i=1; i<6; i++) {
        ending=ending>0 ? ending+a[i] : a[i];
        if (ending>best) best=ending;
        TRACE(i);
        TRACE(ending);
        TRACE(best);
    }
    printf("%d\\n",best);
    return 0;
}`,
Python:`${readPy}
ending = best = a[0]
for i in range(1, len(a)):
    ending = max(a[i], ending + a[i])
    best = max(best, ending)
print(best)`
})
})();

// Fixed oracles, independent of the submitted program. The sample always runs first.
;(() => {
  const sort = [['6 5 4 3 2 1','1 2 3 4 5 6'],['-2 -2 -2 -2 -2 -2','-2 -2 -2 -2 -2 -2']]
  const extra = {
    sum: [['0 0 0 0 0','0'],['-10000 4 8 9 10000','21']],
    factorial: [['0','1'],['12','479001600']],
    fib: [['0','0'],['30','832040']],
    knapsack: [['0','0'],['9','16']],
    gcd: [['0 17','17'],['1000000 0','1000000']],
    linear: [['9 9 1 2 3 4\n9','0'],['6 7 8 9 10 11\n5','-1']],
    binary: [['-6 -2 0 3 7 15\n15','5'],['1 2 3 4 5 6\n0','-1']],
    bubble:sort, insertion:sort, selection:sort, merge:sort, quick:sort, heap:sort,
    bfs: [['4','4 1 2 0 3'],['3','3 1 0 4 2']],
    dfs: [['4','4 1 0 2 3'],['3','3 1 0 2 4']],
    dijkstra: [['4','7 4 6 3 0'],['1','3 0 2 1 4']],
    stack: [['0 0 0 0','0 0 0 0'],['-2 3 4 5','5 4 3 -2']],
    queue: [['0 0 0 0','0 0 0 0'],['-2 3 4 5','-2 3 4 5']],
    prefix: [['3 0 0 0 0 4','0'],['-1 -2 -3 -4 -5 -6','-14']],
    kadane: [['-8 -2 -5 -6 -7 -9','-2'],['0 0 0 0 0 0','0']]
  }
  for(const lesson of window.lessons){
    lesson.tests=[{input:lesson.input,expected:lesson.expected},
      ...extra[lesson.id].map(([input,expected])=>({input,expected}))]
  }
})()
