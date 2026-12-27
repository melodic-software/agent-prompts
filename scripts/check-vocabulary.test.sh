#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_DIR
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
readonly REPO_ROOT
readonly VALIDATOR="$SCRIPT_DIR/check-vocabulary.sh"

source "$SCRIPT_DIR/check-test-lib.sh"

make_vocab_fixture() {
  local dir="$1"
  mkdir -p "$dir/prompts/vocabulary/design" "$dir/prompts/vocabulary/ux" "$dir/prompts/references"

  cat >"$dir/prompts/references/guide.md" <<'EOF'
# Guide

Reference document.
EOF

  cat >"$dir/prompts/vocabulary/README.md" <<'EOF'
# Domain Vocabulary

## Domains

| Domain | Family | Index | Slices | Covers |
| :--- | :--- | :--- | :--- | :--- |
| Visual Design | Product Experience | [design/README.md](design/README.md) | 2 | Typography, color |
| User Experience | Product Experience | [ux/README.md](ux/README.md) | 1 | Usability fundamentals |

## Guided Flows

| Archetype | Flow | Stages | Best For |
| :--- | :--- | :--- | :--- |
| Web Application | [flows.md#web-application](flows.md#web-application) | 6 | Interactive web products |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| UI Craft | `typography`, `color-design`, `usability` | Building visual interfaces |
EOF

  cat >"$dir/prompts/vocabulary/flows.md" <<'EOF'
# Guided Lifecycle Flows

## Contents

- [Web Application](#web-application)

## Web Application

End-to-end lifecycle from discovery through operations.

- **Modifier `Inclusive Pass` (Stages 1, 4):** [usability](ux/usability.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Frame | Define scope | Product Lead | [usability](ux/usability.md) | Problem brief approved |
| 1. Pre-Vis | Cheap alignment | UX Designer | [typography](design/typography.md), [color-design](design/color-design.md) | Prototype approved |
| 2. Architect | Lock contracts | Staff Engineer | [usability](ux/usability.md) | Interfaces approved |
| 3. Build | Deliver slice | Frontend Engineer | [typography](design/typography.md), [color-design](design/color-design.md) | Vertical slice green |
| 4. Verify | Validate craft | QA Engineer | [usability](ux/usability.md), [typography](design/typography.md) | Zero critical defects |
| 5. Operate | Sustain service | SRE | [color-design](design/color-design.md) | Telemetry nominal |
EOF

  cat >"$dir/prompts/vocabulary/design/README.md" <<'EOF'
# Visual Design

## Vocabulary Index

### Visual Foundations

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Typography | [typography.md](typography.md) | Web, Universal | `color-design`, `usability` | Type scales and rhythm |
| Color Design | [color-design.md](color-design.md) | Web, Media | `typography`, `usability` | Palettes and contrast |
EOF

  cat >"$dir/prompts/vocabulary/design/typography.md" <<'EOF'
# Typography

## Scale

- Modular scale
- Optical sizing
EOF

  cat >"$dir/prompts/vocabulary/design/color-design.md" <<'EOF'
# Color Design

## Contrast

- Perceptual contrast
- Semantic tokens
EOF

  cat >"$dir/prompts/vocabulary/ux/README.md" <<'EOF'
# User Experience

## Vocabulary Index

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Usability | [usability.md](usability.md) | Universal, Web | `typography`, `color-design` | Heuristics and learnability |

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| Usability Audit | `usability`, `typography` | Evaluating friction and legibility |
EOF

  cat >"$dir/prompts/vocabulary/ux/usability.md" <<'EOF'
# Usability

## Heuristics

- Error prevention
- Recognition over recall
EOF
}

truncate_from_line() {
  local file="$1" heading="$2" tmp="$1.tmp"
  HEADING="$heading" awk '
    BEGIN { heading = ENVIRON["HEADING"] }
    $0 == heading { exit }
    { print }
  ' "$file" >"$tmp"
  mv "$tmp" "$file"
}

add_design_slice() {
  local dir="$1" slug="$2" title="$3" bullet="$4"
  printf '# %s\n\n## Core\n\n- %s\n' "$title" "$bullet" >"$dir/prompts/vocabulary/design/${slug}.md"
  insert_after_literal_in_file "$dir/prompts/vocabulary/design/README.md" 'color-design.md' "| ${title} | [${slug}.md](${slug}.md) | Web | \`typography\` | Extra slice |"
}

test_real_repository() {
  assert_pass "real repository vocabulary passes check-vocabulary.sh" \
    --prompts-dir "$REPO_ROOT/prompts"
}

test_clean_three_hop_baseline() {
  local dir
  dir="$(run_case_dir clean-baseline)"
  assert_pass "clean 3-hop baseline with 5-col Domains, 10-tag Scope, flows.md, and Presets passes" \
    --prompts-dir "$dir/prompts"
}

test_runs_through_symlink() {
  local dir
  dir="$(run_case_dir symlinked-validator)"
  ln -s "$VALIDATOR" "$dir/check-vocabulary"
  VALIDATOR_LINK="$dir/check-vocabulary" assert_pass "validator started through a symlink finds its helpers" \
    --prompts-dir "$dir/prompts"
}

test_root_index_rules() {
  local dir
  dir="$(run_case_dir missing-root-readme)"
  rm -f "$dir/prompts/vocabulary/README.md"
  assert_fail_match "missing vocabulary/README.md fails" \
    "missing vocabulary catalog" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir missing-domains-heading)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '## Domains' '## Categories'
  assert_fail_match "missing ## Domains heading in vocabulary/README.md fails" \
    "missing ## Domains section" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir missing-guided-flows-heading)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '## Guided Flows' '## Lifecycles'
  assert_fail_match "missing ## Guided Flows heading in vocabulary/README.md fails" \
    "missing ## Guided Flows section" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir missing-presets-section)"
  truncate_from_line "$dir/prompts/vocabulary/README.md" '## Presets'
  assert_fail_match "missing ## Presets section in vocabulary/README.md fails" \
    "missing or empty ## Presets table" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir invalid-macro-family)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| Visual Design | Product Experience |' '| Visual Design | Enterprise Core |'
  assert_fail_match "invalid Macro Family in root ## Domains fails" \
    "invalid Macro Family 'Enterprise Core'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir domains-four-columns)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| Domain | Family | Index | Slices | Covers |' '| Domain | Index | Slices | Covers |'
  assert_fail_match "4-column ## Domains header fails" \
    "## Domains table header must be" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-domain-title-mismatch)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '# Visual Design' '# Visual Craft'
  assert_fail_match "root to domain H1 title mismatch fails" \
    "domain 'design' title mismatch" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-escapes-vocab)"
  printf '\nSee [guide](../references/guide.md).\n' >>"$dir/prompts/vocabulary/README.md"
  assert_fail_match "vocabulary/README.md link escaping vocabulary/ fails" \
    "vocabulary index link outside vocabulary/<domain>/README.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-direct-slice-link)"
  printf '\nDirect [typography.md](design/typography.md).\n' >>"$dir/prompts/vocabulary/README.md"
  assert_fail_match "vocabulary/README.md linking directly to <domain>/<slug>.md fails" \
    "vocabulary index link outside vocabulary/<domain>/README.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-slice-count-mismatch)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 9 | Typography'
  assert_fail_match "declared slice count mismatch in ## Domains fails" \
    "slice count mismatch" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir orphan-domain-dir)"
  mkdir -p "$dir/prompts/vocabulary/audio"
  cat >"$dir/prompts/vocabulary/audio/README.md" <<'EOF'
