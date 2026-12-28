// DA math-only lessons. Original examples and diagrams, with paper-specific IDs.
(() => {
const data=[];
const f=(expression,meaning)=>({expression,meaning});
const exam=(type,skill,question,steps,answer,trap)=>({type,skill,question,steps,answer,trap});
const flow=(caption,...labels)=>({kind:'flow',caption,labels});
const bars=(caption,labels,values)=>({kind:'bars',caption,labels,values});
const plot=(caption,points,xLabel='x',yLabel='y')=>({kind:'plot',caption,points,xLabel,yLabel});
const table=(caption,headers,rows,focus)=>({caption,headers,rows,...(focus===undefined?{}:{focus})});
const source=(ref)=>'GATE 2027 DA syllabus (official, uploaded), '+ref+'; original illustrations and exercises.';
function add(id,title,ref,goal,predict,idea,reasoning,formulas,visual,diagram,worked,examQuestion,mistake,practice,revision){
 data.push({id,title,source:source(ref),goal,predict,idea,reasoning,formulas,visual,diagram,worked,exam:examQuestion,mistake,practice,revision});
}
add('da-prob/count/probability-axioms-sample-space-and-events',
'Probability axioms, sample space and events','Section 1; R03 §§24.2–24.3 (printed pp. 1015–1024)',
'Describe which outcomes are possible and justify probability calculations from axioms.',
'If a model assigns probabilities 0.4, 0.4 and 0.4 to its three exclusive exhaustive outcomes, can it be valid?',
'An experiment selects one outcome from its sample space Ω. An event is a subset of Ω. A probability measure attaches a number to each event, describing the chance that the selected outcome belongs to that event. For example, a prediction may be true positive, false positive, true negative or false negative. These four outcomes are exclusive and exhaustive if exactly one classification is made.',
['Begin by identifying the elementary outcomes. For a fair die, Ω={1,2,3,4,5,6}; the event E=even contains 2,4,6. Equal likelihood is a model assumption, not an axiom.',
 'The three axioms require nonnegative probability, P(Ω)=1, and countable additivity for pairwise disjoint events. The empty event has probability zero. Since A and its complement partition Ω, their probabilities add to one.',
 'For overlapping A and B, split their union into mutually disjoint pieces A only, A∩B and B only. Adding P(A) and P(B) counts their intersection twice, so subtract it once.',
 'If A⊆B, B is the disjoint union of A and B\\A, so P(A)≤P(B). A continuous model may assign zero probability to individual outcomes even though they belong to the sample space.'],
[f('P(A) ≥ 0; P(Ω)=1','Nonnegativity and normalization. Probability cannot exceed one.'),f('P(⋃ᵢ Aᵢ)=Σᵢ P(Aᵢ)','Countable additivity when all Aᵢ are pairwise disjoint.'),f('P(Aᶜ)=1−P(A)','Complement with respect to Ω.'),f('P(A∪B)=P(A)+P(B)−P(A∩B)','Inclusion-exclusion for overlapping events.')],
table('Classify 100 predictions; probabilities are frequencies divided by 100.',['Outcome','Count','P'],[['TP','42','0.42'],['FP','8','0.08'],['TN','45','0.45'],['FN','5','0.05']]),
bars('The exclusive outcome masses total 1.00.', ['TP','FP','TN','FN'],[.42,.08,.45,.05]),
{question:'For the table, find P(predicted positive), P(actual positive) and P(either).',steps:['Predicted positives are TP and FP: 0.42+0.08=0.50.','Actual positives are TP and FN: 0.42+0.05=0.47.','Intersection is TP alone, 0.42. The union is 0.50+0.47−0.42=0.55.','Check the complement: TN=0.45, so 1−0.45=0.55.']},
exam('NAT-style','Recognize overlap, then apply inclusion-exclusion.','In a population, P(A)=0.60, P(B)=0.35 and P(A∩B)=0.15. Find P(neither A nor B).',['Compute the union: 0.60+0.35−0.15=0.80.','Complement of the union is the event neither happens.','1−0.80=0.20.'],'0.20','Subtract the intersection before taking the complement.'),
'Using favorable outcomes / total outcomes without an equal-likelihood assumption.',
[['Can P(A)=1.1?','No, normalization and nonnegativity imply P(A)≤1.'],['If A⊆B and P(B)=0.4, can P(A)=0.5?','No. P(A)≤P(B).'],['P(A)=0.3, P(B)=0.6 and events disjoint. Find P(A∪B).','0.9, since the overlap is zero.']],
'Define Ω and events, check total probability, partition overlapping events before counting.');
add('da-prob/count/independent-and-mutually-exclusive-events',
'Independent versus mutually exclusive events','Section 1; R03 §§24.2–24.3; R56 §2.2.4 (topic listed in contents)',
'Distinguish lack of overlap from lack of probabilistic dependence.',
'Two events each have nonzero probability but cannot occur together. Are they independent?',
'Mutual exclusion says events have empty intersection: observing one rules out the other. Independence says that learning one event occurred does not alter the chance of the other. These properties answer different questions. In data analysis, independent sampling assumptions determine whether probabilities can be multiplied.',
['For nonzero P(B), independence is equivalent to P(A|B)=P(A): knowledge of B leaves the chance of A unchanged. Use P(A∩B)=P(A)P(B) even if a probability is zero.',
 'For disjoint events, P(A∩B)=0. If both P(A) and P(B) are positive, their product is positive, so they are dependent.',
 'Independent events can overlap. With a fair die, A=even and B=multiple of 3 have overlap {6}. Product P(A)P(B)=(1/2)(1/3)=1/6 equals P(A∩B).',
 'For three events, pairwise independence alone need not imply mutual independence. Verify every pair and the triple product. Conditional independence given C may hold or fail even if the original events are dependent.'],
[f('P(A∩B)=P(A)P(B)','Independence test, valid even when an event has probability zero.'),f('A∩B=∅ ⇒ P(A∩B)=0','Mutual exclusion. Zero-probability overlap alone need not imply empty intersection in continuous models.'),f('P(A|B)=P(A∩B)/P(B)','Conditional chance when P(B)>0.')],
table('Fair die example, A=even; B=multiple of 3.',['Outcome','A','B'],[['1','No','No'],['2','Yes','No'],['3','No','Yes'],['4','Yes','No'],['5','No','No'],['6','Yes','Yes']],5),
bars('Both probabilities equal 1/6; multiplying each by six gives the same outcome-equivalent count.', ['6P(A∩B)','6P(A)P(B)'],[1,1]),
{question:'Draw one card from {R1,R2,B1,B2}, equally likely. Test whether R=red and N=number 1 are independent and mutually exclusive.',steps:['P(R)=2/4=1/2; P(N)=2/4=1/2.','The overlap is {R1}, so P(R∩N)=1/4.','The product is 1/4, equal to the overlap, so independent.','They are not mutually exclusive because R1 lies in both.']},
exam('MSQ-style','Distinguish logical exclusion and probability factorization.','Let P(A)=0.4 and P(B)=0.5, and A,B independent. Which are true? (a) P(A∩B)=0.20 (b) P(A∪B)=0.9 (c) P(A|B)=0.4 (d) A,B are mutually exclusive.',['Independent-product overlap is 0.4×0.5=0.2, so (a) true.','Union is 0.4+0.5−0.2=0.7, so (b) false.','Conditional probability is 0.2/0.5=0.4, so (c) true.','Overlap positive, so (d) false.'],'(a), (c)','Do not substitute addition for multiplication when the events are independent.'),
'Interpreting “independent” as “cannot happen simultaneously.”',
[['Can two positive-probability disjoint events be independent?','No, their overlap is zero but their product is positive.'],['P(A)=0.2 and P(B)=0.4, independent. Find P(Aᶜ∩B).','(1−0.2)×0.4=0.32; complements preserve independence.'],['If P(A∩B)=0.12 and P(A)=0.3, P(B)=0.4, test independence.','Yes, 0.3×0.4=0.12.']],
'Compare intersection with product. Use overlap for disjointness and product for independence.');
add('da-prob/joint/marginal-conditional-and-joint-probability',
'Joint, marginal and conditional probability','Section 1; R03 §24.9 (printed pp. 1051–1060)',
'Extract probabilities from a joint distribution and condition on observed data.',
'If one entry of a joint probability table is 0.21, is that automatically the conditional probability in its row?',
'A joint distribution attaches mass to pairs of outcomes, such as true class Y and prediction Z. A marginal distribution pools over one variable; a conditional distribution rescales a restricted slice so that the slice sums to one. Each provides a different view of the same data.',
['Write the joint mass p(x,y) in cells. Every cell is nonnegative and the sum across the whole table is one.',
 'Sum across all values of Y to obtain p_X(x). Sum across X to obtain p_Y(y). These are distributions over individual variables.',
 'To learn the distribution of Y given X=x, divide each cell of the x-row by the row total. This is only defined by this ratio if the row total is positive.',
 'If p(x,y)=p_X(x)p_Y(y) holds for every pair of values, X,Y are independent. One coincidental cell equality is insufficient. For continuous variables replace sums by integrals and masses by densities.'],
[f('p_X(x)=Σᵧ p(x,y)','Marginal over X. The sum ranges over all values Y can take.'),f('p(Y=y|X=x)=p(x,y)/p_X(x)','Conditional mass; p_X(x)>0.'),f('p(x,y)=p_X(x)p_Y(y)','Independence exactly when this factorization holds for every pair.')],
table('Joint probabilities of true class and predicted class.',['True \\ Pred','Positive','Negative','Row total'],[['Positive','0.42','0.18','0.60'],['Negative','0.08','0.32','0.40'],['Column total','0.50','0.50','1.00']]),
flow('Find one conditional probability by restricting to a column.','Joint table','Pred=positive: 0.50','Correct: 0.42','0.42/0.50=0.84'),
{question:'What fraction of positive predictions are correct? What fraction of truly positive examples are predicted positive?',steps:['The first question conditions on predicted positive: total column mass=0.50.','P(true positive|pred positive)=0.42/0.50=0.84 (precision).','The second conditions on true positive: total row mass=0.60.','P(pred positive|true positive)=0.42/0.60=0.70 (recall). Different denominators yield different answers.']},
exam('NAT-style','Read the right marginal before conditioning.','Joint mass for (X,Y)=(0,0),(0,1),(1,0),(1,1) is 0.10,0.20,0.30,0.40 respectively. Find P(X=1 | Y=1). Give the answer as a proportion.',['Restrict to Y=1: denominator 0.20+0.40=0.60.','Numerator is the single (1,1) cell, 0.40.','Divide 0.40/0.60=2/3≈0.6667.'],'2/3 (≈0.6667)','P(Y=1|X=1) instead divides by 0.70.'),
'Dividing by the grand total rather than conditioning on the selected row or column.',
[['From the example table, find P(true negative).','0.08+0.32=0.40.'],['Is the example table independent?','No. 0.42≠P(true positive)P(pred positive)=0.30.'],['For a positive marginal p_X(a), why does Σᵧ p(y|a)=1?','The sum is Σᵧ p(a,y)/p_X(a)=p_X(a)/p_X(a).']],
'Sum for marginals, divide by the conditioning margin, and test independence across the full table.');
add('da-prob/condmom/conditional-expectation-and-variance',
'Conditional expectation and conditional variance','Section 1; R03 §§24.6,24.9; R56 §2.2.7 (topic listed in contents)',
'Compute group-specific averages and variance, and combine them correctly.',
'Two groups each have variance 1 but their means differ greatly. Is the total variance also 1?',
'The conditional mean E[X|Y=y] is the average of X using the conditional distribution for a particular y. As y varies this is a function of y, hence E[X|Y] is itself a random variable. Conditional variance describes the spread inside a group. Overall variation combines within-group variation and variation between group means.',
['First form p(x|y)=p(x,y)/p(y). Multiply values x by these normalized weights to find the conditional mean. For continuous X, integrate against the conditional density.',
 'Compute E[X²|Y=y] and subtract E[X|Y=y]². Do not subtract the unconditional mean inside conditional variance.',
 'The law of total expectation averages conditional means over p(y). It follows by writing p(x,y)=p(x|y)p(y) in the overall expectation.',
 'For total variance, decompose X−E[X]=(X−E[X|Y])+(E[X|Y]−E[X]). The mixed term averages to zero because E[X−E[X|Y]|Y]=0. The remaining squared terms give within-group plus between-group variance.'],
[f('E[X|Y=y]=Σₓ x p(x|y)','Conditional mean for a discrete X; use an integral for a density.'),f('Var(X|Y=y)=E[X²|Y=y]−E[X|Y=y]²','Conditional second moment minus squared conditional mean.'),f('E[X]=E[E[X|Y]]','Law of total expectation.'),f('Var(X)=E[Var(X|Y)]+Var(E[X|Y])','Law of total variance; assume finite second moments.')],
table('Two equally likely groups with two equally likely outcomes each.',['Group','Values','Conditional mean','Conditional variance'],[['A','1,3','2','1'],['B','5,7','6','1'],['All','1,3,5,7','4','5']],2),
bars('Equal within-group variance plus variance of group means gives total variance.', ['Within','Between','Total'],[1,4,5]),
{question:'Use the table to calculate overall mean and variance without computing all four squared deviations individually.',steps:['Means are (1+3)/2=2 and (5+7)/2=6. Both group variances are 1.','Overall mean = 0.5×2 + 0.5×6=4.','Within component is E[Var(X|Y)]=1.','Between-group component =(2−4)²/2+(6−4)²/2=4.','Total variance=1+4=5.']},
exam('NAT-style','Decompose variance across groups.','A binary variable Y has P(Y=0)=0.75. For X, conditional means are 0 and 4 for Y=0 and Y=1, conditional variances 2 and 6. Find Var(X).',['Mean =0.75×0+0.25×4=1.','Within component =0.75×2+0.25×6=3.','Between =0.75(0−1)²+0.25(4−1)²=3.','Add: Var(X)=3+3=6.'],'6','The average of conditional variances alone omits the unequal means.'),
'Assuming E[X|Y] is constant for all Y or averaging conditional means with equal weights regardless of group probabilities.',
[['If E[X|Y=0]=2,E[X|Y=1]=4 and P(Y=1)=0.2, find E[X].','0.8×2+0.2×4=2.4.'],['If X and Y independent, what is E[X|Y]?','E[X] almost surely, provided expectation exists.'],['What is Var(X|Y) if X is fully determined by Y?','Zero, because the conditional distribution is a point mass.']],
'Condition, calculate moments, then weight across groups. Total variance includes group-mean variation.');
add('da-prob/condmom/correlation-and-covariance',
'Covariance and correlation','Section 1; R03 §24.9; R56 §2.5.1 (topic listed in contents)',
'Measure the direction and normalized strength of linear association.',
'If the correlation of height and weight is 0.8, does measuring height in centimeters instead of meters change it?',
'Covariance measures whether two centered variables tend to move together. When X and Y are both above or both below their means, their centered product is positive; opposite deviations contribute negative terms. Correlation divides covariance by the two standard deviations, producing a dimensionless measure.',
['Calculate E[X], E[Y] and E[XY]. Cov(X,Y)=E[XY]−E[X]E[Y], equivalent to the mean of centered products.',
 'Correlation is covariance divided by σ_Xσ_Y, provided both variances are finite and positive. The Cauchy–Schwarz inequality gives −1≤ρ≤1.',
 'Scaling X by a and Y by b multiplies covariance by ab. Positive scaling leaves correlation unchanged; scaling one by a negative number changes its sign.',
 'Independence with finite moments implies covariance zero. The converse is false: with symmetric X and Y=X², the covariance can vanish despite deterministic dependence. For jointly normal variables, zero covariance does imply independence.'],
[f('Cov(X,Y)=E[(X−μ_X)(Y−μ_Y)]=E[XY]−E[X]E[Y]','Centered cross-product expectation.'),f('ρ=Cov(X,Y)/(σ_Xσ_Y)','Unitless correlation, with σ_X,σ_Y>0.'),f('Var(aX+bY)=a²Var(X)+b²Var(Y)+2abCov(X,Y)','Variance of a linear combination. Constant shifts do not affect variance.')],
table('Four equally weighted pairs showing perfect positive association.',['X','Y','X−2.5','Y−5','Product'],[['1','2','−1.5','−3','4.5'],['2','4','−0.5','−1','0.5'],['3','6','0.5','1','0.5'],['4','8','1.5','3','4.5']]),
plot('The points lie along Y=2X. Both variables increase together.', [[1,2],[2,4],[3,6],[4,8]]),
{question:'Find population covariance and correlation for the four pairs in the table.',steps:['Means: μ_X=2.5, μ_Y=5.','The centered products sum to 10; divide by 4 to get covariance=2.5.','Var(X)=5/4=1.25 and Var(Y)=5.','Correlation=2.5/√(1.25×5)=2.5/2.5=1.']},
exam('NAT-style','Use covariance in the variance of a linear combination.','Var(X)=4, Var(Y)=9 and Corr(X,Y)=−0.5. Find Var(X+2Y).',['Standard deviations 2 and 3 give covariance −0.5×2×3=−3.','Expand: Var(X+2Y)=4+4×9+2×1×2×(−3).','Calculate 4+36−12=28.'],'28','The coefficient on variance is squared, and the cross-term includes both coefficients.'),
'Using covariance zero as proof of independence without additional assumptions.',
[['If Y=−3X+5 with Var(X)>0, find Corr(X,Y).','−1, since Y is a decreasing affine function of X.'],['If Cov(X,Y)=8, σ_X=2 and σ_Y=4, correlation?','1.'],['If X independent of Y, find Var(X−Y).','Var(X)+Var(Y), as covariance is zero.']],
'Center, multiply and average for covariance. Normalize for correlation. Independence is stronger than zero covariance.');
add('da-prob/pmf-pdf/pmf-pdf-and-cdf',
'PMF, PDF and CDF','Section 1; R03 §24.5 (printed pp. 1029–1035)',
'Recognize probability masses, densities and cumulative probabilities.',
'Can a continuous probability density equal 2 at a point? Can a probability mass equal 2?',
'A probability mass function (PMF) assigns probability directly to each discrete value. A probability density function (PDF) assigns area per unit x; the integral over an interval is its probability. A cumulative distribution function (CDF) records P(X≤x) for any distribution. Density values may exceed one if the area remains one.',
['For discrete X, all PMF values are nonnegative and sum to one. Its CDF jumps at each atom by exactly that atom’s probability.',
 'For a continuous X with density f, f is nonnegative and integrates to one over all real x. P(X=x)=0; an interval probability is the area under the density.',
 'The CDF is nondecreasing and right-continuous, approaching 0 on the left and 1 on the right. For a continuous density, F(x)=∫_{−∞}^x f(t)dt; f is the derivative of F wherever differentiable.',
 'For any CDF, P(a<X≤b)=F(b)−F(a). If an endpoint has mass and the interval includes it, use the left limit F(a⁻) instead of F(a).'],
[f('Σₓ p(x)=1; ∫_{−∞}^{∞} f(x)dx=1','Normalization for PMF and PDF respectively.'),f('F(x)=P(X≤x)','Cumulative probability includes x.'),f('F(x)=∫_{−∞}^{x} f(t)dt; f(x)=F′(x)','PDF and CDF relationship where differentiable.'),f('P(a<X≤b)=F(b)−F(a)','Interval probability from a CDF.')],
table('A uniform distribution on [0,0.5] has density 2.',['x','f(x) inside interval','F(x)'],[['−0.1','0','0'],['0','2','0'],['0.25','2','0.5'],['0.5','2','1'],['0.75','0','1']]),
plot('CDF for Uniform(0, 0.5). It is flat before and after its support.', [[-.1,0],[0,0],[.25,.5],[.5,1],[.75,1]],'x','F(x)'),
{question:'For a continuous variable with f(x)=c x on 0≤x≤2 and zero elsewhere, find c and P(X≤1).',steps:['Integrate density over support: ∫₀² cx dx=2c.','Normalization requires 2c=1, so c=1/2.','Integrate only to 1: ∫₀¹ x/2 dx=1/4.','Thus the CDF at 1 is 0.25, whereas density at 1 is 0.5; they answer different questions.']},
exam('NAT-style','Normalize a discrete mass function and calculate a CDF.','A discrete X has p(k)=c k for k=1,2,3,4 only. Find F(3).',['Normalize: c(1+2+3+4)=10c=1, c=0.1.','Sum masses for values ≤3: 0.1(1+2+3).','F(3)=0.6.'],'0.6','Do not integrate a PMF or use p(3)=0.3 as the CDF.'),
'Treating a density height as an event probability or confusing F(x) with f(x).',
[['Can f(x)<0 on an interval?','No, densities are nonnegative almost everywhere.'],['If F(1)=0.2 and F(3)=0.7, find P(1<X≤3).','0.5.'],['What does a jump of 0.25 in a CDF at x=4 mean?','P(X=4)=0.25.']],
'Mass sums; density integrates; CDF accumulates. Check nonnegativity and normalization first.');
add('da-prob/extra-dist/discrete-bernoulli',
'Bernoulli distribution','Section 1; R03 §§24.5–24.7; R56 §2.3.1 (topic listed in contents)',
'Model a single binary outcome and calculate its moments.',
'A detector returns 1 with probability 0.2 and 0 otherwise. Is its mean one of its possible values?',
'A Bernoulli random variable is an indicator of one event: success is coded as 1 and failure as 0. A parameter p specifies its probability of success. This is a basic model for a binary label, one click or one correct classification. The average of many such indicators estimates a success rate.',
['The only masses are P(X=1)=p and P(X=0)=1−p, with 0≤p≤1.',
 'Since the value 1 contributes p to the average and 0 contributes nothing, E[X]=p. Although the random variable only takes 0 or 1, its mean may lie strictly between them.',
 'Because X²=X, the second moment also equals p. Variance is therefore p−p²=p(1−p). It is greatest at p=0.5 and zero at p=0 or 1.',
 'The sum of n independent Bernoulli(p) trials has a binomial distribution. The sample proportion is the sum divided by n. Independence is required for the usual binomial and simple variance formulas.'],
[f('P(X=x)=pˣ(1−p)^(1−x), x∈{0,1}','Bernoulli PMF for 0<p<1; at endpoints use the two explicit masses.'),f('E[X]=p; Var(X)=p(1−p)','Mean and spread derived from X²=X.'),f('S=Σᵢ Xᵢ ∼ Bin(n,p); E[S]=np; Var(S)=np(1−p)','For independent Bernoulli trials with common p.')],
table('Bernoulli outcomes for p=0.3.',['Outcome','Mass','x·mass','x²·mass'],[['0','0.7','0','0'],['1','0.3','0.3','0.3']]),
bars('Two discrete probability masses; their sum is one.',['0','1'],[.7,.3]),
{question:'A prediction is correct with probability 0.3. Find the mean and variance of its correctness indicator.',steps:['Let X=1 for correct and X=0 for incorrect.','E[X]=0×0.7+1×0.3=0.3.','E[X²]=0.3 since 0²=0 and 1²=1.','Var(X)=0.3−0.3²=0.21.']},
exam('NAT-style','Exploit the indicator identity.','A binary random variable has E[X]=0.8. Find E[X²]+Var(X).',['Since X²=X, E[X²]=0.8.','Var(X)=0.8(1−0.8)=0.16.','Add 0.8+0.16.'],'0.96','E[X²] is 0.8, not the squared mean 0.64.'),
'Confusing one Bernoulli outcome with a number of successes over multiple trials.',
[['If p=0, what are the mean and variance?','Both zero.'],['At what p is Bernoulli variance maximal?','p=0.5, variance 0.25.'],['20 independent trials with p=0.2: expected successes?','20×0.2=4.']],
'An indicator is Bernoulli. Square the indicator, derive its variance, then sum independent indicators if needed.');
add('da-prob/extra-dist/t-distribution-and-chi-squared',
'Student t and chi-squared distributions','Section 1; R03 §§25.3–25.4, 25.7 (t and chi-square use)',
'Identify when sums of squares and estimated-standard-error statistics use different distributions.',
'Why does estimating a population variance from a small sample make a standardized mean more uncertain?',
'The chi-squared distribution arises from squared independent standard normals. It is nonnegative and has degrees of freedom counting the independent normal components. Student t arises when a standard normal numerator is divided by a random standard-error factor formed from an independent chi-square. It is symmetric with heavier tails than a standard normal at small degrees of freedom.',
['If Z_i are independent N(0,1), then Q=Σ Z_i² has chi-square(k). Its mean is k and variance 2k. Independent chi-square variables add with degrees of freedom summed.',
 'For independent Z∼N(0,1) and Q∼χ²_ν, T=Z/√(Q/ν) has t_ν. The denominator is random and can be small, creating heavier tails than N(0,1). As ν increases, the denominator concentrates near 1 and t approaches normal.',
 'For n independent observations from N(μ,σ²), sample variance S² uses denominator n−1. Then (n−1)S²/σ²∼χ²_{n−1}, and (X̄−μ)/(S/√n)∼t_{n−1}. These exact statements use the normal-population assumption.',
 'The t distribution is centered symmetrically; its mean exists for ν>1 and variance ν/(ν−2) for ν>2. Chi-square is not symmetric in general.'],
[f('Q=Σᵢ₌₁ᵏ Zᵢ² ∼ χ²_k; E[Q]=k; Var(Q)=2k','Independent standard-normal squares, k degrees of freedom.'),f('T=Z/√(Q/ν) ∼ t_ν','Z and Q independent, Q∼χ²_ν.'),f('(X̄−μ)/(S/√n) ∼ t_(n−1)','Normal iid sample when σ is unknown.'),f('(n−1)S²/σ² ∼ χ²_(n−1)','Normal iid sample variance scaled by true variance.')],
table('Identify the distribution from the construction.',['Statistic','Support','Degrees of freedom'],[['Z₁²+Z₂²','[0,∞)','2'],['Z/√(Q/5)','Real','5'],['t mean statistic, n=9','Real','8']]),
flow('Sampling from a normal population: estimated variance changes the standardized statistic.','Normal sample n=9','X̄ and S²','df=8','(X̄−μ)/(S/3)'),
{question:'Independent Z₁,…,Z₆∼N(0,1). Let W=Σ Zᵢ². Identify its distribution, mean and variance.',steps:['There are six independent standard-normal squared terms.','Thus W∼χ²_6.','Its mean is 6; variance is 2×6=12.','If we instead formed a normal numerator divided by the square root of an independent W/6, that statistic would follow t_6.']},
exam('MCQ-style','Map sample mean with estimated standard error to t degrees of freedom.','A sample of 16 iid normal measurements has unknown σ. To standardize its mean using sample standard deviation S, which law applies: N(0,1), t_16, t_15, or χ²_15?',['Unknown σ is replaced by S.','The centered mean divided by S/√n follows Student t for normal data.','Estimating the sample mean costs one degree of freedom, ν=16−1=15.'],'t_15','Sample-size n is not the t degrees of freedom.'),
'Using t automatically for a nonnormal small sample without checking assumptions; confusing χ² with squared raw normals that are not standardized.',
[['For Q∼χ²_10, find Var(Q).','20.'],['Does t_5 have heavier tails than N(0,1)?','Yes.'],['Independent χ²_3 and χ²_4 variables are added. Result?','χ²_7.']],
'Count independent normal components and distinguish known σ from estimated S.');
add('da-prob/pmf-pdf/conditional-pdf',
'Conditional probability density','Section 1; R03 §24.9 random variables jointly (printed pp. 1051–1060)',
'Derive a conditional density by integrating and normalizing a slice of a joint PDF.',
'Given a continuous X, P(X=x) is zero. Can we still define a density for Y conditioned on X=x?',
'A joint density f(x,y) describes the local distribution of two continuous variables. Conditioning on X=x is not division by P(X=x), which is zero. Instead, for positive marginal density f_X(x), normalize the vertical slice of joint density to obtain f_{Y|X}(y|x). This yields a density with area one for the chosen x.',
['Obtain f_X(x) by integrating over every y allowed by the joint support. Inspect the support first: integration limits may depend on x.',
 'Divide f(x,y) by f_X(x) when f_X(x)>0. The resulting density is zero outside the allowed y values.',
 'Integrate the conditional density over the desired y interval. Its integral over the full conditional support must equal one because the denominator is precisely the slice integral.',
 'An alternative joint density factoring into f_X(x)f_Y(y) indicates independence (almost everywhere). Then the conditional density reduces to the marginal f_Y wherever f_X>0.'],
[f('f_X(x)=∫ f(x,y)dy','Marginal density integrates out Y over its support.'),f('f_{Y|X}(y|x)=f(x,y)/f_X(x)','Conditional density with positive marginal f_X(x).'),f('P(a≤Y≤b|X=x)=∫ₐᵇ f_{Y|X}(y|x)dy','Area over permitted conditional support.')],
table('Joint density 2 on the triangle 0≤y≤x≤1; conditioning fixes x.',['x','Allowed y','f_X(x)','Conditional constant height'],[['0.25','[0,0.25]','0.5','4'],['0.5','[0,0.5]','1','2'],['1','[0,1]','2','1']]),
plot('Conditional CDF for x=0.5, uniform on [0,0.5].', [[-.1,0],[0,0],[.25,.5],[.5,1],[.7,1]],'y','F(y|x)'),
{question:'Given f(x,y)=2 for 0≤y≤x≤1, find P(Y≤0.25|X=0.5).',steps:['Support for y at fixed x is [0,x].','Integrate f_X(x)=∫₀ˣ 2dy=2x. At x=0.5 it equals 1.','Conditional density is 2/(2x)=1/x, so at x=0.5 the height is 2 on [0,0.5].','Integrate from 0 to 0.25: 2×0.25=0.5. Check full area 2×0.5=1.']},
exam('NAT-style','Integrate over a triangular support and normalize.','A joint density has form f(x,y)=cx for 0≤y≤x≤1 and zero elsewhere. Normalize c, then find E[Y|X=0.6]. Enter the conditional mean.',['Joint normalization: ∫₀¹ ∫₀ˣ cx dy dx=c∫₀¹ x²dx=c/3, so c=3.','Marginal f_X(x)=3x², conditional f(y|x)=1/x.','Conditioned on x=0.6, Y is uniform on [0,0.6]. Mean is 0.3.'],'0.3','Conditional normalization cancels the joint constant but the support still depends on x.'),
'Ignoring variable integration limits or treating density at a point as a conditional probability.',
[['For the example, find conditional mean at X=x>0.','Uniform on [0,x], mean x/2.'],['If f_X(x)=0, is the density ratio valid at that x?','No, this ratio has zero denominator.'],['If f(x,y)=u(x)v(y) with u,v normalized PDFs, what is f(y|x)?','v(y) whenever u(x)>0.']],
'Draw support, integrate the marginal, divide, and verify conditional area equals one.');
add('da-prob/clt/central-limit-theorem',
'Central limit theorem','Section 1; R03 §25.3 (printed pp. 1068–1076); R56 §2.6.3 (topic listed in contents)',
'Approximate the sampling distribution of the mean of many independent observations.',
'If individual observations have a very skewed distribution, must their sample mean also remain very skewed for large sample size?',
'The central limit theorem (CLT) describes how the standardized sum of many independent identically distributed random variables with finite positive variance approaches a standard normal distribution. It concerns the distribution of sample averages across repeated samples, not the histogram of the original observations. This enables approximate numerical probabilities and confidence intervals.',
['Let n independent copies have mean μ and variance σ². The sum has mean nμ and variance nσ². Divide by n to get the mean of the sample average μ and variance σ²/n.',
 'Standardize the average by its standard error σ/√n. As n grows, the standardized average tends in distribution to a standard normal under the stated assumptions.',
 'To estimate a probability P(X̄≤a), convert a to z=(a−μ)/(σ/√n) and use the normal CDF Φ(z). For an originally normal population, the mean is exactly normal for every n.',
 'The law of large numbers says the average concentrates near μ. CLT adds the approximate shape and √n scale of its fluctuations. Small-sample accuracy depends on skewness and tails.'],
[f('E[X̄]=μ; Var(X̄)=σ²/n','Mean and variance of iid average.'),f('√n(X̄−μ)/σ → N(0,1) in distribution','Classical CLT for iid finite positive variance.'),f('P(X̄≤a)≈Φ((a−μ)/(σ/√n))','Standardized normal approximation; Φ is the standard normal CDF.')],
table('For population σ=10, average uncertainty decreases with n.',['n','SE=10/√n','Var(X̄)'],[['4','5','25'],['25','2','4'],['100','1','1']]),
plot('Sample average standard error versus n for σ=10; values fall as √n grows.', [[4,5],[16,2.5],[25,2],[100,1]],'n','SE'),
{question:'Independent observations have mean 50, standard deviation 12. For n=36, approximate P(X̄≤54) using Φ(2)=0.9772.',steps:['The mean of X̄ is 50, and standard error is 12/√36=2.','Threshold 54 is (54−50)/2=2 standard errors above the mean.','CLT approximates this probability by Φ(2)=0.9772.','This is approximate unless the population is normal; it assumes independent draws with suitable finite variance.']},
exam('NAT-style','Translate the target standard error into a required sample size.','A population has σ=18. Find the smallest n for which the standard error of an iid sample mean is at most 3.',['SE=18/√n. Set 18/√n≤3.','Thus √n≥6 and n≥36.','The least integer n is 36.'],'36','Do not divide σ by n; variance divides by n, standard deviation by √n.'),
'Saying all raw observations become normally distributed or applying a CLT without independence/variance conditions.',
[['What is SE if σ=6 and n=9?','2.'],['By what factor does SE change when n quadruples?','One half.'],['If the original population is exactly normal, is the average normal even for n=2?','Yes, with mean μ and variance σ²/2.']],
'Model repeated means, calculate SE, standardize, then use the normal approximation with its assumptions.');
add('da-prob/clt/confidence-intervals',
'Confidence intervals','Section 1; R03 §25.3 (printed pp. 1068–1076)',
'Construct and interpret intervals for an unknown population mean.',
'A 95% confidence procedure returns an interval [4,8]. Does this mean the fixed population mean has 95% probability of lying in that particular interval?',
'An estimator varies from sample to sample. A confidence interval is a rule using observed data to produce a range of plausible parameter values. Under the model, repeating the sampling procedure many times makes approximately the stated fraction of intervals cover the fixed parameter. Width reflects sample uncertainty and the chosen confidence level.',
['With known population σ and normal iid data, the pivot (X̄−μ)/(σ/√n) is standard normal. Choose the central 1−α interval between ±z_(1−α/2), then solve the inequalities for μ.',
 'For normal iid data with unknown σ, replace σ by sample S and use t_(n−1,1−α/2). A small unknown-σ sample generally requires a larger critical value.',
 'Standard error is uncertainty of the estimate, not spread of raw observations. The margin of error is critical value times standard error. Larger sample size narrows the interval; higher confidence widens it.',
 'Confidence level describes the repeated interval procedure. It is not the percentage of observations inside the interval and is not a posterior probability for a fixed realized interval.'],
[f('X̄ ± z_(1−α/2) σ/√n','Two-sided mean CI with known σ and normal iid data (or justified large-sample approximation).'),f('X̄ ± t_(n−1,1−α/2) S/√n','Two-sided t interval for mean of an iid normal population with unknown σ.'),f('n ≥ (z*σ/M)²','Known-σ target half-width M; round n up, holding confidence fixed.')],
table('Known σ=10, center 50 and 95% z*=1.96.',['n','SE','Margin','Interval'],[['25','2','3.92','[46.08,53.92]'],['100','1','1.96','[48.04,51.96]'],['400','0.5','0.98','[49.02,50.98]']]),
bars('The half-width shrinks when n grows (same confidence).',['n=25','n=100','n=400'],[3.92,1.96,.98]),
{question:'For a normal sample, n=25, observed mean 20, known σ=5. Compute the 95% confidence interval using z*=1.96.',steps:['Compute SE=5/√25=1.','Margin=1.96×1=1.96.','Subtract and add margin to mean: [18.04,21.96].','Under the model, 95% of intervals produced by repeated samples cover the true μ.']},
exam('NAT-style','Find sample size for a maximum interval margin.','Known σ=12; use z*=2 for a specified confidence procedure. What is minimum integer n for half-width at most 1.5?',['Half-width=2×12/√n=24/√n.','Require 24/√n≤1.5, hence √n≥16.','n≥256; minimum n=256.'],'256','The requested half-width is not the full interval width.'),
'Interpreting the interval as covering 95% of data values or asserting a probability statement about a fixed μ after sampling.',
[['With same n, does a higher confidence level make interval wider?','Yes, the critical value grows.'],['For n=10 normal observations with unknown σ, what t df?','9.'],['If SE=0.5 and z*=2, what margin?','1.']],
'Select z or t from assumptions, compute SE and margin, then interpret repeated coverage.');
add('da-prob/tests/z-t-and-chi-squared-tests',
'z, t and chi-squared hypothesis tests','Section 1; R03 §§25.4,25.7 (printed pp. 1077–1086,1096–1100)',
'Choose a suitable test statistic and make a decision from significance and a critical value or p-value.',
'If a test fails to reject H₀, does that prove H₀ is true?',
'A hypothesis test is a decision rule for assessing compatibility of data with a null model H₀. First state a null hypothesis and an alternative. Then select a statistic whose behavior under H₀ is known or approximated under assumptions. The p-value is the null-model probability of a statistic at least as extreme as the observed one in the specified alternative direction.',
['A mean z-test uses known population σ with normal iid data, or a justified asymptotic approximation. A mean t-test with unknown σ uses sample S and exact t_(n−1) for normal iid observations.',
 'For goodness-of-fit or categorical independence, compare observed and expected cell counts using Pearson χ². Expected counts should be sufficiently large for the asymptotic approximation. Degrees of freedom depend on categories and estimated parameters: k−1−m for standard goodness-of-fit, (r−1)(c−1) for a standard independence table.',
 'A two-sided mean test rejects for sufficiently large |z| or |t|; a one-sided test selects an appropriate tail. Pearson χ² tests reject for large positive discrepancies. For a variance test in normal data, use (n−1)S²/σ₀² with the tail(s) chosen by the alternative.',
 'Choose significance α before examining the data. Reject when p≤α. Type I error is rejecting a true null; type II error is failing to reject a false null. Power is one minus the type II probability for a specified alternative. Nonrejection is not proof.'],
[f('z=(X̄−μ₀)/(σ/√n)','Mean z statistic with known σ and model assumptions.'),f('t=(X̄−μ₀)/(S/√n), ν=n−1','Mean t statistic with unknown σ and normal iid sample.'),f('χ²=Σ(Oᵢ−Eᵢ)²/Eᵢ','Pearson goodness-of-fit/independence statistic; positive expected cell counts.'),f('χ²=(n−1)S²/σ₀²','Variance test under an iid normal null model.')],
table('Which statistic fits?',['Question','Data/assumption','Statistic'],[['Mean','Known σ','z'],['Mean','Unknown σ, normal iid','t_(n−1)'],['Category counts','Expected counts large','Pearson χ²'],['Variance','Normal iid','χ²_(n−1)']]),
flow('Two-sided z test workflow with an observed z=2.5 and critical ±1.96.','State H₀,H₁','Compute z=2.5','Compare |z|>1.96','Reject H₀'),
{question:'A sample of 25 independent normal values has observed mean 105, known σ=10. Test H₀: μ=100 against μ≠100 at α=0.05 with z*=1.96.',steps:['SE=10/√25=2.','Compute z=(105−100)/2=2.5.','Since |z|=2.5>1.96, reject H₀ at 5% significance.','The evidence is against the specified mean under the model. This is not a statement that H₀ has probability 0.05.']},
exam('NAT-style','Compute Pearson discrepancy from expected counts.','Observed counts in three categories are (30,20,10); expected counts under H₀ are (20,20,20). Compute Pearson χ².',['Form deviations 10,0,−10.','Divide squared deviations by corresponding expectations: 100/20,0,100/20.','Sum 5+0+5=10.'],'10','Do not sum signed deviations, which cancel.'),
'Selecting a one-sided alternative after seeing the sign, using z when small normal data have unknown σ, or reading p-value as P(H₀|data).',
[['What t statistic for X̄=9, μ₀=10, S=2,n=16?','(9−10)/(2/4)=−2.'],['If p=0.02 and α=0.01, reject?','No, p>α.'],['A standard 3×4 contingency-table independence test has how many df?','(3−1)(4−1)=6.']],
'State assumptions and tails, choose statistic, calculate p or critical comparison, then describe evidence without overclaiming.');
add('da-la/spaces/vector-spaces-and-subspaces','Vector spaces and subspaces','Section 2; R03 §7.9 (printed pp. 309–318)',
'Identify closure and construct a basis for a subspace of a feature space.',
'Does the line y=2x+1 form a subspace of ℝ²?',
'A vector space is a collection of objects that can be added and scaled, obeying the vector-space axioms. In data science, a vector often represents a row of measured features. A subspace is a collection within that larger space that still supports all linear combinations, such as the set of feature vectors having identical first and second components.',
['Start with the ambient space ℝⁿ. Test whether the zero vector is in the proposed set; every subspace must include it.',
 'Check closure under arbitrary linear combination αu+βv. If u,v are in the set, the result must remain in the set for all real α,β. The remaining axioms are inherited from the ambient space.',
 'A span is the collection of all linear combinations of selected vectors, which is automatically a subspace. A basis is a linearly independent spanning set, so each vector has unique coordinates relative to it.',
 'A homogeneous system Ax=0 defines a subspace because A(αu+βv)=αAu+βAv=0. A nonhomogeneous system generally gives an affine set shifted away from the origin.'],
[f('span(v₁,…,vₖ)={Σᵢ cᵢvᵢ : cᵢ∈ℝ}','All vectors formed by linear combinations.'),f('W≤V ⇔ 0∈W and αu+βv∈W for all u,v∈W, α,β∈ℝ','Subspace test.'),f('dim(W)=number of basis vectors','Number of independent coordinate directions.')],
table('Subspace W={(a,b,a+b)} in ℝ³.',['Parameter a','Parameter b','Vector'],[['0','0','(0,0,0)'],['1','0','(1,0,1)'],['0','1','(0,1,1)'],['2','−1','(2,−1,1)']]),
plot('The line y=2x through the origin is a one-dimensional subspace of ℝ².',[[-2,-4],[-1,-2],[0,0],[1,2],[2,4]]),
{question:'Find a basis and dimension of W={(x,y,z):x+y+z=0}.',steps:['Solve z=−x−y.','Write (x,y,z)=x(1,0,−1)+y(0,1,−1).','The two spanning vectors are independent because their first two components force coefficients to be zero in a zero linear combination.','This basis has two vectors, so dim(W)=2.']},
exam('MSQ-style','Recognize subspaces by closure.','Which sets in ℝ² are subspaces? A: y=2x. B: y=2x+1. C: xy=0. D: {(0,0)}.',['A is span((1,2)); hence a subspace.','B excludes zero.','C contains (1,0) and (0,1) but not their sum (1,1).','D is the zero subspace.'],'A, D','Passing the zero-vector test alone does not ensure closure.'),
'Confusing affine sets with subspaces, or thinking any collection of vectors is a vector space.',
[['What is dim({0})?','0; the empty set is its basis.'],['Is {(x,y):x+y=3} a subspace?','No; zero is absent.'],['Find a basis of {(x,y,z):y=0}.','(1,0,0),(0,0,1).']],
'Zero, closure, then basis and dimension. A constraint Ax=0 is preserved under every linear combination.');

add('da-la/dependence/linear-dependence-and-independence','Linear dependence and independence','Section 2; R03 §7.4 (printed pp. 282–288)',
'Find redundant data features and distinguish a basis from a spanning set.',
'Are (1,2), (2,4) two independent directions?',
'Vectors are linearly dependent if a nontrivial linear combination produces zero. One vector can then be expressed using others, which means there is redundancy. For instance, in a data table containing Celsius and twice Celsius as features, the two corresponding feature columns convey the same direction of variation.',
['Assemble vectors as columns of A. Coefficient vector c satisfies Ac=0 exactly when the selected linear combination is zero.',
 'Eliminate rows to determine pivots. A pivot in every column forces all coefficients in the homogeneous system to be zero, which proves independence.',
 'If a free variable exists, set one free variable to 1 and solve for pivot variables to produce a nonzero witness of dependence.',
 'For n-dimensional vectors, more than n columns are always dependent. For exactly n columns, a nonzero determinant is another equivalent test.'],
[f('Σᵢ cᵢvᵢ=0','Nontrivial solution c≠0 defines dependence.'),f('rank(A)=k ⇔ k columns of A are independent','Full column rank is the independence condition.'),f('det(A)≠0 ⇔ columns independent','For a square matrix only.')],
table('Inspect scalar multiples.',['Vector','x','y'],[['v₁','1','2'],['v₂','2','4'],['v₃','−1','−2']]),
plot('All three vectors lie along the same line. Points mark the vector tips and zero.',[[-1,-2],[0,0],[1,2],[2,4]]),
{question:'Check independence of v₁=(1,1,0), v₂=(0,1,1), v₃=(1,2,1).',steps:['Observe v₁+v₂=(1,2,1)=v₃.','Then 1v₁+1v₂−1v₃=0 is a nontrivial combination.','The three are dependent even though v₁ and v₂ are independent.','A basis of their span is {v₁,v₂}, with dimension 2.']},
exam('NAT-style','Find a parameter at which square columns lose independence.','For vectors (1,2), (3,k), enter k for dependence.',['Matrix A=[[1,3],[2,k]].','Compute det(A)=k−6.','Dependence exactly when k−6=0.'],'6','Use columns consistently. A nonzero individual vector may be part of a dependent set.'),
'Assuming different vectors are independent because their entries differ. Multiples and combinations can be redundant.',
[['Is a set containing the zero vector independent?','No.'],['Can 4 vectors in ℝ³ be independent?','No; maximum rank is 3.'],['Are (2,1),(1,2) independent?','Yes; determinant is 3.']],
'Put vectors into columns and solve Ac=0. The only zero solution means independence.');

add('da-la/special/projection-matrix','Projection matrix','Section 2; R03 §7.9 and §8.3 (inner products and orthogonal transformations)',
'Build the matrix of an orthogonal projection using basis columns.',
'If features lie on a one-dimensional line, what does projecting a point on that line retain?',
'A projection matrix maps a vector to a specified subspace. In orthogonal projection, the discarded component (residual) is perpendicular to every direction in the target subspace. This provides the closest approximation under Euclidean distance, useful in least-squares fitting.',
['For a nonzero direction u, the projected vector must be cu. Require uᵀ(x−cu)=0 to make the residual perpendicular, giving c=uᵀx/(uᵀu).',
 'Therefore the same matrix P=uuᵀ/(uᵀu) works for every input x.',
 'For independent columns of A, seek Ac and solve the normal equations AᵀAc=Aᵀx. Multiplying gives P=A(AᵀA)⁻¹Aᵀ.',
 'Multiplying twice leaves the first result unchanged. Orthogonal P is both symmetric and idempotent. If columns are orthonormal, AᵀA=I, simplifying P to AAᵀ.'],
[f('P=uuᵀ/(uᵀu)','Project onto span(u), u≠0.'),f('P=A(AᵀA)⁻¹Aᵀ','Project onto column space of full-column-rank A.'),f('P²=P; Pᵀ=P','Characterize orthogonal projection matrices.')],
table('Project x=(3,1) onto span((1,1)).',['Quantity','Components'],[['x','(3,1)'],['u','(1,1)'],['Px','(2,2)'],['x−Px','(1,−1)']]),
flow('Normal-equation projection onto the line spanned by (1,1).','x=(3,1)','uᵀx=4','c=4/2=2','Px=(2,2)','r=(1,−1)'),
{question:'Derive and apply the matrix projecting onto the line y=x.',steps:['Take u=(1,1), so uᵀu=2.','Compute uuᵀ=[[1,1],[1,1]].','Divide by 2 to get P=[[1/2,1/2],[1/2,1/2]].','Apply to x=(3,1), obtaining (2,2).','Residual (1,−1) has dot product zero with u, proving perpendicularity.']},
exam('NAT-style','Compute a diagonal projection entry.','P is the orthogonal projector onto span((3,4)). Enter P₁₁.',['uᵀu=9+16=25.','The first diagonal entry of uuᵀ is 9.','P₁₁=9/25=0.36.'],'0.36','Do not divide by ||u|| alone; the denominator is its square.'),
'Using AAᵀ when the columns are not orthonormal, or assuming every idempotent matrix is orthogonal.',
[['Project onto x-axis: P?','[[1,0],[0,0]].'],['What is P² for a projector?','P.'],['If x belongs to range(P), what is Px?','x.']],
'Projection = closest vector in a subspace. The residual is orthogonal to the subspace.');

add('da-la/special/orthogonal-matrix','Orthogonal matrix','Section 2; R03 §8.3 (printed pp. 334–338)',
'Recognize transformations preserving dot products and distances.',
'Does rotating two feature vectors together change the angle between them?',
'A real square orthogonal matrix has orthonormal columns. Applying it rotates or reflects points while preserving Euclidean geometry. A change to an orthonormal feature basis, as in PCA, can be expressed using such a matrix.',
['Form the Gram matrix QᵀQ. Each diagonal is a column squared norm; each off-diagonal is a dot product between different columns.',
 'If QᵀQ=I, columns have norm 1 and are pairwise perpendicular. For square Q, Qᵀ is the inverse.',
 'Transformed inner product (Qx)ᵀ(Qy)=xᵀQᵀQy=xᵀy, so lengths, angles and distances remain unchanged.',
 'Taking determinants gives det(Q)²=1. Determinant +1 preserves orientation and −1 reverses it. In any case absolute determinant equals one.'],
[f('QᵀQ=QQᵀ=I','Square orthogonal matrix condition.'),f('Q⁻¹=Qᵀ','Transpose provides the inverse.'),f('||Qx−Qy||₂=||x−y||₂','Distances preserved.'),f('det(Q)=±1','Orthogonal maps preserve volume magnitude.')],
table('A 90° rotation Q=[[0,−1],[1,0]].',['Input','Output','Length'],[['(1,0)','(0,1)','1'],['(0,1)','(−1,0)','1'],['(3,4)','(−4,3)','5']]),
flow('A rotation preserves the squared norm through multiplication.','x=(3,4)','Qx=(−4,3)','||Qx||²=16+9','||x||²=9+16=25'),
{question:'Verify Q=[[0,1],[1,0]] is orthogonal.',steps:['Columns are (0,1) and (1,0), each of norm 1.','Their dot product is 0. Thus QᵀQ=I.','It swaps coordinates, reflecting across y=x.','det(Q)=−1; a negative determinant does not prevent orthogonality.']},
exam('MSQ-style','Use algebraic consequences of orthogonality.','Real square Q satisfies QᵀQ=I. Which statements must hold? A: Q⁻¹=Qᵀ. B: det(Q)=1. C: norms are preserved. D: Q²=I.',['A follows by inversion.','B is false for reflections.','C follows from ||Qx||²=xᵀQᵀQx.','D fails e.g. Q rotating by 90°.'],'A, C','Orthogonal matrices and symmetric matrices are distinct classes.'),
'Checking perpendicular columns but forgetting unit norms. A square orthogonal matrix need not be symmetric.',
[['Is 2I orthogonal?','No; QᵀQ=4I.'],['Is a 1×1 matrix [−1] orthogonal?','Yes.'],['What is ||Qx|| if ||x||=7?','7.']],
'Orthonormal columns imply inverse = transpose and preserve inner products.');

add('da-la/special/idempotent-matrix','Idempotent matrix','Section 2; R03 §7.2 (matrix multiplication and idempotency exercise)',
'Use the identity P²=P and reason about fixed and removed components.',
'After filtering a vector once with an exact projection, does the same filter remove any more?',
'An idempotent matrix P satisfies P²=P. Applying it twice is the same as applying it once. It retains the part of the input lying in its range and kills the rest in its kernel. Orthogonal projection matrices are examples, though idempotency alone permits oblique projection.',
['If v=Px, then Pv=P²x=Px=v, so every range vector is fixed.',
 'For any input x, decompose x=Px+(I−P)x. The second term is in the kernel because P(I−P)=P−P²=0.',
 'Any vector in both range and kernel is simultaneously fixed and sent to zero, so it must be zero. Thus their dimensions add to n.',
 'For an eigenpair Pv=λv, P²v=λ²v=Pv=λv. Therefore λ∈{0,1}. In a basis made from range and kernel vectors, P is diagonal with these entries; rank and trace equal the count of ones.'],
[f('P²=P','Idempotency.'),f('P(I−P)=0','Complementary part maps to zero.'),f('λ²=λ ⇒ λ∈{0,1}','Only possible eigenvalues.'),f('rank(P)=tr(P)','For idempotent P.')],
table('Oblique projector P=[[1,2],[0,0]].',['Input','Px','P²x'],[['(1,0)','(1,0)','(1,0)'],['(0,1)','(2,0)','(2,0)'],['(−2,1)','(0,0)','(0,0)']]),
flow('Apply an oblique projector repeatedly.','x=(0,1)','Px=(2,0)','P²x=(2,0)','P³x=(2,0)'),
{question:'Check P=[[1,2],[0,0]] is idempotent and find rank.',steps:['Multiply P by itself entrywise using row-column products: [[1,2],[0,0]]=P.','Its nonzero rows span one direction, so rank=1.','trace(P)=1.','P is not symmetric, so it is not an orthogonal projector.']},
exam('NAT-style','Use rank/trace identity.','A real 7×7 idempotent matrix has trace 3. Find the dimension of its null space.',['Eigenvalues are zeros or ones.','Rank equals trace, 3.','Nullity=7−3=4.'],'4','Idempotency does not imply all eigenvalues are 1.'),
'Assuming P²=I or PᵀP=I; those are different matrix properties.',
[['Is zero matrix idempotent?','Yes.'],['If P²=P, what is P⁴?','P.'],['If tr(P)=0, what is P?','Zero; rank=0.']],
'P²=P means no further effect after the first application. Range and kernel give complementary components.');

add('da-la/special/partitioned-matrices','Partitioned matrices','Section 2; R03 §7.2 (matrix multiplication)',
'Compute with block matrices and verify compatible block dimensions.',
'Can a large dataset matrix be multiplied one block at a time without altering the result?',
'A partitioned matrix groups entries into rectangular blocks. Blocks can represent feature groups, dataset batches or parts of a matrix expression. Ordinary matrix multiplication can be expressed using block multiplication when each block’s dimensions align.',
['Split A into horizontal blocks A₁,A₂ sharing row count and B into vertical blocks B₁,B₂ sharing column count. If their inner dimensions agree, [A₁ A₂][B₁;B₂]=A₁B₁+A₂B₂.',
 'With a 2×2 block partition, compute each output block just as a row dot column, except each product is a matrix product.',
 'Matrix multiplication is order-sensitive. Blocks usually do not commute; keep the left operand first.',
 'A block diagonal matrix acts independently on separate groups of coordinates. Its inverse, when each diagonal block is invertible, is the block diagonal of block inverses.'],
[f('[A B][E;G]=AE+BG','Multiply a block row by a block column.'),f('[[A,B],[C,D]][[E,F],[G,H]]=[[AE+BG,AF+BH],[CE+DG,CF+DH]]','Block multiplication with compatible dimensions.'),f('diag(A,D)⁻¹=diag(A⁻¹,D⁻¹)','Both square blocks must be invertible.')],
table('Multiply [A B] by [E;G], with dimensions.',['Block','Shape','Output shape'],[['A','2×3','AE: 2×4'],['E','3×4','AE: 2×4'],['B','2×1','BG: 2×4'],['G','1×4','BG: 2×4']]),
flow('Two partial matrix products combine into one output.','A: 2×3 and E: 3×4','AE: 2×4','BG: 2×4','AE+BG: 2×4'),
{question:'Compute [A B][E;G] where A=[[1,2],[0,1]], B=[[3],[4]], E=[[2],[1]], G=[[5]].',steps:['AE=(1×2+2×1,0×2+1×1)ᵀ=(4,1)ᵀ.','BG=(3×5,4×5)ᵀ=(15,20)ᵀ.','Add equal-shaped blocks: (4,1)+(15,20)=(19,21).','A direct multiplication of the original 2×3 and 3×1 matrices gives the same output.']},
exam('NAT-style','Determine an inner dimension from a compatible partition.','A matrix M=[A B] is 5×9 with A 5×4. To form M[N;K] where N is 4×7, enter the number of rows of K.',['B has 9−4=5 columns.','For BK to be valid, K must have 5 rows.','BK and AN each have 7 columns, so K is 5×7.'],'5','Partition widths of the left factor must match partition heights of the right factor.'),
'Adding incompatible blocks or reversing matrix product order.',
[['If A is 3×2 and E 2×5, shape AE?','3×5.'],['For diag(A,D), det equals?','det(A)det(D) for square blocks.'],['What are off-diagonal blocks of a block diagonal matrix?','Zero matrices of matching shapes.']],
'Track block shapes before arithmetic. Block multiplication obeys the same row-column structure.');

add('da-la/quadratic/quadratic-forms','Quadratic forms','Section 2; R03 §8.4 (printed pp. 339–345)',
'Interpret xᵀAx and use definiteness to analyze curvature and squared distances.',
'A function increases away from the origin in one direction but decreases in another. Can the origin still be a minimum?',
'A quadratic form xᵀAx gives a scalar made from pairwise products of coordinates, weighted by the matrix A. Symmetric A is especially useful for representing covariance and curvature. Positive definiteness means the form is positive for every nonzero vector.',
['Expand xᵀAx using row-column products. For symmetric 2×2 A=[[a,b],[b,c]], this is ax₁²+2bx₁x₂+cx₂².',
 'The skew-symmetric part of A contributes zero, so the form depends only on (A+Aᵀ)/2.',
 'For symmetric A, use an orthogonal eigenbasis A=QΛQᵀ. Writing z=Qᵀx gives xᵀAx=Σλᵢzᵢ², a weighted sum of squares.',
 'All positive eigenvalues imply positive definite; all nonnegative imply positive semidefinite. Positive and negative eigenvalues imply indefinite. For 2×2 symmetric A, a>0 and ac−b²>0 is a positive definite test.'],
[f('xᵀAx=ΣᵢΣⱼ aᵢⱼxᵢxⱼ','Quadratic form.'),f('xᵀAx=Σᵢ λᵢzᵢ², z=Qᵀx','Symmetric diagonalization makes curvature visible.'),f('A≻0 ⇔ λᵢ>0 for every i','Positive definite symmetric matrix.')],
table('At directions for A=diag(2,−1).',['x','Value xᵀAx','Sign'],[['(1,0)','2','positive'],['(0,1)','−1','negative'],['(1,1)','1','positive']]),
bars('For A=diag(2,−1), the values have opposite signs: a saddle form.', ['(1,0)','(0,1)','(1,1)'],[2,-1,1]),
{question:'Classify q(x,y)=2x²+2xy+2y².',steps:['A=[[2,1],[1,2]] is symmetric; the cross coefficient is 2a₁₂.','Eigenvalues are 3 and 1, from (2−λ)²−1=0.','Both are positive, so q is positive definite.','Alternatively q=x²+y²+(x+y)² is positive for every nonzero (x,y).']},
exam('NAT-style','Find when a symmetric form becomes singular.','For q=x²+2kxy+4y² and k>0, find k when the matrix has exactly one zero eigenvalue.',['Matrix A=[[1,k],[k,4]].','det(A)=4−k²=0, so k=2 as k>0.','trace(A)=5, so the other eigenvalue is nonzero.'],'2','The matrix entry is half the cross coefficient.'),
'Using only diagonal entries to test definiteness, or forgetting the factor of two in the cross term.',
[['Classify x²+y².','Positive definite.'],['Classify (x+y)².','Positive semidefinite but not definite.'],['Classify −x²−3y².','Negative definite.']],
'Diagonalize a symmetric quadratic form into weighted squares. Eigenvalue signs decide definiteness.');

add('da-la/gaussian/gaussian-elimination','Gaussian elimination','Section 2; R03 §§7.3–7.5 (printed pp. 272–291)',
'Solve linear systems with elementary row operations and identify inconsistent or underdetermined cases.',
'If a pair of equations represents the same line, will elimination find one unique intersection?',
'Gaussian elimination solves Ax=b by simplifying equations while preserving the set of solutions. Adding a multiple of one equation to another removes a variable. The resulting echelon form allows back substitution, starting with the last pivot equation.',
['Use the augmented matrix [A|b] and keep the right-hand side included in every row operation.',
 'Select a nonzero pivot, swapping rows if needed. Eliminate entries below it by subtracting multiples of the pivot row.',
 'Move to the next remaining column and repeat. Pivot positions identify determined variables; nonpivot variables are free unless the system is inconsistent.',
 'A row [0,…,0|nonzero] signals inconsistency. Otherwise solve from bottom to top. With free variables, give the full family of solutions. For dense n×n systems the usual elimination work scales as O(n³).'],
[f('Rᵢ←Rᵢ−(aᵢₖ/aₖₖ)Rₖ','Elimination using nonzero pivot aₖₖ.'),f('rank(A)=rank([A|b])','Condition for consistency.'),f('xₖ=(bₖ−Σⱼ>ₖ aₖⱼxⱼ)/aₖₖ','Back substitution in an invertible triangular system.')],
table('Solve 2x+y=5 and 4x+3y=11.',['Stage','Row 1','Row 2'],[['Original','[2,1|5]','[4,3|11]'],['R₂−2R₁','[2,1|5]','[0,1|1]'],['Substitute y=1','2x=4','y=1']]),
flow('Elimination preserves the two original equations’ common solutions.','[2,1|5]; [4,3|11]','R₂←R₂−2R₁','y=1','x=(5−1)/2=2'),
{question:'Solve 2x+y=5 and 4x+3y=11.',steps:['Augment with b: rows are [2,1|5] and [4,3|11].','Subtract twice the first row from the second: [0,1|1].','From y=1, substitute into 2x+y=5 giving x=2.','Verify 4(2)+3(1)=11.']},
exam('MCQ-style','Recognize consistency after elimination.','For x+y=3 and 2x+2y=7, number of solutions? A: 0. B: 1. C: 2. D: infinitely many.',['Subtract twice the first equation from the second.','Obtain 0x+0y=1, a contradiction.','Therefore no solution.'],'A','Two variables and two equations do not guarantee a unique solution.'),
'Changing only A and forgetting b, or dividing by a zero pivot without swapping rows.',
[['If row is [0,0|0], contradiction?','No.'],['Solve x+y=4, y=3.','x=1,y=3.'],['If homogeneous n-variable system has fewer than n pivots, unique?','No; free variables give infinitely many solutions.']],
'Transform whole augmented rows, use nonzero pivots, detect inconsistency, then back substitute.');

add('da-la/dependence/rank-and-nullity','Rank and nullity','Section 2; R03 §7.4–7.5 (printed pp. 282–291)',
'Relate independent columns, redundant inputs and lost coordinate directions.',
'For a map from ℝ⁵ to ℝ², can every input direction be recoverable uniquely?',
'For A of shape m×n, rank measures the dimension of its output column space. Nullity measures the dimension of input directions mapped to zero. Rank-nullity partitions the n-dimensional input space into n independent directions, some represented in the output and some lost.',
['View A as a linear map from ℝⁿ to ℝᵐ. Its column space consists of all possible outputs Ax.',
 'Row reduction reveals pivot count r. Original pivot columns form a basis for column space; row operations preserve their rank and preserve the homogeneous solutions.',
 'Solve Ac=0. The n−r nonpivot columns produce free variables, each defining a basis direction in the null space.',
 'Choose null-space basis vectors and extend them to a full input basis. Images of the added vectors form a basis of the output space, giving rank+nullity=n.'],
[f('rank(A)+nullity(A)=n','The number of columns n, not rows, is the input dimension.'),f('rank(A)≤min(m,n)','Output dimension cannot exceed either matrix dimension.'),f('ker(A)={x∈ℝⁿ:Ax=0}','Null space of A.')],
table('Map A=[[1,2,0],[0,0,1]].',['Input basis-like direction','Output'],[['(1,0,0)','(1,0)'],['(0,0,1)','(0,1)'],['(−2,1,0)','(0,0)']]),
bars('Input dimension 3 splits into rank 2 plus nullity 1.', ['Rank','Nullity'],[2,1]),
{question:'Find rank, nullity and a null-space basis of A=[[1,2,0],[0,0,1]].',steps:['It already has pivots in columns 1 and 3, so rank=2.','Solve Ax=0: x₁+2x₂=0 and x₃=0.','Set the free variable x₂=t, giving x=t(−2,1,0).','Nullity=1 and {(−2,1,0)} is a basis. Check 2+1=3.']},
exam('NAT-style','Apply rank-nullity using shape and independent rows.','A real 4×7 matrix has four independent rows. Find nullity(A).',['Independent rows imply rank=4.','Domain is ℝ⁷.','Nullity=7−4=3.'],'3','Do not subtract rank from the number of rows.'),
'Using columns of the reduced matrix as the basis of the original column space, or treating all zero rows as one free variable each.',
[['Rank of I₅?','5.'],['Nullity of a 3×8 zero matrix?','8.'],['If rank of 3×4 A is 2, nullity?','2.']],
'Count pivots for rank. Subtract from the number of columns for nullity.');

add('da-la/special/projections','Projections of vectors','Section 2; R03 §7.9 and §8.3 (inner products and orthogonal transformations)',
'Compute projected components, residuals and nearest points geometrically.',
'If the input has a negative dot product with a target direction, where does the projection lie?',
'Projecting a vector means finding its component in a chosen direction or subspace. A shadow analogy is useful: the retained vector lies on the line, while the difference to the original vector is perpendicular. In least squares, the fitted target is a projection onto the space of predictions. This lesson emphasizes computing the geometric components; the projection-matrix lesson covers matrix construction.',
['Take nonzero u and let the projection be c u. Requiring the error e=x−cu to be perpendicular gives uᵀe=0, so c=xᵀu/(uᵀu).',
 'The scalar projection is xᵀu/||u||, signed along the unit direction. Multiplying the scalar by the unit direction gives the vector projection.',
 'For pairwise orthonormal directions uᵢ, add their projected components: p=Σ(uᵢᵀx)uᵢ.',
 'For every candidate y in the subspace, x−y=(x−p)+(p−y) has perpendicular parts. Hence ||x−y||²=||x−p||²+||p−y||², proving p is nearest.'],
[f('scalar projection = xᵀu/||u||','Signed length along u.'),f('projᵤ(x)=(xᵀu/uᵀu)u','Vector projection.'),f('||x−y||²=||x−p||²+||p−y||²','Pythagorean argument for nearest point.')],
table('Projection of (4,1) onto x-axis.',['Component','Vector','Length'],[['Input','(4,1)','√17'],['Retained','(4,0)','4'],['Residual','(0,1)','1']]),
flow('Orthogonal decomposition of x=(4,1).','x=(4,1)','u=(1,0)','p=(4,0)','e=(0,1)','pᵀe=0'),
{question:'Project x=(1,3) onto u=(2,1); compute squared residual length.',steps:['uᵀx=5 and uᵀu=5.','c=1, so p=(2,1).','e=x−p=(−1,2) and eᵀu=−2+2=0.','Squared distance is (−1)²+2²=5.']},
exam('NAT-style','Use projection to minimize distance.','Find the value t minimizing ||(1,5)−t(1,2)||².',['Derivative-free method: set residual perpendicular to (1,2).','t=((1,5)·(1,2))/(1²+2²)=11/5.','Pythagorean identity establishes the minimum.'],'2.2','A scalar projection onto a unit direction differs from the coefficient t of a non-unit vector.'),
'Computing only the dot product and calling it a vector, or mixing up signed scalar length with coefficient.',
[['Project (3,4) onto y-axis.','(0,4).'],['Project (1,−1) onto (1,1).','(0,0).'],['Projection of (2,3) onto x-axis: residual squared length?','9.']],
'Find the retained component by enforcing perpendicular residual. Closest point follows from Pythagoras.');

add('da-la/svd/singular-value-decomposition','Singular value decomposition','Section 2; R56 §12.2.3 (printed pp. 392–395)',
'Understand rectangular-matrix factorization and rank-k compression for data.',
'Can a non-square data matrix still be decomposed into orthogonal directions and nonnegative scales?',
'Singular value decomposition represents any real matrix as A=UΣVᵀ. It selects orthonormal input directions, scales them by nonnegative singular values and maps them to orthonormal output directions. Keeping the largest singular directions gives a lower-rank approximation, a foundation for dimensionality reduction and compression.',
['For A of shape m×n, diagonalize AᵀA, a symmetric positive semidefinite n×n matrix. Its eigenvectors form the right singular vectors vᵢ, and σᵢ=√λᵢ.',
 'For σᵢ>0, compute uᵢ=Avᵢ/σᵢ. These directions are orthonormal because vᵢᵀAᵀAvⱼ=λⱼvᵢᵀvⱼ.',
 'Order singular values from largest to smallest. Complete orthonormal bases as needed for zero singular values. Full U is m×m, rectangular Σ is m×n and V is n×n.',
 'The positive singular values count rank. Retaining the first k outer products minimizes the Frobenius reconstruction error over rank-k approximations, with squared error the sum of squared discarded singular values.'],
[f('A=UΣVᵀ','Full SVD with orthogonal U,V and rectangular diagonal Σ.'),f('AᵀAvᵢ=σᵢ²vᵢ; Avᵢ=σᵢuᵢ','Right singular eigenproblem and left direction construction.'),f('Aₖ=Σᵢ≤ₖ σᵢuᵢvᵢᵀ','Best rank-k approximation in Frobenius norm.'),f('||A−Aₖ||_F²=Σᵢ>ₖ σᵢ²','Discarded squared singular-value energy.')],
table('A=diag(5,2,1).',['Direction','Singular value','Squared contribution'],[['e₁','5','25'],['e₂','2','4'],['e₃','1','1']]),
bars('Squared singular values show which directions dominate reconstruction energy.',['σ₁²','σ₂²','σ₃²'],[25,4,1]),
{question:'Compute the nonzero singular values of A=[[3,0],[0,4],[0,0]].',steps:['AᵀA=diag(9,16).','Its eigenvalues are 16 and 9, with right singular vectors (0,1) and (1,0).','Singular values are 4 and 3. u₁=(0,1,0),u₂=(1,0,0).','A rank-1 approximation retains σ₁=4; Frobenius error is the discarded σ₂=3.']},
exam('NAT-style','Calculate low-rank approximation error.','A matrix has singular values 8,4,2,1. Enter the squared Frobenius error of its best rank-2 approximation.',['Retain the first two values, 8 and 4.','Discard 2 and 1.','Squared error=2²+1²=5.'],'5','Do not sum singular values directly or treat the squared error as the unsquared norm.'),
'Confusing eigenvalues of a general rectangular A with singular values, or treating zero singular values as independent image directions.',
[['Singular values of diag(−3,2)?','3,2.'],['Rank if σ=(5,1,0,0)?','2.'],['A is 4×3. Shape of full Σ?','4×3.']],
'Diagonalize AᵀA; square roots give singular values. Keep the largest directions for compression.');
add('da-opt/functions/functions-of-a-single-variable','Functions of one variable','Section 3; R57 differentiation lecture (functions and the chain rule)',
'Interpret a real-valued function, its domain and how changing one input changes the output.',
'If training loss is f(w)=(w−2)², which of w=0, 1, 2 gives the lowest loss?',
'A single-variable function assigns an output to each permitted input. For example, a model with one adjustable weight w can have a loss L(w) measuring prediction error. The domain defines allowed weights, while the range describes achievable outputs. A graph pairs each input with its output, showing trends, extrema and shape.',
['First specify the domain. A denominator cannot be zero; real logarithms require positive arguments; real even roots require nonnegative arguments.',
 'Read the graph at particular inputs. The vertical line property means each x in the domain has one output, even though two distinct inputs can share an output.',
 'For smooth f, secant slope (f(x+h)−f(x))/h measures average change. Its limit is the derivative, which measures instantaneous change.',
 'Composite functions represent sequential calculations. Their derivatives multiply through the chain rule, which later explains gradient propagation in machine learning.'],
[f('f:D→ℝ','D is the domain; range is {f(x):x∈D}.'),f('Δf/Δx=[f(x+h)−f(x)]/h','Average change over interval h≠0.'),f('f′(x)=limₕ→₀ [f(x+h)−f(x)]/h','Derivative if the limit exists.'),f('(g∘h)′(x)=g′(h(x))h′(x)','Chain rule for differentiable functions.')],
table('Loss f(w)=(w−2)².',['w','w−2','Loss'],[['0','−2','4'],['1','−1','1'],['2','0','0'],['3','1','1'],['4','2','4']]),
plot('Loss decreases toward w=2 and increases away from it.',[[0,4],[.5,2.25],[1,1],[1.5,.25],[2,0],[2.5,.25],[3,1],[3.5,2.25],[4,4]],'w','Loss'),
{question:'Find the real domain, range and derivative of f(x)=√(x−1).',steps:['Require x−1≥0, hence x≥1.','The square root is nonnegative and every y≥0 occurs at x=y²+1; range is [0,∞).','For x>1, differentiate the outer square root and multiply by the inner derivative 1: f′(x)=1/(2√(x−1)).','At x=1 no finite right derivative exists.']},
exam('NAT-style','Differentiate nested real-valued functions.','If f(x)=(2x²+1)³, find f′(1).',['Let h=2x²+1, so h′=4x.','By chain rule f′=3(2x²+1)²(4x).','At x=1, f′=3×9×4=108.'],'108','Differentiate both the outer and inner functions.'),
'Assuming every algebraic expression is defined for all real inputs, or omitting the derivative of the inner function.',
[['Domain of 1/(x−4)?','ℝ excluding 4.'],['Range of x² on ℝ?','[0,∞).'],['Derivative of (x+1)² at x=2?','6.']],
'Check domain, understand graph and output, then use derivative and chain rule to quantify local change.');

add('da-opt/taylor/taylor-series','Taylor series','Section 3; R03 §15.4 (complex Taylor and Maclaurin series as analogues; real-variable treatment is original)',
'Approximate nonlinear functions around a point and estimate local errors.',
'Near x=0, why is eˣ≈1+x a useful approximation, yet less accurate far away?',
'A Taylor polynomial matches a function and its first several derivatives at a chosen expansion point. Its constant term matches the value, its linear term matches slope, and its quadratic term matches curvature. This is useful when analyzing nonlinear loss functions or approximating them near a candidate optimum.',
['Choose expansion center a. Set h=x−a. Write a polynomial in h so successive derivatives agree with those of f at a.',
 'The kth derivative of hᵏ at h=0 equals k!, giving coefficient f⁽ᵏ⁾(a)/k!. Lower powers cannot supply the kth derivative, and higher powers vanish at the center.',
 'The finite polynomial approximates f. Under the usual smoothness conditions the Lagrange remainder is f⁽ⁿ⁺¹⁾(ξ)hⁿ⁺¹/(n+1)! for some ξ between a and x.',
 'For infinite Taylor series, equality with f requires the remainder to tend to zero as order grows. Some infinitely differentiable functions do not equal their Taylor series at every point.'],
[f('Tₙ(x)=Σₖ₌₀ⁿ f⁽ᵏ⁾(a)(x−a)ᵏ/k!','nth-degree Taylor polynomial.'),f('Rₙ(x)=f⁽ⁿ⁺¹⁾(ξ)(x−a)ⁿ⁺¹/(n+1)!','Lagrange error when hypotheses hold.'),f('eˣ=1+x+x²/2!+x³/3!+…','Maclaurin expansion for exponential.')],
table('At x=0.2 for eˣ (true value ≈1.22140276).',['Degree','Approximation','Absolute error (approx.)'],[['0','1','0.221403'],['1','1.2','0.021403'],['2','1.22','0.001403'],['3','1.221333','0.0000694']]),
bars('At x=0.2, the absolute error drops as the degree increases.',['0','1','2','3'],[.221403,.021403,.001403,.0000694]),
{question:'Find the degree-3 Maclaurin polynomial for sin x and approximate sin(0.2).',steps:['f(0)=0, f′(0)=1, f″(0)=0, f‴(0)=−1.','T₃(x)=x−x³/6.','At x=0.2, T₃=0.2−0.008/6≈0.1986667.','The actual sin(0.2)≈0.1986693; absolute error is about 0.00000266.']},
exam('NAT-style','Identify a Taylor coefficient at a nonzero center.','Find the coefficient of (x−1)² in the Taylor expansion of ln x about x=1.',['f′(x)=1/x and f″(x)=−1/x².','f″(1)=−1.','Coefficient is f″(1)/2!=−0.5.'],'−0.5','The coefficient is not simply the second derivative; divide by 2!.'),
'Using x instead of x−a around a nonzero center, ignoring factorials, or assuming an approximation is exact everywhere.',
[['Degree-1 expansion of eˣ around zero?','1+x.'],['What is the constant term of Taylor at a?','f(a).'],['Coefficient of x⁴ in cos x?','1/24.']],
'Match value and derivatives at the center using factorial-scaled terms. Estimate error using the remainder.');

add('da-opt/optimize/single-variable-optimization','Single-variable optimization','Section 3; R57 differentiation lecture (gradient descent); R03 §22.1 (basic optimization concepts)',
'Find global and local extrema analytically and understand one-dimensional gradient descent.',
'Does solving f′(x)=0 always find a minimum? How would you tell a maximum from a minimum?',
'Optimization chooses an input that minimizes or maximizes an objective. For a one-weight model, the objective may be squared prediction error. A derivative describes which direction changes the objective fastest locally. Critical points, endpoints and domain restrictions all matter when seeking a global optimum.',
['For differentiable interior extrema, f′(x)=0 is necessary, but stationary points may be maxima, minima or neither. Include nondifferentiable points when valid in the domain.',
 'Classify by derivative sign: changing from negative to positive indicates a strict local minimum in the neighborhood. A positive second derivative at a stationary point gives a sufficient local-minimum test; a negative value gives a maximum.',
 'On a closed bounded interval with continuous f, evaluate all candidates including endpoints and compare objective values to find global extrema.',
 'Gradient descent uses xₖ₊₁=xₖ−ηf′(xₖ). A small positive η moves downhill locally; excessively large steps may overshoot. Strict convexity means an interior stationary point is the unique global minimizer on a convex domain.'],
[f('f′(x*)=0','Necessary condition for a differentiable interior extremum.'),f('f″(x*)>0 (with f′(x*)=0)','Sufficient condition for strict local minimum.'),f('xₖ₊₁=xₖ−ηf′(xₖ)','Gradient descent, learning rate η>0.')],
table('Gradient descent for f(x)=(x−3)², η=0.25.',['k','xₖ','f′(xₖ)','f(xₖ)'],[['0','−1','−8','16'],['1','1','−4','4'],['2','2','−2','1'],['3','2.5','−1','0.25']]),
plot('Quadratic f(x)=(x−3)². The unique minimum is at x=3.',[[-1,16],[0,9],[1,4],[2,1],[3,0],[4,1],[5,4]],'x','f(x)'),
{question:'Find global minimum and maximum of f(x)=x³−3x on [−2,2].',steps:['f′=3x²−3, so candidates x=±1 inside the interval plus −2,2.','Evaluate f(−2)=−2, f(−1)=2, f(1)=−2, f(2)=2.','Global minimum −2 occurs at −2 and 1.','Global maximum 2 occurs at −1 and 2. The endpoints were essential.']},
exam('NAT-style','Execute a gradient descent iteration exactly.','L(w)=(w−4)². With initial w₀=0 and fixed learning rate 0.25, enter w₂.',['L′(w)=2(w−4).','w₁=0−0.25(−8)=2.','w₂=2−0.25(−4)=3.'],'3','Update from the latest iterate, using derivative rather than loss itself.'),
'Treating every stationary point as a minimum, ignoring endpoints, or assuming any step size guarantees descent.',
[['What is a stationary point of x²+6x+9?','x=−3; minimum.'],['For f=x³, classify x=0.','Stationary inflection, neither local minimum nor maximum.'],['f=x² on [1,3]: minimum at?','x=1, an endpoint.']],
'List critical points and endpoints; classify and compare objective values. Gradient descent approximates the minimizer iteratively.');

window.daMathLessons=data;
})();

