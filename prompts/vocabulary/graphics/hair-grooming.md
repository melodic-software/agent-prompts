# Hair Grooming

## Groom Structure

- Groom (all hair curves of one hairstyle, brow, or beard, with their settings)
- Guide hairs (a small number of hairs that are shaped or simulated; the many drawn hairs follow them)
- Hair cards vs. strand-based hair (flat strips with many painted hairs vs. every hair drawn as its own curve, which looks better and costs more)
- Painted hair vs. solid hair mesh (color on the scalp, flat in profile, vs. one fused shell, as many scans give, whose strands cannot part; use cards or strands up close)
- Strand LOD and card transition (progressive decimation and cross-fade from individual curves to alpha-tested hair cards at distance)

## Hair Geometry

- Clumps, flyaways, and frizz (hairs gathered into locks, single hairs that leave them, and small random bends along a hair; clumps add realism, and wet hair clumps more)
- Hairline and baby hair (the edge where the hair begins, and the short, fine hairs there that soften the change from hair to skin)
- Tightly coiled hair (centimeter-scale curls, spongy at the scalp and gathered into coils outward; most published hair methods target straight or wavy hair)
- Vellus hair / peach fuzz (very fine, short facial hair that shows as a soft edge against the light)
- Feather structure / rachis, barbs, and barbules (a shaft, its side branches, and their finer hooked branches; use textured cards far away, separate barbs only in close-ups)

## Hair Optics

- Eumelanin vs. pheomelanin (brown-black vs. reddish hair pigment; their amount and ratio set natural hair color, and with almost none the hair is white)
- R, TT, and TRT lobes (the three main ways light leaves a hair: mirrored off the surface, passed through, or mirrored once inside, which colors it)
- Marschner vs. Chiang hair BSDF (single-fiber R/TT/TRT lobe model vs. energy-conserving path-tracing model with artist-friendly controls)
- Fur vs. human-hair shading / medulla (fur has a thick inner core that scatters light, human hair hardly any; a human-hair shader misses fur's soft, saturated look)
- Hair multiple scattering (light passes from hair to hair, which gives light hair above all its depth and color)
- Dual scattering (approximates multiple scattering in hair as global forward scattering plus local backscattering)
- Deep opacity maps and deep shadow maps (layered transmittance maps capturing soft volumetric self-shadowing through dense hair strands)