# Audio

## Vocabulary Index

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Audio DSP | [audio-dsp.md](audio-dsp.md) | Media | `usability` | Signal processing |
EOF
  printf '# Audio DSP\n\n## Filters\n\n- Biquad filters\n' >"$dir/prompts/vocabulary/audio/audio-dsp.md"
  assert_fail_match "orphan domain folder not linked from vocabulary/README.md fails" \
    "orphan domain index not linked from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir missing-domain-readme)"
  rm -f "$dir/prompts/vocabulary/ux/README.md"
  assert_fail_match "domain folder missing README.md fails" \
    "missing domain vocabulary index" \
    --prompts-dir "$dir/prompts"
}

test_conjunction_and_scope_rules() {
  local dir
  dir="$(run_case_dir conjunction-domain-title)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| Visual Design |' '| Visual and Motion |'
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '# Visual Design' '# Visual and Motion'
  assert_fail_match "conjunction 'and' in domain title fails" \
    "forbidden conjunction .* domain title 'Visual and Motion'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir conjunction-subgroup-heading)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '### Visual Foundations' '### Visual or Color'
  assert_fail_match "conjunction 'or' in domain H3 sub-group heading fails" \
    "forbidden conjunction .* domain sub-group heading 'Visual or Color'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir conjunction-slice-title-col)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '| Typography |' '| Type and Scale |'
  assert_fail_match "conjunction 'and' in slice Title column fails" \
    "forbidden conjunction .* slice Title 'Type and Scale'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir conjunction-slice-h1)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/color-design.md" '# Color Design' '# Color or Contrast'
  assert_fail_match "conjunction 'or' in slice H1 title fails" \
    "forbidden conjunction .* slice H1 title 'Color or Contrast'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir conjunction-flow-heading)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '## Web Application' '## Web and Mobile App'
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| Web Application | [flows.md#web-application](flows.md#web-application) |' '| Web and Mobile App | [flows.md#web-and-mobile-app](flows.md#web-and-mobile-app) |'
  assert_fail_match "conjunction 'and' in flows.md archetype heading fails" \
    "forbidden conjunction .* guided flow heading 'Web and Mobile App'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir unknown-scope-tag)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '| Web, Universal |' '| UI, Universal |'
  assert_fail_match "unknown Scope tag fails" \
    "unknown Scope tag 'UI'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir duplicate-scope-tag)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '| Web, Universal |' '| Web, Web |'
  assert_fail_match "duplicate Scope tag within row fails" \
    "duplicate Scope tag 'Web'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir empty-scope-token)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '| Web, Universal |' '| Web, , Universal |'
  assert_fail_match "empty Scope token within row fails" \
    "empty Scope token" \
    --prompts-dir "$dir/prompts"
}

test_guided_flows_rules() {
  local dir
  dir="$(run_case_dir missing-flows-file)"
  rm -f "$dir/prompts/vocabulary/flows.md"
  assert_fail_match "missing prompts/vocabulary/flows.md fails" \
    "missing guided flows file" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-root-extra-anchor)"
  insert_after_literal_in_file "$dir/prompts/vocabulary/README.md" 'flows.md#web-application' '| Video Game | [flows.md#video-game](flows.md#video-game) | 6 | Game lifecycle |'
  assert_fail_match "root ## Guided Flows anchor missing from flows.md fails" \
    "has no matching ## <Archetype> heading" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-unlisted-archetype)"
  cat >>"$dir/prompts/vocabulary/flows.md" <<'EOF'

