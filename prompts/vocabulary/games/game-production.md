# Game Production

## Milestones, Prototyping, and Budgets

- Paper prototype and tabletop rules validation
- Toy / feel prototype (core 30-second verb sandbox)
- Prototype quarantine (strictly isolating throwaway exploration code from production architecture to prevent technical debt)
- Prototype, two meanings (an early trial that shows whether the game should be made at all, with code that may be thrown away, vs., in one European funding program, any first playable, vertical slice, alpha, or demo)
- Greybox / blockout playability milestone
- First-playable (end-to-end core loop proof; some mean one area in which all parts work together but are not yet polished, others the first levels good enough to sell)
- Pre-production greenlight gate (formal proof of fun, art target, technical feasibility, and scope before scaling full production)
- Vertical slice (ship-quality representative cross-section)
- Vertical-slice end-to-end pipeline proof (validating asset authoring, build automation, and runtime budgets through every department)
- Horizontal slice (full-breadth structural skeleton)
- Feature-complete / content-complete Alpha milestone (for some studios every feature is in and the end can be reached; one European funding program calls an early, incomplete, and probably unstable version alpha; write down which one is meant)
- Polish, optimization, and bug-bar Beta milestone
- Closing gate (one studio's name for a last phase before release that allows repairs and polish but no new content or features)
- Release candidate (RC) and Gold Master (GM) submission
- Cross-discipline runtime budgets (frame time, VRAM, RAM, disk, audio)
- Scope triage, cut-lists, and kill-criteria gates
- Asset-pipeline validation and build-size regression alarms
- Living design-pillars document (cross-team decision filter)
- Cross-discipline department handoffs and feature pods (co-locating design, art, audio, and engineering around playable vertical features)
- Toolmaking-alongside-game-making (budgeting continuous authoring-pipeline and live-tuning investment in lockstep with content production)
- Shared modular core vs. title-specific Rule-of-Three governance (promoting game code into shared libraries only after three proven cross-title uses)
- AAA, AA, and indie (loose industry labels that go by budget and team size; indie also means independent of a large parent company)
- Game developer vs. game publisher (makes the game vs. pays for it, checks its progress, and brings it to market)
- Game producer vs. creative director (runs schedule, teams, and milestones vs. shapes the idea of the game; duties and titles vary by studio)
- Technical artist (the bridge between artists and programmers, who makes art work inside the game's limits)

## Playtesting and Player Research

- Blind first-time user playtesting (zero-hint observation)
- Moderated think-aloud playtest sessions
- Single-exposure fresh-tester pools (first-impression validation)
- Longitudinal multi-session retention playtests
- Focused combat, economy, and difficulty tuning sessions
- Privacy-safe opt-in telemetry event instrumentation
- Telemetry vs. game metric (raw data sent from afar, such as every shot fired, vs. a measure worked out from it, such as the hit rate)
- Spatial death, navigation, and stuck-point heatmaps
- Onboarding funnel drop-off and tutorial completion curves
- Session-length histograms and abandonment clustering
- Structured survey vs. behavioral telemetry triangulation
- Accessibility playtesting with disabled players
- Closed technical alpha and public load-test betas
- Playtest-issue severity triaging and rapid iteration cycles
- Continuous playtesting cadence and symptom-vs.-prescription triage (weekly player observation diagnosing root UX symptoms over literal player fixes)

## Quality Assurance, Soak Testing, and Certification

- 24-hour stability and memory-leak soak testing
- Headless bot fuzzing and automated traversal sweeps
- Deterministic replay capture for bug reproduction
- Crash minidumps, symbol servers, and automated stack bucketing
- Save-file backward-compatibility and schema-migration QA
- Corrupt-save, power-loss, and mid-write recovery testing
- Suspend-resume, sleep-wake, and controller-disconnect stress checks
- Frame-pacing, shader-stutter, and cold-boot hitch profiling
- Platform certification and technical-requirements compliance (the console maker's own test before release)
- Platform cert edge cases (license revocation, storage-full / sign-out save)
- Platform cert runtime gates (suspend-resume timeouts, UGC blocklists)
- Age-rating content review and regional compliance audits
- Localization, font-fallback, and RTL / CJK truncation QA
- Accessibility-compliance verification passes
- Release bug-bar sign-off (zero ship-blocker or data-loss defects)

## Store Release and Credits

- Demo vs. playtest build (a small free part that helps people decide to buy vs. a separate version for testers that collects findings)
- Soft launch (release in a few regions first, measured against goals set beforehand, to decide whether the game goes worldwide)
- Store capsule (the cover picture of a game in a store, made in several fixed sizes)
- Credits policy (written rules for who is named and in which role, covering everyone who worked on the game, contractors included)
- AI-content disclosure (telling the store which content AI made before release and which it makes while the game runs)

## Live Operations, Modding, and Preservation

- Data-driven hotfixes vs. binary client patches
- Binary delta and chunked CDN patch distribution
- Remote tunable balance tables and cohort experiments
- Server-side kill switches and remote feature-flag rollbacks
- Rolling fleet deploys and version-skew compatibility windows
- Shard and realm merge atomicity with conflict resolution
- Matchmaker queue liquidity and backfill thresholds
- Canary rollouts and automated crash-rate rollback triggers
- Incident postmortems, player compensation, and clear patch notes
- Live-service seasonal cadence vs. major update, with sustainable content buffers (new things at a regular pace, made with systems the game already has, vs. a rarer change that brings new or expanded systems)
- Telemetry-informed balance tuning and A/B guardrail validation
- Public test realms (PTR) and experimental opt-in branches
- Sandboxed modding APIs and deterministic mod-load ordering
- User-generated content (UGC) moderation and asset validation
- Offline-mode resilience and local-save portability
- Dedicated-server binary release for community hosting
- End-of-life (EOL) sunset planning and archival preservation
