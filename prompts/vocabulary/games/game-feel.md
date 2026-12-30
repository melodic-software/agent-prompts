# Game Feel

## Movement Feel

- Game feel vs. juice (how controlling something feels from moment to moment vs. only the extra feedback on top; for stiff movement, tune before adding juice)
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
- Inertia (a heavy body needs visible time and force to start, stop, or turn; a giant that changes direction as fast as a person looks small)
- Optic flow (nearby things streaming past show how fast the view moves; empty sky, sea, or space can feel slow until cloud wisps, buoys, or dust go by)
- Input responsiveness / input sanitization
- Sub-100ms control-loop responsiveness threshold (a rule of thumb from office software; how much delay harms play depends on the game and the action)
- Input lag vs. input jitter (the time from a press to the visible answer vs. that time changing from moment to moment)
- Jank: dropped frames vs. rough behavior (late frames count too; web and app work means the first, games use both; clumsiness can be part of the charm; ask which is meant)
- Oil (one maker's word for quiet help that takes needless effort out of an action; juice adds, oil removes)

## Combat Feel

- Hitstop / freeze frames (only the two fighters stop for a moment on a hit vs. the whole game stops; some players use both words for the same thing)
- Impact frame (a stark, often one-color picture shown for a split second on a hit, while hitstop only pauses the fighters; at most three flashes a second)
- Impact feedback vs. hit confirm (whatever is struck answers at once with a jolt, mark, or sound vs. a fighting-game player checks that a hit landed before following it up)
- Damage states / destruction stages (an object looks cracked, then broken, before it is gone, so every hit counts and players see how much it can still take)
- Directional recoil
- Reaction force (whatever strikes, fires, or pushes is pushed back equally hard; on a hit, jolt the attacker's blade and shoulder, not only the target)
- Juice (constant, generous feedback to what the player does)
- Successive contrast (a peak feels bigger right after something smaller; darken, quiet, slow, or simplify the moment before it instead of raising the peak)
- Sense of agency vs. outcome / temporal binding (a player's felt authorship vs. action and result seeming closer in time; the two can disagree, and player comments do not show the second)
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