## Design System

Token system workflow.

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Frame | Scope | Lead | [typography](design/typography.md) | Approved |
| 1. Pre-Vis | Align | Designer | [color-design](design/color-design.md) | Signed off |
| 2. Architect | Tokens | Architect | [typography](design/typography.md) | Locked |
| 3. Build | Components | Engineer | [color-design](design/color-design.md) | Built |
| 4. Verify | Audit | QA | [usability](ux/usability.md) | Verified |
| 5. Operate | Maintain | Lead | [typography](design/typography.md) | Stable |
EOF
  assert_fail_match "flows.md archetype heading missing from root ## Guided Flows fails" \
    "missing from ## Guided Flows table" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-wrong-owner-folder)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '[typography](design/typography.md)' '[typography](ux/typography.md)'
  assert_fail_match "flows.md slice link pointing to wrong domain folder fails" \
    "wrong domain folder for slice 'typography'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-invalid-link-path)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '[typography](design/typography.md)' '[typography](typography.md)'
  assert_fail_match "flows.md slice link not matching <domain>/<slug>.md fails" \
    "invalid slice link path 'typography.md'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-unknown-slice-link)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '[usability](ux/usability.md)' '[ghost](ux/ghost.md)'
  assert_fail_match "flows.md link to nonexistent slice fails" \
    "unknown vocabulary slice 'ghost'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-over-six-stage-links)"
  add_design_slice "$dir" "layout" "Layout" "Spatial rhythm"
  add_design_slice "$dir" "motion" "Motion" "Easing curves"
  add_design_slice "$dir" "visual-qa" "Visual QA" "Snapshot diffing"
  add_design_slice "$dir" "ui-states" "UI States" "Empty state recovery"
  add_design_slice "$dir" "design-styles" "Design Styles" "Surface materiality"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 7 | Typography'
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '| 2. Architect | Lock contracts | Staff Engineer | [usability](ux/usability.md) |' '| 2. Architect | Lock contracts | Staff Engineer | [usability](ux/usability.md), [typography](design/typography.md), [color-design](design/color-design.md), [layout](design/layout.md), [motion](design/motion.md), [visual-qa](design/visual-qa.md), [ui-states](design/ui-states.md) |'
  assert_fail_match "flows.md stage with > 6 base links fails" \
    "exceeds max 6 base links \(found 7\)" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-bad-stage-order)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '| 2. Architect |' '| 3. Architect |'
  assert_fail_match "flows.md out-of-order stage number fails" \
    "out-of-order stage number '3'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-bad-modifier-stage)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '(Stages 1, 4)' '(Stages 1, 6)'
  assert_fail_match "flows.md modifier stage outside 0-5 fails" \
    "invalid modifier stage '6'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-bad-modifier-folder)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '(Stages 1, 4):** [usability](ux/usability.md)' '(Stages 1, 4):** [usability](design/usability.md)'
  assert_fail_match "flows.md modifier link with wrong domain folder fails" \
    "wrong domain folder for slice 'usability'" \
    --prompts-dir "$dir/prompts"
}

