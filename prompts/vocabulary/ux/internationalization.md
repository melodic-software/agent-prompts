# Internationalization

## Localization Architecture

- Internationalization (i18n), localization (l10n), and globalization (g11n)
- Externalized locale strings (zero hardcoded UI copy)
- Locale fallback chain (CLDR parent-locale inheritance alongside BCP 47 / RFC 4647 lookup across script boundaries)
- User-overridable language selector (flag-free, decoupled from IP or region)
- BCP 47 locale identifiers (language, script, and region subtags)
- Programmatic language metadata (page and inline `lang` tags for hyphenation and CJK Han-unification glyph selection)
- Language and base-direction string metadata (W3C BCP 47 and direction tags in plain-text APIs and JSON payloads)
- Locale URL routing, `hreflang` alternates, and non-coercive `Accept-Language` negotiation
- Translation context notes, domain glossaries, and key-naming discipline
- Continuous localization extraction, translation memory, and release handoff workflow

## Layout Directionality

- Flow-relative logical axes (inline-start/end, block-start/end)
- Right-to-left (RTL) layout mirroring
- UI and progress-flow directional mirroring policy (navigation and timelines vs. media controls and clocks)
- Unicode bidirectional (UAX #9) isolation and `dir="auto"` first-strong base-direction resolution (mixed text, neutrals, weak digits)
- Vertical writing modes and inline ruby annotations (CJK and Mongolian vertical layout, upright counters, phonetic furigana)

## Script Resilience

- Tiered text-expansion and contraction headroom (~30% prose, up to 200–300% short labels; CJK contraction)
- Fixed-width container avoidance for expanding UI labels
- Zero text baked into raster or vector images
- Pseudolocalization stress testing and CI gate (hardcoded strings, expansion, accents, bidi, boundaries)
- Grapheme-cluster-safe truncation and character counting
- Complex text shaping and script-aware font fallback (Arabic cursive joining, Indic conjuncts, Thai mark stacking)
- CJK kinsoku line-breaking and dictionary-based Southeast Asian segmentation
- IME composition-safe input handling (deferring submit, validation, and hotkeys while `isComposing` is active)
- Unicode normalization (UAX #15 NFC/NFD canonical equivalence) and locale-sensitive case folding (Turkish dotted/dotless `i`, German `ß`)

## CLDR Formatting

- Locale-independent canonical storage vs. presentation formatting (UTC for exact instants, local date/time + IANA TZDB IDs for future wall-clock times, ISO 4217 minor-unit integers, E.164 phones)
- CLDR locale-aware dates, times, timezones, and DST transitions
- Non-Gregorian calendar systems (CLDR Hijri, Hebrew, Japanese, Buddhist, Persian calendars)
- First-day-of-week and local weekend calendar conventions
- CLDR currencies, minor-unit precision, numbers, units, and percentages
- CLDR numbering systems (`u-nu`: Latin, Arabic–Indic, Eastern Arabic–Indic, Devanagari, regional variance)
- Measurement system conversion (`metric`, `ussystem` US customary, `uksystem` UK imperial)
- CLDR list formatting and locale-aware collation (sorting)
- Locale-sensitive search normalization (cautious diacritic folding preserving locale-distinct letters)
- CLDR cardinal and ordinal grammatical plural categories (zero, one, two, few, many, other)
- Unicode MessageFormat 2 (LDML) grammatical inflection and parameterization (gender, case, plural, ordinal; zero string concatenation)

## Cultural Neutrality

- Culturally neutral personal-name schemas (mononyms, patronymics, family-name-first, display vs. sort keys; no rigid first/last or ASCII rules)
- Locale-flexible postal address and phone schemas (optional postal codes/states, E.164 storage)
- Transcreation vs. literal translation and cross-cultural visual semiotics (metaphors, color symbolism, gestures, idioms)
