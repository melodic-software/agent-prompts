# Cutscene Design

## Kinds of Story Scene

- Cutscene / cinematic (a part of a game that tells or sets a scene, usually while the player cannot act)
- Playable set piece (a big scripted event during which the player keeps control)
- Quick-time event / QTE (a prompt on the screen asks for the right button in a short time; it can pull the eyes away from the scene)
- Talking-head briefing (somebody explains the next task to the player; it loses attention easily)
- Cutscene as a change of pace (a scene slows the game down after a fight, or speeds it up after a quiet part)
- Pre-rendered FMV video vs. real-time in-engine cutscene trade-offs

## Control Handoff

- Cutscene-to-gameplay seamless camera handoff
- Pose and place mismatch (the player may stand anywhere when the scene begins, so the first cut can show a jump)
- Tempo match at the end (any feeling may close the scene, but its speed must fit the play that follows)
- Gameplay-to-cinematic animation blend (body and camera slide from one to the other instead of switching)
- Atomic cutscene skip with fast-forward world-state and audio mutation
- Return of control / control handoff test (playable check across entry, completion, skip, interrupt, and retry of camera, input, HUD, audio, grace window, and resumed state)

## Building the Scene in an Engine

- Animatic, layout, final (timed drawings, then simple figures with real cameras, then finished animation; each step is cheaper to change than the next)
- Virtual cinematography (filming with a virtual camera inside a 3D scene; once a performance is captured, camera angle, lens, and light can still be changed)
- Real-time multi-track sequencer choreography (camera, animation, audio, lighting tracks)
- Camera-cut track (the line in the timeline that says which camera we look through)
- Sub-sequence (a sequence placed inside a larger one, so that several people can work on parts of a scene)
- Overlapping shot clips (two clips side by side make a cut; laid over each other they make the camera travel between both views)
- Possessed vs. spawned scene actors (the scene borrows figures that already stand in the level vs. makes its own, which exist only while it plays)
- Cutscene pre-roll streaming and asset residency pinning before playback
- Deterministic offline movie-render capture with fixed-step lockstep and TAA warmup frames
