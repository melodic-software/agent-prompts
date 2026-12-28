# Code Craft

Read before writing or refactoring code, designing domain models, public APIs, auth, or UI states, or running dead-code/comment cleanup. Existing repository conventions win except where they weaken security; skip micro-rules already enforced by the repository's formatters or linters.

## Contents

- [Naming Precision](#naming-precision)
- [Domain Primitives](#domain-primitives)
- [Failure Modeling](#failure-modeling)
- [Service Contracts](#service-contracts)
- [Interface Craft](#interface-craft)
- [Quality Cleanup](#quality-cleanup)

## Naming Precision

- **Speak the domain's language:** Take terms from authoritative domain-expert sources as the ubiquitous language of each bounded context, and use the glossary's word in talk, code, and files; never invent homemade jargon (use plain English when no term exists). Give one term one meaning per context, qualify it where a nearby meaning differs (`gameVersion`, `assetVersion`), and practice lexical economy: the fewest words that carry the full meaning.
- **Practice concrete, single-concern naming:** Name modules, folders, and symbols by stable domain capability. Avoid metaphors, cryptic abbreviations, catch-all suffixes (`Helper`, `Util`, `Manager`, `Data`, `Info`), mutable facts (titles, dates, places, tools), and path stuttering (`billing/billing-service`). Treat `and`/`or` in any name or heading as an SRP smell unless atomic.
- **Name every value once (strict):** Give each meaningful literal (limit, timeout, key, event, address, size, pattern) a named constant or setting where it belongs and import it elsewhere, so no fact or rule has two homes in any file type (config, schema, workflow, docs); look-alike lines that change for different reasons may stay. Self-evident values (`0`, `1`, an index) and literal expected values in tests stay inline.
- **Write readable predicates and match vetted house exemplars:** Express multi-clause branching as affirmative, subject-first domain predicates without tangled negations. Match vetted house patterns via `2`–`5` independent exemplars across modules rather than cloning legacy anti-patterns, verify why existing code exists before deleting it (Chesterton's fence), and apply a scoped Boy Scout Rule within touched lines.

## Domain Primitives

- **Parse at boundaries into always-valid domain models:** Parse raw untrusted input once at meaningful boundaries into strong domain types, value objects, and strongly-typed IDs ("parse, don't validate") so illegal states are unrepresentable, without wrapping trivial locals. Guard construction with private constructors and validated factories; keep domain models and wire DTOs persistence-ignorant behind explicit mappers and adapters.
- **Use exact domain primitives for IDs, money, and time:** Avoid exposing sequential auto-increment keys externally; prefer time-ordered IDs (such as UUIDv7). Represent money and exact measurements as decimal or minor-unit integers with currency/unit and explicit rounding (never binary float). Inject an abstract clock, keep persistence, logs, and wire contracts locale-invariant (ISO 8601 UTC, IANA timezones, ordinal comparisons), and localize only at the UI or notification edge.
- **Prevent positional bugs and temporal coupling:** Replace boolean-flag traps and wide parameter lists with distinct types, named options, or separate methods; remove temporal coupling with constructors, phased return types, or exhaustive state machines.

## Failure Modeling

- **Return structured failures for expected paths; reserve exceptions for defects:** Model expected domain and validation failures as `Result` / error types, never `null` sentinels or `null` collections (return empty ones). Reserve exceptions for precondition violations, unrecoverable faults, and transient infrastructure faults translated at resilience boundaries; log full context internally and return redacted errors with a correlation ID.

## Service Contracts

- **Apply pragmatic REST and wire-contract defaults:** Keep external HTTP DTOs as wire-stable primitives decoupled from domain models, enforced by OpenAPI/contract linters. Use plural resource URIs, `RFC 9110` statuses (`409` conflict, `412` concurrency, `422` semantic validation), `RFC 9457` Problem Details (`application/problem+json`, stable machine codes, correlation IDs) on `4xx`/`5xx`, `Idempotency-Key` on mutating commands, unwrapped synchronous JSON, and bounded cursor/keyset paging (`limit + 1`, half-open `[from, to)`, allowlisted filters/sorts).
- **Enforce fail-closed auth, BFF token isolation, and layered multi-tenancy:** Default endpoints to authenticated, with explicit anonymous opt-ins. Keep browser OAuth/session tokens server-side behind a Backend-for-Frontend `__Host-` cookie (`HttpOnly`, `Secure`, `SameSite=Strict`), never browser storage. Authorize affirmative capabilities once at the application layer (plus resource/tenant ownership), drive UI from server-returned capability flags, and guard shared-DB tenancy with both query filters and Row-Level Security.

## Interface Craft

- **Model exhaustive UI states and prioritize user delight:** Favor user delight over implementation convenience: fewer, polished features; justify every visible control. Separate presentational components from stateful containers, model async views as an exhaustive union (`Loading | Empty | Failed(message, traceId) | Loaded(value)`), match feedback to risk (pessimistic confirm on destructive/financial actions, optimistic rollback on reversible ones), prefer Baseline CSS over JS where equal, and build semantic keyboard-first forms (accessibility-linted, input preserved on validation error, double-submit guarded).
- **Make development and test builds white-box to agents:** Make every human action invocable by agents over the same observable state (human-agent parity). Expose the running app as text (inputs, state, events, logs, metrics, traces, continuous CPU/memory/GPU profiles; secrets and PII scrubbed at capture), record inputs, versions, and config for deterministic replay, and allow live setting changes except security, permission, and cost controls. Provide in-app overlays to draw, point, and annotate that send structured feedback to agents. Production surfaces stay authenticated.

## Quality Cleanup

- **Lay out logically first, then let names lead:** Define logical modules and their dependency rules before mirroring them physically, co-locating each module's code, tests, schemas, and config. Name folders and files so a reader can pick the right ones from the tree alone; when a task needs only part of a file, split it by reason to change.
- **Point instead of restating:** Link to the file or page that owns a fact rather than repeating it, and let a link checker catch dead references.
- **Minimize reader load:** Collapse single-caller wrappers, pass-throughs, and single-implementation adapters over stable dependencies, and shrink mutable state scope (`returns > locals > fields > module > globals`) so a reader can trace a value in seconds. Reuse the organization's existing code before writing; fix root mechanisms, not symptoms.
- **Follow repo comment policy and keep comments external-context-only:** Obey the repo's comment policy/linter first; otherwise comment only external context (constraints, verified quirks/limits, ADR/issue links, justified suppressions/`TODO(#issue)`) and public API docs.
- **Sequence verifiable units and cut dead code and unsolicited markdown:** Split refactors and migrations into small verifiable brackets (`failing test -> fix`, `subtraction -> reshape`, `baseline -> treatment`); prefer AST codemods over text replace. After verifying zero static, dynamic, reflection, config, or external consumers, delete dead code, commented-out blocks, zero-caller shims, unused exports/deps, and stale flags/bridges outright, and commit no unsolicited markdown notes or summaries into tracked paths.
