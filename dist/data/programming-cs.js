// Original teaching examples. GATE 2027 CS Section 4.
// C programs are standalone C17; examples deliberately avoid undefined behavior.
(() => {
const syllabus = 'GATE 2027 CS syllabus, Section 4 (Programming and Data Structures). ';
const lang = syllabus + 'Uploaded C The Complete Reference (Schildt, fourth edition; title checked), K&R suggested background (not page-verified); C language reference (suggested; not checked in this audit): https://en.cppreference.com/c/language.html and https://en.cppreference.com/c/language/behavior.html.';
const ds = syllabus + 'Uploaded Weiss, Data Structures and Algorithm Analysis in C (contents checked: chapters 3–4, 6, 9; individual source pages not verified); suggested MIT OCW 6.006: https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/.';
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
 "To split 17 items equally among five people, separate the complete shares, leftovers and average. C must decide which kind of number each operation produces before storing it. Think of a typed object as a labelled box: the type controls what can fit inside, not just the label.",
 'A C source file describes operations on typed objects. Translation turns source into executable instructions; main is the entry point for this hosted demonstration. A declaration such as int count = 5 reserves an object and initializes its value. A type determines the representable values, arithmetic semantics and operations that may be applied to the object.',
 'An integer can represent whole numbers, double approximates real-valued quantities with finite precision, and char represents an integer character code. The C17 standard does not require int to have four bytes, and char may be signed or unsigned. Use sizeof for actual storage in bytes and limits.h for integer range. One C byte contains CHAR_BIT bits.',
 'Arithmetic on integers truncates division toward zero, whereas conversion to double before division produces a floating-point result. printf format and argument types must match (for example %d for int and %f for double). scanf requires the address of a suitably typed variable, and its return value reports successful conversions.'
 ],
 steps:['Assign 17 to total and 5 to count. These integers are representable on every conforming implementation.','Integer division discards the fractional part; remainder is what must be added to divisor × quotient to recover the dividend.','Convert total to double before dividing; the divisor is converted for the floating-point calculation.','Print quotient, remainder and average using matching format specifiers.'],
 diagram:graph("Three independent expressions from the same typed inputs; none consumes another result.",[["input", "17 and 5", 160, 25], ["q", "quotient 3", 48, 135], ["r", "remainder 2", 160, 135], ["avg", "average 3.4", 272, 135]],[["input", "q"], ["input", "r"], ["input", "avg"]],true),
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
 formulas:[{"expression":"a = q × b + r; q = trunc(a/b)","meaning":"a,b are integers, b ≠ 0, and the mathematical quotient must fit the result type. q is the integer quotient toward zero and r is the remainder; |r| < |b|. The remainder has the dividend's sign unless zero."},{"expression":"average = (double)total / count","meaning":"Cast before division to select floating-point arithmetic; count must be nonzero. The result may be rounded because double has finite precision."}],
 complexity:'For these fixed-size scalar operations, time and auxiliary space are Θ(1) under the usual machine model.',
 exam:exam('NAT-style','For int a = -17, b = 5, what is the value of a % b in C17?',['The quotient truncates toward zero: -17/5 = -3.','The division identity is a = (a/b)×b + a%b when the quotient is representable.','Substitute -17 = (-3)×5 + r, so r = -2.'],'-2','Do not apply floor division from Python to negative C integers.'),
 practice:[['What is the value stored in double d = 9 / 4?','2.0: the division occurs between two ints before assignment.'],['Should scanf("%d", x) read an int into x?','No. Use scanf("%d", &x) and check that exactly one conversion succeeded.'],["Compute the integer quotient of −23/4 and then the remainder; also predict (double)−23/4.", "-5 is the quotient (toward zero); remainder −3 because −23 = (−5)×4−3. The floating-point quotient is −5.75. Casting after division would instead give −5.0."]]
},
{
 title:'Operators, precedence, conversions and undefined behavior',
 explanation:[
 "An expression is a recipe for combining values. Parentheses determine the recipe's grouping; they do not force every ingredient to be evaluated first. A guard is like a locked door: test the key before attempting to go through it. This distinction is particularly important for pointers and division.",
 'Precedence specifies grouping, not the order in which subexpressions are executed. Multiplication binds more tightly than addition, comparisons bind more tightly than logical AND, and parentheses make intended grouping clear. Associativity resolves grouping between operators at the same level. Assignment groups right to left. For pointer expressions, *p++ means *(p++), while (*p)++ changes the pointed-to value.',
 'C performs integer promotions and usual arithmetic conversions. For example unsigned arithmetic is modular (one beyond UINT_MAX wraps to zero); signed overflow is undefined, not portable wraparound. Bitwise &, |, ^, ~ and shifts operate on bits; logical && and || test truth and return 0 or 1. Use unsigned operands for deliberate bit manipulation and a shift count strictly smaller than the promoted operand width.',
 'Short-circuit operators sequence the left operand first and may skip the right. The standard does not prescribe a left-to-right order for function arguments. If two unsequenced operations modify the same scalar, or one modifies it while another reads it, there is undefined behavior. Do not run an expression with undefined behavior to infer a correct answer: the examiner may expect “undefined”, not a particular integer.'
 ],
 steps:['Compute (2 + 3 * 4) by grouping 3 * 4 first.','Mask 13 (1101₂) using unsigned 6 (0110₂): AND keeps the positions set in both; XOR keeps positions where they differ.','Evaluate n != 0 before 12/n in a logical AND; because n is zero, division is skipped.','Increment x in separate full expressions; each completes before the next begins.'],
 diagram:graph("False guard skips division completely. True guard evaluates the second operand, then returns 0 or 1.",[["guard", "n ≠ 0?", 160, 22], ["zero", "false: 0", 65, 90], ["divide", "true: 12/n", 250, 90], ["result", "compare → 0/1", 250, 165]],[["guard", "zero"], ["guard", "divide"], ["divide", "result"]],true),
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
 formulas:[{"expression":"x && y → 0 if x is zero; otherwise (y != 0)","meaning":"In C17 both operands must be scalar; the right operand is not evaluated when x is zero. The result is an int 0 or 1."},{"expression":"unsigned result ≡ mathematical result (mod UINT_MAX+1)","meaning":"This modulo is a mathematical modulus for unsigned int arithmetic (after promotions), not a C expression that should be computed in unsigned int. It does not apply to signed overflow."}],
 complexity:'Fixed number of operators: Θ(1) time and auxiliary space.',
 exam:exam('MSQ-style','Select every guaranteed C17 statement: A. (0 && 1/0) has value 0. B. i = i++ + 1 always increments once. C. UINT_MAX + 1u equals 0u. D. Ordinary function arguments evaluate left to right.',['&& skips its right operand when the left is false: A true.','B has an unsequenced modification of i relative to another modification; no specified outcome.','Unsigned int arithmetic is modulo UINT_MAX + 1: C true.','Function argument evaluation order is not fixed: D false.'],'A, C','Do not confuse precedence with sequencing. A compiler warning is neither required nor proof of a portable output.'),
 practice:[['For unsigned a = 10, what is a & 1u?','0: low bit clear, so a is even.'],['If int i = 2, is printf("%d %d", i, i++) portable?','No. The modification and other read are unsequenced in C17.'],["Change n to 3. What is the value of n != 0 && 12/n > 2, and why is evaluating the right side now safe?", "1. The first condition is true, so evaluate integer 12/3 = 4. Since 4 > 2, the result is true; division by zero is impossible in this branch."]]
},
{
 title:'Conditions, loops and loop invariants',
 explanation:[
 "A loop saves us from writing the same statement many times. Imagine a staircase: row i contains i tiles, so the first five rows contain 0, 1, 2, 3 and 4 tiles. Before entering a row, your running total should equal the sum of all earlier rows; that is the invariant. In the sample, count first reaches 1 at i=1,j=0, then reaches 2 and 3 at i=2,j=0 and 1. The outer trace groups complete inner iterations.",
 'A conditional chooses a path. In C, zero is false and a nonzero scalar value is true. A while checks its condition before each body; do-while executes the body at least once; for executes initialization once, tests before each iteration, and runs its update after the body. continue moves to the update in a for loop; break exits the nearest loop or switch.',
 'To understand nested loops, count actual body executions. If the inner loop limit depends on the outer counter, add its lengths rather than multiplying two blindly. Use a loop invariant: a property true at the start of each iteration, maintained by the body, which guarantees the desired result when the loop ends.',
 'For a grid of pairs (i,j) with 0 ≤ j < i < n, the first row has zero pairs, then one, two and so on. The total is n(n−1)/2. This triangular loop illustrates why nested loops may still have a nonrectangular operation count.'
 ],
 steps:['Initialize count to zero.','At outer iteration i, the inner loop enumerates exactly i values j=0 to i−1.','After each outer iteration count increases by i; invariant: before outer iteration i, count = i(i−1)/2.','When i reaches n, the count equals n(n−1)/2.'],
 diagram:graph("Nested loop paths: outer true→initialize j=0 and enter inner test; outer false→print; inner false→i++; body increments j then rechecks inner condition; i++ returns to outer test.",[["init", "init i=0", 160, 8], ["outer", "i<n?", 160, 52], ["finish", "false: print", 55, 52], ["inner", "j<i?", 160, 100], ["body", "count++, j++", 264, 147], ["advance", "i++", 55, 147]],[["init", "outer"], ["outer", "finish"], ["outer", "inner"], ["inner", "body"], ["body", "inner"], ["inner", "advance"], ["advance", "outer"]],true),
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
 formulas:[{"expression":"Σ(i=0…n−1) i = n(n−1)/2","meaning":"n is a nonnegative integer loop bound; the inner body runs i times for outer index i. Pair first and last terms to derive this count. The mathematical count may exceed the range of int for large n."}],
 complexity:'Θ(n²) body executions for growing n; Θ(1) auxiliary space.',
 exam:exam('NAT-style','How many times does count++ execute in for (i=1; i<=8; i*=2) for (j=0; j<i; j++) count++;?',['Outer values are 1, 2, 4 and 8.','The corresponding inner iteration counts equal 1, 2, 4 and 8.','Sum the geometric series: 1+2+4+8=15.'],'15','The number of outer iterations times the largest inner count is an upper bound, not the exact result.'),
 practice:[['How many body executions for for(i=0;i<6;i+=2)?','3, for i = 0, 2, 4.'],['When does a while body execute zero times?','When its condition is false on the very first check.'],["Replace n=5 with n=6 in the nested-loop example; what is count, and what is the last outer-loop contribution?", "15. The inner counts are 0,1,2,3,4,5; add these to obtain 15. The last outer iteration adds 5. An extra condition check ends the loop and does not increment count."]]
},
{
 title:'Functions, argument passing, scope and lifetime',
 explanation:[
 "A function lets us give a named operation a small input instead of duplicating code. Passing an integer is like sending a photocopy of a form; sending its address is like telling someone where the original is filed. Both arguments are copied, but only the address gives access to the original.",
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
    int first = ticket();
    int second = ticket();
    printf("%d %d %d\\n", n, first, second);
    return 0;
}`,'10\n11 1 2\n'),
 formulas:[{"expression":"p = &n; *p names n","meaning":"p must contain the address of a live compatible object. Copying *p reads its value; assigning *p changes that object."},{"expression":"static count after k calls = k","meaning":"For the ticket example, count starts at zero and increments once per separately sequenced call. Valid only while k fits int."}],
 complexity:'Each function uses Θ(1) time and auxiliary space. The static count occupies one persistent object.',
 exam:exam('MCQ-style','A function int f(void){ static int x=4; x+=2; return x; } is called twice in separate statements. Its return values are A. 6,6 B. 6,8 C. 4,6 D. unspecified.',['x is a block-scoped static object.','It starts at 4 before the first call; adding 2 gives 6.','The second call uses the retained 6 and adds 2 again.'],'B. 6, 8','Block scope does not imply automatic storage duration.'),
 practice:[['Can a function change an int in main if it only receives a copy of that int?','No. It needs the address or must return the new value.'],['Why is returning &x unsafe if x is an automatic local int?','The object ceases to exist after the function exits; dereferencing the returned pointer does not access a live object.'],["Start with n=10, call bump_copy(n) twice, then bump_object(&n) twice, then ticket twice. What is caller n, and what are the tickets?", "12. The first two calls change only their own copies; the next two change caller n from 10 to 11 to 12. The static count separately returns 1 and 2."]]
},
{
 title:'Pointers, arrays and strings: object identity and address arithmetic',
 explanation:[
 "We need pointers to refer to existing objects without copying them. Imagine numbered lockers with equal-width compartments: a pointer is the number for one compartment, and adding one moves to the next compartment, not the next byte. A null pointer is not a usable locker number.",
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
 formulas:[{"expression":"address(a[i]) = B + i × w","meaning":"B is the first element's conceptual byte address, w = sizeof element in C bytes, i must be within the array to dereference. Actual pointer arithmetic is defined in elements, not by converting addresses to integers."},{"expression":"capacity ≥ strlen(s)+1","meaning":"For a valid null-terminated character array s, capacity and length are measured in char elements. Leave one slot for the terminator; do not call strlen on an unterminated array."}],
 complexity:'Indexing is Θ(1); strlen may scan Θ(n) characters. Auxiliary space is Θ(1).',
 exam:exam('NAT-style','Assume int occupies 4 bytes and a starts at byte address 1000. In int a[5]; int *p=a+2;, what is the address of p+2?',['a+2 points to index 2: 1000+2×4 = 1008.','p+2 means two more int elements, not two bytes.','The resulting address is that of a[4], 1000+4×4=1016.'],'1016','Do not add byte offsets directly to an int pointer.'),
 practice:[['char s[8]="abc"; what is strlen(s)?','3; there is a terminator at index 3.'],['Is a[5] readable when int a[5] is declared?','No. Valid indices are 0 to 4. A pointer a+5 may be formed, not dereferenced.'],["Assume int is four bytes and a begins at address 200. If p=a+2, what byte address is p+1? If a has three elements, may you read it?", "212 bytes: index 2+1=3, so 200+3×4. With only three elements this is one past the end: it may be formed but must not be dereferenced."]]
},
{
 title:'Structures, unions and representation',
 explanation:[
 "A structure keeps related values together, such as a student's number and score. It is like a folder with separate labelled pockets. A union is instead one shared pocket with different interpretations. Distinguish copying a folder from duplicating an item referred to by a pointer inside it.",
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
 formulas:[{"expression":"q->member ≡ (*q).member","meaning":"q must point to a live object of the correct struct or union type. Structure assignment copies member values (a pointer member copies its address)."},{"expression":"sizeof(struct S) ≥ sum of non-bit-field member sizes","meaning":"For ordinary non-overlapping, non-flexible members, padding can add bytes between or after fields. Do not predict a specific size without alignment assumptions."}],
 complexity:'For a fixed record type, copy and field access are Θ(1). For larger records modeled by size s, copying uses Θ(s) time.',
 exam:exam('MSQ-style','Which are true? A. A struct may have a pointer to its own type. B. sizeof a struct must equal the sum of member sizes. C. Assignment of a struct with a pointer member copies that pointer value. D. Union members necessarily occupy disjoint storage.',['A is allowed because pointer size is finite.','B ignores alignment padding.','C follows value assignment; both pointers can designate the same object.','D is false because union members overlap in storage.'],'A, C','Do not confuse a shallow copy with copying dynamically allocated objects.'),
 practice:[['What does p->next denote for a pointer p to a struct node?','The next member of the object that p points to.'],['Can struct Node contain a member struct Node self directly?','No. A pointer struct Node *next is legal instead.'],["A struct contains int x=9 and an int *p pointing to a live integer initially 4. Copy the struct and add 4 to the copy’s x, then assign *copy.p=8. What is copy.x after the updates? Explain both original fields and whether the old pointed-to value survives.", "13 in copy.x (9+4). The original x remains 9, and both pointer members still point to the same integer, now 8. Copying the pointer did not create another integer."]]
},
{
 title:'Dynamic allocation and safe ownership',
 explanation:[
 "When the number of records is not known until the program runs, allocate space only when needed. Think of renting a storage unit: check that you received a unit, keep its identifier while using it, then release it once. Holding an old identifier is not permission to enter after release.",
 'Use malloc when the needed storage must outlive a local block or its extent is chosen at run time. The returned pointer is null if allocation fails. Storage produced by malloc is not initialized; write valid values before reading it. calloc zeroes the allocated bytes. Both allocate storage whose lifetime lasts until deallocation.',
 'free releases allocated storage. The pointer variable still exists, but it must no longer be used to access the freed object. Do not double-free or free pointers into the middle of a block. A memory leak occurs when allocated storage is no longer reachable and was not freed. Define which owner must free the object before coding.',
 'realloc may move the allocation and preserve the portion that fits. For a positive new size, preserve the original pointer until realloc succeeds; on failure the original is still valid. Compute size carefully in general: before count * sizeof *p, ensure count does not exceed SIZE_MAX / sizeof *p. The small fixed allocation below avoids size overflow.'
 ],
 steps:['Allocate space for four int objects using sizeof *a.','Check for a null pointer before dereference.','Initialize each element and total the entries.','Free the block exactly once; no accesses follow free.'],
 diagram:graph("Allocation failure exits; only successful allocation can be initialized, used and freed.",[["alloc", "malloc", 160, 20], ["check", "p == NULL?", 160, 70], ["fail", "yes: return 1", 60, 135], ["init", "no: initialize", 260, 135], ["free", "free once", 260, 190]],[["alloc", "check"], ["check", "fail"], ["check", "init"], ["init", "free"]],true),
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
 formulas:[{"expression":"bytes = count × sizeof *p","meaning":"count is number of objects; sizeof *p is bytes per object. For size_t multiplication guard count ≤ SIZE_MAX / sizeof *p before computing bytes. Use positive count for this exercise."}],
 complexity:'Initializing and summing n allocated integers requires Θ(n) time and Θ(n) allocated storage, plus Θ(1) scalar state.',
 exam:exam('MSQ-style','Select safe statements about successful malloc of space for 10 int values. A. All values initially equal zero. B. free(p) ends the allocation lifetime. C. p[9] may be assigned if p is the returned pointer. D. free(p+1) is safe.',['malloc does not initialize the bytes, so A is false.','free(p) releases the allocation, so B is true.','p[9] is within space for 10 int values; C is true.','free must receive a suitable allocation pointer (or NULL), so D is false.'],'B, C','A non-null pointer may be dangling after free; not every non-null pointer is valid to dereference.'),
 practice:[['What should be tested before using malloc’s result?','Whether the result equals NULL.'],['Why assign realloc’s return to a temporary pointer first?','A failure must not overwrite the only pointer to the original allocated block.'],["If sizeof(int)=4 and six ints are needed, how many bytes should malloc request? What should happen before and after using the memory?", "24 bytes. Request 6×4; check the returned pointer, initialize before reading, and free the successful allocation once when done. Do not access through stale aliases afterwards."]]
}
],['bits','swapstruct','predict'],lang),
lesson('recursion/recursion','Recursion and call-stack reasoning','Trace calls and returns, establish termination and count executable work and maximum depth.',['Function arguments and local variables','Loops'],[
{
 title:'Base case, progress and stack frames',
 explanation:[
 "A factorial asks for a product of successively smaller numbers. Instead of memorizing recursion, imagine one person asking the next person for a smaller product; every waiting person remembers their multiplier until the answer comes back. At the bottom nobody needs to ask again.",
 'A recursive function calls itself directly or indirectly on a smaller instance. The base case handles an input requiring no smaller call. Every other case must move toward the base case. For nonnegative factorial, n! = n × (n−1)! and 0!=1. This is both a mathematical recurrence and an executable recipe.',
 'A call records its own parameter and local state. In factorial(4), the caller must remember 4 while factorial(3) is computed, and so on. The stack grows as the recursion descends; after the base return, pending multiplications execute in reverse call order. A returned value travels to its caller, not directly to main.',
 'To reason about correctness, assume the recursive answer works for a smaller input. The base case is correct, and multiplying the correct smaller answer by n produces the required answer. This is induction. Check the input domain and overflow: factorial grows rapidly. The sample is restricted to small nonnegative n to fit every conforming unsigned long.'
 ],
 steps:['Call factorial(4), then 3, 2, 1 and 0; each argument decreases.','At n=0 return 1 without another call.','Return to n=1 and multiply by 1, then return 2, 6 and 24.','Observe that 5 function frames (including base case) were simultaneously active.'],
 diagram:flow('The call stack descends with smaller n, then unwinds','fact(4): waiting for fact(3)','fact(3): waiting for fact(2)','fact(2): waiting for fact(1)','fact(1): waiting for fact(0)','fact(0): returns 1; unwind → 24'),
 trace:trace(['Event','Frame n','Return / pending work'],[['call',4,'4 × ?'],['call',3,'3 × ?'],['call',2,'2 × ?'],['call',1,'1 × ?'],['call',0,'base'],['return',0,1],['return',1,1],['return',2,2],['return',3,6],['return',4,24]]),
 code:code(`#include <stdio.h>
unsigned long fact(unsigned n) {
    if (n == 0) return 1;
    return n * fact(n - 1);
}
int main(void) {
    printf("%lu\\n", fact(4));
    return 0;
}`,'24\n'),
 formulas:[{"expression":"F(0)=1; F(n)=n F(n−1)","meaning":"n is a nonnegative integer, F(n)=n!, and every intermediate product must fit the chosen unsigned type to represent the mathematical result. Base case and induction justify the recurrence."},{"expression":"active frames = n+1","meaning":"For this recursive implementation with base n=0 and no assumed tail-call optimization, one frame for each n,n−1,…,0; includes the base frame."}],
 complexity:'T(n)=T(n−1)+Θ(1)=Θ(n), maximum depth n+1 and auxiliary stack Θ(n) without assumed tail-call optimization.',
 exam:exam('NAT-style','For int f(int n){if(n==0)return 0; return n+f(n-1);} how many invocations of f occur when evaluating f(6), including the first call and base case?',['Arguments descend 6,5,4,3,2,1,0.','Every non-base call makes exactly one recursive call.','The count is 7 including f(0).'],'7','Frame count includes base case, unlike count of recursive-call statements executed (6).'),
 practice:[['What if the base case is missing?','Recursion may continue until resource exhaustion, or overflow or other invalid behavior occurs.'],['For factorial(5), what value returns from the frame n=3?','6, regardless of the larger call waiting for it.'],["Compute fact(5) and the maximum number of active calls, including fact(0).", "120. Calls descend 5,4,3,2,1,0 (6 frames). Return values unwind 1,1,2,6,24,120; each is multiplied only on return."]]
},
{
 title:'Branching recursion and recursive execution order',
 explanation:[
 "Sometimes solving one smaller problem is not enough. Moving a tower requires temporarily moving a smaller tower away and then putting it back over the largest disk. The recursion tree counts all calls; the active stack is only the current path, just like a bookmark tracing one route through a family tree.",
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
 formulas:[{"expression":"M(n) = 2 M(n−1)+1 = 2ⁿ−1","meaning":"M(0)=0; n≥0 disks. Two subproblems plus one move. Expanding gives 1+2+…+2ⁿ⁻¹; each move transfers one disk."},{"expression":"C(n)=2 C(n−1)+1 = 2ⁿ⁺¹−1","meaning":"C(0)=1 counts the base invocation, unlike moves. Maximum simultaneous calls n+1 in this sequential implementation."}],
 complexity:'Θ(2ⁿ) time and Θ(n) maximum recursive stack space, excluding the streamed output.',
 exam:exam('NAT-style','For the Hanoi function above with base n=0, how many total invocations occur when n=4?',['The call-count recurrence is C(n)=1+2C(n−1), with C(0)=1.','C(1)=3, C(2)=7, C(3)=15.','C(4)=31 (including 16 base calls).'],'31','Moves are 15, not the number of function invocations.'),
 practice:[['How many moves for five disks?','31 moves. Each level doubles the moves for the smaller tower and adds one largest-disk move: M(5)=2M(4)+1=2×15+1.'],['What is the maximum number of active hanoi frames for n=4?','5 (parameters 4 down to 0).'],["For four disks, how many moves are printed and how many function invocations occur?", "15 moves: 2×7+1. Calls include leaves, so 2⁵−1=31 invocations; the maximum active stack is 5. Do not confuse moves with calls."]]
}
],['factorial','calltree','hanoi']),
lesson('arrays/arrays','Arrays and array algorithms','Model contiguous memory, index calculations, update costs and two-dimensional arrays.',['C indexing and pointers','Loop invariants'],[
{
 title:'Contiguous storage, insertion, deletion and prefix sums',
 explanation:[
 "An array is useful when each position has a number and same-size storage. Imagine shifting books on a shelf to open a space: push the rightmost book first so none disappear. Prefix sums are like keeping running totals on receipts, so two totals can answer a range query.",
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
 formulas:[{"expression":"address(a[i]) = B+i w","meaning":"B conceptual byte address, i zero-based index and w bytes per element. Valid read when 0≤i<len."},{"expression":"insertion shifts = len−k","meaning":"For 0≤k≤len and len<capacity, shift in descending order; deleting existing k shifts len−k−1 values."},{"expression":"sum(a[L…R])=P[R+1]−P[L]","meaning":"P[0]=0, P[i+1]=P[i]+a[i], 0≤L≤R<len. Common prefixes cancel; choose integer type large enough for totals."}],
 complexity:'Insertion/deletion Θ(n−k), worst case Θ(n); prefix build Θ(n) time and Θ(n) extra space; query Θ(1).',
 exam:exam('NAT-style','A sequential array contains 14 items before insertion. Inserting at zero-based position 4 shifts how many existing items, assuming capacity is sufficient?',['Existing indices are 0…13.','Indices 4 through 13 must move to 5 through 14.','Number moved = 13−4+1=10.'],'10','Do not count the new element’s write as an existing-element shift.'),
 practice:[['For a=[2,−1,6], what is P?','[0,2,1,7]. Start at zero, add 2 to get 2, then add −1 to get 1, then add 6 to get 7.'],['What is the cost of deleting the first element while preserving order?','Θ(n), since n−1 remaining elements must move.'],["For a=[5,−2,7,4], find the sum from zero-based index 1 through 3 by building prefix totals.", "9. Prefix totals [0,5,3,10,14]; subtract P[1]=5 from P[4]=14. Direct check −2+7+4=9."]]
},
{
 title:'Matrices, row-major mapping and transposition',
 explanation:[
 "Matrices organize a rectangular grid, but memory is linear. Imagine storing every row of a seating chart end to end; to reach row i, skip i entire rows then j seats. Transposition is exchanging row and column labels, not reversing the whole array.",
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
 formulas:[{"expression":"address(a[i][j]) = B+(iC+j)w","meaning":"C number of columns, w element width in bytes, B first-element byte address. Zero-based i∈[0,R), j∈[0,C); C built-in contiguous array."},{"expression":"B_transpose[j][i]=A[i][j]","meaning":"A is R×C, destination is C×R. Each input coordinate maps once to an output coordinate."}],
 complexity:'Θ(RC) time, Θ(RC) destination storage; Θ(1) other auxiliary scalar space.',
 exam:exam('NAT-style','An int a[7][9] begins at byte address 1000 with int width 4. What is the address of a[3][5]?',['Each preceding row contributes 9 elements.','Element offset = 3×9+5=32.','Byte address = 1000+32×4 = 1128.'],'1128','C uses row-major storage and zero-based indexing.'),
 practice:[['What is the transpose shape of a 4×6 matrix?','6×4. The four original rows become four columns and the six original columns become six rows.'],['What is the one-based equivalent address formula given base of first element and C columns?','B+[(i−1)C+(j−1)]w.'],["Assume a contiguous 4×5 matrix starts at byte 500, and each element is two bytes. What address is a[2][3]? What is the transpose shape?", "526 bytes: skip 2×5+3=13 elements, then 13×2 bytes. Transpose is 5×4, and the element goes to [3][2]."]]
}
],['sum','prefix','transpose']),
lesson('stacks/stacks','Stacks: last in, first out','Implement the stack invariant, reason about valid push/pop sequences and use stacks for delimiter checking.',['Arrays','Functions and loops'],[
{
 title:'Stack ADT, array implementation and valid operation sequences',
 explanation:[
 "A stack solves tasks where the newest unfinished action must finish first. Think of plates: the most recently placed plate is the only one you can remove without disturbing the others. The array count is not the last valid index; it represents how many plates exist.",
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
 formulas:[{"expression":"top index = size−1; 0≤size≤capacity","meaning":"Top exists only if size>0. Push requires size<capacity; pop requires size>0. Both update the count by one."}],
 complexity:'Each push/pop/peek Θ(1) time, stack storage Θ(c) for fixed array capacity c.',
 exam:exam('MCQ-style','Input 1,2,3,4 must be pushed in that order; pops may interleave. Which output is impossible: A. 2,1,4,3 B. 4,3,2,1 C. 3,1,2,4 D. 1,2,3,4?',['A is possible: push 1,2; pop twice, push 3,4; pop twice.','B pushes all; D alternates push/pop.','For C, obtaining 3 requires pushing 1,2,3 first. After popping 3, 2 covers 1, so 1 cannot be next.'],'C','A stack never skips over its live top to remove an older item.'),
 practice:[['After pushing A, B and C, then popping twice, what is top?','A. The two pops remove C then B in last-in-first-out order; A is now the sole live entry and therefore the top.'],['What prevents push beyond the end of a fixed array?','Check size==capacity before writing.'],["Capacity 3; push 5, push 8, pop, push 9, push 2. What is the final size, top and order from bottom to top?", "3 items. Pop returns 8, leaving [5]. Push 9 then 2 gives [5,9,2], so top 2. A further push fails until something is popped."]]
},
{
 title:'Balanced delimiters and postfix expression evaluation',
 explanation:[
 "An expression evaluator needs to remember intermediate operands until a matching operator arrives. Imagine a desk where the last two numbers placed on top are used by the next operator. For subtraction, the most recent item is the right operand, not the left.",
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
 formulas:[{"expression":"operand: size ← size+1; binary operator: size ← size−1","meaning":"For a binary operator, require size≥2; pop right then left, push the result. A valid complete expression ends with size=1; delimiters use a different matching invariant."}],
 complexity:'Θ(m) time for m tokens, assuming fixed-width arithmetic, Θ(m) worst-case stack storage. The example only supports small single-digit operands and two binary operators.',
 exam:exam('NAT-style','Evaluate postfix tokens 9 2 3 * - 4 +.',['Push 9,2,3; multiplication pops 3 then 2 and pushes 6.','Subtraction pops 6 then 9, yielding 3.','Push 4; + combines 3 and 4.'],'7','Operands of subtraction and division must be popped right then left.'),
 practice:[['Is ([)] balanced?','No. When ) is read, the unmatched top is [, not (.'],['What is postfix for (A+B)*C?','A B + C *. First calculate A+B, leaving its result on the stack; then push C and multiply the two operands.'],["Evaluate postfix 8 2 - 3 * with a stack. Show its states.", "18. Push 8 then 2: [8,2]; subtract 8−2=6: [6]; push 3: [6,3]; multiply 6×3=18: [18]. One result remains."]]
}
],['stack']),
lesson('stacks/queues','Queues: first in, first out','Explain FIFO, implement wrap-around without wasting capacity, and distinguish circular queues from stacks.',['Arrays and modular arithmetic','Stacks'],[
{
 title:'Circular queue, front/rear invariants and wrap-around',
 explanation:[
 "A queue solves first-arrival-first-service tasks such as print jobs. Imagine a circular conveyor with numbered slots: removing a job frees a slot even when the next write index wraps back to zero. Logical order starts at front, not at physical location zero.",
 'A queue admits items at the rear and removes the oldest item at the front (FIFO). A useful analogy is jobs joining a service line. A linked queue can maintain head and tail pointers for constant-time insertion and removal; an array queue needs a way to reuse freed positions.',
 'A naive array queue that moves every remaining item left after a dequeue pays linear time. A circular buffer instead keeps a front index f and a count n. The next insertion is at (f+n) mod capacity. On removing the front, advance f=(f+1) mod capacity and decrease n. A zero count means empty, and count==capacity means full; using a count avoids the ambiguity of equal read/write positions.',
 'A deque adds insertion and removal at both ends. A priority queue removes the item of highest (or lowest) priority rather than the earliest insertion, and can be represented by a heap. BFS uses a FIFO queue so vertices discovered at equal unweighted distance are processed before the next layer.'
 ],
 steps:['Capacity 4: enqueue 8, 3, 6, 1; the physical array is full.','Dequeue twice to remove 8 and 3; front moves to 2.','Insert 4 and 9 at wrapped positions 0 and 1.','Read the live queue starting at front, wrapping as needed: 6,1,4,9.'],
 diagram:graph('Final physical ring after both enqueues: front=2, count=4. Arrows show the next physical index modulo 4. Logical order is 6,1,4,9, starting at slot 2.',[['slot0','0: 4',160,28],['slot1','1: 9',260,100],['slot2','2: 6',160,172],['slot3','3: 1',60,100]],[['slot0','slot1'],['slot1','slot2'],['slot2','slot3'],['slot3','slot0']],true),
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
 formulas:[{"expression":"enqueue index = (front+count) mod c","meaning":"c>0 capacity, 0≤front<c, 0≤count<c before enqueue. Modulo gives an index inside the array."},{"expression":"new front = (front+1) mod c","meaning":"On valid dequeue count>0; decrease count afterwards. A count-based implementation is full exactly when count=c."}],
 complexity:'Θ(1) enqueue, dequeue and front inspection; Θ(c) physical storage for capacity c.',
 exam:exam('NAT-style','In a length-8 circular queue using front f and count n, f=6 and n=5. Where does the next enqueue write (zero-based index)?',['Live indices are 6,7,0,1,2.','n=5 is below capacity 8, so insertion is permitted.','Next index = (6+5) mod 8 = 3.'],'3','Do not confuse front or the last live slot with the next writable slot.'),
 practice:[['When does count-based circular queue become empty?','When count reaches 0, regardless of front.'],['If an implementation reserves one unused slot and uses only front and next-rear, what is usable capacity for an array of length 8?','7. The different full convention sacrifices one slot.'],["A count-based queue has c=6, front=5 and count=2. Where will enqueue write? Give the original live indices and new count.", "1: live indices 5,0 because modulo 6; write at (5+2) mod 6=1. Front stays 5 and count becomes 3."]]
}
],['queue']),
lesson('linked/linked-lists','Linked lists: nodes and references','Perform insertion, removal and reversal without losing links; compare singly, doubly and circular lists.',['Structures, pointers and allocation','Loops'],[
{
 title:'Singly linked list, head changes, insertion and deletion',
 explanation:[
 "A linked list keeps records connected even when they are not adjacent in memory. Think of treasure-hunt cards: each card tells you where to find the next. Inserting a new card requires redirecting links, not physically shifting other records. Losing a required link loses access to its suffix.",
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
 formulas:[{"expression":"x->next = p->next; p->next = x","meaning":"p is a known live predecessor, x a distinct initialized node not already in the list. Set the first link before the second so the old successor is preserved."}],
 complexity:'Θ(1) splicing when predecessor is known; Θ(n) worst-case search to find it; Θ(n) node storage.',
 exam:exam('MCQ-style','How many next-pointer field writes are required to insert an already allocated node x after known nonterminal node p in a singly linked list? A. 1 B. 2 C. n D. 3.',['Save the successor by writing x->next=p->next.','Write p->next=x.','No other node’s next field changes.'],'B. 2','Do not count reading p->next as an additional pointer-field write.'),
 practice:[['Can indexing the kth node in a singly linked list be done in constant time using only head?','Not in general; traverse k next-links.'],['If removing the first node, which pointer must change?','head must become old_head->next before the old node is freed.'],["Insert an allocated node with value 25 after 20 in 10→20→30→NULL. How many next-field assignments and what is the final path?", "2 assignments: new25.next=20.next (30), then 20.next=new25. Final path 10→20→25→30→NULL. Updating only one link loses access or fails to insert."]]
},
{
 title:'Iterative reversal and detecting a cycle',
 explanation:[
 "To reverse a chain, point each arrow back towards the previous node. Think of flipping a line of signposts one at a time: keep a note of the next original location before turning the current sign. A cycle is different: the fast runner eventually laps a slower one if they are trapped on a closed track.",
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
 formulas:[{"expression":"relative distance changes by 1 mod λ","meaning":"λ>0 is cycle length in edges. Once both walkers are inside the cycle, slow advances 1, fast 2, so after at most λ further steps they meet."},{"expression":"reverse: next=cur->next; cur->next=prev; prev=cur; cur=next","meaning":"Initially prev=NULL, cur=head of a finite acyclic list. The invariant partitions the nodes into reversed prefix and unchanged suffix."}],
 complexity:'Reversal Θ(n) time and Θ(1) auxiliary space. Floyd’s test Θ(μ+λ) time for lead-in μ and cycle length λ; Θ(1) space.',
 exam:exam('NAT-style','The list 1→2→3→4→5→3 has a tail before a cycle. What is the cycle length?',['From 1, enter the repeated part at 3.','Follow 3→4→5→3.','Returning to 3 requires three edges.'],'3','Do not include lead-in nodes 1 and 2 in the cycle.'),
 practice:[['Why save the next pointer before assigning cur->next=prev?','It retains access to the unreversed suffix.'],['What does Floyd detect in a one-node self-loop?','Both pointers meet at that node in the first iteration.'],["For 1→2→3→4→5→2, how long is the cycle? How many nodes precede it?", "4 cycle edges: 2→3→4→5→2. Only node 1 precedes the cycle; μ=1, λ=4. Follow links until the first repeated node rather than counting all five nodes."]]
}
],['listops']),
lesson('trees/trees','Trees and binary tree traversal','Reason about parent-child hierarchy, structural bounds, height and traversal order.',['Linked nodes','Recursive calls'],[
{
 title:'Tree terminology, binary tree categories and structural equations',
 explanation:[
 "We need trees to describe hierarchies: files under folders, choices below a decision, or expression parts. The root has no parent, a leaf has no children, and every other node has exactly one parent in a rooted tree. Count edges by counting child links rather than guessing from the picture.",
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
 formulas:[{"expression":"n−1 = n₁+2n₂, n₀=n₂+1","meaning":"Nonempty binary tree, n_i = number of nodes with i children. Each nonroot contributes an edge; combining with n=n₀+n₁+n₂ yields leaf equation."},{"expression":"h+1≤n≤2ʰ⁺¹−1","meaning":"Height h counts edges in a nonempty binary tree. One chain achieves lower bound, perfect tree upper bound; a perfect tree has 2ʰ leaves."}],
 complexity:'Each recursive count/height function visits all n nodes: Θ(n) time and Θ(h+1) stack for a nonempty tree of height h (edge convention); the empty tree uses constant time and stack.',
 exam:exam('NAT-style','A nonempty binary tree has 11 nodes with exactly two children and 7 nodes with exactly one child. How many leaves?',['Let L=n₀; n₁=7 and n₂=11.','The sum of child counts is n−1. Substitute n=L+7+11.','7+2×11=L+7+11−1 ⇒ L=12.'],'12','The relation leaves = two-child nodes + 1 does not require the tree to be full.'),
 practice:[['How many nodes in a perfect binary tree of height 4 (edges)?','31. Height 4 means levels 0 through 4, with 1+2+4+8+16=31 nodes.'],['What is the maximum height of a binary tree with 6 nodes using the edge convention?','5, achieved by a chain.'],["A binary tree has 8 two-child nodes and 2 one-child nodes. How many leaves and total nodes, and how many edges?", "9 leaves (8+1). Total n=9+2+8=19; edges=18, also 2+2×8=18. This counts every parent-child edge exactly once."]]
},
{
 title:'Preorder, inorder, postorder and level order',
 explanation:[
 "Traversal means visiting all tree nodes in a chosen order. Imagine exploring a room with left and right corridors. You can record the room when entering, between corridors, or on leaving; that produces preorder, inorder or postorder. A queue visits rooms by distance from the root.",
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
 formulas:[{"expression":"pre=P,L,R; in=L,P,R; post=L,R,P","meaning":"P is current node visit, L and R recursively visit left/right subtree. In level order a FIFO queue visits nodes at depths 0,1,…; Θ(n) total visits."}],
 complexity:'Θ(n) time each. Recursive traversal uses Θ(h+1) frames; a streaming queue needs Θ(w) live references where w is max level width (this fixed demonstration reserves four slots).',
 exam:exam('MCQ-style','Given preorder A B D E C and inorder D B E A C, which postorder is correct? A. D E B C A B. D B E C A C. A B D E C D. E D B A C.',['Preorder starts A, so A is root.','Inorder splits: left D B E, right C. Left subtree root B has children D and E.','Postorder left gives D,E,B; then C; finally A.'],'A. D E B C A','Do not read the whole inorder list as postorder. Recurse on each partition.'),
 practice:[['What is the inorder of a tree with root 4, left 7, right 1?','7,4,1. Inorder is sorted only when BST invariant holds.'],['Why are preorder and postorder insufficient for arbitrary ordered binary trees?','A root and one child produce the same two orders whether the child is left or right.'],["In a tree with root 5, left 2 and right 8, how many nodes are visited by each traversal, and what are their orders?", "3 nodes each. Preorder 5,2,8; inorder 2,5,8; postorder 2,8,5; level order 5,2,8. The order changes, not membership."]]
}
],['traversals']),
lesson('bst/binary-search-trees','Binary search trees','Use the strict ordering invariant to find, insert and delete keys; analyze tree height and worst case.',['Binary trees','Pointer updates and recursion'],[
{
 title:'The BST invariant and search/insert mechanics',
 explanation:[
 "To search repeatedly without sorting an entire array every time, a BST organizes choices by key ranges. Imagine a decision sign at every junction: values smaller than the sign go left, larger go right. Each path inherits every earlier range restriction, not just the last comparison.",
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
 formulas:[{"expression":"left keys < key < right keys","meaning":"For distinct keys, every descendant in the relevant subtree must obey this invariant. With height h (edges), a lookup visits at most h+1 existing nodes; insertion can add a level."}],
 complexity:'Search and insertion Θ(h+1) worst-case time for a particular tree height h, up to Θ(n) in a chain. Iterative search Θ(1) extra space; recursive insertion Θ(h+1) stack.',
 exam:exam('NAT-style','Insert 10,20,30,40,50 into an empty ordinary BST without balancing. How many key comparisons are needed for a successful search for 50?',['Every insertion goes to the right of every existing key because the sequence increases.','The resulting tree is a right chain of five nodes.','Search visits 10,20,30,40,50; count includes the matching comparison.'],'5','A BST need not be balanced, so log₂n is not a universal operation bound.'),
 practice:[['What is the maximum number of comparisons to find one key in a perfect BST with 15 nodes?','4, since height=3 and a leaf visit checks 4 nodes.'],['Does a tree with root 10, left child 5 and 5’s right child 12 satisfy BST ordering?','No. 12 is in root 10’s left subtree and violates the ancestor constraint.'],["Insert 12,6,18,15,20 into an ordinary BST. How many existing-node comparisons for searching 15? Trace the decisions.", "3: compare against 12 (larger→right), 18 (smaller→left), then 15 (equal). Every discarded subtree is outside the allowable search interval."]]
},
{
 title:'BST deletion and successor/predecessor',
 explanation:[
 "Deleting a tree entry means repairing its connections so searches still work. With two children, imagine replacing a separator by its next larger key: it is above every key on the left and no larger than any other key on the right. Remove its old position to avoid duplicates.",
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
 formulas:[{"expression":"successor = min(right subtree)","meaning":"For a distinct-key BST with both children, successor has no left child. Copy the key/payload, then reconnect the subtree after deleting its old node. If only one child, return that child directly."}],
 complexity:'Worst-case Θ(h+1) time for deletion in a tree of height h and Θ(h+1) recursive stack; no general logarithmic guarantee.',
 exam:exam('MCQ-style','A BST node with key 40 has right subtree rooted at 60 with left child 45 (a leaf). Using inorder successor deletion, which key replaces 40? A. 60 B. 45 C. largest key in right subtree D. any right key.',['The successor must be the smallest key greater than 40 within the tree.','Follow the left chain from the right child 60.','The minimum is 45, whose original node can be removed as a leaf.'],'B. 45','The immediate right child is not necessarily the successor.'),
 practice:[['Why does a successor selected as the minimum in the right subtree have no left child?','A left child would be smaller, contradicting its minimum property.'],['What happens when deleting the root of a one-node BST?','The new root becomes NULL.'],["Delete root 20 using successor from a BST whose left key is 10 and right subtree root 30 has left 25 and right 40. Which key replaces 20? Give final inorder.", "25. Minimum of right subtree follows 30→25. Copy 25, unlink old leaf 25; final inorder 10,25,30,40. No duplicate remains."]]
}
],['bst','traversals']),
lesson('heap/binary-heaps','Binary heaps and priority queues','Map heap order to array indices; implement sift operations, build heap and analyze costs.',['Complete binary trees','Array indexing'],[
{
 title:'Heap representation, insertion and extraction',
 explanation:[
 "A heap is useful when we must repeatedly take the highest-priority task, not search for any particular value. Imagine a tournament bracket where the winner of each subtree stands above its children. Completeness determines where new entries go, and parent-child order determines when they swap.",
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
 formulas:[{"expression":"left=2i+1, right=2i+2, parent=floor((i−1)/2)","meaning":"Zero-based i, parent only for i>0; a child exists only if index<n. n active entries."},{"expression":"internal nodes=floor(n/2), leaves=ceil(n/2)","meaning":"For n≥1 in a complete binary heap, an internal node has left child index < n; height floor(log₂n)."}],
 complexity:'Root query Θ(1), insert/extract O(log n) (worst case Θ(log n)); Θ(1) auxiliary space for iterative sift operations.',
 exam:exam('NAT-style','For a zero-based heap with 29 nodes, how many nodes have at least one child?',['An internal index i satisfies 2i+1<29.','So i≤13, from 0 to 13 inclusive.','There are 14 internal nodes, equivalently floor(29/2).'],'14','The root has index 0, and one child is enough to be internal.'),
 practice:[['Is [8,6,7,4,5] a max-heap?','Yes: every parent is at least its children.'],['Does searching for an arbitrary value in a heap always take O(log n) time?','No. Heap order does not supply a unique search path; worst case Θ(n).'],["In a zero-based complete heap of 15 nodes, how many internal nodes, and what are the two child indices of node 4?", "7 internal nodes (floor(15/2)), indices 0…6. Children of 4 are 9 and 10; both are below n=15. There are 8 leaves."]]
},
{
 title:'Linear-time heap construction and heapsort connection',
 explanation:[
 "Building a heap from the bottom is like repairing a tournament from its smallest rounds first. Most competitors are near the bottom and can move only a short distance. The few nodes that may descend far are not enough to make the total build cost n log n.",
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
 formulas:[{"expression":"last internal index=floor(n/2)−1","meaning":"For n≥2; nodes after it are leaves and need no sift-down. Process internal indices descending."},{"expression":"Σ(j≥1) j/2ʲ⁺¹ = 1","meaning":"For complete trees possible height-j nodes decrease geometrically. Upper-bound total downward distance by O(n); bottom-up processing also examines Θ(n) input."}],
 complexity:'Bottom-up build Θ(n); heapsort worst-case Θ(n log n) time; Θ(1) auxiliary space using iterative repair.',
 exam:exam('MCQ-style','Worst-case time of bottom-up binary heap construction for n array elements is A. Θ(log n) B. Θ(n log n) C. Θ(n) D. Θ(n²).',['Begin with the last internal node and repair parents in reverse order.','Count work by height: many nodes at height 1 cost at most one swap, exponentially fewer nodes have larger height.','The geometric weighted sum is linear in n.'],'C. Θ(n)','Multiplying n by maximal height gives a loose upper bound, not the tight bound.'),
 practice:[['How many leaves are in a complete binary heap with n=12?','12−floor(12/2)=6.'],['Why must the sorted suffix be excluded in heapsort?','Those values are final; sifting through them would destroy the sorted output.'],["For a 15-element array, how many initial leaves need no sift calls? Why does this help explain linear build time?", "8 leaves (15−floor(15/2)). Four parents at the next higher level can move at most one step, two can move at most two, one can move three; total distance ≤4+4+3=11. Build inspects a linear-sized array."]]
}
],['heap']),
lesson('graphs/graphs','Graph data structures','Build and compare graph representations, derive degree relationships and identify connectivity.',['Arrays and linked lists','Sets and trees'],[
{
 title:'Vertices, edges, degrees, paths and representations',
 explanation:[
 "A graph helps represent arbitrary relationships when no single hierarchy fits, such as roads between cities. Vertices are locations and edges are links; a matrix answers whether a specific road exists by looking up a cell, while adjacency lists store only actual neighbours.",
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
 formulas:[{"expression":"Σ degree(v)=2m; m≤n(n−1)/2","meaning":"For an undirected simple graph of n vertices, m edges, each contributes two incidences; the maximum comes from all unordered vertex pairs."},{"expression":"sum indegrees=sum outdegrees=m","meaning":"For a directed graph, each arc has one tail and one head. Matrix space Θ(n²), adjacency-list space Θ(n+m)."}],
 complexity:'Matrix storage Θ(V²); scan Θ(V²) for every vertex degree. Adjacency-list storage Θ(V+E), enumerate all adjacency entries in Θ(V+E).',
 exam:exam('NAT-style','A simple undirected graph on 8 vertices has degree sequence 3,3,2,2,2,2,1,1. How many edges?',['Add all degrees: 3+3+2+2+2+2+1+1=16.','Each undirected edge contributes 1 to each endpoint, total 2.','Edge count = 16/2=8.'],'8','The degree sum double-counts undirected edges, unlike sum of directed outdegrees.'),
 practice:[['What is maximum undirected simple edge count for 6 vertices?','15. Each of six vertices can connect to five others, giving 30 endpoint incidences. Each undirected edge is counted twice, so divide by two.'],['For sparse graph with m=O(n), which representation consumes asymptotically less memory?','Adjacency list Θ(n+m)=Θ(n) rather than Θ(n²).'],["From a complete simple undirected graph on 7 vertices remove 4 distinct edges. How many edges and what is its degree sum?", "17 edges: choose(7,2)=21, then subtract 4. Degree sum is 2×17=34 because each remaining edge touches two vertices."]]
},
{
 title:'Graph reachability, traversal foundation and components',
 explanation:[
 "A graph traversal answers whether places can be reached without needing to know every possible route. Imagine colouring every reachable stop before choosing a new uncoloured stop: each time you have to start elsewhere, you have found a new undirected component.",
 'A walk is a sequence of vertices with an edge between every consecutive pair; a path in the usual simple-path sense has distinct vertices. Two vertices in an undirected graph are connected if a path exists between them. A connected component is a maximal set of mutually reachable vertices. In a directed graph, reaching v from u need not imply the reverse; strongly connected components require mutual directed reachability.',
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
 formulas:[{"expression":"components = number of traversal starts from previously unvisited vertices","meaning":"Finite undirected graph; each traversal marks before following adjacent links. Each start marks exactly its connected component. Directed strong components require another algorithm."}],
 complexity:'With matrix, Θ(V²) time; with adjacency lists, Θ(V+E) time. Θ(V) extra visited/stack space, in addition to graph storage.',
 exam:exam('MSQ-style','Which statements are always true of an undirected graph? A. Each isolated vertex is a connected component. B. One DFS start visits exactly its connected component. C. A cycle prevents DFS from terminating even if vertices are marked before recursion. D. A connected tree with n vertices has n−1 edges.',['A follows from maximal mutual reachability.','B holds by reachability and the traversal invariant.','C is false: marking prevents recursive revisits.','D follows from the connected acyclic tree property.'],'A, B, D','The analogous count for directed strong components cannot be computed with arbitrary directed DFS starts alone.'),
 practice:[['Graph has 7 isolated vertices. How many components?','7 components. An isolated vertex has no edges to any other vertex, so each is a separate maximal reachable set.'],['A graph is connected with a traversal that starts at one vertex and visits every vertex. Does that prove an undirected graph has no cycle?','No; connectedness and acyclicity are independent properties.'],["Start with components {0,1,2}, {3,4}, {5}. Add edge 2–3 (undirected). How many components remain and which vertices belong to each?", "2: the new edge joins the first two groups into {0,1,2,3,4}; vertex 5 has no incident edge, so stays alone. An edge within one component would not reduce the count."]]
}
],['bfs','dfs'])
];

const cExtras=window.csProgrammingLessons.find(l=>l.id==='cs-ds/c/programming-in-c').chapters;
const op=cExtras[1],fn=cExtras[3],ptr=cExtras[4];
op.explanation.push('The preprocessor performs token substitution before type checking. BAD(2+3) with #define BAD(x) x*x expands to 2+3*2+3, not (2+3)*(2+3). Parenthesize every parameter and the whole body; even then SQUARE(i++) is unsafe because the argument may be evaluated twice. A switch selects the matching case, then executes subsequent cases until break or the end; labels do not form independent blocks.');
op.code.source=op.code.source.replace('#include <stdio.h>','#include <stdio.h>\n#define BAD(x) x*x\n#define SQUARE(x) ((x)*(x))').replace('    return 0;','    int choice = 1, z = 0;\n    switch (choice) { case 1: z += 2; /* fall through */ case 2: z += 3; break; default: z = -1; }\n    printf("%d %d %d\\n", BAD(2+3), SQUARE(2+3), z);\n    return 0;');
op.code.output+='11 25 5\n';
op.practice.push(['GATE challenge: Expand BAD(2+3) and SQUARE(2+3) by textual substitution. Is SQUARE(i++) a safe correction for side effects?','BAD expands 2+3*2+3=11; SQUARE expands ((2+3)*(2+3))=25. SQUARE(i++) expands to two unsequenced modifications and is undefined in C17; use a function or evaluate once.'],['GATE challenge: In the switch shown, predict z for choice=1, 2, and 3; explain which break is reached.','5, 3, −1. Case 1 falls through case 2 and then breaks; case 2 adds 3 and breaks; choice 3 selects default.']);
fn.explanation.push('A function pointer stores a callable function address. int (*fp)(int,int) declares a pointer to a function taking two ints and returning int; calling fp(2,3) invokes the assigned function. int *fp(int,int) would instead declare a function returning int*. Storage duration is object lifetime, not visibility: an automatic local is fresh on each call, a static local persists, and an extern declaration refers to a separately defined object with linkage. A file-scope static name has internal linkage.');
fn.code.source=fn.code.source.replace('#include <stdio.h>','#include <stdio.h>\nextern int shared;\nint shared = 10;\nstatic int local_only = 2;\nint add(int a,int b) { return a+b; }\nint mul(int a,int b) { return a*b; }').replace('    return 0;','    int (*fp)(int,int)=add;\n    printf("%d ",fp(2,3));\n    fp=mul;\n    printf("%d ",fp(2,3));\n    shared += local_only;\n    printf("%d\\n",shared);\n    return 0;');
fn.code.output+='5 6 12\n';
fn.practice.push(['GATE challenge: Given int (*fp)(int,int)=add, call fp(2,3), assign fp=mul, call again. What are outputs and what type would int *fp(int,int) declare?','5 then 6. Parentheses bind * to fp before the parameter list. int *fp(int,int) declares a function taking two ints and returning pointer to int.'],['GATE challenge: shared is defined as 10 in one translation unit, declared extern in another and increased by a file-static value 2 per call. What after three calls? Which variable name can a different translation unit refer to by extern?','16. shared denotes the same externally linked object; local_only has internal linkage, so a different translation unit cannot access that object by its name.'],['GATE challenge: A function declares automatic int a=0 and static int b=0, increments both, returns a+b. What are first three return values? Can extern alone create a fresh object each call?','2,3,4; a begins at zero each call while b keeps previous value. An ordinary extern declaration without initializer is not an automatic object definition.']);
ptr.explanation.push('An int **pp points to an int* object; *pp is that pointer and **pp is the integer it designates. Updating *pp redirects the original pointer. An array of pointers int *refs[2] stores two addresses; int (*rows)[3] is instead one pointer to an entire row of three ints. A true int matrix[2][3] is contiguous rows and decays to int (*)[3], not int**. Incrementing rows moves by sizeof(int[3]); use (*rows)[j] or rows[i][j].');
ptr.code.source=ptr.code.source.replace('    return 0;','    int **pp=&p;\n    **pp=12;\n    int *refs[2]={&a[0],&a[2]};\n    *pp=refs[1];\n    int matrix[2][3]={{1,2,3},{4,5,6}};\n    int (*rows)[3]=matrix;\n    printf("%d %d %d %d\\n",a[1],**pp,*refs[0],rows[1][2]);\n    return 0;');
ptr.code.output+='12 9 4 6\n';
ptr.practice.push(['GATE challenge: Starting a={4,8,9}, p=&a[1], pp=&p: execute **pp=12; *pp=&a[2]; **pp=7. Give array and p index.','{4,12,7}; p points at a[2]. First updates a[1], assignment through *pp changes p itself, last updates a[2].'],['GATE challenge: int a[]={4,8,9}; int *refs[2]={a,a+2}; *refs[1]=5; refs[0]=a+1; *refs[0]+=2. Trace both array and pointer indices.','a={4,10,5}; refs point at indices 1 and 2. Changing refs[0] changes stored address, not the old pointee; its dereference then updates a[1].'],['GATE challenge: 4-byte ints, matrix[2][3] at address 1000, int (*rows)[3]=matrix. Compute addresses rows+1 and &rows[1][2]; why not use int**?','1012 and 1020. Row stride is 3×4 bytes, zero-based column 2 (third column) offset 2×4. An int** expects pointer objects, not a contiguous row of int objects.']);


// Second transfer problem for each supplemental language topic.
op.practice.push(
 ['GATE challenge: With #define INC(x) ((x)+1) and #define TWICE(x) (2*(x)), expand TWICE(INC(2+3)) and compare with #define RAW(x) 2*x applied to 2+3.','TWICE(INC(2+3)) expands to (2*(((2+3))+1)), giving 12. RAW(2+3) expands to 2*2+3=7. Function-like macros replace tokens, unlike function calls.'],
 ['GATE challenge: int z=1; switch(2) {case 1:z*=2; case 2:z+=3; case 3:z*=4;break; default:z=0;} Find z; what changes if break is inserted at end of case 2?','Entry at case 2: z=1+3=4; fall through case 3 gives 16. With break after case 2, final z=4. Case 1 and default never execute.']
);
fn.practice.push(
 ['GATE challenge: int (*ops[2])(int,int)={add,mul}; compute ops[1](ops[0](2,3),4) and then swap entries and repeat.','Initially add(2,3)=5 then mul(5,4)=20. After swapping, mul(2,3)=6 then add(6,4)=10. Indexing chooses a function pointer; parentheses call it.'],
 ['GATE challenge: File A defines int total=1 and static int hidden=2; file B has extern int total; total+=3 twice. Which declarations share storage and what is total? Could extern int hidden in B reach A’s hidden?','total is one externally linked object and becomes 7. A’s hidden has internal linkage; an extern declaration in B cannot name that object, and absent another definition a link may fail.']
);
ptr.practice.push(
 ['GATE challenge: int a=2,b=3,*p=&a,*q=&b,**pp=&p; *pp=q; **pp+=4; pp=&q; **pp+=1. Give a,b,p,q after all operations.','a=2,b=8; p and q both point to b. *pp=q redirects p, then b=7; pp=&q changes which pointer object is accessed, not which integer q points to; b=8.'],
 ['GATE challenge: int a=1,b=2,c=3; int *r[3]={&a,&b,&c}; r[2]=r[0]; *r[2]+=5; r[0]=&b; *r[0]+=2. Give a,b,c and aliases.','a=6,b=4,c=3; r[0] and r[1] both point to b, r[2] to a. Copying a pointer copies the address, not the pointee.'],
 ['GATE challenge: int m[3][4]={{1,2,3,4},{5,6,7,8},{9,10,11,12}}; int (*p)[4]=m+1; compute (*p)[2]+p[1][0] and p-m.','7+9=16; p-m=1 row. A pointer-to-array increments by the full row width; p[1] is m[2], not the second scalar.']
);
op.steps.push('Trace macro expansion BEFORE arithmetic: BAD(2+3) → 2+3*2+3 → 11; SQUARE(2+3) → ((2+3)*(2+3)) → 25. In switch(choice=1) z starts 0, case 1 changes it to 2, case 2 to 5, then break.');
fn.steps.push('The example first invokes add through fp (5), redirects fp to mul (6), then modifies the externally linked shared object by the internal-linkage value local_only (12). The static local counter in ticket is independent of either global.');
ptr.steps.push('In the added example, p initially points to a[1]. pp=&p means **pp=12 writes a[1]; *pp=refs[1] changes p to &a[2]; **pp reads 9. refs[0] reads a[0]=4. rows[1][2] reads 6 from the second 3-int row.');
ptr.formulas.push({expression:'&matrix[i][j] = base + (i × columns + j) × sizeof(int) (byte-address model)',meaning:'For a contiguous true 2D int array, a row pointer advances by one whole row. It is not interchangeable with a pointer to pointer.'});
})();
