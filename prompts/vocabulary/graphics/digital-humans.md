# Digital Humans

## Realism, Likeness, and Reference

- Uncanny valley (a figure that is almost human but not quite makes people uneasy; the effect appears only under some conditions)
- Perceptual mismatch (parts of one figure look real to different degrees, such as artificial eyes in a lifelike face; a well-supported cause of the uncanny valley)
- Planes of the head (the head simplified into flat surfaces, so that its large shapes and shadows can be judged)
- Facial landmarks in sculpting (places that are easy to find, such as the cheekbone arch or the fold beside the nose; distances and angles between them are compared with the reference)
- Likeness reference board (photos of one person from many angles, ideally from one session, so that light, lens, and age match)
- Portrait distance distortion (a close camera enlarges the nose and shrinks the ears; look at a face and its reference from the same distance)
- Digital double (a computer-made copy of an actor, built from detailed scans)
- Publicity and personality rights (rights of the person in the picture; the photographer's open license does not cover them)

## Face Capture

- Light stage (a dome of many controlled lamps around a person; photos under known light give the shape, color, and shine of the skin)
- One light at a time / OLAT (photos with a single lamp on each time; the digital face is rendered in the same light and compared lamp by lamp)
- Cross-polarized vs. parallel-polarized photos (filters on lamp and camera remove the surface shine or keep it; the difference of the two is mostly the shine)
- Spherical gradient illumination (four smooth light patterns around a face; comparing the photos tells which way each spot of skin faces)
- Morphable face model (one face mesh with directions of change learned from many scans; mixing them gives new faces)

## Skin

- Diffusion profile (a curve that says how far each color of light spreads under a surface before it comes out; in skin, red spreads farthest)
- Scattering distance / mean free path (the setting, one value per color, for how far light travels under the surface)
- Normalized (Burley) diffusion (a short formula for the diffusion profile that keeps the total light the same)
- Separable subsurface scattering (the skin blur is done in two quick passes, one along each direction, instead of over a whole area)
- Pre-integrated skin shading (skin softness is looked up in a prepared table by lamp angle and surface curvature, so no blur is needed)
- Dual specular lobes (a broad and a tight highlight added together, because one alone does not match the shine of skin)
- Hybrid normals / separate diffuse and specular normals (a soft relief for light from under the skin and a sharp one for the shine)
- Skin microgeometry (relief finer than pores, which shapes the highlights)
- Pore occlusion with a cavity map (a map of tiny pits dims the shine inside pores; it must fade at shallow viewing angles)
- Hemoglobin and melanin maps (skin color built from blood and brown pigment, so that a face can flush or go pale)
- Vellus hair / peach fuzz (very fine, short facial hair that shows as a soft edge against the light)

## Eyes

- Sclera, iris, and cornea (the white of the eye, its colored part, and the clear front that bends light and mirrors lamps sharply)
- Limbus / limbal ring (the dark ring around the iris; the cornea bends light away from it, so it changes with the lamp and the viewing angle)
- Iris caustic (a bright patch on the side of the iris away from the lamp, where the cornea gathers the light)
- Tear line (the thin wet edge between eyeball and lid; it catches highlights and softens the border)
- Eye reflection occlusion (lids and lashes block part of what the eye would mirror; without it the eye does not seem to belong to the face)

## Face Motion

- Saccades vs. fixations (quick jumps of the eyes to a new point vs. the nearly still rests between them)
- Eye darts (small animated saccades on top of the direction of the look, so that a character seems to think)
- Facial idle (what a face does while it is not acting, such as eye darts and slight signs of a mood)
- Soft eyes (the lids and the skin around the eye are pushed and pulled as the eyeball turns)
- Sticky lips (lips peel apart little by little in speech instead of opening all at once)
- Wrinkle maps (extra relief pictures for a stretched and a squeezed face, faded in by region)
- Animated delta maps (textures that store only the change from the resting face, so they can be small)
- Tension-driven blood flow (skin color changes with how far the skin is stretched or squeezed at that moment)

## Hair

- Groom (all hair curves of one hairstyle, brow, or beard, with their settings)
- Hair cards vs. strand-based hair (flat strips with many painted hairs vs. every hair drawn as its own curve, which looks better and costs more)
- R, TT, and TRT lobes (the three main ways light leaves a hair: mirrored off the surface, passed through, or mirrored once inside, which colors it)
- Hair multiple scattering (light passes from hair to hair, which gives light hair above all its depth and color)
