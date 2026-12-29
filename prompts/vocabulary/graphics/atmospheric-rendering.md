# Atmospheric Rendering

## Solar Sky Ephemeris

- Physically based sun and sky intensity
- Skybox (a cube of pictures around the scene, always drawn at the back, with sky, mountains, and other things the player never reaches)
- Equirectangular image / lat-long (every direction in one 2:1 picture, like a world map; the usual form of skies, HDRIs, and 360 video; stretched at top and bottom)
- Animated environment map (a 360-degree video lights 3D things and shows in their reflections, frame by frame; if its brightness is clipped, add lamps for what is lost)
- Dynamic time-of-day solar ephemeris (continuous sun/moon elevation, sky scattering, shadow angles, and exposure across diurnal cycles)

## Atmospheric Scattering

- Atmospheric scattering (Rayleigh / Mie)
- Aerial perspective / atmospheric perspective (with distance, contrast drops and color shifts toward the sky's; of two shapes drawn the same size, the hazier looks farther and bigger)
- Height fog
- Atmosphere build-up (haze thickens and takes the color of what is destroyed as a fight goes on, so the room shows progress; decide when it clears)
- Haze vs. fog (a thin, even veil that reveals light beams but keeps the subject clear vs. a dense cloud that hides it; choose by what must stay visible)
- Glow in fog vs. bloom (droplets scatter a lamp's light into a wide halo in the air itself vs. a glow added to the picture; the thicker the fog, the wider)
- Volumetric lighting / god rays / light shafts (beams show only where the air holds dust, mist, or smoke, so add that first; solid objects cut dark streaks through them)
- Screen-space radial blur vs. shadow-map volumetric light shafts

## Volumetric Participating Media

- Volumetric fog / froxels (fog kept in 3D cells that fill the camera's view; light it from the same lamps and probes as the characters, so all agree)
- Fog volume / density volume (a bounded region of smoke, fog, or cloud stored as density at each point, so objects can sit inside it; a mesh can be filled to make one)
- Negative fog density / subtractive fog volume (a moving shape removes fog where they overlap, so a blast seems to blow a hole without a new simulation)
- Low-resolution lighting volume (a coarse, hidden copy of a fire lights the scene and its own smoke, as soft light hides the lost detail; the camera sees the full one)
- Fog cards / fog planes vs. volumetric fog (mist painted on flat, see-through planes, cheap but fake from the side or inside, vs. fog computed in 3D, which catches light and shadow)
- Temporal froxel reprojection with blue-noise depth jittering
- Volumetric clouds
- Self-shadowing (an object or cloud blocks light from its own other parts, so a backlit plume turns dark; without it, smoke looks flat and weightless)
- Participating media (fog, smoke, dust, or murky water that absorbs and scatters light passing through; the thicker it is, the softer the light inside)
- Homogeneous vs. heterogeneous medium (fog of one even density, which can pass for water or distance, vs. density that varies, which shows wisps and puffs)
- Henyey-Greenstein phase function
- Extinction / absorption / out-scattering (haze absorbs light or knocks it off its path; the loss grows with density and distance, the optical depth; fade by that, not evenly)
- Null-scattering / delta tracking / multiple scattering approximation
- Single vs. multiple scattering (light bounces once inside a cloud vs. many times, which makes it look bright yet thick; with only one bounce, clouds come out too dark)
