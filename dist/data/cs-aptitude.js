// Original common General Aptitude learning material (CS and DA).
(() => {
const lessons=[];
const flow=(caption,...labels)=>({kind:'flow',caption,labels});
const bars=(caption,labels,values)=>({kind:'bars',caption,labels,values});
const F=(expression,meaning)=>({expression,meaning});
function add(id,title,explanation,steps,diagram,headers,rows,formulas,rule,question,solution,answer,trap,practice,type='NAT-style'){
 lessons.push({id:'ga/'+id,title,goal:'Understand and solve '+title.toLowerCase()+' questions from first principles.',source:'Official GATE General Aptitude syllabus; uploaded GATE General Aptitude CS/DA guide (topic-level reference, pages not verified).',prerequisites:['Read the question carefully','Basic arithmetic where applicable'],studio:[],chapters:[{title,explanation,steps,diagram,trace:{headers,rows},formulas,complexity:rule,exam:{type,question,steps:solution,answer,trap},practice}]});
}
add('grammar/basic-grammar-tenses-articles-adjectives','Tenses, articles and adjectives',
['A tense locates an action relative to a time: simple past describes a completed event, present perfect connects a past event with the present, and past perfect places an earlier event before another past event. A time expression helps determine the meaning; do not select a tense by memorizing an isolated word.',
'Articles identify what kind of reference the noun has. A/an introduces one non-specific countable singular noun (choose by sound, as in an hour or a university). The identifies a specific or contextually known item; general plural and noncount nouns often use no article. Adjectives describe nouns: comparative forms compare two, superlatives identify an extreme of a group.',
'Read the whole sentence first: “By the time the bus arrived, Mira had finished the report.” Both events are past, but finishing happened earlier. The sentence makes the ordering explicit.'],
['Find the main noun and verb.','Identify event order and whether a reference is specific.','Select the form that preserves meaning and grammatical agreement.'],
flow('Timeline of two past events','Report finished','Bus arrived','Now'),
['Clue','Decision'],[['By the time','Earlier completed action'],['bus arrived','Simple past'],['report finished before arrival','Past perfect: had finished']],
[],'Grammar choices depend on context and sound, not merely spelling.',
'Choose the best completion: “Yesterday, I met ___ engineer who had designed ___ bridge we crossed.” A: a/a; B: an/the; C: the/an; D: a/the.',
['Engineer begins with a vowel sound.','The relative clause introduces the engineer; choose an.','The bridge is identified by “we crossed”; choose the.'],'B: an/the','Do not choose a/an from spelling alone.',
[['Choose: a/an honest answer.','An; honest starts with a vowel sound.'],['Complete: This is the (tall) of three buildings.','Tallest, because three are compared.']],'MCQ-style');
add('grammar/prepositions-conjunctions-agreement-parts-of-speech','Prepositions, conjunctions and agreement',
['Prepositions express relationships such as position, time or direction: at noon, on Monday, in July. Conjunctions connect clauses or words; because gives a reason, although expresses contrast, and but contrasts alternatives. Determine the relationship before selecting a connector.',
'A sentence has a subject and a predicate. A noun names something, a verb expresses an action or state, an adjective modifies a noun, and an adverb can modify a verb or adjective. Subject–verb agreement follows the grammatical head, not the nearest noun: “The list of names is long.” Names is inside a modifying phrase and is not the subject head.',
'For a coordinated subject, “A and B” usually takes a plural verb. With either/or, agreement often follows the nearer subject; examine the actual construction. A dependent clause cannot normally stand alone as a complete sentence.'],
['Identify the subject head.','Locate the finite verb and match number.','Check the relation expressed by any connector.'],
flow('Sentence structure','The list','of names (modifier)','is long (predicate)'),
['Part','Role'],[['list','Singular head'],['of names','Prepositional modifier'],['is','Singular verb']],
[],'A nearby plural noun does not change the number of a singular subject head.',
'Choose: “The results of the experiment ___ promising, ___ the sample is small.” A: is/although; B: are/although; C: are/because; D: is/because.',
['The head results is plural.','The sentence contrasts positive results with a limitation.','Use are and although.'],'B: are/although','Do not treat experiment as the subject.',
[['The box of pencils (is/are) heavy.','Is; box is the head.'],['Choose a connector: I stayed home ___ I was ill.','Because: expresses reason.']],'MCQ-style');
add('vocabulary/vocabulary-words-idioms-phrases-in-context','Vocabulary and idioms in context',
['The same word can have different meanings in different sentences. For example, “address” may mean a location or deal with a problem. Context supplies evidence through contrast, examples or restatement. Substitute candidate meanings to test whether they preserve both the logical meaning and tone.',
'An idiom has a conventional figurative meaning not obtained by translating every word literally. “On the fence” describes indecision. A phrase may sound plausible but still be inappropriate if the overall sentence means the opposite. Use the surrounding words rather than relying on unfamiliar word roots alone.'],
['Read before and after the word.','Identify context clues and likely tone.','Test each candidate meaning in the original sentence.'],
flow('Context inference','Sentence evidence','Candidate meaning','Substitute','Check coherence'),
['Clue','Inference'],[['Although uncertain','Contrast'],['remained on the fence','Had not decided'],['until more data arrived','Decision postponed']],
[],'Distinguish synonym, antonym and figurative meaning; do not infer a stronger claim than the text supports.',
'“The initial result was promising; however, the team was wary of drawing conclusions from just two trials.” Wary means A: careless, B: cautious, C: delighted, D: indifferent.',
['However signals a limitation.','Only two trials gives a reason for caution.','Cautious fits without changing meaning.'],'B: cautious','Promising does not mean all conclusions are safe.',
[['“Break the ice” in a first meeting?','Start a conversation and reduce awkwardness.'],['“The solution was feasible within the budget.” Feasible?','Possible or practical.']],'MCQ-style');
add('reading/reading-comprehension','Reading comprehension',
['Separate the main claim from evidence, examples and qualifications. A question may ask for a stated fact, an inference, the author’s attitude or the main idea. Treat the passage as the evidence: outside knowledge may be true but is not necessarily supported by the passage.',
'An inference is justified when the given facts make it reasonable. It is different from a guess. Words such as some, all, might and must determine the strength of a claim. “Some trials succeeded” cannot establish that every trial succeeded.',
'Read this original passage: “A library replaced its printed catalogue with searchable records. Visitors found books faster, but the library retained paper lists during power failures. The change improved normal access without eliminating the need for a backup.” The central claim has both a benefit and a qualification.'],
['Identify the main point.','Underline evidence for each candidate.','Reject options that contradict or overstate the passage.'],
flow('Evidence-to-answer','Searchable records','Faster normal access','Paper backup remains'),
['Statement','Support'],[['Visitors found books faster','Explicit'],['Paper never needed','Contradicted'],['Backup is useful during failures','Explicit']],
[],'Choose the best-supported option rather than the most familiar general claim.',
'Based on the library passage, which conclusion is justified? A: digital systems never fail; B: backups remain useful; C: printed books disappeared; D: all visitors prefer paper.',
['The passage says paper lists were retained during failures.','It does not claim universal preference or no failures.','Only B follows directly.'],'B','Do not confuse printed catalogues with printed books.',
[['What is the main benefit?','Faster access to book information.'],['Is cost reduction established?','No; cost is not discussed.']],'MCQ-style');
add('reading/narrative-sequencing','Narrative sequencing',
['A coherent paragraph establishes its topic, develops details, and connects them in a logical order. Pronouns and definite references normally follow the introduction of their referents. Connectors such as first, therefore, subsequently and however provide chronological or causal constraints.',
'Do not arrange sentences solely by chronological guess. A sentence can first describe a result and then explain its cause if connectors allow it. Write dependencies and identify an opening sentence that does not require missing context. Finally reread the complete sequence to ensure every reference makes sense.'],
['Find an independent opening sentence.','Identify reference, time and causal dependencies.','Arrange all items and reread for coherence.'],
flow('Sequence dependencies','Introduce experiment','Describe observations','Interpret results','Conclude'),
['Sentence','Dependency'],[['P: A seed was planted','Opening'],['Q: It was watered daily','After P'],['R: A shoot appeared','After care'],['S: Growth was recorded','After shoot']],
[],'A pronoun like it generally needs an introduced referent; a conclusion requires supporting evidence.',
'Arrange: P: The team tested its prototype. Q: Therefore it revised the design. R: A sensor failed during the test. S: The revised version passed. ',
['P introduces the prototype and test.','R explains the discovered failure; Q is the response.','S follows the revision.'],'P–R–Q–S','Therefore must follow the reason.',
[['Order: A: He opened it; B: Raj received a parcel.','B–A.'],['Which comes first: “Finally they left” or “They arrived at noon”?','They arrived at noon.']],'MCQ-style');
add('interpret/data-interpretation-bar-pie-and-other-graphs','Data interpretation: bars, pie and graphs',
['A bar chart compares category values. A pie chart shows shares of one total: the full circle is 360°. A line graph records ordered observations such as monthly output. Before computing, read the title, unit, axes and legend; an axis that starts above zero can visually exaggerate differences.',
'Absolute change is new minus old. Percentage change uses the old value as denominator. Percentage-point difference subtracts two percentages directly. When comparing shares from different totals, convert to counts before claiming one group is larger.',
'Example: 120, 150 and 180 units sold in three months. The growth from month 1 to month 2 is 30/120 = 25%, but the same absolute increase in month 3 is 30/150 = 20%.'],
['Read units and exact values.','Identify the required denominator.','Compute and check magnitude.'],
bars('Monthly sales in units',['Jan','Feb','Mar'],[120,150,180]),
['Period','Difference','Growth'],[['Jan → Feb','30','25%'],['Feb → Mar','30','20%']],
[F('Growth % = (new − old)/old × 100','Relative change (old ≠ 0).'),F('Pie angle = share × 360°','Share is a fraction of the total.')],'Never compare percentages with different bases without checking totals.',
'A pie chart represents 240 learners; coding is 90° and maths is 120°. How many more learners chose maths?',
['Coding: 240 × 90/360 = 60.','Maths: 240 × 120/360 = 80.','Difference = 20.'],'20','Do not subtract angles and call the difference a count.',
[['Sales rise 80 to 100. Percentage growth?','25%.'],['A 45° sector out of 160 people?','20 people.']]);
add('interpret/2d-and-3d-plots-maps-tables','Tables, maps and 2D/3D plots',
['A table stores values at row–column intersections; headings tell you what each dimension means. A map uses a scale to convert drawn distance to actual distance. A 2D plot associates x with y, and a 3D plot may also encode height or a third measurement. Read all dimensions and avoid mistaking visual perspective for numerical magnitude.',
'When comparing data, fix all dimensions except the one you intend to change. For map questions, convert units before using a scale. A route distance can differ from straight-line distance, especially when movement is constrained to roads or grid edges.'],
['Identify row, column and units.','Extract compared values without mixing categories.','Convert and calculate the requested relation.'],
flow('Reading an original table','Choose region B','Choose year 2','Read 80 units','Compare year 1 (50)'),
['Region','Year 1','Year 2'],[['A','40','60'],['B','50','80'],['Total','90','140']],
[F('Actual distance = map distance × scale factor','For a scale 1:n, use matching length units.'),F('Distance = √(Δx² + Δy²)','Straight-line Euclidean distance in a plane.')],'Use the specified measure: grid distance, straight-line distance or recorded route length.',
'On a 1:50,000 map, two locations are 6 cm apart. What is the straight-line ground distance in km?',
['6 × 50,000 = 300,000 cm.','100,000 cm = 1 km.','300,000/100,000 = 3 km.'],'3','Do not confuse centimeters and meters.',
[['From the table, B’s growth?','60%.'],['Points (0,0) and (3,4): straight-line distance?','5 units.']]);
add('numbers/numerical-computation-and-estimation','Numerical computation and estimation',
['Order of operations matters: evaluate brackets, then powers, then multiplication/division left to right, then addition/subtraction left to right. For fractions, convert to a common denominator before adding; multiplication instead multiplies numerators and denominators.',
'Estimation replaces quantities with nearby convenient numbers to check scale. A precise answer can be wrong by an order of magnitude even if the arithmetic looks convincing. When comparing options, a deliberate bound is stronger than unqualified rounding: if both factors are positive and each is replaced by a larger factor, the product becomes an upper bound.'],
['Simplify exact fractions first.','Estimate scale independently.','Calculate and compare against the estimate.'],
flow('Estimate before exact calculation','49 × 21','≈ 50 × 20','Exactly 1029','Check: near 1000'),
['Expression','Value'],[['49×20','980'],['49×1','49'],['Total','1029']],
[F('a/b + c/d = (ad + bc)/(bd)','Nonzero denominators.')],'Round only as much as needed, and avoid repeated rounding in exact questions.',
'Find (3/4 + 2/3) ÷ (5/6).',['3/4 + 2/3 = 9/12 + 8/12 = 17/12.','Division by 5/6 multiplies by 6/5.','17/12 × 6/5 = 17/10.'],'1.7','Do not add fractions by adding denominators.',
[['Estimate 198 × 51.','About 10,000.'],['Evaluate 18 ÷ 3 × 2.','12; equal precedence left to right.']]);
add('numbers/ratios-and-percentages','Ratios and percentages',
['A ratio a:b expresses relative quantities; if parts total T, their values are aT/(a+b) and bT/(a+b). Percent means per hundred. A percentage calculation needs an identified base: 20% of 50 differs from 20% of 100.',
'Successive percentage changes multiply factors rather than add percentages. A 20% rise followed by a 20% fall gives 1.2 × 0.8 = 0.96, which is a net 4% decrease. Reverse percentages need division by the final multiplier.'],
['Choose convenient base or identify total.','Translate ratios to shares and percentages to multipliers.','Calculate in sequence and verify.'],
bars('Value after +20% and −20%',['Original','Increase','Decrease'],[100,120,96]),
['Stage','Multiplier','Value'],[['Start','1','100'],['Increase','1.2','120'],['Decrease','0.8','96']],
[F('New = old × (1 + r/100)','Signed percentage change.'),F('Part = total × own ratio / sum of ratios','Allocation of a total.')],'A percentage change and its opposite do not cancel unless zero.',
'A price is discounted by 20% and becomes ₹640. Find the original price.',['Let price be x.','0.8x = 640.','x = 640/0.8 = 800.'],'₹800','Adding 20% of the discounted value does not reverse the discount.',
[['Divide 84 in ratio 2:5.','24 and 60.'],['10% increase followed by 10% decrease?','1% decrease.']]);
add('numbers/powers-exponents-and-logarithms','Powers, exponents and logarithms',
['An exponent tells how many times a base is multiplied by itself for positive integers. Negative exponents denote reciprocals for nonzero bases; fractional exponents denote roots when defined. The rules follow by regrouping multiplicative factors, not by simply adding bases.',
'A logarithm reverses exponentiation: log base b of x is the exponent y such that bʸ = x. For real logarithms x > 0, b > 0 and b ≠ 1. A product becomes a sum of logarithms because exponents add under multiplication. A sum does not become a sum of logs.',
'Example: 2³ × 2⁴ = 2⁷ = 128, so log₂ 128 = 7. If a logarithm equation is solved algebraically, substitute back and check the domain.'],
['Write powers using a common base when possible.','Use valid exponent/log identities.','Check any logarithm arguments and verify result.'],
flow('Inverse functions','2⁷','128','log₂ 128','7'),
['Expression','Rewrite'],[['2³ × 2⁴','2⁷'],['128 ÷ 2²','2⁵'],['log₂ 32','5']],
[F('aᵐ aⁿ = aᵐ⁺ⁿ','Same nonzero base where defined.'),F('log_b(xy) = log_b x + log_b y','Positive arguments and valid base.'),F('log_b x = log_c x / log_c b','Change of base.')],'Check domains and never distribute logarithm over addition.',
'Solve log₂ x + log₂ 4 = 5.',['Combine: log₂(4x) = 5, x > 0.','4x = 2⁵ = 32.','x = 8, valid.'],'8','log₂(x+4) is a different expression.',
[['Compute 3⁻².','1/9.'],['Solve 5ˣ = 125.','x = 3.']]);
add('counting/permutations-and-combinations','Permutations and combinations',
['The multiplication principle counts successive choices: if each of m choices can be followed by n choices, there are mn possibilities. If order matters, count ordered arrangements, called permutations. If order does not matter, each distinct group has been counted r! times in ordered selections, so divide by r!.',
'Ask whether objects are distinct and whether repetition is allowed. A three-character code can have leading zero unless the question specifies a three-digit number. For a committee, swapping its members produces the same committee; assigned roles make the order meaningful.'],
['Determine whether order matters.','Check repetition and restrictions.','Count allowed choices or divide by overcount.'],
flow('Three distinct items','First choice: 3','Second choice: 2','Third choice: 1','6 arrangements'),
['Selection','Count'],[['Ordered pair from 4','4×3=12'],['Unordered pair','12/2=6']],
[F('nPr = n!/(n−r)!','Ordered distinct selections.'),F('nCr = n!/[r!(n−r)!]','Unordered groups, 0 ≤ r ≤ n.')],'Use separate cases for constraints; avoid counting the same group twice.',
'From 6 students select a leader and a deputy. How many assignments?',['Leader has six choices.','Deputy has five remaining choices.','6×5 = 30.'],'30','6C2 = 15 counts unordered pairs, not roles.',
[['Choose 3 from 5 without roles.','10.'],['Four-letter passwords using A/B with repetition?','2⁴ = 16.']]);
add('numbers/series','Number series',
['A sequence is a list in a specified order; a series is the sum of its terms. Arithmetic sequences have constant differences; geometric sequences have constant ratios when nonzero. More complicated patterns may use changing differences, alternating subsequences, squares or combinations of rules.',
'A finite list can fit many mathematical rules, so pattern questions assume a simple consistent rule. Check every displayed term rather than extending only the last pair. When asked for a sum, do not return the next term.'],
['Calculate differences and ratios.','Test alternate positions or differences of differences if needed.','Verify the simplest rule on all known terms.'],
flow('Second differences','2, 5, 10, 17','3, 5, 7','next difference 9','next term 26'),
['Term','Difference'],[['2','—'],['5','3'],['10','5'],['17','7'],['26','9']],
[F('Arithmetic aₙ = a + (n−1)d','Constant difference.'),F('Sₙ = n(a + aₙ)/2','Sum of arithmetic sequence.'),F('Geometric Sₙ = a(1−rⁿ)/(1−r)','r ≠ 1; for r=1 sum is na.')],'Recognize when a question requires sum versus nth term.',
'Find the sum of the first 12 terms of 4, 7, 10, … .',['Difference d=3.','12th term = 4+11×3=37.','Sum = 12(4+37)/2=246.'],'246','Use n−1 in the nth-term formula.',
[['Next term 3, 6, 12, 24.','48.'],['Sum of first 10 positive integers.','55.']]);
add('geometry/mensuration-and-geometry','Mensuration and geometry',
['Geometry describes shapes and their relationships. Perimeter measures boundary length, area measures surface coverage, and volume measures space occupied. Units reflect dimension: cm, cm² and cm³. A scale factor k multiplies lengths by k, areas by k² and volumes by k³.',
'The Pythagorean theorem connects the sides of a right triangle. Similar triangles have equal corresponding angles and proportional sides. A circle has circumference 2πr and area πr². For composite figures, split the shape into disjoint simple parts or subtract the cut-out area.',
'For a box with length 4, width 3 and height 2, the base area is 12, volume 24 and total surface area 2(12+8+6)=52. Do not use the base area as surface area.'],
['Sketch and label the given dimensions.','Select the relevant length, area or volume equation.','Substitute with consistent units and check scale.'],
flow('Box dimensions to measures','4 × 3 base','Base area 12','Height 2','Volume 24'),
['Measure','Calculation'],[['Base area','4×3=12'],['Volume','12×2=24'],['Surface area','2(12+8+6)=52']],
[F('A_triangle = bh/2','Base and perpendicular height.'),F('a² + b² = c²','Right-triangle legs and hypotenuse.'),F('A_circle = πr²; V_cylinder = πr²h','Area and volume.'),F('V_box = lwh; S_box = 2(lw+lh+wh)','Rectangular prism.')],'Check if dimensions are radius or diameter and use appropriate powers for scaled shapes.',
'A cylinder has radius 3 cm and height 8 cm. If every dimension doubles, what is the new volume divided by the original?',
['Original volume = π×9×8.','New volume = π×36×16.','Ratio = 8.'],'8','Volume scales cubically, not linearly.',
[['A triangle has base 10 and height 6. Area?','30.'],['Circle diameter 14. Radius?','7.']]);
add('statistics/elementary-statistics-and-probability','Elementary statistics and probability',
['Statistics summarizes a dataset. The mean balances total over count; the median is the middle value after sorting (average the two middle values for even count); the mode is the most frequent value. Spread describes variation. Variance averages squared deviations from the mean for a population; standard deviation returns to original units.',
'Probability measures chance under stated assumptions. For equally likely outcomes it is favorable outcomes divided by total outcomes. Disjoint events cannot both occur; independent events do not alter each other’s probabilities. These are different conditions. Addition uses inclusion–exclusion, multiplication for independent events.',
'Example: data 2,4,4,10 have mean 5, median 4 and mode 4. The outlier 10 raises the mean more than the median. For a fair die A={2,4,6}, B={4,5,6}; both occur in {4,6}.'],
['Identify population, sample or outcome space.','Compute the relevant summary or count.','Check probability is between zero and one.'],
bars('Frequencies of 2,4,4,10',['2','4','10'],[1,2,1]),
['Value','Deviation from mean 5','Squared'],[['2','−3','9'],['4','−1','1'],['4','−1','1'],['10','5','25']],
[F('Mean = Σx/n; population variance = Σ(x−μ)²/n','Use n−1 for conventional sample variance.'),F('P(A∪B)=P(A)+P(B)−P(A∩B)','Avoid double-counting intersection.'),F('P(A∩B)=P(A)P(B)','Only for independent events.')],'Always state assumptions about fairness, independence and replacement.',
'A bag has 3 red and 2 blue balls. Two are drawn without replacement. Probability both red?',
['First red probability 3/5.','After red, two red remain among four balls.','Multiply: 3/5 × 2/4 = 3/10.'],'0.3','Without replacement changes the denominator.',
[['Mean of 2,4,9?','5.'],['Fair coin twice: at least one head?','3/4.']]);
add('reasoning/logic-deduction-and-induction','Logic, deduction and induction',
['Deduction derives a conclusion that must follow from premises: all engineers are graduates; Mira is an engineer; hence Mira is a graduate. Inductive reasoning generalizes from observed evidence and can be useful without guaranteeing a universal claim. One counterexample disproves a universal statement.',
'A conditional P implies Q is false only when P holds and Q fails. Its contrapositive not Q implies not P is equivalent. Its converse Q implies P need not be true. In set language, “all A are B” says A is inside B, not that B is inside A.'],
['Write premises in symbols or sets.','Identify required conclusion and inference direction.','Try a counterexample to any unsupported conclusion.'],
flow('Valid implication chain','A ⊆ B','B ⊆ C','Therefore A ⊆ C'),
['Premise','Consequence'],[['All A are B','A ⇒ B'],['All B are C','B ⇒ C'],['Item in A','Item in C']],
[F('P ⇒ Q ≡ ¬Q ⇒ ¬P','Contrapositive.'),F('P ⇒ Q ≠ Q ⇒ P in general','Converse is not guaranteed.')],'Deductive validity is about implication, not whether premises are factually true.',
'All roses are plants. Some plants are tall. Must some roses be tall? A: yes; B: no, not logically required.',
['Roses form a subset of plants.','Tall plants may lie entirely outside the rose subset.','The conclusion is not required.'],'B','“Some plants” need not include roses.',
[['If P implies Q and Q is false, what follows?','P is false.'],['Five observed swans are white. Does this prove all swans white?','No; induction alone does not prove the universal claim.']],'MCQ-style');
add('reasoning/analogy','Analogical reasoning',
['An analogy asks for the relationship between two things, then applies that relationship to another pair. Relations include part–whole, cause–effect, tool–function, category–member and opposite. Describe the relationship in a complete phrase before looking at alternatives.',
'Direction matters: wheel is part of car, but car is not a part of wheel. A superficially related object may be a distractor if it reverses the relation. For abstract analogies with numbers, find a transformation that works consistently.'],
['Express the first relation precisely.','Keep direction and level of abstraction.','Check each candidate against that relation.'],
flow('Part–whole analogy','Page','Book: whole','Petal','Flower: whole'),
['Pair','Relationship'],[['Page : Book','Part → whole'],['Petal : Flower','Part → whole']],
[],'Choose the matching specific relation, not an unrelated association.',
'Compass : Direction :: Thermometer : ? A: heat, B: temperature, C: mercury, D: weather.',
['A compass measures/indicates direction.','A thermometer measures temperature.','Temperature matches the measurement relation.'],'B','Heat and temperature are related but not interchangeable.',
[['Pen : Writing :: Scissors : ?','Cutting.'],['3:9 :: 5:? using square relation.','25.']],'MCQ-style');
add('reasoning/numerical-relations-and-reasoning','Numerical relations and reasoning',
['Translate word relationships into equations or constraints. Define quantities with units and a symbol, then translate phrases like twice, at least or exceeds by. Avoid reversing relations: “A is 5 more than B” means A=B+5.',
'For rates, distance equals speed times time; combined work rates add when workers act independently at constant rates. Average speed is total distance divided by total time, not generally the arithmetic mean of speeds. Comparing quantities by ratios can remove unknown common scales.'],
['Define variables and units.','Build equation from each fact.','Solve, then substitute into the original wording.'],
flow('Work-rate reasoning','A: 1/6 job/day','B: 1/3 job/day','Combined 1/2 job/day','2 days'),
['Worker','Rate'],[['A','1/6'],['B','1/3'],['Together','1/2']],
[F('Distance = speed × time','Constant speed.'),F('Time = 1/(r₁+r₂)','One job with additive constant work rates.')],'Check nonnegative quantities, consistent units and whether simultaneous rates add.',
'A vehicle goes 60 km at 30 km/h and returns 60 km at 60 km/h. Find average speed.',
['Outbound time = 2 h.','Return time = 1 h.','Total speed average = 120/3 = 40 km/h.'],'40','Average of 30 and 60 assumes equal time, not equal distance.',
[['A=2B, A+B=27.','B=9, A=18.'],['A job takes 4 h; another worker alone takes 4 h. Together?','2 h, assuming constant additive rates.']]);
add('spatial/transformation-of-shapes-translate-rotate-scale-mirror','Translation, rotation, scaling and reflection',
['A translation shifts every point by the same vector without changing size or orientation. A rotation turns points about a specified center, retaining distances and angles; a reflection flips orientation across a line. Scaling multiplies coordinates relative to a center and changes size by the stated factor.',
'For a point (x,y), a 90° counterclockwise rotation about the origin gives (−y,x). A reflection about the x-axis gives (x,−y). Order matters: translating before rotating usually gives a different position from rotating first. Follow the referenced center and direction.'],
['Choose a coordinate reference and mark vertices.','Apply each transformation in the given order.','Check distances, orientation and scale.'],
{kind:'graph',caption:'Original right triangle A(0,0), B(2,0), C(0,1) and its counterclockwise rotation; A is shared.',nodes:[{id:'a',label:'A / A′',x:160,y:155},{id:'b',label:'B',x:300,y:155},{id:'c',label:'C',x:160,y:85},{id:'bp',label:'B′',x:160,y:15},{id:'cp',label:'C′',x:90,y:155}],edges:[{from:'a',to:'b'},{from:'b',to:'c'},{from:'c',to:'a'},{from:'a',to:'bp'},{from:'bp',to:'cp'},{from:'cp',to:'a'}]},
['Point','Before','After 90° CCW'],[['A','(0,0)','(0,0)'],['B','(2,0)','(0,2)'],['C','(0,1)','(−1,0)']],
[F('Translation: (x,y)→(x+a,y+b)','Shift by vector (a,b).'),F('90° CCW: (x,y)→(−y,x)','About origin.'),F('Reflection in y-axis: (x,y)→(−x,y)','Horizontal flip.'),F('Scale k: (x,y)→(kx,ky)','About origin.')],'For non-origin centers shift to origin first and undo shift afterward.',
'Point (2,3) rotates 90° clockwise about origin and then reflects across x-axis. Final point?',
['Clockwise rule (x,y)→(y,−x).','Rotation gives (3,−2).','Reflection flips y: (3,2).'],'(3,2)','Do not swap operation order.',
[['Reflect (−4,1) in y-axis.','(4,1).'],['Scale a square by factor 3. Area factor?','9.']],'MCQ-style');
add('spatial/assembling-and-grouping','Assembling and grouping shapes',
['Assembly problems test whether pieces can form a target without gaps or overlaps. Start with invariants: total area, boundary lengths and distinctive angles. A necessary condition such as equal area does not guarantee a fit; the arrangement must also match the boundary.',
'For cube nets, a valid fold must assign six squares to six distinct faces. Neighboring squares share a cube edge; opposite faces do not touch. Trace folds systematically and track orientation rather than mentally flipping several pieces at once. A reflected piece is allowed only when the problem permits turning it over.'],
['Count area and identify matching edges.','Test candidate rotations or allowed reflections.','Check final adjacency and absence of overlap.'],
{kind:'graph',caption:'Four unit-square pieces form a 2×2 square; lines show shared sides.',nodes:[{id:'a',label:'A',x:180,y:65},{id:'b',label:'B',x:300,y:65},{id:'c',label:'C',x:180,y:165},{id:'d',label:'D',x:300,y:165}],edges:[{from:'a',to:'b'},{from:'a',to:'c'},{from:'b',to:'d'},{from:'c',to:'d'}]},
['Check','Result'],[['Total area','4 square units'],['Shared edges','4'],['Outside perimeter','16−2×4=8']],
[F('Perimeter = total piece perimeter − 2×shared edge length','Nonoverlapping union along full edges.')],'Matching area alone is insufficient for an exact assembly.',
'Four unit squares form a straight 1×4 rectangle. What is its perimeter?',
['Four squares have individual perimeter total 16.','Three full unit edges are shared.','16−6=10.'],'10','Count shared boundaries twice in the starting total.',
[['Can three unit squares tile a 2×2 square?','No, areas 3 and 4 differ.'],['Can opposite faces of a cube share an edge?','No.']]);
add('spatial/paper-folding-and-cutting','Paper folding and cutting',
['A fold reflects one part of a sheet over a crease. A hole punched through folded layers produces matching holes when unfolded. Work backwards through the folds: each reflected copy is created across the crease that was last folded.',
'If a hole lies exactly on the crease, its reflection coincides instead of creating two distinct positions. Multiple folds can double the number of holes at each step only when every reflected location is distinct and the punch passes through all layers. Track the layers and boundaries.',
'For a square [−2,2]×[−2,2], fold left onto right around x=0 and lower onto upper around y=0. A punch at (1,1) in the folded quadrant produces four symmetrically placed holes.'],
['Mark creases and folded region.','Undo the most recent fold and reflect holes.','Undo earlier folds; remove duplicate positions.'],
{kind:'graph',caption:'Four holes revealed after two perpendicular folds; center marks crease intersection.',nodes:[{id:'a',label:'(−1,1)',x:85,y:30},{id:'b',label:'(1,1)',x:250,y:30},{id:'c',label:'(−1,−1)',x:85,y:195},{id:'d',label:'(1,−1)',x:250,y:195},{id:'o',label:'Creases',x:167.5,y:112.5}],edges:[{from:'a',to:'b'},{from:'a',to:'c'},{from:'b',to:'d'},{from:'c',to:'d'}]},
['Unfold stage','Locations'],[['Punch','(1,1)'],['Undo y fold','(1,1), (1,−1)'],['Undo x fold','(±1,±1)']],
[F('Reflection over x=a: x′=2a−x','y unchanged.'),F('Distinct holes ≤ 2ᶠ','f folds, one punch through all layers; duplicates may reduce count.')],'Work backward and count distinct locations, not only layers.',
'The same two folds are used, but punch center lies at (0,1). How many distinct hole centers on unfolding?',
['Undo y fold: (0,1) and (0,−1).','Undo x fold: points on x=0 remain unchanged.','Two distinct centers.'],'2','A hole on the crease is its own mirror center.',
[['One fold, punch off crease through two layers.','Two hole centers.'],['Reflect (3,2) over x=1.','(−1,2).']]);
add('spatial/patterns-in-2d-and-3d','Patterns in 2D and 3D',
['Spatial patterns are generated by rules such as rotation, reflection, addition of cells or alternating color. Separate position, orientation, count and shading so changes in one attribute do not hide another. In a repeated sequence, each attribute may be periodic with a different period.',
'A solid assembled from cubes can be studied layer by layer. Visible cubes do not necessarily equal total cubes: a stated solid rectangular block includes all internal cells. When a large cube is painted on all faces and cut into smaller equal cubes, corners have three painted faces, non-corner edge pieces two, face-interior pieces one, and internal pieces none.',
'For an n×n×n block with n≥2, counts are 8 corners, 12(n−2) edge-interior, 6(n−2)² face-interior, and (n−2)³ internal. They sum to n³.'],
['List changing attributes or count by layers.','Derive a rule and check on all known states.','Apply the rule to the requested state.'],
bars('Painted faces among 4×4×4 small cubes',['3 faces','2 faces','1 face','0 faces'],[8,24,24,8]),
['Location','Count for n=4'],[['Corners','8'],['Edge interiors','24'],['Face interiors','24'],['Inside','8']],
[F('Corners=8; edge interiors=12(n−2)','n≥2.'),F('Face interiors=6(n−2)²; inside=(n−2)³','All six original faces painted.')],'Do not count corners or edges in face-interior pieces.',
'A 5×5×5 cube is painted outside and cut into unit cubes. Exactly two painted faces?',
['Only non-corner edge cubes qualify.','Each of 12 edges has 5−2=3 eligible pieces.','12×3=36.'],'36','Exclude all corner cubes.',
[['For n=5, no painted faces?','3³=27.'],['Arrow up, right, down, left, then?','Up, repeating clockwise quarter-turns.']]);
window.gaLessons=lessons;
})();

