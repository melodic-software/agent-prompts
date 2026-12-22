# Internationalization

## Foundations and Architecture

- Internationalization (i18n), localization (l10n), and globalization (g11n)
- Externalized locale strings (zero hardcoded UI copy)
- Locale fallback chain
- User-overridable language selector (decoupled from IP or region)
- BCP 47 locale identifiers (language, script, and region subtags)
- Translation context notes and key-naming discipline
- String freeze and localization handoff workflow
- Pseudo-translation CI gate (automated hardcoding and layout-overflow regression check)

## Layout and Directionality

- Flow-relative logical axes (inline-start/end, block-start/end)
- Right-to-left (RTL) layout mirroring
- Directional vs. non-directional icon mirroring (navigation vs. media/clocks)
- Unicode bidirectional (bidi) isolation for mixed LTR/RTL text
- Bidi neutral-character ordering

## Expansion, Scripts, and Typography

- 30–50% text-expansion and contraction headroom
- Flexible wrapping containers
- Zero text baked into raster or vector images
- Pseudolocalization stress testing (expansion, accents, bidi, boundaries)
- Grapheme-cluster-safe truncation and character counting
- CJK and non-space line-breaking
- Tall-diacritic and complex-script line-height headroom

## CLDR Formatting and Cultural Neutrality

- CLDR locale-aware dates, calendars, times, timezones, and DST transitions
- First-day-of-week and local weekend calendar conventions
- CLDR currencies, minor-unit precision, numbers, units, and percentages
- Arabic–Indic and localized numeral script handling
- Metric vs. imperial unit system conversion
- CLDR list formatting and locale-aware collation (sorting)
- Diacritic folding and locale-aware search normalization
- CLDR grammatical plural categories (zero, one, two, few, many, other)
- ICU message parameterization and grammatical gender (zero string concatenation)
- Culturally neutral personal-name schemas (no rigid first/last or ASCII rules)
- Locale-flexible postal address and phone schemas
