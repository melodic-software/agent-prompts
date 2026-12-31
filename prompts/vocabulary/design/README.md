# Visual Design

Visual direction, game art styles, production design, costume design, story settings, concept ideation, layout geometry, aesthetic craft, typography, iconography, color systems, motion choreography, design tokens, interface imagery, data visualization, dashboards, dense tools, and deterministic visual QA.

## Vocabulary Index

### Visual Direction

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Art Direction | [art-direction.md](art-direction.md) | Universal, 2D, 3D, Media | `concept-art`, `game-art-styles`, `production-design`, `design-styles`, `color-design`, `stylized-rendering`, `story-settings`, `costume-design`, `composition`, `realtime-rendering`, `post-processing`, `interface-imagery` | Visual pillars, visual target, beautiful corner, visual vs. look development, shape language, detail hierarchy, value keys, color scripting, lighting mood, and brand identity |
| Concept Art | [concept-art.md](concept-art.md) | 2D, 3D, Media | `art-direction`, `production-design`, `storyboarding`, `3d-asset-pipeline`, `2d-animation`, `working-from-reference`, `generative-media`, `story-settings`, `costume-design`, `composition`, `painting` | Silhouette thumbnails, turnaround sheets, callouts, environment perspective staging, photobashing, and paintovers |
| Game Art Styles | [game-art-styles.md](game-art-styles.md) | Realtime, 2D, 3D | `style-traits`, `imitated-media`, `story-settings`, `hardware-era-looks`, `game-cameras`, `genre-taxonomy`, `stylized-rendering` | Naming a whole game look: drawn, painted, stylized 3D, chosen pixel looks, kinds of realism, and ambiguous words to resolve first |
| Style Traits | [style-traits.md](style-traits.md) | 2D, 3D, Media | `game-art-styles`, `imitated-media`, `stylized-rendering`, `pixel-art`, `color-design`, `painting` | Describing a picture by separate choices: figure shape, line, shading, surface, light, and color |
| Imitated Media | [imitated-media.md](imitated-media.md) | 2D, 3D, Media | `game-art-styles`, `style-traits`, `design-styles`, `stylized-rendering`, `painting` | What a picture pretends to be: drawing, print, paint, film, tape, screens, clay, paper, cloth, and toys |
| Production Design | [production-design.md](production-design.md) | 2D, 3D, Media | `art-direction`, `concept-art`, `narrative-design`, `game-art-styles`, `design-styles`, `costume-design`, `story-settings`, `film-production`, `practical-effects` | Building the physical world of a film: planning the look, finding places, sets and scenery, props, made graphics, and signs of wear and age |
| Costume Design | [costume-design.md](costume-design.md) | 2D, 3D, Media | `production-design`, `story-settings`, `concept-art`, `digital-humans`, `film-production` | Clothes, hair, and makeup for a character: planning and lists, fittings and camera tests, wear, wigs, and prosthetics |
| Story Settings | [story-settings.md](story-settings.md) | 2D, 3D, Media | `production-design`, `costume-design`, `game-art-styles`, `narrative-design`, `genre-taxonomy` | Picking a period, region, or imagined world as a source for buildings, clothes, signs, and landscapes, and naming settings without a fixed look |

