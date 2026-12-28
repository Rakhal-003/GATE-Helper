// Original lessons and exam-style practice; CS and DA placements are independent.
(() => {
const lessons=[];
const CS='Uploaded GATE 2027 CS syllabus, section 1; R50, Engineering Mathematics PDF ';
const DA='Uploaded GATE 2027 DA syllabus, ';
const F=(expression,meaning)=>({expression,meaning});
const V=(caption,headers,rows,focus)=>({caption,headers,rows,...(focus===undefined?{}:{focus})});
const flow=(caption,labels)=>({kind:'flow',caption,labels});
const bars=(caption,labels,values)=>({kind:'bars',caption,labels,values});
const plot=(caption,points)=>({kind:'plot',caption,points});
function add(id,title,source,goal,predict,idea,reasoning,formulas,visual,diagram,question,steps,mistake,practice,revision,exam){
 lessons.push({id,title,source,goal,predict,idea,reasoning,formulas,visual,diagram,worked:{question,steps},mistake,practice,revision,exam});
}
function E(type,skill,question,steps,answer,trap){return {type,skill,question,steps,answer,trap}}
add('cs-math/combinatorics/counting','Counting without enumeration',CS+'pp. 21–23; R68 chapter 6 (counting)',
'Translate restrictions on strings and arrangements into counts.','How many four-bit strings contain exactly two ones?',
'Counting assigns one count to each distinct possibility. Start by drawing the positions or choices, then decide whether choices occur successively, are disjoint alternatives or overlap. Exchanging symbols can change a password but does not change a committee.',
['Multiplication rule: if a step has m choices and each choice has n continuations, there are mn paths. If the continuation counts differ, sum them. Addition applies to disjoint alternatives.',
 'For overlapping choices use inclusion–exclusion. Complement counting simplifies “at least one” into total minus none.',
 'n! counts arrangements of n distinct objects. Choosing and ordering r distinct objects gives n!/(n−r)!; ignoring order divides by r!. With repeated indistinguishable items, divide n! by each multiplicity factorial.',
 'Pigeonhole principle: assigning n objects among k boxes guarantees one box with at least ceil(n/k) objects.'],
[F('nPr=n!/(n−r)!','Ordered selection without replacement.'),F('C(n,r)=n!/[r!(n−r)!]','Unordered selection with 0≤r≤n.'),F('|A∪B|=|A|+|B|−|A∩B|','Correct double-counting.'),F('ceil(n/k)','Minimum guaranteed maximum occupancy.')],
V('Strings with exactly two ones.',['Positions','String'],[['1,2','1100'],['1,3','1010'],['1,4','1001'],['2,3','0110'],['2,4','0101'],['3,4','0011']]),
{kind:'graph',caption:'Binary choices produce four prefixes.',nodes:[{id:'r',label:'start',x:160,y:20},{id:'a',label:'0',x:80,y:85},{id:'b',label:'1',x:240,y:85},{id:'c',label:'00',x:35,y:155},{id:'d',label:'01',x:110,y:155},{id:'e',label:'10',x:210,y:155},{id:'f',label:'11',x:285,y:155}],edges:[{from:'r',to:'a'},{from:'r',to:'b'},{from:'a',to:'c'},{from:'a',to:'d'},{from:'b',to:'e'},{from:'b',to:'f'}]},
'Count length-5 binary strings with at least one 1 and at least one 0.',['2⁵=32 strings total.','The only forbidden strings are all-zero and all-one.','32−2=30.'],
'Decide order, repetition and restrictions before selecting a formula.',
[['Six-bit strings with three ones?','C(6,3)=20.'],['Arrange LEVEL.','5!/(2!2!)=30.'],['13 jobs among 4 groups guarantee what maximum occupancy?','ceil(13/4)=4.']],
'Identify independent slots, count complements and overlaps.',
E('NAT-style','Inclusion–exclusion','How many length-4 strings over {A,B,C} contain at least one A and one B?',['All: 81. Missing A:16; missing B:16.','Missing both: 1.','81−16−16+1=50.'],'50','The all-C string must be added back once.'));
add('cs-math/matrices/matrices-and-determinants','Matrix operations and determinants',CS+'pp. 24–29; R03 chapters 7–8 (reference)',
'Compute products, transposes and determinants and test invertibility.','Can AB exist while BA does not?',
'A matrix with m rows and n columns maps n coordinates to m outputs. Composition requires compatible inner dimensions. The determinant is signed volume scale for a square map; zero means a dimension is collapsed.',
['For AB, dot row i of A with column j of B. If A is m×n and B is n×p, AB is m×p. Multiplication generally does not commute. (AB)ᵀ=BᵀAᵀ.',
 'A square matrix is invertible exactly when determinant is nonzero and rank is full.',
 'For 2×2 use ad−bc. Larger determinants can be expanded using signed minors or reduced to triangular form by elimination.',
 'Row swap flips sign; scaling a row by c scales determinant by c; adding a multiple of another row preserves determinant. Triangular determinant equals product of diagonal entries.'],
[F('(AB)ᵢⱼ=Σₖ AᵢₖBₖⱼ','Row-column product.'),F('det([[a,b],[c,d]])=ad−bc','Signed area scale.'),F('det(AB)=det(A)det(B)','Same-size square matrices.'),F('det(A)≠0 ⇔ rank(A)=n ⇔ A⁻¹ exists','n×n conditions.')],
V('Compute determinant by row addition.',['State','Row 1','Row 2','det'],[['Initial','2,1','4,3','2'],['R₂−2R₁','2,1','0,1','2']],1),
{kind:'graph',caption:'Composition maps dimensions n→p→m. Intermediate dimensions must agree.',nodes:[{id:'x',label:'x: n',x:45,y:100},{id:'b',label:'Bx: p',x:160,y:100},{id:'a',label:'ABx: m',x:275,y:100}],edges:[{from:'x',to:'b',label:'B'},{from:'b',to:'a',label:'A'}]},
'For A=[[2,1],[4,3]], compute A⁻¹.',['det A=6−4=2≠0.','adj(A)=[[3,−1],[−4,2]].','Divide by 2: A⁻¹=[[1.5,−0.5],[−2,1]]. Check AA⁻¹=I.'],
'det is not trace; matrix multiplication uses row-column products.',
[['A 3×2, B 2×4: shape AB?','3×4.'],['det diag(2,−3,4)?','−24.'],['det A=2, det B=3; det AB?','6.']],
'Track dimensions, determinant effects and invertibility.',
E('NAT-style','Row-operation effects','det A=4. Swap two rows, multiply one row by 3, add five times row 1 to row 3. Find det of resulting B.',['Swap gives −4.','Scale gives −12.','Row addition preserves determinant.'],'−12','Row addition does not multiply the determinant.'));
add('cs-math/matrices/system-of-linear-equations','Linear systems and solution classification',CS+'pp. 30–32; R03 chapter 7 (reference)',
'Use ranks and elimination to determine existence, uniqueness and free variables.','Do proportional equations necessarily have a solution?',
'A system Ax=b asks for an input x that maps to b. Each row is one constraint. Gaussian elimination replaces constraints by equivalent simpler ones. A row 0=nonzero signals incompatible constraints; a free variable describes a direction along which inputs can change while Ax remains fixed.',
['Form the augmented matrix [A|b]. Row swaps, nonzero row scaling and row addition preserve the solutions because each is reversible.',
 'Reduce to echelon form, find leading nonzero entries (pivots) and back substitute. Count pivot rows among coefficient columns and augmented columns.',
 'Consistency requires rank(A)=rank([A|b]). If consistent and rank=n for n unknowns, one solution; if rank<n, infinitely many.',
 'Homogeneous Ax=0 always has zero solution; nonzero solutions exist exactly if rank<n. A general consistent solution is one particular solution plus any homogeneous solution.'],
[F('rank(A)=rank([A|b])','Consistency.'),F('free=n−rank(A)','Free variables in a consistent system.'),F('Ax=0 has nonzero solution ⇔ rank(A)<n','Homogeneous test.')],
V('Reduce one dependent constraint.',['Equation','Before','After'],[['1','x+y+z=4','x+y+z=4'],['2','2x+2y+2z=8','0=0'],['3','y+z=3','y+z=3']],1),
flow('Decision path.',['Augment','Eliminate','Compare ranks','Back-substitute']),
'Solve x+y+z=4, 2x+2y+2z=8, y+z=3.',['Subtract twice first equation from second: 0=0.','Use first and third to get x=1.','Let z=t; y=3−t. Rank 2<3, so infinitely many solutions (1,3−t,t).'],
'A zero coefficient row is harmless only if its augmented entry is also zero.',
[['rank A=2, rank augmented=3?','No solution.'],['rank A=3, n=3, consistent?','Unique.'],['Homogeneous 2×4 rank-2 system free variables?','2.']],
'Check consistency before counting free variables.',
E('MCQ-style','Detect consistency','For x+2y=5, 2x+4y=k, choose: A unique for k=10; B infinite for k=10; C unique for all k; D inconsistent for every k.',['Coefficient rows proportional.','For k=10 both equations coincide. rank=1<2.','Else augmented rank is 2 and system inconsistent.'],'B','A repeated constraint does not fix both unknowns.'));
add('cs-math/eigen/eigenvalues-and-eigenvectors','Eigenvalues, invariant directions and matrix powers',CS+'pp. 33–35; R03 chapter 8 (reference)',
'Find eigenpairs and use eigenvalues to reason about powers and singularity.','Which vectors retain their direction when transformed repeatedly?',
'An eigenvector v is nonzero and satisfies Av=λv. The transformation scales the vector without rotating it away from its span. Eigenvalue λ may be negative, zero or complex. The characteristic polynomial identifies possible eigenvalues; corresponding homogeneous equations identify eigenvectors.',
['Rearrange Av=λv to (A−λI)v=0. A nonzero solution requires det(A−λI)=0. Solve roots then substitute and row-reduce.',
 'For triangular A, shifted diagonal entries give characteristic factors. Counting multiplicity, sum of eigenvalues equals trace and product equals determinant.',
 'If an eigenbasis exists, A=PDP⁻¹. Then Aᵏ=PDᵏP⁻¹. Repeated roots alone do not guarantee diagonalizability.',
 'For a polynomial p, p(A)v=p(λ)v. If λ=0 occurs, A is singular. Otherwise A⁻¹v=(1/λ)v when A invertible.'],
[F('Av=λv, v≠0','Eigenpair.'),F('det(A−λI)=0','Characteristic equation.'),F('Σλᵢ=tr A; ∏λᵢ=det A','Algebraic multiplicities.'),F('Aᵏv=λᵏv','Repeated action.')],
V('For A=diag(2,3), only coordinate directions stay in their own span.',['v','Av','λ'],[['(1,0)','(2,0)','2'],['(0,1)','(0,3)','3'],['(1,1)','(2,3)','none']],2),
plot('Amplitude along e₁ doubles after each application.',[[0,1],[1,2],[2,4],[3,8]]),
'Find eigenpairs of [[3,1],[0,2]].',['Triangular eigenvalues are 3 and 2.','For λ=3, y=0, so choose v=(1,0).','For λ=2, x+y=0, so choose v=(1,−1). Verify.'],
'The zero vector is excluded; repeated roots need not supply a full eigenbasis.',
[['Eigenvalues diag(3,−1,2)?','3,−1,2.'],['Av=2v; A³v?','8v.'],['det A=0 implies which eigenvalue?','0.']],
'Find roots, then null spaces; trace and determinant are checks.',
E('NAT-style','Polynomial matrix action','A has eigenvalues 2,3,4. Find det(A²−I).',['Polynomial spectral mapping gives 3,8,15.','Multiply eigenvalues for determinant.','3×8×15=360.'],'360','det(A²−I) is not det(A²)−det(I).'));

add('cs-math/eigen/lu-decomposition','LU decomposition and repeated solves',CS+'pp. 36–38; R03 chapter 7 (reference)',
'Record elimination multipliers and use triangular substitution.','How can Ax=b solves reuse work when b changes?',
'Factor A into lower triangular L and upper triangular U. L records elimination multipliers and U stores completed pivots. With fixed A, factorization can be reused for many right-hand sides.',
['Doolittle uses unit diagonal in L. U₁₁=A₁₁ and l₂₁=A₂₁/U₁₁. Subtract l₂₁ times pivot row to obtain the next U row.',
 'Continue with later pivots. When a pivot is zero or unsuitable, permute rows and track PA=LU.',
 'Solve Ly=b by forward substitution, then Ux=y by back substitution. With permutation use Ly=Pb.',
 'Dense factorization costs O(n³); each triangular solve O(n²). With unit L, determinant is the diagonal product of U with permutation sign.'],
[F('A=LU or PA=LU','P is row permutation.'),F('lᵢₖ=aᵢₖ^(k)/uₖₖ','Multiplier at stage k.'),F('Ly=Pb; Ux=y','Two triangular solves.'),F('det A=det(P)∏ᵢuᵢᵢ','For unit L.')],
V('A=[[2,1],[6,5]] factors.',['Stage','L rows','U rows'],[['Multiplier 3','(1,0);(3,1)','(2,1);(0,2)'],['Check LU','row 1=(2,1)','row 2=(6,5)']]),
flow('Reuse a factorization.',['A','L and U','Forward solve','Backward solve']),
'Solve A x=b with A=[[2,1],[6,5]], b=(3,11).',['Multiplier 3 gives L=[[1,0],[3,1]], U=[[2,1],[0,2]].','Ly=b gives y₁=3 and y₂=11−3·3=2.','Ux=y gives x₂=1 and x₁=1. Verify.'],
'If pivoting occurs, apply the same permutation to b.',
[['A=[[4,1],[8,3]], l₂₁?','2.'],['Same A, U₂₂?','1.'],['Dense factorization vs solve costs?','O(n³) vs O(n²).']],
'Record multipliers, form U, solve forward and backward.',
E('NAT-style','Compute elimination pivot','A=[[4,2],[12,11]] has unit-lower L without pivoting. Find U₂₂.',['l₂₁=12/4=3.','Subtract three times row 1 from row 2.','U₂₂=11−3×2=5.'],'5','The pivot is changed by elimination.'));

add('cs-math/limits/limits-continuity-differentiability','Limits, continuity and differentiability',CS+'pp. 39–44',
'Analyze piecewise behavior and check derivative existence.','Must a function be defined at a point to have a limit there?',
'A limit describes nearby values regardless of the value assigned at the target. A continuous function agrees with its limiting value. Differentiability requires a unique finite local slope. A continuous corner can fail differentiability.',
['At a, left and right limits must agree for a two-sided limit. 0/0 is inconclusive; factor, rationalize or apply a standard limit.',
 'Continuity requires f(a) defined and equal to limₓ→ₐf(x). For piecewise functions, separately compute both sides to solve parameters.',
 'Derivative is the limit of [f(a+h)−f(a)]/h. Check left and right at corners and branch boundaries; differentiability implies continuity, not conversely.',
 'Use sum, product, quotient and chain rules on smooth intervals. Standard sin(x)/x→1 uses radians. L’Hôpital requires appropriate indeterminate-form conditions.'],
[F('limₓ→ₐ₋ f(x)=limₓ→ₐ₊ f(x)','Both side limits agree.'),F('limₓ→ₐf(x)=f(a)','Continuity.'),F('f′(a)=limₕ→0 [f(a+h)−f(a)]/h','Local slope.'),F('limₓ→0 sin(x)/x=1','Radians.')],
V('Absolute value at zero.',['h','|h|','slope'],[['−0.1','0.1','−1'],['−0.01','0.01','−1'],['0.01','0.01','1'],['0.1','0.1','1']]),
plot('Continuous corner f(x)=|x|.',[[-2,2],[-1,1],[0,0],[1,1],[2,2]]),
'Define f(x)=(x²−4)/(x−2) for x≠2 and f(2)=c. Find c for continuity and derivative at 2.',['Factor to x+2 for x≠2.','Limit is 4, so c=4.','Then f coincides with x+2 everywhere, derivative=1.'],
'Cancellation describes nearby x; verify assigned value separately.',
[['limₓ→0 (eˣ−1)/x?','1.'],['Is |x| differentiable at 0?','No.'],['Does differentiability imply continuity?','Yes.']],
'Match side limits, match assigned value, then compare derivative limits.',
E('NAT-style','Match pieces for differentiability','f(x)=x² for x≤1, ax+b for x>1. Differentiable at 1; find a+b.',['Continuity requires a+b=1.','Slopes are 2 and a, so a=2 and b=−1.','a+b=1.'],'1','Equal values alone do not guarantee equal slopes.'));

add('cs-math/extrema/maxima-and-minima','Stationary points and interval extrema',CS+'pp. 45–47',
'Find local and global extrema with derivative and endpoint checks.','Does derivative zero guarantee an extremum?',
'At an interior differentiable extremum the slope is zero. Positive-to-negative derivative indicates a local peak; negative-to-positive indicates a trough. Flat crossings are also stationary. For global extrema, compare all candidates on the required domain.',
['Find the domain. Solve f′=0 and include points where f′ is undefined but f exists.',
 'Classify using derivative sign change or f″. Positive second derivative at stationary point indicates min; negative indicates max; zero is inconclusive.',
 'A continuous function on a closed bounded interval attains both extrema. Compare values of interior candidates and endpoints.',
 'x³ has stationary point zero but neither extremum; |x| has minimum at a nondifferentiable corner.'],
[F('f′(c)=0','Necessary at differentiable interior extrema.'),F('f′: +→− max; −→+ min','First derivative sign test.'),F('f″(c)>0 min; f″(c)<0 max','At a stationary point.')],
V('f=x²−4x+5 on [0,4].',['x','f(x)','Reason'],[['0','5','Endpoint'],['2','1','Stationary'],['4','5','Endpoint']],1),
plot('Parabola with minimum at x=2.',[[0,5],[1,2],[2,1],[3,2],[4,5]]),
'Find absolute extrema of f=x²−4x+5 on [0,4].',['f′=2x−4, stationary x=2.','f″=2>0, local minimum.','f(0)=5, f(2)=1, f(4)=5. Min 1 at 2; max 5 at endpoints.'],
'Do not ignore endpoints or conclude from derivative zero alone.',
[['x³ at 0?','Neither max nor min.'],['f′ changes + to −?','Local maximum.'],['Maximum x² on [−1,2]?','4 at x=2.']],
'List candidates, classify, compare function values.',
E('NAT-style','Compare critical and boundary values','Maximum of x³−3x on [−2,1]?',['f′=3x²−3=0 at ±1.','f(−2)=−2, f(−1)=2, f(1)=−2.','Maximum is 2 at −1.'],'2','The question asks a value, not maximizing x.'));
add('cs-math/rv/random-variables','Random variables, expectation and variance',CS+'pp. 57–59; R03 chapter 24 (reference)',
'Represent numerical outcomes and calculate moments.','Can two programs have the same average runtime and different variability?',
'A random variable assigns a real number to each outcome. For a randomly chosen input, X could count comparisons. Discrete variables take countably many values; continuous variables can have a density. Expectation weights numerical values by probability, while variance measures squared deviations.',
['A discrete PMF p(x) is nonnegative and sums to one. A continuous density integrates to one; P(X=x)=0 for a continuous variable.',
 'CDF F(t)=P(X≤t) increases from 0 to 1, is right-continuous, and jumps at point masses. For continuous variables integrate density over intervals.',
 'Expanding E[(X−μ)²] gives Var(X)=E[X²]−μ². E[X²] is distinct from (E[X])².',
 'Linearity of expectation holds even with dependence. Variances add for independent variables; otherwise covariance contributes.'],
[F('E[X]=Σxp(x) or ∫xf(x)dx','Mean.'),F('Var(X)=E[X²]−(E[X])²','Spread.'),F('Var(aX+b)=a²Var(X)','Shift does not change variance.'),F('F(t)=P(X≤t)','CDF.')],
V('Toy comparison count.',['x','p(x)','x·p(x)','x²·p(x)'],[['1','0.5','0.5','0.5'],['2','0.25','0.5','1'],['3','0.25','0.75','2.25']]),
bars('Probability mass for 1, 2, 3 comparisons.',['1','2','3'],[0.5,0.25,0.25]),
'Find expectation and variance of the displayed routine.',['E[X]=0.5+0.5+0.75=1.75.','E[X²]=0.5+1+2.25=3.75.','Var(X)=3.75−1.75²=0.6875.'],
'A density value is not probability; variance scales with the square of a multiplier.',
[['X constant 5: Var(X)?','0.'],['E[X]=2, Var(X)=3; E[2X+1]?','5.'],['Same X; Var(2X+1)?','12.']],
'Normalize, compute first and second moments, then subtract.',
E('NAT-style','Transformed random count','X is 0 or 4 with equal probabilities. Find Var(3X−2).',['Mean=2, E[X²]=8.','Var=8−4=4.','9×4=36.'],'36','Shifts do not contribute to variance.'));

add('cs-math/rv/uniform-normal-exponential-poisson-binomial','Five distributions for CS systems',CS+'pp. 60–62; R03 chapter 24 (reference)',
'Choose a probability model according to count, waiting time or continuous measurement.','Would the number of errors in a packet be described by a continuous density?',
'Choose the distribution by how outcomes arise. Uniform models equal likelihood, binomial counts a fixed number of independent Bernoulli trials, Poisson counts arrivals over a fixed exposure, exponential measures waiting time in a constant-rate Poisson process, and normal models a continuous bell-shaped measurement. Poisson is discrete and has point probabilities.',
['Discrete uniform on 1,…,n gives P(X=k)=1/n. Continuous uniform U(a,b) gives density 1/(b−a); interval probability is clipped length divided by b−a. Example U(0,8): P(2≤X≤5)=3/8.',
 'Binomial X counts n independent trials, each success probability p. Example: 3 independent bits equal 1 with p=1/2; P(X=2)=C(3,2)/8=3/8.',
 'Poisson with mean λ over the stated exposure has P(X=k)=e^(−λ)λᵏ/k!. Example: 2 arrivals per minute on average; P(no arrival in 1 min)=e^(−2). Mean and variance equal λ.',
 'Exponential rate λ has survival e^(−λt); expectation 1/λ and variance 1/λ². Example: rate 2/min, P(wait>0.5 min)=e^(−1). Memorylessness makes residual waiting time independent of elapsed survival.',
 'Normal N(μ,σ²) permits standardizing Z=(X−μ)/σ; evaluate standard normal CDF Φ. Example N(10,4): P(X≤12)=Φ(1)≈0.8413. Symmetry gives P(X>μ)=0.5.'],
[F('U(a,b): f(x)=1/(b−a), E=(a+b)/2, Var=(b−a)²/12','x∈[a,b]; zero density elsewhere.'),F('Bin(n,p): P(X=k)=C(n,k)pᵏ(1−p)ⁿ⁻ᵏ; E=np; Var=np(1−p)','0≤k≤n.'),F('Pois(λ): P(X=k)=e^(−λ)λᵏ/k!; E=Var=λ','k=0,1,… discrete.'),F('Exp(λ): f(t)=λe^(−λt); P(T>t)=e^(−λt)','t≥0, λ>0.'),F('N(μ,σ²): f(x)=exp(−(x−μ)²/(2σ²))/(σ√(2π)); P(X≤x)=Φ((x−μ)/σ)','σ>0.')],
V('Each model has distinct support and mechanism.',['Model','Support','System example'],[['Uniform','Interval or finite set','Random input'],['Binomial','0,…,n','Error count with fixed trials'],['Poisson','0,1,…','Arrival count'],['Exponential','t≥0','Waiting time'],['Normal','Real line','Measurement variation']]),
bars('Binomial(3,1/2) probabilities at k=0,1,2,3.',['0','1','2','3'],[0.125,0.375,0.375,0.125]),
'A system receives Poisson arrivals at rate 3 per second. Find P(exactly one arrival in 2 s) and P(waiting more than 2 s).',['Exposure is 2 s, so count parameter λ=3×2=6.','Poisson P(N=1)=6e^(−6)≈0.01487.','Waiting time has rate 3/s, so P(T>2)=e^(−6)≈0.002479.'],
'Do not confuse the count mean λ over a window with the arrival rate; the exponential rate retains time units.',
[['U(0,10): P(X<3)?','0.3.'],['Bin(4,0.5): P(X=0)?','1/16.'],['Normal with μ=5: P(X>5)?','0.5.']],
'Identify support and process, adjust exposure, then choose mass, density or CDF.',
E('MCQ-style','Select distribution by support','A fixed-length word contains 12 independent bits, each erroneous with probability 0.1. Which exact model? A Poisson(1.2), B exp(1.2), C binomial(12,0.1), D normal(1.2,1.08).',['The number of trials is fixed at 12.','Independent error indicator has common p=0.1.','Binomial is exact; other choices are approximations or continuous.'],'C','A Poisson approximation is not the exact distribution.'));

add('cs-math/stats/mean-median-mode-standard-deviation','Descriptive statistics for performance data',CS+'pp. 63–65; R03 chapter 25 (reference)',
'Summarize timing observations and understand sensitivity to outliers.','Does one very slow run change the median as much as the mean?',
'Mean averages observations and reacts strongly to outliers. Median is the middle ordered observation (average of middle two for even n). Mode is the most frequent value and may not be unique. Standard deviation reports typical spread in the original units.',
['Sort before finding median. If the number of values is even, average the two central values. Frequency counts reveal the mode.',
 'Population variance divides squared deviations by n. The usual unbiased sample variance estimator uses n−1 when estimating a population variance from IID samples; read the question wording.',
 'Computationally σ²=mean(x²)−mean(x)². Standard deviation is positive square root. A constant shift moves mean/median/mode, but does not change standard deviation; scaling changes spread by |a|.',
 'An outlier may change mean and standard deviation substantially while median changes little; compare appropriate statistic for the application.'],
[F('μ=Σxᵢ/n','Arithmetic mean.'),F('σ²=Σ(xᵢ−μ)²/n = Σxᵢ²/n−μ²','Population variance.'),F('σ=√σ²','Original units.'),F('s²=Σ(xᵢ−x̄)²/(n−1)','Sample variance estimator, n>1.')],
V('Five run times.',['Sorted times','x−mean','(x−mean)²'],[['2','−2','4'],['2','−2','4'],['4','0','0'],['5','1','1'],['7','3','9']]),
bars('Frequency of observed run times.',['2','4','5','7'],[2,1,1,1]),
'For times 2,2,4,5,7 find mean, median, mode and population standard deviation.',['Sum=20, n=5; mean=4. Middle value=4; mode=2.','Squared deviations total 18. Population variance 18/5=3.6.','Standard deviation √3.6≈1.897.'],
'Variance has squared units; sample and population divisors differ.',
[['Data 1,3,5,7: median?','4.'],['Add 10 to all observations: effect on SD?','Unchanged.'],['Multiply by −2: SD?','Doubles.']],
'Sort for median; count frequencies; compute spread around mean.',
E('NAT-style','Population variation of transformed data','Data have mean 5 and population SD 3. For y=2x+10, find population variance.',['Original variance=9.','Scale by 2 multiplies variance by 4.','Shift has no effect, so 36.'],'36','Variance scales by a², not a.'));

add('cs-math/prob/conditional-probability-and-bayes','Conditional probability and Bayes theorem',CS+'pp. 54–56; R68 chapter 7 (reference)',
'Update probabilities when observing a defect or failure.','If one server has a higher error rate, does it cause most errors?',
'Conditional probability restricts attention to the cases satisfying observed evidence. Bayes reverses conditioning: given that an error happened, infer which cause is more probable. A common cause with a small error rate may contribute more failures than a rare cause with a large rate.',
['For P(B)>0, conditional P(A|B)=P(A∩B)/P(B); the intersection is the subset of B satisfying A.',
 'If mutually exclusive causes Aᵢ exhaust outcomes, sum their contributions P(B|Aᵢ)P(Aᵢ) to find P(B).',
 'Bayes divides the contribution of the desired cause by total evidence probability. Independent events satisfy P(A∩B)=P(A)P(B), distinct from mutual exclusion.',
 'A probability tree multiplies along paths and adds disjoint paths. Draw causes first, then observed evidence.'],
[F('P(A|B)=P(A∩B)/P(B)','P(B)>0.'),F('P(B)=ΣᵢP(B|Aᵢ)P(Aᵢ)','Partition by causes.'),F('P(A|B)=P(B|A)P(A)/P(B)','Bayes reversal.')],
V('Two servers; use total error probability.',['Cause','Prior','Error rate','Joint error'],[['A','0.8','0.01','0.008'],['B','0.2','0.04','0.008']],1),
{kind:'graph',caption:'Probability tree for observed error contributions.',nodes:[{id:'root',label:'request',x:160,y:20},{id:'a',label:'A',x:70,y:95},{id:'b',label:'B',x:250,y:95},{id:'ae',label:'0.008',x:70,y:170},{id:'be',label:'0.008',x:250,y:170}],edges:[{from:'root',to:'a',label:'0.8'},{from:'root',to:'b',label:'0.2'},{from:'a',to:'ae',label:'0.01'},{from:'b',to:'be',label:'0.04'}]},
'Given a request error, find its probability of originating at server B.',['Joint A error=0.8×0.01=0.008. Joint B error=0.2×0.04=0.008.','Total error=0.016.','Posterior P(B|error)=0.008/0.016=0.5.'],
'P(error|B) is not P(B|error); multiply by prior and normalize.',
[['Independent A,B with P(A)=0.2, P(B)=0.5: intersection?','0.1.'],['Mutually exclusive events with positive probabilities independent?','No.'],['If all causes have equal error rates, does error change prior?','No.']],
'Multiply each cause by likelihood, add evidence contributions, divide target contribution.',
E('NAT-style','Reverse conditional probability','Machines X and Y make 70% and 30% of components; defects 2% and 5%. Given defective, find fraction produced by Y.',['Joint X=0.7×0.02=0.014.','Joint Y=0.3×0.05=0.015; total=0.029.','P(Y|defect)=15/29≈0.51724.'],'15/29 ≈ 0.51724','Do not return the conditional defect rate 5%.'));

add('da-prob/count/counting','Counting samples, groups and ordered selections',DA+'section 1; R68 chapter 6 (reference)',
'Choose a counting rule based on the sampling experiment rather than listing every sample.',
'Five features are available. If we choose two features, does selecting A then B mean a different feature subset than B then A?',
'Imagine building a dataset split: assigning roles to rows is different from ordering the rows inside each role. Count the objects that really differ.',
['Use multiplication when a complete outcome requires successive choices. Add counts for disjoint alternative cases.','For selections without replacement the choices decrease at every draw. If order matters, count permutations. If order does not matter, divide by the permutations of the selected items.','Sampling with replacement allows repeats; n options for each of r ordered draws yields nʳ. For combinations without replacement, each subset is counted r! times in the permutation count.','For train/test splitting of n distinct data rows with r test rows, selecting the test subset determines the train subset. The two sets are not separately chosen afterward.'],
[F('P(n,r) = n!/(n−r)!','Ordered selections of r distinct objects from n.'),F('C(n,r) = n!/[r!(n−r)!]','Unordered selections without replacement.'),F('nʳ','Ordered selections with replacement; each slot has n possible values.'),F('C(n,r)=C(n,n−r)','A selected subset uniquely determines its complement.')],
V('Five features A–E, choose two. Each row lists pairs beginning at a particular feature.',['First','Unordered pairs','Count'],[['A','AB AC AD AE','4'],['B','BC BD BE','3'],['C','CD CE','2'],['D','DE','1']]),bars('Number of distinct pairs by their first alphabetic feature.',['A','B','C','D'],[4,3,2,1]),
'A model pipeline chooses two different features out of five and exactly one of three classifier types. How many configurations?',
['Feature order does not matter, so calculate C(5,2)=5×4/2=10.','Every chosen subset is paired with any of three classifier types.','By the multiplication rule, 10×3=30 different configurations.'],
'Do not multiply by 2! when the feature set is unordered; AB and BA describe the same selected subset.',
[['Four rows, choose one validation row.','C(4,1)=4.'],['Three distinct labels, assign first and second without replacement.','3×2=6.'],['Pick 2 ordered samples with replacement from 4 points.','4²=16.']],
'Choose the correct object first: sequence, subset, or role assignment.',
E('NAT-style','Counting distinct partitions','8 distinct rows; choose exactly 3 as test data, remainder train. How many partitions?',['The test set has no internal order.','C(8,3)=8×7×6/(3×2×1).','The training set is its complement so no extra multiplier.'],'56','Do not count ordered samples or independently choose the remaining rows.'));

add('da-prob/prob/conditional-probability-and-bayes','Bayes theorem and conditional evidence in DA',DA+'section 1; R50 pp. 54–56 (foundation); R68 chapter 7',
'Understand posterior class probability from observed evidence and why class imbalance changes the result.',
'A spam filter detects 90% of actual spam. Does a flagged message have a 90% chance of being spam?',
'Bayes updates a belief about a hidden class after observing a feature. A strong detector may still flag many legitimate messages if spam is uncommon.',
['P(flag|spam) measures the detector on spam, while P(spam|flag) describes a flagged message. The denominator and conditioning event differ.','The law of total probability adds contributions to the evidence from all mutually exclusive classes. Multiply each class prior by its evidence likelihood, then sum.','Bayes normalizes the target joint probability by this evidence. The posterior probabilities across exhaustive classes sum to one.','Independence means conditioning does not change the probability (when the conditioning event has positive probability); Bayes itself does not assume independence.'],
[F('P(A|B)=P(A∩B)/P(B), P(B)>0','Conditional probability is the fraction of B outcomes also satisfying A.'),F('P(B)=Σᵢ P(B|Cᵢ)P(Cᵢ)','Total probability over disjoint exhaustive classes.'),F('P(Cⱼ|B)=P(B|Cⱼ)P(Cⱼ)/P(B)','Posterior = likelihood × prior divided by evidence.')],
V('1000 messages: flags, not total messages, determine posterior.',['Class','Flagged','Not flagged'],[['Spam','90','10'],['Legitimate','45','855']]),bars('Flagged messages from each class.',['Spam','Legit'],[90,45]),
'10% of messages are spam; flag sensitivity 90%, legitimate flag rate 5%. Find P(spam|flag).',
['For 1000 messages, 100 spam × 0.9=90 flagged spam.','900 legitimate × 0.05=45 flagged legitimate.','Total flagged=135; posterior=90/135=2/3.'],
'Do not swap detector sensitivity and posterior precision; the class prior matters.',
[['P(A∩B)=0.12, P(B)=0.3. Find P(A|B).','0.4.'],['Independent class and evidence: P(C)=0.2. Find P(C|B) for P(B)>0.','0.2.'],['Two classes have joint evidence contributions 0.03 and 0.07. Find first posterior.','0.3.']],
'Prior × likelihood → joint class evidence → normalize.',
E('NAT-style','Posterior classification','A disease data set has 4% positives. A test detects 80% of positives and flags 10% of negatives. Find probability of positive given a flag.',['Positive flag joint=0.04×0.8=0.032.','Negative flag joint=0.96×0.1=0.096; total=0.128.','Posterior=0.032/0.128.'],'0.25','Use the false positive rate on the negative class only.'));

add('da-prob/stats/mean-median-mode-and-standard-deviation','Descriptive statistics and feature summaries',DA+'section 1; R03 chapters 24–25 (reference)',
'Calculate representative location and spread and distinguish population from sample variance.',
'If a single extreme value enters a small dataset, must mean and median change by the same amount?',
'The mean is a balance point, the median the middle sorted position, and the mode the most frequent observation. Standard deviation measures typical distance from the mean in original units.',
['Sort for the median; with even length average the two middle values. Count frequencies for the mode; ties may give multiple modes.','Subtract mean from each entry; signed deviations cancel, so square them before averaging. Take the square root to get the original units.','Use n for the variance of the entire population or empirical distribution. Use n−1 for the conventional unbiased sample variance estimating population variance, for n>1.','A common additive shift moves location but not spread; scaling by a multiplies standard deviation by |a|. Median is robust to extreme observations compared with mean.'],
[F('x̄=Σxᵢ/n','Arithmetic mean.'),F('σ²=Σ(xᵢ−μ)²/n','Population variance for n equally weighted population values.'),F('s²=Σ(xᵢ−x̄)²/(n−1), s=√s²','Sample variance and sample standard deviation.')],
V('Sample of four observations and their deviations.',['xᵢ','xᵢ−3','Squared'],[['1','−2','4'],['3','0','0'],['3','0','0'],['5','2','4']]),bars('Histogram frequencies for values 1, 3, 5.',['1','3','5'],[1,2,1]),
'Compute mean, median, mode and sample standard deviation of 1, 3, 3, 5.',
['Mean=(1+3+3+5)/4=3.','Median=(3+3)/2=3; mode=3.','Squared deviations total=8; sample variance=8/3.','Sample standard deviation=√(8/3)≈1.633; population SD would be √2.'],
'Read whether the problem specifies sample or population variance; they differ for small datasets.',
[['Median of 1, 2, 20?','2.'],['Variance for constant values 7,7,7?','0.'],['SD is 3; multiply every value by −2. New SD?','6.']],
'Location and spread summarize different properties; always check variance denominator.',
E('NAT-style','Effect of feature normalization','A feature has population variance 9. Transform x to y=2x+100. Find variance of y.',['Adding 100 does not change deviations around the mean.','Multiplying by 2 doubles deviations.','Squaring deviations multiplies variance by 4.'],'36','Do not apply the transformation directly to variance.'));

add('da-prob/rv/random-variables','Random variables as uncertain data measurements',DA+'section 1; R03 chapters 24–25 (reference)',
'Translate uncertain measurements to distributions, moments, and cumulative probability.',
'A prediction error equals −1, 0 or 1. If positive and negative errors balance, can the model still have nonzero variance?',
'A random variable assigns a numerical value to every outcome. Its distribution describes how probable different values are; a moment summarizes the distribution rather than a particular observation.',
['A discrete random variable has a probability mass function p(x)≥0 and total mass one. A continuous variable has density f(x)≥0 with total integral one; interval probability is area, not density height.','The CDF F(x)=P(X≤x) accumulates probability from the left. It is non-decreasing and tends to 0 and 1 at the ends. For a discrete variable it jumps at mass points.','Expected value weights outcomes by their probabilities; linearity of expectation does not require independent variables.','Variance averages squared differences from the mean. Computing E[X²]−E[X]² is often simpler than subtracting the mean for each value.'],
[F('E[X]=Σxp(x) or ∫xf(x)dx','Weighted mean for discrete or continuous distributions when finite.'),F('Var(X)=E[X²]−(E[X])²','Variance when second moment exists.'),F('F(x)=P(X≤x); P(a<X≤b)=F(b)−F(a)','Cumulative probability and interval rule.')],
V('Discrete prediction error distribution.',['Error x','p(x)','xp(x)','x²p(x)'],[['−1','0.25','−0.25','0.25'],['0','0.5','0','0'],['1','0.25','0.25','0.25']]),bars('Prediction error probability masses.',['−1','0','1'],[0.25,0.5,0.25]),
'Compute mean, variance and P(X≤0) from the displayed prediction error distribution.',
['Mean=−0.25+0+0.25=0.','Second moment=0.25+0+0.25=0.5; variance=0.5−0²=0.5.','CDF at 0 includes both −1 and 0: 0.25+0.5=0.75.'],
'Zero expected error does not imply perfect predictions; positive and negative misses may cancel.',
[['PMF has masses 0.4 and 0.6 at 0 and 2. E[X]?','1.2.'],['Continuous X, probability of exactly x=3?','0 for an absolutely continuous distribution.'],['E[X]=4, E[X²]=20. Variance?','4.']],
'PMF/PDF → probabilities → CDF and moments.',
E('NAT-style','Compute variance from a discrete PMF','X takes 1,2,3 with probabilities 1/4,1/2,1/4. Find Var(X).',['E[X]=1/4+1+3/4=2.','E[X²]=1/4+2+9/4=4.5.','Subtract squared mean: 4.5−4.'],'0.5','Square the values before taking their weighted mean.'));

add('da-prob/rv/discrete-uniform-and-binomial','Discrete uniform and binomial distributions',DA+'section 1; R50 pp. 60–62 (foundation); R03 chapter 24 reference',
'Recognize equally likely integer outcomes and the count of successes in independent Bernoulli trials.',
'If a four-item batch can contain zero to four faulty items, are all five counts equally probable?',
'Uniform means every allowed value has the same mass. Binomial counts how many successes occur across repeated independent trials with constant probability p, so different counts combine different numbers of trial sequences.',
['For X uniform on consecutive integers a,...,b there are n=b−a+1 values. Each gets mass 1/n; the support is discrete.','For binomial X, exactly k successes means choosing k of n positions and multiplying their probability pᵏ(1−p)ⁿ⁻ᵏ. Distinct positions give disjoint sequences.','The binomial requires fixed n, two outcomes per trial, independence, and constant p. Sampling without replacement generally violates independence.','Means and variances help compare distributions: for a discrete uniform range 1,...,n, variance grows quadratically with range. For a binomial it depends on n and p(1−p).'],
[F('P(X=k)=1/(b−a+1), k=a,...,b','Discrete uniform mass; zero elsewhere.'),F('E[X]=(a+b)/2; Var(X)=[(b−a+1)²−1]/12','Moments of consecutive-integer uniform distribution.'),F('P(X=k)=C(n,k)pᵏ(1−p)ⁿ⁻ᵏ','Binomial mass for k=0,...,n.'),F('E[X]=np; Var(X)=np(1−p)','Binomial moments.')],
V('Binomial n=4, p=1/4; probabilities have denominator 256.',['k','Numerator'],[['0','81'],['1','108'],['2','54'],['3','12'],['4','1']]),bars('Binomial n=4, p=0.25 (masses).',['0','1','2','3','4'],[81/256,108/256,54/256,12/256,1/256]),
'Solve one example of each: uniform integer selection 1–5, probability ≥4; four independent labels, positive probability 0.25, probability of exactly one positive.',
['Uniform has two qualifying values, 4 and 5; probability=2/5=0.4. Its mean=3 and variance=(25−1)/12=2.','Binomial selects the one positive position in C(4,1)=4 ways. Multiply 4×(1/4)×(3/4)³=27/64=0.421875.','Binomial mean=4×1/4=1 and variance=4×1/4×3/4=0.75.'],
'An equally likely original draw does not make its derived count uniformly distributed.',
[['Uniform integers 2–6: P(X=6)?','1/5.'],['Binomial n=8,p=0.5: mean?','4.'],['Binomial n=3,p=0.2: P(0)?','0.8³=0.512.']],
'Check the experiment before choosing a distribution.',
E('NAT-style','Binomial complemented probability','Ten independent observations each have probability 0.1 of being missing. Probability at least one is missing?',['At least one is the complement of zero.','P(zero)=0.9¹⁰.','P(at least one)=1−0.9¹⁰.'],'0.6513215599','Do not use 10×0.1; events of different rows missing overlap.'));

add('da-prob/rv/continuous-uniform-exponential-poisson-normal-standard-normal','Uniform, exponential, Poisson, normal and standardized normal models',DA+'section 1; R50 pp. 60–62 (foundation); R03 chapter 24 reference',
'Select the correct distribution for continuous measurements, waiting times, event counts and standardized features.',
'Is the chance of exactly 2 arrivals in an hour modeled in the same way as the chance the waiting time equals exactly 2 hours?',
'Start with the variable type: a count has probability mass; a continuous measurement has probability density, and probability is area over an interval. Poisson is discrete even if listed with continuous distributions in the syllabus.',
['Continuous uniform U(a,b) treats equal-length intervals inside [a,b] equally: the rectangle density gives interval length divided by b−a.','Exponential models nonnegative waiting time with constant event rate λ>0. Its survival probability is e^(−λt); memorylessness means remaining wait has the same distribution after conditioning on survival.','Poisson models nonnegative integer counts over a fixed window at constant average count λ. Its PMF assigns probability to each integer and mean equals variance. It is not a continuous distribution.','Normal models bell-shaped symmetric errors or measurements N(μ,σ²); convert X to standard normal Z by subtracting μ and dividing by positive standard deviation σ, not variance. Standard normal has mean zero, variance one.','For continuous distributions a single point has zero probability. Use CDF differences for intervals. For Poisson use a finite sum of integer masses for an interval.'],
[F('U(a,b): f(x)=1/(b−a), a≤x≤b; E[X]=(a+b)/2; Var=(b−a)²/12','Constant density over interval, zero outside.'),F('Exp(λ): f(t)=λe^(−λt), t≥0; P(T>t)=e^(−λt); E=1/λ; Var=1/λ²','Waiting time; t nonnegative.'),F('Pois(λ): P(X=k)=e^(−λ)λᵏ/k!, k=0,1,...; E=Var=λ','Discrete event count mass.'),F('N(μ,σ²): f(x)=e^[−(x−μ)²/(2σ²)]/(σ√(2π))','Normal density; μ is center, σ determines spread.'),F('Z=(X−μ)/σ; Z~N(0,1); P(X≤x)=Φ((x−μ)/σ)','Standardize a normal observation and read standard normal CDF.')],
V('Choose a model based on measured quantity.',['Quantity','Model','Example result'],[['Bounded interval','Uniform','P(−1<X<1)=0.5 for U(−2,2)'],['Waiting','Exponential','P(T>2)=e⁻¹ when λ=0.5'],['Count','Poisson','P(X=2)=8e⁻⁴ at λ=4'],['Normal','Normal','P(X≤115)=0.8413 for N(100,225)'],['Standardized','Standard normal','P(−1≤Z≤1)≈0.6827']]),plot('Density of standard normal Z; probability between limits is area under curve.',[[-3,0.00443],[-2.5,0.01753],[-2,0.05399],[-1.5,0.12952],[-1,0.24197],[-0.5,0.35207],[0,0.39894],[0.5,0.35207],[1,0.24197],[1.5,0.12952],[2,0.05399],[2.5,0.01753],[3,0.00443]]),
'Calculate the five displayed probabilities.',
['Uniform U(−2,2): area=interval length 2 divided by support length 4, hence 0.5.','Exp(0.5): survival to 2 is e^(−0.5×2)=e⁻¹≈0.3679.','Poisson(4): exactly 2 has mass e⁻⁴4²/2!=8e⁻⁴≈0.1465.','N(100,225): σ=√225=15; Z=(115−100)/15=1, hence Φ(1)≈0.8413.','Standard normal P(−1≤Z≤1)=Φ(1)−Φ(−1)≈0.682689≈0.6827 (using rounded CDF entries 0.8413−0.1587 gives 0.6826).'],
'Do not integrate Poisson masses as a continuous density; do not standardize by σ².',
[['U(0,10), P(2<X<5)?','3/10.'],['Exp(2), mean waiting time?','1/2.'],['Poisson(3), variance?','3.']],
'Observe variable type, then choose mass/density, parameters, and probability rule.',
E('NAT-style','Standardization and symmetry','A residual is N(10,16). Find P(6≤X≤14), using Φ(1)=0.8413.',['σ=4, so endpoints standardize to −1 and 1.','Symmetry: Φ(−1)=1−0.8413=0.1587.','Subtract the CDF values.'],'0.6826','The normal parameter 16 is variance, not standard deviation.'));

add('da-la/matrices/matrices','Matrices as data and linear transformations',DA+'section 2; R03 chapters 7–8; R50 pp. 24–29 (foundation)',
'Represent a dataset as a matrix and calculate predictions using a matrix-vector product.',
'A dataset has 100 rows and 3 features. Which length of weight vector can multiply it to produce 100 predictions?',
'Every row is an observation; columns describe features. Matrix multiplication combines feature values with weights to produce outputs, rather than multiplying entries position by position.',
['A matrix of shape m×n has m rows and n columns. A vector of n weights produces m outputs after multiplication. Each output is a row dot product.','For A(m×n) and B(n×p), AB has shape m×p. Inner dimensions must agree. Transposition swaps row and column positions.','The identity matrix leaves a compatible vector unchanged; the inverse of a nonsingular square matrix reverses its transformation. Rectangular matrices do not have ordinary two-sided inverses.','A zero determinant for a square matrix means information was collapsed in some direction and the transformation cannot be inverted. Matrix products generally do not commute.'],
[F('(AB)ᵢⱼ=Σₖ AᵢₖBₖⱼ','Row-by-column dot product.'),F('(Aᵀ)ᵢⱼ=Aⱼᵢ','Transpose swaps indices.'),F('AA⁻¹=A⁻¹A=I','Two-sided inverse exists for a nonsingular square matrix.')],
V('Design matrix with first column representing the intercept.',['Row','Intercept','Feature','Prediction'],[['1','1','2','5'],['2','1','4','9'],['3','1','6','13']]),plot('Linear predictions for feature x=2,4,6 with intercept 1 and slope 2.',[[2,5],[4,9],[6,13]]),
'Given X=[[1,2],[1,4],[1,6]] and w=[1,2]ᵀ, compute Xw.',
['X is 3×2 and w is 2×1, so result is 3×1.','Row one: 1×1+2×2=5.','Row two: 1×1+4×2=9. Row three: 1×1+6×2=13.','The prediction vector is [5,9,13]ᵀ.'],
'Do not use an elementwise product when the question asks for a matrix product; check dimensions before calculation.',
[['A is 3×5, B is 5×2. Shape AB?','3×2.'],['A is 4×6. Shape Aᵀ?','6×4.'],['Can a 2×3 matrix have an ordinary two-sided inverse?','No.']],
'Shape → row/column alignment → dot products.',
E('MCQ-style','Matrix shape reasoning','X is 40×6; which is the shape of XᵀX? A 40×40 B 6×6 C 6×40 D undefined.',['Xᵀ is 6×40.','Inner dimensions 40 agree.','Result has outer dimensions 6×6.'],'B','XXᵀ has shape 40×40 but is a different product.'));

add('da-la/matrices/systems-of-linear-equations-and-solutions','Linear constraints and identifiable model parameters',DA+'section 2; R03 chapter 7; R50 pp. 30–32 (foundation)',
'Decide whether linear training constraints determine a unique parameter vector or allow multiple solutions.',
'If two measured equations constrain three unknown weights, can there be a unique solution?',
'A system Ax=b asks whether a combination of the columns of A can reproduce b. When data constraints do not pin down every parameter, different vectors may produce exactly the same output.',
['Rows represent constraints, columns represent unknowns. Perform row operations (swap, multiply by nonzero factor, and add a multiple) without changing the solutions.','A row with all zero coefficients but nonzero right side means contradiction: no solution. Rank measures independent constraints.','For n unknowns, consistency needs rank(A)=rank([A|b]). If this rank is n the solution is unique; if lower than n, free variables describe infinitely many solutions.','When inconsistent, no exact fit exists; least squares can later approximate it. Do not invent an exact solution.'],
[F('rank(A)=rank([A|b])','Criterion for consistency.'),F('rank(A)=n (consistent system)','Unique solution with n unknowns.'),F('dim ker(A)=n−rank(A)','Number of independent directions that do not change predictions.')],
V('Reduce x+y+z=6 and x−y+z=2.',['Operation','Equation','Consequence'],[['Subtract rows','2y=4','y=2'],['Substitute','x+z=4','z free'],['Choose z=t','x=4−t','Infinite solutions']]),flow('Elimination reveals which data constraints leave unknown parameters free.',['Augmented matrix','Eliminate','Find pivots','Choose free value']),
'Solve x+y+z=6 and x−y+z=2.',
['Subtract second equation from first: 2y=4, so y=2.','Substitute into first: x+z=4.','Set z=t, then x=4−t. All solutions are (4−t,2,t).','Check: (4−t)+2+t=6 and (4−t)−2+t=2.'],
'Do not set a free variable to zero and call that the unique solution.',
[['x+y=3, x+y=4. Consistent?','No.'],['3 unknowns, consistent system rank 2. Number of free parameters?','1.'],['Ax=b solved by u, Av=0. Is u+v also a solution?','Yes.']],
'Eliminate; check consistency; use rank to classify solution set.',
E('MCQ-style','Identifiability from rank','A 5×3 design matrix has rank 2, and Ax=b is consistent. Which? A no solution B unique C infinitely many D rank of augmented matrix is 3.',['Consistency forces augmented rank=2.','There are 3 unknowns and only 2 pivots.','One free variable gives infinitely many solutions.'],'C','Many rows do not guarantee independent constraints.'));

add('da-la/eigen/eigenvalues-eigenvectors-and-determinant','Eigenvectors, determinants and principal directions',DA+'section 2; R03 chapter 8; R50 pp. 33–35 (foundation)',
'Connect eigenpairs of a covariance matrix to high-variance directions used in PCA.',
'For two positively correlated standardized directions, would the diagonal direction [1,1] or [1,−1] tend to contain more variation?',
'A matrix usually rotates or shears a vector; an eigenvector keeps its direction (or reverses sign), changing only scale. Covariance matrices are symmetric; their orthogonal eigenvectors describe principal directions and eigenvalues measure spread.',
['Solve det(A−λI)=0 to obtain eigenvalues. For each, solve the homogeneous system (A−λI)v=0 with v nonzero.','The eigenvalues counted with algebraic multiplicity multiply to the determinant and sum to the trace of a square matrix. A zero eigenvalue implies singularity.','For the real symmetric covariance matrix, eigenvectors can be chosen orthonormal and eigenvalues are nonnegative. Variance along a unit eigenvector equals its eigenvalue.','For PCA sort eigenvalues descending; keep principal directions with large eigenvalues. Explained variance fraction is selected eigenvalue sum divided by total when total is positive.'],
[F('Av=λv, v≠0','Eigenpair definition.'),F('det(A−λI)=0','Characteristic equation.'),F('det(A)=∏λᵢ; tr(A)=Σλᵢ','Eigenvalues counted with algebraic multiplicity.'),F('Explained fraction=Σ selected λᵢ / Σ all λᵢ','Variance captured by selected covariance eigenvectors.')],
V('Covariance [[2,1],[1,2]] eigen-directions.',['Direction','Matrix product','λ'],[['(1,1)','(3,3)','3'],['(1,−1)','(1,−1)','1']]),bars('Variances in the two unit principal directions.',['PC1','PC2'],[3,1]),
'Compute eigenpairs and first-component explained variance fraction for [[2,1],[1,2]].',
['det(A−λI)=(2−λ)²−1=0; hence λ=3 or 1.','For λ=3, solve −x+y=0: v=(1,1). For λ=1, solve x+y=0: v=(1,−1). Normalize each by dividing by √2.','Determinant=3×1=3. The first component captures 3/(3+1)=75% of total variance.'],
'Do not use zero as an eigenvector; do not interpret eigenvalues of arbitrary nonsymmetric matrices as covariance variances.',
[['Covariance eigenvalues 4 and 0: determinant?','0.'],['Covariance eigenvalues 5,3,2: one component captures?','50%.'],['A=I₂: eigenvalues?','Both 1; any nonzero direction is an eigenvector.']],
'Solve characteristic equation → directions → sort covariance eigenvalues.',
E('NAT-style','Eigenvalue invariants','A 3×3 covariance matrix has eigenvalues 8, 2 and 0.5. Find its determinant.',['Covariance is square.','Multiply all eigenvalues with multiplicity.','8×2×0.5=8.'],'8','Do not add eigenvalues; their sum is trace.'));

add('da-la/eigen/lu-decomposition','LU factorization for solving repeated data systems',DA+'section 2; R03 chapter 7; R50 pp. 36–38 (foundation)',
'Solve a linear system through two triangular systems and reuse the factors for new right-hand sides.',
'If feature matrix stays fixed but response vectors change, which part of elimination could be reused?',
'LU records the elimination multipliers in L and the upper triangular result in U. Instead of solving Ax=b directly, solve Ly=b and Ux=y in order.',
['For a no-pivot Doolittle factorization A=LU, L has ones on the diagonal and is lower triangular; U is upper triangular.','During elimination the multiplier m=a₂₁/a₁₁ removes the entry below the pivot; record m in L and perform the row operation in U. Continue for further columns.','Forward substitution finds y from Ly=b starting at the first row. Back substitution finds x from Ux=y starting at the last row.','A zero pivot can prevent no-pivot LU even for invertible A. Row pivoting introduces P so PA=LU and the forward solve uses Pb.'],
[F('A=LU or PA=LU','Triangular factorization, with row permutation when needed.'),F('Ly=b, Ux=y (no pivot)','Two-stage solution of Ax=b.'),F('m=aᵢⱼ/pivot','Elimination multiplier recorded in L.')],
V('Factor and solve a 2×2 system.',['Stage','Values'],[['Multiplier','2/4=0.5'],['U second row','[0,2]'],['Forward solve','y=(6,2)'],['Backward solve','x=(1,1)']]),flow('Factor once, then two triangular solves for each new response vector.',['Factor A','Forward solve','Backward solve','Verify Ax=b']),
'A=[[4,2],[2,3]], b=[6,5]ᵀ. Factor A and solve.',
['Subtract 0.5 row1 from row2. U=[[4,2],[0,2]], L=[[1,0],[0.5,1]].','Ly=b: y₁=6; 0.5×6+y₂=5 ⇒ y₂=2.','Ux=y: 2x₂=2 ⇒ x₂=1; 4x₁+2=6 ⇒ x₁=1.','Check A[1,1]ᵀ=[6,5]ᵀ.'],
'Do not solve Ux=b directly; b must first be transformed by the forward solve.',
[['U triangular with diagonal 2,3. det(U)?','6.'],['L unit triangular: determinant?','1.'],['A=LU known and b changes: must refactor A?','No, just repeat substitutions.']],
'Store multipliers → solve Ly=b → solve Ux=y.',
E('NAT-style','Recover pivot in LU','A=[[3,6],[2,7]]; use unit lower triangular L without pivoting. Find U₂₂.',['Multiplier m=2/3.','Subtract (2/3)×row1 from row2.','Second entry=7−(2/3)×6.'],'3','The eliminated entry becomes zero; the other entries must also be updated.'));

add('da-opt/limits/limit-continuity-and-differentiability','Limit, continuity and derivative of a learning function',DA+'section 3; R57 differentiation lecture, R50 pp. 39–44 (foundation)',
'Understand how locally changing a parameter affects model loss and where ordinary derivatives do not exist.',
'If a function is continuous at zero, must its slope at zero exist?',
'Limits describe what output approaches nearby, continuity means no jump or hole, and the derivative measures local rate of change. A loss curve can have a corner with no unique slope.',
['A two-sided limit exists if left and right limits agree. Continuity at a point additionally requires that common limit equals the function value.','The derivative uses the limit of a secant slope. For a differentiable function, sufficiently small parameter changes produce approximately f′(x)Δx in output. Differentiability implies continuity but not conversely.','For compositions such as a squared residual, chain rule multiplies the outer derivative by the inner derivative; this underlies gradients for learning models.','ReLU max(0,x) is continuous at zero but left slope 0 and right slope 1 differ; ordinary derivative does not exist there. Optimization implementations may choose a convention, which does not change the mathematical fact.'],
[F('limₓ→a f(x)=f(a)','Continuity at a if both sides agree.'),F('f′(x)=limₕ→0 [f(x+h)−f(x)]/h','Derivative as a local rate of change.'),F('(g∘h)′(x)=g′(h(x))h′(x)','Chain rule.'),F('ReLU(x)=max(0,x)','Continuous but not differentiable at 0.')],
V('One-sided secant slopes for ReLU at zero.',['h','ReLU(h)','Slope'],[['−0.1','0','0'],['−0.01','0','0'],['0.01','0.01','1'],['0.1','0.1','1']]),plot('ReLU has a corner at the origin; left and right slopes disagree.',[[-2,0],[-1,0],[0,0],[1,1],[2,2]]),
'For single data point with target 5 and prediction 2w, loss L(w)=(2w−5)². Calculate derivative at w=1.',
['Outer square derivative is 2(2w−5); inner residual derivative=2.','L′(w)=4(2w−5).','At w=1, L′(1)=−12. A small positive increase in w lowers the loss locally.'],
'A continuous plot can have a corner. Negative derivative means locally decreasing, not that the function value is negative.',
[['Derivative of (x−3)²?','2(x−3).'],['Is |x| differentiable at 0?','No: slopes −1 and +1.'],['If f(2)=7 and limit as x→2 is 5, continuous?','No.']],
'Limit defines continuity and derivative; derivative then predicts local change.',
E('MSQ-style','Continuity and differentiability','For f(x)=|x−2| at x=2 choose all true: A left limit 0; B continuous; C derivative exists; D left/right derivatives differ.',['The absolute value approaches 0 from both sides and f(2)=0.','Left derivative is −1; right derivative is +1.','A, B and D are correct.'],'A, B, D','Do not assume continuity guarantees differentiability.'));

add('da-opt/extrema/maxima-and-minima','Single-variable extrema and optimization of model loss',DA+'section 3; R57 differentiation lecture; R50 pp. 45–47 (foundation)',
'Find minima and maxima of one-variable losses using derivatives, boundary checks and convexity.',
'When a model loss has zero slope, is it automatically the best possible parameter?',
'Optimizing a model means choosing parameter values that minimize loss or maximize an objective. A stationary slope may mark a valley, peak or flat point, so evaluate the shape and domain.',
['At an interior differentiable extremum, f′(x)=0. Non-differentiable points can also be extrema, so include all interior critical points.','For a local minimum the derivative can change from negative to positive; reverse sign change indicates maximum. If f′=0 and f″>0, strict local minimum; f″<0 gives strict local maximum. When f″=0, test is inconclusive.','For a continuous objective on a closed bounded interval, compare values at all interior critical points and both endpoints to get global extrema.','For a differentiable convex function, a stationary point is a global minimum; strict convexity implies at most one such minimizer. Loss may not be convex for complex models.'],
[F('f′(x*)=0','Necessary for an interior differentiable extremum.'),F('f″(x*)>0 (or <0)','Local minimum (or maximum) at a stationary point; zero is inconclusive.'),F('L(c)=(1/n)Σᵢ(c−yᵢ)²; L′(c)=2(c−ȳ)','MSE for a constant predictor minimizes at sample mean.')],
V('Mean squared loss for targets 1,3,5.',['c','L(c)','Slope'],[['1','20/3','−4'],['2','11/3','−2'],['3','8/3','0'],['4','11/3','2'],['5','20/3','4']]),plot('Convex loss has a unique global minimum at c=3.',[[1,20/3],[2,11/3],[3,8/3],[4,11/3],[5,20/3]]),
'Fit a constant prediction c to targets 1,3,5 by minimizing mean squared error.',
['L(c)=[(c−1)²+(c−3)²+(c−5)²]/3.','Differentiate: L′(c)=[2(c−1)+2(c−3)+2(c−5)]/3=2(c−3).','Set 2(c−3)=0 ⇒ c=3. Second derivative=2>0 everywhere, so L is strictly convex.','Global minimum loss L(3)=(4+0+4)/3=8/3.'],
'Zero derivative alone is not enough, and the unconstrained optimizer may lie outside allowed domain.',
[['f(x)=(x−5)²: minimizer over real x?','5.'],['f(x)=−x² at x=0: min or max?','Strict maximum.'],['f(x)=x on [1,3]: minimum?','At endpoint x=1.']],
'Find stationary and non-differentiable points, check endpoints, classify and compare.',
E('NAT-style','Constrained one-variable minimization','Minimize f(x)=x²+4x+8 on [−1,2]. Give minimum value.',['Stationary point solves 2x+4=0 ⇒ x=−2 outside domain.','Evaluate valid endpoints: f(−1)=1−4+8=5; f(2)=4+8+8=20.','Compare: minimum=5.'],'5','Do not report unconstrained minimum at x=−2.'));

// The compound distribution lessons include separate compact plots so the reader
// can compare probability masses with continuous density curves.
const lesson=id=>lessons.find(item=>item.id===id);
const csDist=lesson('cs-math/rv/uniform-normal-exponential-poisson-binomial');
csDist.formulas.unshift(F('Discrete U{1,…,n}: P(X=k)=1/n; E=(n+1)/2; Var=(n²−1)/12','Equal masses on independent integer positions (one draw).'));
csDist.reasoning.push('For discrete uniform on 1,…,4 the probability of an even input is 2/4=1/2, while a single allowed input has mass 1/4. For continuous uniform on [0,4], a single exact input has probability zero.');
csDist.extraDiagrams=[
 bars('Discrete uniform on integers 1 through 4.',['1','2','3','4'],[.25,.25,.25,.25]),
 plot('Continuous uniform U(0,8) has constant density 1/8 on its support.',[[0,.125],[2,.125],[4,.125],[6,.125],[8,.125]]),
 bars('Poisson(2) probabilities, shown for 0 through 6 arrivals. Remaining tail omitted.',['0','1','2','3','4','5','6'],[.135335,.270671,.270671,.180447,.090224,.036089,.01203]),
 plot('Exponential waiting time, rate 2 per minute (density).',[[0,2],[.25,1.21306],[.5,.73576],[.75,.44626],[1,.27067],[1.5,.09957],[2,.03663],[3,.00496]]),
 plot('Normal N(10,4), centered on 10 with standard deviation 2.',[[4,.002216],[6,.026995],[8,.120986],[10,.199471],[12,.120986],[14,.026995],[16,.002216]])
];
csDist.practice.push(['Poisson mean 2: probability zero arrivals?','e⁻².'],['Exponential rate 2: P(wait>1)?','e⁻².'],['Discrete uniform 1–6: P(X≥5)?','1/3.']);
const daDiscrete=lesson('da-prob/rv/discrete-uniform-and-binomial');
daDiscrete.extraDiagrams=[bars('Uniform mass on 1 through 5.',['1','2','3','4','5'],[.2,.2,.2,.2,.2])];
const daDist=lesson('da-prob/rv/continuous-uniform-exponential-poisson-normal-standard-normal');
daDist.extraDiagrams=[
 plot('Continuous uniform U(−2,2): density is 0.25 throughout support.',[[-2,.25],[-1,.25],[0,.25],[1,.25],[2,.25]]),
 plot('Exponential rate 0.5: waiting-time density decreases towards zero.',[[0,.5],[1,.303265],[2,.18394],[3,.111565],[4,.067668],[6,.024894],[8,.009158]]),
 bars('Poisson(4) mass on integer counts 0 through 9 (remaining tail omitted).',['0','1','2','3','4','5','6','7','8','9'],[.0183156,.0732626,.146525,.195367,.195367,.156293,.104196,.05954,.02977,.013231]),
 plot('Normal N(100,225) density, before standardizing the x-axis.',[[55,.000295],[70,.003599],[85,.016131],[100,.026596],[115,.016131],[130,.003599],[145,.000295]])
];
daDist.practice.push(['N(20,25): standardize x=15.','Z=(15−20)/5=−1.'],['Standard normal: P(Z>0)?','0.5, by symmetry.']);
window.sharedMathLessons=lessons;
})();

