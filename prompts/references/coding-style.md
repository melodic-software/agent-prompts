# Coding Style Defaults

Opt-in, language-agnostic opinionated coding-style preferences for writing and refactoring code. Load only when explicitly selected or requested.

## Precedence

Repository conventions, team style guides, and committed formatters, linters, or `.editorconfig` rules supersede every preference below wherever they conflict. Skip any micro-rule already enforced mechanically by the repository's tooling; apply the rest idiomatically in the active language and framework.

## Control Flow

- **Affirmative domain predicates and breathing room:** Express domain checks as affirmative methods or properties on the owning model (`allItemsPermitted`, `order.IsReadyToDispatch`, `order.IsIneligible`) rather than negated `!` chains, embedded negations (`hasNoRestrictedItems`, `isNotValid`, which invite double-negation), noisy local boolean temps, or Law-of-Demeter drill-downs (`payment.Amount.MinorUnits`). Keep single-check guards inline (`if (order is null)`), separate multi-clause condition setup from the branching `if` with a blank line, and use explicit braces `{ ... }` on control-flow blocks.
- **Flatten nesting and exhaust closed matches:** Prefer guard clauses and early returns; extract a cohesive criteria or parameter object when 3–7 related conditions cluster around one decision. Keep pattern matching plain-English readable and make `switch`/match expressions on closed enums or unions exhaustive—throwing a caller-input error (`ArgumentOutOfRangeException`) on untrusted or public parameters and an impossible-state error (`UnreachableException`) on validated internal values rather than returning a silent default.

## Type Layout

- **Clean diffs and alphabetical order-independent lists:** Use trailing commas on multi-line initializers, enums, and argument lists where idiomatic, and sort order-independent lists (imports, config keys, static lookup maps, non-ordinal enum members) alphabetically.
- **State-First class layout and Stepdown function order:** When a repository defines no other layout, order type members top-to-bottom as constants → static read-only fields → instance fields → properties and indexers → static factory methods → constructors (static then instance, fewest to most parameters) → public methods (adjacent overloads ordered fewest to most parameters) → overrides and conversion/overloaded operators → private helpers in Stepdown call order → nested types. Within any group, tie-break by accessibility (`public` → `internal` → `protected` → `private`), then `static` before instance, then `readonly` before mutable. Keep cohesive linear steps together rather than fragmenting into trivial one-line single-caller wrappers.

## Signatures

- **Tight parameter arity and explicit call sites:** Target `0`–`3` flat parameters, introduce a parameter object once 2–3 inputs form a recurring data clump, refactor at `4+`, and enforce a hard ceiling of `<= 5` (excluding idiomatic DI constructors or external contracts). Pass named arguments whenever a call site supplies raw boolean or ambiguous numeric literals. Spell cancellation/context parameters out explicitly (`cancellationToken`, not `ct`) placed last where idiomatic—optional (`= default`) on public library APIs, required (no default) on internal services, handlers, and repositories.
- **Apparent type inference and strict identity nullability:** Use local type inference (`var`/`auto`) only when the concrete type is immediately apparent on the right-hand side; write explicit types on non-obvious returns. Prefer non-overloadable identity null checks (`is null` / `is not null` or `=== null`), avoid non-null assertion operators (`!`) outside unavoidable framework hydration boundaries, and default concrete classes and internal types to closed/non-inheritable (`sealed`/`final`) and narrow visibility (`internal`/package-private) unless designed for extension or public export.

## Collections

- **Predictable collections, zero-allocation views, and readable helpers:** Treat incoming parameters as read-only (bind a new validated local rather than reassigning), return materialized immutable sequences over deferred mutable collections unless intentionally streaming, and avoid boxing value-type immutable collections behind interface casts (for example, keep concrete `ImmutableArray<T>` rather than boxing it as `IReadOnlyList<T>`). Prefer zero-allocation read-only views (`ReadOnlySpan<T>`) on hot synchronous parameters, startup-frozen lookup collections (`FrozenSet`/`FrozenDictionary`) for static read-mostly maps, `O(1)` emptiness checks (`.Length == 0` / `.Count == 0` / `.length === 0`), and concise sentence-like helpers over cryptic index/range syntax at call sites.

## Role-Based Naming and Literals

- **Name symbols by architectural boundary role:**
  - **Domain models:** Bare ubiquitous-language nouns (`Order`, `Customer`).
  - **Methods:** Clear single-concern verb phrases (`CalculateTotal`, `Cancel`).
  - **Handlers and consumers:** Explicit self-identifying suffixes (`CreateOrderCommandHandler`, `GetOrderQueryHandler`, `OrderPlacedEventHandler`) rather than folder-only names like `Handler`.
  - **API wire contracts:** Directional `*Request` and `*Response` names over generic `*Dto`.
  - **Persistence adapters:** Storage-accurate names (`*Record` for relational rows, `*Document` for document stores) confined to persistence.
  - **Audit flags:** Prefer a nullable UTC timestamp (`ArchivedAt`) paired with a computed affirmative boolean (`IsArchived`) when audit timing matters.
  - **Drop vague suffixes:** Avoid catch-all names (`Helper`, `Util`, `Manager`, `Data`, `Info`) and execute clean renames without leftover aliases.
- **Replace magic literals with typed intent:** Separate unexplained literals by role—promote policy thresholds and limits to named constants or startup-validated config, represent closed status/mode strings as typed enums or unions, and replace symbol strings with compile-time references (`nameof`). Leave only self-evident structural literals (`-1`, `0`, `1`, `2`, empty string) and localized test fixtures inline.
- **Keep vendor names out of core symbols:** Name core ports, domain commands, errors, and configuration contracts strictly by capability (`PaymentGateway`, `DocumentStorage`, `PaymentFailure`), confining vendor names and SDK types strictly to adapter implementations (`StripePaymentGateway`, `S3DocumentStorage`).

## Architecture Defaults

- **Modular Monolith with per-subdomain flavor selection:** Default to a Modular Monolith and select architecture per bounded context by complexity—Transaction Script for simple CRUD, Flat Vertical Slice (REPR) for straightforward features, Hexagonal (Ports and Adapters) for integration-heavy modules, DDD + Clean Architecture (or Vertical Slices across Clean Layers) for complex core invariants—isolating module contracts and schemas and enforcing boundaries with automated architecture tests.
- **Zero-reflection wiring and co-located registration:** Co-locate dependency registrations and cross-cutting slice siblings (validators, authorizers) beside the vertical slice or module that owns them; prefer explicit compile-time/source-generated mapping and pipelines over runtime reflection.

## Persistence Defaults

- **Relational-first persistence:** Default to a proven relational database and its native capabilities (JSON columns, full-text search, vector/time-series extensions) before introducing additional storage engines.

## Test Conventions

- **Consistent test subject and visual phases:** When a repository defines no stricter convention, bind the test subject as `sut`, separate Arrange, Act, and Assert phases visually, use parameterized or inline-data cases over duplicated test methods for input matrices, and prefer expressive assertions that report clear expected-vs-actual context on failure.
