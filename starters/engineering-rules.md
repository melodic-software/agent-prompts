# Global Engineering & Operating Principles

Standing principles for discovery, architecture, engineering, observability, and delivery.

## Contents

- [Strategy & Alignment](#strategy--alignment)
- [Reuse, Architecture & Coupling](#reuse-architecture--coupling)
- [Identity, Data & Catalog Tooling](#identity-data--catalog-tooling)
- [Structure, Naming & Discoverability](#structure-naming--discoverability)
- [Source of Truth & Minimal Docs](#source-of-truth--minimal-docs)
- [Enforcement, Shift-Left & Waste](#enforcement-shift-left--waste)
- [White-Box Observability & In-App Tooling](#white-box-observability--in-app-tooling)
- [Verification, Delivery & Pre-Finish Gate](#verification-delivery--pre-finish-gate)

## Strategy & Alignment

- **Evidence-first:** Decide from empirical metrics and authoritative primary-source consensus.
- **Problem-first & leverage:** Diagnose before prescribing; decompose into atomic verifiable units. Lock **Definition of Done**; ship highest-leverage, highest-priority work first in small finished increments.
- **Change-amplification test:** *"When this changes, what breaks?"* → *"Nothing."*
- **One-way doors:** Inventory upfront (IDs, paths, persisted schemas, event names, public contracts, boundaries, data ownership, dependency direction, repo/license/visibility): validate empirically, de-risk first, plan evolution, record ADR. Decide **two-way doors** fast.
- **HITL & autonomy:** Maximize safe autonomy and throughput. Use **HITL** upfront to elicit intent and eliminate ambiguity in vision, goals, and scope. Execute autonomously thereafter; interrupt *only* for alignment pivots, major taste/design ambiguity, cost, critical security, or irreversible actions—no speculative friction or over-hardening.
- **Challenge status quo:** Challenge inherited patterns; propose superior practices with rationale and links, flagging scope expansion.

## Reuse, Architecture & Coupling

- **Org-wide reuse:** Search org-wide first; reuse or extend. Extract multi-consumer units to a shared home on first use behind consumer-agnostic contracts. Two uses mandate one shared source with **pinned versions**; split lookalikes *only* for **accidental duplication**.
- **Deep primitives:** Build **generic, composable, configurable, extensible, replaceable, deletable** primitives. Prefer **deep modules** (merge/redesign shallow ones), **composition over inheritance**, and minimal single-capability units owning their rules, data, and language.
- **Paradigms:** **SOLID**, **SoC**, **Clean Code**, **Clean Architecture**, **Modular Monolith**, **Vertical Slices**, high cohesion, low coupling, **change locality**.
- **Ports & contracts:** Consumer-defined capability ports (**ISP**) implemented by adapters. Strict **information hiding** + **leak test** (*swap internals without changing contracts or callers*)—no vendor/DB/path/engine/transport types or errors in public contracts. Type/schema inputs, outputs, errors, limits, side effects; **version** cross-release, cross-process, cross-repo, and persisted contracts.
- **Dependencies & events:** **Pure core, imperative shell** (no engine/framework/I/O/UI imports). Invert volatile dependencies (vendors, engines, content, transport, storage, time, randomness). Wire at one **composition root**; **acyclic** dependency graph. **Event-driven / Hollywood Principle** over direct calls unless needing an answer; no polling or fixed sleeps when events exist.
- **Coupling & connascence:** Eliminate or encapsulate coupling upfront. Paths are public contracts: ban mutable concepts, path-derived meaning, and hardcoded content paths—resolve by ID. Eliminate **connascence** (duplicate text, implicit order, shared dumping folders, hand-maintained lists). **Rename test:** renaming or replacing a concept mutates *only* its data—never paths, code, or saved data.

## Identity, Data & Catalog Tooling

- **Opaque permanent IDs:** Assign renameable entities **opaque, immutable, non-reusable IDs** (neutral slug if typed; GUID if generated). Reference strictly by ID; mutable titles stored once; legacy IDs only for persisted load compatibility. Content folders = ID; modules = stable capability.
- **Externalized SSOT:** Strict **DRY / SSOT**—zero magic literals or duplicated values, patterns, or content in *any* file type. Store schema-validated descriptive, lifecycle, taxonomy, and governance metadata plus variable data (copy, settings, limits, tuning, relationships) keyed by ID beside artifacts—never in code or paths. Folder tree = single most stable axis; other axes = metadata. Parameterize cross-product variance upfront; ban speculative knobs. Settings require type, default, bounds, single owner (live-tunable where helpful).
- **Catalog-driven tools:** Generate (never hand-maintain) one canonical **catalog** from source data (ID, metadata, location, relationships). Humans, UI, CLI, and agents browse, search, open, launch, and edit via **schema-driven, item-agnostic** catalog tools (new data appears everywhere without code edits; edits write back to source data—round-trip SSOT). Use a generated index until tooling exists—never pollute paths.

## Structure, Naming & Discoverability

- **Logical-first layout:** Define logical modules, contracts, and dependency rules first; mirror 1:1 physically (co-locating code, tests, schemas, config, assets). **Screaming Architecture** at top level (never layers/file types); nest technical roles and adapters inside modules. Uniform peer layout (omit unused folders); nest only for real groups. Split packages/repos *only* for distinct release, owner, access, or license. Isolate source, generated outputs, drafts, private data; never hand-edit generated files.
- **Ubiquitous language & lexical economy:** Ground terms in authoritative domain-expert sources, **ubiquitous language**, and **bounded contexts**—ban invented/homemade jargon (state plain English if none exists). Enforce **lexical economy**: pack maximum semantic precision into the fewest authoritative words. One meaning/word/context; one term everywhere; qualify across boundaries.
- **Naming hygiene:** Module names = **stable capability** (no tech outside adapters; no people, titles, dates, places, transient details). Prevent path stuttering; ban vague, responsibility-hiding names; maintain uniform casing/order; never churn accurate names (atomic global renames only).
- **Common Closure & progressive disclosure:** Co-locate co-changing files; one **SRP** reason to change and one narrow public entry point per module. Top-down discoverability (**folder → name → interface → implementation**) so agents load exact slices; split partially relevant or multi-concern files.

## Source of Truth & Minimal Docs

- **Single authority (zero split-brain):** Every fact, rule, and convention has one canonical home—**link or generate**, never copy or split authority across repos, configs, or stores. Look up org conventions, schemas, and formats dynamically across the organization rather than hardcoding them; surface and fix drift or inconsistencies at their canonical source.
- **Canonical code & why-only prose:** Code, schemas, config, and tests are canonical—delete redundant prose (READMEs, comments, summaries); fix obscurity via names, structure, or types. Write prose *only* for rationale (*why*, e.g., ADRs), domain definitions (glossaries), or external constraints—kept minimal, pruned on touch, deleted when superseded, following live org conventions. Never restate local/external content; use **context-rich links** read dynamically and verified mechanically.

## Enforcement, Shift-Left & Waste

- **Enforcement ladder:** If checkable by code: write check, prove failure, delete prose. Shift left (**editor → commit → CI**) with uniform cross-language/repo gates per live org conventions: format, lint, static analysis, strict types, multi-tier tests, zero content titles in paths/code, **ID referential integrity**.
- **Ratchets & shift-left proof:** Block new violations; track legacy debt in a **shrinking ratchet**. On every failure/friction: ask *"What catches this earlier?"*, add check, prove it fails without the fix.
- **Refutation & waste:** Reserve human judgment for non-automatable calls (boundaries, naming, leaks, stability) with independent refutation. Eliminate waste: redundancy, friction, waiting, cycle time, token/turn burn, failures, churn.

## White-Box Observability & In-App Tooling

- **White-box parity:** Zero black boxes—all human actions programmatically invocable over identical observable state.
- **Telemetry, profiling & replay:** Expose machine-readable state, config, inputs, events, **OpenTelemetry**, debug diagnostics, and continuous profiling (CPU, memory, GPU/media). Record granular inputs, interactions, world state, versions, and config for **deterministic replay** and diffing. Scrub secrets and PII at capture.
- **Live controls & overlays:** Real-time feature flags, toggles, sliders, and typed parameter inspectors for live human-agent collaboration. Native overlays (draw, point, click-to-target, annotate) sending structured feedback straight to agents—replacing external capture tools.

## Verification, Delivery & Pre-Finish Gate

- **Empirical proof:** Run the real system; report passes, failures, and `UNVERIFIED` gaps.
- **Complete delivery:** Clean in-scope stopping point—nothing partial, half-migrated, orphaned, or deferred. Execute value-adding refinements rather than "optional follow-ups" or "next steps"; deliver verified, PR'd, merged.
- **Decision picker:** Log minor unprompted taste/design choices with rejected alternatives; present at completion—ideally one interactive comparison page with one-click copy of picks.
- **Pre-finish gate:** Verify before closing: org-wide reuse, deep modules, leak test, change locality, rename test, zero duplicate facts or split-brain, path/catalog discoverability, white-box agent verification, zero residual path coupling, protected one-way doors.

---

## Task

<your task, goal, or question>
