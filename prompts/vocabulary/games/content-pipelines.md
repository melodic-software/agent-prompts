# Content Pipelines

## Engine-Agnostic Architecture

- Intermediate representation / canonical schema (decoupled authoring format cooked to any target engine)
- Source-to-cooked asset conditioning pipeline (deterministic transform from raw source to runtime binary)
- Layered tool-to-engine adapter seam (isolating reusable authoring tools from engine-specific exporters)
- Plug-in vs. standalone tool (runs inside a host program people already use and cannot work without it vs. runs by itself, as one more program to open)
- Production pipeline (each stage with its tool and the file it hands on; where two tools share no format, a converter is needed)
- Glue code (code that only joins tools not built to work together; a lot of it ties you to their quirks, so put the tools behind one common interface)
- Round trip / round-tripping (a file goes to another tool and comes back; each crossing takes time and can lose data, so test one asset there and back first)
- Share-from-first-use tools (a tool another project could use is built in its shared home at once, with no trace of the project that needed it first)
- Lightweight vs. full production pipeline (a short chain of ready-made tools vs. the heavy chain built for hard work; simple jobs should not carry the heavy chain's cost)
- Bespoke / one-off vs. reusable (made for one use vs. built to serve many; how widely it will be used decides how robust to make it and how much time to spend)
- Productization (making an in-house tool fit to sell or share: easy install, sound defaults, tests, instructions; by one estimate this triples the work)
- Declarative content schemas (typed versioned definitions enabling validation, diffing, and migration)
- Schema migration codemods (automated forward upgrades preserving content across format changes)

## Non-Destructive Composition

- Prefab / archetype inheritance (reusable composite templates propagating base edits automatically)
- Sparse overrides (storing only modified fields over a base template keeps diffs clean, but later base edits never reach an overridden field)
- Non-destructive layered composition (stacking department edits without mutating upstream sources)
- Per-feature data layer (all data changes of one feature are kept as one set of overrides, switched on as a unit; report two layers that change one field)
- Baked in / burned in vs. editable (merged for good into the picture or file, such as light or captions, vs. kept separate; save the separate parts before merging)
- Reference vs. copy-on-write instancing (shared canonical assets with per-instance parameter overrides)
- Procedural workflow (a saved chain of steps makes the result, so changing an early step or swapping the input redoes the rest; need not involve chance)
- Parametric templates (constraint-driven generators exposing safe tunable knobs over raw data)

## Authoring Surfaces

- Node graph / node-based editor (boxes are steps and wires pass results on; for shaders, effects, dialogue, or generated content; for game logic, called visual scripting)
- Table-driven / spreadsheet authoring (bulk editing stats, loot, dialogue, or balance in structured grids; name one master copy and import it by script)
- Data table vs. data asset (rows of one shape, easy to compare and edit in bulk, vs. one file per item, so two people can edit two items at the same time)
- Domain-specific authoring DSLs (human- and agent-readable text formats built for clean git diffs)
- Validation-on-save linters (immediate schema, budget, reference, and naming checks during editing)
- Dry-run diff preview (inspecting computed pipeline outputs before writing or publishing changes)
- Preview scene (a small scene of its own, only for looking at one thing, that never becomes part of the game)

## Incremental Builds

- Dependency-graph asset compiler (rebuilding only targets whose inputs or recipes changed)
- Content-addressed asset cache (keying cooked outputs by input, dependency, and tool hashes)
- Asset-manifest / registry indexing (stable logical IDs decoupled from fragile filesystem paths)
- Content redirect (an old name points to its successor, so saves, levels, and mods still find a renamed item; never give an old identifier to a new item)
- Deterministic batch conditioning (reproducible headless CLI builds for CI and parallel workers)
- Render farm (many computers each render different frames of one job; every one needs access to all input files, and only the failed frames are rerun)
- Render time per frame (multiply it by the frame count and divide by the number of machines to estimate the wait; test frames from across the whole shot)
- Asset dependency / orphan auditing (flagging broken references, cycles, and unreferenced bloat)
- Asset audit test / data validation (rules for references, names, and budgets, run over the whole project by the build server, not only on a file being saved)

## Shortened Feedback Loops

- Standalone feature gym / feature test room (a small level for trying one system, such as combat, without the full game; put each tool and foe in reach, plus a reset)
- Test zoo / asset zoo (all assets of a kind side by side, with a scale figure and several lights; generate it by script to keep it current; names vary)
- Museum level (working examples of one system, right and wrong uses, with short notes, so that a newcomer can use it without asking its author)
- Live-link authoring bridge (streaming edits from external authoring tools directly into a running viewport)
- Hot-reload asset swapping (reloading modified data, shaders, or scripts without restarting runtime state)
- Batch variant contact-sheet generator and generated alternatives (rendering parameter grids into discardable candidates tied to their inputs; preserve explicit human overrides when regenerating)
- Review target specification (identifying the exact revision, view, region or time span, and requested decision before asking for critique)
- Structured review-queue annotations vs. approval decisions (shared critique pins and notes across humans and agents vs. explicit human sign-off, never implied by generation or pins)