// Original advanced General Aptitude practice (not authenticated previous-year questions).
(() => {
const advanced = {
  "grammar/basic-grammar-tenses-articles-adjectives": [
    [
      "MCQ: By the time ___ university opened its laboratory in 2020, the engineers ___ three prototypes. A an/finished B a/had finished C an/have finished D the/will finish. Assume first mention, no prior context.",
      "B. University begins with consonant sound /y/, so a. The opening is a past event with specified year; the prototypes were already complete, so past perfect had finished."
    ],
    [
      "MCQ: Of the three proposals, Mira’s was ___ practical, but she ___ the estimated cost before submitting it yesterday. A more/has not checked B most/had not checked C the most/had not checked D the more/would not check.",
      "C. Comparing three proposals requires superlative with the. Checking was supposed to precede the completed submission yesterday, so past perfect had not checked fits."
    ]
  ],
  "grammar/prepositions-conjunctions-agreement-parts-of-speech": [
    [
      "MCQ: The collection of maps ___ stored ___ the archive; ___ several sheets are damaged, researchers still use them. A are/at/because B is/in/although C is/on/because D are/in/although.",
      "B. Singular head collection requires is. Objects stored inside an archive are in it. Although signals contrast between damage and continued use."
    ],
    [
      "MCQ: Neither the technician nor the researchers ___ available ___ Monday, ___ the calibration was postponed. A was/in/although B were/on/so C were/at/because D was/on/so.",
      "B. With neither/nor, nearest subject researchers takes plural were. Days use on. The postponement is the consequence, so use so."
    ]
  ],
  "vocabulary/vocabulary-words-idioms-phrases-in-context": [
    [
      "MCQ: “The engineer was candid about flaws but sought to mitigate their impact rather than conceal them.” Candid and mitigate mean: A frank/reduce B secretive/expand C doubtful/hide D cheerful/measure.",
      "A. Being open about flaws contrasts with concealment: candid means frank. Working on their impact rather than hiding them means reducing the harm, mitigate."
    ],
    [
      "MCQ: “The tempting shortcut proved a red herring; the real fault lay in the input parser, which the team had overlooked.” Red herring means A visual clue B misleading distraction C verified solution D urgent task.",
      "B. The shortcut distracted from the actual cause, the parser. The idiom means a misleading distraction, not necessarily deliberate."
    ]
  ],
  "reading/reading-comprehension": [
    [
      "MCQ: A town tested two streetlights. LEDs consumed 40% less electricity per hour than older lights, but because the town kept them on longer, total month-one energy use fell by only 10%. The council plans a second trial. Which is supported? A efficiency guarantees 40% monthly savings B operating duration influences actual savings C council rejected LEDs D all streets got LEDs.",
      "B. Per-hour energy use and total energy use differ when duration changes. The reported 10% total fall proves A unsupported; second trial is not rejection nor evidence of universal installation."
    ],
    [
      "MCQ: “An online course supplied optional hints. Students who used hints scored higher on a later test, but the researchers did not randomly assign hint use. They advised further study before changing policy.” Which conclusion follows? A hints caused the improvement B hints were associated with better scores, causation uncertain C hints had no effect D all students used hints.",
      "B. The score comparison is observational. Without random assignment, motivation or prior knowledge may confound effects. Association is established, not causation or absence of effect."
    ]
  ],
  "reading/narrative-sequencing": [
    [
      "MCQ: Arrange P: Consequently, she revised the sampling method. Q: The revised method reduced the discrepancy. R: An analyst compared two sensors. S: One sensor repeatedly reported higher values. A RSPQ B RPSQ C SRQP D PRSQ.",
      "A. R introduces analyst/sensors. S identifies problem, then consequently introduces response P, and revised method in Q refers back to P."
    ],
    [
      "MCQ: Arrange P: The team replaced that component. Q: A drone repeatedly lost altitude. R: This resolved the problem on its next flight. S: Inspection revealed a damaged motor. A QPSR B SQRP C QSPR D PQSR.",
      "C. Q introduces fault. S diagnoses motor; that component refers to motor in P. This in R refers to replacement and reports later outcome."
    ]
  ],
  "interpret/data-interpretation-bar-pie-and-other-graphs": [
    [
      "NAT: Study hours by month A=40,B=60,C=50. A pie chart represents their sum. Angle for B minus angle for C, in degrees?",
      "24. Total 150. Angle difference=(60−50)/150×360=24°. Compare counts within common total."
    ],
    [
      "NAT: Two bar charts report total sales 400 in year 1 and 500 in year 2; category X share falls from 30% to 28%. By what percentage did X sales increase?",
      "16⅔%. Counts 120 then 140. Absolute increase 20; percentage change uses original count 20/120×100=16⅔, despite share falling."
    ]
  ],
  "interpret/2d-and-3d-plots-maps-tables": [
    [
      "NAT: Map scale 1:25,000. Route goes 6 cm east then 8 cm north. Straight-line ground distance in km?",
      "2.5. Map displacement √(6²+8²)=10 cm; actual 250,000 cm=2.5 km. Route length would be 3.5 km."
    ],
    [
      "NAT: Points A=(1,2,3), B=(4,6,3), C=(4,6,15). Ratio of path length A→B→C to direct AC?",
      "17/13. AB=√(3²+4²)=5, BC=12, path 17. AC=√(3²+4²+12²)=13."
    ]
  ],
  "numbers/numerical-computation-and-estimation": [
    [
      "NAT: A 1,200-unit batch loses 2.5% in inspection and then 10% of remaining units are rejected. How many are accepted?",
      "1053. First retains 1200×.975=1170; next retains 1170×.9=1053. Do not add rejection rates."
    ],
    [
      "NAT: Estimate 19.8×50.2/4.98 by rounding each input to nearest integer. What absolute difference from exact rational expression, to nearest tenth?",
      "0.4. Rounded result=20×50/5=200. Exact=993.96/4.98≈199.5904; absolute difference≈.4096→0.4."
    ]
  ],
  "numbers/ratios-and-percentages": [
    [
      "NAT: A mixture contains milk/water 3:2, total 25 L. Add water only until ratio 1:1, then remove 6 L mixed liquid. Milk remaining in litres?",
      "12. Initially milk 15 L, water 10 L. Add 5 L water to equalize; remove 6 L half milk, i.e. 3 L; 12 L left."
    ],
    [
      "NAT: Price increases 25%, then falls 20%, then sales tax 10% applied. Final price as percentage of original?",
      "110. Multipliers 1.25×.8×1.1=1.10; the first two changes cancel due to different bases."
    ]
  ],
  "numbers/powers-exponents-and-logarithms": [
    [
      "NAT: If 2ˣ=8 and 4ʸ=32, find log₂(2ˣ·4ʸ).",
      "8. x=3, 2y=5. Product 8·32=256=2⁸, log₂=8."
    ],
    [
      "NAT: Solve log₂(x−1)+log₂(x+1)=3. Find x.",
      "3. Domain x>1. Product (x−1)(x+1)=2³=8, x²=9. Reject −3 outside domain."
    ]
  ],
  "counting/permutations-and-combinations": [
    [
      "NAT: Five distinct people sit in a row. How many arrangements place A and B apart?",
      "72. Total 5!=120; adjacent pair treated as one block yields 4!×2=48; subtract."
    ],
    [
      "NAT: Choose 4 from 5 women and 4 men with at least two women. Number of committees?",
      "105. Sum C(5,2)C(4,2)=60, C(5,3)C(4,1)=40, C(5,4)C(4,0)=5. Cases disjoint, sum 105."
    ]
  ],
  "numbers/series": [
    [
      "NAT: Sequence is arithmetic on odd positions and geometric on even positions: 3,2,7,6,11,18,15,54,… . Sum terms 9 and 10?",
      "181. Odd positions add 4, next 19. Even positions multiply 3, next 162. Sum 181."
    ],
    [
      "NAT: First term of AP 7, fifth term 19. Sum first 20 terms?",
      "710. Common difference (19−7)/4=3. Twentieth=7+19×3=64; sum=20(7+64)/2=710."
    ]
  ],
  "geometry/mensuration-and-geometry": [
    [
      "NAT: A 10 m×8 m rectangular garden includes a uniform internal path of width 1 m around edges. Path area?",
      "32 m². Outer area 80; inner rectangle 8×6=48, subtract 32. Corner overlap avoided."
    ],
    [
      "NAT: A solid cylinder radius 3 cm height 12 cm melted into spheres radius 1 cm. Ignoring loss, number of spheres?",
      "81. Cylinder volume=π·9·12=108π. Sphere volume=4π/3. Divide 108π by 4π/3=81."
    ]
  ],
  "statistics/elementary-statistics-and-probability": [
    [
      "NAT: Average score of 8 students is 70 and 12 students is 80. Two groups disjoint. Combined mean?",
      "76. Weighted total=8·70+12·80=1520. Divide by 20=76; unweighted mean 75 is incorrect."
    ],
    [
      "NAT: Two fair dice rolled. Given that at least one die is 6, probability sum at least 10?",
      "5/11. Conditional outcomes: six with first 6 plus six with second 6 minus duplicate (6,6)=11. Favorable (6,4),(6,5),(6,6),(4,6),(5,6)=5."
    ]
  ],
  "reasoning/logic-deduction-and-induction": [
    [
      "MCQ: All trained staff can use the tool. Some trained staff are volunteers. No volunteers can approve purchases. Which necessarily follows? A all tool users volunteers B some tool users cannot approve purchases C no trained staff can approve purchases D all purchasers trained.",
      "B. Select the guaranteed trained volunteer; trained implies tool access, volunteer implies cannot approve. One witness establishes B; universal claims A,C,D unsupported."
    ],
    [
      "MCQ: A machine works only if electricity is present. Electricity is present. What follows? A machine must work B machine cannot work C working is possible but not guaranteed D machine is broken.",
      "C. “Only if” is machine works→electricity; electricity alone is necessary, not sufficient. Both working and not working are consistent."
    ]
  ],
  "reasoning/analogy": [
    [
      "MCQ: Compass : direction :: barometer : ? A distance B pressure C temperature D speed. A second analogy “thermometer : temperature” uses same relation.",
      "B. Match instrument to measured quantity, not shape or unit. Compass indicates direction, barometer measures pressure and thermometer measures temperature."
    ],
    [
      "MCQ: Book : chapter :: hour : minute. Relation? Which follows same pattern? A forest : tree B teacher : pupil C rain : umbrella D key : lock.",
      "A. A whole is composed of repeated constituent units, chapters in book and minutes in hour. Forest consists of trees; others are association, use or interaction."
    ]
  ],
  "reasoning/numerical-relations-and-reasoning": [
    [
      "NAT: Three machines produce 120 parts in 8 hours at equal constant rates. How many parts do five machines produce in 6 hours?",
      "150. Rate per machine-hour=120/(3·8)=5. Five machines for six hours use 30 machine-hours; output 150."
    ],
    [
      "NAT: Four workers finish a task in 15 days. After 5 days, one leaves. Remaining days to finish if rates equal constant?",
      "40/3. Total 60 worker-days; first period 20, remaining 40. Three workers deliver 3 worker-days/day, need 40/3 more days."
    ]
  ],
  "spatial/transformation-of-shapes-translate-rotate-scale-mirror": [
    [
      "NAT: Point (2,−3) reflected across y-axis then rotated 90° counterclockwise about origin, then translated by (1,2). Find final x+y.",
      "4. Reflect→(−2,−3); rotate using (x,y)→(−y,x) gives (3,−2); translate→(4,0); sum 4."
    ],
    [
      "NAT: Triangle has area 6. Scale horizontal coordinates by 2, vertical by 3, then reflect about x-axis. New area?",
      "36. Area scales by absolute determinant |2·3|=6; reflection preserves unsigned area despite reversing orientation."
    ]
  ],
  "spatial/assembling-and-grouping": [
    [
      "NAT: Twelve unit squares arranged edge-to-edge in a solid 3×4 rectangle. How many shared edges between pieces?",
      "17. Within each of 3 rows there are 3 shared vertical edges (9); between the 3 rows are 2 interfaces each length 4 (8), total 17."
    ],
    [
      "NAT: A 4×4 grid of unit squares forms a solid block. Remove all four corner squares. Number of perimeter unit segments remaining?",
      "16. Original perimeter 16. Removing each nonadjacent corner removes 2 exposed edges but reveals 2 edges of neighbors. Net zero per corner."
    ]
  ],
  "spatial/paper-folding-and-cutting": [
    [
      "NAT: A square folded along its vertical midline, then horizontal midline. Punch two distinct holes strictly inside the folded quarter and not on creases. Number of holes after unfolding?",
      "8. Each interior punch yields four reflection images, one in each quadrant. Distinct interior positions in a single quadrant cannot coincide after reflection."
    ],
    [
      "NAT: Square centered at origin folded along x=0 then y=0. Punch one hole on x=0 at y=2, away from corner. How many distinct holes after unfold?",
      "2. Reflection in y=0 gives (0,−2); reflection across x=0 leaves both unchanged. A crease punch need not produce four."
    ]
  ],
  "spatial/patterns-in-2d-and-3d": [
    [
      "NAT: A 6×6×6 cube painted on every face is cut into unit cubes. Number with exactly one painted face?",
      "96. Each of six faces has (6−2)²=16 interior unit squares excluding edges; 6×16=96."
    ],
    [
      "NAT: A 4×4×4 painted cube cut into units. Number having at least two painted faces?",
      "32. Exactly two: 12 edges each with (4−2)=2 noncorner cubes, total 24. Three faces at 8 corners. Sum 32."
    ]
  ]
};
for(const lesson of window.gaLessons){const pairs=advanced[lesson.id.replace("ga/","")];if(pairs)lesson.chapters[0].practice.push(...pairs.map(([q,a])=>["Original GATE-style · "+q,a]));}
})();
(() => {
 const l=window.gaLessons.find(l=>l.id==='ga/vocabulary/vocabulary-words-idioms-phrases-in-context');
 l.chapters[0].diagram={kind:'graph',directed:true,caption:'Substitute the candidate meaning into the original sentence. If coherence fails, eliminate it; if it fits, compare with any remaining plausible options.',nodes:[{id:'candidate',label:'Substitute',x:160,y:25},{id:'decision',label:'Meaning fits?',x:160,y:85},{id:'no',label:'Eliminate',x:75,y:160},{id:'yes',label:'Keep candidate',x:245,y:160}],edges:[{from:'candidate',to:'decision'},{from:'decision',to:'no',label:'No'},{from:'decision',to:'yes',label:'Yes'}]};
})();
