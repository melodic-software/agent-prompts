# DX, APIs, CLIs, and Documentation Vocabulary

Read when designing, building, or auditing public or internal APIs, SDKs or libraries, CLIs, developer workflows, diagnostics, or technical documentation.

Use these terms as precision conceptual hooks—apply only what solves a real constraint at the task's scale and criticality (never as a mandatory checklist). Adapt naturally to live context and existing wiring: on brownfield systems, align with existing design systems, architectures, and local ubiquitous-language glossaries by default (qualifying universal craft terms when they collide with local domain nouns), while still proactively challenging the status quo whenever aggregated evidence shows a materially better alternative outweighs migration cost; on greenfield work or approved migrations, apply proactively from first principles without inhibiting progress.

## Contents

- [API and Protocol Contracts](#api-and-protocol-contracts)
- [SDK, Library, and Type-Level Ergonomics](#sdk-library-and-type-level-ergonomics)
- [CLI Craft and Terminal Ergonomics](#cli-craft-and-terminal-ergonomics)
- [Developer Experience and Diagnostics](#developer-experience-and-diagnostics)
- [Technical Documentation and Knowledge Craft](#technical-documentation-and-knowledge-craft)

## API and Protocol Contracts

- **Resource and operation modeling:** Resource-oriented design (stable nouns plus standard CRUD methods vs. explicit custom action methods), hierarchical resource names, prefixed self-describing opaque IDs, resource expansion (preventing client N+1 round-trips), field masks and sparse fieldsets, partial update semantics (JSON Merge Patch RFC 7396 vs. JSON Patch RFC 6902 vs. explicit update masks), Long-Running Operations (asynchronous operation resources with polling or callback completion).
- **Pagination, concurrency, and resilience contracts:** Opaque keyset or cursor-based pagination (`page_size`/`page_token`, `starting_after`/`ending_before`) over offset drift, optimistic concurrency control (`ETag` and `If-Match`), wire-level idempotency keys (scoped TTL plus payload-mismatch rejection), explicit rate-limit transparency (`Retry-After` and quota headers), structured machine-readable error envelopes (Problem Details RFC 9457: `type`, `title`, `status`, `detail`, `instance`, stable error codes, and field-level violations).
- **Events, webhooks, and contract evolution:** Webhook security contracts (HMAC signature verification, timestamp replay tolerance, thin notification vs. snapshot payloads, delivery retry visibility), schema-first contracts (OpenAPI, protocol buffers, JSON Schema) and automated breaking-change diffing, versioning strategies (date-pinned account versions with compatibility transforms vs. major version segments), additive-only backward compatibility, explicit lifecycle headers (`Deprecation` RFC 9745, `Sunset` RFC 8594, `Link` `rel="successor-version"`).

## SDK, Library, and Type-Level Ergonomics

- **Type-driven correctness:** Parse-don't-validate (refining raw boundary inputs once into constrained domain types), making illegal states unrepresentable (algebraic data types and discriminated unions over loose boolean flags), typestate and phantom types (compile-time lifecycle and state-transition enforcement), explicit optionality and result types over magic sentinels.
- **Ergonomic interface craft:** Pit of Success, Principle of Least Astonishment (POLA), progressive disclosure in APIs (minimal 80% happy-path surface plus composable 20% escape hatches), orthogonality and composability over option-bag explosion, naming symmetry (`open`/`close`, `encode`/`decode`, `serialize`/`deserialize`), functional options or typed parameter objects, sensible zero-values and convention over configuration.
- **Public-surface discipline:** Hyrum's Law (every observable behavior becomes an implicit consumer contract), minimal stable public surface with strict encapsulation, Semantic Versioning (SemVer) discipline (breaking vs. behavioral vs. additive changes), minimal-dependency core and tree-shakeability, ergonomic pagination iterators, automatic safe retry and cancellation-token propagation.

## CLI Craft and Terminal Ergonomics

- **Human and machine parity:** Human-first default output vs. structured machine-readable output (`--json`, NDJSON/JSONL streaming), TTY detection (`isatty`) separating interactive UX from piped automation, strict stream separation (`stdout` exclusively for primary data; `stderr` for logs, progress, prompts, and errors).
- **Grammar, configuration, and exit codes:** POSIX/GNU flag conventions (self-documenting `--long` flags with `-s` aliases, `--` end-of-options sentinel, `-` stdin/stdout convention), deterministic configuration precedence (CLI flags > environment variables > project config > user config > defaults), standard exit-code semantics (`0` success, `1` runtime failure, `2` usage error, `128+N` termination signals), verb-noun subcommand consistency, discoverable `--help` with concrete examples, typo suggestions, and shell completions.
- **Safety and terminal hygiene:** Non-interactive and CI safety (never hang awaiting stdin; fail fast or require explicit `--yes`/`--force`), safe mutability (`--dry-run`, preview diffs, explicit confirmation on destructive actions), terminal environment standards (`NO_COLOR`, `FORCE_COLOR`, XDG Base Directory paths), suppressing spinners or pagers when non-TTY, graceful `SIGINT`/`SIGTERM` cancellation and partial-state cleanup.

## Developer Experience and Diagnostics

- **Actionable diagnostics:** Four-part developer error messages (what failed, exact source span or location, why it failed, concrete remediation command or fix), stable searchable error codes, fail-fast startup and configuration validation.
- **Feedback loops and workflows:** Time to First Hello World (TTFHW), Golden Path / paved road, inner-loop latency minimization, zero-config hermetic local bootstrap, reproducible build and dev environments, graceful deprecation lifecycles (runtime warnings, dual-read/dual-write windows, automated AST codemods, migration guides), DX measurement lenses (DevEx dimensions: feedback loops, cognitive load, flow state; SPACE framework).

## Technical Documentation and Knowledge Craft

- **Diátaxis four-quadrant separation:** Tutorials (learning-oriented guided study), How-To Guides (task-oriented practical steps), Reference (information-oriented precise lookup), and Explanation (understanding-oriented context and tradeoffs)—keeping quadrants unmixed so each document serves one reader need cleanly.
- **Docs-as-code and anti-rot hygiene:** Versioned, code-reviewed documentation living alongside source, single-source generated reference derived from types, schemas, or CLI metadata, executable and CI-verified examples (doctests and runnable snippets), Architecture Decision Records (ADRs: context, decision, alternatives, consequences), impact-first changelogs, and mechanical drift checks (dead-link, symbol-existence, and help-text parity validation).
