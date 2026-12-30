# 3D Asset Interchange

## Runtime Geometry Roles

- Geometry roles (final-image render geometry vs. runtime LODs for draw cost vs. cheap viewport/layout editing stand-ins vs. physics collision proxies)
- Modular character (a figure built from separate parts, so outfits can be swapped)
- Crowd variety (a few bodies, outfits, and colors mixed at random make many different figures; vary heads and upper bodies first, where people look)

## LOD Optimization

- LOD0 / base LOD (in games, the most detailed version of a model, shown up close; higher numbers mean simpler versions, so a higher LOD is not a better one)
- Screen coverage / screen size (the share of the picture a thing fills; find its largest value and the output resolution before deciding how much detail to build)
- Progressive LOD chain authoring (screen-size transition thresholds)
- Quadric Error Metrics / QEM automated mesh decimation with UV-seam preservation
- Pre-export vertex-cache, overdraw, and vertex-fetch triangle reordering
- Octahedral impostor baking (multi-angle billboard cards for distant assets)
- Crowd level of detail / LOD (full figures up close, filmed or rendered cards further out, and plain specks of color where nobody can make out a person)
- Draw-call and material-slot consolidation (texture atlasing and merge passes)

## Rig Binding Prep

- Max bone-influence capping per vertex (4-bone / 8-bone skinning budgets)
- Skin-weight normalization and stray-influence pruning
- Soft-to-rigid falloff (skin movement fades out before it meets armor or a shell, so its edge moves with the hard part; an abrupt change opens gaps or cuts through)
- T-pose vs. A-pose canonical bind-pose ergonomics
- Range-of-motion test / ROM sequence (a rig moves each joint to its limits to expose badly bending skin or clothes; an actor does the same to calibrate motion capture)
- Blendshape interference (shapes overlap, so moving one slider spoils the effect of another; resculpt to cut the overlap, or adjust to compensate)

## Collision Proxies

- Collider / collision proxy (the hidden shape physics uses for an object, often simple boxes or convex hulls joined together; one hull fills hollows, as under a table)
- Socket, muzzle, and attachment-point metadata empties

## Asset Interchange Publishing

- Automated asset validation gates (polycount, UV bounds, naming, scale)
- Publishing an asset (handing on the checked result of a task for the next step, kept apart from the working file; not the same as publishing a game)
- Revision vs. variant (an updated version serving the same use vs. an alternate form made for a different situation; not all teams separate the two terms)
- Non-destructive source-to-runtime export pipelines
- Authoring format vs. delivery format (keeps the data needed for further editing vs. leaves it out, so that the file is small and quick to load)
- Lossy conversion (the new format drops whatever it cannot hold, such as page margins or texture coordinates; list the losses first and keep the original)
- KTX2-class supercompressed universal GPU texture packaging
- Content-addressed asset build caches keyed on source, recipe, and tool hashes
- Open runtime asset interchange (glTF 2.0 binary and PBR extensions)
- Layered scene-assembly interchange (OpenUSD composition arcs)
- Geometry cache / point cache (each frame's finished shape, saved for fast replay, even in other programs, as in Alembic; holds no rig or simulation, so keep the source)
- Baking a simulation to keyframes (run physics until one result looks right, then record it as editable keys; it replays the same every time but no longer reacts)