// Original advanced practice (not previous-year questions).
(() => {
const advanced = {
  "da-prob/count/probability-axioms-sample-space-and-events": [
    [
      "NAT: P(A)=.6, P(B)=.5, P(A∩B)=.3. Find P(exactly one of A,B).",
      "0.5. Union=.6+.5−.3=.8. Remove intersection to count exactly one: .8−.3=.5."
    ],
    [
      "NAT: Fair dice twice. Condition on sum ≥10. Probability first die is 6?",
      "1/2. Outcomes summing 10,11,12 count 3+2+1=6; first die 6 appears with second 4,5,6: 3/6."
    ]
  ],
  "da-prob/count/independent-and-mutually-exclusive-events": [
    [
      "MSQ: P(A)=1/2,P(B)=1/3,P(A∪B)=2/3. A independent; B mutually exclusive; C P(A|B)=1/2; D P(Aᶜ∩Bᶜ)=1/3.",
      "A,C,D. Intersection=1/2+1/3−2/3=1/6=product, nonzero. Conditional probability=(1/6)/(1/3)=1/2; complement of union has probability 1/3."
    ],
    [
      "NAT: Three independent components have success .9,.8,.7. System succeeds when at least two succeed.",
      "0.902. Exactly two: .9·.8·.3 + .9·.2·.7 + .1·.8·.7=.398. All three=.504. Sum .902."
    ]
  ],
  "da-prob/joint/marginal-conditional-and-joint-probability": [
    [
      "NAT: Joint mass p(x,y)=k(x+y), x,y∈{1,2}. Find P(X=2|Y=1).",
      "3/5. Total unscaled mass 2+3+3+4=12, k=1/12. Conditional ratio (3/12)/(5/12)=3/5."
    ],
    [
      "NAT: Joint masses at (0,0),(0,1),(1,0),(1,1) are .1,.2,.3,.4. Find E[XY]−E[X]E[Y].",
      "−0.02. E[XY]=.4; E[X]=.7, E[Y]=.6; covariance=.4−.42=−.02."
    ]
  ],
  "da-prob/condmom/conditional-expectation-and-variance": [
    [
      "NAT: Group A probability .4, conditional mean 3 variance 1; B probability .6 mean 8 variance 4. Compute unconditional variance.",
      "8.8. E[Var]=.4+2.4=2.8; overall mean=6; Var(conditional means)=.4(3−6)²+.6(8−6)²=6; total 8.8."
    ],
    [
      "NAT: Fair coin selects a fair d6 or a fair d4. Compute variance of resulting roll.",
      "7/3. Conditional means 3.5 and 2.5, overall mean 3. Conditional variances 35/12 and 15/12, average 25/12; variance of means=1/4. Sum 28/12=7/3."
    ]
  ],
  "da-prob/condmom/correlation-and-covariance": [
    [
      "NAT: Var(X)=4, Var(Y)=9, Corr(X,Y)=−1/3. Compute Var(2X−Y).",
      "33. Cov=−(2·3)/3=−2. Variance=4·4+9−4(−2)=33."
    ],
    [
      "NAT: Independent X,Y each variance 2. Find Corr(X+Y,X−2Y).",
      "−1/√10. Cov=2−4=−2. Variances 4 and 10. Ratio −2/√40=−1/√10."
    ]
  ],
  "da-prob/pmf-pdf/pmf-pdf-and-cdf": [
    [
      "NAT: Continuous density f(x)=kx², 0≤x≤2; zero otherwise. Find P(1<X≤1.5).",
      "19/64. Normalization k(8/3)=1, k=3/8. F(x)=x³/8 on support. Difference ((3/2)³−1)/8=19/64."
    ],
    [
      "NAT: Discrete CDF jumps at x=0,1,3 to .2,.7,1 respectively. Find E[X²].",
      "3.2. Jump masses .2,.5,.3; second moment 0+.5+9·.3=3.2."
    ]
  ],
  "da-prob/extra-dist/discrete-bernoulli": [
    [
      "NAT: Eight independent Bernoulli(.25) trials; given exactly two successes, probability first two trials include one success?",
      "3/7. The two success positions are uniform among C(8,2)=28. Choose one from first 2 and one from remaining 6: 12/28=3/7."
    ],
    [
      "NAT: Independent Bernoulli variables with p=.2,.5,.8. Find E[(X+Y+Z)²].",
      "2.82. Sum mean=1.5; variance=.16+.25+.16=.57. Second moment=.57+2.25=2.82."
    ]
  ],
  "da-prob/extra-dist/t-distribution-and-chi-squared": [
    [
      "NAT: Six independent normal observations with sample variance 8 (denominator n−1), true variance 4. Evaluate chi-square statistic.",
      "10. Under normal iid sampling (n−1)S²/σ²∼χ²₅. Statistic=5·8/4=10."
    ],
    [
      "NAT: Normal sample of n=16 has mean 52, sample sd 8. Under μ=48, give one-sample t statistic and df.",
      "t=2, df=15. Estimated SE=8/√16=2. Standardize (52−48)/2=2; variance estimated from same sample costs one df."
    ]
  ],
  "da-prob/pmf-pdf/conditional-pdf": [
    [
      "NAT: Joint density f(x,y)=2 on 0<y<x<1; find E[Y|X=.8].",
      "0.4. Marginal f_X(x)=∫₀ˣ2dy=2x. Conditional f(y|x)=1/x on 0<y<x, uniform mean x/2."
    ],
    [
      "NAT: f(x,y)=6xy on 0<y<x<1 is not normalized. Correct k in kxy on this triangle, then calculate P(Y<X/2|X=x).",
      "k=8, probability 1/4. Integral ∫₀¹x(x²/2)dx=1/8. Conditional density 2y/x²; integrate 0 to x/2: (x/2)²/x²=1/4."
    ]
  ],
  "da-prob/clt/central-limit-theorem": [
    [
      "NAT: iid observations mean 20 variance 64, n=100. What standard-normal z corresponds to sample mean 21.2?",
      "1.5. SE=8/10=.8, z=(21.2−20)/.8=1.5. CLT approximates sample mean under finite variance, not an exact guarantee for arbitrary n."
    ],
    [
      "NAT: For iid Bernoulli(.4), n=100, normal approximation to P(S≤35) uses continuity correction. What z is used?",
      "−4.5/√24≈−0.9186. E[S]=40, Var[S]=24. Use boundary 35.5; standardized value=(35.5−40)/√24."
    ]
  ],
  "da-prob/clt/confidence-intervals": [
    [
      "NAT: Normal-population mean, known σ=12, n=144; 95% z critical 1.96. Find interval width.",
      "3.92. SE=12/12=1; margin=1.96, interval width=2·1.96."
    ],
    [
      "NAT: Known σ=10; target 95% z interval margin no more than 1.5. Use z=1.96. Smallest integer n?",
      "171. Solve n≥(1.96·10/1.5)²=170.737…; round upward because smaller n violates error target."
    ]
  ],
  "da-prob/tests/z-t-and-chi-squared-tests": [
    [
      "NAT: Goodness-of-fit counts (30,50,20), null probabilities (.25,.5,.25). No parameters estimated. Statistic and df?",
      "2, df=2. Expected counts 25,50,25. Sum squared standardized differences: 25/25+0+25/25=2; df=3−1."
    ],
    [
      "NAT: One-sided known-σ z-test H₀: μ=10 vs μ>10, x̄=11.2, σ=3,n=25. Compute z and decision at upper critical 1.645.",
      "2; reject H₀. SE=3/5=.6, observed excess=1.2, z=2>1.645. Rejecting is evidence against null, not certainty."
    ]
  ],
  "da-la/spaces/vector-spaces-and-subspaces": [
    [
      "NAT: Subspace of R⁴ satisfying x₁+x₂+x₃=0 and x₂+x₃+x₄=0. Dimension?",
      "2. Subtract equations gives x₁=x₄; choose x₂,x₃ freely and set x₁=x₄=−x₂−x₃. Two independent spanning vectors."
    ],
    [
      "MSQ: U={(x,y,z):x+y=0}, V={(x,y,z):y+z=0}. A dim U=2; B dim intersection=1; C dim sum=3; D U∪V is a subspace.",
      "A,B,C. Each independent constraint removes one dimension. Intersection spans (1,−1,1); dim sum=2+2−1=3. (1,−1,0)∈U, (0,1,−1)∈V, sum (1,0,−1) belongs to neither, disproving D."
    ]
  ],
  "da-la/dependence/linear-dependence-and-independence": [
    [
      "NAT: Vectors (1,1,1),(0,1,2),(2,3,k). Find k making them dependent.",
      "4. First coordinate forces coefficient 2 on first vector, second forces coefficient 1 on second; third predicts 2+2=4."
    ],
    [
      "MSQ: Set S={v₁,v₂,v₃} independent. A {v₁+v₂,v₂+v₃,v₁+v₃} independent over R; B {v₁−v₂,v₂−v₃,v₃−v₁} independent; C no vector in S zero; D span same for set A.",
      "A,C,D. Coefficient matrix for A has determinant 2≠0, so invertible and same span. B sums to zero, hence dependent; any zero in S would itself create nontrivial dependence."
    ]
  ],
  "da-la/special/projection-matrix": [
    [
      "NAT: Orthogonal projection onto span(1,2) in R²; find squared residual norm for b=(3,0).",
      "36/5. Project b onto a using a(aᵀb)/(aᵀa)=(3/5,6/5). Residual=(12/5,−6/5); squared norm=(144+36)/25=36/5."
    ],
    [
      "NAT: P=aaᵀ/(aᵀa), a=(1,2,2). Find trace(P) and rank(P).",
      "Both 1. Diagonal squares sum (1+4+4)/9=1; all columns scalar multiples of nonzero a and at least one nonzero, hence rank 1."
    ]
  ],
  "da-la/special/orthogonal-matrix": [
    [
      "NAT: Q=[[3/5,−4/5],[4/5,3/5]]. Distance between Q(1,2) and Q(4,6)?",
      "5. Columns have unit length and dot zero, so QᵀQ=I. Norm of transformed difference equals norm of (−3,−4), namely 5."
    ],
    [
      "MSQ: Real square orthogonal Q, A det Q=±1; B eigenvalues all +1; C Q preserves inner products; D Q⁻¹=Qᵀ.",
      "A,C,D. QᵀQ=I implies determinant squared 1 and inverse transpose; (Qx)ᵀ(Qy)=xᵀy. Q=−I disproves B."
    ]
  ],
  "da-la/special/idempotent-matrix": [
    [
      "NAT: Real 5×5 P with P²=P and trace 3. Find nullity.",
      "2. Eigenvalues satisfy λ²=λ, hence 0 or 1; polynomial t(t−1) has distinct roots, so P diagonalizable. Three ones give rank 3 and nullity 5−3=2."
    ],
    [
      "MSQ: P=[[1,2],[0,0]]. A P²=P; B P symmetric; C rank 1; D orthogonal projection.",
      "A,C. Multiplication gives original P, one nonzero row; not symmetric. An orthogonal projector is symmetric, so D false: e.g. residual (−2,1) for (0,1) not orthogonal to range x-axis."
    ]
  ],
  "da-la/special/partitioned-matrices": [
    [
      "NAT: For A=[[2,1,0],[0,3,1],[0,0,4]], viewed as upper block triangular with 2×2 top-left block, determinant?",
      "24. Determinant = det([[2,1],[0,3]])·4=6·4. Off-diagonal block does not affect triangular block determinant."
    ],
    [
      "NAT: Block matrix M=[[I₂,B],[0,I₂]], B=[[1,2],[3,4]]. Compute sum of entries of upper-right block of M⁻¹.",
      "−10. Multiply M by [[I,−B],[0,I]]; off-diagonal cancels, so inverse upper-right block −B. Sum=−(1+2+3+4)."
    ]
  ],
  "da-la/quadratic/quadratic-forms": [
    [
      "NAT: q(x,y)=2x²+6xy+5y²; determinant of symmetric matrix of q and classification?",
      "1, positive definite. Cross coefficient is twice off-diagonal, A=[[2,3],[3,5]]. det=10−9=1 and first leading minor 2>0, both positive by Sylvester criterion."
    ],
    [
      "NAT: Minimum of q on x²+y²=1 for q=3x²+4xy+3y².",
      "1. Matrix [[3,2],[2,3]] has eigenvalues 3±2=1,5. Rayleigh quotient minimum 1 attained at unit vector (1,−1)/√2."
    ]
  ],
  "da-la/gaussian/gaussian-elimination": [
    [
      "NAT: Solve x+y+z=6, 2x+y+z=7, x+2y+3z=14. Find xyz.",
      "6. Subtract first equation from second gives x=1. Remaining y+z=5, 2y+3z=13, subtract twice first gives z=3, y=2; product 6."
    ],
    [
      "NAT: System x+y=2, 2x+2y=k; for what k is it consistent and what is solution-space dimension then?",
      "k=4, dimension 1. Row2−2row1 gives 0=k−4. If k=4 one independent row in two unknowns leaves one free parameter."
    ]
  ],
  "da-la/dependence/rank-and-nullity": [
    [
      "NAT: A is 4×6, rank 3; B is 6×5, rank 4. Minimum possible rank AB?",
      "1. Image B has dimension 4; kernel A dimension 6−3=3. Restrict A to image B: rank≥4−3=1, attainable if kernel A lies in image B."
    ],
    [
      "NAT: A is 3×5 with rank 2. Find nullities of A and Aᵀ.",
      "3 and 1. Rank of transpose equals rank. Apply rank-nullity separately to domain dimensions 5 and 3."
    ]
  ],
  "da-la/special/projections": [
    [
      "NAT: Project b=(1,2,3) onto plane x+y+z=0; squared projection norm?",
      "2. Plane normal n=(1,1,1), component along n=(2,2,2). Plane projection=(−1,0,1), squared norm=2."
    ],
    [
      "NAT: Orthogonal projection onto span{(1,1,0),(0,0,1)} of (3,1,7); residual dot (1,−1,0)?",
      "2. Basis vectors orthogonal. Projection=(2,2,7); residual=(1,−1,0); dot=2, while residual dot spanning basis vectors =0."
    ]
  ],
  "da-la/svd/singular-value-decomposition": [
    [
      "NAT: A=[[3,0],[0,4],[0,0]]. Sum of singular values and rank?",
      "7, rank 2. AᵀA=diag(9,16); singular values positive square roots 3,4. Both nonzero."
    ],
    [
      "NAT: A=[[1,1],[1,1]]. Largest singular value and Frobenius error of best rank-one approximation?",
      "2, error 0. AᵀA=[[2,2],[2,2]] has eigenvalues 4,0, singular values 2,0. Already rank one; discard only zero singular value."
    ]
  ],
  "da-opt/functions/functions-of-a-single-variable": [
    [
      "NAT: f(x)=√(4−x²)/(x−1). How many integers in its real domain?",
      "4. Radicand nonnegative gives −2≤x≤2, denominator excludes 1. Integers −2,−1,0,2."
    ],
    [
      "NAT: f(x)=(x−1)²+2 restricted to x≥1; inverse at 11?",
      "4. Solve (x−1)²=9; roots x=4,−2. Restricted domain selects 4. The range is [2,∞)."
    ]
  ],
  "da-opt/taylor/taylor-series": [
    [
      "NAT: Coefficient of x⁴ in Taylor series of e^(2x)cos x about 0?",
      "−7/24. Terms: e^(2x) contributes 16/24; multiply its x² coefficient 2 with cos x term −1/2; cos x⁴ gives 1/24. Sum 16/24−1+1/24=−7/24."
    ],
    [
      "NAT: Approximate √(1.04) by second-order Taylor around 1.",
      "1.0198. Let h=.04, f(1)=1, f′(1)=1/2, f″(1)=−1/4. Approximation 1+h/2−h²/8=1+.02−.0002."
    ]
  ],
  "da-opt/optimize/single-variable-optimization": [
    [
      "NAT: Minimize f(x)=x³−3x on [−2,3]. Find minimum value.",
      "−2. Critical points ±1 from derivative 3x²−3; evaluate endpoints f(−2)=−2, f(3)=18 and f(−1)=2, f(1)=−2. Minimum −2 attained twice."
    ],
    [
      "NAT: Gradient descent on f(x)=3(x−2)², step .1, x₀=7. Find x₂.",
      "2.8. Derivative 6(x−2); error multiplies 1−.1·6=.4. e₀=5,e₂=.8 so x₂=2.8. Converges because absolute factor <1."
    ]
  ]
};
for (const lesson of window.daMathLessons) {
  const pairs = advanced[lesson.id];
  if (pairs) lesson.practice.push(...pairs.map(([q,a]) => ["Original GATE-style · "+q,a]));
}
})();

(() => {
  const l=window.daMathLessons.find(l=>l.id==="da-prob/tests/z-t-and-chi-squared-tests");
  l.diagram={kind:"graph",directed:true,caption:"For this two-sided z test at significance level 5%, use the critical region |z|>1.96 (with exact critical value rounded). Here z=2.5 follows Yes. A No does not prove H₀.",nodes:[{id:"stat",label:"Compute z",x:160,y:20},{id:"test",label:"|z| > 1.96?",x:160,y:75},{id:"yes",label:"Reject H₀",x:70,y:155},{id:"no",label:"Fail to reject H₀",x:245,y:155}],edges:[{from:"stat",to:"test"},{from:"test",to:"yes",label:"Yes"},{from:"test",to:"no",label:"No"}]};
})();
