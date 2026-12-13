# Claude Code Harness Overlay: Ablate Agent Text

Single-runtime capability binding for Claude Code alongside `prompt.txt`.

## Native Capabilities and Pitfalls

- **Instruction surface inventory:** Include root and nested `CLAUDE.md`, `AGENTS.md`, `.claude/rules/*.md` (including path/glob frontmatter), `.claude/skills/`, and active plugin instructions when cataloging unstructured text.
- **Replicate isolation:** Run each replicate in a fresh isolated git worktree (`EnterWorktree` or dedicated `git worktree add` checkout) and clean session so auto-loaded `CLAUDE.md` and `.claude/rules/` match only the target condition commit.
- **Capability-tier separation:** Grade blinded diffs and probe outputs in a separate fresh session using an independent stronger capability-tier judge launched from a neutral working directory so Condition A instructions do not enter judge context.
- **Transcript leak audit and cleanup:** Audit each replicate's session transcript to separate explicit `Read` tool opens from always-loaded context and flag any `git log`/`git show` history leaks; remove all temporary snapshot branches and worktrees before closeout.
