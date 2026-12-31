# Visual Hierarchy

## Focal Structure

- Visual entry point
- Secondary and tertiary anchors
- Visual weight
- Figure–ground separation
- Visual signal-to-noise ratio / SNR
- Emphasis via weight, contrast, and tone (over size inflation)
- Smallest effective difference (minimal perceptual contrast needed to separate layers)
- Action-emphasis tiers (primary, secondary, tertiary, and destructive visual weight)
- Container-nesting restraint (eliminating redundant box-in-a-box framing)
- Squint test

## Gestalt Perceptual Grouping

- Proximity
- Similarity
- Closure
- Good continuation (continuity)
- Common fate
- Common region
- Uniform connectedness
- Element connectedness (grouping distinct items via lines, connectors, or rules)
- Synchrony (temporal grouping of elements changing simultaneously)
- Prägnanz (good form / simplicity)
- Symmetry and parallelism
- Figure–ground cues (convexity, enclosure, relative area, and lower-region bias)
- Past experience (familiarity bias in figure–ground assignment)

## Scanning Patterns

- F-pattern scanning (symptom of unformatted text blocks)
- Z-pattern scanning (sparse-page layout heuristic)
- Layer-cake scanning
- Spotted scanning
- Lawn-mower scanning (alternating row-by-row sweep across structured grids and comparison tables)
- Pinball scanning (nonlinear gaze bouncing across heterogeneous cards and modular feeds)
- Bypassing (skipping repetitive line prefixes or boilerplate headings)
- Commitment reading
- Gutenberg diagram (homogeneous print reading-gravity heuristic; overridden by visual salience)
- Bidirectional scanning polarity (mirroring gaze entry and flow for RTL scripts)

## Compositional Balance

- Symmetrical balance
- Asymmetrical balance
- Radial balance
- Visual tension
- Visual rhythm and repetition
- Scale contrast and proportional dominance (macro-to-micro hierarchy ratios)
- Whitespace framing
- Directional cues (leading lines and gaze cueing)

## Optical Geometry

- Optical vs. mathematical alignment
- Optical center (perceived visual center slightly above geometric midpoint)
- Circular-vs.-square visual overshoot
- Concentric corner radii across nested containers (`inner = max(0, outer - padding)`)

## Surface Layering

- Interface chrome vs. content (the bars, menus, and controls around the edge vs. what the user came for; not the browser of that name)
- Border vs. shadow separation
- Layered elevation shadows (several soft, faint shadows stacked under one card or flat figure lift it off the page; higher things get wider, softer ones)
- Key shadow vs. ambient shadow (sharp and offset, it draws the edge vs. soft and spread out, it shows distance; elevated surfaces often use both)
- Inset top highlights (specular upper-edge rim for raised surfaces)
- Elevation plane hierarchy (base, raised, floating, and modal scrim tiers)
- Sunken surface / well (a backdrop one step below the page that holds other things, such as a board column full of cards)
- Tonal layering (nested areas differ by background tone alone, without a shadow; in dark themes each added layer is usually one step lighter)
- Dividers vs. whitespace separation
- Progressive edge-fade scrims (masked scroll gradients softening clipped overflow edges)
- Overflow shadow / scroll shadow (a shadow along the edge where content is cut off, showing that more can be scrolled into view)
- Backdrop translucency attenuation (blur and luminance dimming separating floating chrome from scrolling content)
- Isolated group / group isolation (layers in a group blend only with each other, so a blend mode inside never mixes with the page or picture below; CSS `isolation: isolate`)
- Anchored contextual elevation (binding floating layers spatially to invoking triggers)
- Beak (the small triangle that ties a floating callout or popover to the thing it belongs to)
