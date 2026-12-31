#!/usr/bin/env bash
set -euo pipefail
shopt -s inherit_errexit

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
readonly SCRIPT_DIR
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
readonly REPO_ROOT
readonly VALIDATOR="$SCRIPT_DIR/check-vocabulary.sh"

# shellcheck source=check-test-lib.sh disable=SC1091  # outside-limit: standalone shellcheck runs without -x and cannot follow SCRIPT_DIR sources: https://www.shellcheck.net/wiki/SC1091
source "$SCRIPT_DIR/check-test-lib.sh"

make_vocab_fixture() {
  local dir="$1"
  mkdir -p "$dir/prompts/vocabulary/design" "$dir/prompts/vocabulary/ux" "$dir/prompts/vocabulary/flows" "$dir/prompts/references"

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

End-to-end 6-stage lifecycle maps: open [flows/README.md](flows/README.md) to pick a project archetype.

## Presets

| Preset | Vocabularies | When to Use |
| :--- | :--- | :--- |
| UI Craft | `typography`, `color-design`, `usability` | Building visual interfaces |
EOF

  cat >"$dir/prompts/vocabulary/flows/README.md" <<'EOF'
# Guided Flows

End-to-end lifecycle sequences.

## Flow Index

| Archetype | File | Stages | Best For |
| :--- | :--- | :--- | :--- |
| Web Application | [web-application.md](web-application.md) | 6 | Interactive web products |
EOF

  cat >"$dir/prompts/vocabulary/flows/web-application.md" <<'EOF'
# Web Application

End-to-end lifecycle from discovery through operations.

- **Modifier `Inclusive Pass` (Stages 1, 4):** [usability](../ux/usability.md)

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Frame | Define scope | Product Lead | [usability](../ux/usability.md) | Problem brief approved |
| 1. Pre-Vis | Cheap alignment | UX Designer | [typography](../design/typography.md), [color-design](../design/color-design.md) | Prototype approved |
| 2. Architect | Lock contracts | Staff Engineer | [usability](../ux/usability.md) | Interfaces approved |
| 3. Build | Deliver slice | Frontend Engineer | [typography](../design/typography.md), [color-design](../design/color-design.md) | Vertical slice green |
| 4. Verify | Validate craft | QA Engineer | [usability](../ux/usability.md), [typography](../design/typography.md) | Zero critical defects |
| 5. Operate | Sustain service | SRE | [color-design](../design/color-design.md) | Telemetry nominal |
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
  assert_pass "clean 3-hop baseline with 5-col Domains, 10-tag Scope, flows/, and Presets passes" \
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

  dir="$(run_case_dir duplicate-domain-row)"
  insert_after_literal_in_file "$dir/prompts/vocabulary/README.md" 'design/README.md' "$(grep -F 'design/README.md' "$dir/prompts/vocabulary/README.md")"
  assert_fail_match "domain listed twice in root ## Domains fails" \
    "duplicate domain row 'design'" \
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
  mv "$dir/prompts/vocabulary/flows/web-application.md" "$dir/prompts/vocabulary/flows/web-app.md"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-app.md" '# Web Application' '# Web and App'
  replace_literal_in_file "$dir/prompts/vocabulary/flows/README.md" '| Web Application | [web-application.md](web-application.md) |' '| Web and App | [web-app.md](web-app.md) |'
  assert_fail_match "conjunction 'and' in guided flow heading fails" \
    "forbidden conjunction .* guided flow (archetype|H1 title) 'Web and App'" \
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
  local dir i
  dir="$(run_case_dir missing-flows-dir)"
  rm -rf "$dir/prompts/vocabulary/flows"
  assert_fail_match "missing prompts/vocabulary/flows/ directory fails" \
    "missing guided flows directory" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir missing-flows-readme)"
  rm -f "$dir/prompts/vocabulary/flows/README.md"
  assert_fail_match "missing prompts/vocabulary/flows/README.md fails" \
    "missing guided flows index" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir stray-root-flows-md)"
  printf '# Legacy Flows\n' >"$dir/prompts/vocabulary/flows.md"
  assert_fail_match "stray prompts/vocabulary/flows.md at root fails" \
    "stray markdown file in vocabulary/ root" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir root-stale-flows-md-link)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '[flows/README.md](flows/README.md)' '[flows.md](flows.md)'
  assert_fail_match "stale flows.md link in root ## Guided Flows fails" \
    "invalid guided flows link 'flows.md'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir reserved-flows-domain)"
  insert_after_literal_in_file "$dir/prompts/vocabulary/README.md" 'ux/README.md' '| Flows | Product Experience | [flows/README.md](flows/README.md) | 1 | Reserved dir |'
  assert_fail_match "declaring reserved flows/ as a domain in ## Domains fails" \
    "reserved directory 'flows' cannot be declared as a vocabulary domain" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-index-missing-file)"
  insert_after_literal_in_file "$dir/prompts/vocabulary/flows/README.md" 'web-application.md' '| Video Game | [video-game.md](video-game.md) | 6 | Game lifecycle |'
  assert_fail_match "flows/README.md entry missing on disk fails" \
    "guided flow 'video-game.md' listed in .* not found on disk" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-orphan-file)"
  cat >"$dir/prompts/vocabulary/flows/design-system.md" <<'EOF'
