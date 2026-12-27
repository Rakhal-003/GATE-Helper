// Original teaching examples. GATE 2027 CS Section 4.
// C programs are standalone C17; examples deliberately avoid undefined behavior.
(() => {
const syllabus = 'GATE 2027 CS syllabus, Section 4 (Programming and Data Structures). ';
const lang = syllabus + 'Uploaded C The Complete Reference (Schildt), K&R for general background; C language reference: https://en.cppreference.com/c/language.html and https://en.cppreference.com/c/language/behavior.html.';
const ds = syllabus + 'Uploaded Weiss, Data Structures and Algorithm Analysis in C (chapters 3–4, 6, 9); MIT OCW 6.006: https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/.';
const flow=(caption,...labels)=>({kind:'flow',labels,caption});
const graph=(caption,nodes,edges,directed=false)=>({kind:'graph',caption,nodes:nodes.map(([id,label,x,y])=>({id,label,x,y})),edges:edges.map(([from,to])=>({from,to})),directed});
const trace=(headers,rows)=>({headers,rows:rows.map(r=>r.map(String))});
const code=(source,output)=>({language:'C',source:source.trim()+'\n',output});
const exam=(type,question,steps,answer,trap)=>({type,question,steps,answer,trap});
const lesson=(id,title,goal,prerequisites,chapters,studio,source=ds)=>({id:'cs-ds/'+id,title,source,goal,prerequisites,chapters,studio});
window.csProgrammingLessons=[
lesson('c/programming-in-c','Programming in C','Read a C program accurately, model objects and expressions, and reason about execution rather than memorizing output.',['Integers and Boolean logic','Basic arithmetic'],[
{
 title:'From source code to variables, types and input/output',
 explanation:[
 'A C source file describes operations on typed objects. Translation turns source into executable instructions; main is the entry point for this hosted demonstration. A declaration such as int count = 5 reserves an object and initializes its value. A type determines the representable values, arithmetic semantics and operations that may be applied to the object.',
 'An integer can represent whole numbers, double approximates real-valued quantities with finite precision, and char represents an integer character code. The standard does not require int to have four bytes, and char may be signed or unsigned. Use sizeof for actual storage in bytes and limits.h for integer range. One C byte contains CHAR_BIT bits.',
 'Arithmetic on integers truncates division toward zero, whereas conversion to double before division produces a floating-point result. printf format and argument types must match (for example %d for int and %f for double). scanf requires the address of a suitably typed variable, and its return value reports successful conversions.'
 ],
 steps:['Assign 17 to total and 5 to count. These integers are representable on every conforming implementation.','Integer division discards the fractional part; remainder is what must be added to divisor × quotient to recover the dividend.','Convert total to double before dividing; the divisor is converted for the floating-point calculation.','Print quotient, remainder and average using matching format specifiers.'],
 diagram:flow('Types choose arithmetic before the result is assigned','int 17 and int 5','17 / 5 → int 3','17 % 5 → int 2','(double)17 / 5 → 3.4'),
 trace:trace(['Expression','Calculation','Stored value'],[['total/count','17 / 5','3'],['total%count','17 − 5×3','2'],['(double)total/count','17.0 / 5.0','3.4']]),
 code:code(`#include <stdio.h>
int main(void) {
    int total = 17, count = 5;
    int quotient = total / count;
    int remainder = total % count;
    double average = (double)total / count;
    printf("%d %d %.1f\\n", quotient, remainder, average);
    return 0;
}`,'3 2 3.4\n'),
 complexity:'For these fixed-size scalar operations, time and auxiliary space are Θ(1) under the usual machine model.',
 exam:exam('NAT-style','For int a = -17, b = 5, what is the value of a % b in C17?',['The quotient truncates toward zero: -17/5 = -3.','The division identity is a = (a/b)×b + a%b when the quotient is representable.','Substitute -17 = (-3)×5 + r, so r = -2.'],'-2','Do not apply floor division from Python to negative C integers.'),
 practice:[['What is the value stored in double d = 9 / 4?','2.0: the division occurs between two ints before assignment.'],['Should scanf("%d", x) read an int into x?','No. Use scanf("%d", &x) and check that exactly one conversion succeeded.']]
},
{
 title:'Operators, precedence, conversions and undefined behavior',
 explanation:[
 'Precedence specifies grouping, not the order in which subexpressions are executed. Multiplication binds more tightly than addition, comparisons bind more tightly than logical AND, and parentheses make intended grouping clear. Associativity resolves grouping between operators at the same level. Assignment groups right to left. For pointer expressions, *p++ means *(p++), while (*p)++ changes the pointed-to value.',
 'C performs integer promotions and usual arithmetic conversions. For example unsigned arithmetic is modular (one beyond UINT_MAX wraps to zero); signed overflow is undefined, not portable wraparound. Bitwise &, |, ^, ~ and shifts operate on bits; logical && and || test truth and return 0 or 1. Use unsigned operands for deliberate bit manipulation and a shift count strictly smaller than the promoted operand width.',
 'Short-circuit operators sequence the left operand first and may skip the right. The standard does not prescribe a left-to-right order for function arguments. If two unsequenced operations modify the same scalar, or one modifies it while another reads it, there is undefined behavior. Do not run an expression with undefined behavior to infer a correct answer: the examiner may expect “undefined”, not a particular integer.'
 ],
 steps:['Compute (2 + 3 * 4) by grouping 3 * 4 first.','Mask 13 (1101₂) using unsigned 6 (0110₂): AND keeps the positions set in both; XOR keeps positions where they differ.','Evaluate n != 0 before 12/n in a logical AND; because n is zero, division is skipped.','Increment x in separate full expressions; each completes before the next begins.'],
 diagram:flow('Safe evaluation path for a divisor guard','n != 0 ?','False → stop; result 0','True → evaluate 12 / n > 2','&& result is 0 or 1'),
 trace:trace(['Expression','How grouped / evaluated','Result'],[['2 + 3 * 4','2 + 12','14'],['13u & 6u','1101 & 0110','4'],['13u ^ 6u','1101 ^ 0110','11'],['n != 0 && 12/n > 2','first operand false; second skipped','0']]),
 code:code(`#include <stdio.h>
int main(void) {
    unsigned a = 13u, b = 6u;
    int n = 0;
    int safe = n != 0 && 12 / n > 2;
    int x = 3;
    int previous = x++;
    printf("%d %u %u %d\\n", 2 + 3 * 4, a & b, a ^ b, safe);
    printf("%d %d\\n", previous, x);
    return 0;
}`,'14 4 11 0\n3 4\n'),
 complexity:'Fixed number of operators: Θ(1) time and auxiliary space.',
 exam:exam('MSQ-style','Select every guaranteed C17 statement: A. (0 && 1/0) has value 0. B. i = i++ + 1 always increments once. C. UINT_MAX + 1u equals 0u. D. Ordinary function arguments evaluate left to right.',['&& skips its right operand when the left is false: A true.','B has an unsequenced modification of i relative to another modification; no specified outcome.','Unsigned int arithmetic is modulo UINT_MAX + 1: C true.','Function argument evaluation order is not fixed: D false.'],'A, C','Do not confuse precedence with sequencing. A compiler warning is neither required nor proof of a portable output.'),
 practice:[['For unsigned a = 10, what is a & 1u?','0: low bit clear, so a is even.'],['If int i = 2, is printf("%d %d", i, i++) portable?','No. The modification and other read are unsequenced in C17.']]
},
{
 title:'Conditions, loops and loop invariants',
 explanation:[
 'A conditional chooses a path. In C, zero is false and a nonzero scalar value is true. A while checks its condition before each body; do-while executes the body at least once; for executes initialization once, tests before each iteration, and runs its update after the body. continue moves to the update in a for loop; break exits the nearest loop or switch.',
 'To understand nested loops, count actual body executions. If the inner loop limit depends on the outer counter, add its lengths rather than multiplying two blindly. Use a loop invariant: a property true at the start of each iteration, maintained by the body, which guarantees the desired result when the loop ends.',
 'For a grid of pairs (i,j) with 0 ≤ j < i < n, the first row has zero pairs, then one, two and so on. The total is n(n−1)/2. This triangular loop illustrates why nested loops may still have a nonrectangular operation count.'
 ],
 steps:['Initialize count to zero.','At outer iteration i, the inner loop enumerates exactly i values j=0 to i−1.','After each outer iteration count increases by i; invariant: before outer iteration i, count = i(i−1)/2.','When i reaches n, the count equals n(n−1)/2.'],
 diagram:flow('Control flow for nested loops','Initialize count = 0, i = 0','Check i < n','For j = 0…i−1, increment count','Increment i; repeat check','At false condition, print count'),
 trace:trace(['i','j values','Count after row'],[[0,'none',0],[1,'0',1],[2,'0, 1',3],[3,'0, 1, 2',6],[4,'0, 1, 2, 3',10]]),
 code:code(`#include <stdio.h>
int main(void) {
    int n = 5, count = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = 0; j < i; ++j) {
            ++count;
        }
    }
    printf("%d\\n", count);
    return 0;
}`,'10\n'),
 complexity:'Θ(n²) body executions for growing n; Θ(1) auxiliary space.',
 exam:exam('NAT-style','How many times does count++ execute in for (i=1; i<=8; i*=2) for (j=0; j<i; j++) count++;?',['Outer values are 1, 2, 4 and 8.','The corresponding inner iteration counts equal 1, 2, 4 and 8.','Sum the geometric series: 1+2+4+8=15.'],'15','The number of outer iterations times the largest inner count is an upper bound, not the exact result.'),
 practice:[['How many body executions for for(i=0;i<6;i+=2)?','3, for i = 0, 2, 4.'],['When does a while body execute zero times?','When its condition is false on the very first check.']]
},
{
 title:'Functions, argument passing, scope and lifetime',
 explanation:[
 'Functions divide a program into named operations with a contract: parameters, result and side effects. C always passes arguments by value; a parameter is a new object initialized from the argument. Passing a pointer copies the address value, not the pointed-to object. A function can then modify the caller’s object through the copied pointer.',
 'A block-scoped name is visible within the block that declares it (from its declaration onward); an inner declaration can hide an outer name. Scope is a lexical property. Lifetime is when the object exists. Automatic local variables are created for each call, and their lifetime ends on block exit. A block-local static object lives for the whole execution and retains its previous value between calls. File-scope static restricts a name’s linkage to its translation unit.',
 'A function can safely return a value of a local variable, but not a usable pointer to an automatic local object whose lifetime ends at return. Initialized or zero-initialized static objects exist before main. Uninitialized automatic objects are not assumed to contain zero; reading an indeterminate value can be undefined. Declare a prototype before a function is called.'
 ],
 steps:['Copy n to bump_copy; change only the new local parameter.','Copy &n into bump_object’s pointer parameter; *p denotes the original object.','Each call to ticket increments the same static count, initialized only once.','Evaluate calls in separate statements so the order is guaranteed.'],
 diagram:flow('Caller and callee objects','Caller n = 10','bump_copy gets new int x = 10; n unchanged','bump_object gets pointer to n; *p updates n','ticket retains static count across separate calls'),
 trace:trace(['After operation','Caller n','Static count'],[['initial','10','0'],['bump_copy(n)','10','0'],['bump_object(&n)','11','0'],['first ticket()','11','1'],['second ticket()','11','2']]),
 code:code(`#include <stdio.h>
void bump_copy(int x) { ++x; }
void bump_object(int *p) { ++*p; }
int ticket(void) {
    static int count;
    return ++count;
}
int main(void) {
    int n = 10;
    bump_copy(n);
    printf("%d\\n", n);
    bump_object(&n);
    int first = ticket(), second = ticket();
    printf("%d %d %d\\n", n, first, second);
    return 0;
}`,'10\n11 1 2\n'),
 complexity:'Each function uses Θ(1) time and auxiliary space. The static count occupies one persistent object.',
 exam:exam('MCQ-style','A function int f(void){ static int x=4; x+=2; return x; } is called twice in separate statements. Its return values are A. 6,6 B. 6,8 C. 4,6 D. unspecified.',['x is a block-scoped static object.','It starts at 4 before the first call; adding 2 gives 6.','The second call uses the retained 6 and adds 2 again.'],'B. 6, 8','Block scope does not imply automatic storage duration.'),
 practice:[['Can a function change an int in main if it only receives a copy of that int?','No. It needs the address or must return the new value.'],['Why is returning &x unsafe if x is an automatic local int?','The object ceases to exist after the function exits; dereferencing the returned pointer does not access a live object.']]
},
{
 title:'Pointers, arrays and strings: object identity and address arithmetic',
 explanation:[
 'A pointer stores a value that refers to an object (or is null or one past an array). The & operator takes an address and unary * accesses the object at a valid pointer. A pointer has its own type and storage. Adding one to an int pointer advances to the next int element, not necessarily one byte. You may form a pointer one past the array, but must not dereference it.',
 'An array is an object containing adjacent elements of one type. In most expressions an array name is converted to a pointer to its first element, but not as an operand of sizeof or unary &. An array declared as a parameter is adjusted to a pointer parameter; sizeof that parameter is pointer size, not the original array size. Pass the length explicitly. Array subscripting is defined in terms of pointer arithmetic: a[i] means *(a+i).',
 'A C string is a sequence of characters ending in the null character, written \\0. strlen counts characters before the terminator, whereas sizeof on a character array includes all its storage. String literals must not be modified; char text[] = "key" creates a modifiable array with four elements. Do not copy into a buffer without confirming space for the terminator.'
 ],
 steps:['Create a with three integers and set p = a + 1, referring to a[1].','Assign *p = 8; a[1] changes because p refers to that object.','Read p[-1], the previous int in the same array, and p[1], the next int.','Compute the length of a char array before its null terminator and compare with sizeof its storage.'],
 diagram:graph('Pointers denote element positions, not copied values',[['p','p',155,30],['a0','a[0]:4',50,135],['a1','a[1]:8',155,135],['a2','a[2]:9',270,135]],[['p','a1']],true),
 trace:trace(['Object','Before *p = 8','After'],[['a[0]','4','4'],['a[1]','7','8'],['a[2]','9','9'],['text','k e y \\0','length 3; capacity 4']]),
 code:code(`#include <stdio.h>
#include <string.h>
int main(void) {
    int a[] = {4, 7, 9};
    int *p = a + 1;
    *p = 8;
    char text[] = "key";
    printf("%d %d %d\\n", p[-1], *p, p[1]);
    printf("%d %d\\n", (int)strlen(text), (int)sizeof text);
    return 0;
}`,'4 8 9\n3 4\n'),
 complexity:'Indexing is Θ(1); strlen may scan Θ(n) characters. Auxiliary space is Θ(1).',
 exam:exam('NAT-style','Assume int occupies 4 bytes and a starts at byte address 1000. In int a[5]; int *p=a+2;, what is the address of p+2?',['a+2 points to index 2: 1000+2×4 = 1008.','p+2 means two more int elements, not two bytes.','The resulting address is that of a[4], 1000+4×4=1016.'],'1016','Do not add byte offsets directly to an int pointer.'),
 practice:[['char s[8]="abc"; what is strlen(s)?','3; there is a terminator at index 3.'],['Is a[5] readable when int a[5] is declared?','No. Valid indices are 0 to 4. A pointer a+5 may be formed, not dereferenced.']]
},
{
 title:'Structures, unions and representation',
 explanation:[
 'A structure groups named fields of possibly different types into a single object. Each member has its own storage; p->field is shorthand for (*p).field. Assigning one struct object to another copies its value, including pointer member values (not their pointed-to objects). Passing a struct by value makes a copy. Pass a pointer if updates should affect the original.',
 'The compiler may insert padding between or after members for alignment. Never assume sizeof(struct S) equals the sum of member sizes; an exam must specify relevant layout assumptions. A union shares storage between members, so updating one member can affect the representation used by the others. In this lesson read only the member most recently written.',
 'Structures become the basis of linked lists, trees and graph adjacency lists. A type cannot contain itself directly as a member, because that would require infinite size. A pointer to its own type is permitted because the pointer is a finite-size object.'
 ],
 steps:['Initialize a record using two fields.','Copy it to another record.','Modify the copy through a pointer; the original stays unchanged.','Print both records to observe separate object identity.'],
 diagram:flow('Struct value assignment copies members','original: id=7, score=18','copy = original','pointer q refers to copy','q->score = 21; original unchanged'),
 trace:trace(['Step','original.score','copy.score'],[['initialize','18','not created'],['copy = original','18','18'],['q->score = 21','18','21']]),
 code:code(`#include <stdio.h>
struct Record { int id; int score; };
int main(void) {
    struct Record original = {7, 18};
    struct Record copy = original;
    struct Record *q = &copy;
    q->score = 21;
    printf("%d %d\\n", original.score, copy.score);
    return 0;
}`,'18 21\n'),
 complexity:'For a fixed record type, copy and field access are Θ(1). For larger records modeled by size s, copying uses Θ(s) time.',
 exam:exam('MSQ-style','Which are true? A. A struct may have a pointer to its own type. B. sizeof a struct must equal the sum of member sizes. C. Assignment of a struct with a pointer member copies that pointer value. D. Union members necessarily occupy disjoint storage.',['A is allowed because pointer size is finite.','B ignores alignment padding.','C follows value assignment; both pointers can designate the same object.','D is false because union members overlap in storage.'],'A, C','Do not confuse a shallow copy with copying dynamically allocated objects.'),
 practice:[['What does p->next denote for a pointer p to a struct node?','The next member of the object that p points to.'],['Can struct Node contain a member struct Node self directly?','No. A pointer struct Node *next is legal instead.']]
},
{
 title:'Dynamic allocation and safe ownership',
 explanation:[
 'Use malloc when the needed storage must outlive a local block or its extent is chosen at run time. The returned pointer is null if allocation fails. Storage produced by malloc is not initialized; write valid values before reading it. calloc zeroes the allocated bytes. Both allocate storage whose lifetime lasts until deallocation.',
 'free releases allocated storage. The pointer variable still exists, but it must no longer be used to access the freed object. Do not double-free or free pointers into the middle of a block. A memory leak occurs when allocated storage is no longer reachable and was not freed. Define which owner must free the object before coding.',
 'realloc may move the allocation and preserve the portion that fits. For a positive new size, preserve the original pointer until realloc succeeds; on failure the original is still valid. Compute size carefully in general: before count * sizeof *p, ensure count does not exceed SIZE_MAX / sizeof *p. The small fixed allocation below avoids size overflow.'
 ],
 steps:['Allocate space for four int objects using sizeof *a.','Check for a null pointer before dereference.','Initialize each element and total the entries.','Free the block exactly once; no accesses follow free.'],
 diagram:flow('Ownership lifecycle','malloc request','If NULL: report failure','Otherwise initialize and use block','free once; stop dereferencing'),
 trace:trace(['i','a[i] assigned','sum'],[[0,2,2],[1,4,6],[2,6,12],[3,8,20]]),
 code:code(`#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int *a = malloc(4 * sizeof *a);
    if (a == NULL) return 1;
    int sum = 0;
    for (int i = 0; i < 4; ++i) {
        a[i] = 2 * (i + 1);
        sum += a[i];
    }
    printf("%d\\n", sum);
    free(a);
    return 0;
}`,'20\n'),
 complexity:'Initializing and summing n allocated integers requires Θ(n) time and Θ(n) allocated storage, plus Θ(1) scalar state.',
 exam:exam('MSQ-style','Select safe statements about successful malloc of space for 10 int values. A. All values initially equal zero. B. free(p) ends the allocation lifetime. C. p[9] may be assigned if p is the returned pointer. D. free(p+1) is safe.',['malloc does not initialize the bytes, so A is false.','free(p) releases the allocation, so B is true.','p[9] is within space for 10 int values; C is true.','free must receive a suitable allocation pointer (or NULL), so D is false.'],'B, C','A non-null pointer may be dangling after free; not every non-null pointer is valid to dereference.'),
 practice:[['What should be tested before using malloc’s result?','Whether the result equals NULL.'],['Why assign realloc’s return to a temporary pointer first?','A failure must not overwrite the only pointer to the original allocated block.']]
}
],['bits','swapstruct','predict'],lang),
lesson('recursion/recursion','Recursion and call-stack reasoning','Trace calls and returns, establish termination and count executable work and maximum depth.',['Function arguments and local variables','Loops'],[
{
 title:'Base case, progress and stack frames',
 explanation:[
 'A recursive function calls itself directly or indirectly on a smaller instance. The base case handles an input requiring no smaller call. Every other case must move toward the base case. For nonnegative factorial, n! = n × (n−1)! and 0!=1. This is both a mathematical recurrence and an executable recipe.',
 'A call records its own parameter and local state. In factorial(4), the caller must remember 4 while factorial(3) is computed, and so on. The stack grows as the recursion descends; after the base return, pending multiplications execute in reverse call order. A returned value travels to its caller, not directly to main.',
 'To reason about correctness, assume the recursive answer works for a smaller input. The base case is correct, and multiplying the correct smaller answer by n produces the required answer. This is induction. Check the input domain and overflow: factorial grows rapidly. The sample is restricted to small nonnegative n to fit every conforming unsigned long.'
 ],
 steps:['Call factorial(4), then 3, 2, 1 and 0; each argument decreases.','At n=0 return 1 without another call.','Return to n=1 and multiply by 1, then return 2, 6 and 24.','Observe that 5 function frames (including base case) were simultaneously active.'],
 diagram:flow('The call stack descends with smaller n, then unwinds','fact(4): waiting for fact(3)','fact(3): waiting for fact(2)','fact(2): waiting for fact(1)','fact(1): waiting for fact(0)','fact(0): returns 1; unwind → 24'),
 trace:trace(['Frame','During descent','Returned value'],[[4,'4 × ?','24'],[3,'3 × ?','6'],[2,'2 × ?','2'],[1,'1 × ?','1'],[0,'base','1']]),
 code:code(`#include <stdio.h>
unsigned long fact(unsigned n) {
    if (n == 0) return 1;
    return n * fact(n - 1);
}
int main(void) {
    printf("%lu\\n", fact(4));
    return 0;
}`,'24\n'),
 complexity:'T(n)=T(n−1)+Θ(1)=Θ(n), maximum depth n+1 and auxiliary stack Θ(n) without assumed tail-call optimization.',
 exam:exam('NAT-style','For int f(int n){if(n==0)return 0; return n+f(n-1);} how many invocations of f occur when evaluating f(6), including the first call and base case?',['Arguments descend 6,5,4,3,2,1,0.','Every non-base call makes exactly one recursive call.','The count is 7 including f(0).'],'7','Frame count includes base case, unlike count of recursive-call statements executed (6).'),
 practice:[['What if the base case is missing?','Recursion may continue until resource exhaustion, or overflow or other invalid behavior occurs.'],['For factorial(5), what value returns from the frame n=3?','6, regardless of the larger call waiting for it.']]
},
{
 title:'Branching recursion and recursive execution order',
 explanation:[
 'A recursive call tree describes all calls, whereas the call stack describes the active root-to-current path. The same input can appear in many distinct calls. A two-branch recursion is not automatically quadratic; recurrence size and branching determine its cost.',
 'The Tower of Hanoi rule moves an n-disk tower from source to destination using an auxiliary peg. Move the top n−1 disks away, move the largest disk once, then move the n−1 disks onto it. At every step a larger disk is never placed above a smaller disk. The recurrence M(n)=2M(n−1)+1, M(0)=0 gives M(n)=2ⁿ−1 moves.',
 'When tracing recursion with output before and after nested calls, honor statement order. Unlike the abstract tree with many nodes, both recursive branches are not active at once in the sequential program. The deepest stack contains Θ(n) frames, even though total work is exponential.'
 ],
 steps:['To move 3 disks A→C using B, first move 2 disks A→B using C.','Move disk 3 A→C.','Move 2 disks B→C using A.','Each 2-disk subproblem has 3 moves, so 3+1+3=7.'],
 diagram:graph('Call tree for M(2), where leaf M(0) performs no move',[['r','M(2)',160,25],['l','M(1)',80,85],['s','M(1)',240,85],['a','M(0)',35,160],['b','M(0)',115,160],['c','M(0)',205,160],['d','M(0)',285,160]],[['r','l'],['r','s'],['l','a'],['l','b'],['s','c'],['s','d']],true),
 trace:trace(['Move','Disk','Transfer'],[[1,1,'A→C'],[2,2,'A→B'],[3,1,'C→B'],[4,3,'A→C'],[5,1,'B→A'],[6,2,'B→C'],[7,1,'A→C']]),
 code:code(`#include <stdio.h>
void hanoi(int n, char from, char to, char spare) {
    if (n == 0) return;
    hanoi(n - 1, from, spare, to);
    printf("%d %c %c\\n", n, from, to);
    hanoi(n - 1, spare, to, from);
}
int main(void) {
    hanoi(3, 'A', 'C', 'B');
    return 0;
}`,'1 A C\n2 A B\n1 C B\n3 A C\n1 B A\n2 B C\n1 A C\n'),
 complexity:'Θ(2ⁿ) time and Θ(n) maximum recursive stack space, excluding the streamed output.',
 exam:exam('NAT-style','For the Hanoi function above with base n=0, how many total invocations occur when n=4?',['The call-count recurrence is C(n)=1+2C(n−1), with C(0)=1.','C(1)=3, C(2)=7, C(3)=15.','C(4)=31 (including 16 base calls).'],'31','Moves are 15, not the number of function invocations.'),
 practice:[['How many moves for five disks?','2⁵−1 = 31.'],['What is the maximum number of active hanoi frames for n=4?','5 (parameters 4 down to 0).']]
}
],['factorial','calltree','hanoi']),
lesson('arrays/arrays','Arrays and array algorithms','Model contiguous memory, index calculations, update costs and two-dimensional arrays.',['C indexing and pointers','Loop invariants'],[
{
 title:'Contiguous storage, insertion, deletion and prefix sums',
 explanation:[
 'An array stores equal-size elements in contiguous memory. Given element width w and base byte address B, a zero-based element i occupies bytes starting at B+i×w. Access by known index is constant time. This differs from searching for a value: unsorted search may examine every element.',
 'If a fixed-capacity array uses only its first len entries, insertion at position k shifts entries k through len−1 one position right, in descending index order. Going left to right would overwrite values before copying them. Deletion shifts elements left in ascending order and decreases the active length. Capacity and length are not the same.',
 'A prefix sum array P stores P[0]=0 and P[i+1]=P[i]+a[i]. Then a[L]+…+a[R]=P[R+1]−P[L]. Preprocess in linear time and use constant time per query. This works even for negative values; the subtraction cancels identical prefixes.'
 ],
 steps:['Start with logical contents [3,5,8,12] in capacity 6. Insert 7 at index 2.','Copy a[3] to a[4], then a[2] to a[3], then write 7 at index 2.','Build the prefix sequence [0,3,8,15,23,35].','For range indices 1…3, subtract P[1]=3 from P[4]=23 to obtain 20.'],
 diagram:flow('Insertion moves the rightmost elements first','[3, 5, 8, 12, _, _]','Copy index 3 → 4','Copy index 2 → 3','Place 7 at index 2','[3, 5, 7, 8, 12, _]'),
 trace:trace(['Step','Array','Logical length'],[['initial','3,5,8,12,_,_','4'],['a[4]=a[3]','3,5,8,12,12,_','4'],['a[3]=a[2]','3,5,8,8,12,_','4'],['a[2]=7','3,5,7,8,12,_','5']]),
 code:code(`#include <stdio.h>
int main(void) {
    int a[6] = {3, 5, 8, 12};
    int len = 4, k = 2;
    for (int j = len; j > k; --j) a[j] = a[j-1];
    a[k] = 7;
    ++len;
    int p[7] = {0};
    for (int i = 0; i < len; ++i) p[i+1] = p[i] + a[i];
    for (int i = 0; i < len; ++i) printf("%d%s", a[i], i+1==len ? "\\n" : " ");
    printf("%d\\n", p[4] - p[1]);
    return 0;
}`,'3 5 7 8 12\n20\n'),
 complexity:'Insertion/deletion Θ(n−k), worst case Θ(n); prefix build Θ(n) time and Θ(n) extra space; query Θ(1).',
 exam:exam('NAT-style','A sequential array contains 14 items before insertion. Inserting at zero-based position 4 shifts how many existing items, assuming capacity is sufficient?',['Existing indices are 0…13.','Indices 4 through 13 must move to 5 through 14.','Number moved = 13−4+1=10.'],'10','Do not count the new element’s write as an existing-element shift.'),
 practice:[['For a=[2,−1,6], what is P?','[0,2,1,7].'],['What is the cost of deleting the first element while preserving order?','Θ(n), since n−1 remaining elements must move.']]
},
{
 title:'Matrices, row-major mapping and transposition',
 explanation:[
 'A C declaration int a[3][4] is an array of three rows, each a four-int array. Within a row, adjacent columns are contiguous. Rows are also contiguous. For R rows, C columns and element width w, the zero-based byte address is B+(i×C+j)×w. The column count, not the row count, determines the stride.',
 'Compare row-major and column-major formats: column-major would place each full column together and use B+(j×R+i)×w. C built-in multidimensional arrays are row-major. For pointer-to-pointer tables whose rows are separately allocated, this contiguous two-dimensional formula may not describe arbitrary row addresses.',
 'Transpose swaps row and column positions: b[j][i]=a[i][j]. An R×C input becomes C×R. For square matrices, a transpose can swap elements above the main diagonal with corresponding elements below; for rectangular matrices, a separate destination array gives the clearest safe implementation.'
 ],
 steps:['Create a 2×3 matrix.','For each of its 6 entries, assign b[column][row]=a[row][column].','Read the destination in row-major order; each output row is a former input column.','Use destination bounds 3×2, not 2×3.'],
 diagram:flow('Transpose changes shape','Input [1 2 3]; [4 5 6]','a[0][2]=3 → b[2][0]=3','a[1][2]=6 → b[2][1]=6','Output [1 4]; [2 5]; [3 6]'),
 trace:trace(['Input coordinate','Input value','Output coordinate'],[['(0,0)',1,'(0,0)'],['(0,1)',2,'(1,0)'],['(0,2)',3,'(2,0)'],['(1,0)',4,'(0,1)'],['(1,1)',5,'(1,1)'],['(1,2)',6,'(2,1)']]),
 code:code(`#include <stdio.h>
int main(void) {
    int a[2][3] = {{1,2,3},{4,5,6}};
    int b[3][2];
    for (int i=0;i<2;++i)
        for (int j=0;j<3;++j) b[j][i]=a[i][j];
    for (int i=0;i<3;++i) printf("%d %d\\n", b[i][0], b[i][1]);
    return 0;
}`,'1 4\n2 5\n3 6\n'),
 complexity:'Θ(RC) time, Θ(RC) destination storage; Θ(1) other auxiliary scalar space.',
 exam:exam('NAT-style','An int a[7][9] begins at byte address 1000 with int width 4. What is the address of a[3][5]?',['Each preceding row contributes 9 elements.','Element offset = 3×9+5=32.','Byte address = 1000+32×4 = 1128.'],'1128','C uses row-major storage and zero-based indexing.'),
 practice:[['What is the transpose shape of a 4×6 matrix?','6×4.'],['What is the one-based equivalent address formula given base of first element and C columns?','B+[(i−1)C+(j−1)]w.']]
}
],['sum','prefix','transpose']),
lesson('stacks/stacks','Stacks: last in, first out','Implement the stack invariant, reason about valid push/pop sequences and use stacks for delimiter checking.',['Arrays','Functions and loops'],[
{
 title:'Stack ADT, array implementation and valid operation sequences',
 explanation:[
 'A stack is an abstract data type that exposes only one end. Push inserts at the top, pop removes and returns the top, and peek inspects it. Last in, first out (LIFO) means a later insertion must leave before any earlier insertion still in the stack. Function return bookkeeping and undo operations use this discipline.',
 'For an array of capacity c, maintain size as the number of items. Live elements occupy indices 0…size−1. Push is valid only when size<c; write at index size then increment it. Pop is valid only if size>0; decrement size before reading, because the previous top was at size−1. Empty and full states should return an explicit failure, not an arbitrary integer that might also be valid data.',
 'A stack can use linked nodes instead: head represents the top and each node points at the previous top. Push and pop still take constant time in the abstract operations; memory allocation may fail. Linked storage grows as needed, while a fixed array has a known capacity. GATE questions often ask which output sequence can occur when input order is fixed.'
 ],
 steps:['Push 4, 9, then 2. With size=3 the top is at index 2.','Pop returns 2 and reduces size to 2.','Push 7 into index 2 (the freed position).','Pop twice returns 7 then 9; value 4 is still present.'],
 diagram:flow('Live stack values, bottom → top','Empty []','push(4), push(9), push(2): [4, 9, 2]','pop → 2: [4, 9]','push(7): [4, 9, 7]','pop → 7; pop → 9: [4]'),
 trace:trace(['Operation','size','Contents bottom→top','Returned'],[['push 4',1,'4','—'],['push 9',2,'4,9','—'],['push 2',3,'4,9,2','—'],['pop',2,'4,9',2],['push 7',3,'4,9,7','—'],['pop',2,'4,9',7],['pop',1,'4',9]]),
 code:code(`#include <stdio.h>
#define CAP 4
struct Stack { int a[CAP]; int size; };
int push(struct Stack *s, int x) {
    if (s->size == CAP) return 0;
    s->a[s->size++] = x;
    return 1;
}
int pop(struct Stack *s, int *out) {
    if (s->size == 0) return 0;
    *out = s->a[--s->size];
    return 1;
}
int main(void) {
    struct Stack s = {{0},0};
    int out;
    push(&s,4); push(&s,9); push(&s,2);
    if (pop(&s,&out)) printf("%d\\n",out);
    push(&s,7);
    if (pop(&s,&out)) printf("%d\\n",out);
    if (pop(&s,&out)) printf("%d\\n",out);
    return 0;
}`,'2\n7\n9\n'),
 complexity:'Each push/pop/peek Θ(1) time, stack storage Θ(c) for fixed array capacity c.',
 exam:exam('MCQ-style','Input 1,2,3,4 must be pushed in that order; pops may interleave. Which output is impossible: A. 2,1,4,3 B. 4,3,2,1 C. 3,1,2,4 D. 1,2,3,4?',['A is possible: push 1,2; pop twice, push 3,4; pop twice.','B pushes all; D alternates push/pop.','For C, obtaining 3 requires pushing 1,2,3 first. After popping 3, 2 covers 1, so 1 cannot be next.'],'C','A stack never skips over its live top to remove an older item.'),
 practice:[['After pushing A, B and C, then popping twice, what is top?','A.'],['What prevents push beyond the end of a fixed array?','Check size==capacity before writing.']]
},
{
 title:'Balanced delimiters and postfix expression evaluation',
 explanation:[
 'Stacks solve nested syntax because the most recent unmatched opener must be closed first. Scan from left to right. Push each opening delimiter, and for each closer require a nonempty stack containing the matching opener at its top. End with an empty stack. Counting opens and closes alone ignores ordering and type.',
 'For postfix expressions, operators appear after their operands, so no precedence or parentheses are needed. Read tokens left to right: push numbers; on a binary operator pop its right operand first, then its left operand; calculate and push the result. At completion exactly one value must remain. Any underflow or trailing extra operands indicates invalid syntax.',
 'For conversion from infix to postfix, retain deferred operators on a stack. When a new operator arrives, pop higher-priority operators (or equal-priority for left-associative operators) until an opening parenthesis or lower priority is encountered; then push the new operator. A closing parenthesis releases deferred operators inside its pair. The method is not simply reversing tokens.'
 ],
 steps:['Scan single-digit postfix tokens 8 3 − 2 × (written as 83-2*).','Push 8 and 3, then pop right=3 and left=8 for subtraction.','Push 5 and then 2; on * pop and multiply to get 10.','Exactly one result remains: 10.'],
 diagram:flow('Postfix stack operation (bottom → top)','8 → [8]','3 → [8,3]','− → [5]','2 → [5,2]','× → [10]'),
 trace:trace(['Token','Action','Stack'],[['8','push','8'],['3','push','8,3'],['-','8−3','5'],['2','push','5,2'],['*','5×2','10']]),
 code:code(`#include <stdio.h>
int main(void) {
    const char *s = "83-2*";
    int st[8], top=0;
    for (int i=0;s[i];++i) {
        char c=s[i];
        if (c>='0' && c<='9') {
            if(top==8) return 1;
            st[top++]=c-'0';
        } else {
            if(top<2) return 1;
            int right=st[--top],left=st[--top];
            if(c=='-') st[top++]=left-right;
            else if(c=='*') st[top++]=left*right;
            else return 1;
        }
    }
    if(top!=1) return 1;
    printf("%d\\n",st[0]);
    return 0;
}`,'10\n'),
 complexity:'Θ(m) time for m tokens, assuming fixed-width arithmetic, Θ(m) worst-case stack storage. The example only supports small single-digit operands and two binary operators.',
 exam:exam('NAT-style','Evaluate postfix tokens 9 2 3 * - 4 +.',['Push 9,2,3; multiplication pops 3 then 2 and pushes 6.','Subtraction pops 6 then 9, yielding 3.','Push 4; + combines 3 and 4.'],'7','Operands of subtraction and division must be popped right then left.'),
 practice:[['Is ([)] balanced?','No. When ) is read, the unmatched top is [, not (.'],['What is postfix for (A+B)*C?','A B + C *.']]
}
],['stack']),
lesson('stacks/queues','Queues: first in, first out','Explain FIFO, implement wrap-around without wasting capacity, and distinguish circular queues from stacks.',['Arrays and modular arithmetic','Stacks'],[
{
 title:'Circular queue, front/rear invariants and wrap-around',
 explanation:[
 'A queue admits items at the rear and removes the oldest item at the front (FIFO). A useful analogy is jobs joining a service line. A linked queue can maintain head and tail pointers for constant-time insertion and removal; an array queue needs a way to reuse freed positions.',
 'A naive array queue that moves every remaining item left after a dequeue pays linear time. A circular buffer instead keeps a front index f and a count n. The next insertion is at (f+n) mod capacity. On removing the front, advance f=(f+1) mod capacity and decrease n. A zero count means empty, and count==capacity means full; using a count avoids the ambiguity of equal read/write positions.',
 'A deque adds insertion and removal at both ends. A priority queue removes the item of highest (or lowest) priority rather than the earliest insertion, and can be represented by a heap. BFS uses a FIFO queue so vertices discovered at equal unweighted distance are processed before the next layer.'
 ],
 steps:['Capacity 4: enqueue 8, 3, 6, 1; the physical array is full.','Dequeue twice to remove 8 and 3; front moves to 2.','Insert 4 and 9 at wrapped positions 0 and 1.','Read the live queue starting at front, wrapping as needed: 6,1,4,9.'],
 diagram:flow('The logical queue wraps inside fixed storage','Physical [8,3,6,1], f=0, n=4','Remove 8,3: f=2, n=2','Insert 4 at 0: f=2, n=3','Insert 9 at 1: f=2, n=4','Logical [6,1,4,9]'),
 trace:trace(['Operation','Front','Count','Logical order'],[['enqueue 8,3,6,1',0,4,'8 3 6 1'],['dequeue',1,3,'3 6 1'],['dequeue',2,2,'6 1'],['enqueue 4',2,3,'6 1 4'],['enqueue 9',2,4,'6 1 4 9']]),
 code:code(`#include <stdio.h>
#define CAP 4
struct Queue { int a[CAP]; int front; int count; };
int enqueue(struct Queue *q, int x) {
    if (q->count == CAP) return 0;
    q->a[(q->front + q->count) % CAP] = x;
    ++q->count;
    return 1;
}
int dequeue(struct Queue *q, int *out) {
    if (q->count == 0) return 0;
    *out=q->a[q->front];
    q->front=(q->front+1)%CAP;
    --q->count;
    return 1;
}
int main(void) {
    struct Queue q={{0},0,0};
    int x;
    enqueue(&q,8); enqueue(&q,3); enqueue(&q,6); enqueue(&q,1);
    if(dequeue(&q,&x)) printf("%d ",x);
    if(dequeue(&q,&x)) printf("%d\\n",x);
    enqueue(&q,4); enqueue(&q,9);
    while(dequeue(&q,&x)) printf("%d%s",x,q.count?" ":"\\n");
    return 0;
}`,'8 3\n6 1 4 9\n'),
 complexity:'Θ(1) enqueue, dequeue and front inspection; Θ(c) physical storage for capacity c.',
 exam:exam('NAT-style','In a length-8 circular queue using front f and count n, f=6 and n=5. Where does the next enqueue write (zero-based index)?',['Live indices are 6,7,0,1,2.','n=5 is below capacity 8, so insertion is permitted.','Next index = (6+5) mod 8 = 3.'],'3','Do not confuse front or the last live slot with the next writable slot.'),
 practice:[['When does count-based circular queue become empty?','When count reaches 0, regardless of front.'],['If an implementation reserves one unused slot and uses only front and next-rear, what is usable capacity for an array of length 8?','7. The different full convention sacrifices one slot.']]
}
],['queue']),
lesson('linked/linked-lists','Linked lists: nodes and references','Perform insertion, removal and reversal without losing links; compare singly, doubly and circular lists.',['Structures, pointers and allocation','Loops'],[
{
 title:'Singly linked list, head changes, insertion and deletion',
 explanation:[
 'Each node holds data and a pointer to the next node. The first node is referenced by head; the final node points to NULL in a noncircular singly linked list. Nodes do not need contiguous addresses. Following next is the only direct way to access a later node, so indexing is linear in distance rather than constant time.',
 'Insert after a known predecessor p by setting new->next=p->next first, then p->next=new. The order preserves the old successor. To insert at the head, the new node points to the old head and the head changes. In a general linked list, functions that may change head must return the new pointer or receive a pointer to head.',
 'Delete a node using its predecessor: save the victim, set predecessor->next=victim->next, and only then release the victim if dynamically allocated. Removing the head changes head itself. In a doubly linked list, both prev and next links must be repaired, but an already known node can be removed without searching for its predecessor. In a circular list there is no NULL terminator, so traversal stops when it returns to the start.'
 ],
 steps:['Given 10→30→NULL, allocate and initialize node 20.','Splice 20 after 10, preserving 30 as the successor.','To delete 20, save its pointer and connect 10 directly to 30.','Free the removed node; the remaining list is still 10→30.'],
 diagram:graph('After inserting 20 into the list; directed arrows are next links',[['head','head',35,35],['a','10',65,120],['b','20',160,120],['c','30',270,120]],[['head','a'],['a','b'],['b','c']],true),
 trace:trace(['Step','10.next','20.next','Head path'],[['initial','30','not created','10→30'],['insert preparation','30','30','10→30'],['splice','20','30','10→20→30'],['delete','30','(detached)','10→30']]),
 code:code(`#include <stdio.h>
#include <stdlib.h>
struct Node { int value; struct Node *next; };
void print_list(struct Node *p) {
    while(p) {
        printf("%d%s",p->value,p->next?" ":"\\n");
        p=p->next;
    }
}
int main(void) {
    struct Node last={30,NULL},first={10,&last};
    struct Node *head=&first;
    struct Node *node=malloc(sizeof *node);
    if(!node) return 1;
    node->value=20;
    node->next=head->next;
    head->next=node;
    print_list(head);
    struct Node *victim=head->next;
    head->next=victim->next;
    free(victim);
    print_list(head);
    return 0;
}`,'10 20 30\n10 30\n'),
 complexity:'Θ(1) splicing when predecessor is known; Θ(n) worst-case search to find it; Θ(n) node storage.',
 exam:exam('MCQ-style','How many next-pointer field writes are required to insert an already allocated node x after known nonterminal node p in a singly linked list? A. 1 B. 2 C. n D. 3.',['Save the successor by writing x->next=p->next.','Write p->next=x.','No other node’s next field changes.'],'B. 2','Do not count reading p->next as an additional pointer-field write.'),
 practice:[['Can indexing the kth node in a singly linked list be done in constant time using only head?','Not in general; traverse k next-links.'],['If removing the first node, which pointer must change?','head must become old_head->next before the old node is freed.']]
},
{
 title:'Iterative reversal and detecting a cycle',
 explanation:[
 'Reversal changes all next-links so the last node becomes head and the first becomes the final node. While traversing, maintain two parts: prev heads the already reversed prefix and cur heads the unchanged suffix. Without saving cur->next before overwriting it, the suffix would be lost.',
 'The same three pointer variables can reverse a list of any finite length. Initially prev is NULL, which becomes the first node’s final next value. Each iteration moves one node from the suffix to the reversed prefix. When cur is NULL, every node has moved and prev is the new head.',
 'For cycle detection, Floyd’s method uses a slow pointer advancing one edge and a fast pointer advancing two. In an acyclic list the fast pointer reaches NULL; once both enter a cycle, fast gains one position per step modulo cycle length and eventually meets slow. After meeting, move one pointer to head and both one step at a time to locate the cycle entry. Reversal assumes the input is acyclic.'
 ],
 steps:['Set prev=NULL, cur=head. Each iteration saves next=cur->next.','Link cur->next=prev, extending the reversed prefix by one.','Advance prev=cur and cur=next; when cur becomes NULL return prev.','For 6→4→9, after three moves prev heads 9→4→6→NULL.'],
 diagram:flow('Reversal preserves one unchanged suffix and one reversed prefix','prev=NULL; cur=6→4→9','6→NULL; cur=4→9','4→6→NULL; cur=9','9→4→6→NULL; cur=NULL'),
 trace:trace(['Iteration','Saved next','Reversed prefix','Unchanged suffix'],[[0,'—','NULL','6→4→9'],[1,4,'6','4→9'],[2,9,'4→6','9'],[3,'NULL','9→4→6','NULL']]),
 code:code(`#include <stdio.h>
struct Node { int v; struct Node *next; };
struct Node *reverse(struct Node *cur) {
    struct Node *prev=NULL;
    while(cur) {
        struct Node *next=cur->next;
        cur->next=prev;
        prev=cur;
        cur=next;
    }
    return prev;
}
int has_cycle(struct Node *head) {
    struct Node *slow=head,*fast=head;
    while(fast && fast->next) {
        slow=slow->next;
        fast=fast->next->next;
        if(slow==fast) return 1;
    }
    return 0;
}
int main(void) {
    struct Node c={9,NULL},b={4,&c},a={6,&b};
    struct Node *head=reverse(&a);
    for(struct Node *p=head;p;p=p->next) printf("%d%s",p->v,p->next?" ":"\\n");
    printf("%d ", has_cycle(head));
    a.next=&b;
    printf("%d\\n",has_cycle(head));
    return 0;
}`,'9 4 6\n0 1\n'),
 complexity:'Reversal Θ(n) time and Θ(1) auxiliary space. Floyd’s test Θ(μ+λ) time for lead-in μ and cycle length λ; Θ(1) space.',
 exam:exam('NAT-style','The list 1→2→3→4→5→3 has a tail before a cycle. What is the cycle length?',['From 1, enter the repeated part at 3.','Follow 3→4→5→3.','Returning to 3 requires three edges.'],'3','Do not include lead-in nodes 1 and 2 in the cycle.'),
 practice:[['Why save the next pointer before assigning cur->next=prev?','It retains access to the unreversed suffix.'],['What does Floyd detect in a one-node self-loop?','Both pointers meet at that node in the first iteration.']]
}
],['listops']),
lesson('trees/trees','Trees and binary tree traversal','Reason about parent-child hierarchy, structural bounds, height and traversal order.',['Linked nodes','Recursive calls'],[
{
 title:'Tree terminology, binary tree categories and structural equations',
 explanation:[
 'A rooted tree is a connected acyclic hierarchy. Every node except the root has one parent. Children branch downward; a leaf has none. Depth is the number of edges from root to node, and height (edge convention) is the greatest root-to-leaf distance, so a single node has height 0. A tree of n ≥ 1 nodes has n−1 edges because each nonroot node contributes one parent edge.',
 'A binary tree permits at most two ordered children per node. A full (strict) binary tree has either zero or two children at each node. A perfect binary tree has two children at every internal node and all leaves at the same depth; height h gives 2ʰ leaves and 2ʰ⁺¹−1 nodes. A complete binary tree fills levels from top to bottom, with the last level filled left to right. Completeness and fullness are distinct.',
 'Let n₀, n₁ and n₂ be counts of nodes with zero, one and two children. Then n=n₀+n₁+n₂, and n−1=n₁+2n₂ because each child contributes one edge. Subtract equations to derive n₀=n₂+1. This holds even when the tree is not full. For height h≥0, the minimum node count is h+1 and the maximum is 2ʰ⁺¹−1.'
 ],
 steps:['Count the nodes of the sample tree 8 with children 3 and 10, and node 3 with child 1.','Leaves are 1 and 10; 3 has one child, 8 has two.','Count n=4, edges=3 and n₀=2=n₂+1.','Height is 2 edges along 8→3→1.'],
 diagram:graph('Binary tree with four nodes, height two (edge convention)',[['a','8',160,25],['b','3',80,88],['c','10',240,88],['d','1',35,155]],[['a','b'],['a','c'],['b','d']]),
 trace:trace(['Node','Depth','Children','Category'],[[8,0,2,'internal'],[3,1,1,'internal'],[10,1,0,'leaf'],[1,2,0,'leaf']]),
 code:code(`#include <stdio.h>
struct T { int key; struct T *left,*right; };
int nodes(struct T *p) {
    return p ? 1+nodes(p->left)+nodes(p->right) : 0;
}
int height(struct T *p) {
    if(!p) return -1;
    int l=height(p->left),r=height(p->right);
    return 1+(l>r?l:r);
}
int leaves(struct T *p) {
    if(!p) return 0;
    if(!p->left && !p->right) return 1;
    return leaves(p->left)+leaves(p->right);
}
int main(void) {
    struct T a={1,NULL,NULL},b={3,&a,NULL},c={10,NULL,NULL},root={8,&b,&c};
    printf("%d %d %d\\n",nodes(&root),height(&root),leaves(&root));
    return 0;
}`,'4 2 2\n'),
 complexity:'Each recursive count/height function visits all n nodes: Θ(n) time and Θ(h+1) stack for height h (edge convention).',
 exam:exam('NAT-style','A nonempty binary tree has 11 nodes with exactly two children and 7 nodes with exactly one child. How many leaves?',['Let L=n₀; n₁=7 and n₂=11.','The sum of child counts is n−1. Substitute n=L+7+11.','7+2×11=L+7+11−1 ⇒ L=12.'],'12','The relation leaves = two-child nodes + 1 does not require the tree to be full.'),
 practice:[['How many nodes in a perfect binary tree of height 4 (edges)?','2⁵−1=31.'],['What is the maximum height of a binary tree with 6 nodes using the edge convention?','5, achieved by a chain.']]
},
{
 title:'Preorder, inorder, postorder and level order',
 explanation:[
 'Depth-first traversal visits a node and recursively traverses children in a prescribed order. In preorder visit root before left and right; inorder visits left, root, right; postorder visits left, right, root. Each is an order of visiting the same nodes, not a different tree.',
 'Use preorder to record a hierarchy before children, postorder when children must be processed before their parent, and inorder to retrieve sorted keys of a BST. Level-order traversal uses a queue: remove one node, visit it, enqueue its existing children left before right. This visits increasing depths.',
 'For distinct node labels, preorder with inorder, or postorder with inorder, uniquely determines the binary tree: the first preorder element (last postorder element) is root, and its position in inorder splits left and right subtrees. Preorder plus postorder is not sufficient in general: a single child could be left or right.'
 ],
 steps:['Root 8 with left subtree 3→1 and right subtree 10.','Preorder visits 8,3,1,10. Inorder visits 1,3,8,10.','Postorder visits 1,3,10,8. Level-order visits 8,3,10,1.','Notice root position distinguishes the three recursive orders.'],
 diagram:graph('Traverse the same binary tree in four ways',[['a','8',160,25],['b','3',80,88],['c','10',240,88],['d','1',35,155]],[['a','b'],['a','c'],['b','d']]),
 trace:trace(['Traversal','Visit order','Why'],[['Preorder','8 3 1 10','root before subtrees'],['Inorder','1 3 8 10','root between left and right'],['Postorder','1 3 10 8','root after subtrees'],['Level order','8 3 10 1','queue by depth']]),
 code:code(`#include <stdio.h>
struct T { int key; struct T *left,*right; };
void pre(struct T *p){if(p){printf("%d ",p->key);pre(p->left);pre(p->right);}}
void in(struct T *p){if(p){in(p->left);printf("%d ",p->key);in(p->right);}}
void post(struct T *p){if(p){post(p->left);post(p->right);printf("%d ",p->key);}}
int main(void){
    struct T a={1,NULL,NULL},b={3,&a,NULL},c={10,NULL,NULL},r={8,&b,&c};
    pre(&r); puts("");
    in(&r); puts("");
    post(&r); puts("");
    struct T *q[4]; int front=0,rear=0; q[rear++]=&r;
    while(front<rear){
        struct T *p=q[front++]; printf("%d ",p->key);
        if(p->left) q[rear++]=p->left;
        if(p->right) q[rear++]=p->right;
    }
    puts("");
    return 0;
}`,'8 3 1 10 \n1 3 8 10 \n1 3 10 8 \n8 3 10 1 \n'),
 complexity:'Θ(n) time each. Recursive traversal uses Θ(h+1) frames; a streaming queue needs Θ(w) live references where w is max level width (this fixed demonstration reserves four slots).',
 exam:exam('MCQ-style','Given preorder A B D E C and inorder D B E A C, which postorder is correct? A. D E B C A B. D B E C A C. A B D E C D. E D B A C.',['Preorder starts A, so A is root.','Inorder splits: left D B E, right C. Left subtree root B has children D and E.','Postorder left gives D,E,B; then C; finally A.'],'A. D E B C A','Do not read the whole inorder list as postorder. Recurse on each partition.'),
 practice:[['What is the inorder of a tree with root 4, left 7, right 1?','7,4,1. Inorder is sorted only when BST invariant holds.'],['Why are preorder and postorder insufficient for arbitrary ordered binary trees?','A root and one child produce the same two orders whether the child is left or right.']]
}
],['traversals']),
lesson('bst/binary-search-trees','Binary search trees','Use the strict ordering invariant to find, insert and delete keys; analyze tree height and worst case.',['Binary trees','Pointer updates and recursion'],[
{
 title:'The BST invariant and search/insert mechanics',
 explanation:[
 'A binary search tree (BST) is a binary tree with an ordering invariant at every node: every key in the left subtree is smaller than the node key, and every key in its right subtree is larger, assuming distinct keys. Checking just immediate children is insufficient. If duplicates are allowed, a precise consistent duplicate policy is necessary.',
 'When searching for key k, compare k with the root. If equal, return that node. If k is smaller, it cannot be in the right subtree; descend left, and vice versa. At a NULL link the key is absent. Insertion follows this same search path and attaches a new leaf at the NULL position. The invariant guarantees it fits all ancestor bounds.',
 'Tree height controls operation time. A roughly balanced shape has logarithmic height, while sorted insertion into an initially empty ordinary BST can produce a length-n chain. This is why the average behavior under suitable random insertion assumptions is not the worst-case guarantee. A balanced BST algorithm maintains a structural bound; ordinary BST insertion alone does not.'
 ],
 steps:['Insert 15 as root, then 8, 24, 4, 11, 19 and 30.','To search for 19, compare with 15 (right), 24 (left), then 19 (found).','A lookup for 21 follows 15→24→19→NULL, so 21 is absent.','An insertion of 21 would attach to the right of 19; ancestor ranges remain valid.'],
 diagram:graph('Distinct-key BST: all descendants obey ancestor constraints',[['r','15',160,25],['l','8',80,82],['rr','24',240,82],['a','4',30,155],['b','11',120,155],['c','19',200,155],['d','30',290,155]],[['r','l'],['r','rr'],['l','a'],['l','b'],['rr','c'],['rr','d']]),
 trace:trace(['Search target 19','Node','Decision'],[[1,15,'right'],[2,24,'left'],[3,19,'found']]),
 code:code(`#include <stdio.h>
struct T { int key; struct T *left,*right; };
struct T *insert(struct T *p, struct T *node) {
    if(!p) return node;
    if(node->key<p->key) p->left=insert(p->left,node);
    else if(node->key>p->key) p->right=insert(p->right,node);
    return p;
}
int comparisons(struct T *p, int key) {
    int c=0;
    while(p){
        ++c;
        if(key==p->key) return c;
        p=key<p->key?p->left:p->right;
    }
    return -1;
}
int main(void){
    struct T a[]={{15,NULL,NULL},{8,NULL,NULL},{24,NULL,NULL},
        {4,NULL,NULL},{11,NULL,NULL},{19,NULL,NULL},{30,NULL,NULL}};
    struct T *root=NULL;
    for(int i=0;i<7;++i) root=insert(root,&a[i]);
    printf("%d %d\\n",comparisons(root,19),comparisons(root,21));
    return 0;
}`,'3 -1\n'),
 complexity:'Search and insertion Θ(h+1) worst-case time for a particular tree height h, up to Θ(n) in a chain. Iterative search Θ(1) extra space; recursive insertion Θ(h+1) stack.',
 exam:exam('NAT-style','Insert 10,20,30,40,50 into an empty ordinary BST without balancing. How many key comparisons are needed for a successful search for 50?',['Every insertion goes to the right of every existing key because the sequence increases.','The resulting tree is a right chain of five nodes.','Search visits 10,20,30,40,50; count includes the matching comparison.'],'5','A BST need not be balanced, so log₂n is not a universal operation bound.'),
 practice:[['What is the maximum number of comparisons to find one key in a perfect BST with 15 nodes?','4, since height=3 and a leaf visit checks 4 nodes.'],['Does a tree with root 10, left child 5 and 5’s right child 12 satisfy BST ordering?','No. 12 is in root 10’s left subtree and violates the ancestor constraint.']]
},
{
 title:'BST deletion and successor/predecessor',
 explanation:[
 'Deletion must preserve both reachability and BST ordering. A leaf can be removed by replacing its incoming reference with NULL. A node with one child can be bypassed by replacing its parent’s reference with that child. The root has no parent; returning the replacement subtree root handles root and internal cases uniformly.',
 'A node with two children cannot simply attach both children to one pointer. Pick the inorder successor (smallest key in the right subtree) or predecessor (largest in the left subtree). Copy its key to the target, then remove that successor/predecessor from its original position. The successor cannot have a left child, so its removal is one of the easier cases.',
 'Correctness follows from bounds: all original left keys remain less than the successor, and all right keys other than that successor are greater. If nodes contain data payloads in addition to keys, carry the payload as part of the replacement or restructure links. Free a removed node only when it owns dynamically allocated storage; this sample uses a fixed array, so deleted nodes are merely disconnected.'
 ],
 steps:['Delete root 15 in the seven-node sample BST.','Find minimum in root’s right subtree: follow 24’s left link to 19.','Replace root key 15 with 19; remove original leaf 19 from the right subtree.','Inorder before: 4,8,11,15,19,24,30. After: 4,8,11,19,24,30.'],
 diagram:graph('After deleting 15 by copying its successor 19',[['r','19',160,25],['l','8',80,82],['rr','24',240,82],['a','4',30,155],['b','11',120,155],['d','30',290,155]],[['r','l'],['r','rr'],['l','a'],['l','b'],['rr','d']]),
 trace:trace(['Stage','Root key','right subtree minimum','Number of nodes'],[['initial',15,19,7],['choose successor',15,19,7],['copy successor',19,19,7],['remove original successor',19,24,6]]),
 code:code(`#include <stdio.h>
struct T { int key; struct T *left,*right; };
struct T *erase(struct T *p,int key){
    if(!p) return NULL;
    if(key<p->key) p->left=erase(p->left,key);
    else if(key>p->key) p->right=erase(p->right,key);
    else {
        if(!p->left) return p->right;
        if(!p->right) return p->left;
        struct T *s=p->right;
        while(s->left) s=s->left;
        p->key=s->key;
        p->right=erase(p->right,s->key);
    }
    return p;
}
void inorder(struct T *p){
    if(p){inorder(p->left);printf("%d ",p->key);inorder(p->right);}
}
int main(void){
    struct T a={4,NULL,NULL},b={11,NULL,NULL},c={19,NULL,NULL},d={30,NULL,NULL};
    struct T l={8,&a,&b},r={24,&c,&d},root={15,&l,&r};
    struct T *p=erase(&root,15);
    inorder(p); puts("");
    return 0;
}`,'4 8 11 19 24 30 \n'),
 complexity:'Worst-case Θ(h+1) time for deletion in a tree of height h and Θ(h+1) recursive stack; no general logarithmic guarantee.',
 exam:exam('MCQ-style','A BST node with key 40 has right subtree rooted at 60 with left child 45 (a leaf). Using inorder successor deletion, which key replaces 40? A. 60 B. 45 C. largest key in right subtree D. any right key.',['The successor must be the smallest key greater than 40 within the tree.','Follow the left chain from the right child 60.','The minimum is 45, whose original node can be removed as a leaf.'],'B. 45','The immediate right child is not necessarily the successor.'),
 practice:[['Why does a successor selected as the minimum in the right subtree have no left child?','A left child would be smaller, contradicting its minimum property.'],['What happens when deleting the root of a one-node BST?','The new root becomes NULL.']]
}
],['bst','traversals']),
lesson('heap/binary-heaps','Binary heaps and priority queues','Map heap order to array indices; implement sift operations, build heap and analyze costs.',['Complete binary trees','Array indexing'],[
{
 title:'Heap representation, insertion and extraction',
 explanation:[
 'A binary max-heap combines two invariants: complete binary tree shape and each parent key ≥ its children. A min-heap reverses the inequality. The root is therefore the maximum or minimum respectively, but siblings and separate subtrees are not globally sorted. A heap is not a BST.',
 'Completeness permits compact array storage. With zero-based indexing, left(i)=2i+1, right(i)=2i+2, and parent(i)=(i−1)/2 for i>0. The complete shape gives height floor(log₂n) for n≥1. Insert by appending at n then sifting upward while the parent ordering is violated. Extract the root by replacing it with the last value, shrinking the live length, then sifting down.',
 'During max-heap sift-down, select the larger existing child. If it is larger than the current node, swap; repeat down one path. Choosing the smaller child could leave the larger child above the wrong parent. Stop at a leaf or whenever both child inequalities hold.'
 ],
 steps:['Start with [20,15,18,8,10,12] (max-heap).','Append 25 at index 6. Compare with parent at index 2 (18): swap.','Compare the new index 2 with index 0 (20): swap. Heap becomes [25,15,20,8,10,12,18].','Extract 25, replace with last 18, shrink and swap with larger child 20. New heap [20,15,18,8,10,12].'],
 diagram:graph('Heap after inserting 25',[['r','25',160,25],['l','15',80,80],['rr','20',240,80],['a','8',30,150],['b','10',120,150],['c','12',200,150],['d','18',290,150]],[['r','l'],['r','rr'],['l','a'],['l','b'],['rr','c'],['rr','d']]),
 trace:trace(['Step','Array heap','Moving key'],[['initial','20,15,18,8,10,12','—'],['append','20,15,18,8,10,12,25','25 index 6'],['swap parent','20,15,25,8,10,12,18','25 index 2'],['swap root','25,15,20,8,10,12,18','25 index 0'],['extract replace','18,15,20,8,10,12','18 index 0'],['sift down','20,15,18,8,10,12','18 index 2']]),
 code:code(`#include <stdio.h>
void swap(int *p,int *q){int t=*p;*p=*q;*q=t;}
void down(int a[],int n,int i){
    for(;;){
        int l=2*i+1,r=l+1,b=i;
        if(l<n && a[l]>a[b]) b=l;
        if(r<n && a[r]>a[b]) b=r;
        if(b==i) return;
        swap(&a[i],&a[b]);i=b;
    }
}
int main(void){
    int a[7]={20,15,18,8,10,12};
    int n=6,i=n;a[n++]=25;
    while(i>0 && a[i]>a[(i-1)/2]){
        int p=(i-1)/2;swap(&a[i],&a[p]);i=p;
    }
    printf("%d\\n",a[0]);
    a[0]=a[--n];down(a,n,0);
    for(i=0;i<n;++i)printf("%d%s",a[i],i+1==n?"\\n":" ");
    return 0;
}`,'25\n20 15 18 8 10 12\n'),
 complexity:'Root query Θ(1), insert/extract O(log n) (worst case Θ(log n)); Θ(1) auxiliary space for iterative sift operations.',
 exam:exam('NAT-style','For a zero-based heap with 29 nodes, how many nodes have at least one child?',['An internal index i satisfies 2i+1<29.','So i≤13, from 0 to 13 inclusive.','There are 14 internal nodes, equivalently floor(29/2).'],'14','The root has index 0, and one child is enough to be internal.'),
 practice:[['Is [8,6,7,4,5] a max-heap?','Yes: every parent is at least its children.'],['Does searching for an arbitrary value in a heap always take O(log n) time?','No. Heap order does not supply a unique search path; worst case Θ(n).']]
},
{
 title:'Linear-time heap construction and heapsort connection',
 explanation:[
 'Building a heap by repeatedly appending and sifting up requires at most O(n log n) time. Bottom-up build instead starts from the last internal node and calls sift-down at each earlier internal node. Every subtree rooted at a child has already been heapified when its parent is processed.',
 'Although a single sift-down can cost O(log n), most nodes are near the bottom. There are roughly n/2 leaves needing no repair, roughly n/4 height-one nodes, n/8 height-two nodes, and so on. Summing work n × Σ_{j≥1} j/2^{j+1} yields O(n). Together with the linear input inspection lower bound, bottom-up construction is Θ(n).',
 'Heapsort uses a max-heap, repeatedly swaps the root into the last live position, shrinks the logical heap and repairs the root. Its sorted suffix is excluded from future sifts. Construction is Θ(n), and worst-case sorting is Θ(n log n), in-place with iterative repair, but it is not stable in general because equal keys can change relative order during long swaps.'
 ],
 steps:['Build from [3,1,6,5,2,4]. Last internal node index floor(6/2)−1=2.','Sift index 2 (6) against child 4: no change.','Sift index 1 (1) against 5 and 2: swap with 5.','Sift index 0 (3) against 5 and 6: swap with 6, then swap 3 with child 4. Heap is [6,5,4,1,2,3].'],
 diagram:flow('Bottom-up heap construction','[3,1,6,5,2,4]','down(2): unchanged','down(1): [3,5,6,1,2,4]','down(0): [6,5,3,1,2,4]','Finish sift: [6,5,4,1,2,3]'),
 trace:trace(['Processed index','Array after repair'],[[2,'3,1,6,5,2,4'],[1,'3,5,6,1,2,4'],[0,'6,5,4,1,2,3']]),
 code:code(`#include <stdio.h>
void sift(int a[],int n,int i){
    while(2*i+1<n){
        int j=2*i+1;
        if(j+1<n && a[j+1]>a[j]) ++j;
        if(a[i]>=a[j]) return;
        int t=a[i];a[i]=a[j];a[j]=t;i=j;
    }
}
int main(void){
    int a[]={3,1,6,5,2,4},n=6;
    for(int i=n/2-1;i>=0;--i) sift(a,n,i);
    for(int i=0;i<n;++i) printf("%d%s",a[i],i+1==n?"\\n":" ");
    for(int end=n-1;end>0;--end){
        int t=a[0];a[0]=a[end];a[end]=t;sift(a,end,0);
    }
    for(int i=0;i<n;++i) printf("%d%s",a[i],i+1==n?"\\n":" ");
    return 0;
}`,'6 5 4 1 2 3\n1 2 3 4 5 6\n'),
 complexity:'Bottom-up build Θ(n); heapsort worst-case Θ(n log n) time; Θ(1) auxiliary space using iterative repair.',
 exam:exam('MCQ-style','Worst-case time of bottom-up binary heap construction for n array elements is A. Θ(log n) B. Θ(n log n) C. Θ(n) D. Θ(n²).',['Begin with the last internal node and repair parents in reverse order.','Count work by height: many nodes at height 1 cost at most one swap, exponentially fewer nodes have larger height.','The geometric weighted sum is linear in n.'],'C. Θ(n)','Multiplying n by maximal height gives a loose upper bound, not the tight bound.'),
 practice:[['How many leaves are in a complete binary heap with n=12?','12−floor(12/2)=6.'],['Why must the sorted suffix be excluded in heapsort?','Those values are final; sifting through them would destroy the sorted output.']]
}
],['heap']),
lesson('graphs/graphs','Graph data structures','Build and compare graph representations, derive degree relationships and identify connectivity.',['Arrays and linked lists','Sets and trees'],[
{
 title:'Vertices, edges, degrees, paths and representations',
 explanation:[
 'A graph G=(V,E) represents entities as vertices and pairwise relationships as edges. Undirected edges have no orientation; directed edges (arcs) have a source and destination. A weighted graph assigns a cost, length or other numerical label to each edge. A simple undirected graph has neither loops nor parallel edges.',
 'An undirected graph’s degree is the number of incident edges (a loop counts twice if loops are allowed). Every undirected edge contributes two to the total degree, hence sum of degrees = 2|E|. For directed graphs the sum of indegrees and the sum of outdegrees each equals |E|. The maximum simple undirected edge count is n(n−1)/2; for simple directed graphs with no loops it is n(n−1).',
 'An adjacency matrix is an n×n table where a[u][v] indicates an edge. It is symmetric for an undirected graph and permits constant-time membership tests, but scanning all neighbors costs Θ(n). An adjacency list stores neighbors per vertex, using Θ(n+m) entries for directed graphs (two adjacency entries per undirected edge). Scanning neighbors costs Θ(degree); testing a specific edge by a linear search depends on the list length. With weighted graphs, distinguish absence from zero weight.'
 ],
 steps:['Create the undirected graph with edges 0–1, 0–2, 1–3, 2–3.','For each edge u–v set both a[u][v] and a[v][u] to 1.','Scan each row and sum its entries to obtain each degree.','The degree sequence is 2,2,2,2. The degree sum 8 equals twice the four edge count.'],
 diagram:graph('A four-vertex undirected cycle',[['a','0',160,22],['b','1',65,95],['c','2',255,95],['d','3',160,165]],[['a','b'],['a','c'],['b','d'],['c','d']]),
 trace:trace(['Vertex','Adjacency matrix row','Neighbor list','Degree'],[[0,'0 1 1 0','1,2',2],[1,'1 0 0 1','0,3',2],[2,'1 0 0 1','0,3',2],[3,'0 1 1 0','1,2',2]]),
 code:code(`#include <stdio.h>
int main(void){
    int a[4][4]={{0}};
    const int edges[4][2]={{0,1},{0,2},{1,3},{2,3}};
    for(int k=0;k<4;++k){
        int u=edges[k][0],v=edges[k][1];
        a[u][v]=1;a[v][u]=1;
    }
    int total=0;
    for(int i=0;i<4;++i){
        int degree=0;
        for(int j=0;j<4;++j) degree+=a[i][j];
        total+=degree;
        printf("%d%s",degree,i==3?"\\n":" ");
    }
    printf("%d\\n",total/2);
    return 0;
}`,'2 2 2 2\n4\n'),
 complexity:'Matrix storage Θ(V²); scan Θ(V²) for every vertex degree. Adjacency-list storage Θ(V+E), enumerate all adjacency entries in Θ(V+E).',
 exam:exam('NAT-style','A simple undirected graph on 8 vertices has degree sequence 3,3,2,2,2,2,1,1. How many edges?',['Add all degrees: 3+3+2+2+2+2+1+1=16.','Each undirected edge contributes 1 to each endpoint, total 2.','Edge count = 16/2=8.'],'8','The degree sum double-counts undirected edges, unlike sum of directed outdegrees.'),
 practice:[['What is maximum undirected simple edge count for 6 vertices?','6×5/2=15.'],['For sparse graph with m=O(n), which representation consumes asymptotically less memory?','Adjacency list Θ(n+m)=Θ(n) rather than Θ(n²).']]
},
{
 title:'Graph reachability, traversal foundation and components',
 explanation:[
 'A walk is a sequence of incident edges; a path in the usual simple-path sense has distinct vertices. Two vertices in an undirected graph are connected if a path exists between them. A connected component is a maximal set of mutually reachable vertices. In a directed graph, reaching v from u need not imply the reverse; strongly connected components require mutual directed reachability.',
 'Depth-first search (DFS) explores one branch until it can no longer proceed before returning to other neighbors. Breadth-first search (BFS) explores by layers using FIFO. Both maintain visited information because cycles and shared neighbors would otherwise cause repeat processing. The CS Algorithms subject expands traversals and shortest paths with more analysis.',
 'To count components of an undirected graph, scan all vertices. Whenever an unvisited vertex is found, start a traversal and mark its entire reachable component. Each start counts one component. Every vertex is visited once across all starts, including isolated vertices, which constitute single-vertex components.'
 ],
 steps:['Graph edges 0–1, 1–2, 3–4 and isolated vertex 5.','Start DFS at vertex 0; visit 0,1,2. Count 1.','Skip already visited vertices; start at 3 and visit 3,4. Count 2.','Start at isolated vertex 5, count 3. All vertices marked.'],
 diagram:graph('Three undirected connected components',[['a','0',35,50],['b','1',110,50],['c','2',185,50],['d','3',35,135],['e','4',110,135],['f','5',270,135]],[['a','b'],['b','c'],['d','e']]),
 trace:trace(['Start','Visited new vertices','Components'],[[0,'0,1,2',1],[3,'3,4',2],[5,'5',3]]),
 code:code(`#include <stdio.h>
#define N 6
void dfs(int a[N][N],int seen[],int u){
    seen[u]=1;
    for(int v=0;v<N;++v)
        if(a[u][v] && !seen[v]) dfs(a,seen,v);
}
int main(void){
    int a[N][N]={{0}},seen[N]={0},components=0;
    a[0][1]=a[1][0]=1;
    a[1][2]=a[2][1]=1;
    a[3][4]=a[4][3]=1;
    for(int u=0;u<N;++u)
        if(!seen[u]){++components;dfs(a,seen,u);}
    printf("%d\\n",components);
    return 0;
}`,'3\n'),
 complexity:'With matrix, Θ(V²) time; with adjacency lists, Θ(V+E) time. Θ(V) extra visited/stack space, in addition to graph storage.',
 exam:exam('MSQ-style','Which statements are always true of an undirected graph? A. Each isolated vertex is a connected component. B. One DFS start visits exactly its connected component. C. A cycle prevents DFS from terminating even if vertices are marked before recursion. D. A connected tree with n vertices has n−1 edges.',['A follows from maximal mutual reachability.','B holds by reachability and the traversal invariant.','C is false: marking prevents recursive revisits.','D follows from the connected acyclic tree property.'],'A, B, D','The analogous count for directed strong components cannot be computed with arbitrary directed DFS starts alone.'),
 practice:[['Graph has 7 isolated vertices. How many components?','7.'],['A graph is connected with a traversal that starts at one vertex and visits every vertex. Does that prove an undirected graph has no cycle?','No; connectedness and acyclicity are independent properties.']]
}
],['bfs','dfs'])
];
})();
