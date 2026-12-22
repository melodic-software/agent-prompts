# Claude Code Harness Overlay: Audit Agent Harness

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Check command availability first:** Inspect active session slash commands and installed skills before invoking built-in audit commands; if an expected audit command is missing, recommend updating via `claude update` rather than fabricating its output, and fall back directly to the portable rubric in `prompt.md`.
- **Instruction and skill audit (`/doctor prompt-audit`):** When `AUDIT_SURFACE` is `prompts` or `both`, run `/doctor prompt-audit` against Claude Code instruction surfaces (`CLAUDE.md`, `.claude/rules/*.md`, `.claude/skills/`, and active plugin prompts) and merge verified findings into the unified severity-ranked report.
- **Custom harness prompt and code audits (`/claude-api prompt-audit`, `/claude-api harness-audit`):** For custom agent harnesses built on the Claude Platform, run `/claude-api prompt-audit` (system prompts, tool descriptions, skills) and `/claude-api harness-audit` (harness loop, verification gates, budgets, time signals, sub-agent routing, and unattended problem-reporting tool check) from the harness working directory whenever the `claude-api` skill is available. If the repository persists unattended problem reports, feed them into `/claude-api harness-audit` as primary evidence.
- **Native replacements for removed scaffolding:** When recommending replacements for redundant intermediate reviewers or prose boosters, prefer native final-gate completion checks (such as `/goal`) and explicit runtime `effort` settings over custom intermediate review loops or emphatic prompt text.
- **Isolated edits and evals (`OUTPUT_MODE: apply`):** Isolate modifications in `EnterWorktree`, verify repository checks, and compare before/after task score and cost before keeping unhobbling edits.
