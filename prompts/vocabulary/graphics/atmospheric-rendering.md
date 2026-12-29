# Atmospheric Rendering

## Solar Sky Ephemeris

- Physically based sun and sky intensity
- Skybox (a cube of pictures around the scene, always drawn at the back, with sky, mountains, and other things the player never reaches)
- Equirectangular image / lat-long (every direction in one 2:1 picture, like a world map; the usual form of skies, HDRIs, and 360 video; stretched at top and bottom)
- Dynamic time-of-day solar ephemeris (continuous sun/moon elevation, sky scattering, shadow angles, and exposure across diurnal cycles)

## Atmospheric Scattering

- Atmospheric scattering (Rayleigh / Mie)
- Aerial perspective / atmospheric perspective (with distance, contrast drops and color shifts toward the sky's; of two shapes drawn the same size, the hazier looks farther and bigger)
- Height fog
- Haze vs. fog (a thin, even veil that reveals light beams but keeps the subject clear vs. a dense cloud that hides it; choose by what must stay visible)
- Volumetric lighting / god rays / light shafts (beams show only where the air holds dust, mist, or smoke, so add that first; solid objects cut dark streaks through them)
- Screen-space radial blur vs. shadow-map volumetric light shafts

## Volumetric Participating Media

- Volumetric fog / froxels
- Fog volume / density volume (a bounded region of smoke, fog, or cloud stored as density at each point, so objects can sit inside it; a mesh can be filled to make one)
- Fog cards / fog planes vs. volumetric fog (mist painted on flat, see-through planes, cheap but fake from the side or inside, vs. fog computed in 3D, which catches light and shadow)
- Temporal froxel reprojection with blue-noise depth jittering
- Volumetric clouds
- Participating media (fog, smoke, dust, or murky water that absorbs and scatters light passing through; the thicker it is, the softer the light inside)
- Henyey-Greenstein phase function
- Extinction / absorption / out-scattering
- Null-scattering / delta tracking / multiple scattering approximation
