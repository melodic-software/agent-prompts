# Coding Style Defaults

Opt-in, language-agnostic opinionated coding-style preferences for writing and refactoring code. Load only when explicitly selected or requested.

## Precedence

Repository conventions, team style guides, and committed formatters, linters, or `.editorconfig` rules supersede every preference below wherever they conflict. Skip any micro-rule already enforced mechanically by the repository's tooling; apply the rest idiomatically in the active language and framework.

## Control Flow

- **Affirmative conditionals and breathing room:** Frame boolean properties, variables, and domain predicates affirmatively so branches read like plain English (`hasNoRestrictedItems`, `isIneligible`) over negated `!` or nested compound boolean expressions inside `if`. Separate condition setup from the branching `if` with a blank line, and use explicit braces `{ ... }` on control-flow blocks.
- **Flatten nesting and exhaust closed matches:** Prefer guard clauses and early returns; extract a cohesive criteria or parameter object when 3–7 related conditions cluster around one decision. Keep pattern matching plain-English readable and make `switch`/match expressions on closed enums exhaustive (throwing an unreachable/out-of-range error rather than returning a silent default).

## Type Layout

- **Clean diffs and alphabetical order-independent lists:** Use trailing commas on multi-line initializers, enums, and argument lists where idiomatic, and sort order-independent lists (imports, config keys, static lookup maps, non-ordinal enum members) alphabetically.
- **State-First class layout and Stepdown function order:** When a repository defines no other layout, order type members top-to-bottom as constants/static fields → instance fields → properties → static factories → constructors → public methods → overrides/operators → private helpers in Stepdown call order. Keep cohesive linear steps together rather than fragmenting into trivial one-line single-caller wrappers.

## Signatures

- **Tight parameter arity and explicit call sites:** Target `0`–`3` flat parameters; introduce a parameter object once 2–3 inputs form a recurring data clump, refactor at `4+`, and stay at or below `7`. Pass named arguments whenever a call site supplies raw boolean or ambiguous numeric literals, and spell cancellation/context parameters out explicitly (`cancellationToken`, not `ct`) placed last where idiomatic.
- **Apparent type inference and strict identity nullability:** Use local type inference (`var`/`auto`) only when the concrete type is immediately apparent on the right-hand side; write explicit types on non-obvious returns. Prefer non-overloadable identity null checks (`is null` / `is not null` or `=== null`), avoid non-null assertion operators (`!`) outside unavoidable framework hydration boundaries, and default classes and internal types to closed/non-inheritable (`sealed`/`final`) and narrow visibility (`internal`/package-private) unless designed for extension or public export.

## Collections

- **Predictable collections and readable helpers:** Treat incoming parameters as read-only (bind a new validated local rather than reassigning), return materialized immutable sequences over deferred mutable collections unless intentionally streaming, check emptiness in `O(1)` (`.length === 0` / `.Count == 0`) on counted collections, and wrap recurring bounds-checked slicing or zero-allocation view lookups behind concise sentence-like helpers over cryptic index/range syntax at call sites.

## Role-Based Naming

- **Name symbols by architectural boundary role:**
  - **Domain models:** Bare ubiquitous-language nouns (`Order`, `Customer`).
  - **Methods:** Clear single-concern verb phrases (`CalculateTotal`, `Cancel`) without `And`/`Or` conjunctions.
  - **Handlers and consumers:** Explicit self-identifying suffixes (`CreateOrderCommandHandler`, `GetOrderQueryHandler`, `OrderPlacedEventHandler`) rather than folder-only names like `Handler`.
  - **API wire contracts:** Directional `*Request` and `*Response` names over generic `*Dto`.
  - **Persistence adapters:** Storage-accurate names (`*Record` for relational rows, `*Document` for document stores) confined to persistence.
  - **Audit flags:** Prefer a nullable UTC timestamp (`ArchivedAt`) paired with a computed affirmative boolean (`IsArchived`) when audit timing matters.
  - **Drop vague suffixes:** Avoid catch-all names (`Helper`, `Util`, `Manager`, `Data`, `Info`) and execute clean renames without leftover aliases.

## Architecture Defaults

- **Modular Monolith with per-subdomain flavor selection:** Default to a Modular Monolith and select architecture per bounded context by complexity—Transaction Script for simple CRUD, Flat Vertical Slice (REPR) for straightforward features, Hexagonal (Ports and Adapters) for integration-heavy modules, DDD + Clean Architecture (or Vertical Slices across Clean Layers) for complex core invariants—isolating module contracts and schemas and enforcing boundaries with automated architecture tests.
- **Zero-reflection wiring and co-located registration:** Co-locate dependency registrations and cross-cutting slice siblings (validators, authorizers) beside the vertical slice or module that owns them; prefer explicit compile-time/source-generated mapping and pipelines over runtime reflection.

## Persistence Defaults

- **Relational-first persistence:** Default to a proven relational database and its native capabilities (JSON columns, full-text search, vector/time-series extensions) before introducing additional storage engines, using explicit Data Mappers (`ToRecord`/`Rehydrate`) in core domains so domain models stay 100% persistence-ignorant.

## Test Conventions

- **SUT-behavior-condition naming:** When a repository defines no stricter test naming convention, bind the test subject as `sut` and name test cases with a consistent behavioral pattern (`<SubjectOrUnit>_<ExpectedBehavior>_When<Condition>`, or its natural-language equivalent in string-named suites) describing one observable behavior under one condition without `And`/`Or` conjunctions.
- **Data-driven matrices and readable assertions:** Separate Arrange, Act, and Assert phases visually, use parameterized or inline-data test cases over duplicated test methods for input matrices, and prefer expressive, fluent-reading assertions that report clear expected-vs-actual context on failure.
