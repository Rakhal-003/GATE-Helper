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
window.deepLessons=Object.freeze(lessons);
})();