test_graph_and_reachability_rules() {
  local dir
  dir="$(run_case_dir isolated-in-deg-zero)"
  add_design_slice "$dir" "layout" "Layout" "Spatial rhythm"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '`typography`, `color-design`, `usability`' '`typography`, `color-design`, `usability`, `layout`'
  assert_fail_match "slice with in_deg == 0 fails" \
    "isolated vocabulary slice 'layout'.*has in_deg=0" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir unreachable-slice)"
  add_design_slice "$dir" "layout" "Layout" "Spatial rhythm"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '`color-design`, `usability`' '`color-design`, `usability`, `layout`'
  assert_fail_match "slice unreachable from flows.md and Presets fails" \
    "unreachable vocabulary slice 'layout'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir reached-only-via-modifier)"
  add_design_slice "$dir" "layout" "Layout" "Spatial rhythm"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '`color-design`, `usability`' '`color-design`, `usability`, `layout`'
  replace_literal_in_file "$dir/prompts/vocabulary/flows.md" '(Stages 1, 4):** [usability](ux/usability.md)' '(Stages 1, 4):** [usability](ux/usability.md), [layout](design/layout.md)'
  assert_pass "slice reached via flows.md modifier with in_deg >= 1 passes" \
    --prompts-dir "$dir/prompts"
}

test_stray_root_md_and_depth_two() {
  local dir
  dir="$(run_case_dir stray-root-md)"
  printf '# Stray\n\n- Stray term\n' >"$dir/prompts/vocabulary/stray.md"
  assert_fail_match "stray .md file in vocabulary/ root fails" \
    "stray markdown file in vocabulary/ root" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir depth-two-subfolder)"
  mkdir -p "$dir/prompts/vocabulary/design/nested"
  printf '# Nested\n\n- Nested term\n' >"$dir/prompts/vocabulary/design/nested/extra.md"
  assert_fail_match "depth-2 subfolder under vocabulary/<domain>/ fails" \
    "nested subdirectory not permitted under vocabulary domain" \
    --prompts-dir "$dir/prompts"
}

test_slug_validation_and_global_collision() {
  local dir
  dir="$(run_case_dir compound-slice-and)"
  add_design_slice "$dir" "foo-and-bar" "Foo Bar" "Unique alpha"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  assert_fail_match "compound slice filename with -and- fails" \
    "compound vocabulary filename not permitted" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir compound-slice-or)"
  add_design_slice "$dir" "foo-or-bar" "Foo Bar" "Unique beta"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  assert_fail_match "compound slice filename with -or- fails" \
    "compound vocabulary filename not permitted" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir compound-domain-dir)"
  mkdir -p "$dir/prompts/vocabulary/ux-and-ui"
  cat >"$dir/prompts/vocabulary/ux-and-ui/README.md" <<'EOF'
# Interface Craft

## Vocabulary Index

