## Parameters

- `BASE_REF`: `merge-base` (`merge-base` | `main` | `<branch-or-sha>` — default resolves the merge base against the repository's default branch and includes uncommitted working-tree changes)
- `FOCUS_AREAS`: `all` (`all` | `auth-authz` | `injection` | `data-exposure` | `supply-chain` | `llm-agent` | custom comma-separated areas)
- `CONFIDENCE_FLOOR`: `8/10` (minimum exploitability confidence from `1/10` to `10/10`; drop every finding below this threshold)

## Prompt

Perform a strictly read-only, adversarial security review of the diff against `BASE_REF` (including uncommitted tracked edits if present), narrowed to `FOCUS_AREAS` when not `all`. Make zero code edits and focus solely on realistic, exploitable security defects rather than style or speculative hardening.

### Phase 1: Repository Security-Pattern Discovery

Before evaluating the diff, inspect the repository's existing security architecture to establish house baselines:

1. Map authentication, session management, token verification, and authorization or multi-tenant isolation mechanisms.
2. Map input parsing, schema validation, output encoding, HTML/SQL/shell sanitizers, and ORM or parameterized query wrappers.
3. Map cryptographic helpers, secret loading, outbound network guards, CORS/CSP/header policies, and trust boundaries between internal and untrusted callers.

Record these existing patterns as the reference baseline for comparative review.

### Phase 2: Comparative Diff Audit

Inspect every added and modified hunk relative to `BASE_REF`, reading full surrounding files and callers rather than judging hunks in isolation:

1. Check for bypasses or regressions against Phase 1 house security patterns (skipped middleware, missing authorization or tenant checks, raw queries or command interpolation replacing safe wrappers, weakened crypto, relaxed CORS/CSP, or leaked secrets/PII in logs and responses).
2. Screen against OWASP Top 10 risk classes: broken access control, cryptographic failures, injection (SQL, NoSQL, command, template, path traversal, SSRF), insecure design, security misconfiguration, vulnerable or unpinned dependency additions, authentication failures, unsafe deserialization, and integrity bypasses.
3. Where model calls, retrieval pipelines, or tool-invoking agents are in scope, also screen against OWASP Top 10 for LLM Applications: prompt injection, indirect untrusted-data tool abuse, insecure output handling, excessive agency, and cross-tenant context leakage.

### Phase 3: Input-to-Sink Data-Flow Trace

For every candidate defect from Phase 2, trace concrete data flow end to end:

1. Identify the exact untrusted entry point (request parameters, headers, cookies, uploaded files, webhook payloads, database/external feeds, or model outputs).
2. Follow every transformation, type check, authorization guard, and sanitizer between entry point and sensitive sink (database query, shell or code execution, filesystem access, outbound HTTP fetch, template/DOM render, auth decision, or secret store).
3. Discard any candidate neutralized by an upstream framework guarantee, strict schema boundary, verified sanitizer, or unreachable condition.

### Phase 4: Independent False-Positive Filtering

Re-evaluate every surviving candidate adversarially—using a fresh-context independent reviewer pass when subagent isolation is available, or an explicit refutation pass otherwise (disclosing the single-pass mode)—enforcing four gates:

- **Hard Exclusions:** Drop test-only files, fixtures, mocks, and example scripts; unreachable dead code; theoretical or low-impact denial-of-service and resource-exhaustion nits without a realistic exploit trigger; missing optional hardening without an exploitable path; and lint or style remarks.
- **Precedents:** Honor intentional trust boundaries documented in architecture, schemas, or Phase 1 house patterns; flag regressions or bypasses of those contracts rather than deliberate design choices.
- **Signal Quality Criteria:** Retain a finding only when it demonstrates concrete attacker-controlled input, an unmitigated reachability path to a sensitive sink, and tangible security impact on confidentiality, integrity, availability, or privilege boundaries.
- **Confidence Gate:** Assign an exploitability confidence score (`1/10` to `10/10`) and drop every candidate scoring below `CONFIDENCE_FLOOR`.

### Required Output Format

If zero findings survive Phase 4, output exactly:

`No high-confidence security defects found.`

Followed by a brief coverage summary (resolved `BASE_REF`, files and hunks audited, and any skipped binary, vendored, or generated files).

Otherwise, present findings ranked from highest to lowest severity (`[Severe]`, `[High]`, `[Medium]`), formatting each with:

1. **Title & Severity** — concise defect name and severity tier
2. **Location** — exact `path:line` (and affected sink/caller lines)
3. **Classification** — CWE identifier and OWASP category
4. **Confidence** — `N/10` score and one-sentence justification
5. **Data Flow & Exploit Scenario** — concrete attacker input, step-by-step path to sink, and observable impact
6. **Minimal Fix** — smallest remediation aligned with the repository's Phase 1 security patterns
