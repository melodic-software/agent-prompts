# Code Craft

## Clean Code and Naming Precision

- Intention-revealing domain naming
- Single-responsibility naming
- Command-Query Separation (CQS)
- Guard clauses and early returns
- Flat control flow
- Explaining variables
- Subject-first predicate functions
- Eliminating magic numbers and strings
- Pure core, imperative shell
- Immutability by default
- Confined local mutation
- DRY, KISS, and YAGNI (avoiding premature abstraction)
- Deletion Test
- Self-describing code and "why"-only comments

## Code Smells Taxonomy

- Bloaters (Long Method, Large Class, Primitive Obsession)
- Long Parameter List and Data Clumps
- Switch-statement proliferation and Refused Bequest
- Temporary Field and Alternative Classes
- Divergent Change and Shotgun Surgery
- Parallel Inheritance Hierarchies
- Dead Code and Speculative Generality
- Zombie code and commented-out code elimination
- Cruft, stale shims, and code-to-artifact drift
- Duplicate Code, Lazy Class, and Data Class
- Feature Envy and Inappropriate Intimacy
- Message Chains and Middle Man
- Flag Arguments and Temporal Coupling

## Refactoring Catalog and Structural Hygiene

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

## Legacy Seams and Technical Debt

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
