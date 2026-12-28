// Original educational drafts. Keys identify a specific paper, topic and objective.
// Sources identify material consulted, not permission to redistribute the PDFs.
(() => {
const lessons = [
{
 id:'cs-math/logic/propositional-logic', title:'Propositional logic', source:'R50, PDF pp. 5–11; R68, chapter 1 (sections 1.1–1.6)',
 goal:'Decide when a statement or argument is true, using truth values instead of guessing from its wording.',
 predict:'A device may transmit only if it has permission. Does permission alone guarantee transmission?',
 idea:'A proposition is a statement for which true or false is meaningful. “The bit is 1” is a proposition when the bit is known. A command such as “Turn on the light” has no truth value. Let p mean transmitting and q mean having permission. The restriction is p → q. A violation happens when transmission occurs without permission.',
 reasoning:['NOT (¬p) reverses a truth value. AND (p ∧ q) requires both. Inclusive OR (p ∨ q) requires at least one; exclusive OR requires exactly one. A biconditional p ↔ q requires equal truth values.', 'An implication p → q is false in exactly one row. This is why it equals ¬p ∨ q and why its negation is p ∧ ¬q. The converse q → p is a different rule; the contrapositive ¬q → ¬p is equivalent to the original.', 'With n atomic propositions, list all 2ⁿ assignments. A tautology is true in every row, a contradiction is false in every row, and a satisfiable formula has at least one true row. To test equivalence, compare final columns. To test validity, search for a row with true premises and a false conclusion.', 'Use each true row to form a conjunction of literals matching that row, then OR the conjunctions to obtain a disjunctive normal form. For example XOR is (p ∧ ¬q) ∨ (¬p ∧ q). De Morgan rules move a negation inward by flipping AND/OR and negating each operand.'],
 visual:{caption:'All possibilities for p and q. The highlighted violation is the only false implication.',headers:['p','q','p ∧ q','p ∨ q','p → q','Violation?'],rows:[['T','T','T','T','T','No'],['T','F','F','T','F','Yes'],['F','T','F','T','T','No'],['F','F','F','F','T','No']],focus:1},
 worked:{question:'Prove ((p → q) ∧ p) → q is a tautology.',steps:['If the premise (p → q) ∧ p is true, p must be true.','For p → q to be true with p true, q must also be true.','Thus a true premise cannot have a false conclusion. When the premise is false, the implication is true by definition.','Every row is true; this is modus ponens.']},
 mistake:'Taking a true implication to mean that both its parts are true. A false antecedent makes an implication true.',
 practice:[['Is permission alone enough to conclude transmission?','No. The row p=F, q=T satisfies the restriction.'],['Negate p → (q ∧ r).','p ∧ (¬q ∨ ¬r). A violation needs p true and at least one required condition false.'],['Do p → q and q → p together force p and q to have the same value?','Yes. If they differ one implication is false; if equal both hold.']],
 revision:'Name the atoms, enumerate assignments, compare columns, and search for counterexamples.'
},
{
 id:'cs-math/logic/first-order-logic',title:'First-order logic',source:'R50, PDF pp. 8–11; R68, chapter 1',
 goal:'Translate a statement with variables, scope and quantifiers into a precise claim.',
 predict:'Does “every student passed some test” require one test that every student passed?',
 idea:'A predicate P(x) is a statement depending on x. Choose a domain first. A quantifier turns a predicate into a statement: ∀ means every member of the domain and ∃ means at least one member. For two variables, the order of quantifiers can change meaning.',
 reasoning:['Let Passed(s,t) relate students and tests. ∀s ∃t Passed(s,t) allows a different witness t for each s. In ∃t ∀s Passed(s,t), the chosen t is fixed before s varies.', 'To disprove a universal claim, show a counterexample. To prove an existential claim, give a witness. Negating a universal creates an existential with a negated predicate; negating an existential creates a universal with a negated predicate.', 'To negate nested quantifiers, flip each quantifier in order and negate the final predicate. For uniqueness, require a witness and require every other witness to equal it.'],
 visual:{caption:'Each student has a passed test, but neither column has all students passing.',headers:['Student','Test A','Test B'],rows:[['Anu','Passed','Failed'],['Bala','Failed','Passed']]},
 worked:{question:'Negate ∀s ∃t Passed(s,t).',steps:['Negate the outer universal: ∃s ¬(∃t Passed(s,t)).','Negate the inner existential: ∃s ∀t ¬Passed(s,t).','The original is false exactly when at least one student has failed every test. This is stronger than failing at least one test.']},
 mistake:'Swapping ∀ and ∃ without checking the meaning, or negating only the predicate.',
 practice:[['Does the table satisfy ∃t ∀s Passed(s,t)?','No. Each test has a failing student.'],['Negate ∃x ∀y R(x,y).','∀x ∃y ¬R(x,y). For each x, find a y that violates R.'],['For a nonempty domain, does ∃y ∀x R(x,y) imply ∀x ∃y R(x,y)?','Yes. The same chosen y works for every x. The reverse is false in general.']],
 revision:'Read quantifiers from left to right. Track which variables may depend on earlier choices.'
},
{
 id:'cs-math/sets/sets',title:'Sets and set operations',source:'R50, PDF pp. 12–14; R68, chapter 2',
 goal:'Represent collections and compute set operations by membership.',
 predict:'If two lists contain the same element, how many times does that element appear in their union?',
 idea:'A set records distinct elements. Order and repetition do not change a set. A subset includes only elements of another set. The empty set has no elements and is a subset of every set. The set containing only the empty set has one element. A power set contains every subset of a set.',
 reasoning:['For A and B, union contains elements in either set, intersection contains elements in both, and A − B contains elements in A but outside B. Symmetric difference contains elements in exactly one. Choose a universe U before taking a complement.', 'Count a union by adding the sizes of A and B and subtracting the size of their intersection once. The overlapping elements were initially counted twice.', 'For a set with n elements, every element has two independent choices when forming a subset: include it or exclude it. Multiplying these choices gives 2ⁿ subsets. A Cartesian product A × B contains ordered pairs with first member in A and second in B.'],
 visual:{caption:'Membership regions for A={1,2,3}, B={3,4}. Think of the three middle columns as regions of a Venn diagram.',headers:['Element','A only','A ∩ B','B only'],rows:[['1','Yes','—','—'],['2','Yes','—','—'],['3','—','Yes','—'],['4','—','—','Yes']],focus:2},
 worked:{question:'Find A ∪ B, A ∩ B, A − B and |P(A)| for the displayed sets.',steps:['Take every distinct element: A ∪ B={1,2,3,4}. Check 3+2−1=4.','Keep only common elements: A ∩ B={3}.','Remove 3 from A: A−B={1,2}. Symmetric difference also includes 4, giving {1,2,4}.','Each of 1,2,3 may be included or excluded. The eight subsets are ∅, {1}, {2}, {3}, {1,2}, {1,3}, {2,3}, {1,2,3}.']},
 mistake:'Confusing membership x ∈ A with inclusion X ⊆ A, or treating ∅ and {∅} as equal.',
 practice:[['How many subsets does {∅} have?','Two: ∅ and {∅}. It has one element.'],['If |A|=7, |B|=5 and |A∩B|=2, find |A∪B|.','7+5−2=10.'],['If U={1,2,3,4,5}, find the complement of A∪B from the visual.','{5}. It is the only element in neither set.']],
 revision:'Use membership to derive operations, and count every choice exactly once.'
},
{
 id:'cs-math/sets/relations',title:'Relations and equivalence',source:'R50, PDF pp. 12–14; R68, chapter 9',
 goal:'Recognize relation properties by inspecting ordered pairs and counterexamples.',
 predict:'If (a,b) is in a relation and (b,a) is also in it, does that automatically make the relation transitive?',
 idea:'A binary relation from A to B is a subset of A × B. On a set S, every pair (x,y) is a directed edge from x to y. A relation is a collection of selected edges. Unlike a function, one input may have several outgoing edges or none.',
 reasoning:['Reflexivity requires every loop (x,x). Symmetry requires the reverse of each edge. Antisymmetry means reciprocal edges between distinct vertices are forbidden; loops are allowed. Transitivity requires a direct edge x→z whenever x→y and y→z exist.', 'An equivalence relation is reflexive, symmetric and transitive. Elements related to one another form classes. These classes cover the set because of reflexivity. If two classes intersect, symmetry and transitivity show that their members are related, so they are identical.', 'A partial order requires reflexivity, antisymmetry and transitivity. Picture its strict relations using a Hasse diagram by removing loops and edges that follow transitively. Lattices build on partial orders and are taught separately.'],
 visual:{caption:'Relation on {1,2,3}. A 1 in row x and column y means (x,y) is present; the off-diagonal pair connects 1 with 2.',headers:['x \\ y','1','2','3'],rows:[['1','1','1','0'],['2','1','1','0'],['3','0','0','1']]},
 worked:{question:'Classify the visual relation and find its equivalence classes.',steps:['Read the diagonal: every element has a loop, so reflexive.','Compare mirrored entries about the diagonal: they match, so symmetric.','Paths stay in {1,2} or {3}, and every pair inside each group is present. Thus transitive.','Classes are {1,2} and {3}. Because distinct 1 and 2 relate both ways, it is not antisymmetric.']},
 mistake:'Assuming symmetry implies transitivity. On {1,2}, R={(1,2),(2,1)} is symmetric but lacks the required loops for transitivity.',
 practice:[['Can a relation be both symmetric and antisymmetric?','Yes. The identity relation contains loops only.'],['Remove (2,1) from the visual. Which property fails?','Symmetry fails. Reflexivity remains; transitivity remains for the surviving loops and edge.'],['Why do equivalence classes never partially overlap?','A common member connects any member of one class to any member of the other by symmetry and transitivity.']],
 revision:'Check loops, reversed edges, reciprocal distinct edges and two-edge paths independently.'
},
{
 id:'cs-math/sets/functions',title:'Functions and mappings',source:'R50, PDF pp. 12–14; R68, chapter 2',
 goal:'Identify valid functions, injections, surjections, bijections and inverses.',
 predict:'Can a function have two different inputs that produce the same output?',
 idea:'A function f:A→B gives exactly one element of B for each element of domain A. The codomain B is the set of permitted outputs. The range is the set actually reached. Distinct inputs may map to the same output, but one input cannot be assigned two different outputs.',
 reasoning:['Injective means equal outputs force equal inputs. Surjective means every codomain element is reached. Bijective means both. For finite equal-size domain and codomain, either injectivity or surjectivity implies the other.', 'A two-sided inverse exists exactly for bijections: every output has a preimage (surjective) and that preimage is unique (injective). Restricting a domain or codomain can change these properties.', 'Composition g∘f applies f first and then g. It is defined when outputs of f lie in the domain of g. Since functions may have different domains, switching the order need not give a valid or equal composition.'],
 visual:{caption:'Map three inputs into codomain {u,v,w}. Two arrows meet at u and w has no incoming arrow.',headers:['Domain input','→ Output'],rows:[['a','u'],['b','u'],['c','v']]},
 worked:{question:'For the visual, classify f and decide whether an inverse exists.',steps:['Every domain element has exactly one assignment, so f is a function.','a and b have the same output u, violating injectivity.','w has no preimage, violating surjectivity.','An inverse from the entire codomain to the domain cannot be defined uniquely and everywhere.']},
 mistake:'Checking surjectivity against the range instead of the specified codomain.',
 practice:[['Is f(x)=x² on real numbers injective?','No, because f(1)=f(−1)=1.'],['Restrict x² to nonnegative real domain and codomain. Is it bijective?','Yes. Each nonnegative output has one nonnegative square root.'],['Let f(x)=x+1 and g(x)=2x. Compare g∘f(3) with f∘g(3).','g(4)=8 while f(6)=7. Composition order matters.']],
 revision:'Check exactly one outgoing value per input, collisions, uncovered outputs and composition order.'
},
{
 id:'da-ai/logic/propositional-logic',title:'Propositional logic for an AI knowledge base',source:'R04, chapter 7; R39 listed as supplementary question collection (PYQ authenticity pending)',
 goal:'Test whether a conclusion follows from a set of knowledge-base rules.',
 predict:'If an alarm rings whenever smoke is detected, does a ringing alarm prove smoke is present?',
 idea:'A propositional knowledge base stores facts and constraints as truth-valued sentences. Let S mean smoke detected and A mean alarm sounds. The rule S → A allows other causes of alarms. A model is a truth assignment satisfying all knowledge-base sentences.',
 reasoning:['AND requires both facts, OR permits at least one, NOT reverses truth, and an implication only rules out a true antecedent with a false consequent.', 'A query is entailed when it is true in every model satisfying the knowledge base. Satisfiability asks whether at least one model exists. Entailment is checked by looking for a satisfying assignment of the knowledge base AND the negated query.', 'For propositional resolution, write clauses as disjunctions and combine (P ∨ X) with (¬P ∨ Y) to obtain (X ∨ Y). An empty clause indicates contradiction. Truth-table enumeration grows exponentially in the number of atomic variables.'],
 visual:{caption:'Models of the rule S → A with fact A. The row S=F,A=T is a counterexample to inferring smoke.',headers:['S','A','S → A','Rule AND A'],rows:[['T','T','T','T'],['T','F','F','F'],['F','T','T','T'],['F','F','T','F']],focus:2},
 worked:{question:'Can we infer A from S → A and S?',steps:['Assume the knowledge base holds and ¬A holds.','S is true, A is false; the implication is therefore false.','No model satisfies all three statements. Thus A is entailed. Equivalently, resolve (¬S ∨ A) with S to obtain A.']},
 mistake:'Affirming the consequent by inferring S from A. A model can satisfy the alarm rule without smoke.',
 practice:[['Does S → A alone entail A?','No. S=F and A=F satisfies the rule.'],['Add S and ¬A to the rule. Is the KB satisfiable?','No. The facts violate the rule.'],['Does (P ∨ Q) and ¬P entail Q?','Yes. Resolution removes P and ¬P, leaving Q.']],
 revision:'Entailment requires every satisfying model. Search for one countermodel before declaring a conclusion.'
},
{
 id:'da-ai/logic/predicate-logic',title:'Predicate logic for AI facts and rules',source:'R04, chapters 8–9; R39 listed as supplementary question collection (PYQ authenticity pending)',
 goal:'Represent structured knowledge with predicates and infer facts using grounded rules.',
 predict:'One robot is charged. Does that imply every robot is charged?',
 idea:'Propositional atoms cannot expose the objects inside a fact. First-order logic represents objects, predicates and rules. Robot(r1) is a fact, Charged(x) is a predicate, and ∀x(Robot(x) ∧ Charged(x) → Ready(x)) is a rule for every object in the domain.',
 reasoning:['A constant identifies an object, a variable ranges over the domain, and a predicate is true or false for a tuple of objects. Functions denote objects; predicates denote truth-valued relations.', 'A universal rule may be instantiated for a named constant. Existential claims guarantee a witness but do not identify which arbitrary constant is the witness. Negating ∀x P(x) gives ∃x ¬P(x). Negating ∃x P(x) gives ∀x ¬P(x).', 'To infer a fact, substitute consistently for variables and prove the instantiated premises. Failure to prove a fact is not, by itself, proof of its negation under ordinary first-order semantics. Rule-based systems with closed-world assumptions may deliberately work differently.'],
 visual:{caption:'Ground facts for the ready rule. “Unknown” means no fact is available, not that the predicate is false.',headers:['Object','Robot','Charged','Ready entailed?'],rows:[['r1','True','True','Yes'],['r2','True','Unknown','Not established'],['lamp','Unknown','True','Not established']],focus:0},
 worked:{question:'Infer Ready(r1) from the displayed facts and universal rule.',steps:['Instantiate x=r1 consistently: Robot(r1) ∧ Charged(r1) → Ready(r1).','Both premises are facts, so their conjunction holds.','Apply modus ponens to conclude Ready(r1). For r2, the missing Charged fact prevents the same inference.']},
 mistake:'Treating an unknown Ground fact as false or choosing an arbitrary object to satisfy an existential.',
 practice:[['Does ∃x Charged(x) entail Charged(r2)?','No. The witness could be some other object.'],['Negate ∀x(Robot(x) → Charged(x)).','∃x(Robot(x) ∧ ¬Charged(x)).'],['If Charged(r2) is added, what new fact follows?','Ready(r2), because both premises now hold.']],
 revision:'Identify objects and quantifiers, ground the rule, check all premises, and distinguish unknown from false.'
},
{
 id:'cs-math/prob/conditional-probability-and-bayes',title:'Conditional probability and Bayes theorem',source:'R50, PDF pp. 54–56; R68, chapter 7',
 goal:'Update a probability after receiving evidence and avoid reversing the conditioning event.',
 predict:'Server B fails four times as often as A. Is B four times as likely to have caused a randomly selected failure?',
 idea:'Conditional probability restricts the sample space to outcomes satisfying evidence. A server handles 80 of 100 requests and fails 5% of them; B handles 20 and fails 20%. The probability of failure given B is different from the probability of B given failure.',
 reasoning:['Let F denote failure. Restrict to F: P(B|F)=P(B∩F)/P(F) if P(F)>0. The product rule gives P(B∩F)=P(F|B)P(B).', 'If A and B partition all requests, P(F)=P(F|A)P(A)+P(F|B)P(B), because their joint failure events are disjoint. Substituting gives Bayes theorem.', 'Independence means P(B∩F)=P(B)P(F). It is not mutual exclusion. If events are mutually exclusive and both have positive probability, they cannot be independent.'],
 visual:{caption:'Start with 100 requests, then retain only the failure column. Highlight the denominator (eight failures) before dividing.',headers:['Server','Failed','Succeeded','Total'],rows:[['A','4','76','80'],['B','4','16','20'],['Total','8','92','100']],focus:2},
 worked:{question:'Given a failed request, compute the probability it came from B.',steps:['A contributes 80×0.05=4 failures; B contributes 20×0.20=4 failures.','P(F)=8/100, P(B∩F)=4/100.','Divide: (4/100)/(8/100)=1/2. Both servers contribute the same number of failed requests.','Check via Bayes: (0.20×0.20)/(0.05×0.80+0.20×0.20)=0.5.']},
 mistake:'Using P(F|B)=20% as the answer to P(B|F). The known event determines the denominator.',
 practice:[['Double A’s failure rate while B stays unchanged. What is P(B|F)?','4/(8+4)=1/3.'],['If P(F)=0, what is P(B|F)?','Undefined under the elementary ratio definition.'],['If both servers have identical nonzero failure rates, what is P(B|F)?','P(B)=0.20. Failure conveys no information about which server handled the request.']],
 revision:'Partition the population, count the joint event, and divide by the evidence probability.'
},
{
 id:'da-prob/prob/conditional-probability-and-bayes',title:'Bayes theorem and conditional evidence in DA',source:'R50, PDF pp. 54–56; R68, chapter 7; R03 probability reference listed (pages pending)',
 goal:'Use prior frequencies and conditional rates to compute a posterior probability.',
 predict:'A spam filter catches 90% of spam. Should we expect 90% of flags to be correct?',
 idea:'A prior probability describes a class before observing evidence. A likelihood is the probability of evidence given that class. The posterior is the probability of the class given evidence. Suppose 100 of 1,000 messages are spam. The filter flags 90% of spam and 10% of legitimate messages.',
 reasoning:['Let S denote spam and F flagged. Joint P(S∩F)=P(F|S)P(S) by the multiplication rule. Use the total probability law to add the mutually exclusive paths from spam and legitimate messages.', 'P(S|F)=P(F|S)P(S)/[P(F|S)P(S)+P(F|¬S)P(¬S)] when the denominator is positive. The prior changes the relative contribution of true and false flags.', 'Conditional independence means P(X,Y|C)=P(X|C)P(Y|C) when conditioning is defined. Do not multiply evidence likelihoods without this or another justified factorization. The Naive Bayes classifier uses this assumption and is a separate ML topic.'],
 visual:{caption:'Condition on a flag by keeping the Flagged column. True and false flags compete in the denominator.',headers:['Actual class','Flagged','Unflagged','Total'],rows:[['Spam','90','10','100'],['Legitimate','90','810','900'],['Total','180','820','1000']],focus:2},
 worked:{question:'Compute the probability a flagged message really is spam.',steps:['Of 100 spam messages 90 are flagged. Of 900 legitimate messages 90 are falsely flagged.','There are 180 flagged messages; 90 are truly spam.','The posterior is 90/180=0.5. In probability terms 0.09/0.18=0.5.','The 90% detection rate and 50% posterior answer different questions.']},
 mistake:'Ignoring the prior: even a low false positive rate can create many false flags if the legitimate class is large.',
 practice:[['Change the prior to 500 spam out of 1000 with the same conditional rates. Find P(S|F).','450/(450+50)=0.9.'],['If F and S are independent and P(F)>0, what is P(S|F)?','P(S). Independent evidence does not alter the prior.'],['What happens when no messages are flagged?','The evidence has probability zero. The elementary conditional ratio is undefined.']],
 revision:'Distinguish prior, likelihood, evidence and posterior. Normalize over every possible class.'
}
];
const enhancements={
 'cs-math/logic/propositional-logic':{
  formulas:[
   {expression:'p → q ≡ ¬p ∨ q ≡ ¬q → ¬p',meaning:'The implication and its contrapositive exclude the same violating assignment. The converse is not equivalent in general.'},
   {expression:'¬(p ∧ q) ≡ ¬p ∨ ¬q; ¬(p ∨ q) ≡ ¬p ∧ ¬q',meaning:'De Morgan laws distribute negation by changing the connective.'},
   {expression:'Number of assignments = 2ⁿ',meaning:'Each of n distinct atoms can be true or false. Enumerate assignments before deciding tautology or satisfiability.'}],
  diagram:{kind:'flow',labels:['Write p = transmitting, q = permitted','Test the only violating row: p=T, q=F','If a counterexample exists, the implication fails'],caption:'Use the truth table to test a claim. Only transmission without permission breaks this rule.'},
  exam:{type:'MSQ-style',skill:'GATE-style tasks often ask which statements are logically equivalent or which follow from premises. Check each option independently.',question:'Select every formula equivalent to ¬(p → q): (A) p ∧ ¬q, (B) ¬p ∨ q, (C) ¬q ∧ p, (D) p ∨ ¬q.',steps:['Replace p → q with ¬p ∨ q.','Negate it using De Morgan: ¬(¬p ∨ q)=p ∧ ¬q.','A is identical. C is identical by commutativity. B is the original implication. D differs when p=T,q=T.'],answer:'A and C',trap:'Negating the consequent alone does not negate an implication.'}
 },
 'cs-math/logic/first-order-logic':{
  formulas:[
   {expression:'¬∀x P(x) ≡ ∃x ¬P(x)',meaning:'A universal statement fails if there is any counterexample in its domain.'},
   {expression:'¬∃x P(x) ≡ ∀x ¬P(x)',meaning:'An existential statement fails if every possible witness fails.'},
   {expression:'∃!x P(x) ≡ ∃x(P(x) ∧ ∀y(P(y) → y=x))',meaning:'Existence and uniqueness together require a witness and prohibit a second distinct witness.'}],
  diagram:{kind:'graph',nodes:[{id:'s1',label:'Anu',x:75,y:58},{id:'s2',label:'Bala',x:75,y:142},{id:'t1',label:'A',x:245,y:58},{id:'t2',label:'B',x:245,y:142}],edges:[{from:'s1',to:'t1',label:'passes'},{from:'s2',to:'t2',label:'passes'}],caption:'A witness test may depend on the student. Each student has an edge, but no test receives both edges.'},
  exam:{type:'MCQ-style',skill:'Translate natural-language quantifiers carefully, then negate by preserving their order.',question:'Which is the negation of ∀x ∃y R(x,y)? (A) ∃x ∀y ¬R(x,y), (B) ∀x ∃y ¬R(x,y), (C) ∃y ∀x R(x,y), (D) ∀x ∀y ¬R(x,y).',steps:['Negate the outer ∀, turning it into ∃x.','Negate ∃y, turning it into ∀y.','Negate the predicate. The result is ∃x ∀y ¬R(x,y), a single x for which every y fails.'],answer:'A',trap:'Moving a quantifier changes variable dependence. Preserve the original nesting.'}
 },
 'cs-math/sets/sets':{
  formulas:[
   {expression:'|A ∪ B|=|A|+|B|−|A∩B|',meaning:'The finite intersection is counted twice before subtraction.'},
   {expression:'|P(A)|=2ⁿ; |A×B|=|A|·|B|',meaning:'n=|A|. A subset corresponds to n binary decisions, while an ordered pair independently chooses one member of each set.'},
   {expression:'A △ B=(A−B)∪(B−A); Aᶜ=U−A',meaning:'Symmetric difference excludes common elements. Complement is relative to a specified universe U.'}],
  exam:{type:'NAT-style',skill:'GATE-style counting questions combine inclusion-exclusion with powersets. Convert the requested object to its count before evaluating.',question:'Two sets A and B contain 6 and 5 elements respectively, with 2 in common. How many subsets of A∪B contain one specified element of the intersection?',steps:['First find |A∪B|=6+5−2=9.','The specified element must be included, leaving eight independent membership choices.','Each of the eight may be present or absent. The number is 2⁸=256.'],answer:'256',trap:'Using 2⁹ counts subsets that omit the required element too.'}
 },
 'cs-math/sets/relations':{
  formulas:[
   {expression:'R⊆S×S; reflexive ⇔ ∀x∈S: (x,x)∈R',meaning:'A relation is a chosen subset of ordered pairs; reflexivity requires every diagonal pair.'},
   {expression:'Symmetric: xRy ⇒ yRx; antisymmetric: xRy ∧ yRx ⇒ x=y',meaning:'Symmetry requires reversed edges. Antisymmetry forbids reciprocal edges between different elements.'},
   {expression:'Transitive: xRy ∧ yRz ⇒ xRz',meaning:'Every path of two relation edges must have its direct relation edge.'}],
  diagram:{kind:'graph',nodes:[{id:'1',label:'1',x:75,y:100},{id:'2',label:'2',x:160,y:100},{id:'3',label:'3',x:245,y:100}],edges:[{from:'1',to:'2',label:'both ways'},{from:'1',to:'1'},{from:'2',to:'2'},{from:'3',to:'3'}],caption:'The visual relation has self-loops and one reciprocal connection. Its classes are {1,2} and {3}.'},
  exam:{type:'NAT-style',skill:'A common question combines the definition of equivalence with counting ordered pairs.',question:'An equivalence relation on a set of seven elements has classes of sizes 3, 2, and 2. How many ordered pairs are in the relation?',steps:['Every element in a class relates to every element of that class, including itself.','A class of size k gives k² ordered pairs. Cross-class pairs are absent.','Compute 3²+2²+2²=9+4+4=17.'],answer:'17',trap:'Counting only unordered pairs excludes reciprocal pairs and loops.'}
 },
 'cs-math/sets/functions':{
  formulas:[
   {expression:'Injective: f(x)=f(y) ⇒ x=y',meaning:'No two distinct domain inputs collide in the same output. Check the specified domain.'},
   {expression:'Surjective: ∀b∈B ∃a∈A: f(a)=b',meaning:'Every codomain output must be reached; bijections satisfy this and injectivity.'},
   {expression:'(g∘f)(x)=g(f(x)); |B|^|A| functions A→B',meaning:'Composition applies f first. Each finite domain member independently chooses one codomain member.'}],
  exam:{type:'NAT-style',skill:'GATE-style finite mapping problems test the difference between any function and an injection.',question:'How many injective functions exist from a three-element set to a five-element set?',steps:['Choose an output for the first input: five choices.','For the second input exclude that output: four choices; the third has three left.','Multiply independent sequential counts with the restriction: 5×4×3=60.'],answer:'60',trap:'5³ counts every function, including collisions.'}
 },
 'da-ai/logic/propositional-logic':{
  formulas:[
   {expression:'KB ⊨ Q ⇔ KB ∧ ¬Q is unsatisfiable',meaning:'Entailment means every truth assignment satisfying the knowledge base also satisfies Q.'},
   {expression:'(P∨X) ∧ (¬P∨Y) ⇒ X∨Y',meaning:'Resolution eliminates one complementary literal from two clauses.'}],
  diagram:{kind:'flow',labels:['KB: Smoke → Alarm','Add fact Smoke and negation ¬Alarm','Contradiction, so Alarm is entailed'],caption:'Prove an AI query by ruling out every countermodel.'},
  exam:{type:'MSQ-style',skill:'Test a knowledge base against each proposed query independently.',question:'KB = {P→Q, Q→R, P}. Select all entailed facts: (A) P, (B) Q, (C) R, (D) ¬R.',steps:['P is explicitly a fact.','Apply P→Q to infer Q, then Q→R to infer R.','The KB has a model with all three true; ¬R fails in that model.'],answer:'A, B and C',trap:'Do not infer arbitrary facts from rules whose antecedents are unknown.'}
 },
 'da-ai/logic/predicate-logic':{
  formulas:[
   {expression:'∀x (A(x) → B(x)), A(c) ⇒ B(c)',meaning:'Instantiate the universal rule with c, then apply modus ponens.'},
   {expression:'¬∀x(A(x)→B(x)) ≡ ∃x(A(x)∧¬B(x))',meaning:'A counterexample is an object satisfying the antecedent but violating the consequent.'}],
  diagram:{kind:'flow',labels:['Instantiate the rule for r1','Robot(r1) and Charged(r1) are facts','Conclude Ready(r1)'],caption:'Ground the variables and establish every antecedent before inferring the conclusion.'},
  exam:{type:'MCQ-style',skill:'Distinguish an existential witness from a claim about every object.',question:'Given ∀x Robot(x)→Moves(x) and ∃x Robot(x), which follows? (A) ∀x Moves(x), (B) ∃x Moves(x), (C) ∀x Robot(x), (D) ¬∃x Moves(x).',steps:['The existential gives at least one robot c, whose identity need not be known.','The universal rule applies to c, so Moves(c) holds.','Therefore at least one moving object exists. Nothing guarantees all objects are robots or move.'],answer:'B',trap:'Existential introduction proves at least one witness, not a universal claim.'}
 }
};
for(const l of lessons)Object.assign(l,enhancements[l.id]||{});

window.deepLessons=Object.freeze(lessons);
})();

