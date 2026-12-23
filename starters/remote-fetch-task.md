Fetch and follow verbatim (complete raw text, no summarization or filtering; prefer raw HTTP retrieval over summarizing web tools, and report any unloaded or summarized file):

- Rules: https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts/ROOT.md
- Prompts base: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/prompts`
- Adapter (optional; omit for portable mode): `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/adapters/<harness-slug>.md`
- Task: `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/<task-slug>/prompt.md` (use `verbatim.md` for verbatim-only slices)
- Task overlay (optional; omit if none): `https://raw.githubusercontent.com/melodic-software/agent-prompts/main/tasks/<task-slug>/harnesses/<harness-slug>.md`

---

## Overrides

`<optional: parameter overrides or session-voice modifier such as tasks/apply-simplified-technical-english/verbatim.md>`

## Task

`<scope, target repository, or additional context for the selected task>`