| Title | File | Scope | Related | When to Load |
| :--- | :--- | :--- | :--- | :--- |
| Flows | [flows.md](flows.md) | Web | `usability` | Flow diagrams |
EOF
  printf '# Flows\n\n## Paths\n\n- Branching paths\n' >"$dir/prompts/vocabulary/ux-and-ui/flows.md"
  insert_after_literal_in_file "$dir/prompts/vocabulary/README.md" 'ux/README.md' '| Interface Craft | Product Experience | [ux-and-ui/README.md](ux-and-ui/README.md) | 1 | Compound domain |'
  assert_fail_match "compound domain directory with -and- fails" \
    "compound vocabulary domain directory not permitted" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir global-slug-collision)"
  printf '# Duplicate Typography\n\n## Core\n\n- Distinct bullet\n' >"$dir/prompts/vocabulary/ux/typography.md"
  insert_after_literal_in_file "$dir/prompts/vocabulary/ux/README.md" 'usability.md' '| Typography | [typography.md](typography.md) | Web | `usability` | Duplicate slug |'
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 1 | Usability' '| 2 | Usability'
  assert_fail_match "global slug collision across two domains fails" \
    "duplicate vocabulary slug 'typography' across domains" \
    --prompts-dir "$dir/prompts"
}

test_domain_subindex_tables_and_related() {
  local dir
  dir="$(run_case_dir domain-escapes-link)"
  printf '\nCross link [usability.md](../ux/usability.md).\n' >>"$dir/prompts/vocabulary/design/README.md"
  assert_fail_match "domain sub-index linking outside its own folder fails" \
    "domain index link outside vocabulary/design/<slug>.md" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir orphan-slice)"
  printf '# Layout\n\n## Grid\n\n- Spatial rhythm\n' >"$dir/prompts/vocabulary/design/layout.md"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  assert_fail_match "orphan slice not listed in domain README.md fails" \
    "orphan vocabulary slice not linked from" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bad-column-count)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '| Type scales and rhythm |' ''
  assert_fail_match "slice table row without 5 columns fails" \
    "slice table row must have 5 columns" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir empty-table-cell)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '| Web, Universal |' '|   |'
  assert_fail_match "slice table row with empty cell fails" \
    "slice table row has empty column" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir unknown-related-slug)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '`usability` | Type scales' '`nonexistent-slug` | Type scales'
  assert_fail_match "unknown Related slug in domain README.md fails" \
    "unknown Related vocabulary slug 'nonexistent-slug'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir self-referential-related)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '`color-design`, `usability`' '`typography`, `usability`'
  assert_fail_match "self-referential Related slug in domain README.md fails" \
    "self-referential Related slug 'typography'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir md001-h3-without-h2)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '## Vocabulary Index' ''
  assert_fail_match "domain README with H3 before H2 fails MD001" \
    "heading level skip \(MD001" \
    --prompts-dir "$dir/prompts"
}

test_presets_root_and_domain_local() {
  local dir
  dir="$(run_case_dir preset-escaped-pipe)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" 'Building visual interfaces' 'Building visual \| layout interfaces'
  assert_pass "escaped pipe in ## Presets summary column parses cleanly" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-root-unknown-slug)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '`color-design`' '`missing-domain`'
  assert_fail_match "unknown slug in root ## Presets fails" \
    "unknown vocabulary preset slug 'missing-domain'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-root-empty-col)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '`typography`, `color-design`, `usability`' ''
  assert_fail_match "empty Vocabularies column in root ## Presets fails" \
    "preset row missing vocabulary slugs" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-domain-local-broken-slug)"
  replace_literal_in_file "$dir/prompts/vocabulary/ux/README.md" '`usability`, `typography`' '`usability`, `ghost-slug`'
  assert_fail_match "broken slug in domain-local ## Presets fails" \
    "unknown vocabulary preset slug 'ghost-slug'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-duplicate-name)"
  replace_literal_in_file "$dir/prompts/vocabulary/ux/README.md" '| Usability Audit |' '| UI Craft |'
  assert_fail_match "duplicate preset name across root and domain-local ## Presets fails" \
    "duplicate vocabulary preset 'UI Craft'" \
    --prompts-dir "$dir/prompts"
}

