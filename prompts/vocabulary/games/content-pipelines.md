# Content Pipelines

## Engine-Agnostic Architecture

- Intermediate representation / canonical schema (decoupled authoring format cooked to any target engine)
- Source-to-cooked asset conditioning pipeline (deterministic transform from raw source to runtime binary)
- Layered tool-to-engine adapter seam (isolating reusable authoring tools from engine-specific exporters)
- Production pipeline (each stage with its tool and the file it hands on; where two tools share no format, a converter is needed)
- Share-from-first-use tools (a tool another project could use is built in its shared home at once, with no trace of the project that needed it first)
- Lightweight vs. full production pipeline (a short chain of ready-made tools vs. the heavy chain built for hard work; simple jobs should not carry the heavy chain's cost)
- Declarative content schemas (typed versioned definitions enabling validation, diffing, and migration)
- Schema migration codemods (automated forward upgrades preserving content across format changes)

## Non-Destructive Composition

- Prefab / archetype inheritance (reusable composite templates propagating base edits automatically)
- Sparse overrides (storing only modified fields over a base template to keep diffs clean)
- Non-destructive layered composition (stacking department edits without mutating upstream sources)
- Reference vs. copy-on-write instancing (shared canonical assets with per-instance parameter overrides)
- Parametric templates (constraint-driven generators exposing safe tunable knobs over raw data)

## Authoring Surfaces

- Node-graph / dataflow authoring (visual directed graphs for shaders, behavior, dialogue, or generation)
- Table-driven / spreadsheet authoring (bulk editing stats, loot, dialogue, or balance in structured grids)
- Domain-specific authoring DSLs (human- and agent-readable text formats built for clean git diffs)
- Validation-on-save linters (immediate schema, budget, reference, and naming checks during editing)
- Dry-run diff preview (inspecting computed pipeline outputs before writing or publishing changes)
- Preview scene (a small scene of its own, only for looking at one thing, that never becomes part of the game)

## Incremental Builds

- Dependency-graph asset compiler (rebuilding only targets whose inputs or recipes changed)
- Content-addressed asset cache (keying cooked outputs by input, dependency, and tool hashes)
- Asset-manifest / registry indexing (stable logical IDs decoupled from fragile filesystem paths)
- Deterministic batch conditioning (reproducible headless CLI builds for CI and parallel workers)
- Asset dependency / orphan auditing (flagging broken references, cycles, and unreferenced bloat)

## Shortened Feedback Loops

- Standalone feature gym / test zoo (isolated micro-scene testing one mechanic or asset without booting the full game)
- Live-link authoring bridge (streaming edits from external authoring tools directly into a running viewport)
- Hot-reload asset swapping (reloading modified data, shaders, or scripts without restarting runtime state)
- Batch variant contact-sheet generator and generated alternatives (rendering parameter grids into discardable candidates tied to their inputs; preserve explicit human overrides when regenerating)
- Review target specification (identifying the exact revision, view, region or time span, and requested decision before asking for critique)
- Structured review-queue annotations vs. approval decisions (shared critique pins and notes across humans and agents vs. explicit human sign-off, never implied by generation or pins)
