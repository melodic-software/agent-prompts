# Hair Grooming

## Groom Structure

- Groom (all hair curves of one hairstyle, brow, or beard, with their settings)
- Guide hairs (a small number of hairs that are shaped or simulated; the many drawn hairs follow them)
- Hair cards vs. strand-based hair (flat strips with many painted hairs vs. every hair drawn as its own curve, which looks better and costs more)
- Strand LOD and card transition (progressive decimation and cross-fade from individual curves to alpha-tested hair cards at distance)

## Hair Geometry

- Clumps, flyaways, and frizz (hairs that gather into locks, single hairs that leave them, and small random bends along a hair)
- Hairline and baby hair (the edge where the hair begins, and the short, fine hairs there that soften the change from hair to skin)
- Tightly coiled hair (centimeter-scale curls, spongy at the scalp and gathered into coils outward; most published hair methods target straight or wavy hair)
- Vellus hair / peach fuzz (very fine, short facial hair that shows as a soft edge against the light)

## Hair Optics

- Eumelanin vs. pheomelanin (brown-black vs. reddish hair pigment; their amount and ratio set natural hair color, and with almost none the hair is white)
- R, TT, and TRT lobes (the three main ways light leaves a hair: mirrored off the surface, passed through, or mirrored once inside, which colors it)
- Marschner and Chiang dual-scattering hair BSDF (physically based fiber scattering pairing single-strand lobes with forward and backward multiple-scattering approximations)
- Hair multiple scattering (light passes from hair to hair, which gives light hair above all its depth and color)
- Deep opacity maps and deep shadow maps (layered transmittance maps capturing soft volumetric self-shadowing through dense hair strands)
