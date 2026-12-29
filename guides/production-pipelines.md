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
- [Generative Media](#generative-media): [Structure-Guided Generation](#structure-guided-generation), [Video Stylization](#video-stylization), [Long-Form Generated Video](#long-form-generated-video), [Image Inpainting](#image-inpainting), [Generative Model Fine-Tuning](#generative-model-fine-tuning), [Image-to-3D Generation](#image-to-3d-generation)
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
8. Composite; conform the finished shots to the locked cut, then grade.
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

1. Sculpt, finish and paint the physical model; approve it.
2. Digitize its shape by scanning, or by touching key points with a tracked stylus and joining them into a mesh.
3. Record its paint separately; transfer the color to the digital model.
4. Compare the digital dimensions with the physical ones.
5. Name one version the master; if the object is finished further by hand, scan it again as built and replace the digital master.
6. Keep the physical model as a lighting reference for the shoot.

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

**Use for:** bringing drawn, painted or carved character into textures, particles, interfaces and 3D models.

1. Make the marks, material samples or one master ornament by hand.
2. Scan or photograph them in flat, even light.
3. Clean them and cut them out; store them as a reusable set with transparency.
4. Convert each to the form needed: decal, stencil, height map, stamp, particle sprite or vector outline.
5. Build geometry from vector outlines; store flat colors on the vertices when no texture is wanted.
6. Place the elements by hand where they are seen closely; scatter copies elsewhere.
7. Align brush strokes with form, motion or light by one stated rule.
8. Look for visible repeats; vary or replace them.

### Procedural Modeling

**Use for:** families of related shapes, forms that must stay adjustable, and shapes that nature makes better than hands.

1. Define the inputs: guide curve, area, dimensions and random seed.
2. Build the shape as a chain of adjustable operations; keep every step editable.
3. Run a simulation where physical behavior gives the form, such as inflated cloth or settling smoke.
4. Generate several variants from different settings (wedging); approve one.
5. Freeze the approved result as static geometry; convert volumes to a surface and delete loose fragments.
6. Add detail and materials.
7. Publish the frozen mesh together with its settings and seed.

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

1. Draw a dimensioned plan on paper; mark routes, sight lines and important views.
2. Build every space from simple shapes at true scale; this rough version is the blockout, or graybox.
3. Assemble the whole; walk, play or film through it.
4. Revise until layout, movement and timing work; approve the blockout.
5. List what the setting needs; fill common pieces from a library that suits the region and season.
6. Make the distinctive pieces yourself.
7. Replace the simple shapes with finished pieces; keep the approved dimensions.
8. Dress, light and optimize the result; compare it with the blockout.

**Watch for:** finishing raises quality only; a layout change goes back to the blockout.

### Modular Environment Kit

**Use for:** large places built from few parts, in games, virtual sets and physical exhibitions.

1. List the parts that recur across the place.
2. Fix the grid, dimensions, pivot points and style rules.
3. Build rough versions; test that every part connects to the others.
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

1. State one premise as a question: what if this changed?
2. Study serious nonfiction on it; chart its direct consequences, then theirs, as a futures wheel.
3. Build a timeline of what changes, what decays and what survives.
4. Derive places, objects, customs and rules from the timeline.
5. Test each design by asking which consequence explains it.
6. Record the approved facts in the production bible (see [Product Lifecycle](product-lifecycle.md)).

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

**Use for:** matching a digital body to filmed movement, for contact, shadows or a full digital remake of a take.

1. Film the performance with final framing and pacing; add witness cameras, which record the same action from other angles.
2. Solve the main camera.
3. Fit a body model of the performer's true proportions to the footage.
4. Match the poses frame by frame; check them from the witness views.
5. Lock the contacts with floor, props and other bodies.
6. Keep the matched motion as an approved base.
7. Exaggerate or transfer it on a separate layer if the shot is fully digital.
8. Render and composite against the original for comparison.

### Paired Animation

**Use for:** fights, dances, handshakes, carried objects and synchronized game takedowns.

1. List the starting states, characters and props that the action must support.
2. Choose the character who drives the action.
3. Block the driver first.
4. Add the partner; mark contacts and reactions.
5. Adjust the driver to fit; alternate until both work.
6. Fit the action to its fixed duration; make a variant for each starting state.
7. Define where each character returns to normal control.
8. Test the alignment and contacts from every camera angle in use.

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

**Use for:** finding shots in a finished or rough 3D scene; also game cameras and architectural walkthroughs.

1. Load the environment; explore it and render candidate angles as a contact sheet.
2. Block the whole action continuously; approve it.
3. Loop the action, or replay the recorded performance, while operating a tracked handheld camera.
4. Record several takes; choose one.
5. Clean the path; adjust the framing, lens and timing.
6. Add handheld sway last as a separate layer, keyed by hand or tracked from a real camera.
7. Export the approved path to animation and lighting.

**Watch for:** added shake that exposes the edge of the picture; render spare picture around the frame (overscan).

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
6. Build an explosion in order: flash and shock wave, expanding fireball, thrown debris, rising smoke.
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

**Use for:** recording every filmed layer that a composite needs; also product and interactive photography.

1. List the layers; choose one main plate that holds the lead performance and the hardest element to isolate.
2. Rehearse with stand-ins; film a reference pass for timing, contact and eyelines.
3. Film the main plate without the stand-ins.
4. Repeat the camera move on the empty set for the clean plate.
5. Film the remaining performers and elements with the same camera angle, lens, light and timing.
6. Film light-emitting elements such as sparks on black; film solid ones against a screen.
7. Record lighting and lens reference before the setup changes.
8. Test the layers in a rough composite before leaving the set.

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

**Use for:** real effects and reactions timed to digital or triggered events, in film, stage shows, theme parks and scripted game moments.

1. Agree on a beat list with one shared moment of impact.
2. Choose the real part of each beat: light, dent, splash, moving object or performer reaction.
3. Measure the lead-in of each element; count start times back from the impact.
4. Rehearse slowly; have the responsible safety specialist approve every hazard.
5. Trigger the action from the arrival of the camera, performer or player where possible.
6. Film the interaction; repeat the camera move on the empty set.
7. Remove the rigging; animate the digital cause to meet the real effect on its exact frame.
8. Cover the join with matching light, dust or debris.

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

**Use for:** large places, vehicles and disasters filmed from scale models; also product and exhibition work.

1. Choose the scale from the action, lens and closest camera position.
2. Build the detailed foreground, simpler distance and backdrop in that order; add tiny figures for scale.
3. Match the dressing and light of any second scale or full-size set.
4. Raise the frame rate for falling, burning or splashing action by about the square root of the scale: roughly four times normal for a 1:16 model.
5. Light for deep focus; test exposure and movement.
6. Film the model; record the camera height, angle, lens and distance.
7. Film the full-size performers at the scaled camera position with matching light.
8. Combine the scales in the composite, or join them on a camera move.

**Watch for:** water, fire and dust do not shrink with the model; build as large as the budget permits.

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

**Use for:** adding new scenes to archive material, reshoots, restorations and continuing brand imagery.

1. Find the material that cannot change; clear the rights to use it.
2. Record its light, shadows, lens, camera height, costume and eyelines.
3. Design a setting and staging that explain all of them.
4. Shoot the new material to that recipe.
5. Track the old camera; align the new material with it.
6. Composite; match contact shadows, color, focus, motion and grain.
7. Cut old and new side by side; correct what gives the new part away.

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
5. Repair holes, hidden sides, scale and topology.
6. Import it; test it at the intended distance.
7. Use it as background, or as reference for [3D Asset Production](#3d-asset-production).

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

**Use for:** large, multicolor or multi-material objects, from props to exhibits and product models.

1. Approve a small master model.
2. Split the model where material, color, machine size or assembly requires it. To enlarge a sculpture, slice it into numbered cross-sections that interlock as ribs.
3. Design joints that align in only one way; allow for material tolerance.
4. Print or cut one joint as a test.
5. Make all parts of one material in one batch.
6. Assemble dry; correct the fit; then join.
7. Build and refine the surface across the seams.

## Software Engineering

### Productization

**Use for:** moving an effect, tool, game mechanic or device from first proof to dependable use.

1. Search for a published method or existing implementation; then test the core idea with a crude working version.
2. Put it in the hands of its users; keep only what proves useful or fun.
3. Build a works-like prototype for function and a looks-like prototype for form; then combine them.
4. Use it on one real production; list every failure.
5. Rebuild it for harsh conditions, with tests that use the earlier results as the reference.
6. Redesign the controls for users without expert knowledge.
7. Package it with one-step installation and short instructions.
8. Release it to a small group; add one requested feature per round of real use.

**Watch for:** a prototype that works for its maker is not yet a tool for others.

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

**Use for:** monitoring, alerts, interactive exhibits, stage cues and custom input devices.

1. Define the event, the allowed delay and the cost of a false or missed detection.
2. Connect the sensor or stream; log its raw signal.
3. Detect candidates with a fast, simple test; extract measurements with ordinary code.
4. Save the evidence; remove duplicates.
5. Send only the candidates to a slower model or a person, with one narrow question.
6. Compare the answer with a threshold; decide the action.
7. Trigger the action over a standard protocol; record the result.
8. Test each link alone, then the chain; define a safe state for failure.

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
