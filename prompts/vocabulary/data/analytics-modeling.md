# Analytics Modeling

## Modeling Paradigms

- Kimball dimensional modeling
- Star schema vs. snowflake schema
- One Big Table / OBT vs. dimensional star schemas (wide denormalized scan speed vs. conformed join reusability)
- Data Vault (hubs, links, satellites)
- Data Vault point-in-time / PIT and bridge tables (materialized temporal join accelerators over raw vault entities)

## Fact Table Design

- Explicit fact-table grain declaration (stating exactly what one row represents before choosing dimensions and measures)
- Fact tables (transactional, periodic snapshot, accumulating snapshot)
- Factless fact tables (recording event occurrence or coverage eligibility without numeric measures)
- Additive, semi-additive, and non-additive facts (summable flows vs. point-in-time balances vs. ratios)
- Fan-out and chasm trap prevention (blocking inflated sums across misaligned many-to-many fact joins)
- Late-arriving facts and early-arriving inferred dimensions (placeholder dimension rows backfilled once source attributes arrive)
- Multi-currency and unit-of-measure normalization (storing transaction-date rates alongside native and standardized amounts)

## Dimension History Modeling

- Dimension tables and conformed dimensions
- Slowly Changing Dimensions (SCD Types 1, 2, 3, 4, 6)
- Role-playing, degenerate, junk, and bridge dimensions (reused roles, header IDs, low-cardinality flags, and multivalued maps)
- Mini-dimensions and outrigger dimensions (splitting rapidly changing attributes out of wide base dimensions)
- Deterministic hashed surrogate keys (idempotent natural-key digests enabling decoupled parallel warehouse loads)
- Bi-temporal history tracking (valid business-effective time vs. system transaction-load time)

## Analytical Transformation Layering

- Transformation DAG layering (source-aligned staging, reusable intermediate joins, and consumer-facing marts)
- Idempotent dimensional snapshots and SCD Type 2 interval stitching (gap-free non-overlapping effective-date ranges)
- Cumulative entity-history tables (compact state-array snapshots avoiding repeated full-history scans)
- SQL analytical grain patterns (date-spine cohorts, ordered funnel step joins, and active-period retention spines)
- Query-time rollup hierarchies and aggregate-aware routing (transparently serving coarse-grain summaries over raw facts)
- Enterprise bus matrix and drill-across conformed metrics (joining multi-fact queries strictly on shared conformed dimensions)
- Semantic / metrics layer (governed metric formulas, joins, and dimensions decoupled from downstream query clients)
