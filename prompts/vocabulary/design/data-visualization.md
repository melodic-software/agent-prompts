# Data Visualization

## Perceptual Encoding

- Grammar of Graphics (layered marks, statistical transforms, scales, coordinates, facets)
- Marks and visual channels (magnitude vs. identity encodings)
- Preattentive attributes (position, length, angle, area, hue, luminance, shape)
- Cleveland–McGill perceptual ranking (aligned position > unaligned position > length/angle > area > volume/saturation)
- Redundant multi-channel encoding
- Focus-plus-context spotlight highlighting (accent series over muted neutral context)
- Adjacent mark contrast separation (background gutters or 3:1 contrasting borders, WCAG 1.4.11)
- Opt-in hatching and pattern fills (low-contrast CVD/print/forced-colors backup, avoiding pattern glare and moiré visual stress)

## Chart Taxonomy

- Infographic vs. data visualization (text, pictures, and often charts that explain one subject on their own vs. a graphic of a data set)
- Chart anatomy (title, axes, ticks, axis titles, legend, graph frame, and tooltip; name the part that should change)
- Task-matched chart selection
- Line and area charts (continuous trends)
- Aspect-ratio slope banking (Cleveland 45° heuristic calibrated with visible baselines and slope-ratio perception)
- Bar, lollipop, and Cleveland dot plots (categorical magnitude; dot plots for honest non-zero baselines)
- Scatter and bubble plots (correlation)
- Distribution plots (histogram, box, violin, beeswarm, ECDF)
- Slopegraphs and bullet graphs
- Small multiples and trellis/facet plots
- Micro/macro readings (dense detail resolving into coherent macro structure, Tufte)
- Sparklines and horizon charts
- KPI rows, hero figures, and stat tiles (value, delta, sparkline)
- Concrete scale (a hard-to-grasp amount is set beside a familiar thing at true proportion, or counted in familiar objects, known as unitization)
- Ghosted vs. cutaway vs. exploded view (a see-through shell shows inner parts in place vs. a piece of shell is removed vs. the parts are pulled apart)
- Progress meters and part-to-whole bars (100% stacked, waffle, Marimekko)
- Pie vs. donut chart (shares of a whole as slices vs. as a ring, whose middle can hold one big number)
- Heatmap and matrix plots
- Hierarchical and flow charts (treemap, sunburst, icicle, Sankey, alluvial, chord, node-link)
- Choropleth vs. proportional-symbol vs. cartogram tradeoffs (normalized rates and Modifiable Areal Unit Problem awareness)
- Author-driven vs. martini glass structure (the maker fixes the order of the facts vs. a guided path that opens into free exploring)

## Visual Integrity

- Data–ink ratio
- Chartjunk elimination
- Lie Factor
- Zero-baseline honesty (bar and area charts)
- Datum (the agreed zero that things are measured from; the tallest mountain changes with it, so state it before comparing two numbers)
- Explicit log-scale disclosure (preventing linear-growth misinterpretation)
- Null-vs.-zero visual distinction (explicit gap or hatch vs. zero baseline mark)
- Axis break (part of the scale is skipped and marked as skipped, so extreme values fit; bars still need an axis from zero)
- Dual-axis distortion avoidance
- Area-vs.-radius scaling honesty
- Overplotting mitigation (opacity, jitter, hexbin, contour)
- Solid hairline gridlines vs. dashed lines reserved for projections and thresholds
- Direct labeling over distant legends with overflow-safe selective suppression
- Narrative annotation layers
- Data freshness and provenance footers (as-of timestamp, refresh cadence, source)
- Tabular lining numerals on axis ticks, tooltips, and live KPI readouts (`tabular-nums`; anti-jitter alignment)
- Animated transition vs. staged animation (movement carries one chart state into the next vs. shows the change one step at a time)
- Congruence principle vs. apprehension principle (a moving picture matches the structure of what it explains vs. is slow and simple enough to take in)

## Uncertainty Encoding

- Error bars and confidence intervals (mitigating within-the-bar bias and binary-cliff misinterpretation)
- Quantile dotplots and gradient plots (frequency-framed uncertainty avoiding within-the-bar bias)
- Uncertainty bands and fan charts
- Hypothetical outcome plots / HOPs

## Data Palettes

- Perceptually uniform colormaps (monotonic luminance; avoiding rainbow/jet false boundaries)
- False-color composite vs. pseudocolor (unseen bands such as infrared are shown as visible colors vs. one measured value gets a color scale; add a legend)
- Color-blind-safe sequential, diverging, and categorical palettes
- Categorical hue ceiling (6–8 distinguishable hues; fold long tails or facet)
- Entity-stable color assignment (binding hue to identity rather than filter rank)
- Unordered categorical hue mapping (avoiding sequential lightness ramps on nominal data)
- Status-vs.-identity color separation
- Neutral-midpoint warm–cool diverging polarity

## Interactive Exploration

- Overview first, zoom and filter, details on demand
- Linked brushing, cross-filtering, and global dashboard filter bars with synchronized cross-chart state
- Crosshair X-snapping and unified multi-series tooltips (swatch, label, right-aligned tabular value)
- Voronoi / Delaunay nearest-point hit tessellation (dense scatter and line selection)
- Responsive chart adaptation (viewport-driven orientation flip, label pruning, legend reflow, facet collapse)
- Live-stream chart stability (rolling windows, axis-range hysteresis, pause-to-inspect controls per WCAG 2.2.2)

## Accessible Charts

- Table-view accessibility twin paired with charts
- Accessible chart alt-text formula (chart type, data scope, primary takeaway, data table link)
- Four-level semantic chart description (construction, statistical extrema, perceptual trends, domain context)
- Keyboard structural chart navigation (serial and hierarchical arrow-key traversal with visible focus rings)
- Data sonification and multimodal chart access (pitch/tempo/timbre trend mapping, screen-reader data tree)
