# Forms

## Form Structure and Labeling

- Single-column vertical scan line
- Logical field grouping (fieldsets and legends)
- Top-aligned persistent labels
- Placeholder-as-label anti-pattern avoidance
- Mark-the-minority required vs. optional field labeling
- Inline helper text placement
- Input width proportional to expected value
- Button hierarchy (one primary action, clear secondary and tertiary tiers)

## Input Ergonomics and Parsing

- Forgiving input parsing and format normalization (Postel's law)
- Non-obstructive input masks
- Input-mode and virtual-keyboard alignment
- Autofill and password-manager field semantics
- Password visibility reveal toggle
- Paste-friendly fields (codes, credentials, cards)
- Luhn validation and automatic payment-card network detection
- Combobox and typeahead filtering
- Segmented controls, radio groups, and select dropdowns
- Culturally neutral name, address, and phone fields
- Smart inline defaults and auto-formatting

## Validation and Error Recovery

- Reward-early, punish-late inline validation
- Blur vs. live vs. submit validation timing
- Accessible form error summary with field jump links
- Preserving all user input on validation or server failure
- Inline field-level error association
- Real-time password and constraint criteria checklists

## Multi-Step and Submission Resilience

- Multi-step wizard and progress stepper
- Conditional field branching
- Review-and-confirm summary step
- Autosave and draft recovery (no lost work)
- Unsaved-changes exit guard
- Idempotent double-submit prevention
