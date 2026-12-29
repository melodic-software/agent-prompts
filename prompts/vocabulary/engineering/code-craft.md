# Code Craft

## Clean Code Craft

- Intention-revealing domain naming
- Explicit over implicit naming (the name states units, scope, and side effects that a reader would otherwise have to guess)
- Single-responsibility naming
- Path stuttering (repeating enclosing directory or module names inside nested file or symbol names)
- Capability-based naming (naming ports, modules, and files by stable capability rather than transient vendor or implementation detail)
- Command-Query Separation / CQS
- Guard clauses and early returns
- Flat control flow
- Explaining variables
- Subject-first predicate functions
- Eliminating magic numbers and strings
- Pure core, imperative shell
- Immutability by default
- Confined local mutation
- DRY, KISS, and YAGNI (avoiding premature abstraction)
- Accidental vs. essential duplication (coincidental similarity that should stay decoupled vs. shared authority that must be unified)
- Rule of three / three strikes (the same code in two places, or a chore done twice by hand, is fine; the third time, extract the shared part or write a script)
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
- Fighting the framework / working against the grain (every step needs a workaround; learn the tool's own way of doing the job, or choose another tool)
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
