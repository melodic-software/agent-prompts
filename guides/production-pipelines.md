# Production Pipelines

This guide gives the order of work for making things: film and television, games, software, graphics, and physical objects. Each entry lists the steps of one established pipeline and what each step must deliver or prove. Compositing, changing a filmed performance and finishing are in [Post-Production Pipelines](post-production-pipelines.md). Use both to brief an agent or a team, to find a missing step, or to see what must be repeated after a change. For what happens at each stage of a whole product, see [Product Lifecycle](product-lifecycle.md). For how to investigate, decide and test, see [Problem Solving](problem-solving.md). For running agent sessions, see [Working with AI](working-with-ai.md).

## Contents

- [Key Terms](#key-terms)
- [Pipeline Principles](#pipeline-principles)
- [Pipeline Families](#pipeline-families)
- [End-to-End Production](#end-to-end-production): [Visual Effects Shot](#visual-effects-shot), [Computer-Animated Production](#computer-animated-production), [2D Animation Production](#2d-animation-production), [Visual Effects Editorial](#visual-effects-editorial), [Real-Time Cinematic](#real-time-cinematic)
- [Capture](#capture): [Photogrammetry](#photogrammetry), [Maquette Scanning](#maquette-scanning), [Gaussian Splatting](#gaussian-splatting), [Volumetric Capture](#volumetric-capture), [Motion Capture](#motion-capture), [Performance Capture](#performance-capture), [On-Set Lighting Reference](#on-set-lighting-reference), [Ingest](#ingest)
- [Asset Creation](#asset-creation): [3D Asset Production](#3d-asset-production), [Character Rigging](#character-rigging), [Look Development](#look-development), [Handmade Element Digitizing](#handmade-element-digitizing), [Procedural Modeling](#procedural-modeling), [Asset Interchange](#asset-interchange)
- [Environment Creation](#environment-creation): [Environment Blockout to Final](#environment-blockout-to-final), [Modular Environment Kit](#modular-environment-kit), [Procedural Environment](#procedural-environment), [Virtual Reconstruction](#virtual-reconstruction), [Camera Projection](#camera-projection), [Worldbuilding](#worldbuilding)
- [Animation](#animation): [Keyframe Animation](#keyframe-animation), [Animation to a Locked Track](#animation-to-a-locked-track), [Motion Retargeting](#motion-retargeting), [Rotomation](#rotomation), [Paired Animation](#paired-animation), [Procedural Character Animation](#procedural-character-animation), [Virtual Camera](#virtual-camera)
- [Simulation](#simulation): [Coarse-to-Fine Simulation](#coarse-to-fine-simulation), [Destruction Simulation](#destruction-simulation), [Fire Simulation](#fire-simulation), [Water Simulation](#water-simulation), [Character Effects](#character-effects), [Crowd Simulation](#crowd-simulation), [Simulation Study](#simulation-study)
- [Photography](#photography): [Plate Photography](#plate-photography), [Motion Control Photography](#motion-control-photography), [Practical Effects](#practical-effects), [LED In-Camera Visual Effects](#led-in-camera-visual-effects), [In-Camera Compositing](#in-camera-compositing), [Miniature Photography](#miniature-photography), [Slit-Scan Photography](#slit-scan-photography), [Stop Motion Animation](#stop-motion-animation), [Matching Existing Footage](#matching-existing-footage)
- [Generative Media](#generative-media): [Structure-Guided Generation](#structure-guided-generation), [Video Stylization](#video-stylization), [Long-Form Generated Video](#long-form-generated-video), [Image Inpainting](#image-inpainting), [Generative Model Fine-Tuning](#generative-model-fine-tuning), [Image-to-3D Generation](#image-to-3d-generation), [Acceptance Checks for Generated Assets](#acceptance-checks-for-generated-assets)
- [Physical Fabrication](#physical-fabrication): [Prosthetic Fabrication](#prosthetic-fabrication), [Mold Casting](#mold-casting), [Multipart Fabrication](#multipart-fabrication)
- [Software Engineering](#software-engineering): [Productization](#productization), [Continuous Delivery](#continuous-delivery), [Machine Learning Model Development](#machine-learning-model-development), [Event-Driven Automation](#event-driven-automation), [Batch Processing](#batch-processing)
- Continued in [Post-Production Pipelines](post-production-pipelines.md): Compositing, Performance Replacement and Finishing

## Key Terms

| Term | Meaning | Example |
| --- | --- | --- |
| **Process** | Related activities that turn inputs into an intended result | Quality control |
| **Workflow** | The route that tasks, files and information take from one participant to the next, under set rules | A shot goes from artist to supervisor to client for approval |
| **Pipeline** | A chain of production stages in which each stage passes its output to the next | Model, rig, animate, light, composite |
| **Toolchain** | The linked programs that do the work, where the output of one is the input of the next | Sculpting program, texture painter, game engine |
| **Technique** | A systematic way to perform one activity | Chroma keying |

A process states what must be achieved, a workflow states who acts next, a pipeline states what is made in which order, and a toolchain states with which programs. A technique does the work inside one step. The terms overlap in daily use, so define them at the start of a project.

In software delivery, "pipeline" has a narrower meaning: automated jobs that build, test and release code after each change. See [Continuous Delivery](#continuous-delivery).

For other specialist words, such as matte, plate or grade, see the [vocabulary lists](../prompts/vocabulary/README.md).

Production pipelines are rarely strictly serial. Stages overlap, branch and loop back; the numbered order shows what depends on what.

## Pipeline Principles

Two methods from [Problem Solving](problem-solving.md) apply to every pipeline: stepwise refinement, which approves the coarse version before the fine one, and most constrained variable, which starts from what cannot change. The rest are specific to pipelines.

- **Rights clearance:** Settle consent, likeness, data, location and license rights before recording, training or building. Any pipeline that copies or alters a real person starts with consent, whichever family it belongs to.
- **Round-trip test:** Before production starts, send one small, representative sample through every tool and back. Compare it with the original for scale, color, timing and loss.
- **Handoff:** Give every handoff one responsible person and one agreed file. Agree on names, units, frame rate, color space and version before work begins.
- **Placeholder assets:** Let later stages start with stand-ins of the right size, name and format. Replace them without changing the layout, and set a date after which the design is frozen.
- **Quality gate:** Test each output against a written acceptance criterion before the next stage uses it. Judge the assembled result as well, because good parts can make a poor whole.
- **Single source of truth:** Hold one editable master and derive every export from it by script. Correct the master, never the copy.
- **Nondestructive editing:** Preserve the original. Keep changes on separate layers, passes or parameters, so that each can be adjusted or removed alone.
- **Dependency graph:** Record which stage depends on which. After a change, rebuild every later stage that uses it, and nothing else.
- **Secondary motion:** Approve the main motion first and let it drive cloth, debris, spray and dust. Secondary detail never sets the main timing.
- **Caching:** Store the approved result of an expensive step together with its settings, seed and software version. Change the look from the cache instead of computing the step again.
- **Degradation last:** Track, paint and combine on clean, high-quality material. Apply grain, compression, damage and the dark or worn look once, to the finished whole.
- **Pipeline automation:** Script imports, exports, naming and checks once the manual route works. Leave taste and approval to people.

## Pipeline Families

Each pipeline belongs to exactly one family, chosen by the last thing that it hands over.

| Family | Hands over |
| --- | --- |
| [End-to-End Production](#end-to-end-production) | A finished shot, sequence, film or cinematic, from brief to master |
| [Capture](#capture) | A verified digital record of something real: shape, motion, light or performance |
| [Asset Creation](#asset-creation) | One reusable model, rig, material or element |
| [Environment Creation](#environment-creation) | A place, or the facts that define it |
| [Animation](#animation) | Movement of a character, object or camera, authored or adapted |
| [Simulation](#simulation) | Movement or behavior computed from rules |
| [Photography](#photography) | New pictures recorded by a real camera |
| [Compositing](post-production-pipelines.md#compositing) | One picture joined from several sources, or a part prepared for it |
| [Performance Replacement](post-production-pipelines.md#performance-replacement) | A real person whose face, body, age or speech has been changed |
| [Finishing](post-production-pipelines.md#finishing) | A complete picture or soundtrack with its final quality and look |
| [Generative Media](#generative-media) | Pictures, video or models made directly by a generative model |
| [Physical Fabrication](#physical-fabrication) | A physical object |
| [Software Engineering](#software-engineering) | A software product, a service or a job that runs without supervision |

Settle border cases in this order:

1. If a real person's face, body, age or speech is changed, use Performance Replacement, whatever the method.
2. If a generative model makes the delivered picture or model directly, use Generative Media. If its output is only reference, or a source for later work, follow the final output.
3. Otherwise, ignore intermediate outputs and use the family of the final one. A miniature shoot that ends in a filmed plate is Photography; a miniature sold as an object is Physical Fabrication.

## End-to-End Production

### Visual Effects Shot

**Use for:** a filmed shot that needs digital elements, in film, television or advertising.

1. Break the brief into shots; record a method, an owner and a handoff file for each.
2. Agree on light, scale and camera; shoot the plates (the footage that digital elements will join), clean plates (the same view without the subject), and lens and lighting reference.
3. Matchmove: recover the path and lens of the camera from the footage at real-world scale, and track any moving bodies; check by overlaying simple geometry on the plate.
4. Build, texture and rig the assets at the same scale; start before the shoot where the design is approved.
5. Animate; approve the motion before adding surface detail.
6. Simulate creature, fluid and debris motion from the approved animation; cache each result.
7. Light to match the plate; render in passes.
8. Composite; judge the shot in the cut, not alone.
9. Deliver in the agreed format; archive the sources.

**Watch for:** an impressive simulation or model is not a finished shot. When teams work in parallel, one person owns the joined picture.

### Computer-Animated Production

**Use for:** an animated film, series, trailer or game cinematic built entirely in 3D.

1. Turn the script into storyboards and a shot list.
2. Cut the boards to temporary (scratch) dialogue; approve this story reel, also called an animatic; then record the final voices.
3. Lay out each shot with placeholder characters, placeholder sets and real cameras; approve composition and staging.
4. Build and rig the final assets while layout proceeds; swap them in for the placeholders.
5. Animate the performances inside the approved layout.
6. Simulate hair, cloth and effects from the approved animation.
7. Light and render in passes.
8. Composite; assemble and grade the film as in [Digital Intermediate](post-production-pipelines.md#digital-intermediate).
9. Mix the sound and export the masters.

**Watch for:** the raw render is not the final image; reserve time for compositing and grading.

### 2D Animation Production

**Use for:** hand-drawn series, explainer films, game sprites, and hybrids that place drawn characters in 3D scenery.

1. Storyboard the action; cut the boards to recorded dialogue as an animatic.
2. Mark dialogue, sound and action frame by frame on an exposure sheet.
3. Lay out each scene; paint each static background once.
4. Draw rough key poses; trace a simple 3D model or filmed reference where perspective is hard.
5. Approve the motion as a pencil test, a quick playback of the rough drawings.
6. Clean up the key drawings; draw the in-betweens; test again.
7. Fill flat color on layers separate from the lines; add shadows and effects.
8. Composite drawings, backgrounds and any 3D elements; unite them with shared light, glow and blur.
9. Check every frame for missing color and layer errors; export.

### Visual Effects Editorial

**Use for:** effects-heavy sequences where the edit decides what gets built; also trailers, documentaries and game cinematics.

1. Shoot or build the sequence with plain stand-ins.
2. Cut the whole sequence from the raw material.
3. Choose frames from the cut; draw the invented elements and their key poses over them.
4. Place temporary composites in the cut as postvisualization (postvis); approve which shots survive.
5. Turn over each surviving shot as its own work file with its frame range, spare frames at both ends (handles) and references.
6. Finish each shot; return every version to the cut.
7. Recut around the new timing; reissue changed frame ranges until the sequence works.
8. Lock the picture; conform the cut, that is, rebuild it from the full-quality finals.

**Watch for:** work built before the edit is approved is the first to be thrown away.

### Real-Time Cinematic

**Use for:** films, game cutscenes, previsualization and live events rendered in a game engine.

1. Build assets in authoring programs; import them through one scripted, validated route.
2. Block the scene and cameras in the engine; approve the staging.
3. Animate, or import approved motion.
4. Light in the engine that will render the result.
5. Profile against the target frame rate if the scene must play live.
6. Play the scene live, or render frames at higher quality settings.
7. Edit, grade and mix the result.

**Watch for:** manual work collecting at the import step; automate it first.

## Capture

### Photogrammetry

**Use for:** turning a real object, person or place into a textured mesh; also surveying, heritage records and product visualization.

1. Light the subject flat and evenly; include a scale bar and a color chart.
2. Photograph the subject from low, middle and high positions with strong overlap; add passes around complex areas.
3. Match features between photographs and solve the camera positions (structure from motion); inspect the sparse point cloud.
4. Compute the dense point cloud by multi-view stereo; remove stray points.
5. Build the mesh; clean and simplify it; set its real scale.
6. Project the photographs onto the mesh as texture.
7. Remove the light still baked into the texture (delighting); author the roughness and reflection maps.
8. Render the asset under recorded light; compare it with a reference photograph.

**Watch for:** shiny, transparent, featureless or moving surfaces defeat feature matching.

### Maquette Scanning

**Use for:** moving a sculpted design, prototype or prop into 3D without losing the hand of its maker.

1. Sculpt the design as a physical model, large enough for the precision of the digitizer.
2. Review it from every side under light; approve it.
3. Digitize its shape by scanning, or by touching the crossings of a grid drawn on the surface with a tracked stylus.
4. Join the points into a mesh; reduce a dense scan to the points that the model needs.
5. Rig and animate the digital model.
6. Keep the physical model as a lighting reference for the shoot.

**Source:** [Digitizing clay sculpts for computer animation](https://beforesandafters.com/2019/11/06/some-of-your-favorite-cg-toy-story-characters-actually-began-as-clay-sculpts/), [From scanned maquette to digital character](https://beforesandafters.com/2021/08/17/stuffie-to-stuntie-to-cgi/)

### Gaussian Splatting

**Use for:** photographic 3D views of a real place or an expensive digital scene; also virtual tours and real-time backdrops.

1. Record sharp, overlapping images at constant exposure, or render views from all around a digital scene.
2. Solve the camera positions and a sparse point cloud; reject a broken solve before training.
3. Optimize the splats, which are soft-edged colored blobs, until they reproduce the input images.
4. Compare the result with images held back from training.
5. Remove floaters (stray splats); crop and compress the splats.
6. Align the splats with the tracked camera or the game world; repeat copies end to end to extend a corridor or street.

**Watch for:** the recorded light is baked in, and the basic method assumes a static scene.

### Volumetric Capture

**Use for:** free-viewpoint replay, immersive video, sports analysis and bullet time, in which the view circles a frozen or slowed moment.

1. Surround the subject with synchronized cameras; calibrate them together.
2. Record the action; trigger the cameras together or in sequence as the effect requires.
3. Separate the subject from the background in every view.
4. Reconstruct every frame as a mesh, point cloud or splats.
5. Track the reconstruction through time where stable, compressible geometry is needed; build the textures.
6. Choose the moment and the camera path.
7. Relight or grade the result; align it with the tracked shot or the 3D scene.

**Watch for:** reconstruction is slow and the files are large; process a short test before booking the shoot.

### Motion Capture

**Use for:** recording body, prop or object movement for animation, games, sports science or robotics.

1. Choose optical, inertial or markerless capture; use at least two fixed views for ordinary video.
2. Calibrate the capture volume; repeat the calibration whenever a sensor moves.
3. Lay out stand-in sets and tracked props at the positions and sizes of the digital ones.
4. Record a range-of-motion take, then the performance.
5. Reconstruct and label the data; send doubtful matches to a person.
6. Repair gaps, swaps and noise.
7. Solve the cleaned data onto the performer's skeleton, or onto a model of the recorded object.
8. Check the solve for sliding contacts, pops and limbs through the floor.
9. Export the approved take with its name, frame rate and scale.

**Watch for:** fingers and faces often need separate capture or hand animation.

### Performance Capture

**Use for:** recording body, face and voice as one performance for a digital character, live presenter or game role.

1. Obtain informed consent for the scan, the recording and every use of the digital double.
2. Rehearse with a stand-in who knows the movement; approve pacing and staging.
3. Scan the performer; build a digital double and a face rig with a small set of meaningful controls.
4. Synchronize body suit, head-mounted camera and voice to one timecode.
5. Record the performance; monitor the live character through a tracked camera; select takes on performance.
6. Solve the body and the face separately; keep every stage open to inspection.
7. Test the solve on the performer's own digital double against the footage.
8. Retarget to the final character; have animators polish it.
9. Place the final cameras, unless they were fixed during capture.

**Watch for:** an error on the digital double is a capture fault; an error that appears only on the character is a transfer fault. Performers recorded apart for safety need contact restored in the data.

### On-Set Lighting Reference

**Use for:** rebuilding real light in a digital scene; also product and architectural visualization.

1. Set manual exposure and white balance as soon as the shot is finished, before any light moves.
2. Photograph a gray ball, a chrome ball and a color chart at the subject's position.
3. Record a bracketed 360-degree panorama from the same place, with nobody blocking a light.
4. Log the position, size, color and flicker timing of every light.
5. Merge the brackets into a linear high-dynamic-range image; neutralize it with the chart.
6. Rebuild the image-based light and the individual lights in the digital scene.
7. Render virtual balls and a chart; adjust until they match the photographs.

**Watch for:** a clipped sun or lamp in the panorama gives weak, soft shadows.

### Ingest

**Use for:** accepting footage, scans, recordings or datasets into a project.

1. Agree on accepted formats, names, required metadata and rights.
2. Copy the material to a holding area; keep the original unchanged.
3. Scan for malware; verify every copy by checksum.
4. Check that files open, are complete and match the delivery list.
5. Assign names and record the source, rights and capture settings.
6. Convert working copies to the agreed format and color space.
7. Release the material to the next step; return failures to the sender with a reason.

**Watch for:** nothing downstream reads from the holding area.

## Asset Creation

### 3D Asset Production

**Use for:** a prop, vehicle, creature or character for film, games, visualization or product design.

1. Collect reference; photograph a rough stand-in for whatever found reference lacks.
2. Approve a concept from several sides; correct impossible anatomy or construction in it now.
3. Block out the main shapes at true scale.
4. Sculpt the detailed form from a base mesh, a scan or the closest existing asset.
5. Retopologize: rebuild the surface as a clean, lighter mesh with edge loops around joints and facial features.
6. Unwrap the UVs, the flat layout that places textures on the mesh; bake the sculpted detail to normal, displacement and ambient occlusion maps.
7. Paint the materials; review them in neutral light.
8. Rig the asset if it moves; test its range of motion.
9. Compare it with the reference from every side; publish one versioned file.

**Watch for:** late design changes, which repeat everything after them; approve each stage before the next.

### Character Rigging

**Use for:** giving a model controls that an animator, a game engine or a motion solver can drive.

1. List the movements that the character must perform.
2. Check the model against the limits of the automatic rigger; plan a manual rig for a body that does not fit.
3. Place the joints; bind the mesh and paint its skin weights.
4. Add the animator controls.
5. Attach costume, props and unusual parts to the finished body rig.
6. Test extreme poses; list the places where volume collapses.
7. Sculpt corrective shapes for those poses; drive them by joint angle.
8. Publish the rig under a version number.

### Look Development

**Use for:** the surface response of any rendered object, realistic or stylized.

1. Collect photographs and, where possible, a real sample of the material.
2. Set up neutral calibrated light with a gray ball and a chrome ball.
3. Set the base shader first, before any texture: metal, opaque nonmetal, translucent, glass, thin film or toon.
4. Add dirt and wear through masks that vary both color and roughness.
5. Add water, varnish or gloss as a separate coat with its own highlights.
6. Review it on a turntable under at least two lighting setups; compare it with the reference.
7. Add it to the shared library only after review.

**Watch for:** making skin glossier does not make it wet; the wet layer sits above the skin.

### Handmade Element Digitizing

**Use for:** bringing drawn or painted character into textures and 3D models.

1. Build a small physical test to learn how the material folds and passes light.
2. Draw or paint the elements by hand, laid out flat.
3. Scan a color target; adjust the scanner or camera to it.
4. Scan or photograph all elements with the same settings; check their accuracy.
5. Correct color and tone; straighten and crop.
6. Apply the images as textures; add one that records how light passes through the material, if it is thin.
7. Fold or shape the flat pieces into the 3D form.

**Source:** [Digital characters made from hand-drawn paper](https://beforesandafters.com/2022/10/03/heres-how-one-director-tackled-the-delicate-art-of-rendering-characters-made-of-paper/), [Technical guidelines for digitizing](https://www.digitizationguidelines.gov/guidelines/FADGITechnicalGuidelinesforDigitizingCulturalHeritageMaterials_ThirdEdition_05092023.pdf)

### Procedural Modeling

**Use for:** families of related shapes, forms that must stay adjustable, and shapes that nature makes better than hands.

1. Define the inputs that must stay adjustable, such as style, dimensions and placement.
2. Build the shape as a network of operations; keep every step editable.
3. Run a simulation where physical behavior gives the form, such as erosion; store the chosen moment as geometry.
4. Generate several variants from different settings (wedging); approve one.
5. Freeze the approved result as static geometry; convert volumes to polygons where the next program needs them.
6. Package the network as a reusable asset that shows only the controls its users need.

**Source:** [Introduction to reusable procedural assets](https://www.sidefx.com/docs/houdini/assets/intro.html), [Storing generated geometry](https://www.sidefx.com/docs/houdini/nodes/sop/stash.html)

### Asset Interchange

**Use for:** moving one asset between authoring tools, game engines, renderers and 3D printers.

1. Decide which tool owns shape, motion and look.
2. Agree on units, axes, frame rate, skeleton, names, color space and file format.
3. Send one simple test asset through the full round trip; confirm that scale, rig and motion survive.
4. Export from the one source by script, with a preset for each target.
5. Validate every export automatically; reject failures at the source.
6. Import by script; review the asset in the target program.
7. Repeat the export after every change; never repair the copy.

**Watch for:** a 3D print needs a closed solid at real size, while an engine needs textures, materials and a low polygon count.

## Environment Creation

### Environment Blockout to Final

**Use for:** game levels, film sets, exhibitions and buildings.

1. Sketch an abstract plan with routes, connections, sight lines and important views; add dimensions only where a stage or a real building fixes them.
2. Build every space from simple shapes at true scale; this rough version is the blockout, or graybox.
3. Assemble the whole; walk, play or film through it.
4. Revise until layout, movement and timing work; approve the blockout, and state which dimensions are fixed and which may still move.
5. For a game, add encounters, objectives and scripted events to the simple shapes; play again and correct the layout.
6. List what the setting needs; fill common pieces from a library that suits the region and season.
7. Make the distinctive pieces yourself.
8. Replace the simple shapes with finished pieces; keep the fixed dimensions.
9. Dress, light and optimize the result; compare it with the blockout.

**Watch for:** detailed maps drawn first. One studio found [proportionally accurate plans a poor use of time](http://blog.joelburgess.com/2014/07/gdc-2014-transcript-iterative-level.html), because its building kits set the layout, and kept its maps abstract. A [published level process](https://book.leveldesignbook.com/process/overview) places scripting between blockout and art. Art can improve a layout: [agree what is precious and what is flexible](https://book.leveldesignbook.com/process/blockout), and play again after any layout change. Where the appeal lies in art or story, [a blockout may answer nothing](https://book.leveldesignbook.com/process/blockout); finish a small sample first.

### Modular Environment Kit

**Use for:** large places built from few parts, in games, virtual sets and physical exhibitions.

1. List the parts that recur across the place.
2. Fix the grid, dimensions, pivot points and style rules.
3. Build rough versions; test that every part connects to the others, and have a level designer [try to break the kit](http://blog.joelburgess.com/2013/04/skyrims-modular-level-design-gdc-2013.html) by using it in ways it was not meant for.
4. Approve the kit; finish one part completely before making variants.
5. Assemble the environment from the kit; keep the parts separate and editable.
6. Hide repetition with decals, trim, damage and variation.
7. Add unique pieces at landmarks.

### Procedural Environment

**Use for:** cities, forests, terrain and block worlds too large to place by hand.

1. Gather references; count the proportions of types, sizes and colors.
2. Start from terrain, open map data or a sculpted mass; confirm that the data license permits the use.
3. List the building blocks; model each once.
4. Write placement rules driven by area, type, weight and seed.
5. Generate in dependency order: ground, streets, lots, buildings, large plants, undergrowth.
6. Let plants compete for light and room, or snap voxel blocks to a grid.
7. Review whole districts; correct the rules, not single items.
8. Place landmarks by hand; protect them from regeneration.

**Watch for:** altering map data until it no longer depicts one real place does not end its license, which may require you to share the altered data on the same terms.

### Virtual Reconstruction

**Use for:** historical scenes, heritage records, education, and a set rebuilt from a photograph.

1. Fix the purpose, the place, the date and the required accuracy.
2. Collect plans for dimensions, dated records for layout, and photographs or footage for surfaces.
3. Photograph and scan what still stands.
4. Match a virtual camera to each reference photograph from its vanishing points (camera matching).
5. Block out the geometry against those views and the plan dimensions.
6. Replace later alterations with documented features, or with close parallels from the period.
7. Model the surfaces and fittings to match.
8. Compare renders with the photographs from the same viewpoints.
9. Mark in the finished model what survives, what was restored and what is conjecture; list the source for each.

### Camera Projection

**Use for:** a painted, photographed or generated picture that must hold up under a small camera move; also game backdrops and stage projection.

1. Solve or choose the projection camera.
2. Model the space as simple geometry seen from that camera.
3. Obtain the picture: photograph it, paint it, or generate it from the rendered depth.
4. Project the picture onto the geometry from the same camera.
5. Paint the areas that the shot camera reveals behind foreground edges.
6. Animate the shot camera within a modest range.
7. Check for stretching and sliding; add geometry or a second projection where the picture breaks.

### Worldbuilding

**Use for:** the setting of a game, story, exhibition or future scenario.

1. State one change; imagine that it has already happened.
2. Chart its direct consequences around it, then theirs, as a futures wheel.
3. Continue to the longer-term consequences; date each ring to make a timeline.
4. Compare or combine several wheels.
5. Derive places, objects, customs and rules from the timeline; check how they connect.
6. Record the approved facts in the production bible (see [Product Lifecycle](product-lifecycle.md)).

**Source:** [Government toolkit for futures thinking](https://assets.publishing.service.gov.uk/media/66c4493f057d859c0e8fa778/futures-toolkit-edition-2.pdf), [Virtual production field guide](https://cdn2.unrealengine.com/vp-field-guide-v1-3-01-f0bce45b6319.pdf)

## Animation

### Keyframe Animation

**Use for:** a performance authored by hand for film, games, interfaces or product demonstrations.

1. State the intent; study expert footage and act the action out yourself, noting what each reference governs.
2. Derive the shared body plan and gait first for an animal or invented creature, then its species differences.
3. Sketch key poses; list timing and contacts; approve the plan.
4. Block the main poses with a blank face; approve that the body alone tells the story.
5. Add breakdown poses, which define how one key pose moves to the next; refine the spacing and arcs.
6. Work in layers: path, body, limbs, then acting; play them together after each addition.
7. Run a quick physics pass to check balance and landings; compare before and after, and keep the intended poses.
8. Add face, hands, overlap and breathing.
9. Polish the contacts; push chosen details beyond the reference where the style allows.

**Watch for:** large changes after blocking; make those decisions while change is cheap.

### Animation to a Locked Track

**Use for:** music videos, dialogue scenes, trailers, title sequences and interface motion timed to sound.

1. Finish the element that will not change: the voice recording, song, sound effect or footage.
2. Mark its beats, peaks and pauses frame by frame on an exposure sheet.
3. Approve the chart.
4. Board the action to those marks.
5. Animate actions and visual contacts to the marks; let the voice lead the mouth shapes.
6. Play picture and track together; correct the picture, not the track.

**Watch for:** temporary tracks; use one only where later change is cheap. For slow-motion miming, speed the song up on set by the same factor that the footage will be slowed.

### Motion Retargeting

**Use for:** moving captured or library motion to a character with a different body, face or control rig.

1. Compare the source and target proportions; rehearse reach, stride and aim for the target before capture.
2. Match the rest poses; map the source joints or facial controls to the target.
3. Transfer the cleaned motion.
4. Restore foot, hand and prop contacts.
5. Join takes and library clips on the one target skeleton.
6. Correct proportions, physics and expression on a separate layer, so that the base can be regenerated.
7. Compare the result with the source performance; confirm that the intent still reads.
8. Publish the approved motion as one named file.

### Rotomation

**Use for:** matching a digital body to filmed movement, for contact, shadows or partial replacement of a performer.

1. Scan the performer in the final costume, so that the digital body has the same shape.
2. Film the performance; add witness cameras, which record the same action from other angles.
3. Film a clean plate of every take in which part of the body will be replaced.
4. Solve the main camera.
5. Match the rigged digital body to the performer frame by frame; check it from the witness views.
6. Carry the small movements of the performance over to any digital parts that the performer lacks.
7. Light, render and composite.

**Source:** [Making a partly digital robot](https://www.fxguide.com/fxfeatured/ex-machina-the-making-of-ava/), [Replacing a performer with a digital robot](https://www.fxguide.com/fxfeatured/the-practical-and-digital-tech-behind-chappie/)

### Paired Animation

**Use for:** takedowns, assisted climbs, handovers and other contact between characters, above all in games.

1. Place one shared reference point in the scene; play every character, prop and camera relative to it.
2. Block the action of all characters with quick poses; playtest it before adding detail.
3. Capture the performers with stand-in props placed to the measurements of the scene.
4. Choose the takes; align them with the reference point; cut the loops and blends.
5. Split the action into an entry, holds and an exit wherever it must wait for the player.
6. Add a reference point for each direction from which a character may arrive.
7. Match the first and last poses to normal movement, so that the change of control stays unseen.
8. Once the scene is settled, polish the timing, the camera and every point of contact.

**Source:** [How interactive cinematics are animated](https://www.gameanim.com/2018/03/09/interactive-cinematics-in-uncharted-4/)

### Procedural Character Animation

**Use for:** characters that react at run time, large sets of similar shots, and robots in simulation.

1. List the behaviors and the situations that trigger them.
2. Build the mechanism that can move: skeleton, joint limits and motors.
3. Build a controller that keeps balance and reads outside forces.
4. Add recognizable behaviors that drive the mechanism, such as bracing, recovery and self-protection.
5. Define when control passes between authored motion, assisted balance (active ragdoll) and free fall (ragdoll).
6. Test impacts of different strength and direction.
7. Package the mechanism and behaviors together; accept them when a new scene needs only small adjustments.

### Virtual Camera

**Use for:** finding shots in a 3D scene.

1. Build the set digitally; scout it in virtual reality; approve the locations.
2. Animate or motion-capture the whole action; approve it.
3. Load the animation and simplified assets into a real-time engine on the stage.
4. Play the action while operating a tracked physical camera or a handheld virtual one.
5. Record every take; choose one in the edit.
6. Return the scene and the chosen camera to animation; finish movement, lighting and surfaces.
7. Check the lens and framing of each shot once more before the final render.

**Source:** [Virtual production on a fully digital film](https://www.fxguide.com/fxfeatured/how-virtual-production-worked-on-set-of-the-lion-king/), [Virtual production field guide](https://cdn2.unrealengine.com/vp-field-guide-v1-3-01-f0bce45b6319.pdf)

## Simulation

### Coarse-to-Fine Simulation

**Use for:** any computed motion in film or games: fluids, smoke, cloth, grains or debris.

1. Approve the animation or force that drives the event.
2. Mark what the simulation must touch; prepare clean collision shapes at real scale.
3. Simulate the main motion at low resolution.
4. Correct one visible fault at a time; change one setting, rerun and compare.
5. Approve the main motion; hand over its settings and seed.
6. Run the final resolution, guided by the approved motion so that detail does not change it.
7. Cache the raw result; do surfacing, retiming and look changes from the cache.
8. Drive spray, dust, smoke and small debris from the cached velocity.
9. Light and render all layers together; remove or place by hand any part that keeps failing.

**Watch for:** a plain increase in resolution can change the motion. In games, simulate live only what must react; import the rest as cached animation.

### Destruction Simulation

**Use for:** breaking buildings, vehicles and props in film, games or safety visualization.

1. Prepare closed, solid geometry at true size.
2. Fracture it by material; give the interior faces their own surface.
3. Cluster the pieces; join them with constraints of set strength.
4. Set density, friction and strength for each material.
5. Trigger the break by impact or by a timed release; stagger the starts.
6. Simulate; cache the approved run.
7. Swap light copies for full objects only where pieces break loose or come close to camera.
8. Emit dust and small debris from the breaks, carrying their velocity.
9. Light, add sound and review the event as one.

**Watch for:** overlapping pieces explode apart on the first frame; test the model at rest before the hit.

### Fire Simulation

**Use for:** explosions, spreading fire and burning surfaces; also training and hazard visualization.

1. Collect reference; chart the stages and their timing.
2. Define the fuel source: a burst for an explosion, a surface or terrain for spreading fire.
3. Set scale, temperature, buoyancy and wind.
4. Move the burning front across unburned fuel; emit only from the front and remove spent fuel.
5. Lean the flames with the wind, and preheat and dry the fuel ahead of them.
6. Build an explosion as separate stages, such as fireball, debris and smoke, in the order that the reference shows.
7. Delay blast effects by distance from the source.
8. Match the flame light on nearby surfaces, frame by frame.
9. Check each stage alone, then all together.

**Watch for:** visual results used as predictions; a safety decision needs a validated model from a [Simulation Study](#simulation-study).

### Water Simulation

**Use for:** rivers, seas, splashes and floods in film, games and visualization.

1. Choose the method: a wave spectrum for open sea, particles for breaking water, or both blended.
2. Place the sources, boundaries and collision shapes.
3. Simulate the main body of water; approve its mass and timing.
4. Emit whitewater where the water churns and traps air; separate it into foam, bubbles and spray.
5. Build the surface from the dense particles; keep thin spray as particles.
6. Shade depth, foam and wetness.
7. Add hand-drawn or filmed splashes where the simulation lacks shape.
8. Render and compare with real footage at the same scale.

**Watch for:** digital water that ignores the filmed water it replaces; track the filmed surface and recover its main waves first.

### Character Effects

**Use for:** cloth, hair, muscle, fat and soft bodies that follow a performance.

1. Approve the body animation on a simple mesh.
2. Move the character from its rest pose to the first frame before the shot starts (preroll), so that the simulation can settle.
3. Simulate from the inside out: muscle, then fat and connective tissue, then sliding skin; some solvers compute the first two together.
4. Simulate cloth against the final skin, and hair against skin and cloth.
5. Wrap several skeletons in one continuous skin for a soft or liquid creature; simulate that skin.
6. Calm, repair or remove the few parts that misbehave.
7. Cache each approved layer for lighting.

**Watch for:** time spent on hidden layers; compute only what viewers will see. For reversed cloth motion, reverse the body animation, simulate and cache the cloth, then play the cache backward.

### Crowd Simulation

**Use for:** stadiums, streets and armies in film, and populated places in games and safety studies.

1. Group the characters by how they move; fix one skeleton and one naming contract per group.
2. Make a few body shapes, costumes and materials that obey the contract; combine them at random and reject failures.
3. Prepare looping motion clips; film costumed people against a screen for distant sprites.
4. Place the agents; vary their start time, speed and scale.
5. Drive their paths over the terrain with avoidance and state changes.
6. Swap between full characters, simple characters and sprites by distance.
7. Check for repeats, collisions, sliding feet and synchronized movement.

### Simulation Study

**Use for:** deciding what would happen to a real structure, product or process under conditions that cannot be tried safely.

1. State the decision and the acceptable error.
2. Collect measurements, material properties and load data; record their uncertainty.
3. Write down the conceptual model and its assumptions.
4. Build the model; verify that it computes what was specified.
5. Validate it against an event that was not used to tune it.
6. Run the planned cases; push the inputs to extremes.
7. Report the result with its uncertainty; have a qualified engineer approve any safety decision.

## Photography

### Plate Photography

**Use for:** recording every filmed layer that a composite needs.

1. Plan exactly which plates each shot needs.
2. Set the camera move; repeat it for every plate.
3. Film the element that is hardest to control first.
4. Film the lead performer; line the action up with the earlier plates in a live overlay.
5. Film a double or stand-in in the same action as a reference for light and contact.
6. Film the remaining elements with the same move; film foreground objects that block the subject separately.
7. Film the empty set as a clean plate.
8. Record lighting reference.

**Source:** [Planning the plates of a slow-motion commercial](https://www.fxguide.com/fxfeatured/crafting-a-super-slow-mo-spot/), [Filming the passes for a body change](https://www.fxguide.com/fxfeatured/case-study-how-to-make-a-captain-america-wimp/)

### Motion Control Photography

**Use for:** repeating one camera move exactly for miniatures, multiple takes, light passes or product films.

1. Film or animate a rough version; approve its timing.
2. Derive the camera path relative to the subject; check it against the reach and speed of the rig (technical previsualization, or techvis).
3. Program the move; mark its aim points on set.
4. Shoot a test; revise the move.
5. Shoot the main pass with everything that stays constant.
6. Repeat the move for each clean, matte, light or variation pass; change one element per pass.
7. Align the passes; mask and combine them.
8. Reuse the move data for the digital camera.

**Watch for:** a moving subject can replace part of the camera move, because only relative motion shows.

### Practical Effects

**Use for:** real explosions, impacts and mechanical effects timed to the action.

1. Storyboard the sequence; test it in an animatic.
2. Choose the method for each part; name the team responsible for it.
3. Notify every department; obtain permits and licensed operators; prepare emergency procedures (see these [safety guidelines](https://www.csatf.org/wp-content/uploads/2018/05/16PYROTECHNIC.pdf)).
4. Test each effect in advance; time it against the action.
5. Trigger the effect in a timed sequence, or from the position of the moving object.
6. Prepare replacement parts, so that the set can be reset quickly for another take.
7. Film the dangerous action with the stunt unit first, then with the actors.
8. Combine the filmed elements in the composite.

**Source:** [Five practical effects explained by their supervisor](https://beforesandafters.com/2021/10/14/the-sfx-supervisor-on-no-time-to-die-breaks-down-the-films-five-biggest-practical-effects/), [Planning a train explosion](https://beforesandafters.com/2025/09/05/orchestrating-a-bullet-train-explosion/)

### LED In-Camera Visual Effects

**Use for:** filming performers in front of a live digital background; also broadcast and stage events.

1. Design and build the background before the shoot; approve it as a final picture.
2. Optimize it to run at the display rate from every planned camera position.
3. Synchronize the wall, renderer and camera to one signal (genlock); calibrate color, lens and camera tracking.
4. Load the scene; match physical foreground pieces to it.
5. Play matching moving light onto the performers.
6. Test for moire, delay and color shift through the taking camera.
7. Film performer and background together.
8. Record the tracking data and the scene version for later repairs.

**Watch for:** an unfinished background; use the wall only as a light source and replace the picture afterward.

### In-Camera Compositing

**Use for:** ghosts, double exposures, projected backgrounds and glass shots finished while filming; also theater illusions.

1. Choose the join: superimpose light over black, mask an area of the frame, or project a background plate.
2. Divide the frame into the areas that each exposure or projection will fill.
3. Film any background plate from the viewpoint of the final camera.
4. Align screen, mask and camera; keep them fixed.
5. Balance the exposure and color of the parts in a test.
6. Film the first element with the area for the second one dark.
7. Rewind the film, or hold the digital frame; expose the second element in register.

**Watch for:** rear or front projection can record everything in one take; it needs the second exposure only when the plate must also appear in front of the subject. Light added over a bright area washes out.

### Miniature Photography

**Use for:** large places, vehicles and disasters filmed from scale models.

1. Storyboard the sequence; choose the shots that need a model.
2. Choose the scale from the action, the detail and the depth of field that each shot needs.
3. Film the full-size set and performers first where possible; scan the set, so that the model matches it.
4. Build the model intact; then add the damage.
5. Match the light and the camera position to the full-size footage.
6. Light for a small aperture, which keeps the whole model in focus.
7. Raise the frame rate for moving action. By the physics of [free fall](https://openstax.org/books/university-physics-volume-1/pages/3-5-free-fall), it rises with the square root of the scale: four times normal for a 1:16 model. One trade rule of thumb multiplies by the full scale instead, so test.
8. Film with several cameras; composite the model with the full-size footage.

**Watch for:** water and fire do not shrink with the model; test a substitute material or a larger scale.

**Source:** [Lighting and filming a miniature](https://theasc.com/article/frankenstein-miniature-cinematography/), [Planning a train explosion](https://beforesandafters.com/2025/09/05/orchestrating-a-bullet-train-explosion/)

### Slit-Scan Photography

**Use for:** streaks and tunnels of light for titles, music visuals and light painting.

1. Prepare bright artwork behind an opaque mask with a narrow slit.
2. Place the camera on a repeatable track in the dark.
3. Open the shutter; move the camera or the artwork through its full travel; close the shutter.
4. Return everything to the start.
5. Shift the artwork or the travel by a small, fixed amount.
6. Repeat for every frame; play the frames to check that the pattern flows.

### Stop Motion Animation

**Use for:** puppets, objects, paper cutouts and printed figures brought to life frame by frame.

1. Animate or chart the action; choose how many frames each pose holds.
2. Build the puppet, or a set of replacement parts exported and printed from digital animation.
3. Label the replacements in frame order.
4. Lock the camera, light and set, or program the camera move frame by frame; take a test frame.
5. Pose the figure to the chart, or to live action projected behind it one frame at a time.
6. Photograph the pose; compare it with the previous frame.
7. Move or replace the parts; repeat to the end of the shot.
8. Remove supports; composite extras.

**Watch for:** missing motion blur; to add it in camera, record puppet moves on motorized rods and replay them during the exposure, a method known as go motion. Printed poses on a spinning disk, seen under a strobe light, make a 3D zoetrope, a physical loop.

### Matching Existing Footage

**Use for:** adding a new performer to finished footage, archive scenes and reshoots.

1. Obtain the best master of the footage; group its shots by light, lens and difficulty.
2. Track the original camera; rebuild rough geometry of the place; estimate the lens and time of day.
3. Paint out the original subject to make a clean plate.
4. Measure the original action; mark its positions on the new set.
5. Rehearse the performer against the original in a live overlay; match the light.
6. Film slightly wider than the final frame, which leaves room for tracking.
7. Check each take in a quick composite.
8. Extract the performer; lock the track; match the lens and motion blur of the original.

**Source:** [Adding an actor to a film of the past](https://beforesandafters.com/2026/12/21/heres-how-actual-footage-from-rocky-was-used-in-i-play-rocky/), [Adding an actor to a finished film](https://beforesandafters.com/2021/05/29/tig-notaros-greenscreen-shoot-her-digi-double-and-the-vfx-required-to-place-her-into-the-already-filmed-army-of-the-dead/)

## Generative Media

### Structure-Guided Generation

**Use for:** images or video whose composition, camera and motion must be controlled, for film, games, design or advertising.

1. Clear the source images, performances and model license; obtain consent for any real likeness.
2. Build the control source: a rough 3D scene, filmed performance, point cloud or motion path.
3. Approve the camera, composition and action before generating.
4. Export the matching control signal: depth, edges, pose, trajectory or rough frames.
5. Match the first pose and framing of a performance to the character picture that it will drive.
6. Generate a few stills; approve one as the look reference.
7. Generate the shot from the control signal and that reference.
8. Compare it with the control source; repair hands, faces, contacts and invented objects.
9. Project or composite the approved result into the scene.

### Video Stylization

**Use for:** giving filmed or rendered motion a painted, drawn or designed look.

1. Lock the edit and the performance.
2. Choose key frames that show every important area.
3. Paint or generate the look on those frames; approve them side by side.
4. Train a small style model from approved views if many shots share one character.
5. Spread the look to neighboring frames by following the motion.
6. Add a key frame wherever the result smears or a new area appears.
7. Restore lip sync and facial intent.
8. Reduce flicker; compare each shot with its neighbors.

### Long-Form Generated Video

**Use for:** talking characters, explainers and stories longer than one model clip.

1. Write the script; approve a shot list with one action per clip.
2. Record or synthesize the voice with permission; lock the audio.
3. Split the audio at natural pauses to fit the clip limit.
4. Approve one still for each shot against a fixed character sheet.
5. Generate each clip; restate character, place and motion each time.
6. Carry the last frames into the next clip where the action continues; otherwise hide the seam behind a cut.
7. Synchronize the lips; join the clips over the continuous audio.
8. Upscale, reduce flicker and grade the whole sequence.
9. Watch every join for changes in speed, direction and identity.

**Watch for:** errors build up through chained clips (drift); return to the approved still regularly.

### Image Inpainting

**Use for:** adding subjects, extending the frame (outpainting) or repairing areas of a still or background.

1. Start from an approved base picture; mask the area to change.
2. Add one subject or extend one side at a time.
3. Supply references for anything that must be specific.
4. Generate several candidates; approve one.
5. Freeze the result as the new base; repeat for the next area.
6. Lay the untouched original back over its own area.
7. Match perspective, light, focus and grain across the mask edge.
8. Correct invented detail by hand.

### Generative Model Fine-Tuning

**Use for:** repeating one subject, product or style across many generated pictures.

1. Clear the rights to every training image; obtain consent for a real person's likeness and permission for a living artist's style.
2. Approve one design; collect or create views from many sides.
3. Remove every image that is off-model, damaged or duplicated; caption the rest.
4. Hold back a few images and prompts for testing.
5. Train a small adapter on the base model, such as a LoRA (low-rank adaptation); save it at intervals.
6. Generate the test prompts from every saved version.
7. Compare fine details with the originals; reject versions that copy backgrounds or poses.
8. Publish the adapter with its data list, settings and allowed uses.

### Image-to-3D Generation

**Use for:** background props, early prototypes and placeholder models from a picture or description.

1. Prepare a clear picture or a short description; check the license of the model and its output.
2. Generate several cheap, rough models.
3. Choose one by silhouette and proportion.
4. Refine and texture only that one.
5. Repair holes, hidden sides, scale and topology. Before reducing the mesh, merge vertices that share a position but keep the texture coordinates of each corner; in an audit of one game, [reducing without this step tore a model apart](https://doi.org/10.5281/zenodo.23228592) (preprint).
6. Import it; check its height and which way it faces; test it at the intended distance.
7. Use it as background, or as reference for [3D Asset Production](#3d-asset-production).

### Acceptance Checks for Generated Assets

Recommended before an asset enters the build. For translations, see [Localization](product-lifecycle.md#localization).

| Asset | A script checks | A person judges |
| --- | --- | --- |
| Pixel art | Canvas size, colors against the palette, and no partly transparent pixels unless intended; in a preprint, [every image from two models exceeded the requested number of colors](https://arxiv.org/abs/2611.40102) | The animation, looping at game speed |
| Music loop | Loop points, and silence at the ends, because encoders of compressed audio [usually add padding](https://developer.chrome.com/blog/media-source-extensions-for-audio) | Several loops on the target device |
| Voice | Transcript against the script | Every unusual name, because [a transcript can score well while one word is mispronounced](https://arxiv.org/abs/2607.02633) (preprint) |
| Puzzle level, quest | A solver finishes it, and [its stored solution replays in the packaged game](https://arxiv.org/abs/2609.32208); every ending is reachable. A solver that stops at its limit has not shown that no solution exists | Many in a row, for repetition |

## Physical Fabrication

### Prosthetic Fabrication

**Use for:** facial appliances, creature suits and fitted costume parts for film, theater and events.

1. Obtain the performer's consent; check allergies, breathing and movement needs.
2. Life-cast or scan the performer; capture the target expression directly where possible.
3. Make a durable positive of the body part.
4. Sculpt the design over the positive; keep the edges thin.
5. Mold the sculpture in fitted halves; clean out the clay.
6. Cast the final skin in foam latex, silicone or gelatin; let it cure.
7. Test the fit, movement and removal.
8. Apply, blend and color it; check it on camera.

**Watch for:** work near the face and airway needs a trained life-caster. A scan of the finished expression removes several copying steps.

### Mold Casting

**Use for:** copies of a sculpture in a better material: puppets, props, products and metal shells.

1. Sculpt or print the original in the material that is easiest to shape.
2. Finish its surface; every mark will be copied.
3. Plan the seams, vents and pouring hole; seal and apply a release agent.
4. Make the mold; let it cure fully.
5. Cast the durable material; or coat the form with a conductive layer and electroform a metal shell.
6. Remove the cast or the form; trim the seams.
7. Compare the copy with the original for size and surface character.
8. Finish and paint it; label the mold and its material.

### Multipart Fabrication

**Use for:** printed objects that are too large for the machine, or whose parts need different orientations.

1. Split the model where size, strength, surface quality or support material requires it.
2. Add plugs, dowels, snaps or a dovetail that align the parts.
3. Leave a tolerance in every fit; adjust it by trial, because it depends on size, orientation and material.
4. Print the parts, each in its best orientation.
5. Clean the faces to be joined; sand them lightly where the glue needs it.
6. Glue the parts together.

**Source:** [Cutting a model into parts](https://help.prusa3d.com/article/cut-tool_1779), [Modeling for 3D printing](https://help.prusa3d.com/article/modeling-with-3d-printing-in-mind_164135)

## Software Engineering

### Productization

**Use for:** turning an effect, tool, service or device from first proof into a product that others can use.

1. Name the riskiest assumptions; test them with prototypes that are only as complex as the test needs.
2. For a physical product, test form and function in separate models; then combine them in one that [looks and works like the product](https://ocw.mit.edu/courses/15-783j-product-design-and-development-spring-2006/resources/cls8_prototyping/).
3. Decide which idea to take forward; expect to discard the prototype code.
4. Build the chosen idea for real.
5. Release it to a limited number of invited users; improve it from their feedback.
6. Open it to everyone once it can run at scale; keep the system that it replaces running until then.
7. Measure its performance; keep improving it.

**Source:** [Prototyping phase of a public service](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works), [Trial release of a public service](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works)

### Continuous Delivery

**Use for:** releasing software, games, tools and web content safely and often.

1. Commit a small change to version control.
2. Build it once in a clean environment; store the package.
3. Run fast automated tests and code analysis; stop on failure.
4. Deploy the same package to a test environment that resembles production.
5. Run acceptance, performance and security tests; add human review where judgment is needed.
6. Release the package to a small share of users (canary release).
7. Monitor errors and use; expand the release or roll it back.

**Watch for:** rebuilding for each environment means releasing something that was never tested. Release decisions belong to [Product Lifecycle](product-lifecycle.md).

### Machine Learning Model Development

**Use for:** a recognizer or prediction tool for artists, games, products or research.

1. Define the task, the metric and the acceptable error.
2. Test an existing model; collect the cases that it misses.
3. Obtain a licensed dataset; check its labels.
4. Split the data into training, validation and test sets without duplicates between them.
5. Fine-tune the existing model on the training set.
6. Choose settings on the validation set; measure once on the untouched test set.
7. Export the model in a portable format; confirm that its results match the original.
8. Embed it in the host program; test speed and errors on users' machines.
9. Monitor real inputs; add new failures to the next dataset.

### Event-Driven Automation

**Use for:** sorting a stream of images, readings or messages, and asking a person only when needed.

1. Define the event and the response that it needs.
2. Collect the data; convert it to one agreed format.
3. Run a general detector over everything; discard the items without a confident detection.
4. Remove repeated false detections, such as one fixed object found in the same place many times.
5. Send the remaining items to a specific classifier.
6. Set a confidence threshold; send results below it to a person, with a random sample of the rest.
7. Act on the accepted results.
8. Use the corrections to train the next version.

**Source:** [Pipeline for reviewing camera trap images](https://arxiv.org/abs/1907.06772), [Human review of uncertain predictions](https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-use-augmented-ai-a2i-human-review-loops.html)

### Batch Processing

**Use for:** rendering, transcoding, asset conversion, printing or analysis of many similar items.

1. Sort the inputs by type; process one of each from start to end.
2. Package each job with all its files, settings and software versions.
3. Submit the jobs to a queue; split them into independent tasks.
4. Run them on several machines; retry failures a limited number of times.
5. Write outputs to a new folder; never overwrite the inputs.
6. Check automatically for missing, empty and faulty results; sample the rest by eye.
7. Hand over a sorted set that is ready for human judgment.
8. Prepare the next batch while the current one runs.
