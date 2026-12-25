// Each exercise expands to a standalone C program and a standalone Python program.
;(()=>{
function add(id,title,group,range,idea,steps,time,space,trap,cases,c,py,helpers='',definitions=''){
 const [n,low,high]=range
 const tests=cases.map(([input,expected])=>({input,expected:String(expected)}))
 const C=`#include <stdio.h>
${helpers}int main(void) {
    int a[${n}];
    for (int i = 0; i < ${n}; i++) {
        if (scanf("%d", &a[i]) != 1 || a[i] < ${low} || a[i] > ${high}) return 1;
    }
    ARRAY(a, ${n});
${c}
    return 0;
}`
 const Python=`${definitions}a = list(map(int, input().split()))
if len(a) != ${n} or any(x < ${low} or x > ${high} for x in a):
    raise ValueError("Use ${n} integer(s) from ${low} to ${high}")
${py}`
 window.lessons.push({id,title,group,idea:`Enter ${n} integer(s) from ${low} to ${high} on one line. ${idea}`,
   steps,time,space,trap,tests,...tests[0],C,Python})
}
const six=[6,-99,99], dp='Dynamic programming', graphs='Graphs', trees='Trees'
add('swapstruct','Pointers and structs','C fundamentals',[2,-99,99],
'Swap two fields. C passes the address of a record and Python passes a mutable dictionary.',
['Collect the first and second values into a record.','Save the first field before overwriting it.','Change both fields through the same record and print their new order.'],
'O(1)','O(1)','Swapping local copies leaves the caller unchanged.',
[['2 7','7 2'],['0 0','0 0'],['-9 4','4 -9']],
`    Pair pair = {a[0], a[1]};
    swap(&pair);
    printf("%d %d", pair.x, pair.y);`,
`pair = {"x": a[0], "y": a[1]}
swap(pair)
print(pair["x"], pair["y"])`,
`typedef struct { int x, y; } Pair;
void swap(Pair *p) {
    int old = p->x;
    TRACE(old);
    p->x = p->y;
    p->y = old;
}

`,`def swap(pair):
    old = pair["x"]
    pair["x"] = pair["y"]
    pair["y"] = old

`)

add('transpose','Transpose a 2-D array','Arrays',six,
'Read a 2 × 3 matrix row by row. Print its transpose as three rows of two numbers.',
['Map flat position 3r + c to row r and column c.','Choose a column first.','Print that column from top to bottom.'],
'O(rc)','O(rc) matrix','The output row count is the original column count.',
[['1 2 3 4 5 6','1 4\n2 5\n3 6'],['0 0 0 0 0 0','0 0\n0 0\n0 0'],['-1 0 1 2 3 4','-1 2\n0 3\n1 4']],
`    int m[2][3];
    for (int i = 0; i < 6; i++) m[i/3][i%3] = a[i];
    for (int col = 0; col < 3; col++) {
        TRACE(col);
        printf("%d %d\\n", m[0][col], m[1][col]);
    }`,
`m = [a[:3], a[3:]]
for col in range(3):
    print(m[0][col], m[1][col])`)

add('bits','Count set bits','Bit manipulation',[1,0,65535],
'Find the number of ones in the binary representation.',
['Start at zero ones.','Clear the least significant set bit with x & (x - 1).','Count the iterations until x becomes zero.'],
'O(k + 1) for k set bits','O(1)','Use bitwise AND. Logical AND produces a truth value.',
[['13',3],['0',0],['65535',16]],
`    int x = a[0], count = 0;
    while (x) {
        x &= x - 1;
        count++;
        TRACE(x);
    }
    printf("%d", count);`,
`x = a[0]
count = 0
while x:
    x &= x - 1
    count += 1
print(count)`)

add('listops','Linked list insert, delete and reverse','Data structures',six,
'Insert the first five keys at the head. Remove the first occurrence of the sixth key in that list, then reverse and print.',
['Prepend each node and save its successor.','Walk from the head and bypass the first match, including a possible head match.','Save the next node before reversing each link.'],
'O(n)','O(n) nodes, O(1) extra','Head insertion puts the last input key first. For duplicates this removes the last match in input order.',
[['1 2 3 4 5 3','1 2 4 5'],['2 1 2 4 2 2','2 1 2 4'],['1 2 3 4 5 9','1 2 3 4 5']],
`    Node nodes[5], *head = NULL;
    for (int i = 0; i < 5; i++) {
        nodes[i].key = a[i];
        nodes[i].next = head;
        head = &nodes[i];
    }
    Node **link = &head;
    while (*link && (*link)->key != a[5]) link = &(*link)->next;
    if (*link) *link = (*link)->next;
    Node *prev = NULL;
    while (head) {
        Node *next = head->next;
        head->next = prev;
        prev = head;
        TRACE(prev->key);
        head = next;
    }
    for (; prev; prev = prev->next)
        printf("%d%s", prev->key, prev->next ? " " : "");`,
`head = None
for key in a[:5]:
    head = [key, head]
dummy = [None, head]
node = dummy
while node[1] and node[1][0] != a[5]:
    node = node[1]
if node[1]:
    node[1] = node[1][1]
head = dummy[1]
prev = None
while head:
    nxt = head[1]
    head[1] = prev
    prev = head
    head = nxt
while prev:
    print(prev[0], end=" " if prev[1] else "")
    prev = prev[1]`,
`typedef struct Node {
    int key;
    struct Node *next;
} Node;

`)

add('traversals','Binary tree traversals',trees,[7,-99,99],
'Use seven level-order keys in a perfect binary tree. Print preorder, inorder and postorder on separate lines.',
['Index children at 2i + 1 and 2i + 2.','Visit the root before, between or after its children.','Restart from the root for each order.'],
'O(n)','O(log n) stack for this perfect tree, plus output','The left subtree comes first in all three traversals.',
[['1 2 3 4 5 6 7','1 2 4 5 3 6 7\n4 2 5 1 6 3 7\n4 5 2 6 7 3 1'],['0 0 0 0 0 0 0','0 0 0 0 0 0 0\n0 0 0 0 0 0 0\n0 0 0 0 0 0 0'],['4 2 6 1 3 5 7','4 2 1 3 6 5 7\n1 2 3 4 5 6 7\n1 3 2 5 7 6 4']],
`    for (int order = 0; order < 3; order++) {
        count = 0;
        visit(a, 0, order);
        for (int i = 0; i < 7; i++)
            printf("%d%s", result[i], i == 6 ? "\\n" : " ");
    }`,
`for order in range(3):
    result = []
    visit(0, order)
    print(*result)`,
`int result[7], count;
void visit(int *a, int i, int order) {
    if (i >= 7) return;
    TRACE(i);
    if (order == 0) result[count++] = a[i];
    visit(a, 2*i+1, order);
    if (order == 1) result[count++] = a[i];
    visit(a, 2*i+2, order);
    if (order == 2) result[count++] = a[i];
}

`,`def visit(i, order):
    if i >= 7:
        return
    if order == 0:
        result.append(a[i])
    visit(2*i + 1, order)
    if order == 1:
        result.append(a[i])
    visit(2*i + 2, order)
    if order == 2:
        result.append(a[i])

`)

add('bst','BST insertion and search',trees,six,
'Insert the first five keys into a binary search tree, placing duplicates on the right. Print the zero-based depth of the sixth key or -1 if absent.',
['Start with the first key as root.','Follow left links for smaller keys and right links otherwise. Insert at a missing link.','Search from the root and stop at the first match.'],
'O(n²) worst-case build, O(h) search','O(n)','A sorted sequence produces a chain. Search can visit every node.',
[['5 2 8 1 4 4',2],['2 2 2 2 2 2',0],['1 2 3 4 5 6',-1]],
`    int child[5][2];
    for (int i = 0; i < 5; i++) {
        child[i][0] = child[i][1] = -1;
        if (!i) continue;
        int p = 0;
        while (child[p][a[i] >= a[p]] != -1)
            p = child[p][a[i] >= a[p]];
        child[p][a[i] >= a[p]] = i;
    }
    int p = 0, depth = 0;
    while (p != -1 && a[p] != a[5]) {
        TRACE(p);
        p = child[p][a[5] >= a[p]];
        depth++;
    }
    printf("%d", p == -1 ? -1 : depth);`,
`child = [[-1, -1] for _ in range(5)]
for i in range(1, 5):
    p = 0
    while child[p][a[i] >= a[p]] != -1:
        p = child[p][a[i] >= a[p]]
    child[p][a[i] >= a[p]] = i
p = depth = 0
while p != -1 and a[p] != a[5]:
    p = child[p][a[5] >= a[p]]
    depth += 1
print(-1 if p == -1 else depth)`)

add('chains','Hashing with separate chaining','Hashing',[6,0,99],
'Insert the first five keys into three chains by key modulo 3. Print the frequency of the sixth key in its chain.',
['Use -1 for each empty chain.','Link each inserted key to the previous head in its bucket.','Follow only the query chain and count exact matches.'],
'O(n) build, O(n) worst-case query','O(n + buckets)','Different keys can hash to the same bucket. Check equality.',
[['2 5 2 8 11 2',2],['0 0 0 0 0 0',5],['1 4 7 10 13 16',0]],
`    int head[3] = {-1, -1, -1}, next[5], count = 0;
    for (int i = 0; i < 5; i++) {
        int b = a[i] % 3;
        next[i] = head[b];
        head[b] = i;
        ARRAY(head, 3);
    }
    for (int j = head[a[5] % 3]; j != -1; j = next[j])
        if (a[j] == a[5]) count++;
    printf("%d", count);`,
`head = [-1] * 3
link = [-1] * 5
for i in range(5):
    b = a[i] % 3
    link[i] = head[b]
    head[b] = i
j = head[a[5] % 3]
count = 0
while j != -1:
    count += a[j] == a[5]
    j = link[j]
print(count)`)

add('probing','Open addressing with linear probing','Hashing',[5,0,99],
'Insert five keys, including duplicates, into five slots. Print the zero-based slot chosen for each key.',
['Hash each key modulo five.','Advance one slot at a time until an empty slot appears.','Wrap at slot five and record the chosen position.'],
'O(n²) worst case for n insertions','O(n)','A full table requires a stopping condition. This exercise inserts exactly five keys into five empty slots.',
[['4 9 14 0 2','4 0 1 2 3'],['0 0 0 0 0','0 1 2 3 4'],['2 1 3 4 0','2 1 3 4 0']],
`    int table[5] = {-1, -1, -1, -1, -1};
    for (int i = 0; i < 5; i++) {
        int p = a[i] % 5;
        while (table[p] != -1) p = (p + 1) % 5;
        table[p] = a[i];
        ARRAY(table, 5);
        printf("%s%d", i ? " " : "", p);
    }`,
`table = [-1] * 5
for i, key in enumerate(a):
    p = key % 5
    while table[p] != -1:
        p = (p + 1) % 5
    table[p] = key
    print(p, end=" " if i < 4 else "")`)

add('lis','Longest increasing subsequence',dp,six,
'Print the length of a strictly increasing subsequence of maximum length. You may skip values.',
['Each position starts a subsequence of length one.','Extend an earlier subsequence only if its final value is smaller.','Take the maximum over all ending positions.'],
'O(n²)','O(n)','Equal adjacent values cannot both extend a strictly increasing subsequence.',
[['3 1 2 2 5 4',3],['9 9 9 9 9 9',1],['-3 -2 -1 0 1 2',6]],
`    int length[6] = {0}, best = 1;
    for (int i = 0; i < 6; i++) {
        length[i] = 1;
        for (int j = 0; j < i; j++)
            if (a[j] < a[i] && length[j]+1 > length[i])
                length[i] = length[j]+1;
        if (length[i] > best) best = length[i];
        ARRAY(length, 6);
    }
    printf("%d", best);`,
`length = [1] * len(a)
for i in range(len(a)):
    for j in range(i):
        if a[j] < a[i]:
            length[i] = max(length[i], length[j] + 1)
print(max(length))`)

add('lcs','Longest common subsequence',dp,[8,-99,99],
'Compare the first four numbers with the last four. Find the length of their longest common subsequence.',
['Give every empty prefix score zero.','On a match add one to the diagonal score.','Otherwise skip one of the two end values and keep the larger score.'],
'O(mn)','O(mn)','A subsequence can skip positions. A substring must be contiguous.',
[['1 2 3 4 1 3 2 4',3],['1 1 1 1 2 2 2 2',0],['1 2 3 4 1 2 3 4',4]],
`    int d[5][5] = {0};
    for (int i = 1; i <= 4; i++) {
        for (int j = 1; j <= 4; j++) {
            int up = d[i-1][j], left = d[i][j-1];
            if (a[i-1] == a[4+j-1]) d[i][j] = d[i-1][j-1] + 1;
            else d[i][j] = up > left ? up : left;
        }
        ARRAY(d[i], 5);
    }
    printf("%d", d[4][4]);`,
`d = [[0] * 5 for _ in range(5)]
for i in range(1, 5):
    for j in range(1, 5):
        if a[i-1] == a[4+j-1]:
            d[i][j] = d[i-1][j-1] + 1
        else:
            d[i][j] = max(d[i-1][j], d[i][j-1])
print(d[4][4])`)

add('matrixchain','Matrix-chain multiplication',dp,[5,1,100],
'Five dimensions define four matrices. Matrix i has dimensions a[i] × a[i+1]. Minimize scalar multiplications without reordering.',
['A single matrix costs zero.','Fill intervals from short to long.','Try all splits k and add the cost of multiplying the two resulting matrices.'],
'O(n³)','O(n²)','The right dimension of matrix j is a[j+1].',
[['40 20 30 10 30',26000],['1 1 1 1 1',3],['10 10 10 10 10',3000]],
`    int d[4][4] = {0};
    for (int len = 2; len <= 4; len++) {
        for (int i = 0; i + len <= 4; i++) {
            int j = i + len - 1;
            d[i][j] = 4000000;
            for (int k = i; k < j; k++) {
                int cost = d[i][k] + d[k+1][j] + a[i]*a[k+1]*a[j+1];
                if (cost < d[i][j]) d[i][j] = cost;
                TRACE(cost);
            }
        }
    }
    printf("%d", d[0][3]);`,
`d = [[0] * 4 for _ in range(4)]
for length in range(2, 5):
    for i in range(5 - length):
        j = i + length - 1
        d[i][j] = 4000000
        for k in range(i, j):
            cost = d[i][k] + d[k+1][j] + a[i]*a[k+1]*a[j+1]
            d[i][j] = min(d[i][j], cost)
print(d[0][3])`)

add('coins','Minimum coin change',dp,[1,0,30],
'Pay the entered amount with as few coins as possible. Use unlimited copies of 1, 3 and 4.',
['Amount zero needs no coins.','For each amount, try every coin that fits.','Add one to the best smaller solution and minimize.'],
'O(amount × denominations)','O(amount)','Greedy takes 4 + 1 + 1 for 6. Two coins of value 3 do better.',
[['6',2],['0',0],['11',3]],
`    int coin[3] = {1, 3, 4}, d[31] = {0};
    for (int x = 1; x <= a[0]; x++) {
        d[x] = x;
        for (int i = 0; i < 3; i++) {
            int c = coin[i];
            if (c <= x && 1+d[x-c] < d[x]) d[x] = 1+d[x-c];
        }
        ARRAY(d, x+1);
    }
    printf("%d", d[a[0]]);`,
`d = [0] * (a[0] + 1)
for x in range(1, a[0] + 1):
    d[x] = x
    for c in (1, 3, 4):
        if c <= x:
            d[x] = min(d[x], 1 + d[x-c])
print(d[a[0]])`)

const pairs=[8,0,3]
add('topo','Topological sort',graphs,pairs,
'Use four directed edges u v on vertices 0–3. Print the smallest available source at each step or -1 if a cycle exists. Repeated edges count separately.',
['Count incoming edges.','Take the lowest unprocessed vertex of indegree zero.','Remove outgoing edges. If no source exists before completion, report a cycle.'],
'O(V² + VE) with repeated scans','O(V) extra','Never report a partial ordering as a valid order.',
[['0 1 0 2 1 3 2 3','0 1 2 3'],['0 1 1 2 2 0 2 3','-1'],['3 2 2 1 1 0 3 2','3 2 1 0']],
`    int degree[4] = {0}, order[4];
    for (int e = 0; e < 8; e += 2) degree[a[e+1]]++;
    for (int i = 0; i < 4; i++) {
        int u = 0;
        while (u < 4 && degree[u] != 0) u++;
        if (u == 4) {
            printf("-1");
            return 0;
        }
        order[i] = u;
        degree[u] = -1;
        for (int e = 0; e < 8; e += 2)
            if (a[e] == u) degree[a[e+1]]--;
        ARRAY(degree, 4);
    }
    for (int i = 0; i < 4; i++) printf("%s%d", i ? " " : "", order[i]);`,
`degree = [0] * 4
order = []
for e in range(0, 8, 2):
    degree[a[e+1]] += 1
for i in range(4):
    if 0 not in degree:
        break
    u = degree.index(0)
    order.append(u)
    degree[u] = -1
    for e in range(0, 8, 2):
        if a[e] == u:
            degree[a[e+1]] -= 1
if len(order) < 4:
    print(-1)
else:
    print(*order)`)

const findC=`int root(int *parent, int x) {
    while (parent[x] != x) x = parent[x];
    return x;
}

`, findPy=`def root(x):
    while parent[x] != x:
        x = parent[x]
    return x

`
add('unionfind','Union-find components',graphs,pairs,
'Read four undirected edges u v among vertices 0–3. Count connected components, including isolated vertices.',
['Give each vertex its own parent.','Follow parents until a vertex points to itself.','Join distinct roots and subtract one component per successful join.'],
'O(EV + V) worst case without balancing','O(V)','A repeated edge or self-loop cannot merge two different components.',
[['0 1 1 2 2 0 0 1',2],['0 0 1 1 2 2 3 3',4],['0 1 1 2 2 3 3 0',1]],
`    int parent[4] = {0, 1, 2, 3}, count = 4;
    for (int e = 0; e < 8; e += 2) {
        int u = root(parent, a[e]), v = root(parent, a[e+1]);
        if (u != v) {
            parent[u] = v;
            count--;
        }
        ARRAY(parent, 4);
    }
    printf("%d", count);`,
`parent = list(range(4))
count = 4
for e in range(0, 8, 2):
    u, v = root(a[e]), root(a[e+1])
    if u != v:
        parent[u] = v
        count -= 1
print(count)`,findC,findPy)

const weights='Read weights of the undirected edges 01, 02, 03, 12, 13, 23 in this order. Print the minimum spanning tree cost.',
mstTests=[['1 5 6 2 4 3',6],['0 0 0 0 0 0',0],['-2 4 3 5 -2 6',0]]
add('kruskal','Kruskal minimum spanning tree',graphs,six,weights,
['Choose the lightest unprocessed edge.','Check whether its endpoints already belong to the same tree.','Join distinct components and add only accepted weights.'],
'O(E² + EV) with repeated minimum scans','O(E + V)','Taking the three cheapest edges can create a cycle.',
mstTests,
`    int u[6] = {0,0,0,1,1,2}, v[6] = {1,2,3,2,3,3};
    int parent[4] = {0,1,2,3}, used[6] = {0}, total = 0;
    for (int i = 0; i < 6; i++) {
        int e = -1;
        for (int j = 0; j < 6; j++)
            if (!used[j] && (e < 0 || a[j] < a[e])) e = j;
        used[e] = 1;
        int x = root(parent, u[e]), y = root(parent, v[e]);
        if (x != y) {
            parent[x] = y;
            total += a[e];
            TRACE(total);
        }
    }
    printf("%d", total);`,
`edges = [(0,1), (0,2), (0,3), (1,2), (1,3), (2,3)]
parent = list(range(4))
used = [False] * 6
total = 0
for i in range(6):
    e = -1
    for j in range(6):
        if not used[j] and (e < 0 or a[j] < a[e]):
            e = j
    used[e] = True
    u, v = edges[e]
    x, y = root(u), root(v)
    if x != y:
        parent[x] = y
        total += a[e]
print(total)`,findC,findPy)

add('prim','Prim minimum spanning tree',graphs,six,weights,
['Start with vertex 0.','Scan edges with exactly one endpoint inside the tree.','Add the cheapest crossing edge and repeat until all vertices are included.'],
'O(VE) with a full edge scan','O(V) beyond the edge list','The cheapest edge entirely outside the tree cannot extend it yet.',
mstTests,
`    int u[6] = {0,0,0,1,1,2}, v[6] = {1,2,3,2,3,3};
    int inside[4] = {1,0,0,0}, total = 0;
    for (int i = 1; i < 4; i++) {
        int best = -1;
        for (int j = 0; j < 6; j++) {
            if (inside[u[j]] == inside[v[j]]) continue;
            if (best < 0 || a[j] < a[best]) best = j;
        }
        inside[u[best]] = inside[v[best]] = 1;
        total += a[best];
        ARRAY(inside, 4);
        TRACE(total);
    }
    printf("%d", total);`,
`edges = [(0,1), (0,2), (0,3), (1,2), (1,3), (2,3)]
inside = [True, False, False, False]
total = 0
for i in range(3):
    best = -1
    for j, (u, v) in enumerate(edges):
        if inside[u] == inside[v]:
            continue
        if best < 0 or a[j] < a[best]:
            best = j
    u, v = edges[best]
    inside[u] = inside[v] = True
    total += a[best]
print(total)`)

add('calltree','Recursion tree call count','Recursion',[1,0,6],
'Count all calls to a function that makes two calls at depth one less until it reaches zero.',
['Count a leaf as one call.','Count each subtree separately.','Include the current call in the total.'],
'O(2ⁿ)','O(n) stack','Two subtrees with identical results still require two calls.',
[['3',15],['0',1],['6',127]],
`    printf("%d", calls(a[0]));`,
`print(calls(a[0]))`,
`int calls(int depth) {
    TRACE(depth);
    if (!depth) return 1;
    int left = calls(depth-1);
    int right = calls(depth-1);
    return 1 + left + right;
}

`,`def calls(depth):
    if depth == 0:
        return 1
    left = calls(depth-1)
    right = calls(depth-1)
    return 1 + left + right

`)

add('hanoi','Tower of Hanoi moves','Recursion',[1,1,5],
'Move the requested number of disks from A to C using B. Print each move as two letters, one move per line.',
['Move the upper stack to the spare peg.','Transfer the largest disk to the destination.','Move the upper stack from the spare peg to the destination.'],
'O(2ⁿ)','O(n) stack','The spare peg changes roles between recursive calls.',
[['2','AB\nAC\nBC'],['1','AC'],['3','AC\nAB\nCB\nAC\nBA\nBC\nAC']],
`    move(a[0], 'A', 'C', 'B');`,
`move(a[0], "A", "C", "B")`,
`void move(int n, char src, char dst, char spare) {
    if (n == 0) return;
    move(n-1, src, spare, dst);
    TRACE(n);
    printf("%c%c\\n", src, dst);
    move(n-1, spare, dst, src);
}

`,`def move(n, src, dst, spare):
    if n == 0:
        return
    move(n-1, src, spare, dst)
    print(src + dst)
    move(n-1, spare, dst, src)

`)

add('predict','What does this print? Recursive output','Output prediction',[1,0,5],
'Predict the digit sequence before running. Each call prints its argument on entry and again after its child returns. Zero prints once.',
['Write down the current digit.','For a positive digit, trace the call with one less.','Append the original digit on return from that child.'],
'O(n)','O(n) stack','The base case returns before the second print.',
[['3','3210123'],['0','0'],['5','54321012345']],
`    show(a[0]);`,
`show(a[0])`,
`void show(int n) {
    TRACE(n);
    printf("%d", n);
    if (!n) return;
    show(n-1);
    printf("%d", n);
}

`,`def show(n):
    print(n, end="")
    if n == 0:
        return
    show(n-1)
    print(n, end="")

`)
})()
