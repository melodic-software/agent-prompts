# Game Feel

## Movement and Input Forgiveness

- Coyote time (a jump still counts for a moment after leaving the ledge)
- Jump buffering (a jump pressed just before landing fires on landing)
- Time to react vs. timing window (how long a danger is visible before the player must act vs. how early or late a press still counts)
- Input buffering / action queuing
- Air control / air strafing
- Variable jump height (the longer the press, the higher the jump)
- Initial jump velocity (the upward speed at takeoff; with gravity it sets how high and how long the jump goes)
- Terminal velocity (the greatest speed that a falling body reaches)
- Apex hang / gravity modulation (weaker pull at the top of the jump leaves more time to adjust the landing)
- Fast fall
- Acceleration curves
- Deceleration / friction curves
- ADSR movement envelope (Swink: attack, decay, sustain, release)
- Turn-around snapping / drift forgiveness
- Corner correction (a body that clips a corner is moved around it)
- Ledge forgiveness
- Step-up / step offset
- Slope handling
- Momentum preservation
- Weight / heft / weight transfer
- Inertia
- Input responsiveness / input sanitization
- Sub-100ms control-loop responsiveness threshold (a rule of thumb from office software; how much delay harms play depends on the game and the action)
- Input lag vs. input jitter (the time from a press to the visible answer vs. that time changing from moment to moment)
- Oil (one maker's word for quiet help that takes needless effort out of an action; juice adds, oil removes)

## Combat Feel and Tactile Feedback

- Hitstop / freeze frames (only the two fighters stop for a moment on a hit vs. the whole game stops; some players use both words for the same thing)
- Impact frame
- Hit confirmation
- Directional recoil
- Juice (constant, generous feedback to what the player does)
- Sense of agency vs. outcome / temporal binding (explicit felt authorship over an action and its effects vs. perceptual compression of the interval between action and outcome—an implicit measure that cannot be inferred directly from player comments or equated one-to-one with agency)
- Pseudo-haptic weight (a thing seems heavy because it moves less than the hand that moves it)
- Feedback layering (sound, visual, haptic)
- Aim assist / bullet magnetism
- Sticky reticle / reticle bloom
- Readability / telegraphing / anticipation cues
- Hitbox / hurtbox / pushbox
- Frame data (startup, active, recovery, frame advantage)
- Invincibility frames (i-frames)
- Hitstun / blockstun / knockback
- Hyper-armor / poise / stagger

## Kinetic Camera Juice

- Screen shake / trauma decay (hits raise a stored number, time lowers it, and the shake follows it)
- Impact FOV kick and punch-in zoom
- Hit-directional camera recoil and nudge
- Impact Dutch tilt and speed lines
- Hit-reactive chromatic pulse and flash framing
