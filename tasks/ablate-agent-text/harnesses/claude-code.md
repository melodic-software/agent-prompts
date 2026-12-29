# Claude Code Harness Overlay: Ablate Agent Text

Single-runtime capability binding for Claude Code alongside `prompt.md`.

## Native Capabilities and Pitfalls

- **Instruction and MCP surface inventory:** Include root and nested `CLAUDE.md`, `AGENTS.md`, `.claude/rules/*.md` (including path/glob frontmatter), `.claude/skills/`, active plugin instructions, and `.mcp.json` / user MCP server definitions (when `mcp-servers` is in `SURFACES`) when cataloging agent-facing surfaces.
- **Replicate isolation:** Run each replicate in a new session started inside its own clone of the repository, checked out at the condition commit outside the original checkout, with a sanitized project-shaped directory and branch name (never meta words like `eval` or `candidate`), so auto-loaded `CLAUDE.md`, `.claude/rules/`, and skills match only that commit. Do not use worktrees of one repository: they share auto memory, and a worktree without `.claude/skills/` loads the main checkout's skills.
- **Capability-tier separation:** Grade blinded diffs and probe outputs in a separate fresh session using an independent stronger capability-tier judge (from another model family only if its provider is already approved for the repository's data) launched from a neutral working directory so Condition A instructions do not enter judge context.
- **Transcript leak audit and cleanup:** Record each replicate clone path and session ID at launch, then audit only those replicate workspaces' transcript folders under `~/.claude/projects/<replicate-workspace-slug>/<session>.jsonl` (and `<session>/subagents/`), never globbing across unrelated projects. Separate explicit opens (the `Read` and `Skill` tools, and shell reads such as `cat`, `sed -n`, or `grep`) from always-loaded context, flag any `git log`/`git show` or sibling-branch history leaks, and remove all temporary snapshot branches and clones before closeout.
