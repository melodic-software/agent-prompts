## Parameters

- `SCOPE`: `current-repository` (or explicit UI, copy, or docs paths)
- `AUDIENCE`: `product-users` (`product-users` | `developers` | `mixed`)
- `OUTPUT_MODE`: `apply` (`read-only` | `apply`)

## Prompt

Go through all user-facing text within `SCOPE` tailored for `AUDIENCE` and improve the copywriting.

- Remove waffle, folksy filler, redundant subheaders, and robotic phrasing; be direct and concise.
- Match the product's voice and tone consistently across labels, headings, empty states, errors, tooltips, and descriptions.
- Focus on natural flow of language without altering technical identifiers, key names, or functional behavior.
- Under `read-only`, list concrete before/after rewrites (`path:line`) without modifying files; under `apply`, apply clean edits and summarize the main voice improvements.
