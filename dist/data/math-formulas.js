// Original revision aids and GATE-style problems. Each entry is specific to one paper.
// These are supplemental formula cards, not complete reviewed subtopic lessons.
(() => {
const out={}
function add(id,formulas,type,question,steps,answer,trap){
 out[id]={formulas,type,question,steps,answer,trap}
}
add('cs-math/logic',[
 ['p → q ≡ ¬p ∨ q','p and q are propositions. Only p=true and q=false violates the implication.'],
 ['¬∀x P(x) ≡ ∃x ¬P(x)','x ranges over the stated domain. Negate a universal by finding a counterexample.'],
 ['2ⁿ truth-table rows','n is the number of distinct Boolean atoms; each has two independent truth choices.']
],'MCQ-style','For three distinct propositions p, q, r, how many truth assignments make (p → q) ∧ r true? Options: 2, 3, 4, 6.',[
 'This is a counting question over truth values. The conjunction requires r=true.',
 'Of the four assignments to p,q, the implication excludes only (T,F). Three assignments remain.',
 'r has one permitted value, so 3×1=3.'],'3','Do not count all eight rows; r must be true.')
add('cs-math/sets',[
 ['|A ∪ B| = |A| + |B| − |A ∩ B|','Subtract the intersection because it is included in both counts. A,B are finite sets.'],
 ['|P(A)| = 2ⁿ, n = |A|','Each of n distinct elements has two choices: inside or outside a subset.'],
 ['|A × B| = |A| × |B|','Choose the first and second entries independently; ordered pairs retain order.'],
 ['Reflexive: ∀x xRx; symmetric: xRy ⇒ yRx; transitive: (xRy ∧ yRz) ⇒ xRz','R is a relation on one set. All three are needed for an equivalence relation.'],
 ['Injective: f(x)=f(y) ⇒ x=y; surjective: ∀b∈B ∃a∈A f(a)=b','A function f:A→B is bijective if both conditions hold. Composition (g∘f)(x)=g(f(x)).']
],'NAT-style','A has 9 elements, B has 7 and their intersection has 4. How many subsets does A ∪ B have?',[
 'The question asks for subsets, so first calculate the size of the union.',
 'Use inclusion-exclusion: 9+7−4=12 distinct elements.',
 'Each of the 12 elements is included or excluded independently: 2¹²=4096.'],'4096','12 is the number of elements, not the number of subsets.')
add('cs-math/orders',[
 ['x ≼ x; (x ≼ y ∧ y ≼ x) ⇒ x=y; (x ≼ y ∧ y ≼ z) ⇒ x ≼ z','Reflexivity, antisymmetry and transitivity characterize a partial order.'],
 ['a ∧ b = greatest lower bound; a ∨ b = least upper bound','For a lattice both exist for every pair. Here ∧ and ∨ denote meet and join, not truth values.']
],'NAT-style','In the divisibility lattice of positive divisors of 12, find the join of 4 and 6.',[
 'The ordering a ≼ b means a divides b. An upper bound must be divisible by 4 and 6.',
 'The common multiples in the set of divisors of 12 include 12 only.',
 'The least upper bound is lcm(4,6)=12.'],'12','Greatest common divisor gives the meet, which is 2.')
add('cs-math/groups',[
 ['(a⋆b)⋆c = a⋆(b⋆c)','Associativity allows parentheses to move; closure keeps results in the set.'],
 ['a⋆e=e⋆a=a; a⋆a⁻¹=a⁻¹⋆a=e','e is the identity. Every element of a group must have a two-sided inverse.']
],'MCQ-style','Under addition modulo 8, which element is the inverse of 3? Options: 1, 3, 5, 7.',[
 'The identity for addition is 0 modulo 8.',
 'Find x with 3+x ≡ 0 (mod 8). Then x ≡ −3 ≡ 5 (mod 8).',
 'Check: (3+5) mod 8=0.'],'5','The inverse depends on the operation. Multiplicative inverses solve a different equation.')
add('cs-math/graph-theory',[
 ['Σ deg(v) = 2|E|','For a finite undirected graph, each edge contributes twice to the degree sum.'],
 ['χ(G)=2 for a bipartite graph with at least one edge','χ is the minimum number of vertex colors. Bipartite graphs admit two colors and have no odd cycle.'],
 ['|M| ≤ ⌊|V|/2⌋','A matching M uses two distinct vertices per selected edge, without shared endpoints.']
],'NAT-style','An undirected graph has 6 vertices with degrees 3,3,2,2,2,2. How many edges?',[
 'The question gives degrees, so use the degree-sum identity.',
 'Sum the degrees: 3+3+2+2+2+2=14.',
 'Each edge contributes 2 to this total, so |E|=14/2.'],'7','The degree sum counts the two endpoints of each edge.')
add('cs-math/combinatorics',[
 ['ⁿPᵣ = n!/(n−r)!','Choose r distinct objects from n when order matters; 0≤r≤n.'],
 ['ⁿCᵣ = n!/[r!(n−r)!]','Choose r distinct objects when order does not matter; divide by r! arrangements.'],
 ['|A∪B∪C|=|A|+|B|+|C|−|A∩B|−|A∩C|−|B∩C|+|A∩B∩C|','Inclusion-exclusion corrects overlapping counts.']
],'NAT-style','A committee of three is chosen from five students, including at least one of two designated students. How many committees?',[
 'Order does not matter, so choose combinations.',
 'All committees: C(5,3)=10. Committees with neither designated student: C(3,3)=1.',
 'Subtract the forbidden committees: 10−1.'],'9','Adding the two designated-member counts double-counts committees containing both.')
add('cs-math/recurrences',[
 ['aₙ = r·aₙ₋₁, a₀=c ⇒ aₙ=crⁿ','First-order geometric recurrence; r is the constant multiplier.'],
 ['A(x)=Σₙ≥₀ aₙxⁿ; Σₙ≥₀ rⁿxⁿ=1/(1−rx)','Generating functions encode coefficients; the geometric series holds formally or for |rx|<1.']
],'NAT-style','Let a₀=2 and aₙ=3aₙ₋₁+1 for n≥1. What is a₃?',[
 'Start at the given base case. a₁=3×2+1=7.',
 'a₂=3×7+1=22.',
 'a₃=3×22+1=67. The additive term prevents using aₙ=2·3ⁿ directly.'],'67','Always carry the additive term and respect the base index.')
add('cs-math/matrices',[
 ['rank(A)=rank([A|b])','A linear system Ax=b is consistent exactly when the coefficient and augmented ranks match.'],
 ['rank(A)=n ⇒ a unique solution (if consistent)','n is the number of unknowns. If the ranks match but rank<n, infinitely many real solutions.'],
 ['det(AB)=det(A)det(B); det(A)≠0 ⇔ A invertible','For square matrices of the relevant sizes.']
],'MCQ-style','For x+y=2 and 2x+2y=5, decide whether the real solution is unique, infinite or nonexistent.',[
 'The second coefficient row is twice the first. rank(A)=1.',
 'Subtract twice the first equation from the second: 0=1.',
 'The augmented matrix has rank 2, so the system is inconsistent.'],'No solution','Dependent coefficient rows do not automatically imply infinitely many solutions.')
add('cs-math/eigen',[
 ['Av=λv, v≠0; det(A−λI)=0','An eigenvector v keeps its direction up to scaling λ. The determinant equation finds possible eigenvalues for square A.'],
 ['A=LU; Ly=b, Ux=y','For an available LU factorization, solve two triangular systems. Pivoting may require a permutation.']
],'NAT-style','For A=[[2,1],[0,5]], find the sum of its eigenvalues.',[
 'For an upper triangular matrix, det(A−λI)=(2−λ)(5−λ).',
 'The roots are λ=2 and λ=5.',
 'Their sum is 7, which also equals trace(A).'],'7','The determinant is the product of eigenvalues, not their sum.')
add('cs-math/limits',[
 ['limₓ→ₐ f(x)=f(a)','Continuity requires the two-sided limit to exist and equal the function value.'],
 ['f′(a)=limₕ→₀ [f(a+h)−f(a)]/h','The derivative is the limiting slope; differentiability implies continuity.'],
 ['(f∘g)′(x)=f′(g(x))g′(x)','Chain rule: multiply the outer derivative evaluated at the inner value by the inner derivative.']
],'NAT-style','Evaluate lim as x approaches 2 of (x²−4)/(x−2).',[
 'Direct substitution produces 0/0, which is an indeterminate form.',
 'Factor x²−4=(x−2)(x+2). For x≠2 cancel the shared factor.',
 'As x approaches 2, x+2 approaches 4.'],'4','A limit may exist even when the original expression is undefined at the target.')
add('cs-math/extrema',[
 ['f′(c)=0','An interior differentiable extremum must be stationary; nondifferentiable points and endpoints need separate checks.'],
 ['f″(c)>0 ⇒ local minimum; f″(c)<0 ⇒ local maximum','At a stationary point where the second derivative test applies. Zero is inconclusive.']
],'NAT-style','Find the minimum value of f(x)=x²−6x+11 over all real x.',[
 'Differentiate: f′=2x−6. Set to zero, obtaining x=3.',
 'f″=2>0; the quadratic opens upward, so this is the global minimum.',
 'Evaluate f(3)=9−18+11=2.'],'2','The location (3) and the minimum value (2) are different answers.')
add('cs-math/mvt',[
 ['f′(c)=[f(b)−f(a)]/(b−a)','Mean value theorem: f continuous on [a,b], differentiable on (a,b), and a<b.'],
 ['∫ₐᵇ f(x)dx = F(b)−F(a)','F is an antiderivative of continuous f. Signed area, not always positive.']
],'NAT-style','For f(x)=x² on [1,3], find c guaranteed by the mean value theorem.',[
 'Polynomials satisfy the continuity and differentiability assumptions.',
 'The secant slope is (9−1)/(3−1)=4.',
 'f′(c)=2c=4, so c=2 lies strictly between 1 and 3.'],'2','Do not substitute the average endpoint value for the average slope.')
add('cs-math/prob',[
 ['P(A|B)=P(A∩B)/P(B)','B is the observed event and P(B)>0.'],
 ['P(B)=Σᵢ P(B|Aᵢ)P(Aᵢ)','The Aᵢ form disjoint exhaustive cases.'],
 ['P(Aⱼ|B)=P(B|Aⱼ)P(Aⱼ)/P(B)','Bayes theorem reverses the conditioning with a normalizing denominator.']
],'NAT-style','A machine makes 60% of parts with 2% defective. Another makes 40% with 5% defective. Given a defective part, what percentage came from the second machine? Round to 1 decimal.',[
 'Let B denote machine two, D defect. The joint probability P(B∩D)=0.4×0.05=0.02.',
 'Total defect probability: 0.6×0.02+0.4×0.05=0.032.',
 'Divide: P(B|D)=0.02/0.032=0.625, or 62.5%.'],'62.5','The machine’s defect rate 5% has the opposite conditioning.')
add('cs-math/rv',[
 ['E[X]=Σₓ xP(X=x); Var(X)=E[X²]−E[X]²','For discrete X with appropriate finite moments; continuous moments use integrals against a density.'],
 ['P(X=k)=C(n,k)pᵏ(1−p)ⁿ⁻ᵏ','Binomial counts successes in n independent trials with fixed success probability p.'],
 ['P(X=k)=e^(−λ)λᵏ/k!','Poisson counts events at nonnegative integer k, with positive mean and variance λ.'],
 ['Z=(X−μ)/σ','Standardize a normal random variable with mean μ and positive standard deviation σ.'],
 ['f(x)=λe^(−λx) for x≥0 (exponential); f(x)=1/(b−a) for a≤x≤b (uniform)','These continuous densities are zero outside their support; λ>0 and b>a.']
],'NAT-style','Three independent bits are 1 with probability 0.5 each. Find the probability of exactly two ones.',[
 'Use binomial n=3, k=2, p=0.5.',
 'There are C(3,2)=3 positions for the two successes; each arrangement has probability (0.5)³=1/8.',
 'Add the three disjoint cases: 3/8.'],'0.375','(0.5)² ignores the remaining zero and the three possible arrangements.')
add('cs-math/stats',[
 ['μ=Σxᵢ/n; σ²=Σ(xᵢ−μ)²/n; σ=√σ²','Population mean, variance and standard deviation for n observations. Sample variance estimator divides by n−1.'],
 ['Median = middle value (or average of two middle values)','Sort first. Mode is the value with highest frequency.']
],'NAT-style','Find the population variance of the numbers 2,4,6.',[
 'Mean μ=(2+4+6)/3=4.',
 'Squared deviations are 4,0,4; total 8.',
 'Divide by 3 for population variance: 8/3.'],'8/3 (about 2.667)','Do not use n−1 unless the question specifies the sample variance estimator.')
add('da-prob/count',[
 ['P(A∪B)=P(A)+P(B)−P(A∩B)','The overlap is subtracted once. Disjoint events have zero intersection.'],
 ['P(A∩B)=P(A)P(B) (independent events)','Independence means knowing one event does not change the probability of the other.'],
 ['C(n,r)=n!/[r!(n−r)!]','Count size-r subsets of n distinct elements. Divide favorable counts by total counts only if equally likely.']
],'NAT-style','A fair six-sided die is rolled once. What is P(even or greater than 4)?',[
 'The sample space is {1,2,3,4,5,6}. Even={2,4,6}, greater than 4={5,6}.',
 'The overlap is {6}, so the union has 3+2−1=4 outcomes.',
 'Divide by 6 equally likely outcomes: 2/3.'],'2/3','The events overlap at 6; adding without subtracting counts it twice.')
add('da-prob/prob',[
 ['P(C|E)=P(E|C)P(C)/Σᵢ P(E|Cᵢ)P(Cᵢ)','Classes Cᵢ partition the population; E denotes observed evidence. The denominator must be positive.'],
 ['P(C|E) ∝ P(E|C)P(C)','Prior × likelihood gives an unnormalized posterior. Normalize over all classes.']
],'NAT-style','A classifier flags 80% of class A and 10% of class B. A forms 20% of the data. Given a flag, find P(A|flag).',[
 'Prior probabilities: P(A)=0.2 and P(B)=0.8.',
 'True flags contribute 0.8×0.2=0.16, other flags 0.1×0.8=0.08.',
 'Normalize: 0.16/(0.16+0.08)=2/3.'],'2/3','The likelihood 0.8 alone does not include the class prior.')
add('da-prob/joint',[
 ['pₓ(x)=Σᵧ p(x,y); p(y|x)=p(x,y)/pₓ(x)','Marginalize over y; condition by normalizing the row with positive marginal probability.'],
 ['fₓ(x)=∫ f(x,y)dy; f(y|x)=f(x,y)/fₓ(x)','Continuous joint density; integrate over the support and condition where fₓ(x)>0.']
],'NAT-style','Joint PMF values for (X,Y)=(0,0),(0,1),(1,0),(1,1) are 0.1,0.2,0.3,0.4. Find P(Y=1|X=1).',[
 'The X=1 row totals 0.3+0.4=0.7.',
 'The cell satisfying X=1,Y=1 has mass 0.4.',
 'Normalize the row: 0.4/0.7=4/7.'],'4/7','The Y=1 marginal 0.6 is not the denominator when conditioning on X.')
add('da-prob/condmom',[
 ['E[X]=E[E[X|Y]]','Average conditional means over the distribution of Y.'],
 ['Var(X)=E[Var(X|Y)]+Var(E[X|Y])','Total variance includes within-group and between-group variation.'],
 ['Cov(X,Y)=E[XY]−E[X]E[Y]; ρ=Cov(X,Y)/(σₓσᵧ)','Correlation requires positive, finite standard deviations.']
],'NAT-style','Two equally probable groups have conditional means 2 and 6. Both conditional variances are 1. Find total variance.',[
 'Overall mean is (2+6)/2=4.',
 'Average within-group variance=1; variance of the group means=((2−4)²+(6−4)²)/2=4.',
 'Total variance=1+4=5.'],'5','Averaging variances alone ignores variation between group means.')
add('da-prob/stats',[
 ['x̄=Σxᵢ/n; s²=Σ(xᵢ−x̄)²/(n−1)','Sample mean and usual unbiased sample variance estimator for n>1.'],
 ['σ=√Var(X)','Standard deviation has the same units as the data; variance has squared units.']
],'NAT-style','Find the sample variance estimator for observations 2,4,6.',[
 'The mean is 4. The deviations are −2,0,2.',
 'Their squares sum to 8.',
 'The question asks for the sample estimator, so divide by n−1=2: s²=4.'],'4','Population variance instead divides by 3.')
add('da-prob/rv',[
 ['E[X]=Σₓ xp(x) or ∫xf(x)dx','Use a PMF for discrete values and a density for continuous values.'],
 ['Var(X)=E[X²]−E[X]²','Subtract the square of the mean from the second moment.'],
 ['E[aX+b]=aE[X]+b; Var(aX+b)=a²Var(X)','A constant shift does not affect variance.'],
 ['Binomial: P(X=k)=C(n,k)pᵏ(1−p)ⁿ⁻ᵏ','n independent Bernoulli trials with success probability p; count k successes.'],
 ['Poisson: P(X=k)=e^(−λ)λᵏ/k!, k=0,1,…','Discrete count distribution with positive mean λ; never treat it as a continuous PDF.'],
 ['Normal standardization: Z=(X−μ)/σ','For normal X with σ>0, Z is standard normal.'],
 ['Exponential: f(x)=λe^(−λx), x≥0; uniform: f(x)=1/(b−a), a≤x≤b','Continuous waiting-time and constant-density models; zero outside their support, λ>0, b>a.']
],'NAT-style','If E[X]=3 and Var(X)=2, find Var(4X−7).',[
 'The constant −7 moves every value by the same amount.',
 'Scaling deviations by 4 scales squared deviations by 16.',
 'Var(4X−7)=16×2=32.'],'32','Do not multiply variance by 4 or subtract 7.')
add('da-prob/pmf-pdf',[
 ['Σₓ p(x)=1; ∫ f(x)dx=1','A PMF assigns mass; a PDF integrates to probability over an interval. Both are nonnegative.'],
 ['F(x)=P(X≤x); P(a<X≤b)=F(b)−F(a)','CDF accumulates probability up to x. A continuous density is F′ where differentiable.']
],'NAT-style','A continuous variable has density f(x)=2x for 0≤x≤1 and 0 otherwise. Find P(X≤0.5).',[
 'First check normalization: integral from 0 to 1 of 2x is 1.',
 'CDF inside the support is integral from 0 to x of 2t dt=x².',
 'At 0.5 the CDF is 0.25.'],'0.25','f(0.5)=1 is a density value, not point probability.')
add('da-prob/extra-dist',[
 ['Bernoulli: E[X]=p; Var(X)=p(1−p)','One success/failure trial. X=1 with probability p, otherwise zero.'],
 ['χ²ₖ = Σᵢ₌₁ᵏ Zᵢ²','Sum of squares of k independent standard normal variables. Mean=k, variance=2k.'],
 ['T=Z/√(U/ν)','Z is standard normal and U is independent chi-square with ν degrees of freedom; T has Student t distribution.']
],'NAT-style','Let Z₁,Z₂,Z₃ be independent standard normal variables. Find E[Z₁²+Z₂²+Z₃²].',[
 'Each Z has mean 0 and variance 1, so E[Z²]=1.',
 'By linearity of expectation the sum has mean 1+1+1=3.',
 'It has a chi-square distribution with 3 degrees of freedom.'],'3','The mean of Z is zero, but the mean of its square is one.')
add('da-prob/clt',[
 ['E[X̄]=μ; Var(X̄)=σ²/n','For an independent identically distributed sample with finite variance; SE=σ/√n.'],
 ['(X̄−μ)/(σ/√n) ≈ N(0,1)','Central limit theorem approximation for large n under the stated conditions.'],
 ['x̄ ± z*σ/√n','Two-sided confidence interval for a normal population with known σ, or appropriate large-sample approximation.']
],'NAT-style','A sample of n=100 from a normal population has mean 20 and known σ=5. Find the upper endpoint of the 95% interval using z*=1.96.',[
 'The standard error is 5/√100=0.5.',
 'Margin is 1.96×0.5=0.98.',
 'Upper endpoint is 20+0.98=20.98.'],'20.98','Use standard error of the mean, not the individual standard deviation.')
add('da-prob/tests',[
 ['z=(x̄−μ₀)/(σ/√n)','One-sample z statistic for known σ under the model assumptions.'],
 ['t=(x̄−μ₀)/(s/√n), df=n−1','One-sample t statistic for a normal population with unknown σ.'],
 ['χ²=Σ (Oᵢ−Eᵢ)²/Eᵢ','Chi-square count statistic with positive expected counts and suitable approximation conditions.']
],'MCQ-style','A normal-population sample has n=16, mean 12, sample SD 4. Test μ₀=10 with unknown σ. Which statistic: z=2, t=2, t=0.5, or χ²=2?',[
 'Population SD is unknown and the normal sample model is given.',
 'Use t: SE=s/√n=4/4=1.',
 'Statistic t=(12−10)/1=2 with 15 degrees of freedom.'],'t=2','The statistic and rejection decision are separate; significance level and tail also matter.')
add('da-la/spaces',[
 ['αu+βv ∈ W for all u,v∈W and scalars α,β','A nonempty subset W of a vector space is a subspace if closed under linear combinations.'],
 ['span(v₁,…,vₖ)={Σᵢ cᵢvᵢ}','All linear combinations of the listed vectors form their span.']
],'MCQ-style','Which is a subspace of R²: x+y=1 or x+y=0?',[
 'Every subspace must contain the zero vector.',
 'The equation x+y=1 fails for (0,0), so that set cannot qualify.',
 'The homogeneous set x+y=0 contains (0,0) and remains closed under linear combinations.'],'x+y=0','A line is a subspace only when it passes through the origin.')
add('da-la/dependence',[
 ['Σᵢ cᵢvᵢ=0 ⇒ all cᵢ=0','Linear independence means the zero linear combination has only trivial coefficients.'],
 ['rank(A)+nullity(A)=n','For an m×n matrix; rank counts independent columns, nullity is dimension of its kernel.']
],'NAT-style','A 3×5 real matrix has rank 2. Find the dimension of its null space.',[
 'The matrix maps R⁵ to R³, so n=5.',
 'Rank-nullity uses the domain dimension, not number of rows.',
 'Nullity=5−2=3.'],'3','Using 3−2 gives the wrong domain dimension.')
add('da-la/matrices',[
 ['det([[a,b],[c,d]])=ad−bc','A 2×2 determinant measures signed area scale. Nonzero determinant means invertibility.'],
 ['rank(A)=rank([A|b])','The linear system is consistent if the augmented column adds no independent direction.']
],'NAT-style','Find det([[3,2],[1,4]]).',[
 'Use the 2×2 determinant formula ad−bc.',
 'Multiply main diagonal: 3×4=12. Other diagonal: 2×1=2.',
 'Subtract: 12−2=10.'],'10','A determinant is a signed scalar, not the sum of elements.')
add('da-la/eigen',[
 ['Av=λv; det(A−λI)=0','Nonzero eigenvector v scales by eigenvalue λ.'],
 ['Σλᵢ=tr(A); ∏λᵢ=det(A)','For a square matrix, eigenvalues are counted with algebraic multiplicity over the complex numbers.'],
 ['PA=LU','With pivoting, P permutes rows. Use Ly=Pb and Ux=y.']
],'NAT-style','A 2×2 matrix has trace 7 and determinant 12. Find its larger real eigenvalue.',[
 'The characteristic polynomial is λ²−7λ+12.',
 'Factor: (λ−3)(λ−4)=0.',
 'The eigenvalues are 3 and 4, so the larger is 4.'],'4','Trace gives the sum, determinant the product.')
add('da-la/special',[
 ['P=uuᵀ/(uᵀu)','Orthogonal projection matrix onto nonzero vector u; P²=P and Pᵀ=P.'],
 ['QᵀQ=I for square real orthogonal Q','Columns are orthonormal, so Q preserves lengths and Q⁻¹=Qᵀ.'],
 ['B²=B','Idempotence means applying the matrix twice gives the same result. It need not be symmetric.']
],'NAT-style','Project v=(3,4) onto u=(1,0). Find the first component of the projected vector.',[
 'Use projᵤ(v)=u(uᵀv)/(uᵀu).',
 'Dot products are uᵀv=3 and uᵀu=1.',
 'Projected vector is (3,0); its first component is 3.'],'3','Projection keeps the component in the chosen direction, not the perpendicular part.')
add('da-la/quadratic',[
 ['q(x)=xᵀAx','For real x and an appropriate square matrix A; only the symmetric part contributes.'],
 ['For symmetric A, positive definite ⇔ all eigenvalues > 0','Positive definiteness means xᵀAx>0 for every nonzero x.']
],'NAT-style','For A=diag(2,−1), evaluate xᵀAx at x=(1,3).',[
 'Multiply A by x to get (2,−3).',
 'Dot with x: 1×2+3×(−3)=2−9.',
 'The result is −7, also a witness that A is not positive definite.'],'−7','Positive diagonal entry alone does not establish positive definiteness.')
add('da-la/gaussian',[
 ['Rᵢ ← Rᵢ+cRⱼ (i≠j)','Add a multiple of another equation; the solution set is unchanged. Row swaps and nonzero scaling are also valid.'],
 ['Ax=b → Ux=c','After elimination to triangular form, solve by back substitution when pivots permit it.']
],'NAT-style','Solve x+y=5 and 2x−y=1. Find x.',[
 'Add the two equations to eliminate y: 3x=6.',
 'Divide by 3: x=2. Then y=5−2=3.',
 'Check 2×2−3=1.'],'2','Row operations must be applied to the augmented right-hand side too.')
add('da-la/svd',[
 ['A=UΣVᵀ','Singular value decomposition uses orthogonal U,V (full real SVD) and nonnegative diagonal singular values in Σ.'],
 ['σᵢ=√λᵢ(AᵀA); rank(A)=number of positive singular values','Eigenvalues of AᵀA are nonnegative.']
],'NAT-style','For A=diag(3,−4), find its largest singular value.',[
 'AᵀA=diag(9,16). Its eigenvalues are 9 and 16.',
 'Take nonnegative square roots: 3 and 4.',
 'The largest singular value is 4, even though one eigenvalue of A is −4.'],'4','Singular values cannot be negative.')
add('da-opt/functions',[
 ['(f∘g)(x)=f(g(x))','Evaluate the inner function first; its output must lie in the outer domain.'],
 ['f⁻¹(f(x))=x','An inverse on the specified domain and codomain requires bijectivity.']
],'MCQ-style','If f(x)=√x and g(x)=x−3, what is the real domain of f∘g?',[
 'Composition gives f(g(x))=√(x−3).',
 'A real square root needs x−3≥0.',
 'Therefore the domain is [3,∞).'],'[3,∞)','The outer function’s domain constrains the inner output.')
add('da-opt/limits',[
 ['f′(x)=limₕ→₀ [f(x+h)−f(x)]/h','Derivative measures first-order sensitivity.'],
 ['(uv)′=u′v+uv′; (f∘g)′=f′(g)g′','Product and chain rules describe change in a composed objective.']
],'NAT-style','For f(x)=(2x+1)², compute f′(2).',[
 'Outer derivative of u² is 2u; inner derivative of u=2x+1 is 2.',
 'By the chain rule f′(x)=4(2x+1).',
 'At x=2, f′=4×5=20.'],'20','Forgetting the inner derivative gives half the correct slope.')
add('da-opt/extrema',[
 ['f′(x*)=0','Necessary for an interior differentiable local optimum.'],
 ['f″(x*)>0: local min; f″(x*)<0: local max','Second derivative at a stationary point; zero is inconclusive.']
],'NAT-style','Find the minimizer of (x−4)²+2 over real x.',[
 'Derivative is 2(x−4); set it to zero.',
 'x*=4 and f″=2>0. The squared term is nonnegative everywhere.',
 'The minimum is attained at x=4 (objective value 2).'],'4','Answer the minimizer if asked for x*, not the objective value.')
add('da-opt/taylor',[
 ['f(a+h)≈f(a)+hf′(a)+h²f″(a)/2!','Second-order Taylor approximation near a, assuming adequate differentiability.'],
 ['eˣ=1+x+x²/2!+x³/3!+…','Maclaurin series for exponential; truncating introduces approximation error.']
],'NAT-style','Using terms through x² in the Maclaurin expansion of eˣ, approximate e^0.2.',[
 'Set x=0.2 and keep 1+x+x²/2.',
 'Compute the quadratic term 0.04/2=0.02.',
 'Add 1+0.2+0.02=1.22.'],'1.22','This is a specified approximation, not the exact exponential.')
add('da-opt/optimize',[
 ['xₖ₊₁=xₖ−ηf′(xₖ)','One-dimensional gradient descent; η>0 is the learning rate.'],
 ['min over [a,b]: compare stationary points, nondifferentiable points and endpoints','For continuous f on a closed bounded interval a global minimum exists. Include all candidates.']
],'NAT-style','For f(x)=x², learning rate η=0.1 and x₀=5, compute x after two gradient-descent steps.',[
 'f′(x)=2x. First x₁=5−0.1×10=4.',
 'Recompute slope at x₁: 2×4=8.',
 'Second x₂=4−0.1×8=3.2.'],'3.2','Recalculate the gradient at each new point.')
window.formulaLessons=Object.freeze(out)
})();
