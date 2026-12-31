# shellcheck shell=bash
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