# Design System

Token system workflow.

| Stage | Goal | Specialist Roles | Vocabularies | Exit Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0. Frame | Scope | Lead | [typography](../design/typography.md) | Approved |
| 1. Pre-Vis | Align | Designer | [color-design](../design/color-design.md) | Signed off |
| 2. Architect | Tokens | Architect | [typography](../design/typography.md) | Locked |
| 3. Build | Components | Engineer | [color-design](../design/color-design.md) | Built |
| 4. Verify | Audit | QA | [usability](../ux/usability.md) | Verified |
| 5. Operate | Maintain | Lead | [typography](../design/typography.md) | Stable |
EOF
  assert_fail_match "orphan flow file not listed in flows/README.md fails" \
    "orphan guided flow not listed in" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-wrong-owner-folder)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '[typography](../design/typography.md)' '[typography](../ux/typography.md)'
  assert_fail_match "flow slice link pointing to wrong domain folder fails" \
    "wrong domain folder for slice 'typography'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-missing-parent-prefix)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '[typography](../design/typography.md)' '[typography](design/typography.md)'
  assert_fail_match "flow slice link missing ../ relative prefix fails" \
    "invalid slice link path 'design/typography.md'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-unknown-slice-link)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '[usability](../ux/usability.md)' '[ghost](../ux/ghost.md)'
  assert_fail_match "flow link to nonexistent slice fails" \
    "unknown vocabulary slice 'ghost'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-over-six-stage-links)"
  add_design_slice "$dir" "layout" "Layout" "Spatial rhythm"
  add_design_slice "$dir" "motion" "Motion" "Easing curves"
  add_design_slice "$dir" "visual-qa" "Visual QA" "Snapshot diffing"
  add_design_slice "$dir" "ui-states" "UI States" "Empty state recovery"
  add_design_slice "$dir" "design-styles" "Design Styles" "Surface materiality"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 7 | Typography'
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '| 2. Architect | Lock contracts | Staff Engineer | [usability](../ux/usability.md) |' '| 2. Architect | Lock contracts | Staff Engineer | [usability](../ux/usability.md), [typography](../design/typography.md), [color-design](../design/color-design.md), [layout](../design/layout.md), [motion](../design/motion.md), [visual-qa](../design/visual-qa.md), [ui-states](../design/ui-states.md) |'
  assert_fail_match "flow stage with > 6 base links fails" \
    "exceeds max 6 base links \(found 7\)" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-bad-stage-order)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '| 2. Architect |' '| 3. Architect |'
  assert_fail_match "flow out-of-order stage number fails" \
    "out-of-order stage number '3'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-bad-modifier-stage)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '(Stages 1, 4)' '(Stages 1, 6)'
  assert_fail_match "flow modifier stage outside 0-5 fails" \
    "invalid modifier stage '6'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-bad-modifier-folder)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '(Stages 1, 4):** [usability](../ux/usability.md)' '(Stages 1, 4):** [usability](../design/usability.md)'
  assert_fail_match "flow modifier link with wrong domain folder fails" \
    "wrong domain folder for slice 'usability'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-title-mismatch)"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '# Web Application' '# Web Portal'
  assert_fail_match "flow H1 not matching filename slug and flows/README.md fails" \
    "does not match filename 'web-application.md'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir flows-exceeds-80-lines)"
  for i in $(seq 1 70); do
    printf '\n' >>"$dir/prompts/vocabulary/flows/web-application.md"
  done
  assert_fail_match "guided flow exceeding 80-line cap fails" \
    "guided flow exceeds 80-line cap" \
    --prompts-dir "$dir/prompts"
}

