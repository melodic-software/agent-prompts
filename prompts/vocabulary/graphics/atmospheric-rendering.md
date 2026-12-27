# Atmospheric Rendering

## Solar Sky Ephemeris

- Physically based sun and sky intensity
- Skybox (a cube of pictures around the scene, always drawn at the back, with sky, mountains, and other things the player never reaches)
- Dynamic time-of-day solar ephemeris (continuous sun/moon elevation, sky scattering, shadow angles, and exposure across diurnal cycles)

## Atmospheric Scattering

- Atmospheric scattering (Rayleigh / Mie)
- Aerial perspective
- Height fog
- God rays / light shafts
- Screen-space radial blur vs. shadow-map volumetric light shafts

## Volumetric Participating Media

- Volumetric fog / froxels
- Temporal froxel reprojection with blue-noise depth jittering
- Volumetric clouds
- Participating media
- Henyey-Greenstein phase function
- Extinction / absorption / out-scattering
- Null-scattering / delta tracking / multiple scattering approximation
