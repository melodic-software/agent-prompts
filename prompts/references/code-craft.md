# Code Craft

Read before coding, designing domain models, APIs, auth, or UI states, or dead-code/comment cleanup. Existing repository conventions win except where they weaken security; skip micro-rules already enforced mechanically by the repository's formatters or linters.

## Contents

- [Naming Precision](#naming-precision)
- [Domain Primitives](#domain-primitives)
- [Failure Modeling](#failure-modeling)
- [Service Contracts](#service-contracts)
- [Interface Craft](#interface-craft)
- [Quality Cleanup](#quality-cleanup)

## Naming Precision

- **Practice concrete, single-concern naming:** Name files, folders, and symbols by stable domain capability—avoid metaphors, cryptic abbreviations, catch-all suffixes (`Helper`, `Util`, `Manager`, `Data`, `Info`), and mutable facts (titles, dates, places, tools); co-locate change siblings. Treat `and`/`or` across files, types, methods, tests, and headings as an SRP smell unless atomic.
- **Name every value once (strict):** Give each meaningful literal (limit, timeout, key, event, address, size, pattern) a named constant or setting where it belongs, and import it everywhere else, so no fact has two homes. Treat one fact or rule repeated in any file type (config, schema, workflow, docs) as the same fault; look-alike lines that change for different reasons may stay. Self-evident values (`0`, `1`, an index) and literal expected values in tests stay inline.
- **Give one term one meaning:** Use the glossary's word for a concept in talk, code, and files. Where a word has a second meaning nearby, spell out which one (`gameVersion`, `assetVersion`); leave it bare only where the context settles it.
- **Write readable predicates and match vetted house exemplars:** Express multi-clause branching as affirmative, subject-first domain predicates without tangled inline negations. Match vetted house patterns via `2`–`5` independent exemplars across modules rather than cloning legacy anti-patterns, verify why existing code exists before deleting it (Chesterton's fence), and apply a scoped Boy Scout Rule within touched lines.

## Domain Primitives

- **Parse at boundaries into always-valid domain models:** Parse raw untrusted inputs once at meaningful boundaries into strong domain types, value objects, and strongly-typed IDs ("parse, don't validate") so illegal states are unrepresentable without wrapping trivial locals. Guard instantiation via private constructors and validated factories, and keep domain models and wire DTOs persistence-ignorant by isolating validators, explicit data mappers, and wire adapters.
- **Use exact domain primitives for IDs, money, and time:** Avoid exposing sequential auto-increment keys externally—prefer persistence-ignorant time-ordered IDs (such as UUIDv7). Represent money and exact measurements with exact decimal or minor-unit integer types paired with currency/unit and explicit rounding mode (never binary float). Inject an abstract clock, keep persistence/logs/wire contracts locale-invariant (ISO 8601 UTC, IANA timezones, ordinal comparisons), and format for human locales only at the UI or notification edge.
- **Prevent positional bugs and temporal coupling:** Avoid boolean-flag traps and wide parameter lists via distinct types, named options, or separate methods. Eliminate temporal coupling structurally via constructors, phased return types, or exhaustive state machines.

## Failure Modeling

- **Return structured failures for expected paths; reserve exceptions for defects:** Model expected domain and validation failures with structured `Result` / error types rather than throwing exceptions for routine flow, and avoid `null` error sentinels or `null` collections (return empty collections). Reserve exceptions for programmer precondition violations, unrecoverable faults, and retryable transient infrastructure faults translated at resilience boundaries; log full context internally and return redacted errors with a correlation ID externally.

## Service Contracts

- **Apply pragmatic REST and wire-contract defaults:** Keep external HTTP DTOs as wire-stable primitives decoupled from internal domain models (enforcing contract schemas with OpenAPI/contract linters). Use plural resource URIs, `RFC 9110` statuses (`409` conflict, `412` concurrency, `422` semantic validation), uniform `RFC 9457` Problem Details (`application/problem+json` with stable machine codes and correlation IDs) on `4xx`/`5xx`, `Idempotency-Key` on mutating commands, unwrapped synchronous JSON, and bounded cursor/keyset paging (`limit + 1`, half-open `[from, to)` ranges, allowlisted filters/sorts).
- **Enforce fail-closed auth, BFF token isolation, and defense-in-depth multi-tenancy:** Default endpoints to fail-closed authenticated access with explicit anonymous opt-ins only for public routes. Keep browser OAuth/session tokens server-side behind a Backend-for-Frontend hardened `__Host-` cookie (`HttpOnly`, `Secure`, `SameSite=Strict`) rather than browser storage. Authorize affirmative capability permissions once at the application layer (plus resource/tenant ownership), keep UI dumb via server-returned capability flags, and guard shared-DB multi-tenancy with both query filters and database Row-Level Security (RLS).

## Interface Craft

- **Model exhaustive UI states and prioritize user delight:** Choose user delight over implementation convenience—ship fewer polished features over sprawling rough ones, and justify every visible control. Separate dumb presentational components from stateful containers, model async views as an exhaustive 4-state union (`Loading | Empty | Failed(message, traceId) | Loaded(value)`), match feedback to risk (pessimistic confirm on destructive/financial actions; optimistic rollback on reversible ones), prefer Baseline CSS over JS where equal, and build semantic keyboard-first forms (verified with accessibility linters, preserved input on validation error, double-submit guards).
- **Make dev and test builds visible to agents:** Let an agent read the running app as text (inputs, state, events, OTel logs, metrics, traces; CPU, memory, GPU profiles; secrets and PII redacted), replay runs deterministically, and change settings live, except security, permission, and cost controls. Let people capture, draw, and point inside the app. Production surfaces stay authenticated.

## Quality Cleanup

- **Let names lead to the few files a task needs:** Name folders and files so that a reader can pick the right ones from the tree alone. When a task needs only part of a file, split that file by reason to change.
- **Point instead of restating:** Link to the file or page that owns a fact rather than repeating what it says, and let a link checker catch dead references.
- **Minimize reader load:** Collapse single-caller wrappers, pass-throughs, and single-implementation adapters over stable dependencies, and shrink mutable state scope (`returns > locals > fields > module > globals`) so a reader can trace a value in seconds. Reuse what the organization has before writing new code and fix root mechanisms instead of layering bandaids.
- **Follow repo comment policy and keep comments external-context-only:** Obey the repo's comment policy/linter first; otherwise keep comments strictly for external context (constraints, verified quirks/limits, ADR/issue links, justified suppressions/`TODO(#issue)`) and public API docs.
- **Sequence verifiable units and cut dead code and unsolicited markdown:** Split refactors and migrations into small verifiable brackets (`failing test -> fix`, `subtraction -> reshape`, `baseline -> treatment`); prefer AST codemods over text replace. After verifying zero static, dynamic, reflection, config, or external consumers (Chesterton's fence), delete dead code, commented-out blocks, zero-caller shims, unused exports/deps, and stale flags/bridges outright—and avoid committing unsolicited markdown notes or summaries into tracked repo paths (preventing copy amplification of stale patterns).