test_slice_links_content_and_paths() {
  local dir i
  dir="$(run_case_dir slice-cross-file-link)"
  printf '\n- See [color-design.md](color-design.md)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "cross-file link inside vocabulary/<domain>/<slug>.md fails" \
    "spoke-to-spoke link in" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cross-file-duplicate-bullet)"
  printf '\n-   modular   scale  \n' >>"$dir/prompts/vocabulary/ux/usability.md"
  assert_fail_match "cross-file duplicate normalized bullet across vocabulary slices fails" \
    "duplicate vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir slice-exceeds-94-lines)"
  for i in $(seq 1 90); do
    printf -- '- Term %s\n' "$i" >>"$dir/prompts/vocabulary/design/typography.md"
  done
  assert_fail_match "vocabulary slice with >= 95 lines fails" \
    "exceeds < 95-line cap" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir empty-slices-cell)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 |' '| |'
  assert_fail_match "empty Slices cell in ## Domains fails" \
    "missing slice count for domain" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir relative-parent-prompts-dir)"
  local sub_cwd="$dir/nested"
  mkdir -p "$sub_cwd"
  if (cd "$sub_cwd" && "$VALIDATOR" --prompts-dir ../prompts >/dev/null 2>&1); then
    printf 'PASS: relative ../prompts path resolves cleanly\n'
    passed=$((passed + 1))
  else
    printf 'FAIL: relative ../prompts path resolves cleanly\n'
    failed=$((failed + 1))
  fi
}

test_slice_h2_srp_h3_ban_and_bullet_parens() {
  local dir
  dir="$(run_case_dir slice-h2-conjunction-and)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/typography.md" '## Scale' '## Scale and Rhythm'
  assert_fail_match "slice H2 heading with 'and' fails" \
    "forbidden conjunction .* slice H2 heading 'Scale and Rhythm'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir slice-h2-conjunction-or)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/typography.md" '## Scale' '## Scale or Hierarchy'
  assert_fail_match "slice H2 heading with 'or' fails" \
    "forbidden conjunction .* slice H2 heading 'Scale or Hierarchy'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir slice-h3-subheading)"
  printf '\n### Subscale\n\n- Micro scale\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "slice H3 subheading fails" \
    "subheading level H3\+ not permitted inside vocabulary slice" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-unclosed-backtick)"
  printf '\n- Fluid sizing (`clamp() unclosed)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bullet with unclosed backtick fails" \
    "unclosed backtick in vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-nested-parens)"
  printf '\n- Optical sizing (adjusts stroke (at small sizes))\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bullet with nested parens fails" \
    "nested or unbalanced parentheses in vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-unbalanced-parens-open)"
  printf '\n- Optical sizing (unclosed gloss\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bullet with unclosed opening paren fails" \
    "nested or unbalanced parentheses in vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-unbalanced-parens-close)"
  printf '\n- Optical sizing stray closing)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bullet with stray closing paren fails" \
    "nested or unbalanced parentheses in vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-multi-paren-groups)"
  printf '\n- Term (first gloss) (second gloss)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bullet with more than 1 parenthetical group fails" \
    "multiple parenthetical groups \(2\) in vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-asterisk-multi-paren)"
  printf '\n* Term (a) (b)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "asterisk bullet with more than 1 parenthetical group fails" \
    "multiple parenthetical groups \(2\) in vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-tab-multi-paren)"
  printf '\n-\tTerm (a) (b)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "tab-delimited dash bullet with more than 1 parenthetical group fails" \
    "multiple parenthetical groups \(2\) in vocabulary bullet" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-mid-parens)"
  printf '\n- Term (gloss) vs. Other\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bullet with mid-bullet parens fails" \
    "parenthetical group must be a single non-empty trailing gloss preceded by whitespace" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-missing-space-before-paren)"
  printf '\n- Foo(bar)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bullet with missing space before trailing paren fails" \
    "parenthetical group must be a single non-empty trailing gloss preceded by whitespace" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-empty-parens)"
  printf '\n- Empty gloss ()\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bullet with empty trailing parens fails" \
    "parenthetical group must be a single non-empty trailing gloss preceded by whitespace" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-valid-single-trailing-gloss)"
  printf '\n- Term vs. Other (concise gloss)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "bullet with valid single trailing gloss passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-valid-backticked-parens-in-gloss)"
  printf "\n- Fluid type (anchoring \`clamp()\` in rem)\n" >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "bullet with backticked parens inside trailing gloss passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-valid-backticked-parens-in-lead)"
  printf "\n- \`Leq(m)\` loudness (weighted average)\n" >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "bullet with backticked parens in lead before trailing gloss passes" \
    --prompts-dir "$dir/prompts"

  local out rc
  dir="$(run_case_dir scanner-missing-fails-closed)"
  mkdir -p "$dir/bin/lib"
  cp "$VALIDATOR" "$dir/bin/check-vocabulary.sh"
  cp "$SCRIPT_DIR/lib/check-common.sh" "$dir/bin/lib/check-common.sh"
  cp "$REPO_ROOT/prompts/taxonomy.json" "$dir/prompts/taxonomy.json"
  rc=0
  out="$("$dir/bin/check-vocabulary.sh" --prompts-dir "$dir/prompts" 2>&1)" || rc=$?
  if ((rc != 0)) && grep -qE "missing or unreadable slice scanner helper" <<<"$out"; then
    passed=$((passed + 1))
    printf 'PASS: missing scan-vocab-slice.awk fails closed\n'
  else
    failed=$((failed + 1))
    printf 'FAIL: missing scan-vocab-slice.awk fails closed (got exit %s)\n%s\n' "$rc" "$out" >&2
  fi

  dir="$(run_case_dir scanner-broken-awk-fails-closed)"
  mkdir -p "$dir/bin/lib"
  cp "$VALIDATOR" "$dir/bin/check-vocabulary.sh"
  cp "$SCRIPT_DIR/lib/check-common.sh" "$dir/bin/lib/check-common.sh"
  cp "$REPO_ROOT/prompts/taxonomy.json" "$dir/prompts/taxonomy.json"
  printf '{ invalid ( awk syntax\n' >"$dir/bin/lib/scan-vocab-slice.awk"
  rc=0
  out="$("$dir/bin/check-vocabulary.sh" --prompts-dir "$dir/prompts" 2>&1)" || rc=$?
  if ((rc != 0)) && grep -qE "vocabulary slice scanner failed" <<<"$out"; then
    passed=$((passed + 1))
    printf 'PASS: broken scan-vocab-slice.awk fails closed\n'
  else
    failed=$((failed + 1))
    printf 'FAIL: broken scan-vocab-slice.awk fails closed (got exit %s)\n%s\n' "$rc" "$out" >&2
  fi
}

