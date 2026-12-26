// Reference lines in the bundled programs, never offsets into an edited draft.
// C line, Python line, reasoning, prediction, answer, debugging check.
window.studioTeaching = {
sum:[10,6,'A receipt total starts at zero. Each addition extends the total by exactly one item. After i + 1 items it includes every value through index i.','After adding 7 and 3, which value should total hold?','10. The next item is 9, so the next total is 19.','Start at 0 and add the value at i, not i itself.'],
factorial:[5,4,'Each call leaves one multiplication waiting. The base case supplies 1, the value that leaves a product unchanged.','What is waiting when factorial(3) calls factorial(2)?','Multiply the returned 2 by 3. The waiting call produces 6.','Check the base case at zero and multiply only after the smaller call returns.'],
fib:[9,8,'The last two completed entries determine the next one. Filling left to right makes both available before they are read.','If F[3] is 2 and F[4] is 3, what goes in F[5]?','5. Add the two previous values, not their indices.','Verify the seeds 0 and 1 and include index n.'],
knapsack:[12,10,'For each capacity, compare skipping the item with taking it once. Descending capacities keep the smaller entry from the previous round.','What might happen if capacities increase instead?','The same item could be used again within one round.','Check the direction of the capacity loop and subtract weight, not value.'],
gcd:[9,5,'Writing a = qb + r shows that any divisor of a and b also divides r. Conversely a divisor of b and r divides a. Replacing (a,b) with (b,r) keeps exactly the same common divisors.','What pair follows (48,18)?','(18,12), because 48 = 2 × 18 + 12.','Compute the remainder before overwriting either operand. Stop before dividing by zero.'],
linear:[12,7,'All positions before i have already failed. The first equal value therefore gives the first matching index.','In the sample, how many checks find 9?','Four checks. Its zero-based index is 3.','Check whether you printed the value or comparison count instead of the index. Stop at the first match.'],
binary:[12,8,'Sorted order lets one comparison eliminate a whole half. The midpoint rounds down in both programs. Every remaining candidate lies between low and high.','With bounds 0 and 5, which sample value is checked first?','Index 2 contains 7. For target 9 the next lower bound is 3.','Check sorted order and exclude the tested midpoint when shrinking the interval.'],
bubble:[12,7,'Each adjacent comparison passes the larger item to the right. After a full pass the largest remaining item is in its final position.','Where does 9 finish the first sample pass?','At the last index, 5.','Compare neighboring items and shrink only the already settled suffix.'],
insertion:[12,7,'Like inserting a card into a sorted hand, save the key before shifting larger entries one place right. This opens one gap without losing a value.','Where does 3 go when the sorted prefix is [7]?','At index 0, after 7 shifts right.','Store the key before shifting and fill the gap after the loop.'],
selection:[11,8,'Keep the index of the smallest candidate seen so far. A complete scan identifies the next value to place permanently.','Which value leads the sample after one pass?','2. It is the minimum of the entire unsorted region.','Reset the minimum index for every pass. Swap after completing the scan.'],
merge:[15,19,'Each half is sorted, so its first unused item is its smallest remaining candidate. Taking the smaller front repeatedly builds a sorted temporary range. Copy it back only when complete.','Which item comes first when merging [3,7] and [2,9]?','2. Compare 3 with 9 next.','Check exclusive range ends and copy remaining items when one side runs out.'],
bfs:[22,20,'A queue serves vertices in arrival order. Marking on discovery prevents two parents from adding the same vertex. C writes at end then increments it. Python append grows the list.','Starting at 0, which two vertices wait after scanning its row?','1 then 2. Vertex 3 waits behind 2 even though 1 discovers it.','Mark before enqueueing. Read the pending queue from first onward, not from index zero.'],
dfs:[12,9,'Mark the vertex before following an edge. The recursive call finishes its entire branch before the caller tries another neighbor.','Starting at 0, why does 3 appear before 2?','The call for 1 explores 3 before the call for 0 resumes.','Check visited marking and the order in which neighbors are scanned.'],
dijkstra:[18,19,'With nonnegative weights the nearest unsettled vertex cannot be improved by a later detour. Try using it to shorten each neighboring route.','Can a route costing 1 + 2 improve a distance of 5?','Yes. Replace 5 with 3.','Compare the full path cost, not just the last edge. Skip absent edges.'],
stack:[12,11,'A stack removes its most recent item. Size points just past the top, so C decrements before reading. Python performs those steps separately.','Which sample value leaves first?','9, the last value pushed.','Reduce size before indexing. Do not read the unused slot.'],
queue:[12,11,'A queue serves the oldest waiting item. C reads front before incrementing it. Python advances the index on the next line.','After removing 2 from the sample, who is next?','8, the second item inserted.','Read from the front and advance it once per removal.'],
quick:[13,13,'Partitioning keeps smaller items left of p. Putting the pivot at p separates two smaller independent sorting problems.','For the sample pivot 1, how many values are smaller?','Only −2, so the pivot settles at index 1.','Exclude the settled pivot from both recursive calls.'],
heap:[20,17,'The root of a max heap is its largest value. Swap it into the final open position, reduce the heap and repair the root.','Which sample value is removed first?','8. It becomes the last element.','Do not sift through the sorted suffix.'],
prefix:[13,7,'A prefix at k totals the first k entries. Subtraction cancels the common beginning, leaving just the requested range.','Which indices remain in prefix[5] minus prefix[1]?','Indices 1 through 4. Their sample sum is 14.','Include an empty prefix of zero and use the right endpoint plus one.'],
kadane:[10,6,'A best nonempty segment ending here either starts here or extends the best segment ending one place earlier. A negative previous sum only hurts.','For [−5,−2], is the answer zero?','No. The best nonempty segment is [−2].','Initialize from the first value and keep the global best separately.'],
swapstruct:[4,2,'Saving the old first field preserves it while the second replaces it. C follows a pointer to the original struct. Python updates the same dictionary.','What if both fields are assigned from the second without saving the first?','Both hold the original second value.','Check that the function updates the original pair and saves one field before writing.'],
transpose:[12,6,'A column of the input becomes a row of the result. Hold the column fixed while reading each row.','What is the first output row for the sample?','1 4, from the first column.','Check row and column order and print a newline after each pair.'],
bits:[10,7,'Subtracting one flips the lowest set bit and the zeros below it. AND with the original removes exactly that one set bit.','What remains after one step on 13?','1101 AND 1100 gives 1100, or 12.','Count removals, not the number of binary positions.'],
listops:[25,17,'Save the successor before reversing a link. The previous node heads the reversed part, while the saved successor leads to the untouched part.','What is lost if you overwrite the link before saving its successor?','The route to the remaining nodes.','Check which occurrence is deleted and preserve the next node before changing links.'],
traversals:[6,5,'Each subtree follows the same rule. Visiting the root before, between or after its children gives preorder, inorder or postorder.','Which node ends a postorder traversal?','The root. Both subtrees finish before it.','Check where you emit the root relative to the two recursive calls.'],
bst:[20,12,'The ordering rule selects one child. A smaller key goes left. Larger keys go right. Count one edge for each descent.','At what depth is a match at the root?','0. No edge was followed.','Report depth, not node index. Use −1 for a missing key.'],
chains:[12,9,'Keys with the same remainder share a bucket. Link a new entry to the old head before replacing the head so collisions preserve earlier entries.','Do 2 and 5 occupy the same bucket modulo 3?','Yes, both give remainder 2. They are still different keys.','Walk the entire chain and count only exact matches.'],
probing:[12,9,'A collision sends the key to the next slot. Modulo five wraps the scan from the last slot to the first.','If slot 4 is full, where does the probe go next?','Slot 0, because (4 + 1) modulo 5 is 0.','Advance until an empty slot and report the chosen position.'],
lis:[13,8,'A strictly increasing subsequence ending here can extend only an earlier subsequence ending in a smaller value. Keep the longest valid extension.','Can [2,2] have length 2 under this rule?','No. Strict increase excludes equality.','Compare strictly and take the maximum over every possible ending.'],
lcs:[12,8,'Matching final symbols extend a common subsequence of the shorter prefixes. Otherwise drop one end and keep the better of the two options.','What is the common length if either prefix is empty?','0. There is no symbol to match.','On a mismatch take the larger neighbor. Do not reset to zero as in substring matching.'],
matrixchain:[14,10,'Every parenthesization has a last multiplication. Try every final split and add both subchain costs plus the cost of that multiplication.','How many scalar multiplications does a 2×3 by 3×4 product need?','24. Each of eight entries uses three products.','Check the three dimension indices and include both child costs.'],
coins:[13,9,'Any optimal solution has a last coin. Removing it leaves an optimal solution for the remainder, otherwise we could improve the original.','For 6 with coins 1, 3 and 4, should you start greedily with 4?','No. 3 + 3 uses two coins instead of three.','Try every coin that fits and count one plus the remainder cost.'],
topo:[20,16,'Incoming degree counts unfinished prerequisites. Removing a ready vertex releases one dependency along each outgoing edge.','When may a vertex with two prerequisites become ready?','After both have been removed.','Reduce only outgoing neighbors and do not select processed vertices again.'],
unionfind:[17,14,'Each component has one representative. Joining distinct roots reduces the number of components by one. A redundant edge changes nothing.','Does a repeated edge reduce the count twice?','No. Both endpoints already lead to the same root.','Find both roots before joining and decrement only if they differ.'],
kruskal:[23,23,'Consider edges in weight order. A cheapest edge joining separate components is safe by the cut property. An edge within one component closes a cycle.','How many edges are accepted for four connected vertices?','Three. Each successful join removes one component.','Add weight only after verifying the endpoints have different roots.'],
prim:[17,16,'A cheapest edge leaving the growing tree can replace another crossing edge without increasing total cost. Add just its outside endpoint.','Can an edge between two outside vertices be chosen now?','No. It does not extend the current tree.','Require exactly one endpoint inside the tree.'],
calltree:[7,6,'Count the current call once, then add both child counts. Even a leaf represents one call.','How many calls does calls(1) make in total?','Three. One root and two leaves.','Include the current call and count each leaf.'],
hanoi:[6,5,'Move the smaller stack away, move the largest disk once, then move the smaller stack back onto it. The printed pair describes the middle move.','How many moves are needed for three disks?','Seven. Three to clear the largest, one to move it and three to rebuild.','Check the source, spare and destination roles in each recursive call.'],
predict:[4,2,'The first print happens on entry. A second print waits for the recursive call to return. Zero prints once because the base case exits early.','What appears for n = 2?','21012. Read down to zero and back up.','Check both sides of the recursive call and avoid printing zero twice.']
}

