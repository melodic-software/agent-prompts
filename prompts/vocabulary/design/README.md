# Visual Design

Visual direction, game art styles, production design, costume design, story settings, concept ideation, layout geometry, aesthetic craft, typography, iconography, color systems, motion choreography, design tokens, data visualization, and deterministic visual QA.

## Vocabulary Index

### Visual Direction

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Art Direction | [art-direction.md](art-direction.md) | Universal, 2D, 3D, Media | `concept-art`, `game-art-styles`, `production-design`, `design-styles`, `color-design`, `stylized-rendering`, `story-settings`, `costume-design`, `composition` | Visual pillars, shape language, detail hierarchy, value keys, color scripting, lighting mood, and brand identity |
| Concept Art | [concept-art.md](concept-art.md) | 2D, 3D, Media | `art-direction`, `production-design`, `storyboarding`, `3d-asset-pipeline`, `working-from-reference`, `generative-media`, `story-settings`, `costume-design`, `composition`, `painting` | Silhouette thumbnails, turnaround sheets, callouts, environment perspective staging, photobashing, and paintovers |
| Game Art Styles | [game-art-styles.md](game-art-styles.md) | Realtime, 2D, 3D | `style-traits`, `imitated-media`, `story-settings`, `hardware-era-looks`, `game-cameras`, `genre-taxonomy`, `stylized-rendering` | Naming a whole game look: drawn, painted, stylized 3D, chosen pixel looks, kinds of realism, and ambiguous words to resolve first |
| Style Traits | [style-traits.md](style-traits.md) | 2D, 3D, Media | `game-art-styles`, `imitated-media`, `stylized-rendering`, `pixel-art`, `color-design`, `painting` | Describing a picture by separate choices: figure shape, line, shading, surface, light, and color |
| Imitated Media | [imitated-media.md](imitated-media.md) | 2D, 3D, Media | `game-art-styles`, `style-traits`, `design-styles`, `stylized-rendering`, `painting` | What a picture pretends to be: drawing, print, paint, film, tape, screens, clay, paper, cloth, and toys |
| Production Design | [production-design.md](production-design.md) | 2D, 3D, Media | `art-direction`, `concept-art`, `narrative-design`, `game-art-styles`, `costume-design`, `story-settings`, `film-production` | Building the physical world of a film: planning the look, finding places, sets and scenery, props, made graphics, and signs of wear and age |
| Costume Design | [costume-design.md](costume-design.md) | 2D, 3D, Media | `production-design`, `story-settings`, `concept-art`, `digital-humans`, `film-production` | Clothes, hair, and makeup for a character: planning and lists, fittings and camera tests, wear, wigs, and prosthetics |
| Story Settings | [story-settings.md](story-settings.md) | 2D, 3D, Media | `production-design`, `costume-design`, `game-art-styles`, `narrative-design`, `genre-taxonomy` | Picking a period, region, or imagined world as a source for buildings, clothes, signs, and landscapes, and naming settings without a fixed look |

### Visual Foundations

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Visual Hierarchy | [visual-hierarchy.md](visual-hierarchy.md) | Universal, 2D | `layout`, `typography`, `color-design`, `art-direction`, `composition` | Focal contrast, Gestalt grouping, visual weight, scanning patterns, and figure-ground separation |
| Layout | [layout.md](layout.md) | Web, 2D | `visual-hierarchy`, `typography`, `design-systems`, `information-architecture` | Grids, spatial rhythm, alignment, responsive breakpoints, viewport sizing, container ergonomics, and density |
| Design Styles | [design-styles.md](design-styles.md) | Web, 2D | `art-direction`, `color-design`, `typography`, `imitated-media`, `stylized-rendering` | Interface aesthetic directions, style tiles, surface materiality, elevation, grain, and visual tone |
| Typography | [typography.md](typography.md) | Universal, Web | `visual-hierarchy`, `layout`, `iconography`, `internationalization` | Type scales, measure, rhythm, legibility, font pairing, optical sizing, and cross-script polish |
| Color Design | [color-design.md](color-design.md) | Universal, Web | `color-science`, `art-direction`, `accessibility`, `design-systems`, `painting` | UI color harmony, semantic palettes, gamut mapping, APCA/WCAG contrast, theming, and light/dark polarity |
| Motion | [motion.md](motion.md) | Web, Realtime | `interaction`, `ui-states`, `accessibility`, `game-feel` | Choreography staging, physics-based easing, spatial continuity, micro-interactions, and reduced motion |

### Interface Systems

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Design Systems | [design-systems.md](design-systems.md) | Web | `color-design`, `typography`, `iconography`, `layout` | Design tokens, component APIs, composition, sub-theming architecture, and brownfield governance |
| Iconography | [iconography.md](iconography.md) | Universal, Web, 2D | `design-systems`, `typography`, `accessibility`, `internationalization` | Keyline optical grids, stroke weight families, pixel-grid alignment, vector hygiene, RTL mirroring, and icon semantics |
| Data Visualization | [data-visualization.md](data-visualization.md) | Web, 2D | `visual-hierarchy`, `color-design`, `information-architecture`, `accessibility` | Chart selection, visual encodings, scales, annotations, small multiples, and perceptual clarity |
| UI States | [ui-states.md](ui-states.md) | Web | `interaction`, `forms`, `ux-writing`, `visual-qa` | Loading, empty, error, partial, optimistic, streaming, disabled, focus, overflow, and edge-case matrices |
| Visual QA | [visual-qa.md](visual-qa.md) | Web | `ui-states`, `design-systems`, `image-processing`, `testing` | Deterministic UI capture, viewport/theme/extreme-data matrices, dynamic masking, and visual regression review |