### Visual Foundations

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Visual Hierarchy | [visual-hierarchy.md](visual-hierarchy.md) | Universal, Web, 2D | `layout`, `typography`, `color-design`, `art-direction`, `composition`, `ux-psychology`, `design-styles`, `iconography` | Focal weight, figure-ground separation, Gestalt grouping, scanning patterns, compositional balance, optical geometry, interface chrome, shadows, and surface elevation |
| Layout | [layout.md](layout.md) | Web, 2D | `visual-hierarchy`, `typography`, `design-systems`, `information-architecture`, `accessibility`, `internationalization`, `dense-interfaces` | Grids, subgrid, spatial scale, intrinsic sizing, window size classes, container queries, sticky/scroll positioning, viewport insets, and dense multi-surface shells |
| Design Styles | [design-styles.md](design-styles.md) | Web, 2D | `art-direction`, `color-design`, `typography`, `imitated-media`, `stylized-rendering`, `production-design`, `visual-hierarchy`, `accessibility`, `interface-imagery` | Interface aesthetic movements, surface materiality, translucency, corner geometry, style tiles, element collages, and visual tone |
| Typography | [typography.md](typography.md) | Universal, Web | `visual-hierarchy`, `layout`, `iconography`, `internationalization`, `accessibility`, `web-performance` | Type anatomy, font choice, text styles, scales, variable axes, measure, rhythm, micro-typography, optical sizing, text-box trim, polarity legibility, and cross-script polish |
| Color Design | [color-design.md](color-design.md) | Universal, Web | `color-science`, `art-direction`, `accessibility`, `design-systems`, `data-visualization`, `painting` | UI color harmony, perceptual spaces, WCAG/APCA contrast, semantic palettes, dynamic color, light/dark polarity, forced-colors, and wide-gamut adaptation |
| Motion | [motion.md](motion.md) | Web, Realtime | `interaction`, `ui-states`, `accessibility`, `game-feel`, `browser-internals`, `design-systems` | Choreography staging, spring physics and easing curves, spatial and view transitions, scroll-driven motion, scroll storytelling, micro-interactions, small animations such as pulse and shimmer, and vestibular/flash safety |

### Interface Systems

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Design Systems | [design-systems.md](design-systems.md) | Universal, Web | `color-design`, `typography`, `iconography`, `layout`, `frontend-architecture`, `accessibility`, `ui-states`, `motion`, `ui-components` | Design tokens (DTCG), multi-axis theming, component API contracts, composition, encapsulation, and brownfield governance |
| Iconography | [iconography.md](iconography.md) | Universal, Web, 2D | `design-systems`, `typography`, `visual-hierarchy`, `accessibility`, `internationalization`, `interface-imagery` | Kinds of icons, keyline optical grids, stroke families, SVG delivery and sanitization, RTL mirroring, adaptive app icons, and icon semantics |
| Interface Imagery | [interface-imagery.md](interface-imagery.md) | Web, 2D | `iconography`, `design-styles`, `art-direction`, `photography`, `color-design`, `ui-states`, `accessibility`, `web-performance`, `image-processing`, `copywriting` | Choosing and placing pictures in an interface: hero images, spot illustrations, avatars, illustration styles, cropping, and text over photos |
| Data Visualization | [data-visualization.md](data-visualization.md) | Web, 2D | `visual-hierarchy`, `color-design`, `information-architecture`, `accessibility`, `interaction`, `analytics-modeling`, `dense-interfaces` | Chart anatomy and selection, visual encodings, scales, visual integrity, uncertainty, data palettes, interactive exploration, and accessible charts |
| Dense Interfaces | [dense-interfaces.md](dense-interfaces.md) | Universal, Web | `data-visualization`, `collection-views`, `ui-components`, `layout`, `information-architecture`, `interaction`, `ui-states`, `accessibility`, `user-flows`, `observability` | Dashboards and specialist tools: dashboard kinds and parts, status signs, panels, inspectors, and saved layouts; for tables see `collection-views`, for toolbars and meters `ui-components` |
| UI States | [ui-states.md](ui-states.md) | Web | `interaction`, `forms`, `ux-writing`, `visual-qa`, `accessibility`, `design-systems`, `frontend-architecture`, `local-first-sync`, `ui-components`, `collection-views` | Interactive control, disclosure, async/streaming, empty/partial/overflow, error/offline, and state-machine UI matrices |
| Visual QA | [visual-qa.md](visual-qa.md) | Web | `ui-states`, `design-systems`, `image-processing`, `testing`, `accessibility`, `internationalization` | Web static visual/layout verification (not runtime behavior proof or 3D figure likeness): deterministic visual capture, cross-engine/viewport/polarity/reflow matrices, dynamic masking, extreme-data fixtures, and UI craft audits |
