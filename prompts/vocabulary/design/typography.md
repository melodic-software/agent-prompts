# Typography

## Letterform Anatomy

- Serif, sans-serif, slab, and monospace classifications
- Serif sub-classifications (old-style, transitional, Didone, glyphic)
- Humanist, geometric, and neo-grotesque proportions
- True italic vs. oblique slant (cursive glyph substitution vs. sheared roman geometry)
- Display vs. text cuts (optical size adaptation across body and headline ranges)
- Condensed vs. extended width (letters redrawn narrow, to fit more in a row, vs. wide; never squeeze or stretch a normal font instead)
- Superfamily (serif, sans-serif, and other families built on one skeleton, so they pair safely)
- System font / web-safe font (already on the device, so nothing loads and the page looks native, but it differs between systems)
- X-height
- Cap height
- Script baselines (alphabetic, ideographic, and hanging baseline alignment)
- Ascender and descender clearance
- Open counters and apertures
- Stroke contrast
- Glyph overshoot
- Ink traps (structural acute-corner notches preserving crisp micro-size junctions)
- Variable font axes (registered `wght`, `wdth`, `opsz`, `ital`, `slnt`; custom `GRAD` grade without reflow)

## Typographic Scale

- Typographic hierarchy
- Modular type scale
- Text styles / type ramp (named sets of size, weight, and line height, such as display, title, body, and caption; ask for a role, not a size)
- Zoom-safe fluid type scaling (anchoring fluid `clamp()` slopes in root-relative units for 200% zoom)
- Font-relative typographic units (`cap`, `ex`, `ch`, `ic`, `lh`, `rlh`; `ic` for CJK measure)
- Font pairing (role contrast with structural harmony)
- Weight contrast
- Typographic color (even visual gray density across running prose blocks)
- Measure (45–75 character body line length)
- Leading (tighter display, looser body line height)
- Tracking (letter spacing)
- Kerning
- Text-box vertical trim (cap-height and alphabetic-baseline half-leading removal)
- Font-relative vertical rhythm (line-box cadence anchored to leading multiples)

## Micro-Typography

- Tabular vs. proportional numerals
- Lining vs. oldstyle figures
- Optical margin alignment and hanging punctuation (overhanging quotes, hyphens, and curved glyphs)
- Typographic punctuation (curly quotes, en-dash, em-dash, prime marks)
- Ligatures (standard `liga`, contextual alternates `calt`, discretionary `dlig`; disabled in code and wide tracking)
- All-caps setting (for short labels and titles only, with extra letter spacing at small sizes; longer text in capitals is hard to read)
- True small caps (OpenType `smcp` and `c2sc` over faux-scaled capitals)
- OpenType glyph alternates and positional forms (stylistic sets, slashed zero, true fractions, superscripts, case-sensitive punctuation)
- Font synthesis suppression (disabling faux bold, faux italic, and faux small caps)
- Text-wrap line balancing vs. paragraph optimization (`balance` for headings, `pretty` for prose)
- Orphans, widows, and runts
- Rivers and rag balance
- Hyphenation and justification (word/prefix/suffix minimums and consecutive-hyphen ladder caps)
- Hanging indent (the first line starts further left than the rest, so the first words of each list entry stand out)
- Drop cap (a large first letter several lines tall that opens an article or a chapter; decoration for reading pages, not for tools)
- Underline offset, thickness, and ink-skipping (descender-clearing underlines)

## Reading Resilience

- Legibility vs. readability
- Character disambiguation (`I`/`l`/`1`, `0`/`O`)
- Fallback x-height metric matching (preserving optical scale across substitute typefaces)
- Cross-script optical weight and size harmonization (Latin, CJK, Arabic, Devanagari)
- Writing modes and vertical typesetting (horizontal vs. vertical flow, upright CJK vs. rotated Latin, horizontal-in-vertical numerals)
- Dark-mode halation and polarity weight compensation (lighter weight or negative grade with slightly looser tracking on dark grounds)
- Typographic truncation (mid-string vs. tail ellipsis and multi-line clamping)
- Word-break and overflow craft (soft hyphens, zero-width break opportunities, emergency wrapping)
- Viewing-distance legibility