test_graph_and_reachability_rules() {
  local dir
  dir="$(run_case_dir isolated-in-deg-zero)"
  add_design_slice "$dir" "layout" "Layout" "Spatial rhythm"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" "\`typography\`, \`color-design\`, \`usability\`" "\`typography\`, \`color-design\`, \`usability\`, \`layout\`"
  assert_fail_match "slice with in_deg == 0 fails" \
    "isolated vocabulary slice 'layout'.*has in_deg=0" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir unreachable-slice)"
  add_design_slice "$dir" "layout" "Layout" "Spatial rhythm"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" "\`color-design\`, \`usability\`" "\`color-design\`, \`usability\`, \`layout\`"
  assert_fail_match "slice unreachable from flows/*.md and Presets fails" \
    "unreachable vocabulary slice 'layout'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir reached-only-via-modifier)"
  add_design_slice "$dir" "layout" "Layout" "Spatial rhythm"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" '| 2 | Typography' '| 3 | Typography'
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" "\`color-design\`, \`usability\`" "\`color-design\`, \`usability\`, \`layout\`"
  replace_literal_in_file "$dir/prompts/vocabulary/flows/web-application.md" '(Stages 1, 4):** [usability](../ux/usability.md)' '(Stages 1, 4):** [usability](../ux/usability.md), [layout](../design/layout.md)'
  assert_pass "slice reached via flow modifier with in_deg >= 1 passes" \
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
  insert_after_literal_in_file "$dir/prompts/vocabulary/ux/README.md" 'usability.md' "| Typography | [typography.md](typography.md) | Web | \`usability\` | Duplicate slug |"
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

  dir="$(run_case_dir duplicate-slice-row)"
  insert_after_literal_in_file "$dir/prompts/vocabulary/design/README.md" 'typography.md' "$(grep -F 'typography.md' "$dir/prompts/vocabulary/design/README.md")"
  assert_fail_match "slice listed twice in domain README.md fails" \
    "duplicate slice row 'typography.md'" \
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
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" "\`usability\` | Type scales" "\`nonexistent-slug\` | Type scales"
  assert_fail_match "unknown Related slug in domain README.md fails" \
    "unknown Related vocabulary slug 'nonexistent-slug'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir self-referential-related)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" "\`color-design\`, \`usability\`" "\`typography\`, \`usability\`"
  assert_fail_match "self-referential Related slug in domain README.md fails" \
    "self-referential Related slug 'typography'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir md001-h3-without-h2)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/README.md" '## Vocabulary Index' ''
  assert_fail_match "domain README with H3 before H2 fails MD001" \
    "heading level skip \(MD001" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir empty-zero-byte-domain-readme)"
  mkdir -p "$dir/prompts/vocabulary/empty-domain"
  : >"$dir/prompts/vocabulary/empty-domain/README.md"
  insert_after_literal_in_file "$dir/prompts/vocabulary/README.md" 'ux/README.md' '| Empty Domain | Product Experience | [empty-domain/README.md](empty-domain/README.md) | 0 | Placeholder |'
  assert_fail_match "zero-byte domain README fails missing H1 check" \
    "missing # H1 title in .*vocabulary/empty-domain/README\.md" \
    --prompts-dir "$dir/prompts"
}

test_presets_root_and_domain_local() {
  local dir
  dir="$(run_case_dir preset-escaped-pipe)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" 'Building visual interfaces' 'Building visual \| layout interfaces'
  assert_pass "escaped pipe in ## Presets summary column parses cleanly" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-root-unknown-slug)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" "\`color-design\`" "\`missing-domain\`"
  assert_fail_match "unknown slug in root ## Presets fails" \
    "unknown vocabulary preset slug 'missing-domain'" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-root-empty-col)"
  replace_literal_in_file "$dir/prompts/vocabulary/README.md" "\`typography\`, \`color-design\`, \`usability\`" ''
  assert_fail_match "empty Vocabularies column in root ## Presets fails" \
    "preset row missing vocabulary slugs" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir preset-domain-local-broken-slug)"
  replace_literal_in_file "$dir/prompts/vocabulary/ux/README.md" "\`usability\`, \`typography\`" "\`usability\`, \`ghost-slug\`"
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

  local duplicate_pattern='duplicate vocabulary bullet in .*design/typography\.md:7 \(also in .*design/typography\.md:5\)'
  dir="$(run_case_dir same-file-exact-duplicate)"
  printf -- '- Modular scale\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "exact duplicate bullet in one slice fails" \
    "$duplicate_pattern" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir same-file-normalized-duplicate)"
  printf -- '-   MODULAR\t  scale  \n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "normalized duplicate bullet in one slice fails" \
    "$duplicate_pattern" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir valid-bullet-ampersands)"
  printf -- '- %s\n' 'M&E' 'ATT&CK' 'E&O' 'Type scale (ratio between sizes)' 'Scale range (span of sizes)' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "bullet ampersands and distinct leads with glosses pass" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cross-file-bare-then-glossed-lead)"
  printf -- '- Modular scale (harmonious typographic ratio)\n' >>"$dir/prompts/vocabulary/ux/usability.md"
  assert_fail_match "bare-then-glossed duplicate term lead across slices fails" \
    "duplicate bare-vs-glossed vocabulary term lead in .*ux/usability\.md:7 \(also in .*design/typography\.md:5\): Modular scale" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cross-file-glossed-then-bare-lead)"
  printf -- '- Baseline grid (vertical alignment rhythm)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  printf -- '- Baseline grid\n' >>"$dir/prompts/vocabulary/ux/usability.md"
  assert_fail_match "glossed-then-bare duplicate term lead across slices fails" \
    "duplicate bare-vs-glossed vocabulary term lead in .*ux/usability\.md:7 \(also in .*design/typography\.md:7\): Baseline grid" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir same-file-bare-vs-glossed-lead)"
  printf -- '- Modular scale (harmonious typographic ratio)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "bare-vs-glossed duplicate term lead within one slice fails" \
    "duplicate bare-vs-glossed vocabulary term lead in .*design/typography\.md:7 \(also in .*design/typography\.md:5\): Modular scale" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir cross-file-glossed-leads)"
  printf -- '- Baseline grid (vertical alignment rhythm)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  printf -- '- baseline  grid (shared line for text rows)\n' >>"$dir/prompts/vocabulary/ux/usability.md"
  assert_fail_match "two glossed entries with the same lead across slices fail" \
    "duplicate glossed vocabulary term lead in .*ux/usability\.md:7 \(also in .*design/typography\.md:7\): baseline grid" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir same-file-glossed-leads)"
  printf -- '- %s\n' 'Scale (ratio between sizes)' 'Scale (range of sizes)' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "two glossed entries with the same lead within one slice fail" \
    "duplicate glossed vocabulary term lead in .*design/typography\.md:8 \(also in .*design/typography\.md:7\): Scale" \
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

test_slice_shape() {
  local dir stray n=0
  for stray in 'Prose line.' '  - Nested term' '1. Numbered term' '```'; do
    n=$((n + 1))
    dir="$(run_case_dir "slice-stray-$n")"
    printf '%s\n' "$stray" >>"$dir/prompts/vocabulary/design/typography.md"
    assert_fail_match "slice line '$stray' fails" \
      "only headings and flat bullets under an H2" \
      --prompts-dir "$dir/prompts"
  done

  dir="$(run_case_dir slice-without-h2)"
  replace_literal_in_file "$dir/prompts/vocabulary/design/typography.md" '## Scale' ''
  assert_fail_match "slice bullet outside an H2 fails" \
    "only headings and flat bullets under an H2" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir slice-without-terms)"
  printf '# Typography\n\n## Scale\n' >"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "slice without terms fails" \
    "vocabulary slice has no terms" \
    --prompts-dir "$dir/prompts"
}

