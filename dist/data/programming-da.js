// DA Section 4: original Python-first lessons. Each chapter is independently readable.
(() => {
const pythonRef='GATE 2027 DA syllabus, Section 4 (uploaded official PDF); Python Tutorial (https://docs.python.org/3/tutorial/); Learning Python, Mark Lutz (uploaded book, core types, statements, functions, classes).';
const dsRef='GATE 2027 DA syllabus, Section 4 (uploaded official PDF); Goodrich, Tamassia & Goldwasser, Data Structures and Algorithms in Python (uploaded book, chapters 3–14); MIT 6.006 (https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/).';
const flow=(caption,...labels)=>({kind:'flow',labels,caption});
const graph=(caption,nodes,edges)=>({kind:'graph',caption,nodes:nodes.map(([id,label,x,y])=>({id,label,x,y})),edges:edges.map(([from,to])=>({from,to}))});
const chapter=(title,explanation,steps,diagram,headers,rows,source,output,complexity,exam,practice)=>({
 title,explanation,steps,diagram,trace:{headers,rows},code:{language:'Python',source,output},complexity,
 exam:{type:exam[0],question:exam[1],steps:exam[2],answer:exam[3],trap:exam[4]},practice
});
const lesson=(id,title,source,goal,prerequisites,chapters,studio=[])=>({id:'da-ds/'+id,title,source,goal,prerequisites,chapters,studio});
window.daProgrammingLessons=[
lesson('python/programming-in-python','Programming in Python',pythonRef,'Read Python precisely, reason about object references and control flow, then build programs with functions and collections.',['Basic arithmetic','Boolean reasoning'],[
chapter('Values, variables, types and expressions',[
'A Python name refers to an object. Assignment binds a name; it does not declare a fixed storage type. The object has a type such as int (whole number), float (approximate real number), bool, str or NoneType. The same name can later refer to another object. An expression computes a value; a statement such as assignment changes program state.',
'Use +, −, *, /, //, %, and ** for addition, subtraction, multiplication, true division, floor division, remainder and exponentiation. In Python code write - for minus. For integer operands, // rounds the quotient down, not toward zero, so -7//3 is -3 and -7%3 is 2. Together a == (a//b)*b + a%b for nonzero integer b. ** associates right-to-left; ordinary subtraction associates left-to-right. Comparisons yield booleans.',
'input() returns a string; int(input()) converts integer-shaped text, and invalid conversion raises ValueError. print() displays a value followed by a newline. Do not confuse numeric addition 2+3 with concatenation "2"+"3". Python integers have arbitrary precision subject to resources; floats cannot represent every decimal exactly.'
],['Evaluate the right-hand side; multiplication and exponentiation have higher precedence than addition.','Bind the resulting objects to names.','Check quotient and remainder together using the division identity.','Display the values.'],flow('A name is bound to an evaluated value','expression','evaluate by precedence','bind name','print value'),['Expression','Evaluation','Result'],[['7//3','floor(2.333...)','2'],['-7//3','floor(-2.333...)','-3'],['-7%3','-7 - (-3)*3','2'],['2**3**2','2**(3**2)','512']],
`a, b = -7, 3
q, r = a // b, a % b
print(q, r, q*b+r)
print(2**3**2)
text = "12"
print(int(text) + 3)
`,'-3 2 -7\n512\n15\n','For fixed-size operands these are constant-count operations; large integer arithmetic depends on bit length.', ['NAT-style','Find the result of 17//5 + 17%5 * 2**2.',['17//5 = 3.','17%5 = 2 and 2**2 = 4.','Multiply before adding: 3 + 8.'],'11','Do not process all operators left-to-right; / and // are different.'],[['What is -11//4?','-3; floor rounds downward.'],['What is the type of 6/3?','float; the value is 2.0.']]),
chapter('Boolean logic and control flow',[
'Programs choose different actions depending on conditions. if tests the first condition, elif checks another only when earlier conditions were false, and else handles remaining cases. Indentation defines which statements belong to a block. False, None, numeric zero and empty collections are false in Boolean contexts.',
'and evaluates its right operand only if the left is truthy; or evaluates it only if the left is falsy. Both return an operand object, not necessarily True or False. This is why a guard such as d != 0 and n/d > 2 avoids division by zero. not always returns a bool. Comparison chaining 1 < x < 5 tests both inequalities with x evaluated once.',
'For iteration, for x in iterable consumes items one at a time. range(start, stop, step) excludes stop; a negative step gives a descending sequence when the bounds permit it. while repeatedly evaluates a condition. break exits the nearest loop and continue starts its next iteration. Track counters with a table, including skipped iterations.'
],['Start total at zero.','For each i from 1 up to but not including 7, test parity.','Even numbers skip addition; odd numbers increase total.','After the loop, print total.'],flow('Control-flow skeleton','next i','test i % 2','skip even / add odd','loop back or finish'),['i','Condition','total after'],[['1','odd','1'],['2','even: continue','1'],['3','odd','4'],['4','even','4'],['5','odd','9'],['6','even','9']],
`total = 0
for i in range(1, 7):
    if i % 2 == 0:
        continue
    total += i
print(total)
x, y = 8, 0
print(y != 0 and x / y > 2)
`,'9\nFalse\n','O(n) loop iterations for n generated values, O(1) additional scalar variables.', ['NAT-style','x=0. For i in range(2,9,2), add i to x, then break if x>9. What is x?',['range produces 2,4,6,8 in that order.','After 2 and 4, x=2 and 6.','After 6, x=12; break before 8.'],'12','break occurs after the addition in this question.'],[['What does list(range(5,0,-2)) return?','[5,3,1].'],['What does 0 or 8 evaluate to?','8, not True.']]),
chapter('Functions, scope and recursive calls',[
'A function groups a computation into a reusable procedure. def names the function and its parameters. A call evaluates arguments, creates local parameter bindings, then transfers control into the function body. return sends a result to the caller; no explicit return gives None. Default arguments are evaluated once when the function is defined, so use None and create a fresh list inside rather than a mutable default list.',
'Local name assignments normally do not change a caller name; a global name can be read if there is no local binding, and global or nonlocal can explicitly redirect assignment. Python passes references by assignment: changing a shared mutable object is visible to other references, while rebinding a parameter is not. Recursion uses another call frame for each invocation, each with its own local variables.',
'Every recursive function needs a base case, a smaller subproblem and a way to combine its result. For a factorial, F(0)=1 and F(n)=n×F(n−1) for integers n>0. The caller pauses until the smaller call returns, so the deepest frame returns first. A missing base case or nondecreasing argument eventually raises RecursionError.'
],['Call fact(4); save n=4 and wait for fact(3).','Each recursive call saves its own n until reaching fact(0).','Return 1 from base, then multiply during unwinding.','Return the final 24 to the caller.'],flow('Call stack grows downward; returns unwind in reverse','fact(4)','fact(3)','fact(2)','fact(1)','fact(0) = 1'),['Frame','Pending multiplication','Returned'],[['fact(0)','none','1'],['fact(1)','1 × 1','1'],['fact(2)','2 × 1','2'],['fact(3)','3 × 2','6'],['fact(4)','4 × 6','24']],
`def fact(n):
    if n == 0:
        return 1
    return n * fact(n - 1)

print(fact(4))
def change(v):
    v = v + 7
    return v
a = 2
print(change(a), a)
`,'24\n9 2\n','Factorial uses n+1 calls and O(n) stack frames (not constant auxiliary memory); ignoring integer multiplication bit cost.', ['NAT-style','For f(n) returning 1 when n<=1, otherwise n+f(n-2), what is f(7)?',['f(7) is 7+f(5).','Expand f(5)=5+f(3) and f(3)=3+f(1).','f(1)=1. Sum 7+5+3+1.'],'16','The step is n−2, not n−1; recursion stops at n<=1.'],[['How many simultaneous fact frames at maximum for fact(3)?','4, including fact(0).'],['What is returned by a function with no return?','None.']]),
chapter('Sequences: lists, strings and tuples',[
'A sequence is an ordered collection. Python lists are mutable, strings and tuples are immutable. Index 0 is first and -1 is last. An index outside the valid range raises IndexError; slicing clips its endpoints instead. a[start:stop:step] selects start, skips with step and excludes stop.',
'List append adds at the end, extend adds each element of an iterable, insert shifts later positions and pop removes and returns an item. sort changes a list in-place and returns None; sorted constructs a new list. Strings can be split into words, joined, sliced and indexed without mutation. A one-element tuple needs a comma, for example (7,). Tuple immutability does not make every contained object immutable.',
'Python list storage behaves like a dynamic array of references. Indexing is constant time, append is amortized constant time, and inserting at the beginning shifts references. A list slice builds a new outer list by copying selected references, so size k means Θ(k) additional references.'
],['Assign values to a list.','Select every second item from index one to the end.','Change the original first element; the slice retains its first-level entries.','Use tuple conversion to obtain an immutable sequence of those entries.'],flow('Indices and slice endpoints','indices 0, 1, 2, 3, 4','list [9, 4, 7, 2, 6]','slice [1:5:2]','result [4, 2]'),['Operation','a','Result'],[['Initial','[9,4,7,2,6]','—'],['a[1:5:2]','unchanged','[4,2]'],['a[0]=10','[10,4,7,2,6]','—'],['tuple(a[:2])','unchanged','(10,4)']],
`a = [9, 4, 7, 2, 6]
print(a[1:5:2], a[-1])
a[0] = 10
print(tuple(a[:2]))
print("gate"[::-1])
`,'[4, 2] 6\n(10, 4)\netag\n','Index O(1); slice of k elements Θ(k) time and space; membership scan O(n).', ['MCQ-style','Given a=[1,2,3,4,5], which is a[-4:-1:2]? A [2,4] B [1,3] C [2,3,4] D [2,4,5].',['-4 corresponds to index 1 and -1 to index 4.','Take index 1, then 3.','Stop before index 4.'],'A','The stop position is excluded even when negative.'],[['What is len((7,))?','1.'],['What does [2,4].append(6) return?','None; the list object becomes [2,4,6].']]),
chapter('Dictionaries, sets and hashability',[
'A dictionary maps distinct keys to associated values: assign d[key]=value, read d[key], or call d.get(key, default) when a key might be missing. Iteration over a dictionary yields keys in insertion order in modern Python (3.7+); order is not numerical or alphabetical. Updating a value does not move its key. A set contains distinct hashable objects without a guaranteed iteration order.',
'Keys must have a stable hash and equality relationship: strings, integers and tuples of hashable items are ordinary choices; lists and dictionaries are mutable and unhashable. Different keys can have the same hash, and a correct table uses equality comparisons to distinguish them. Use sets for membership and union |, intersection &, and difference − (write - in code).',
'A frequency dictionary answers how many occurrences of each label there are. Check the old count with get, default to zero for a new key, increment, and bind the updated count. This turns repeated membership scans into expected constant-time map operations per item under normal hashing assumptions.'
],['Initialize a blank dictionary.','Read each label in order.','Add one to its old count, using zero for absent keys.','Display counts and distinct-category intersections.'],flow('Updating a frequency map','read label','look up count or zero','increment','store count'),['Label read','Before','After'],[['"red"','{}','{"red":1}'],['"blue"','{"red":1}','{"red":1,"blue":1}'],['"red"','red:1','red:2'],['"green"','absent','green:1']],
`counts = {}
for label in ["red", "blue", "red", "green"]:
    counts[label] = counts.get(label, 0) + 1
print(counts["red"], len(counts))
print(sorted(set(counts) & {"blue", "white"}))
`,'2 3\n[\'blue\']\n','Frequency pass expected Θ(n) time and O(k) space for k distinct keys; pathological collisions can cause worse time.', ['NAT-style','How many keys result after d={1:"A",True:"B",2:"C",1.0:"D"}?',['True equals integer 1 and shares its hash.','1.0 equals 1 and also shares its hash.','Those three assignments update one mapping; 2 is different.'],'2','Separate Python types do not imply distinct dictionary keys when values compare equal.'],[['What is {1,2,2,4} & {2,3,4}?','{2,4}.'],['What does {} construct?','An empty dictionary; use set() for an empty set.']]),
chapter('References, aliasing and shallow copies',[
'Assignment b=a does not make a second list. Both names refer to one list. If an operation mutates the object (append, item assignment), both names observe the change. Reassignment b=[...] creates a new binding without altering a. Equality == compares values; identity is checks whether references designate the same object. Use is None for the singleton None, not is for numeric or string equality.',
'A shallow copy such as a[:] or list(a) duplicates the outer list only. When inner entries are mutable objects, both outer lists still refer to the same inner objects. A deep copy recursively copies nested mutable content while tracking already visited objects; copy.deepcopy handles ordinary Python structures. Beware [[0]*m]*n: it repeats the same row reference n times.',
'When building a table of independent rows, use [[0]*m for _ in range(n)] so each iteration constructs a fresh list. This distinction appears often in output-tracing problems because visually equal lists can have different identities.'
],['Create a nested list a.','Make shallow copy b.','Append to one shared inner list via b; both a and b see it.','Rebind b[1] to a fresh list; a[1] is unaffected.'],graph('Two outer lists share inner objects',[['a','a',55,30],['b','b',260,30],['x','[1]',70,155],['y','[2]',245,155]],[['a','x'],['a','y'],['b','x'],['b','y']]),['Statement','a','b'],[['a=[[1],[2]]','[[1],[2]]','—'],['b=a[:]','[[1],[2]]','[[1],[2]]'],['b[0].append(3)','[[1,3],[2]]','[[1,3],[2]]'],['b[1]=[9]','[[1,3],[2]]','[[1,3],[9]]']],
`a = [[1], [2]]
b = a[:]
b[0].append(3)
b[1] = [9]
print(a)
print(b)
print(a is b, a[0] is b[0])
`,'[[1, 3], [2]]\n[[1, 3], [9]]\nFalse True\n','Aliasing assignment O(1); shallow list copy Θ(n) outer references; deep copy cost depends on objects traversed.', ['NAT-style','a=[[0]*2]*3; a[1][0]=7. What is the sum of all six elements?',['Each outer slot references the same [0,0] row.','Updating a[1][0] changes the shared row to [7,0].','All three rows display 7 and 0; total 3×7.'],'21','List repetition copies references, not nested objects.'],[['How to create 3 independent 4-element rows?','[[0]*4 for _ in range(3)].'],['If a=[1]; b=a; b=[2], what is a?','[1], because b was rebound, not mutated.']]),
chapter('Classes and linked objects',[
'A class describes instances with attributes (data attached to an object) and methods (functions accessed through that object). __init__ initializes a newly constructed object; self refers to the instance. Each node in a linked structure needs its own data and next reference, rather than one shared class-level next.',
'Objects are connected by assigning references. A node with next=None ends a singly linked list. A method can read or change instance attributes, allowing an abstract interface to hide the details of representation. A caller traverses a chain by replacing its local current reference with current.next, without moving or copying node objects.',
'This is useful in tree and graph examples. Python uses automatic memory management; an unused object becomes eligible for reclamation when unreachable. A reachable chain must not be accidentally disconnected while inserting or deleting a node.'
],['Define a Node class whose initializer records value and next.','Create three instances and connect their next attributes.','Begin at head; read the current value and advance through its next.','Stop at None.'],graph('References link separately constructed nodes',[['a','10',45,90],['b','20',157,90],['c','30',270,90]],[['a','b'],['b','c']]),['Current node','Printed','Next'],[['10','10','20'],['20','20','30'],['30','30','None']],
`class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

head = Node(10)
head.next = Node(20)
head.next.next = Node(30)
p = head
while p is not None:
    print(p.value)
    p = p.next
`,'10\n20\n30\n','Creating n nodes uses Θ(n) storage and traversing them costs Θ(n) time.', ['MCQ-style','Two separately constructed Node(4) instances are x and y. After x.next=y, which is true? A x is y B x.next is y C y.next is x D x.next is None.',['Constructing two nodes creates two different instances.','x.next is explicitly bound to y.','y.next remains its initializer value None.'],'B','Equal field values do not establish identity.'],[['Which attribute tells you a list ended?','The final node has next is None.'],['Why initialize self.next, rather than a mutable class-level collection?','Per-instance state belongs to each separate node.']])
],['sum','linear','factorial','fib']),

lesson('stacks/stacks','Stacks: last in, first out',dsRef,'Use push, pop and peek and trace bracket matching.',['Python lists','Boolean conditions'],[
chapter('Stack operations and balanced delimiters',[
'A stack is an abstract data type where all insertion and removal happens at one end, the top. Think of taking the most recent plate first. Push adds, pop removes and returns the top, and peek reads it without removing. Popping an empty stack is underflow; check emptiness first.',
'With a Python list, append and pop() use the end, unlike pop(0) which shifts all later references. A stack tracks unfinished opening brackets: on a closing bracket, check that the most recent unmatched opening symbol has the correct type. Counting opening and closing symbols alone cannot detect incorrect nesting such as ([)].',
'Invariant: after processing any prefix without rejecting, the stack holds all opening brackets not yet matched, in encounter order. Every correct closing bracket cancels exactly the top; when input ends, no unclosed brackets may remain.'
],['Process the expression character by character.','On an opening symbol, push it.','On a closing symbol, reject if empty or if top type differs; otherwise pop.','Accept only if the final stack is empty.'],flow('LIFO trace for ([ ])','push (','push [','pop [','pop (','empty'),['Character','Before','After'],[['(','empty','open paren'],['[','open paren','open paren, open square'],[']','open paren, open square','open paren'],[')','open paren','empty']],
`def balanced(text):
    st = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in text:
        if ch in "([{":
            st.append(ch)
        elif ch in pairs:
            if not st or st.pop() != pairs[ch]:
                return False
    return not st

print(balanced("([{}])"))
print(balanced("([)]"))
`,'True\nFalse\n','Θ(n) time and O(n) auxiliary stack for n bracket characters; push amortized O(1), pop at end O(1).', ['NAT-style','Start empty. Push 4, push 7, pop, push 9, push 2, pop, pop. Sum the popped items.',['First pop returns 7, leaving [4].','Push 9,2 gives [4,9,2].','Next pop yields 2, then 9. Sum 7+2+9.'],'18','Stack is LIFO; 4 never leaves in this sequence.'],[['Postfix 4 2 - 3 * gives?','6; subtract 4−2 first, then multiply.'],['Maximum stack size for (((())))?','4.']])
],['stack']),
lesson('stacks/queues','Queues: first in, first out',dsRef,'Trace FIFO and implement efficient queues.',['Python lists','Stack comparison'],[
chapter('FIFO and deque operations',[
'A queue serves the earliest waiting item first: enqueue adds at the rear, dequeue removes from the front and front/peek inspects the next item. Imagine a queue of requests. Unlike a stack, it preserves arrival order.',
'Using list.append and list.pop(0) is correct logically but pop(0) shifts remaining references and costs O(n). collections.deque supports append and popleft in approximately constant time. A circular array can also avoid shifts by storing front and size; rear insertion index is (front+size)%capacity. Check fullness and emptiness separately.',
'Invariant: the logical order of the queue is always the subsequence of items enqueued but not yet removed. In an array of capacity m, wrapping does not mean the queue is empty: use size or separate full/empty rules rather than front==rear alone.'
],['Create an empty deque.','Enqueue 5, 8, 6 at the right.','Remove the left item (5), then enqueue 3.','Remove the next item (8).'],flow('FIFO: entries arrive at rear and depart front','enqueue 5,8,6','dequeue 5','enqueue 3','dequeue 8'),['Operation','Before','After'],[['enqueue 5,8,6','[]','[5,8,6]'],['dequeue','[5,8,6]','[8,6]'],['enqueue 3','[8,6]','[8,6,3]'],['dequeue','[8,6,3]','[6,3]']],
`from collections import deque
q = deque([5, 8, 6])
print(q.popleft())
q.append(3)
print(q.popleft())
print(list(q))
`,'5\n8\n[6, 3]\n','Deque enqueue/dequeue O(1) amortized; storage O(n). Circular buffer fixed capacity m uses O(m) memory.', ['NAT-style','Circular queue capacity 6, front=4, size=3. After one dequeue and one enqueue, what is the next insertion index?',['Original positions 4,5,0; remove index 4.','Now front=5, size=2; enqueue at (5+2)%6=1.','Size returns to 3; next index=(5+3)%6.'],'2','Use modulo capacity after advancing front or computing insertion index.'],[['Which queue end receives a new item?','Rear.'],['What is the complexity of Python list.pop(0)?','Θ(n) for n items because remaining references shift.']])
],['queue']),
lesson('linked/linked-lists','Linked lists',dsRef,'Manipulate links without losing nodes; compare access and insertion costs.',['Classes and objects','References'],[
chapter('Insertion, deletion and reversal',[
'A singly linked list consists of nodes, each storing a value and the reference to its successor. The head is the first node or None. Nodes need not occupy adjacent memory. To find the kth node, follow k links from head; there is no constant-time random index as in lists.',
'To insert B after A, first set B.next=A.next, then A.next=B. Doing these in reverse can lose the old successor. To delete after A, set A.next=A.next.next after checking that the node exists. Deleting the head changes head itself. A doubly linked list adds previous links, so a known node can be removed without finding its predecessor (but both neighboring links need repair).',
'Reverse a singly linked list by keeping previous, current and saved successor references. At each iteration previous heads the correctly reversed prefix, while current heads the untouched suffix. Restore the saved successor after flipping the link; termination means all nodes have been reversed.'
],['Start prev=None and cur=head (10).','Save nxt=cur.next, set cur.next=prev.','Advance prev=cur and cur=nxt; repeat.','When cur=None, return prev as new head.'],graph('Before reversal; arrows follow next references',[['a','10',45,95],['b','20',160,95],['c','30',275,95]],[['a','b'],['b','c']]),['Iteration','Reversed prefix','Untouched suffix'],[['0','None','10→20→30'],['1','10→None','20→30'],['2','20→10→None','30'],['3','30→20→10→None','None']],
`class Node:
    def __init__(self, item, next_node=None):
        self.item = item
        self.next = next_node

def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev

p = reverse(Node(10, Node(20, Node(30))))
while p:
    print(p.item, end=" " if p.next else "\\n")
    p = p.next
`,'30 20 10\n','Access/search Θ(n) worst case; insert/delete after known predecessor O(1); reversal Θ(n) time and O(1) auxiliary space.', ['NAT-style','A singly linked list has 8 nodes. Starting from head, how many next references must be followed to obtain its seventh node?',['Head already refers to node 1.','Each next advances exactly one position.','Advance from position 1 to 7, so 7−1.'],'6','Do not count head access as following a next link.'],[['Why retain nxt during reversal?','Otherwise the remainder of the original list may become unreachable.'],['Cost of adding at tail with only head and no tail reference?','Θ(n), since traversal must find the last node.']])
],['listops']),
lesson('trees/trees','Trees and binary search trees',dsRef,'Recognize tree structure and trace recursive traversals and BST search.',['Recursion','Linked objects'],[
chapter('Tree terms and traversal orders',[
'A tree is a connected acyclic undirected graph; a rooted tree chooses a root so each nonroot node has one parent. Children are adjacent descendants, leaves have no children, and depth counts edges from the root. Height here counts edges on a longest root-to-leaf path, so a one-node tree has height 0. A nonempty tree with n nodes has n−1 edges.',
'In a binary tree a node has at most two ordered children. Preorder visits root, left subtree, right subtree; inorder visits left, root, right; postorder visits left, right, root. Level order uses a queue to visit breadth layers. Inorder sorted order requires the binary search ordering property, not merely a binary shape.',
'Every traversal visits each node once. Recursion delegates the entire subtree to a call, then resumes at the correct stage. A perfectly balanced binary tree has logarithmic height; a chain-shaped tree has linear height.'
],['For preorder, output a node before descending.','For inorder, visit left, output the node, then right.','For postorder, output only after both subtrees complete.','Stop on None without output.'],graph('Sample binary tree: A has children B,C; B has child D',[['a','A',160,20],['b','B',80,95],['c','C',240,95],['d','D',35,170]],[['a','b'],['a','c'],['b','d']]),['Traversal','Root position','Order'],[['Preorder','before children','A B D C'],['Inorder','between left/right','D B A C'],['Postorder','after children','D B C A']],
`tree = ("A", ("B", ("D", None, None), None),
        ("C", None, None))
def walk(t, mode):
    if t is None:
        return ""
    v, left, right = t
    l, r = walk(left, mode), walk(right, mode)
    if mode == "pre":
        return v + l + r
    if mode == "in":
        return l + v + r
    return l + r + v
for mode in ["pre", "in", "post"]:
    print(walk(tree, mode))
`,'ABDC\nDBAC\nDBCA\n','Standard traversal Θ(n) node visits, O(h+1) recursion stack (h=edge height). This string-building demonstration can add copying overhead; append to a list for linear time.', ['NAT-style','A full binary tree (every internal node has two children) has 9 internal nodes. How many leaves?',['Let i=9 internal and L leaves; total nodes i+L.','Edges counted by children =2i; also edges=i+L−1.','So L=i+1.'],'10','Full binary tree does not necessarily mean perfect or complete.'],[['Can inorder visit arbitrary binary tree keys in sorted order?','Only when ordering such as BST property holds.'],['How many edges in a tree of 15 vertices?','14.']]),
chapter('BST ordering, search and insertion',[
'A binary search tree with distinct keys stores every key in the left subtree smaller than its node key and every right-subtree key larger. The rule applies to whole subtrees, not just immediate children. Duplicate keys require a stated policy; in this chapter duplicates are ignored.',
'Searching compares target with the current node. Equality ends the search. If the target is smaller, the entire right subtree can be eliminated; if larger, eliminate the left. To insert a new key follow the same path until a missing child and attach a leaf.',
'Deletion has three cases: unlink a leaf, replace a one-child node by its child, or for two children use the smallest key in the right subtree (inorder successor), then delete that successor from its former location. An unbalanced tree may become a long chain; trees with bounded logarithmic height give O(log n) operations.'
],['Starting from root 8, compare target 6.','6<8: descend left to 3.','6>3: descend right to 6.','Equality: report found.'],graph('BST with 8 at root',[['8','8',160,25],['3','3',80,100],['10','10',240,100],['1','1',35,180],['6','6',120,180]],[['8','3'],['8','10'],['3','1'],['3','6']]),['Current','Comparison','Action'],[['8','6<8','left'],['3','6>3','right'],['6','6=6','found']],
`class Node:
    def __init__(self, key):
        self.key, self.left, self.right = key, None, None
def insert(t, k):
    if t is None:
        return Node(k)
    if k < t.key:
        t.left = insert(t.left, k)
    elif k > t.key:
        t.right = insert(t.right, k)
    return t
def contains(t, k):
    while t:
        if k == t.key:
            return True
        t = t.left if k < t.key else t.right
    return False
root = None
for k in [8, 3, 10, 1, 6]:
    root = insert(root, k)
print(contains(root, 6), contains(root, 9))
`,'True False\n','Search and insertion O(h+1) time; iterative search O(1) auxiliary space. Recursive insert O(h+1) stack. Worst case h=n−1.', ['NAT-style','Insert 5,2,8,1,3,7,9,6 into an empty distinct-key BST. How many key comparisons to search 6, counting one per visited node?',['Root 5: go right to 8.','8: go left to 7.','7: go left to 6 and find equality.'],'4','Count only nodes visited, not the entire subtree.'],[['What is the inorder order of a distinct-key BST?','Strictly increasing keys.'],['What is the worst height of n inserted increasing keys?','n−1 edges.']])
],['traversals','bst']),
lesson('hash/hash-tables','Hash tables',dsRef,'Understand mapping from keys to buckets, collisions and expected versus worst costs.',['Dictionaries','Arrays/lists'],[
chapter('Hashing and separate chaining',[
'A hash table stores keys in a table indexed by a hash function. For integer keys a simple teaching hash is h(k)=k mod m, where m is the table size. Distinct keys can have the same bucket; equality checks within a bucket distinguish them. A dictionary implements a mapping, but Python dict does not use the simple modulus or chaining code shown here.',
'Separate chaining puts a collection of entries at each bucket. To insert a unique key, examine its chain for equality, then add if absent. A lookup only inspects the bucket selected by the hash. Load factor α=n/m measures average entries per bucket. With a well-distributed hash, expected lookup cost is O(1+α); if all keys collide then Θ(n).',
'Resizing to keep load moderate requires rehashing entries using the new capacity. A resize costs Θ(n+m), but geometric growth permits amortized constant insertion under standard hashing assumptions. Do not claim every hash operation is guaranteed O(1).'
],['Set m=5 and create five independent buckets.','For each key calculate key%5.','Check equality within that bucket; append if absent.','Hash the query and inspect its bucket only.'],flow('Lookup traverses only the selected bucket','key 12','12 mod 5 = 2','bucket [7,12]','compare 7 then 12'),['Inserted key','Index','Bucket after'],[['7','2','[7]'],['12','2','[7,12]'],['2','2','[7,12,2]'],['8','3','[8]']],
`m = 5
table = [[] for _ in range(m)]
for key in [7, 12, 2, 8]:
    b = table[key % m]
    if key not in b:
        b.append(key)
print(table)
print(12 in table[12 % m], 17 in table[17 % m])
`,'[[], [], [7, 12, 2], [8], []]\nTrue False\n','Expected O(1+α) lookup/insertion, worst O(n), Θ(m+n) storage.', ['NAT-style','With chaining and h(k)=k mod 7, insert 10,17,24,11,18. What is the maximum chain length?',['10,17,24 have remainder 3.','11,18 have remainder 4.','Bucket 3 contains 3 keys, the largest chain.'],'3','Collisions are not duplicate-key equality.'],[['What is α for 20 keys and 10 buckets?','2.'],['Can α exceed 1 with chaining?','Yes, multiple entries per bucket.']]),
chapter('Open addressing and linear probing',[
'Instead of external chains, open addressing keeps all keys inside table slots. When the home slot is occupied by another key, linear probing tries consecutive slots modulo capacity. For h(k)=k mod m, probe i is (h(k)+i) mod m. A probe sequence is bounded by m attempts so a full table does not cause an infinite loop.',
'Lookup follows the same sequence and can stop at an untouched empty slot, because the key would have been inserted at or before that location. Deleting by marking a formerly occupied slot as untouched empty can break this rule: retain a tombstone (deleted but not untouched) or restore the probe chain.',
'Linear probing suffers primary clustering: a long block of occupied slots captures more new keys and grows further. A load factor approaching one increases probes sharply. Quadratic probing or double hashing can reduce some clustering, with appropriate table sizing and probe design.'
],['Compute h(k) for the key.','Check h(k), then advance one slot at a time with wrap-around.','Stop at the first empty slot or matching key.','Stop after m attempts if table is full.'],flow('Linear probe path for 12 with m=5','home 2 occupied by 7','slot 3 occupied by 8','slot 4 empty','store 12'),['Key','Probe indices','Placement'],[['7','2','2'],['8','3','3'],['12','2,3,4','4'],['17','2,3,4,0','0']],
`m = 5
table = [None] * m
def insert(k):
    for i in range(m):
        j = (k % m + i) % m
        if table[j] is None or table[j] == k:
            table[j] = k
            return j
    raise ValueError("full")
for k in [7, 8, 12, 17]:
    print(insert(k))
print(table)
`,'2\n3\n4\n0\n[17, None, 7, 8, 12]\n','Expected O(1) with good hashing and load bounded below one; worst Θ(m); space Θ(m).', ['NAT-style','Empty table size 7, h(k)=k mod 7. Insert 6,13,20 by linear probing. What is 20’s index?',['6 goes to index 6.','13 hashes to 6, occupied; wrap to 0.','20 hashes to 6, then 0 occupied, then 1.'],'1','Wrap the probe through index zero.'],[['Why might a tombstone be necessary?','Lookup must not stop before a displaced key.'],['Can open-addressing α exceed 1?','No, at most one key per slot.']])
],['chains','probing']),

lesson('search/linear-and-binary-search','Linear and binary search',dsRef,'Choose a suitable search for the input and trace candidate elimination.',['Lists and indices','Loops and conditions'],[
chapter('Linear search: a sequential scan',[
'Searching asks where a target occurs or whether it is absent. Linear search works without sorted order by testing each element from left to right. For duplicate targets, returning immediately at the first equality gives the lowest matching index; returning -1 indicates no match (do not use that as a real Python index).',
'The loop invariant is that all items before the current index have been checked and none equals the target. At each iteration, equality either gives the answer or the invariant extends by one item. If the loop ends, every element is ruled out. This argument establishes correctness for arbitrary input ordering.',
'Best case is the very first comparison; worst case is a match at the last position or an absent target. Under uniform probability of a successful target at one of n distinct positions, the expected comparison count is (n+1)/2. A sorted input only helps if the search uses ordering to stop or eliminate candidates.'
],['Start at index 0.','Compare values[i] with target.','If equal, return i; if not, advance i.','If all items fail, return -1.'],flow('Sequential search for 2','check 8 at index 0','check 5 at index 1','check 2 at index 2','return 2'),['i','a[i]','Result'],[['0','8','continue'],['1','5','continue'],['2','2','return 2']],
`def linear(a, target):
    for i, value in enumerate(a):
        if value == target:
            return i
    return -1
a = [8, 5, 2, 5, 1]
print(linear(a, 2), linear(a, 5), linear(a, 7))
`,'2 1 -1\n','Best Θ(1), worst Θ(n), auxiliary Θ(1); comparison cost assumed constant.', ['NAT-style','For n=99 distinct items and an equally likely successful target, expected comparisons for linear search?',['The position counts are 1 to 99, all equally probable.','Expected comparisons are (1+2+…+99)/99.','Use arithmetic series mean (1+99)/2.'],'50','The formula assumes a successful uniformly positioned target.'],[['Can linear search work with unsorted values?','Yes.'],['How many comparisons to prove a target missing in n items?','n in this algorithm.']]),
chapter('Binary search: halving a sorted range',[
'Binary search requires sorted data with efficient indexed access. Maintain inclusive bounds low and high for the remaining possible target positions. Examine mid=(low+high)//2. If middle is too small, every index at or left of mid is too small; if too large, every index at or right of mid is too large. Equality terminates.',
'The invariant is that any target still in the array occurs somewhere in [low,high], unless it has already been returned. The update mid±1 excludes the exact value just tested, guaranteeing progress even when two elements remain. When low>high the candidate interval is empty and the target is absent.',
'For duplicates an ordinary equality-return search may return any occurrence. To get the first index, keep a candidate on equality and continue searching its left half, or use the lower-bound algorithm. An array or Python list supports O(1) index access; a linked list does not.'
],['Initialize low=0 and high=n−1.','Read the midpoint, then choose the half using ordered comparison.','Exclude the tested midpoint when not equal.','Return midpoint on equality or -1 for empty range.'],flow('Search sorted [2,4,6,8,10,12,14] for 12','range [0,6] midpoint 3 → value 8','range [4,6] midpoint 5 → value 12','return index 5'),['low','high','mid','decision'],[['0','6','3','8<12: low=4'],['4','6','5','12=12: return 5']],
`def binary(a, target):
    low, high = 0, len(a)-1
    while low <= high:
        mid = (low + high)//2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
a = [2, 4, 6, 8, 10, 12, 14]
print(binary(a, 12), binary(a, 9))
`,'5 -1\n','Best Θ(1), worst Θ(log n) for n>0; iterative auxiliary O(1). At most floor(log₂ n)+1 middle probes for n≥1.', ['NAT-style','Worst-case midpoint probes for binary search on 128 sorted elements?',['Each unsuccessful probe reduces the candidate interval to at most floor(n/2).','128→64→32→16→8→4→2→1.','Probe the one remaining element after seven reductions: eight probes.'],'8','log₂ 128 = 7 counts reductions, not the final candidate probe.'],[['Why not assign low=mid?','It may fail to reduce the range when low==mid.'],['What does binary search return on an empty list?','-1 because low=0, high=-1 and loop does not run.']])
],['linear','binary']),
lesson('sort/selection-bubble-and-insertion-sort','Elementary sorting',dsRef,'Trace distinct sorting methods; compare stability, operations and asymptotic costs.',['Python lists','Nested loops','Comparisons'],[
chapter('Selection sort: select the next smallest item',[
'Sorting arranges data by an ordering rule, such as increasing numbers. Selection sort partitions the array into a finalized prefix and an unsorted suffix. Find the minimum of the remaining suffix, then exchange it with the first position of that suffix.',
'Invariant: before pass i, positions before i contain i smallest items in sorted order. The minimum scan must inspect every remaining item, including the currently selected index. Exchanging it with position i preserves the finalized prefix and expands it. At the end all items are sorted.',
'The comparison count is (n−1)+(n−2)+…+1=n(n−1)/2 independent of the input order. The ordinary exchange implementation is in-place and not stable: [2a,2b,1] swaps 1 with 2a, leaving the equal 2 records in reversed order.'
],['For i from 0 to n−2, set smallest=i.','Scan j=i+1…n−1 and update smallest when a lower value appears.','Exchange a[i], a[smallest].','Repeat; final position is automatically correct.'],{kind:'bars',caption:'Initial values, before selecting the minimum',labels:['0','1','2','3'],values:[7,3,5,1]},['Pass','Chosen minimum','After exchange'],[['0','1','[1,3,5,7]'],['1','3','[1,3,5,7]'],['2','5','[1,3,5,7]']],
`def selection(a):
    for i in range(len(a)-1):
        k = i
        for j in range(i+1, len(a)):
            if a[j] < a[k]:
                k = j
        a[i], a[k] = a[k], a[i]
    return a
print(selection([7, 3, 5, 1]))
`,'[1, 3, 5, 7]\n','Θ(n²) comparisons in all cases, at most n−1 nontrivial swaps, O(1) auxiliary space.', ['NAT-style','How many key comparisons when standard selection sort scans 12 elements?',['The first pass compares 11 other elements with current minimum.','Subsequent counts are 10,9,…,1.','Sum 12×11/2.'],'66','Do not reduce comparisons when input is already sorted.'],[['Why is ordinary swap-based selection unstable?','An exchange can move an earlier equal-key record behind a later one.'],['Which part is fixed after i passes?','The first i positions.']]),
chapter('Bubble sort: exchange adjacent inversions',[
'Bubble sort compares neighbors and swaps when left>right. After the first full pass the largest value has bubbled to the last position, because each comparison carries the larger value rightward. Decrease the upper bound after each pass so the fixed suffix is never revisited.',
'Adjacent swaps remove one inversion at a time. An inversion is a pair i<j with a[i]>a[j]. In this ascending strict-comparison version, each swap removes exactly one inversion and equal items are never swapped, so order among equal keys is stable.',
'An early-stop flag detects a pass with no swaps: every adjacent pair was ordered, hence the whole active prefix is sorted and the algorithm can stop. Already sorted input then needs n−1 comparisons. The reverse distinct sequence creates n(n−1)/2 inversions and reaches the worst swap count.'
],['Set end to n−1.','Compare a[j] and a[j+1] for j<end; swap only if left greater.','If no swaps occurred, stop.','Otherwise shrink end and repeat.'],flow('One bubble pass on [5,2,4,1]','5>2: [2,5,4,1]','5>4: [2,4,5,1]','5>1: [2,4,1,5]','largest 5 fixed'),['Pass','After pass','Fixed suffix'],[['1','[2,4,1,5]','5'],['2','[2,1,4,5]','4,5'],['3','[1,2,4,5]','2,4,5']],
`def bubble(a):
    swaps = 0
    for end in range(len(a)-1, 0, -1):
        changed = False
        for i in range(end):
            if a[i] > a[i+1]:
                a[i], a[i+1] = a[i+1], a[i]
                swaps += 1
                changed = True
        if not changed:
            break
    return a, swaps
print(bubble([5, 2, 4, 1]))
`,'([1, 2, 4, 5], 5)\n','Best Θ(n) with early-stop, worst Θ(n²) comparisons/swaps, auxiliary O(1).', ['NAT-style','How many swaps will ascending bubble sort perform on [4,1,3,2]?',['4 precedes three smaller values: 3 inversions.','1 precedes no smaller value; 3 precedes 2: 1.','Sum inversion counts 3+0+1.'],'4','Inversions count all out-of-order pairs, not only adjacent pairs initially.'],[['Why is this version stable?','Only strict > triggers an adjacent swap.'],['What lands in final position after the first pass?','A maximum element.']]),
chapter('Insertion sort: grow a sorted prefix',[
'Insertion sort behaves like organizing cards already in your hand. Treat the first item as a sorted prefix. Take the next value as key, shift each larger preceding item one position right, and insert the key into the resulting gap.',
'Invariant: before processing index i, a[:i] is a sorted permutation of the first i original items. Store the key before shifting, so it is not overwritten. At termination of the inner loop every earlier element up to j is ≤key and the shifted elements after the gap are >key. Placing it there preserves sortedness.',
'Using > rather than ≥ keeps equal-key records in their original order, hence stability. Shifts occur one per inversion. Nearly sorted arrays can be inexpensive: an already sorted list makes one failed inner key comparison per outer iteration. Reverse order costs a quadratic number of shifts.'
],['Take key=a[i] from the unsorted suffix.','Set j=i−1; while j≥0 and a[j]>key, move a[j] right and decrement j.','Write key at j+1.','Increment i until the prefix includes the whole array.'],flow('Insert key 2 into sorted prefix [3,7]','save key 2','shift 7 right','shift 3 right','place 2 at index 0'),['i','Key','Array after insertion'],[['1','7','[3,7,2,5]'],['2','2','[2,3,7,5]'],['3','5','[2,3,5,7]']],
`def insertion(a):
    shifts = 0
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j+1] = a[j]
            j -= 1
            shifts += 1
        a[j+1] = key
    return a, shifts
print(insertion([3, 7, 2, 5]))
`,'([2, 3, 5, 7], 3)\n','Best Θ(n), worst Θ(n²), O(1) auxiliary storage (apart from returned result). Stable with strict shift comparison.', ['NAT-style','For insertion sort on [5,4,3,2,1], how many element shifts?',['Inserting 4 requires one shift.','Inserting 3,2,1 requires 2,3,4 shifts respectively.','Sum 1+2+3+4.'],'10','Do not count key assignment as a shift unless question says writes.'],[['Where do you save the insertion key?','A separate variable before moving any elements.'],['Which elementary sort always scans the suffix fully?','Standard selection sort.']])
],['selection','bubble','insertion']),
lesson('dc/divide-and-conquer','Divide and conquer',dsRef,'Solve a problem by reducing to independent smaller problems, combine and analyze recurrences.',['Functions and recursion','Logarithms'],[
chapter('Divide, solve, combine and recurrence analysis',[
'Divide and conquer breaks a problem into smaller inputs, solves them recursively, and combines the subanswers. Correctness often follows by induction: establish a base case, assume correct solutions to smaller inputs, and prove the combination yields the answer for the original input. A subproblem must shrink to ensure termination.',
'For n>1, a recurrence T(n)=aT(n/b)+f(n) describes a subproblems of roughly size n/b and f(n) local work. For equal halves with a=2,b=2 and f(n)=n, the work at every level is n; log₂n levels plus leaves yields Θ(n log n). If combine takes constant time, total for two equal recursive halves is Θ(n). Binary search solves one half and has Θ(log n) steps.',
'Divide and conquer is not automatically efficient. If each branch explores nearly the full problem or repeats the same subproblem, the recursion tree may grow dramatically. Quicksort may be balanced or unbalanced according to pivot; mergesort always halves and performs linear merging. Dynamic programming stores answers for overlapping subproblems, which is different from independently solving disjoint halves.'
],['Split the index interval at its middle.','Recursively solve nonempty left and right halves.','Combine subanswers by addition.','Stop at a single element (or zero for an empty interval).'],graph('Subproblem decomposition for four elements',[['a','sum(4)',160,25],['b','sum(2)',80,95],['c','sum(2)',240,95],['d','7',30,165],['e','2',110,165],['f','9',210,165],['g','4',290,165]],[['a','b'],['a','c'],['b','d'],['b','e'],['c','f'],['c','g']]),['Interval','Left result','Right result','Combined'],[['[0,2)','7','2','9'],['[2,4)','9','4','13'],['[0,4)','9','13','22']],
`def total(a, lo, hi):
    if lo == hi:
        return 0
    if hi-lo == 1:
        return a[lo]
    mid = (lo+hi)//2
    return total(a, lo, mid) + total(a, mid, hi)
a = [7, 2, 9, 4]
print(total(a, 0, len(a)))
`,'22\n','T(n)=2T(n/2)+Θ(1)=Θ(n) with balanced halves, O(log n) stack depth. No slicing allocation in this code.', ['MCQ-style','T(n)=2T(n/2)+n², T(1)=Θ(1). Which bound? A Θ(n) B Θ(n log n) C Θ(n²) D Θ(n³).',['At level i, 2^i nodes have size n/2^i.','Level work is 2^i × (n/2^i)^2 = n²/2^i.','Sum this decreasing geometric series plus n leaf work: Θ(n²).'],'C','Not every recurrence with two half-size calls costs n log n.'],[['Solve T(n)=T(n/2)+1.','Θ(log n).'],['What ensures termination?','Each recursive subproblem strictly shrinks toward a base case.']])
],['merge','quick']),
lesson('dc/mergesort','Mergesort',dsRef,'Merge sorted sequences, prove correctness and reason about stability and costs.',['Divide and conquer','Lists and slices'],[
chapter('Mergesort: sort both halves then merge',[
'Mergesort divides the input into two nearly equal halves until length≤1, sorts each half recursively, then combines them in ascending order. A merge uses a pointer to the first unconsumed value in each sorted half. The smaller front must be the next output because the rest of each half is not smaller than its own front.',
'Merge invariant: the output contains exactly the smallest already consumed values in sorted order. Append the smaller front and advance its pointer. On equal fronts, append from the left half to preserve original relative order across halves. Once one half is exhausted, append the other remainder without further key comparisons.',
'Balanced sizes result in logarithmic recursion depth. At each level all merges collectively process n elements, so best and worst time are Θ(n log n) for standard merging even when input is already sorted. Array merging needs auxiliary storage, and Python slicing creates extra lists; peak live storage for this implementation remains O(n) plus the stack.'
],['Split [6,2,7,1] into [6,2] and [7,1].','Recursively sort to [2,6] and [1,7].','Compare fronts 2 and 1, take 1; then 2 against 7, take 2.','Take 6, append 7; result [1,2,6,7].'],flow('Split and merge','[6,2,7,1]','[6,2] and [7,1]','[2,6] and [1,7]','[1,2,6,7]'),['Compared fronts','Selected','Output'],[['2,1','1','[1]'],['2,7','2','[1,2]'],['6,7','6','[1,2,6]'],['left empty','7','[1,2,6,7]']],
`def merge(a, b):
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out
def mergesort(a):
    if len(a) <= 1:
        return a[:]
    m = len(a)//2
    return merge(mergesort(a[:m]), mergesort(a[m:]))
print(mergesort([6, 2, 7, 1]))
`,'[1, 2, 6, 7]\n','Θ(n log n) time; O(n) peak auxiliary list storage and O(log n) stack. Stable with left-on-tie merge.', ['NAT-style','Maximum key comparisons to merge sorted arrays of lengths 5 and 8 using ordinary two-pointer merge?',['Each comparison consumes one element.','At worst neither list ends until one element remains overall.','Then append the leftover without comparing: 5+8−1.'],'12','Count merge comparisons, not total output writes.'],[['Why does taking the left on equality make merge stable?','Left-half entries originally preceded right-half entries.'],['How many split levels until singletons for n=16?','4.']])
],['merge']),
lesson('dc/quicksort','Quicksort',dsRef,'Partition around a pivot and distinguish balanced from worst-case recursion.',['Divide and conquer','Array indices'],[
chapter('Lomuto partition and recursive sorting',[
'Quicksort chooses a pivot and partitions an array so certain elements belong on one side and the others on the other. Here use the last element as pivot and Lomuto partition with strict <: while scanning, a[:boundary] within the active range contains keys smaller than pivot, keys between boundary and scan have been tested and are ≥pivot, and later ones remain untested.',
'For a smaller scanned item, exchange it into the boundary and advance boundary. At the end swap the pivot into boundary. It is now in a final sorted position, so recurse strictly on the ranges before and after it. The algorithm terminates because neither recursive range contains that settled pivot.',
'Balanced partitions cost Θ(n log n); the common randomized-pivot model yields expected Θ(n log n). If pivot is always the smallest or largest, T(n)=T(n−1)+Θ(n)=Θ(n²), with deep recursion. This occurs for sorted or identical keys using the last-element, strict smaller partition. Three-way partitioning can help duplicates. Lomuto exchanges are not stable.'
],['Choose pivot a[high].','Scan low through high−1, swapping smaller keys to grow left partition.','Swap pivot with a[boundary].','Run quicksort on left and right ranges excluding pivot.'],flow('Lomuto partition [6,2,7,1,4] using pivot 4','6 ≥ 4: no swap','2 < 4: [2,6,7,1,4]','7 ≥ 4; 1<4: [2,1,7,6,4]','place pivot: [2,1,4,6,7]'),['Scan','Current value','Boundary after','Array'],[['0','6','0','[6,2,7,1,4]'],['1','2','1','[2,6,7,1,4]'],['2','7','1','unchanged'],['3','1','2','[2,1,7,6,4]'],['pivot swap','4','2','[2,1,4,6,7]']],
`def partition(a, lo, hi):
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    return i
def quick(a, lo, hi):
    if lo < hi:
        p = partition(a, lo, hi)
        quick(a, lo, p-1)
        quick(a, p+1, hi)

a = [6, 2, 7, 1, 4]
quick(a, 0, len(a)-1)
print(a)
`,'[1, 2, 4, 6, 7]\n','Balanced and expected randomized-pivot Θ(n log n), worst Θ(n²) time. O(1) partition extra variables, O(log n) balanced stack or O(n) worst stack.', ['NAT-style','Standard last-element Lomuto quicksort on seven distinct increasing keys: number of comparisons against pivots?',['Each pivot is greatest, hence only the left subproblem is nonempty.','Comparison counts are 6,5,4,3,2,1.','Sum 7×6/2.'],'21','Sorted input is worst case for this fixed pivot policy, not every quicksort.'],[['Is ordinary Lomuto partition stable?','No. Exchanges may reorder equal keys.'],['Why exclude pivot from recursive calls?','It is fixed and including it may prevent strict shrinkage.']])
],['quick']),

lesson('graph-basic/introduction-to-graph-theory','Introduction to graph theory',dsRef,'Represent relationships precisely; compare adjacency matrices and lists.',['Python dictionaries','Lists and sets'],[
chapter('Vertices, edges and graph representations',[
'A graph G=(V,E) models entities (vertices) and connections (edges). An undirected edge connects a pair symmetrically; a directed edge has an ordered source and destination. A weighted edge has a cost. A path follows a sequence of adjacent vertices; a simple path repeats no vertex. A cycle returns to its start; a connected undirected graph has a path between every pair of vertices.',
'For an undirected graph with no self-loops, each edge contributes one to each endpoint degree, so the sum of degrees equals 2|E|. Directed graphs use indegree (incoming) and outdegree (outgoing); each sum equals |E|. A simple undirected n-vertex graph has at most n(n−1)/2 edges; directed without loops has at most n(n−1).',
'An adjacency matrix uses n² cells; checking whether two vertices are adjacent is O(1), but scanning every neighbor takes O(n). An adjacency list stores neighbors for each vertex; space Θ(V+E), and scanning u costs Θ(deg(u)). For weighted graphs, use neighbor/cost pairs or a separate absent-edge sentinel; zero weight must not be confused with absent edge.'
],['Create an empty neighbor list for every vertex, including isolated ones.','For every undirected edge (u,v), append v to u and u to v.','Compute the degree of each by neighbor count.','Verify degree sum equals twice the edge count.'],graph('Undirected graph with 4 vertices and 3 distinct edges',[['a','A',65,35],['b','B',255,35],['c','C',65,175],['d','D',255,175]],[['a','b'],['a','c'],['b','d']]),['Vertex','Neighbors','Degree'],[['A','B,C','2'],['B','A,D','2'],['C','A','1'],['D','B','1']],
`vertices = ["A", "B", "C", "D"]
edges = [("A","B"), ("A","C"), ("B","D")]
g = {v: [] for v in vertices}
for u, v in edges:
    g[u].append(v)
    g[v].append(u)
print(g)
print(sum(len(g[v]) for v in vertices))
`,"{'A': ['B', 'C'], 'B': ['A', 'D'], 'C': ['A'], 'D': ['B']}\n6\n",'Adjacency-list construction Θ(V+E), space Θ(V+E). Matrix Θ(V²). Membership in a plain list O(deg(u)).', ['NAT-style','A simple undirected graph has vertex degrees 4,4,3,3,2,2. How many edges?',['Sum degrees=4+4+3+3+2+2=18.','Every edge has two endpoints and contributes twice.','Divide by 2.'],'9','Degree sum is twice |E| only for undirected edges counted with multiplicity.'],[['Maximum edges for 7 vertices, simple undirected?','21.'],['Which representation suits a sparse graph?','Adjacency lists, because E is much smaller than V².']])
],['bfs','dfs']),
lesson('traversal/graph-traversals','Graph traversals',dsRef,'Explore vertices systematically and distinguish shortest-layer properties from DFS branching.',['Graph representation','Stacks and queues'],[
chapter('Breadth-first search (BFS)',[
'Breadth-first search explores a source’s neighbors before more distant vertices, like ripples spreading outward. Use a FIFO queue of discovered vertices whose outgoing edges have not yet all been examined. Record discovery when a vertex is enqueued rather than when it is dequeued: that prevents repeated insertion from multiple parents.',
'The queue holds vertices in nondecreasing distance from the source (number of edges). When an unseen neighbor v is first discovered from u, assign distance[v]=distance[u]+1 and parent[v]=u. No shorter edge-count path can appear later because all previous BFS layers have already had their opportunities. Thus BFS computes shortest distances in an unweighted graph.',
'One BFS visits only vertices reachable from the source. To traverse a disconnected undirected graph, iterate all vertices and begin another BFS at each unvisited vertex. Exact output order depends on neighbor ordering, but distances do not. A weighted graph with unequal nonnegative edge weights needs a cost-sensitive algorithm such as Dijkstra.'
],['Put source A in queue, mark it, distance 0.','Remove queue front and examine each neighbor in listed order.','For every undiscovered neighbor mark immediately, record parent/distance and enqueue.','Repeat until queue empty.'],graph('Undirected sample; D is discoverable from both B and C',[['a','A',160,25],['b','B',70,95],['c','C',250,95],['d','D',160,175]],[['a','b'],['a','c'],['b','d'],['c','d']]),['Removed','New discoveries','Queue after','Distances'],[['A','B,C','[B,C]','B=1,C=1'],['B','D','[C,D]','D=2'],['C','none','[D]','unchanged'],['D','none','[]','unchanged']],
`from collections import deque
g = {"A":["B","C"], "B":["A","D"],
     "C":["A","D"], "D":["B","C"]}
def bfs(g, s):
    q = deque([s])
    dist = {s:0}
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in g[u]:
            if v not in dist:
                dist[v] = dist[u]+1
                q.append(v)
    return order, dist
print(bfs(g, "A"))
`,"(['A', 'B', 'C', 'D'], {'A': 0, 'B': 1, 'C': 1, 'D': 2})\n",'With adjacency lists O(V+E) time and O(V) queue/visited storage; matrix scans O(V²).', ['NAT-style','BFS starts at A in an unweighted graph with edges A−B, A−C, B−D, C−D, D−E. What distance is recorded for E?',['B and C are first-layer vertices, distance 1.','D is discovered from either at distance 2.','Then its unseen neighbor E has distance 3.'],'3','Neighbor processing order can change parent, not distance.'],[['Which data structure makes BFS layer-based?','FIFO queue.'],['Can BFS compute shortest cost on unequal weighted edges?','Not generally; it minimizes edge count.']]),
chapter('Depth-first search (DFS)',[
'Depth-first search pursues an unexplored branch until it cannot go further, then backtracks to the most recent choice point. A recursive function call holds the current vertex and its continuation in the call stack. A separate explicit stack can implement the same exploration, with careful ordering of pushed neighbors.',
'Mark a vertex before recursing on its neighbors; on a cyclic graph this prevents repeated recursive calls between adjacent vertices. DFS can build a spanning forest, find reachable sets, and support cycle detection or topological order (for a directed acyclic graph, reverse finishing order). DFS does not guarantee shortest unweighted paths.',
'Discovery order records when a vertex is marked, finishing order when its recursive call completes after all neighbors have been examined. For directed cycle detection, an edge to an active (discovered but not finished) vertex is a back edge; mere presence in a visited set is not sufficient to detect directed cycles.'
],['Visit and mark A.','Scan A’s neighbor B first; visit B then D; from D visit C.','When C has no unseen neighbor, return through D and B.','Resume at A; C is already marked, finish.'],graph('DFS sample with ordered neighbors',[['a','A',160,25],['b','B',70,95],['c','C',250,95],['d','D',160,175]],[['a','b'],['a','c'],['b','d'],['c','d']]),['Action','Call stack','Discovery output'],[['visit A','A','A'],['visit B','A,B','A,B'],['visit D','A,B,D','A,B,D'],['visit C','A,B,D,C','A,B,D,C'],['return C,D,B,A','empty','unchanged']],
`g = {"A":["B","C"], "B":["A","D"],
     "C":["A","D"], "D":["B","C"]}
seen, enter, leave = set(), [], []
def dfs(u):
    seen.add(u)
    enter.append(u)
    for v in g[u]:
        if v not in seen:
            dfs(v)
    leave.append(u)
dfs("A")
print(enter)
print(leave)
`,"['A', 'B', 'D', 'C']\n['C', 'D', 'B', 'A']\n",'O(V+E) adjacency-list time and O(V) visited/recursion space in worst case; recursion depth can reach V.', ['MCQ-style','Which traversal guarantees minimum edge count from a source in an unweighted graph? A DFS B BFS C either always D neither.',['FIFO visits all vertices of distance k before distance k+1.','A first BFS discovery therefore uses the minimum number of edges.','DFS may follow a long branch before exploring a nearby alternative.'],'B','DFS discovers reachable vertices but the first route may be long.'],[['What happens without marking on a cyclic graph?','Recursion can repeatedly revisit vertices and fail to terminate.'],['What DFS order can produce a topological order for a DAG?','Reverse finishing order.']])
],['bfs','dfs','topo']),
lesson('traversal/shortest-path-algorithms','Shortest path algorithms',dsRef,'Select shortest-path method from graph weights and trace distance relaxations.',['BFS and DFS','Weighted graphs','Lists/dictionaries'],[
chapter('Dijkstra: nonnegative single-source paths',[
'For weighted graphs, path cost adds edge weights. A distance label dist[v] starts at infinity (unknown), except source 0. Relaxing edge u→v with weight w means replacing dist[v] by dist[u]+w if that is smaller. The recorded predecessor can reconstruct the corresponding route.',
'Dijkstra repeatedly selects the unprocessed vertex with smallest tentative label and relaxes its outgoing edges. Nonnegative weights ensure that any alternative path through a still-unsettled vertex cannot produce a smaller distance to the selected one; this is the crucial proof assumption. A negative edge can invalidate finalization.',
'A min-priority queue makes selecting the next label efficient. Python heapq can push a fresh pair on improvement rather than deleting old pairs; when popping, skip stale pairs that no longer equal dist[u]. Unreachable vertices keep infinity. For this example keys are strings, so ties are comparable; in more general code use a tie-break counter.'
],['Initialize all distances to infinity, source A to 0.','Pop smallest tentative distance and skip stale entries.','Relax neighbors, updating and pushing improved labels.','Continue until the heap is empty.'],flow('Dijkstra distance decisions','A=0','relax B=5, C=2','settle C=2; improve B=3, D=9','settle B=3; improve D=5','settle D=5'),['Selected','dist A','dist B','dist C','dist D'],[['A','0','5','2','∞'],['C','0','3','2','9'],['B','0','3','2','5'],['D','0','3','2','5']],
`from heapq import heappush, heappop
g = {"A":[("B",5),("C",2)], "B":[("D",2)],
     "C":[("B",1),("D",7)], "D":[]}
def dijkstra(g, source):
    inf = float("inf")
    d = {v:inf for v in g}
    d[source] = 0
    heap = [(0, source)]
    while heap:
        cost, u = heappop(heap)
        if cost != d[u]:
            continue
        for v, w in g[u]:
            if cost+w < d[v]:
                d[v] = cost+w
                heappush(heap, (d[v], v))
    return d
print(dijkstra(g, "A"))
`,"{'A': 0, 'B': 3, 'C': 2, 'D': 5}\n",'Heap with stale entries O((V+E) log(V+E)) time and O(V+E) extra space; simple graph bound often O((V+E) log V). Array version O(V²+E).', ['NAT-style','Directed edges S→A=7,S→B=2,B→A=3,A→T=1,B→T=10. Shortest distance S to T?',['After S, labels A=7 and B=2.','Settle B, reducing A to 5 and setting T=12.','Settle A, reduce T to 6.'],'6','Compare full path accumulated cost, not individual edge weight alone.'],[['What graph weight condition is required?','Every edge weight is nonnegative.'],['What is the label of an unreachable vertex?','Infinity.']]),
chapter('Bellman–Ford: paths with negative edges',[
'Bellman–Ford supports negative edge weights as long as there is no negative cycle reachable from the source along a route to the requested target. A negative cycle makes a finite minimum impossible for targets reachable from it, because repeated loops reduce cost indefinitely.',
'The algorithm relaxes all directed edges repeatedly. After k full rounds, every optimal path with at most k edges has been considered (in-place updates may propagate even further within a round). Without negative cycles affecting reachable paths, a shortest simple path needs at most V−1 edges: remove any nonnegative cycle from a repeated-vertex walk.',
'After V−1 rounds, a further reachable strict improvement reveals a reachable negative cycle. Skip relaxations from infinity, and stop early if a round makes no updates. Unlike Dijkstra, vertices are not permanently settled based on the current smallest label.'
],['Initialize d[S]=0 and other labels to infinity.','For V−1 rounds, scan all edges; update d[v] if d[u]+w is smaller.','Break early if nothing changed.','Perform one extra scan to detect a reachable negative cycle.'],flow('A negative edge improves an earlier label','S→A=4, S→B=5','B→A=−3 reduces A to 2','A→T=2 reduces T to 4','no further improvement'),['Round (edge order S,A,B,T)','S','A','B','T'],[['initial','0','∞','∞','∞'],['1','0','2','5','4'],['2','0','2','5','4']],
`edges = [("S","A",4),("S","B",5),("B","A",-3),("A","T",2)]
vertices = ["S","A","B","T"]
def bellman(vertices, edges, source):
    inf = float("inf")
    d = {v:inf for v in vertices}
    d[source] = 0
    for _ in range(len(vertices)-1):
        changed = False
        for u, v, w in edges:
            if d[u] != inf and d[u]+w < d[v]:
                d[v] = d[u]+w
                changed = True
        if not changed:
            break
    cycle = any(d[u] != inf and d[u]+w < d[v]
                for u, v, w in edges)
    return d, cycle
print(bellman(vertices, edges, "S"))
`,"({'S': 0, 'A': 2, 'B': 5, 'T': 4}, False)\n",'O(VE) worst time; O(V) distance storage beyond the edge list.', ['MCQ-style','For a graph with reachable negative edge but no negative cycle, which is generally valid for single-source weighted distances? A standard Dijkstra B BFS C Bellman–Ford D ordinary DFS.',['Dijkstra finalization relies on nonnegative weights.','BFS and DFS do not minimize arbitrary weighted cost.','Bellman–Ford repeatedly relaxes edges and handles negative weights.'],'C','Negative edge does not automatically imply a negative cycle.'],[['For V=8, maximum normal relaxation rounds?','7, plus one scan for cycle detection.'],['Does a negative cycle unreachable from S invalidate S’s finite distances?','No; the detection must require reachability from S.']]),
chapter('Floyd–Warshall: all-pairs shortest paths',[
'When distances are required between every pair, Floyd–Warshall uses a distance matrix and gradually permits new intermediate vertices. Initially each d[i][j] is the direct edge weight (or infinity if absent), and d[i][i]=0 unless a negative self-loop is present. With intermediate vertices restricted to the first k, the best route either avoids k or passes through it.',
'The recurrence d_k(i,j)=min(d_{k−1}(i,j),d_{k−1}(i,k)+d_{k−1}(k,j)) compares these two choices. Loop over k on the outside so each stage has complete earlier-intermediate information. Updating in place is valid for finite shortest paths in graphs without negative cycles.',
'The result includes negative edges, but a negative diagonal entry detects a negative cycle. Pairs whose walks can exploit that cycle do not have a finite minimum; do not treat their numeric matrix entries as valid shortest path costs.'
],['Initialize direct cost and zero diagonal.','For each k, try using k between every ordered pair i,j.','Replace direct/current label when the candidate is smaller.','Read resulting matrix and inspect diagonals for negative cycles.'],flow('Improve 0→2 via vertex 1','direct 0→2 = 12','0→1 = 4','1→2 = 3','min(12,4+3) = 7'),['Stage','d[0][1]','d[1][2]','d[0][2]'],[['initial','4','3','12'],['after k=0','4','3','12'],['after k=1','4','3','7'],['after k=2','4','3','7']],
`inf = float("inf")
d = [[0,4,12], [inf,0,3], [inf,inf,0]]
n = len(d)
for k in range(n):
    for i in range(n):
        for j in range(n):
            d[i][j] = min(d[i][j], d[i][k]+d[k][j])
print(d[0][2], d[2][0])
`,'7 inf\n','Θ(V³) time and Θ(V²) matrix storage; in-place update needs O(1) additional scalar space.', ['NAT-style','Current d[A][B]=8,d[A][K]=3,d[K][B]=2. When allowing K, new d[A][B]?',['Route through K costs 3+2=5.','Compare existing 8 with candidate 5.','Keep the minimum.'],'5','Do not merge via an intermediate using max or sum of all entries.'],[['Which loop must be outermost?','The intermediate vertex k.'],['What does d[v][v]<0 indicate?','A negative cycle reachable from and returning to v.']])
],['dijkstra'])
];
// Original multi-step GATE-style practice; computed answers are independently checked in tests/group-c-programming.mjs.
const challenges = {
  "programming-in-python": [["Challenge 1: a=[[1],[2]]; b=a[:]; b[0].append(3); b[1]=[4]. Give [a,b] as nested arrays.", "[[[1,3],[2]],[[1,3],[4]]] | A shallow slice creates a new outer list but shares the two inner lists. Append changes the shared first list in both; replacing b[1] changes only an outer reference in b."], ["Challenge 2: Compute sum(i*j for i in range(1,5) for j in range(i) if (i+j)%2==1).", "24 | For i=1, j=0 contributes 0. For i=2, j=1 contributes 2. For i=3, j=0,2 contribute 0+6. For i=4, j=1,3 contribute 4+12. Their sum is 24."]],
  "stacks": [["Challenge 1: Scan (([])[]) using a delimiter stack; push opens, pop matched closes. Return [maximum stack size, final size].", "[3,0] | The sizes after characters are 1,2,3,2,1,2,1,0. The peak is 3, and an empty stack with no mismatches establishes balance."], ["Challenge 2: Evaluate postfix 5 3 - 4 2 + * (binary operator pops right before left).", "12 | 5,3 push; minus pops 3 then 5 and pushes 2. 4,2 push; plus pushes 6. Multiply pops 6 then 2 and pushes 12; one item remains."]],
  "queues": [["Challenge 1: FIFO starts [3,4,5]. Remove front x and append 2*x, repeat once. What remains?", "[5,6,8] | Remove 3, append 6 gives [4,5,6]; remove 4, append 8 gives [5,6,8]. New arrivals wait behind all earlier arrivals."], ["Challenge 2: Queue [1,2,3,4,5]: rotate front to rear then remove new front; repeat to one survivor. Give [removed order,survivor].", "[[2,4,1,5],3] | Rotate 1 removes 2; queue [3,4,5,1]. Rotate 3 removes 4; [5,1,3]. Rotate 5 removes 1; [3,5]. Rotate 3 removes 5; survivor 3."]],
  "linked-lists": [["Challenge 1: Singly linked list 4→7→8→2: insert 6 before 8, delete the head, reverse remaining list. Give traversal.", "[2,8,6,7] | Point 6 to 8 before changing 7.next to 6, preserving the suffix. Set head to 7. Reverse links while holding next; 2 becomes head and old head 7 becomes tail with next=None."], ["Challenge 2: Seven nodes 1..7. Both pointers start at head; advance slow one and fast two while fast and fast.next exist. Return [slow steps, remaining links after fast].", "[3,0] | After each iteration (slow,fast)=(2,3),(3,5),(4,7). Node 7 has no next link: condition fails. Slow has advanced three links to the middle."]],
  "trees": [["Challenge 1: Insert distinct keys 8,4,12,2,6,10,14,5 into an empty BST. Give postorder.", "[2,5,6,4,10,14,12,8] | 5 is left child of 6. Left subtree of 8 visits 2,5,6,4; right visits 10,14,12; root 8 is last. Postorder processes children before parents."], ["Challenge 2: Insert same keys into empty BST without rotations. Count one comparison per existing node visited.", "13 | 8 needs zero comparisons; 4 and 12 need one each; 2,6,10,14 need two each; 5 follows 8→4→6, three comparisons. Total 0+2+8+3=13."]],
  "hash-tables": [["Challenge 1: Empty table size 7, h(k)=k mod 7 with circular linear probing. Insert 12,19,26,6. Return [slots from 0 (null for empty), total probes including successful].", "[[26,6,null,null,null,12,19],9] | 12 probes 5; 19 probes 5,6; 26 probes 5,6,0; 6 probes 6,0,1. Sum 1+2+3+3=9. Wrap modulo 7 is essential."], ["Challenge 2: Separate chaining with h(k)=k mod 5, keys 2,7,12,1,6,16,8. Give [largest chain, unordered pairs sharing a bucket].", "[3,6] | Bucket lengths 0,3,3,1,0; maximum 3. Each length-3 chain has 3 choose 2=3 unordered pairs; total 6. A collision does not overwrite an existing key."]],
  "linear-and-binary-search": [["Challenge 1: Half-open lower-bound search on [1,3,3,3,6,9,11], l=0,r=7; if a[mid]<3 set l=mid+1, else r=mid. Give [mid indices, result].", "[[3,1,0],1] | mid=3 equals target, r=3. mid=1 equals target, r=1. mid=0 below target, l=1. l=r=1 is first occurrence, not any matching index."], ["Challenge 2: Linear scan [5,2,8,2,7,2,1] from start for each of 2,7,9 independently; total equality comparisons?", "14 | 2 first appears after two comparisons; 7 after five; absent 9 requires all seven. Total 14, not 3×7."]],
  "selection-bubble-and-insertion-sort": [["Challenge 1: For [5,1,4,2,3], count adjacent swaps by standard bubble sort to ascending order.", "6 | Every adjacent out-of-order swap removes one inversion. 5 precedes four smaller values; 4 precedes 2 and 3; others contribute zero. Exactly 6 swaps."], ["Challenge 2: For same array, ascending selection sort scans remaining suffix then swaps only if min index differs. Give [comparisons,swaps].", "[10,4] | Passes compare 4+3+2+1=10. Arrays after swapping: [1,5,4,2,3], [1,2,4,5,3], [1,2,3,5,4], [1,2,3,4,5]. Four swaps; unlike bubble sort these are not necessarily adjacent."]],
  "divide-and-conquer": [["Challenge 1: T(1)=1; T(n)=2T(n/2)+n for powers of 2. Compute T(16).", "80 | At each of four internal levels total work is 16: 16,2×8,4×4,8×2. Sixteen leaves cost 1 each. Thus 4×16+16=80."], ["Challenge 2: T(1)=1; T(n)=3T(n/2)+1 for powers of 2. Compute T(8).", "40 | There are 1,3,9 internal nodes and 27 leaves at depth 3. Each contributes 1. Total 1+3+9+27=40; the dominant cost grows as n^log₂3."]],
  "mergesort": [["Challenge 1: Merge sorted [1,4,8] and [2,5,6,9], selecting smaller current head. Count only head-to-head comparisons.", "6 | Compare 1:2,4:2,4:5,8:5,8:6,8:9. Left list then exhausted; append 9 without comparison."], ["Challenge 2: Find total inversions in [8,3,6,1,7,2,5,4], as counted by mergesort.", "17 | Left half inversions: 8 precedes 3,6,1 and 3,6 precede 1: 5. Right half: 7 precedes 2,5,4 and 5 precedes 4: 4. Across halves: 8 exceeds all 4; 6 exceeds 2,4,5; 3 exceeds 2; 1 exceeds none: 8. Sum 5+4+8=17."]],
  "quicksort": [["Challenge 1: Lomuto partition [9,4,7,2,6] using last element 6, move <= pivot left then final pivot swap; give [array,pivot index].", "[[4,2,6,9,7],2] | Scan: 9 stays; 4 swaps with 9; 7 stays; 2 swaps with 9 (held in index 1). Swap pivot into index 2, exchanging 7. Left elements ≤6, right >6; neither side necessarily sorted."], ["Challenge 2: Ascending array length 9; distinct keys, Lomuto quicksort last pivot. Number of key-to-pivot comparisons?", "36 | Every pivot is largest so subproblem sizes 9,8,...,2 and one side empty. Comparisons 8+7+...+1=9×8/2=36; recursion depth is linear."]],
  "introduction-to-graph-theory": [["Challenge 1: Undirected edges 01,02,12,23,34,40. Give [degree of vertices 0..4,total degree].", "[[3,2,3,2,2],12] | Count endpoint incidences: 0 adjacent 1,2,4; 1 adjacent 0,2; 2 adjacent 0,1,3; 3 adjacent 2,4; 4 adjacent 3,0. Six edges contribute two endpoints each."], ["Challenge 2: Directed edges 0→1,1→2,2→0,2→3,3→1. Give [indegrees,outdegrees] for 0..3.", "[[1,2,1,1],[1,1,2,1]] | For each arrow increment outdegree at tail and indegree at head. Vertex 1 receives two, vertex 2 emits two; both degree totals equal number of directed edges, 5."]],
  "graph-traversals": [["Challenge 1: Directed adjacency lists [[1,2],[3],[3,4],[5],[5],[]], vertices 0..5. BFS from 0; give shortest edge counts.", "[0,1,1,2,2,3] | Queue layers: 0 at distance 0; 1,2 at 1; 3,4 at 2; 5 at 3. Mark when enqueuing so 3 and 5 are not repeated."], ["Challenge 2: Same adjacency lists, recursive DFS from 0 visiting neighbors in listed order; give first discovery order.", "[0,1,3,5,2,4] | Descend 0→1→3→5 then unwind to 0; next 2 sees already visited 3, then visits 4, whose neighbor 5 is already seen. No new node during return."]],
  "shortest-path-algorithms": [["Challenge 1: Directed weighted edges (u,v,w): (0,1,7),(0,2,2),(2,1,1),(1,3,2),(2,3,9),(3,4,3). Dijkstra from 0, return distances.", "[0,3,2,5,8] | Settle 0, tentative d1=7,d2=2. Settle 2 reduces d1=3 and sets d3=11. Settle 1 reduces d3=5. Settle 3 sets d4=8; then 4 settles. Nonnegative edges justify finalizing minimum."], ["Challenge 2: Directed edges (0,1,4),(0,2,7),(1,2,-5),(2,3,2),(0,3,10). Bellman-Ford from 0, distances?", "[0,4,-1,1] | Relax 0→1 and 0→2 obtaining 4,7; 1→2 gives 4−5=−1, 2→3 gives −1+2=1; 0→3 cost10 cannot improve. Further passes leave distances unchanged and no reachable negative cycle exists."]]
};
window.daProgrammingLessons.forEach(lesson => {
  const extra = challenges[lesson.id.split('/').at(-1)];
  if (extra) lesson.chapters[0].practice.push(...extra);
});
const control = window.daProgrammingLessons.find(lesson => lesson.id.endsWith('/programming-in-python')).chapters;
control[1].diagram = {
  kind:'graph', caption:'For each available i, even values skip addition; odd values update total. Both return to the loop; exhaustion exits.', directed:true,
  nodes:[{id:'next',label:'Next i?',x:160,y:23},{id:'even',label:'Even i?',x:160,y:95},{id:'skip',label:'Skip',x:70,y:155},{id:'add',label:'Add i',x:245,y:155},{id:'out',label:'Print total',x:290,y:23}],
  edges:[{from:'next',to:'even',label:'True'},{from:'next',to:'out',label:'False'},{from:'even',to:'skip',label:'True'},{from:'even',to:'add',label:'False'},{from:'skip',to:'next'},{from:'add',to:'next'}]
};
control[5].diagram.directed=true;
control[6].diagram.directed=true;
window.daProgrammingLessons.find(lesson=>lesson.id.endsWith('/linked-lists')).chapters[0].diagram.directed=true;
})();

