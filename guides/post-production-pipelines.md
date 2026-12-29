# Post-Production Pipelines

This guide gives the order of work after the pictures and sound exist: joining several sources into one picture, changing a filmed person, and giving the finished picture and soundtrack their final quality and look. "Post-production" has its film meaning here, the work between the shoot and the release; for its other meanings, see [False Friends](product-lifecycle.md#false-friends). The families continue those of [Production Pipelines](production-pipelines.md), which holds the shared [Key Terms](production-pipelines.md#key-terms), [Pipeline Principles](production-pipelines.md#pipeline-principles) and [rules for border cases](production-pipelines.md#pipeline-families).

## Contents

- [Compositing](#compositing): [Plate Preparation](#plate-preparation), [Matchmove Integration](#matchmove-integration), [Stabilize, Work, Restore Motion](#stabilize-work-restore-motion), [Matte Extraction](#matte-extraction), [Lighting Match](#lighting-match), [Relighting](#relighting), [Multipass Compositing](#multipass-compositing), [Effects Compositing](#effects-compositing), [Split-Screen Compositing](#split-screen-compositing), [Invisible Cut](#invisible-cut), [Set Extension](#set-extension), [Digital Augmentation](#digital-augmentation), [Stand-In Replacement](#stand-in-replacement)
- [Performance Replacement](#performance-replacement): [Face Replacement](#face-replacement), [Body Replacement](#body-replacement), [Digital Re-Aging](#digital-re-aging), [Digital Makeup](#digital-makeup), [Visual Dubbing](#visual-dubbing)
- [Finishing](#finishing): [Digital Intermediate](#digital-intermediate), [Audio Post-Production](#audio-post-production), [Retiming](#retiming), [Day for Night](#day-for-night), [Period Look](#period-look), [Film Restoration](#film-restoration), [Forensic Video Enhancement](#forensic-video-enhancement)

## Compositing

### Plate Preparation

**Use for:** clean footage for tracking, compositing or editing.

1. List what must go: wires, markers, rigs, crew or the original subject.
2. Build a clean background from an empty take; where none exists, merge the unobstructed parts of several frames.
3. Hold the area still by stabilizing it, or track the repair into place.
4. Paint one frame; carry the repair to the others with the tracked motion.
5. Restore the original motion if the area was stabilized.
6. Remove flicker; match the grain of the original.
7. Play the shot at full speed; correct what still moves or shimmers.

**Watch for:** paint made separately on every frame, which flickers when the shot plays.

**Source:** [Techniques for removing wires](https://www.fxguide.com/fxfeatured/the_art_of_wire_removal/), [Compositing software user guide](https://thefoundry.s3.amazonaws.com/products/nuke/releases/17.1v3/Nuke17.1v3_UserGuide.pdf)

### Matchmove Integration

**Use for:** adding digital objects, simulations or backgrounds to footage from a moving camera; also augmented reality.

1. Film a lens grid with the lens of the shot; gather set measurements or a scan.
2. Remove the lens distortion from a working copy of the plate.
3. Track fixed features; use a separate marker pass where the clean picture offers none.
4. Solve the camera; set scale, origin and ground plane.
5. Overlay test geometry; reject a solve that slides.
6. Track moving bodies and objects within the solved space.
7. Animate or simulate against simple copies of the real set; render those copies as holdouts, which mask objects behind them, and as shadow catchers, which receive only shadows.
8. Render the digital elements larger than the frame (overscan); apply the original lens distortion to them only.
9. Merge them over the untouched original plate.

**Watch for:** redistorting the whole composite softens the original picture.

### Stabilize, Work, Restore Motion

**Use for:** paint, screen content, warps and patches on a moving surface.

1. Remove lens distortion; track the surface as a point, plane, mesh or 3D shape.
2. Cancel its motion, or unwrap it to a fixed texture, so that the area holds still.
3. Clean, paint, replace or warp the still area.
4. Apply the original or target motion to the finished work.
5. Rebuild motion blur, focus, reflections and grain; restore lens distortion.
6. Check the edges and drift at full speed.

**Watch for:** a sharp capture with short exposure tracks best; add the motion blur back at the end. A picture that lies deeper than the surface, such as the view through a window, needs the matched camera instead.

### Matte Extraction

**Use for:** separating a subject from its background with a matte, a mask that sets how opaque each pixel is, for film, video calls, broadcast, games or design.

1. Choose the method: colored screen (chroma key), narrow-band sodium light, a separate matte pass, or a matting model.
2. Light the subject for the final scene; light the screen evenly and apart from the subject.
3. Convert the footage from its true input color space.
4. Mask out everything far from the subject with a garbage matte.
5. Extract a solid core and a soft edge separately; give a matting model a rough guide mask.
6. Rotoscope what fails, that is, trace it frame by frame.
7. Remove screen color spilled onto the subject (despill); restore natural edge color.
8. Combine the mattes; check hair, motion blur and glass over light and dark backgrounds.
9. Deliver the foreground with its alpha channel.

### Lighting Match

**Use for:** making a digital object belong to a filmed, photographed or already approved picture.

1. Lock the background; choose one approved frame as the target.
2. Load the recorded light; view it on a gray ball and a chrome ball.
3. On the gray ball, match brightness and color, then shadow direction and softness; on the chrome ball, match the position and strength of the highlights.
4. Render a digital twin of a real object that was filmed in the scene; adjust the light until both agree.
5. Freeze the light; adjust the material of the new object.
6. Place it beside the target; compare color, light and surface response in turn.
7. Swap it for the real object; repeat until the change is invisible.
8. Begin creative lighting only after the match is approved.

**Watch for:** judging an unproven material in unproven light hides which one is wrong.

### Relighting

**Use for:** changing the light on filmed people, products or places after the shoot.

1. Film with flat, even light if relighting is planned; record camera tracking and depth or extra views.
2. Cut out the subject.
3. Estimate or reconstruct its shape: surface normals, a rough 3D copy or a multi-camera model.
4. Separate the surface color from the recorded light.
5. Check the maps for flicker; stabilize them.
6. Place the footage and its shape in the finished 3D scene.
7. Light subject and scene together; cast shadows both ways.
8. Apply the new light to the original footage; preserve its fine detail.

**Watch for:** hard shadows and clipped highlights in the footage cannot be fully removed.

### Multipass Compositing

**Use for:** combining render layers and filmed elements into one adjustable picture.

1. Split the scene into layers by object, distance and light; name them consistently.
2. Render each layer in linear light with separate passes, or AOVs (arbitrary output variables), for diffuse, specular and other light; reuse layers that never change.
3. Rebuild the full picture from its passes; confirm that it equals the direct render, called the beauty.
4. Remove filmed lens flare only where new content will cover it.
5. Merge from back to front; adjust isolated areas through mattes.
6. Add haze by depth.
7. Apply shared lens effects last: defocus, bloom, flare, then grain; restore the flare that was removed.
8. Drive flare from real bright sources; hide it when foreground objects cover them.
9. Compare with the untouched plate; toggle each layer off and on.

### Effects Compositing

**Use for:** energy beams, magic, trails and other invented effects around filmed performers.

1. Block the scale and motion of the effect in concept art and previsualization; use them to guide the shoot.
2. Track the camera, the performers and the set, so that the effect can move with them and light them.
3. Build the base shape of the effect; approve it.
4. Add secondary elements driven by its motion, such as particles, dust or flames.
5. Light it from the reference recorded on set; add the light that the effect itself casts.
6. Render depth layers as separate passes.
7. Test the layers in a rough composite; then finish the final one.

**Source:** [Making a magic effect step by step](https://beforesandafters.com/2021/05/05/step-by-step-making-magic-for-a-discovery-of-witches/), [Making a magic blast](https://beforesandafters.com/2021/03/24/how-to-make-a-magic-witch-blast/)

### Split-Screen Compositing

**Use for:** twins, repeated performers, dangerous contact and group shots recorded in parts.

1. List the elements in the order in which they join the picture.
2. Lock the camera, or program a repeatable move; fix focus, exposure and light.
3. Film everybody together, or with a double, as a guide.
4. Film each part alone; film the empty set.
5. Use pads or stand-ins for dangerous contact, and mark each contact point.
6. Choose takes by shared timing; retime them slightly if needed.
7. Join the parts away from faces and contact; keep the real shadows.
8. Animate a crop across the finished picture if the shot needs a camera move.

**Watch for:** a later crop costs resolution, so frame wider and record larger than the final picture.

### Invisible Cut

**Use for:** long takes, transformations, vanishing objects, fake mirrors and scene transitions.

1. Split the action into short, safe parts; choose the best camera support for each.
2. Place each join where something hides it: a passing object, fast motion, darkness or a held pose.
3. Record the camera, light and pose at every join.
4. Rehearse any camera handoff or swap that happens inside one take, such as a Texas switch, in which a performer and a double trade places unseen.
5. Film each part with overlap at both ends.
6. Align the parts; join them at the best matching frame.
7. Recover both cameras and move one virtual camera between them where the viewpoints differ.
8. Bridge the pose with a short morph or a digital double.
9. Match speed, blur and grain; play the join at full speed.

**Watch for:** stretching one flat picture into another cannot create the parallax of a real move.

### Set Extension

**Use for:** partial sets, stages and rooms continued by digital or painted scenery.

1. Choose where the real set ends and the digital one begins; keep as many real elements as possible.
2. Film the set; scan it.
3. Use the scan as the base of a rough layout; approve the layout.
4. Build 3D models where the scenery is close or the camera moves far.
5. Project paintings onto simple geometry, or place them on flat cards, for the distance.
6. Add moving elements, such as water, haze and people.
7. Light, render and composite; show the shot for approval while it can still change.

**Source:** [Building digital environments](https://beforesandafters.com/2021/01/28/building-vfx-environments-get-these-pro-tips-from-hybride/), [Extending the sets of a period series](https://www.fxguide.com/fxfeatured/brainstorming-more-vfx-on-boardwalk-empire/)

### Digital Augmentation

**Use for:** a puppet, makeup or prop that works on camera except for a few features.

1. Decide what the real object cannot do; build and film the rest for real, with tracking markers.
2. Scan the object; record the light on set.
3. Test its range of motion; keep the digital version within the same limits.
4. Track the footage; match the digital version to it.
5. Light and render the digital parts from the recorded light.
6. Remove the markers; prepare the edges for the blend.
7. Composite over the original; keep every real feature and highlight that still works.

**Source:** [Adding digital parts to a made-up face](https://beforesandafters.com/2021/03/26/what-it-takes-to-make-visions-face/), [Mixing a puppet with its digital version](https://beforesandafters.com/2024/04/29/heres-how-practical-slimer-puppetry-was-mixed-with-cg-for-ghostbusters-frozen-empire/)

### Stand-In Replacement

**Use for:** creatures and other digital characters represented on set by something cheap.

1. Fix the size of the digital character early; test it on set with flat cutouts.
2. Build a stand-in to that size, or slightly smaller, so that the digital version covers it; pad one for stunts.
3. Rehearse with the stand-in to set eyelines, timing and contact.
4. Film a pass with the stand-in; use separate weighted or furry pieces where performers touch the character.
5. Repeat the shot without the stand-in; film a clean plate.
6. Cover the stand-in with the digital version, or paint it out.

**Watch for:** colored light that the stand-in reflects onto performers and set.

**Source:** [Stand-ins for a giant digital dog](https://beforesandafters.com/2021/12/01/behind-the-stuffies-and-stand-ins-used-to-make-clifford-the-big-red-dog/), [Puppet stand-ins on set](https://beforesandafters.com/2020/07/20/behind-the-scenes-with-the-on-set-stand-ins-in-his-dark-materials/)

## Performance Replacement

### Face Replacement

**Use for:** stunt doubles, recasting and digital characters in film, games and advertising.

1. Obtain the recorded, specific and informed consent of both performers; clear likeness, footage, data and labor rights.
2. Choose the method: a tracked 2D patch or face-swap model for near-frontal views, a full 3D head for orbiting close-ups.
3. Cast a double of similar build and head shape; direct the full scene with tracking marks.
4. Record the replacement face with the same angles, light and lines, preferably in the same place.
5. Scan the head, or build a consented training set that covers every angle and expression.
6. Track the head; align the new face or head with the skull, not with loose skin.
7. Transfer the expression; approve it before refining the surface.
8. Insert the result through a matte; match color, focus and grain, and blend at natural edges.
9. Check the likeness, eyes and flicker in motion; store the consent record with the shot.

**Watch for:** consent to one use does not cover another. Test each stage alone, because blending hides tracking errors.

### Body Replacement

**Use for:** a missing limb, altered body or suited character.

1. Obtain consent and clear rights as in [Face Replacement](#face-replacement).
2. Scan the performer in the final costume; mark the part to be replaced, for example with a solid color.
3. Film the performance with witness cameras; film a clean plate of every take.
4. Track the camera and the body.
5. Restore the background behind the removed part; paint a key frame and carry it with the camera motion.
6. Cut out the objects in front of that part; put them back over the repair.
7. Fit, light and render the replacement.
8. Composite with soft edges.

**Source:** [Making a partly digital robot](https://www.fxguide.com/fxfeatured/ex-machina-the-making-of-ava/), [Removing the legs of a performer](https://beforesandafters.com/2024/07/08/erasing-lieutenant-dans-legs-from-the-point-of-view-of-a-digital-artist-on-forrest-gump/)

### Digital Re-Aging

**Use for:** de-aging or aging one role across many years.

1. Obtain the [informed consent](https://www.sagaftra.org/sites/default/files/sa_documents/DigitalReplicas.pdf) of the performer or of the estate.
2. Collect dated reference; sort it by age, angle and light.
3. Test the method by recreating a known shot from the target age.
4. Scan the face and its expressions; build a present-day version and one at the target age.
5. Film the performance with extra cameras that help to track the head.
6. Match the present-day version to the performance first; then transfer the motion to the target age.
7. Compare the result with reference from the same angle, and beside the original take.
8. Blend, light and composite; treat the hands and other visible skin too.

**Source:** [Methods for de-aging a lead actor](https://beforesandafters.com/2024/01/14/heres-the-different-tech-and-artistry-industrial-light-magic-employed-to-de-age-harrison-ford-for-indiana-jones-and-the-dial-of-destiny/), [De-aging without markers](https://www.fxguide.com/fxfeatured/de-aging-the-irishman/)

### Digital Makeup

**Use for:** aging, wounds, tattoos and repairs on a moving face.

1. Obtain the [informed consent](https://www.sagaftra.org/sites/default/files/sa_documents/DigitalReplicas.pdf) of the performer.
2. Place tracking dots where the change needs them; film the performance.
3. Film a double in the same position as a reference for light and skin texture.
4. Develop the look; approve it.
5. Track the face, or compute the motion of its pixels (motion vectors).
6. Paint one reference frame; carry the paint through the shot with that motion.
7. Paint a new reference frame where the carried paint drifts or softens.
8. Composite over the original; keep its expression lines and highlights.

**Source:** [Aging an actor with digital makeup](https://beforesandafters.com/2019/05/15/ageing-captain-america-endgame-digital-make-up/), [Carrying paint with motion vectors](https://beforesandafters.com/2020/07/28/everything-you-wanted-to-know-about-the-history-of-nukes-smart-vectors/)

### Visual Dubbing

**Use for:** translated films, corrected lines, games and training videos whose mouth movement must match a new voice.

1. Obtain consent for the altered face and for any cloned or synthetic voice; clear the script and footage.
2. Adapt the new lines for meaning, length and mouth shapes; approve them.
3. Record or synthesize the voice; approve performance and pronunciation.
4. Align the voice with the picture.
5. Generate the mouth and jaw movement from the voice, or animate it.
6. Composite only the changed area onto the original face.
7. Inspect teeth, tongue, color, beard edges and body language.
8. Mix the voice into the scene; have a native speaker approve the result.
9. Store the script, voice, face and mix as separate versions.

## Finishing

### Digital Intermediate

**Use for:** turning an approved cut into color-managed masters for cinema, television, game trailers or the web.

1. Declare the input, working and output color spaces for the whole project.
2. Prove an unedited round trip: import, convert, export and compare.
3. Conform the locked cut from the original files or lossless scans.
4. Convert every source explicitly into the working space.
5. Balance the shots; match them within each scene.
6. Grade the creative look on a calibrated display, viewed through the output transform.
7. Convert once for each delivery through its matching output transform.
8. Check every master from start to end in its own viewing condition; archive the graded original.

**Watch for:** a display conversion baked into the working files cannot be cleanly undone.

### Audio Post-Production

**Use for:** the complete soundtrack of a film, series, game cinematic or restored silent footage.

1. Spot the locked picture; list dialogue, effects, ambience and music cues.
2. Edit the production dialogue; repair noise.
3. Rerecord unusable or missing lines in sync with the picture (ADR, automated dialogue replacement).
4. Record footsteps, props and movement as Foley.
5. Build the sound effects and ambience; edit the music.
6. Premix dialogue, effects and music separately.
7. Balance the final mix in a calibrated room.
8. Export the full mix and separate dialogue, music and effects stems; check loudness and sync.

**Watch for:** reconstructed sound taken as fact; for silent historical footage, use a skilled lip-reader for visible speech and label every added sound as interpretation.

### Retiming

**Use for:** slow motion, speed ramps and frame-rate conversion.

1. Capture at a higher frame rate where the slowdown is planned.
2. Set the speed curve; preview it with simple frame blending.
3. Generate the in-between frames from motion estimation (optical flow).
4. Separate foreground from background with a matte where pixels drag between them.
5. Set the shutter time to rebuild motion blur for the final speed.
6. When the edit changes the speed of an effects shot, retime its [stored simulation](https://beforesandafters.com/2021/03/24/how-to-make-a-magic-witch-blast/) as well.

**Source:** [How optical flow is used](https://www.fxguide.com/fxfeatured/art_of_optical_flow/), [Retiming tool reference](https://learn.foundry.com/nuke/content/reference_guide/time_nodes/kronos.html)

### Day for Night

**Use for:** night scenes filmed at dusk or in daylight.

1. Choose a time and angle with directional light; keep bright sky out of the frame.
2. Underexpose moderately, or expose normally and darken in the grade; keep shadow detail and protect the highlights.
3. Do tracking, keying and effects while the detail is readable.
4. Replace or darken the sky; add practical lights and their spill.
5. Last, over the whole composite, lower exposure and saturation and shift the color, often toward blue.
6. Check on the darkest and brightest displays that viewers will use.

### Period Look

**Use for:** work that must look as if it came from an earlier medium; also games with a retro style.

1. Collect and sort authentic examples, including the original equipment or media.
2. Find out what limited the originals; turn those limits into rules, such as a fixed pixel grid.
3. Test the look early on the largest screen that will show it.
4. Make the work inside those rules.
5. Finish the picture clean; raise contrast and sharpness if the old medium will soften them.
6. Record the finished picture onto the real medium and capture it back; for pixel art, enlarge it without smoothing.
7. Repeat the pass with other settings; choose the best result.

**Source:** [Recording a finished sequence to videotape](https://beforesandafters.com/2026/12/29/a-graphic-opening-in-vhs/), [Recreating old game graphics](https://beforesandafters.com/2023/05/23/how-turning-off-the-rasterize-button-helped-make-the-tetris-retro-pixel-art-scenes-possible/)

### Film Restoration

**Use for:** damaged or faded film, video, sound and photographs.

1. Clear the rights; find the earliest and most complete surviving elements.
2. Compare the elements; document the choice and the original look.
3. Clean and repair the physical film.
4. Scan at a resolution that captures the original detail; store the raw scan unchanged.
5. Align and recombine separate red, green and blue records where the original used them.
6. Stabilize the picture and remove flicker.
7. Repair dust, scratches and missing areas; keep the original grain.
8. Restore color from documented references; restore the sound.
9. Export preservation and viewing masters; record every intervention.

**Watch for:** sharpening or generated detail makes a new picture, not a restoration.

### Forensic Video Enhancement

**Use for:** making unclear security, accident, sports or archive footage easier to examine.

1. Obtain the original file or the least compressed copy; preserve it unchanged and record its hash, a digital fingerprint that reveals any change.
2. Write down the question before processing.
3. Work on a copy; confirm the true frame rate, aspect ratio and frame order.
4. Stabilize on the subject; crop, enlarge and slow the view.
5. Adjust levels and reduce noise in small, documented steps.
6. Compare every enhanced frame with the original.
7. State what the footage shows, what it does not show, and what remains uncertain.

**Watch for:** interpolation and generative upscaling can invent detail; never read faces, text or facts from it.