test_slice_h2_srp_h3_ban_and_bullet_parens() {
  local dir heading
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

  for heading in 'Scale & Rhythm' 'Scale&Rhythm'; do
    dir="$(run_case_dir "slice-h2-$heading")"
    replace_literal_in_file "$dir/prompts/vocabulary/design/typography.md" '## Scale' "## $heading"
    assert_fail_match "slice H2 heading '$heading' fails" \
      "forbidden ampersand in slice H2 heading '$heading' at .*design/typography\.md:3 " \
      --prompts-dir "$dir/prompts"
  done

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

  assert_vocab_helper_fails_closed() {
    local case_name="$1" target="$2" mode="$3" pattern="$4" label="$5" helper out rc
    local -a all_helpers=(
      "check-common.sh"
      "awk-common.awk"
      "scan-vocab-root.awk"
      "scan-vocab-domain.awk"
      "scan-vocab-slice.awk"
      "scan-vocab-flows-index.awk"
      "scan-vocab-flow.awk"
    )
    dir="$(run_case_dir "$case_name")"
    mkdir -p "$dir/bin/lib"
    cp "$VALIDATOR" "$dir/bin/check-vocabulary.sh"
    for helper in "${all_helpers[@]}"; do
      [[ "$mode" == "missing" && "$helper" == "$target" ]] && continue
      cp "$SCRIPT_DIR/lib/$helper" "$dir/bin/lib/$helper"
    done
    if [[ "$mode" == "broken" ]]; then
      printf '{ invalid ( awk syntax\n' >"$dir/bin/lib/$target"
    fi
    cp "$REPO_ROOT/prompts/taxonomy.json" "$dir/prompts/taxonomy.json"
    rc=0
    out="$("$dir/bin/check-vocabulary.sh" --prompts-dir "$dir/prompts" 2>&1)" || rc=$?
    if ((rc != 0)) && grep -qE "$pattern" <<<"$out"; then
      passed=$((passed + 1))
      printf 'PASS: %s\n' "$label"
    else
      failed=$((failed + 1))
      printf 'FAIL: %s (got exit %s)\n%s\n' "$label" "$rc" "$out" >&2
    fi
  }

  assert_vocab_helper_fails_closed "scanner-missing-fails-closed" "scan-vocab-slice.awk" "missing" \
    "missing or unreadable slice scanner helper" "missing scan-vocab-slice.awk fails closed"
  assert_vocab_helper_fails_closed "scanner-broken-awk-fails-closed" "scan-vocab-slice.awk" "broken" \
    "vocabulary slice scanner failed" "broken scan-vocab-slice.awk fails closed"
  assert_vocab_helper_fails_closed "domain-scanner-missing-fails-closed" "scan-vocab-domain.awk" "missing" \
    "missing or unreadable domain scanner helper" "missing scan-vocab-domain.awk fails closed"
  assert_vocab_helper_fails_closed "domain-scanner-broken-awk-fails-closed" "scan-vocab-domain.awk" "broken" \
    "vocabulary domain scanner failed" "broken scan-vocab-domain.awk fails closed"
  assert_vocab_helper_fails_closed "root-scanner-missing-fails-closed" "scan-vocab-root.awk" "missing" \
    "missing or unreadable root index scanner helper" "missing scan-vocab-root.awk fails closed"
  assert_vocab_helper_fails_closed "root-scanner-broken-awk-fails-closed" "scan-vocab-root.awk" "broken" \
    "vocabulary root index scanner failed" "broken scan-vocab-root.awk fails closed"
  assert_vocab_helper_fails_closed "awk-common-missing-fails-closed" "awk-common.awk" "missing" \
    "missing or unreadable shared awk helper" "missing awk-common.awk fails closed"
  assert_vocab_helper_fails_closed "awk-common-broken-awk-fails-closed" "awk-common.awk" "broken" \
    "vocabulary markdown link scanner failed" "broken awk-common.awk fails closed"
}

