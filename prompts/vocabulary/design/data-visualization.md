# Data Visualization

## Perceptual Encoding and Channels

- Marks and visual channels
- Magnitude vs. identity channels
- Preattentive attributes (position, length, angle, area, hue, luminance, shape)
- Cleveland–McGill perceptual ranking (aligned position/length over area/volume/saturation)
- Redundant multi-channel encoding
- Emphasis encoding (single accent series against de-emphasized neutral context)
- Surface-gap mark separation (background gap or ring instead of dark bar strokes)
- Opt-in ordered directional texture backup (45-deg/135-deg tone-on-tone fills for CVD, print, and forced-colors; off by default for vestibular safety)

## Chart Selection and Composition

- Task-matched chart selection
- Line and area charts (continuous trends)
- Banking to 45° aspect-ratio slope calibration (Cleveland)
- Bar and lollipop charts (categorical magnitude)
- Scatter and bubble plots (correlation)
- Distribution plots (histogram, box, violin, beeswarm, ECDF)
- Slopegraphs and bullet graphs
- Small multiples and trellis/facet plots
- Micro/macro readings (dense detail resolving into coherent macro structure, Tufte)
- Sparklines and horizon charts
- Stat tiles (value, delta, sparkline), KPI rows, and hero figures
- Progress meters, meter lists, and thin vs. tall segmented bars
- Heatmap and matrix plots
- Choropleth vs. proportional-symbol vs. cartogram tradeoffs
- Table-view accessibility twin paired with charts
- Accessible chart alt-text formula (chart type, data scope, primary takeaway, data table link)
- Author-driven vs. martini glass structure (the maker fixes the order of the facts vs. a guided path that opens into free exploring)

## Integrity and Clarity

- Data–ink ratio
- Chartjunk elimination
- Lie Factor
- Zero-baseline honesty (bar and area charts)
- Explicit log-scale disclosure (preventing linear-growth misinterpretation)
- Null-vs.-zero visual distinction (explicit gap or hatch vs. zero baseline mark)
- Dual-axis distortion avoidance
- Area-vs.-radius scaling honesty
- Overplotting mitigation (opacity, jitter, hexbin, contour)
- Solid hairline gridlines vs. dashed lines reserved for projections and thresholds
- Direct labeling (over distant legends)
- Selective direct labeling and overflow-safe label suppression
- Narrative annotation layers
- Data freshness and provenance footers (as-of timestamp, refresh cadence, source)
- Proportional display figures vs. tabular column figures (`tabular-nums` in tables and axis ticks)
- Animated transition vs. staged animation (movement carries one chart state into the next vs. shows the change one step at a time)
- Congruence principle vs. apprehension principle (a moving picture matches the structure of what it explains vs. is slow and simple enough to take in)

## Uncertainty, Palettes, and Exploration

- Error bars and confidence intervals
- Uncertainty bands and fan charts
- Hypothetical outcome plots (HOPs)
- Color-blind-safe sequential, diverging, and categorical palettes
- Series-count ladder and categorical hue ceiling (folding long tails or faceting instead of adding hues)
- Entity-stable color assignment (binding hue to identity rather than filter rank)
- Nominal value-ramp anti-pattern (avoiding magnitude lightness ramps on unordered categories)
- Status-vs.-identity color separation
- Neutral-midpoint warm–cool diverging polarity
- Overview first, zoom and filter, details on demand
- Linked brushing and cross-filtering
- Crosshair X-snapping and unified multi-series tooltips (values leading labels)
- Expanded hit targets and Voronoi nearest-point selection (>= 24px dense scatter targets)
- Global dashboard filter bar with synchronized cross-chart state
