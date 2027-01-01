# Code Craft

## Clean Code Craft

- Intention-revealing domain naming
- Explicit is better than implicit (an aphorism of PEP 20, The Zen of Python)
- Path stuttering (repeating enclosing directory or module names inside nested file or symbol names)
- Command-Query Separation / CQS
- Guard clauses and early returns
- Flat control flow
- Explaining variables
- Booleans that read as assertions about the receiver (`x.isEmpty`)
- Eliminating magic numbers and strings
- Pure core, imperative shell
- Immutability by default
- Confined local mutation
- DRY, KISS, and YAGNI (avoiding premature abstraction)
- Accidental vs. essential duplication (coincidental similarity that should stay decoupled vs. shared authority that must be unified)
- Rule of three: extract at the third use (popularized by Martin Fowler, credited to Don Roberts; two similar copies may stay; also: three strikes and you refactor)
- Self-describing code; comments that explain why

## Code Smells Taxonomy

- Bloaters (Long Method, Large Class, Primitive Obsession)
- Long Parameter List and Data Clumps
- Switch-statement proliferation and Refused Bequest
- Temporary Field and Alternative Classes
- Divergent Change and Shotgun Surgery
- Parallel Inheritance Hierarchies
- Dead Code and Speculative Generality
- Wrong abstraction (shared code gains a parameter and a branch for each user)
- Zombie code and commented-out code elimination
- Cruft, stale shims, and code-to-artifact drift
- Fighting the framework (work that goes against a framework's own way of doing things)
- Duplicate Code, Lazy Class, and Data Class
- Feature Envy and Inappropriate Intimacy
- Message Chains and Middle Man
- Flag Arguments and Temporal Coupling

## Structural Refactoring

- Behavior-preserving small-step refactoring
- Extract Function and Inline Function
- Split Phase and Decompose Conditional
- Replace Conditional with Polymorphism
- Introduce Parameter Object
- Replace Temp with Query
- Move Function, Move Field, and Extract Class
- Hide Delegate and Encapsulate Collection
- Tidy First (structural vs. behavioral separation)
- Normalizing symmetries and cohesion grouping
- Boy Scout Rule
- Mikado Method and dependency-graph refactoring
- Change-coupling and churn hotspot analysis

## Legacy Modernization Seams

- Object seams, link seams, and preprocessing seams
- Enabling points
- Sprout Method and Sprout Class
- Wrap Method and Wrap Class
- Extract and Override Call
- Parameterize Constructor and Adapt Parameter
- Subclass and Override Method
- Scratch refactoring
- Golden-master and approval characterization pinning
- Chesterton's Fence (understanding rationale before removal)
- Technical Debt Quadrant (reckless/prudent, deliberate/inadvertent)
- AST codemods and clean complete cutovers
