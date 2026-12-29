# Video Editing

## Editorial Structure

- Murch's Rule of Six (emotion, story, rhythm, eye-trace, 2D/3D space)
- Cut milestones and approved cut (selects, assembly, rough, fine, picture lock; approved cut clears a version for named downstream use, not working cut or full lock)
- Cut, three senses (sequence edit version, join point between shots, or removal request; confirm sense before altering a timeline)
- Eye-trace continuity aligning focal landing zones across adjacent cuts
- Pacing modulation, air, and average shot length / ASL rhythmic control (vary how long shots run; where beats feel rushed, leave air: an empty pause)
- Fast cutting vs. overcutting (short shots add energy vs. change before viewers can read them; if so, widen the view or hold each shot until its action is clear)
- Reaction holds and cutting on emotional inflection over line ends
- Parallel editing and crosscutting interleaving simultaneous threads
- Structural paper edit and radio cut assembling dialogue spine first
- Scene economy / cutting shoe leather (entering late, exiting early, trimming dead air, and skipping footage of people only getting from place to place)
- Screenings, notes-triage discipline, and cut-version branching
- Cutting to performance (the cut follows the best acting, even when details do not match; one school of editing)

## Cutting Craft

- Match on action (cutting mid-motion to mask edits via momentum)
- Eyeline continuity and shot/reverse-shot conversational rhythm
- 30-degree rule preventing unintentional jump cuts on single subjects
- Motivated cut (a look, a sound, a move, or a story need calls for the new view, which must add something; without a reason the cut can feel jarring)
- Split edits — J-cuts vs. L-cuts (audio leads picture vs. audio trails picture)
- Match cut / match dissolve (two scenes are joined by a similar shape, called a graphic match, or by movement, sound, or idea; easier to notice than a match on action)
- Deliberate jump cuts, elliptical compression, and rhythmic smash cuts
- Overlapping editing (part of an action is shown again after the cut, to stretch a blow or reveal; in a match on action, repeat no more than about 3 frames)
- Hidden cut / invisible cut (takes joined in darkness, in a fast whip pan, or behind a passing object look like one shot; pose, camera speed, and light must match)
- Edit blindness (viewers miss a cut because they follow the story; cuts that keep continuity or land on sudden motion are missed more often)
- Morph / image morphing (one picture turns into another while its shapes bend to line up; to hide a cut, match pose, light, and background)
- Kuleshov effect (the same shot seems to mean something else depending on the shot beside it, so a blank face can read as hunger or grief)
- Dissolve, fade, and wipe (one shot melts into the next, sinks to or rises from a plain color, usually black, or is pushed out by a moving line)
- Iris in / iris out (a round mask opens to begin a scene or closes to end it)
- Superimposition / double exposure (two pictures lie over each other in one frame, each clearest where the other is dark; used for ghosts, visions, or one actor in two roles)
- Split screen / multi-image screen (several pictures share the frame; line an inset up with the view to show the same spot at another time)
- Holding an action vs. cutting away early (it is shown to its end so that viewers can feel it vs. left unfinished to push the story on)
- Unbroken take as proof (a feat or product demo shown from start to finish without a cut is easier to believe; a cut at the key moment invites doubt)
- Freeze frame (one frame is repeated so that the action seems to stop; it ends a story, stresses a moment, or gives time to name a person)
- Montage sequence (a stretch of time told in a few short, typical pictures; not the same as montage as a theory)
- Montage modes (metric, rhythmic, tonal, overtonal, intellectual)
- Constructive editing vs. creative geography (an event built only from details, never seen whole, vs. separate places joined so they seem to be one)
- Cutaways, insert bridges, and B-roll concealing dialogue splice edits (a brief look at something else also hides a mismatch, a swap, or an effect's limits)
- Cutting around (a weak, costly, or impossible moment is left out; shots before and after it, or a reaction, let viewers fill the gap)
- Audio pre-lap and sound bridges smoothing abrupt location transitions
- Hard cut vs. flash cut (a plain, instant change of shot; if the view barely changes, it is a jump cut, vs. a shot of a few frames, felt more than read)
- Reaction shot (someone responds; often stronger than the event itself)
- Pillow shot (a quiet view of a place or object between scenes, without the characters; what it means is disputed)
- Pan and zoom on stills / Ken Burns effect vs. 2.5D parallax move (a slow move over a still, perspective unchanged, vs. the still is cut into layers, holes filled, so near parts shift more)
- Punch-in / reframing in post (the edit enlarges part of the picture to tighten or hide a flaw; detail softens without spare pixels; 360-degree video allows any angle)

## Non-Linear Editing (NLE) Mechanics

- Three-point and four-point editing (in/out marks and fit-to-fill)
- Insert vs. overwrite track patching (ripple-push vs. fixed-duration)
- Core trim modes (ripple trim, roll edit, slip content, slide clip)
- Dynamic J-K-L transport trimming and top-and-tail cut precision
- Track locking, sync-lock propagation, and out-of-sync offset indicators
- Multicam clip grouping and sync (timecode jam-sync, waveform, slate)
- Retime vs. speed ramp vs. time warp (one new speed, or reverse, vs. gliding between speeds to stress a moment vs. a curve shifting chosen moments, to sync two takes)
- Nearest frame vs. frame blending vs. optical flow (at a new speed, frames repeat or drop, which stutters, vs. mix, which looks doubled, vs. are computed, which can warp where things cross)
- Dual-system audio sync, bin taxonomy, metadata tags, and markers
- Subclipping, pancake timeline assembly, and audition-stack alternates

## Non-Destructive Authoring Workflows

- Non-destructive edit timelines preserving camera-original masters intact
- Adjustment layers and re-orderable procedural modifier effect stacks
- Layer-stack timelines vs. directed-acyclic node-graph dataflow models
- Track timeline vs. keyframe dopesheet vs. speed/value graph editors (clips laid along time vs. a chart of when keys fall vs. curves, or F-curves, of value or speed; fix jerky or dull motion there)
- Nested sequence / precomp vs. pre-render (clips or layers grouped as one; a change inside shows wherever it is used, vs. a saved movie or image files, fast but frozen until redone)
- Offline proxy transcoding, online conform, and reconform (relinking proxies to masters and updating recuts while tracking invalidated VFX, color, and sound turnovers)
- Frame rate and time base (distinguishing capture rate from edit playback rate and rational tick bases; mixed rates require explicit pull-down or retiming rules)
- Image sequence (one numbered file per frame, so a stopped render can resume and bad frames can be redone; set frame rate and add sound when making the video)
- SMPTE timecode (drop-frame 29.97/59.94 vs. non-drop-frame counting)
- Source range vs. timeline range (original media span vs. edit placement; exchange media version, fps, time base, and endpoint inclusivity so notes survive recuts)
- Handles (extra source frames delivered before the in-point and after the out-point so transitions, trims, and VFX pulls remain flexible)
- Timeline interchange formats (EDL, AAF, XML, OpenTimelineIO / OTIO)
- Reference-movie visual diffing, timecode burn-ins, and turnover specs
- Locked reel conform checks against VFX pull lists and sound turnovers
- Change list (every change to picture and sound since the last turnover, so sound, VFX, and color teams can reconform their timelines)

## On-Screen Graphics

- Title sequence vs. main-on-end (a designed passage with the title and main names that sets a mood vs. the same placed after the story)
- Title card / intertitle (one full screen of words between shots)
- Single card vs. credit roll (one name has the screen to itself vs. the whole list moves up after the film)
- Lower third vs. super (a strip low in the picture that names a person or place vs. any text laid over moving pictures)
- Kinetic typography (words whose movement and timing carry part of the meaning)
- Hold time and recognition period (how long a text stays, counted from its words, plus extra seconds for noticing it; the second name comes from British advertising rules)
- Style frame (one finished still that shows how a moving graphic will look)
- Graphics package (the matching set of moving graphics for a show or channel)
- Bug vs. ident (a small logo that stays in a corner vs. a short moving logo between programs)
- Textless version (the picture without titles or burned-in words, so that other languages can add their own)
