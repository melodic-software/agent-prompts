# Information Architecture

## Structural Classification

- Ontology (meaning and concepts)
- Taxonomy (arrangement and hierarchy)
- Choreography (rules of interaction across structure)
- Controlled vocabularies (synonym rings, authority files, thesauri)
- Information-seeking modes (known-item, exploratory, exhaustive, re-finding)
- Content modeling (content types, attributes, entity relationships)
- Content inventory and content audit (ROT analysis: redundant, outdated, trivial)
- LATCH organization (Location, Alphabet, Time, Category, Hierarchy)
- Flat vs. deep hierarchy balance
- Mutually exclusive sibling categories (preventing thin or overlapping buckets)
- Polyhierarchy (multi-parent categorization)
- Folksonomy vs. taxonomy governance (user-generated tags vs. curated hierarchy)
- Labeling systems (consistent navigation, heading, contextual-link, and index labels)
- Org-chart navigation avoidance (organizing by user mental models over internal team silos)
- Structural sitemaps and taxonomy matrices

## Navigation Systems

- Wayfinding (where am I, where have I been, where can I go, how do I get back)
- Navigation topologies (flat, hierarchical, hub-and-spoke, nested-doll, matrix, sequential)
- Global, local, contextual, and utility navigation
- Primary navigation patterns (tab bar, sidebar, top bar)
- Consistent navigation placement and persistent orientation anchors (WCAG 3.2.3)
- Multiple ways to locate content (browse, search, sitemap, A–Z index; WCAG 2.4.5)
- Principle of Front Doors (deep-link landing orientation for non-homepage arrivals)
- Breadcrumbs (location-based, attribute-based; avoiding unstable history-path trails)
- Information scent
- Pogo-sticking prevention
- Human-readable URL hierarchy (a stable ID resolves the page, so renaming a title never breaks a link)
- Canonical URL consolidation (preventing polyhierarchy and facet duplicate-URL explosion)
- Structured data markup (JSON-LD entity and relationship metadata for machine findability)

## Search Ergonomics

- Autocomplete and query suggestions
- Typo-tolerant search with transparent autocorrect feedback ("Did you mean" and query-rewrite disclosure)
- Scoped search (visible active scope with one-click global fallback)
- Recent and saved queries
- Matched-term highlighting in search result snippets
- Constructive zero-result recovery

## Faceted Filtering

- Filter vs. facet (anything that narrows a list vs. one of several filters that each cover another property)
- Faceted navigation
- Multi-filter boolean composition (OR within a facet, AND across facets)
- Interactive vs. batch filtering tradeoffs (auto-apply vs. explicit-apply)
- Facet prioritization and progressive truncation (high-utility facets first, in-facet search for long lists)
- Live facet result counts
- Zero-count facet suppression (preventing dead-end filter combinations)
- Applied-filter summary bar (individually removable filter chips)
- One-action filter reset
- Default relevance vs. explicit sort-order clarity (preserving active sort across refinements)
- Pagination vs. load-more vs. infinite scroll tradeoffs