test_slice_gloss_length_and_acronym_gates() {
  local dir gloss140 gloss141 gloss140_utf8 gloss141_utf8 acr slug
  gloss140="$(printf '%140s' '' | tr ' ' 'a')"
  gloss141="$(printf '%141s' '' | tr ' ' 'a')"
  gloss140_utf8="$(printf '%139s' '' | tr ' ' 'a')–"
  gloss141_utf8="$(printf '%140s' '' | tr ' ' 'a')–"

  dir="$(run_case_dir bullet-gloss-140-chars-passes)"
  printf '\n- Boundary gloss (%s)\n' "$gloss140" >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "inner gloss of exactly 140 chars passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-gloss-141-chars-fails)"
  printf '\n- Oversize gloss (%s)\n' "$gloss141" >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "inner gloss of 141 chars fails" \
    "trailing gloss exceeds 140-char cap \(141 chars\)" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-gloss-140-utf8-chars-passes)"
  printf '\n- Non-ASCII boundary gloss (%s)\n' "$gloss140_utf8" >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "non-ASCII inner gloss of exactly 140 chars (142 UTF-8 bytes) passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-gloss-141-utf8-chars-fails)"
  printf '\n- Non-ASCII oversize gloss (%s)\n' "$gloss141_utf8" >>"$dir/prompts/vocabulary/design/typography.md"
  assert_fail_match "non-ASCII inner gloss of 141 chars (143 UTF-8 bytes) fails" \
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

  dir="$(run_case_dir bullet-gloss-hyphenated-prose-passes)"
  printf '\n- Lazy hydration (On-demand)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "capitalized hyphenated prose gloss (On-demand) passes" \
    --prompts-dir "$dir/prompts"

  dir="$(run_case_dir bullet-gloss-spaced-multi-acronym-passes)"
  printf '\n- Real-time transport protocol (RTP / RTCP)\n' >>"$dir/prompts/vocabulary/design/typography.md"
  assert_pass "spaced paired-variant/protocol parenthetical (RTP / RTCP) passes (Gate D bans only single-token bare acronyms)" \
    --prompts-dir "$dir/prompts"

  local awk_bin loc out rc ok_file bad_file tested_awks=0 scanner="$SCRIPT_DIR/lib/scan-vocab-slice.awk"
  dir="$(run_case_dir scanner-utf8-locale-parity)"
  ok_file="$dir/utf8-140.md"
  bad_file="$dir/utf8-141.md"
  printf '# UTF8\n\n## Gloss\n\n- Boundary (%s)\n' "$gloss140_utf8" >"$ok_file"
  printf '# UTF8\n\n## Gloss\n\n- Oversize (%s)\n' "$gloss141_utf8" >"$bad_file"
  for awk_bin in gawk mawk; do
    if ! command -v "$awk_bin" >/dev/null 2>&1; then
      printf 'SKIP: %s not installed\n' "$awk_bin"
      continue
    fi
    tested_awks=$((tested_awks + 1))
    for loc in C C.UTF-8; do
      rc=0
      out="$(LC_ALL="$loc" "$awk_bin" -v max_lines=94 -v max_gloss_chars=140 -f "$scanner" "$ok_file" 2>&1)" || rc=$?
      if ((rc == 0)) && ! grep -q "BULLET_GLOSS_LEN" <<<"$out"; then
        passed=$((passed + 1))
        printf 'PASS: %s under LC_ALL=%s accepts 140-char UTF-8 gloss (142 bytes)\n' "$awk_bin" "$loc"
      else
        failed=$((failed + 1))
        printf 'FAIL: %s under LC_ALL=%s accepts 140-char UTF-8 gloss (got exit %s)\n%s\n' "$awk_bin" "$loc" "$rc" "$out" >&2
      fi
      rc=0
      out="$(LC_ALL="$loc" "$awk_bin" -v max_lines=94 -v max_gloss_chars=140 -f "$scanner" "$bad_file" 2>&1)" || rc=$?
      if ((rc == 0)) && grep -q $'BULLET_GLOSS_LEN\034'"$bad_file"$'\0345\034141\034' <<<"$out"; then
        passed=$((passed + 1))
        printf 'PASS: %s under LC_ALL=%s reports 141 chars for 141-char UTF-8 gloss (143 bytes)\n' "$awk_bin" "$loc"
      else
        failed=$((failed + 1))
        printf 'FAIL: %s under LC_ALL=%s reports 141 chars for 141-char UTF-8 gloss (got exit %s)\n%s\n' "$awk_bin" "$loc" "$rc" "$out" >&2
      fi
    done
  done
  if ((tested_awks == 0)); then
    failed=$((failed + 1))
    printf 'FAIL: scanner UTF-8 locale parity check requires at least one of gawk or mawk\n' >&2
  fi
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
  test_slice_shape
  test_slice_h2_srp_h3_ban_and_bullet_parens
  test_slice_gloss_length_and_acronym_gates

  finish_tests
}

main "$@"