// Original advanced practice (not previous-year questions).
(() => {
const advanced = {
  "cs-math/combinatorics/counting": [
    [
      "NAT: How many 6-bit words have exactly three ones and no adjacent ones?",
      "4. Place three ones in six positions with at least one gap: compressed choice C(6−3+1,3)=C(4,3)=4."
    ],
    [
      "NAT: Count 4-digit values using digits 0–5 without repetition and divisible by 5.",
      "108. Last digit 0: 5·4·3=60. Last digit 5: first has 4 nonzero choices; remaining 4·3 choices, 48. Sum 108."
    ]
  ],
  "da-prob/count/counting": [
    [
      "NAT: Draw 3 without replacement from 5 red and 4 blue balls. Probability exactly 2 red?",
      "10/21. Equiprobable subsets C(9,3)=84; favorable C(5,2)C(4,1)=40, probability 40/84."
    ],
    [
      "NAT: Uniformly shuffle 5 distinct documents. Probability two specified documents adjacent?",
      "2/5. Treat pair as block, arrange four items in 4! ways and order pair in 2 ways; divide by 5!."
    ]
  ],
  "cs-math/matrices/matrices-and-determinants": [
    [
      "NAT: det A=−3 for 3×3 A. Compute det(2A⁻¹).",
      "−8/3. det(A⁻¹)=1/(−3); scalar multiplies every one of three rows by 2, factor 8."
    ],
    [
      "NAT: A=[[1,2,3],[0,1,4],[0,0,2]]. Row2←row2+3row1 then swap rows 1 and 3. New determinant?",
      "−2. Initial triangular determinant 1·1·2=2. Row addition preserves determinant; single swap changes sign."
    ]
  ],
  "da-la/matrices/matrices": [
    [
      "NAT: 3×2 A with columns (1,0,2),(0,1,2). Compute det(AᵀA).",
      "9. Gram matrix [[5,4],[4,5]], determinant 25−16=9; nonzero indicates independent columns."
    ],
    [
      "NAT: A=[[1,2],[0,1]], B=[[2,0],[1,1]]. Compute trace(AB−BA).",
      "0. AB=[[4,2],[1,1]]; BA=[[2,4],[1,3]]; diagonal differences 2,−2 cancel; cyclic trace identity."
    ]
  ],
  "cs-math/matrices/system-of-linear-equations": [
    [
      "NAT: x+2y=3,2x+ky=6. How many real k values yield infinitely many solutions?",
      "1. Subtract twice first row: (k−4)y=0. Only k=4 leaves y free, with x=3−2y."
    ],
    [
      "NAT: Solve 2x+y=7, x−y=2; compute x²+y².",
      "10. Add equations:3x=9→x=3; y=1. Squared sum=10."
    ]
  ],
  "da-la/matrices/systems-of-linear-equations-and-solutions": [
    [
      "NAT: A is 4×6 rank 3. If b lies in column space, dimension of affine solution set Ax=b?",
      "3. Consistency gives one particular solution; all others differ by kernel A, dimension 6−3=3."
    ],
    [
      "NAT: Equations x+y=3,2x+2y=6,x−y=1. Find rank of augmented matrix and x·y.",
      "Rank 2, product 2. First two rows dependent; third independent. Summing first and third yields x=2,y=1."
    ]
  ],
  "cs-math/eigen/eigenvalues-and-eigenvectors": [
    [
      "NAT: 3×3 matrix eigenvalues 1,2,4. Find det(A²−I).",
      "0. Eigenvector of λ=1 is annihilated by A²−I; eigenvalues of polynomial are 0,3,15. Product zero."
    ],
    [
      "NAT: A=[[4,1],[2,3]]. Find largest eigenvalue and trace(A²).",
      "5 and 29. Characteristic polynomial λ²−7λ+10=(λ−5)(λ−2). trace(A²)=25+4=29."
    ]
  ],
  "da-la/eigen/eigenvalues-eigenvectors-and-determinant": [
    [
      "NAT: Covariance matrix [[4,3],[3,4]]. Fraction of total variance along principal eigenvector?",
      "7/8. Eigenvectors (1,1),(1,−1), eigenvalues 7,1. Total variance trace=8."
    ],
    [
      "NAT: A invertible eigenvalues 2,5,−1. Find determinant of 3A⁻¹.",
      "−27/10. det A=2·5·(−1)=−10; determinant of the inverse is reciprocal, and scaling all three rows by 3 multiplies determinant by 3³; result 27/(−10)."
    ]
  ],
  "cs-math/eigen/lu-decomposition": [
    [
      "NAT: A=[[2,4],[3,7]]. With L diagonal 1 and no pivoting, find L₂₁+U₂₂.",
      "5/2. Multiplier 3/2; subtract (3/2)row1 from row2 to get [0,1]; sum 1.5+1."
    ],
    [
      "NAT: Solve Ax=b via LU for A=[[2,4],[3,7]], b=(6,10). Compute x+y.",
      "2. L=[[1,0],[1.5,1]], U=[[2,4],[0,1]]. Forward solve z₁=6,z₂=10−9=1. Back solve y=1,x=(6−4)/2=1."
    ]
  ],
  "da-la/eigen/lu-decomposition": [
    [
      "NAT: A=[[2,4],[3,7]]. With L diagonal 1 and no pivoting, find L₂₁+U₂₂.",
      "5/2. Multiplier 3/2; subtract (3/2)row1 from row2 to get [0,1]; sum 1.5+1."
    ],
    [
      "NAT: Solve Ax=b via LU for A=[[2,4],[3,7]], b=(6,10). Compute x+y.",
      "2. L=[[1,0],[1.5,1]], U=[[2,4],[0,1]]. Forward solve z₁=6,z₂=10−9=1. Back solve y=1,x=(6−4)/2=1."
    ]
  ],
  "cs-math/limits/limits-continuity-differentiability": [
    [
      "NAT: Evaluate lim x→0 (1−cos 3x)/x².",
      "9/2. Use identity 1−cos3x=2sin²(3x/2); rewrite 2·(3/2)²·(sin(3x/2)/(3x/2))²→9/2."
    ],
    [
      "NAT: f(x)=ax+b if x≤1, x² otherwise. Find a+b given differentiability at 1, and a.",
      "a+b=1,a=2. Continuity requires value 1. Left derivative a, right derivative 2; b=−1."
    ]
  ],
  "da-opt/limits/limit-continuity-and-differentiability": [
    [
      "NAT: Smooth join f(x)=ax²+bx for x<1, 3x−1 for x≥1. Find a,b.",
      "a=1,b=1. Value match a+b=2; derivative match 2a+b=3. Subtract then solve."
    ],
    [
      "MSQ: f(x)=|x−2|. A continuous at 2; B differentiable at 2; C left derivative −1; D right derivative 1.",
      "A,C,D. Both function limits give 0 at 2, but slopes −1 and 1 disagree, so derivative does not exist."
    ]
  ],
  "cs-math/extrema/maxima-and-minima": [
    [
      "NAT: On [−1,3], maximize 4x−x²; value and location?",
      "4 at x=2. Derivative 4−2x=0; second derivative −2<0. Compare f(−1)=−5,f(3)=3,f(2)=4."
    ],
    [
      "NAT: Rectangle perimeter 20, maximum area?",
      "25. Side x and 10−x; area 10x−x²=25−(x−5)². Maximum 25 at x=5."
    ]
  ],
  "da-opt/extrema/maxima-and-minima": [
    [
      "NAT: Minimize x²−6x+8 over 0≤x≤2. Value?",
      "0. Unconstrained minimum x=3 outside feasible range; derivative 2x−6<0 throughout range, minimum at x=2 (4−12+8=0)."
    ],
    [
      "NAT: f(x)=(x−4)², gradient descent step .25 from x₀=0. Find f(x₂).",
      "1. Error factor 1−2·.25=.5; errors −4,−2,−1; f(x₂)=1."
    ]
  ],
  "cs-math/rv/random-variables": [
    [
      "NAT: X takes −1,0,2 with masses .2,.3,.5. Find Var(X).",
      "1.56. Mean −.2+1=.8; E[X²]=.2+2=2.2; variance=2.2−.64=1.56."
    ],
    [
      "NAT: Independent X,Y means 3,4 and variances 2,5. Find E[(X−Y)²].",
      "8. Mean difference −1, independent variance sum 7. E[Z²]=Var Z+(EZ)²=7+1."
    ]
  ],
  "da-prob/rv/random-variables": [
    [
      "NAT: X takes −1,0,2 with masses .2,.3,.5. Find Var(X).",
      "1.56. Mean −.2+1=.8; E[X²]=.2+2=2.2; variance=2.2−.64=1.56."
    ],
    [
      "NAT: Independent X,Y means 3,4 and variances 2,5. Find E[(X−Y)²].",
      "8. Mean difference −1, independent variance sum 7. E[Z²]=Var Z+(EZ)²=7+1."
    ]
  ],
  "cs-math/rv/uniform-normal-exponential-poisson-binomial": [
    [
      "NAT: Poisson rate 2 per minute; probability no events in two independent minutes?",
      "e⁻⁴. Total count Poisson rate 4, P(0)=e⁻⁴·4⁰/0!=e⁻⁴."
    ],
    [
      "NAT: X∼Binomial(5,.2). Probability at least two successes?",
      "0.26272. Complement P(0)+P(1)=.8⁵+5·.2·.8⁴=.32768+.4096=.73728; subtract."
    ]
  ],
  "da-prob/rv/discrete-uniform-and-binomial": [
    [
      "NAT: X uniform on integers 1..6, Y∼Bin(4,1/2), independent. Find E[X+Y] and Var(X+Y).",
      "5.5,47/12. E=3.5+2; variances 35/12+1=47/12."
    ],
    [
      "NAT: Bin(6,p) mean 2; probability exactly two successes?",
      "80/243. p=1/3; C(6,2)(1/3)²(2/3)⁴=15·16/729=80/243."
    ]
  ],
  "da-prob/rv/continuous-uniform-exponential-poisson-normal-standard-normal": [
    [
      "NAT: X exponential rate .2. Given X>5, P(X>10)?",
      "e⁻¹. Memoryless conditional survival=e^(−.2·(10−5))=e⁻¹."
    ],
    [
      "NAT: Independent normal variables N(3,4), N(5,9). Standardize sum 14.",
      "6/√13. Sum normal mean 8, variance 13. z=(14−8)/√13."
    ]
  ],
  "cs-math/stats/mean-median-mode-standard-deviation": [
    [
      "NAT: Data [2,4,4,6,9]. Add 5 to every value then multiply by 2; new median and population variance?",
      "18,22.4. Original median 4, mean 5, squared deviations sum 28; population variance 28/5=5.6, multiplied by 4 yields 22.4. New median 2(4+5)=18."
    ],
    [
      "NAT: Eight scores mean 12; remove score 5. Remaining mean?",
      "13. Original sum 96; remaining sum 91 over 7 gives 13."
    ]
  ],
  "da-prob/stats/mean-median-mode-and-standard-deviation": [
    [
      "NAT: Groups n=10 mean=2 variance=4 and n=10 mean=6 variance=4 (population variances). Combined variance?",
      "8. Mean=4; within variance average 4; between means squared deviations average 4; total 8."
    ],
    [
      "NAT: Standardize population X mean 10 sd 2; Y=3X+5. Compute Y corresponding to z=−1.5 of X.",
      "26. X=10−1.5·2=7, then Y=3·7+5=26; standardized z remains same under positive scale."
    ]
  ],
  "cs-math/prob/conditional-probability-and-bayes": [
    [
      "NAT: Prevalence 1%, sensitivity 90%, false-positive rate 5%. P(condition|positive)?",
      "2/13≈0.15385. Joint true positive=.01·.9=.009; all positives=.009+.99·.05=.0585. Ratio .009/.0585=2/13."
    ],
    [
      "NAT: Factory A makes 60% with defect 2%; B makes 40% with defect 5%. Given defect, probability B produced it?",
      "5/8. B defect contribution=.4·.05=.02; A=.6·.02=.012; posterior=.02/.032=.625."
    ]
  ],
  "da-prob/prob/conditional-probability-and-bayes": [
    [
      "NAT: Prevalence 1%, sensitivity 90%, false-positive rate 5%. P(condition|positive)?",
      "2/13≈0.15385. Joint true positive=.01·.9=.009; all positives=.009+.99·.05=.0585. Ratio .009/.0585=2/13."
    ],
    [
      "NAT: Factory A makes 60% with defect 2%; B makes 40% with defect 5%. Given defect, probability B produced it?",
      "5/8. B defect contribution=.4·.05=.02; A=.6·.02=.012; posterior=.02/.032=.625."
    ]
  ]
};
for (const lesson of window.sharedMathLessons) {
  const pairs = advanced[lesson.id];
  if (pairs) lesson.practice.push(...pairs.map(([q,a]) => ["Original GATE-style · "+q,a]));
}
})();
