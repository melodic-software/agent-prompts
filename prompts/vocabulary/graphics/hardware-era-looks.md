# Hardware-Era Looks

## Early Arcade Displays

- Vector display (glowing drawn lines without stair steps on empty black; strokes the beam draws slowly look brighter)
- Fixed bands of color on a black-and-white screen (a figure changes color as it crosses from one band into the next)
- Segmented LCD (each pose is a ready-made dark shape in the glass, on or off; figures jump from place to place)
- Golden-age arcade look (late 1970s to early 1980s: small bright figures in few flat colors, mostly on black, with the score at the top)
- Text-mode screen (letters and signs in one strict grid stand for walls and people; movement jumps cell by cell)
- 2D arcade look of about 1990 (large figures joined from many sprites, up to 15 colors plus transparent in each, dense shaded scenery)
- Flat-shaded polygon look (arcade 3D of the late 1980s and early 1990s: hard facets of one color each, no textures)

## 8-Bit Home Machines

- Early console with colors set line by line (wide blocks, horizontal bands of color, left half of the ground mirrored or repeated on the right)
- Attribute clash / color clash (8-bit home computers: two colors per 8x8 cell, so color jumps in squares around moving figures; some games drew all action in one color pair)
- Double-wide pixels / multicolor mode (dots twice as wide as high in exchange for more colors per cell, chosen from a fixed palette of 16)
- Composite artifact colors (fine dot patterns that turn violet, green, orange, or blue on a television; colored fringes at edges)
- Single-color sprites (each moving figure is one flat color; a second color needs another sprite on top)
- Three-color sprites (8-bit console: three colors plus transparent per sprite, background colors that change only on 16x16 squares, scenery from repeated tiles)
- Black-and-white desktop computer (small sharp black dots on paper white, patterns for gray, window frames around)
- Four-color PC, CGA-class (black, white, cyan, and magenta, or black, green, red, and brown or yellow; dot patterns for the rest)
- Sixteen-color PC, EGA-class (the same 16 fixed colors in most games, strong blue, cyan, red, and magenta next to brown; dithering for tones between)

## Handheld Screens

- Four-shade handheld (four steps from light to dark, tinted green by the screen; small figures that rely on clear outlines)
- Early color handheld (at most four colors per 8x8 square; neighboring squares switch sets sharply)
- Color handheld without a screen light (colors often brightened to stay readable on a dim screen, so they can look washed out on a lit one)
- Monochrome phone screen (low-resolution dark squares, each on or off, on gray-green; figures of a few squares)

## 16-Bit Era Hardware

- 16-bit console look (four or more hand-set tones per thing, two or more sliding layers, repeated tiles)
- 16-bit console with color blending (truly see-through water, fog, and light; soft color steps; slightly wide dots)
- 16-bit console with few color sets (four sets of 15 colors at once, harder shade steps, dithered dots or lines in place of see-through water)
- High-resolution 16-color computer (640x400, 16 colors chosen from 4,096: thin sharp lines, dithering between tones, mostly still pictures)
- 256-color PC, VGA-class (320x200 dots slightly taller than wide, long soft tone rows, scanned art)

## Early 3D

- Software-rendered PC 3D (256 colors, unsmoothed square-pixel textures, light that falls off in visible steps)
- Vertex jitter and affine texture warping (32-bit console 3D: corners snap from pixel to pixel, textures bend, dithered color)
- Quad-based 32-bit console 3D (models from four-cornered pieces, mesh of empty dots in place of see-through surfaces)
- Blurry-texture 64-bit console 3D (tiny textures stretched and smoothed by filtering, softened edges, steady corners, often fog)
- Early 3D accelerator look (late 1990s PC: smoothly filtered, slightly blurry textures, see-through glows and smoke, colored light, fog)
- Early computer-graphics look (1980s: mirror balls and hard shadows of Whitted-style ray tracing, flying chrome logos; to imitate it, omit soft shadows and bounced light)
- Jaggies on console 3D (about 2000: many more polygons, but stair-stepped edges and interlacing artifacts on a television)
- Two-screen handheld 3D (few polygons, hard bright little surface pictures, a gap between two pictures)
- Standalone-headset 3D (light baked into the surfaces, few moving shadows, simple shapes, little flowing cloth)
- Gouraud-shaded low-polygon models (smooth shading inside, but the outline is a chain of short straight edges)

## Pictures Made Elsewhere

- Pre-rendered look (computer models frozen into small pictures: plastic shade, still highlights, noisy cut-out edges)
- Digitized look (photographed actors in stiff steps, skin and cloth not matching the drawn ground)
- Early full-motion video / FMV (filmed scenes from a disc: small window, blocky compression, few dithered colors)
- Scenery stored as line and fill commands (flat color areas between simple outlines, like a coloring book; early adventure games)

## Visible Workarounds

- Sprite flicker (figures blink when more of them stand in a row than the chip can show)
- Raster bars / copper bars (horizontal bands of color changed from line to line, often animated; common in demos and older games)
- Combing / interlaced look (moving edges split into lines like comb teeth when interlaced video is shown whole on a modern screen; to imitate it, add it last, at output)
- Line scrolling (each screen line shifted by its own amount, so a flat picture ripples like water or a floor recedes into depth)
- Sprite scaling (flat pictures drawn larger as they come nearer, rushing at the player)
- Mode 7-style floor (one flat background rotated, scaled, and tilted line by line into ground up to the horizon; nothing on it has height)
- Raster road / pseudo-3D road (curves and hills built from screen lines that each have their own width and offset; banded grass)
- Multi-jointed sprites (a large figure from a chain of linked sprites that move half on their own, such as snakes, tails, and arms)
- Dithered transparency / screen-door transparency (a pattern of dots or lines left out for shadow, smoke, or water)
- Distance fog (things fade with distance into one flat color, which also hides where drawing stops)
- Pop-in (pieces of land appear all at once at a fixed distance)
- Depth cueing to black (surfaces darken with distance until corridors end in black, as if the viewer carried the only lamp)
- Grid ray-cast halls (upright walls of one height meeting at right angles)
- Sector rooms (upright walls at any angle, each floor area with its own height and light, no room above another)
- Height-map voxel land (soft rolling hills from one height map and one color map, without overhangs or cubes)
- Rigid body parts / rigid hierarchical animation (hard limbs turn like a doll's, with gaps or overlaps at the joints)
