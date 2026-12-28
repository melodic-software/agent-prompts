# 3D Asset Interchange

## Runtime Geometry Roles

- Geometry roles (final-image render geometry vs. runtime LODs for draw cost vs. cheap viewport/layout editing stand-ins vs. physics collision proxies)
- Modular character (a figure built from separate parts, so outfits can be swapped)

## LOD Optimization

- Progressive LOD chain authoring (screen-size transition thresholds)
- Quadric Error Metrics / QEM automated mesh decimation with UV-seam preservation
- Pre-export vertex-cache, overdraw, and vertex-fetch triangle reordering
- Octahedral impostor baking (multi-angle billboard cards for distant assets)
- Crowd level of detail / LOD (full figures up close, filmed or rendered cards further out, and plain specks of color where nobody can make out a person)
- Draw-call and material-slot consolidation (texture atlasing and merge passes)

## Rig Binding Prep

- Max bone-influence capping per vertex (4-bone / 8-bone skinning budgets)
- Skin-weight normalization and stray-influence pruning
- T-pose vs. A-pose canonical bind-pose ergonomics

## Collision Proxies

- Simplified primitive and convex-hull collision proxies (compound hulls)
- Socket, muzzle, and attachment-point metadata empties

## Asset Interchange Publishing

- Automated asset validation gates (polycount, UV bounds, naming, scale)
- Publishing an asset (handing on the checked result of a task for the next step, kept apart from the working file; not the same as publishing a game)
- Revision vs. variant (an updated version serving the same use vs. an alternate form made for a different situation; not all teams separate the two terms)
- Non-destructive source-to-runtime export pipelines
- Authoring format vs. delivery format (keeps the data needed for further editing vs. leaves it out, so that the file is small and quick to load)
- KTX2-class supercompressed universal GPU texture packaging
- Content-addressed asset build caches keyed on source, recipe, and tool hashes
- Open runtime asset interchange (glTF 2.0 binary and PBR extensions)
- Layered scene-assembly interchange (OpenUSD composition arcs)
- Baked vertex-cache geometry interchange (Alembic point caches)