test_slice_gloss_length_and_acronym_gates() {
  local dir gloss140 gloss141 acr slug
  gloss140="$(printf '%140s' '' | tr ' ' 'a')"
  gloss141="$(printf '%141s' '' | tr ' ' 'a')"

  dir="$(run_case_dir bullet-gloss-140-chars-passes)"
  printf '\n- Boundary gloss (%s)\n' "$gloss140" >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "inner gloss of exactly 140 chars passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-gloss-141-chars-fails)"
  printf '\n- Oversize gloss (%s)\n' "$gloss141" >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "inner gloss of 141 chars fails" \
    "trailing gloss exceeds 140-char cap \(141 chars\)" \
    --prompts-dir "$dir/prompts"

  for acr in SRP HyDE C2PA 2PC P/D NASA-TLX mTLS fBm; do
    slug="${acr//\//-}"
    dir="$(run_case_dir "bullet-bare-acronym-${slug}")"
    printf '\n- Sample term (%s)\n' "$acr" >>"$dir/prompts/vocabulary/design/typography.md"
    assert_fail_match "bare trailing acronym (${acr}) fails" \
      "bare trailing acronym paren '\(${acr}\)' not permitted \(use inline 'Term / ${acr}'\)" \
      --prompts-dir "$dir/prompts"
  done

  dir="$(run_case_dir bullet-gloss-lowercase-single-word-passes)"
  printf '\n- Restitution (bounciness)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "lowercase single-word gloss (bounciness) passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-inline-slash-acronym-passes)"
  printf '\n- Single Responsibility Principle / SRP\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "inline 'Single Responsibility Principle / SRP' passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-gloss-titlecase-proper-noun-passes)"
  printf '\n- Dimensional modeling (Kimball)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "TitleCase proper noun gloss (Kimball) passes" \
    --prompts-dir "$dir/prompts"
}

main() {
  make_vocab_fixture "$FIXTURE_TEMPLATE"

  test_real_repository
  test_clean_three_hop_baseline
  test_runs_through_symlink
  test_root_index_rules
  test_conjunction_and_scope_rules
  test_guided_flows_rules
  test_graph_and_reachability_rules
  test_stray_root_md_and_depth_two
  test_slug_validation_and_global_collision
  test_domain_subindex_tables_and_related
  test_presets_root_and_domain_local
  test_slice_links_content_and_paths
  test_slice_h2_srp_h3_ban_and_bullet_parens
  test_slice_gloss_length_and_acronym_gates

  finish_tests
}

main "$@"