// Original advanced practice (not previous-year questions).
(() => {
const advanced = {
  "cs-math/logic/propositional-logic": [
    [
      "NAT: For 3 boolean variables, how many assignments satisfy (P→Q)∧(Q→R) and P∨R?",
      "3. Implications require P≤Q≤R. Allowed triples 000,001,011,111; P∨R eliminates 000, leaving 3."
    ],
    [
      "MSQ: A (P→Q)≡(¬Q→¬P); B (P→Q)≡(Q→P); C ¬(P→Q)≡P∧¬Q; D (P∨Q)∧(P∨¬Q)≡P.",
      "A,C,D. Rewrite implication as ¬P∨Q: contrapositive same, negation P∧¬Q. Converse fails P=true,Q=false. Distributivity reduces D to P∨(Q∧¬Q)=P."
    ]
  ],
  "cs-math/logic/first-order-logic": [
    [
      "MSQ: Universe {1,2}, R(x,y): x+y=3. A ∀x∃y R; B ∃y∀x R; C ∀y∃x R; D ∃x∀y R.",
      "A,C. Pairs satisfying R are (1,2),(2,1). Every row and column has a witness, but no single row or column contains only true entries."
    ],
    [
      "MCQ: Negate ∀x(P(x)→∃y Q(x,y)). A ∃x(P(x)∧∀y¬Q(x,y)); B ∀x(P(x)∧∀y¬Q); C ∃x(¬P(x)∨∃y Q); D ∀x(¬P(x)∧∀y¬Q).",
      "A. Negation changes outer ∀ to ∃. Negate implication to P∧¬(∃y Q), then move negation through ∃ giving ∀y¬Q."
    ]
  ],
  "cs-math/sets/sets": [
    [
      "NAT: |A|=40,|B|=35,|C|=30, pair intersections 15,12,10, triple 5. Find union size.",
      "73. Inclusion-exclusion adds singles 105, subtracts pairs 37, restores triple 5: 105−37+5=73."
    ],
    [
      "NAT: Two sets each size 4 with 2 common elements. |P(A)∪P(B)|?",
      "28. Each power set has 16 members. Common subsets are precisely subsets of intersection, count 2²=4. Inclusion-exclusion gives 16+16−4."
    ]
  ],
  "cs-math/sets/relations": [
    [
      "NAT: Equivalence classes of sizes 2,3,4. Number of ordered pairs in the equivalence relation?",
      "29. All pairs within each class and no pairs across classes, including self-pairs. Count 2²+3²+4²=29."
    ],
    [
      "NAT: Directed path relation on {1,2,3,4} with edges (1,2),(2,3),(3,4). How many pairs in reflexive transitive closure?",
      "10. Reachability gives all pairs i<j, count C(4,2)=6. Reflexivity adds 4 loops, total 10."
    ]
  ],
  "cs-math/sets/functions": [
    [
      "NAT: Number of surjections from 4-element set onto 3-element labeled set?",
      "36. Total 3⁴=81; subtract functions missing at least one target (3·2⁴), restore missing two (3·1⁴). 81−48+3=36."
    ],
    [
      "NAT: f(x)=2x+1, g(x)=x² over R. Number of real x with (g∘f)(x)=(f∘g)(x)?",
      "2. (2x+1)²=2x²+1 gives 2x²+4x=0, x=0,−2. Thus composition need not commute."
    ]
  ],
  "da-ai/logic/propositional-logic": [
    [
      "MSQ: KB={A→B,B→C,¬C}. A KB entails ¬A; B entails ¬B; C entails A∨B; D satisfiable.",
      "A,B,D. ¬C and B→C imply ¬B by modus tollens, then ¬A from A→B. All false assignment satisfies KB; it falsifies A∨B."
    ],
    [
      "NAT: CNF KB=(P∨Q)∧(¬P∨R)∧¬R. How many models over P,Q,R?",
      "1. Unit ¬R sets R=false. Second clause forces P=false. First forces Q=true. Unique assignment; unit propagation yields model."
    ]
  ],
  "da-ai/logic/predicate-logic": [
    [
      "MSQ: KB={∀x Human(x)→Mortal(x),Human(ada),¬Mortal(bob)}. A Mortal(ada); B ¬Human(bob); C Human(bob); D every mortal human. Which entailed?",
      "A,B. Instantiate first rule at ada and bob, then modus ponens and modus tollens respectively. C contradicts inferred ¬Human(bob); converse D is not stated."
    ],
    [
      "MCQ: Resolve clauses ¬Parent(x,y)∨Ancestor(x,y) and Parent(ana,bob). A Ancestor(ana,bob); B Parent(bob,ana); C ¬Ancestor(ana,bob); D Ancestor(bob,ana).",
      "A. Unify Parent(x,y) with ground fact Parent(ana,bob) using substitution {x↦ana,y↦bob}. Complementary literals cancel; remaining instantiated literal is Ancestor(ana,bob)."
    ]
  ]
};
for (const lesson of window.deepLessons) {
  const pairs = advanced[lesson.id];
  if (pairs) lesson.practice.push(...pairs.map(([q,a]) => ["Original GATE-style · "+q,a]));
}
})();

(() => {
  const l=window.deepLessons.find(l=>l.id==="cs-math/logic/propositional-logic");
  l.diagram={kind:"graph",directed:true,caption:"A single violating assignment disproves a tautological implication. Otherwise exhaustive checking establishes validity.",nodes:[{id:"test",label:"Any bad row?",x:160,y:35},{id:"bad",label:"Not a tautology",x:75,y:125},{id:"good",label:"Tautology",x:245,y:125}],edges:[{from:"test",to:"bad",label:"Yes"},{from:"test",to:"good",label:"No"}]};
})();
