## Parameters

- `TARGET`: `<paste source text or file paths>` (source text pasted below, or explicit file paths to distill)
- `OUTPUT_MODE`: `read-only` (`read-only` | `apply`)

## Prompt

Distill and restructure `TARGET` into a concise, unambiguous, maximally dense artifact with zero semantic loss (under `read-only`, output the finished artifact directly without modifying files; under `apply`, update target file(s) in place or output directly for inline text):

- **Full fidelity:** Preserve every distinct requirement, invariant, and falsifiable test. Deduplicate overlaps across sections; explicitly flag contradictions instead of silently dropping intent.
- **Authoritative vocabulary (no coinages):** Ground terms in domain-expert standards, ubiquitous language, bounded contexts, and any available glossaries or vocabularies. Replace multi-word phrases with single authoritative terms whenever accuracy holds or sharpens, and use plain English where no standard term exists.
- **Lexical economy:** Audit every word and phrase. Strip filler, redundant doublets, cross-section echoes, and textbook definitions an experienced reader or agent already knows.
- **Coherent structure:** Flow logically top-to-bottom with unnumbered semantic headings (reserve numbers strictly for ordered steps or precedence). Give each section one reason to change and use short, scannable bullets.
- **Zero hardcoded specifics:** Strip brittle implementation details, vendor/tool names, hardcoded paths, length counts, and enumerated lists that belong in live org or repo conventions—state the principle and defer specifics to dynamic lookup. Keep any detail that only `TARGET` defines.
- **Dogfood & report:** Audit the finished text against these rules (and any rules inside the text itself) to eliminate ambiguity, assumptions, and duplication, then briefly list any reconciled tensions or discretionary choices.
