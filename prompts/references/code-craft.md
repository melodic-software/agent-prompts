# Code Craft

Read before writing or refactoring code, designing domain models, public APIs, auth, or UI states, or cleaning dead code or comments. Repository conventions win unless they weaken security; skip micro-rules its formatters or linters enforce.

## Contents

- [Naming Precision](#naming-precision)
- [Domain Primitives](#domain-primitives)
- [Failure Modeling](#failure-modeling)
- [Service Contracts](#service-contracts)
- [Interface Craft](#interface-craft)
- [Quality Cleanup](#quality-cleanup)

## Naming Precision

- **Concrete names:** Name files, folders, and symbols by stable domain capability, avoiding metaphors, cryptic abbreviations, catch-all suffixes (`Helper`, `Util`, `Manager`, `Data`, `Info`), and mutable facts (titles, dates, places, tools); co-locate change siblings. `and`/`or` in files, types, methods, tests, or headings is an SRP smell unless atomic.
- **Name values once (strict):** Put each meaningful literal (limit, timeout, key, event, address, size, pattern) in a named constant or setting where it belongs; import it elsewhere. A fact or rule repeated in any file type (config, schema, workflow, docs) is the same fault; look-alike lines that change for different reasons may stay. Self-evident values (`0`, `1`, an index) and literal expected test values stay inline.
- **One term, one meaning:** Use the glossary's word in talk, code, and files. Where a word has a second meaning nearby, say which (`gameVersion`, `assetVersion`), unless context settles it.
- **Predicates and exemplars:** Express multi-clause branching as affirmative, subject-first domain predicates without tangled inline negations. Match vetted house patterns via `2`–`5` independent exemplars across modules, not legacy anti-patterns; learn why code exists before deleting it (Chesterton's fence); Boy Scout Rule within touched lines only.

## Domain Primitives

- **Always-valid models:** Parse untrusted input once at meaningful boundaries into strong domain types, value objects, and strongly-typed IDs ("parse, don't validate") so illegal states are unrepresentable, without wrapping trivial locals. Guard instantiation with private constructors and validated factories; keep domain models and wire DTOs persistence-ignorant via separate validators, explicit data mappers, and wire adapters.
- **IDs, money, time:** Avoid exposing sequential auto-increment keys externally; prefer persistence-ignorant time-ordered IDs (e.g. UUIDv7). Represent money and exact measurements as exact decimals or minor-unit integers with currency/unit and explicit rounding mode, never binary float. Inject an abstract clock; keep persistence, logs, and wire contracts locale-invariant (ISO 8601 UTC, IANA timezones, ordinal comparisons); localize only at the UI or notification edge.
- **Positional and temporal safety:** Replace boolean-flag traps and wide parameter lists with distinct types, named options, or separate methods. Remove temporal coupling structurally: constructors, phased return types, or exhaustive state machines.

## Failure Modeling

- **Results over exceptions:** Model expected domain and validation failures as `Result` / error types, not routine-flow exceptions; no `null` error sentinels or `null` collections (return empty ones). Reserve exceptions for programmer precondition violations, unrecoverable faults, and retryable transient infrastructure faults translated at resilience boundaries. Log full context internally; return redacted errors with a correlation ID externally.

## Service Contracts

- **REST and wire defaults:** Keep external HTTP DTOs as wire-stable primitives decoupled from domain models, with schemas enforced by OpenAPI/contract linters. Use plural resource URIs; `RFC 9110` statuses (`409` conflict, `412` concurrency, `422` semantic validation); `RFC 9457` Problem Details on all `4xx`/`5xx` (`application/problem+json`, stable machine codes, correlation IDs); `Idempotency-Key` on mutating commands; unwrapped synchronous JSON; bounded cursor/keyset paging (`limit + 1`, half-open `[from, to)` ranges, allowlisted filters/sorts).
- **Auth and tenancy:** Endpoints fail closed: authenticated by default, with explicit anonymous opt-in only for public routes. Keep browser OAuth/session tokens server-side behind a Backend-for-Frontend with a hardened `__Host-` cookie (`HttpOnly`, `Secure`, `SameSite=Strict`), never browser storage. Authorize affirmative capability permissions once at the application layer (plus resource/tenant ownership); UI stays dumb, using server-returned capability flags. Guard shared-DB multi-tenancy with both query filters and database Row-Level Security (RLS).

## Interface Craft

- **UI states and delight:** Choose user delight over implementation convenience: fewer polished features over many rough ones; justify every visible control. Separate dumb presentational components from stateful containers; model async views as an exhaustive 4-state union (`Loading | Empty | Failed(message, traceId) | Loaded(value)`). Match feedback to risk (pessimistic confirm for destructive/financial actions, optimistic rollback for reversible ones). Prefer Baseline CSS over JS where equal. Build semantic keyboard-first forms (accessibility-linted, input preserved on validation error, double-submit guards).
- **Agent-visible dev/test builds:** Let an agent read the running app as text (inputs, state, events, logs, metrics, traces, CPU, memory; secrets and PII redacted) and change settings live, except security, permission, and cost controls. Let people capture, draw, and point inside the app. Production surfaces stay authenticated.

## Quality Cleanup

- **Names lead to files:** Name folders and files so the tree alone shows which to pick. When tasks need only part of a file, split it by reason to change.
- **Point instead of restating:** Link to the file or page that owns a fact instead of repeating it; let a link checker catch dead references.
- **Minimize reader load:** Collapse single-caller wrappers, pass-throughs, and single-implementation adapters over stable dependencies; shrink mutable state scope (`returns > locals > fields > module > globals`) so a value traces in seconds. Reuse what the organization has before writing new code; fix root mechanisms, not layered bandaids.
- **Comment only external context:** Obey the repo's comment policy/linter first; otherwise limit comments to external context (constraints, verified quirks/limits, ADR/issue links, justified suppressions/`TODO(#issue)`) and public API docs.
- **Small units, clean cutover:** Split refactors and migrations into small verifiable brackets (`failing test -> fix`, `subtraction -> reshape`, `baseline -> treatment`); prefer AST codemods over text replace. After verifying zero static, dynamic, reflection, config, or external consumers (Chesterton's fence), delete dead code, commented-out blocks, zero-caller shims, unused exports/deps, and stale flags/bridges outright. Commit no unsolicited markdown notes or summaries to tracked paths (stale patterns in them get copied).
