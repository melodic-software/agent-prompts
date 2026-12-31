# Forms

## Form Structure

- Single-column vertical scan line
- Logical field grouping (fieldsets and legends)
- Top-aligned persistent labels
- Placeholder-as-label anti-pattern avoidance
- Explicit required/optional marking (mark minority or both; avoiding bare unexplained asterisks)
- Above-control hint placement (between label and input, linked via `aria-describedby`)
- Input width proportional to expected value
- Form action hierarchy (primary submit on scan line, separated destructive and secondary actions)

## Input Ergonomics

- Forgiving input parsing and format normalization (Postel's law)
- Non-obstructive input masks
- Non-arithmetic numeric text inputs (`type="text"` with `inputmode="numeric"` over `type="number"`)
- Virtual keyboard alignment (`inputmode` and `enterkeyhint`: `next`, `done`, `search`, `send`)
- Autofill and password-manager field semantics (WCAG 1.3.5 input-purpose tokens, avoiding `autocomplete="off"`)
- Passkey conditional autofill and OTP autofill tokens (`webauthn`, `one-time-code`)
- Password visibility reveal toggle
- Confirm-password field elimination (paired with visibility reveal toggle)
- Paste-friendly fields (codes, credentials, cards)
- Auto-tabbing anti-pattern avoidance (unified paste and backspace across segmented inputs)
- Luhn validation and automatic payment-card network detection
- Combobox and typeahead filtering
- Cardinality-matched choice controls (segmented 2–4, visible radios 2–7, select or combobox for large lists)
- Memorable-date numeric fields vs. calendar date-picker selection
- Address lookup autocomplete with explicit manual-entry fallback
- Soft character and word limits with polite live counters (no silent `maxlength` truncation)
- File upload dropzone ergonomics (upfront type/size rules, keyboard trigger, per-file progress and retry)
- Message composer (the field in which a message with text and attachments is put together, and which keeps it until it is sent)

## Validation

- Reward-early, punish-late inline validation
- Blur vs. live vs. submit validation timing
- Interaction-gated validation styling (`:user-invalid` and `:user-valid` over premature `:invalid`)
- Enabled submit with actionable error summary (avoiding disabled submit buttons)
- Accessible form error summary with field jump links and focus shift on failed submit
- Preserving all user input on validation or server failure
- Inline field-level error association (`aria-invalid` with `aria-describedby` or `aria-errormessage`)
- Client-side and server-side validation parity (mapping server field errors back to controls)
- Live length and breached-password blocklist feedback (avoiding arbitrary composition rules)

## Multi-Step Flows

- Multi-step wizard and progress stepper
- Task list page (a long form split into tasks with a status each, done in any order and over several visits)
- One-thing-per-page progressive flows (for complex or branching questionnaires)
- Conditional field branching
- Check-answers review step with per-field change return links (WCAG 3.3.4)

## Submission Resilience

- Autosave and draft recovery (no lost work)
- Unsaved-changes exit guard
- Idempotent double-submit prevention
