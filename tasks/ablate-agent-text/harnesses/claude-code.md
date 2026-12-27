# Claude Code Harness Overlay: Ablate Agent Text

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Instruction surface inventory:** Include root and nested `CLAUDE.md`, `AGENTS.md`, `.claude/rules/*.md` (including path/glob frontmatter), `.claude/skills/`, and active plugin instructions when cataloging unstructured text.
- **Replicate isolation:** Run each replicate in a fresh isolated git worktree (`EnterWorktree` or dedicated `git worktree add` checkout with a sanitized project-shaped directory and branch name, never meta words like `eval` or `candidate`) and clean session so auto-loaded `CLAUDE.md` and `.claude/rules/` match only the target condition commit.
- **Capability-tier separation:** Grade blinded diffs and probe outputs in a separate fresh session using an independent stronger capability-tier judge (ideally from another model family where configured) launched from a neutral working directory so Condition A instructions do not enter judge context.
- **Transcript leak audit and cleanup:** Record each replicate worktree path and session ID at launch, then audit only those replicate workspaces' transcript folders under `~/.claude/projects/<replicate-workspace-slug>/<session>.jsonl` (and `<session>/subagents/`), never globbing across unrelated projects. Separate explicit `Read` tool opens from always-loaded context, flag any `git log`/`git show` or sibling-branch history leaks, and remove all temporary snapshot branches and worktrees before closeout.
