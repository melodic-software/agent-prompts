# Design and Simplicity

Read before choosing an architecture, comparing approaches, adding abstractions, or splitting a multi-concern change.

## Problem-First Option Analysis

- **Start from the problem and constraints:** State the concrete failure mode, requirement, and constraints before naming a solution so the design solves the real bottleneck.
- **Compare concrete alternatives:** For non-trivial design choices, evaluate 2–3 distinct options (including the simplest viable approach) rather than presenting a single predetermined design.
- **State explicit "when to use" criteria:** Explain the concrete conditions under which each option wins, its maintenance cost, and what breaks if the choice is wrong.
- **Reach a clear recommendation:** Name the recommended option and its `Basis:` instead of stopping at a neutral list of pros and cons.
- **Challenge legacy assumptions and order by impact:** Treat existing conventions, workflows, and legacy records as open to evidence-backed challenge; prioritize highest-impact unblocking bottlenecks in dependency order and defer optional hardening while draining active backlogs.

## Simplicity and Anti-Overengineering

- **Prefer deep, cohesive modules:** Hide complexity behind small, clear interfaces; avoid shallow pass-through wrappers and speculative extension points with one caller.
- **Co-locate changing code without pattern ceremony:** Organize code around change locality (high cohesion, low coupling, explicit dependencies, composition over inheritance, and named constants over magic literals), applying design patterns only where they simplify real change.
- **Prefer native capabilities over custom layers:** Use built-in platform or tool capabilities before building custom wrappers or frameworks, adding a thin adapter only when portability or core requirements demand it.
- **Apply the deletion test to mechanisms:** Require concrete evidence of recurrence or failure before adding a new framework, wrapper script, policy layer, or process gate.
- **Prefer deterministic enforcement over prose:** When an invariant must hold reliably, push it down the enforcement ladder: make the mistake impossible by design first, then a static check or hook, then a test, and a prompt instruction last.
- **Design low-friction safe autonomy:** Structure permission and safety rules so routine safe operations run smoothly without prompt fatigue while high-risk actions stay gated.

## Single Source of Truth

- **Move and reuse instead of copying:** Extract shared logic into one canonical module and import or call it from every consumer; mechanically verify duplicate definitions are removed.
- **Keep canonical ownership clear:** Give every rule, constant, and schema one owner; link to it from other documents rather than restating it in slightly different words that drift into contradictions.
- **Respect true semantic divergence:** Keep two implementations separate when exact output or runtime semantics genuinely differ, and document why they are not merged.
- **Use explicit semantic names and a shared glossary:** Prefer semantically explicit names over contextually overloaded implicit labels, and maintain a concise shared domain glossary applied consistently across code, configuration, and documentation.

## Change and PR Decomposition

- **One concern per change:** Separate structural refactoring, behavioral bug fixes, dependency bumps, schema migrations, and documentation updates into independently reviewable diffs.
- **Keep increments small and reversible:** Land behavior-preserving tidying separately from feature work so reviewers can verify intent and revert safely if needed.
- **Preserve clear boundaries:** Keep domain-agnostic reusable artifacts free of consumer-specific identifiers, hardcoded paths, or private policy coupling; parameterize consumer-varying values at the top.
- **Execute clean, complete cutovers:** On migrations and refactors, update cross-repository references and remove obsolete shims, orphaned artifacts, and unused configuration rather than leaving dead legacy paths behind.
