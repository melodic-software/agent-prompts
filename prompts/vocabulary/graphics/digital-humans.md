# Digital Humans

## Person vs. Picture

- Person vs. picture of the person (shape, skin, eyes, hair, and motion belong to the person; light, camera, and processing do not; name which changed before judging)
- Shadow change vs. face change (moving the lamp can alter a picture of a face more than swapping the person does, so better shadows do not prove a better face)
- Light / albedo ambiguity (albedo is skin's color; one image cannot split dark skin in bright light from light skin in dim light, or rough skin from a large lamp)
- Portrait distance distortion (a close camera enlarges the nose and shrinks the ears; look at a face and its reference from the same distance)
- Skin tone test set (the same light and camera tried on light, medium, and dark skin, because a method tuned on one tone can fail on the others)

## Likeness Fidelity

- Uncanny valley (a figure that is almost human but not quite makes people uneasy; the effect appears only under some conditions)
- Perceptual mismatch (parts of one figure look real to different degrees, such as artificial eyes in a lifelike face; a well-supported cause of the uncanny valley)
- Behavioral realism vs. form realism (how lifelike a figure moves and reacts vs. how real it looks; judge each alone, as better looks may not make poor motion convincing)
- Perceptual expertise (long practice with one kind of thing, like faces, sharpens the eye for small differences; check the familiar more strictly than the invented)
- Likeness reference board (photos of one person from many angles, ideally from one session, so that light, lens, and age match)
- Digital double (a computer-made copy of an actor, built from detailed scans)
- Neural face swap / deepfake vs. CG head (a trained model repaints the face, weakest in full profile or behind a hand, vs. a 3D model that keeps its shape from any angle)
- Digital re-aging / de-aging (a face is made older or younger yet stays the same person; hands, neck, posture, and movement have to match the new age)

## Face Capture

- Light stage (a dome of many controlled lamps around a person; photos under known light give the shape, color, and shine of the skin)
- One light at a time / OLAT (photos with a single lamp on each time; the digital face is rendered in the same light and compared lamp by lamp)
- Cross-polarized vs. parallel-polarized photos (filters on lamp and camera remove the surface shine or keep it; the difference of the two is mostly the shine)
- Spherical gradient illumination (four smooth light patterns around a face; comparing the photos tells which way each spot of skin faces)
- Volumetric capture / 4D capture (many cameras record a performance as moving 3D, seen from any side; it only replays what was filmed, so new acting needs a posable model)
- Head-mounted camera / HMC (a small helmet camera films the face while the body moves freely; a loose helmet shakes the picture, and turning the head changes the light)
- Rigid stabilization / face stabilization (the movement of the whole head is removed from a face capture, so that only the expression remains and can go on another head)
- Template fitting / registration (one standard face mesh is bent to match each scan, so that textures and expressions can be shared between faces)
- Morphable face model (one face mesh with directions of change learned from many scans; mixing them gives new faces)
- Solve vs. retarget (recorded movement is fitted to the performer's own digital copy vs. passed on to another character; check the first before the second)
- Facial retargeting (an actor's expression moves to a differently built face; match its meaning, not its exact shape: a chimpanzee's bared teeth can show fear)

## Form of the Face

- Planes of the head (the head simplified into flat surfaces, so that its large shapes and shadows can be judged)
- Facial landmarks in sculpting (repeatable anatomical anchor points whose pairwise distances and angles are measured against the reference)
- Facial asymmetry (hardly any face is an exact mirror of itself, and expressions are often uneven too; perfect symmetry can look artificial)
- Eyelid crease and epicanthal fold (the fold in the upper lid and the one that can cover the inner corner of the eye; both differ between people and matter for likeness)
- Mouth bag / mouth socket (the closed pocket behind the lips that holds teeth, gums, and tongue)

## Skin

- Skin layers (a thin oily film gives part of the shine; the epidermis below it holds most of the brown pigment, and the dermis under that holds the blood)
- Diffusion profile (a curve that says how far each color of light spreads under a surface before it comes out; in skin, red spreads farthest)
- Scattering distance / mean free path (the setting, one value per color, for how far light travels under the surface)
- Normalized Burley diffusion (a short formula for the diffusion profile that keeps the total light the same)
- Separable subsurface scattering (the skin blur is done in two quick passes, one along each direction, instead of over a whole area)
- Pre-integrated skin shading (skin softness is looked up in a prepared table by lamp angle and surface curvature, so no blur is needed)
- Dual specular lobes (a broad and a tight highlight added together, because one alone does not match the shine of skin)
- Shine by region / T-zone (forehead and nose are oilier and usually shine more than the cheeks; lips and eyelids have a shine of their own)
- Hybrid normals / separate diffuse and specular normals (a soft relief for light from under the skin and a sharp one for the shine)
- Skin microgeometry (relief finer than pores, which shapes the highlights; it smooths out where skin is stretched and gets rougher where skin is squeezed)
- Pore occlusion with a cavity map (a map of tiny pits dims the shine inside pores; it must fade at shallow viewing angles)
- Hemoglobin and melanin maps (skin color built from blood and brown pigment, so that a face can flush or go pale)
- Skin tone vs. skin hue (how light or dark vs. how red or yellow; two people can match in one and differ in the other)
- Monk scale vs. Fitzpatrick type (ten shades chosen to represent many people vs. six types of how skin reacts to sun, often borrowed as a color scale)
- Individual typology angle / ITA (a number for skin tone, computed from measured lightness and yellowness; it leaves out redness)
- Translucency bias (treating a soft glow as the mark of all human skin, although it stands out mainly in young, fair skin)

## Eyes

- Sclera, iris, and cornea (the off-white, finely veined part of the eye, its colored part, and the clear front that bends light and mirrors lamps sharply)
- Corneal refraction (the iris lies behind a clear dome that shifts its image as the view turns; an iris painted flat on the eyeball lacks this depth)
- Limbus vs. limbal ring (soft cornea-sclera border vs. dark ring around the iris that shifts with corneal refraction; some texts use both names for the ring)
- Iris caustic (a bright patch on the side of the iris away from the lamp, where the cornea gathers the light)
- Pupil dilation and constriction (pupils widen in the dark or with strong feeling and shrink in bright light; a size that never changes looks lifeless in close-up)
- Tear line / tear meniscus (the thin wet edge between eyeball and lid; it catches highlights and softens the border)
- Lacrimal caruncle (the small pink bump in the inner corner of the eye; tears gather there, so it is one of the shiniest spots of a face)
- Eye reflection occlusion (lids and lashes block part of what the eye would mirror; without it the eye does not seem to belong to the face)
- Dead eyes (a face looks as if nobody were behind it; check gaze, eye darts, lids, brows, and eye light before reworking the rest)

## Teeth

- Enamel and dentin (a see-through, shiny outer layer over a core that gives a tooth most of its color; light spreads inside both)

## Face Motion

- Saccades vs. fixations (quick jumps of the eyes to a new point vs. the nearly still rests between them)
- Eye darts (small animated saccades on top of the direction of the look, so that a character seems to think)
- Vergence (both eyes turn inward to meet on a near target; the nearer it is, the more they turn)
- Lid saccades (the lids follow the eyeball when it looks up or down)
- Blink asymmetry in time (the lid closes fast and opens more slowly; equal halves look less natural)
- Facial idle (what a face does while it is not acting, such as eye darts and slight signs of a mood)
- Onset, apex, and offset (the rise, peak, and fade of an expression; changing their length changes how genuine a smile seems)
- Micro-expression (over within half a second, or within a fifth in stricter definitions; not the same as a faint expression)
- Soft eyes (the lids and the skin around the eye are pushed and pulled as the eyeball turns)
- Upper-face motion (brows, lids, and eyes have to act too while a character speaks; lip-sync alone leaves them still, and the face looks stiff)
- Sticky lips (lips peel apart little by little in speech instead of opening all at once)
- Wrinkle maps (extra relief pictures for a stretched and a squeezed face, faded in by region)
- Animated delta maps (textures that store only the change from the resting face, so they can be small)
- Tension-driven blood flow (skin color changes with how far the skin is stretched or squeezed at that moment)