// Only offer an example when the subject and topic describe the same concept.
const studioTopics = {
 'C programming':'swapstruct bits transpose sum', 'Python programming':'sum linear fib',
 'C pointers':'swapstruct listops', Recursion:'factorial calltree hanoi predict gcd',
 Arrays:'sum prefix kadane transpose', Stacks:'stack', Queues:'queue',
 'Stacks & queues':'stack queue', 'Linked lists':'listops', Trees:'traversals bst',
 'Binary trees':'traversals', 'Tree fundamentals':'traversals bst',
 'Binary search trees':'bst', 'Binary heaps':'heap',
 'Graph data structures':'bfs dfs', 'Introduction to graph theory':'bfs dfs',
 'Graph algorithms':'bfs dfs dijkstra topo', 'Graph traversal & shortest paths':'bfs dfs dijkstra',
 'Linear & binary search':'linear binary', Searching:'linear binary',
 'Elementary sorting':'bubble selection insertion', Sorting:'bubble insertion selection merge quick heap',
 'Divide-and-conquer sorting':'quick merge', 'Hash tables':'chains probing',
 'Worst-case asymptotic time & space':'linear binary merge',
 'Greedy design':'kruskal prim', 'Minimum spanning trees':'kruskal prim',
 'Dynamic programming':'fib knapsack coins lis lcs matrixchain'
}
window.studioLinks=(subject,topic)=>{
 if(!['cs-ds','cs-alg','da-ds'].includes(subject)||!Object.hasOwn(studioTopics,topic))return []
 return studioTopics[topic].split(' ').map(id=>window.lessons.find(l=>l.id===id)).filter(Boolean)
}

// The related checkpoint may precede a branch or follow an assignment.
// These point only to markers in the unedited C examples.
window.studioCheckpoints={
 sum:11,factorial:7,fib:10,knapsack:13,gcd:10,linear:11,binary:15,
 bubble:11,insertion:15,selection:12,merge:18,bfs:24,dfs:14,dijkstra:19,
 stack:13,queue:13,quick:14,heap:22,prefix:14,kadane:13,swapstruct:5,
 transpose:11,bits:12,listops:27,traversals:5,bst:19,chains:13,probing:13,
 lis:15,lcs:15,matrixchain:16,coins:15,topo:21,unionfind:20,kruskal:24,
 prim:19,calltree:3,hanoi:5,predict:3
}
