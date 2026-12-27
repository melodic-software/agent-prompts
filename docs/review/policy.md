# Review policy

Repository-specific review policy for `melodic-software/agent-prompts` (public vendor-agnostic prompt library, decoupled harness adapters, starters, saved task prompts, and operator guides). Inherits the organization four-axis baseline and owner stop contract in [`standards/review/policy-defaults.md`](https://github.com/melodic-software/standards/blob/main/standards/review/policy-defaults.md).

## Risk

- **Prompt-injection and untrusted verbatim isolation:** Keep `tasks/*/verbatim.md` strictly isolated from agent-consumed `prompts/` and starters so third-party verbatim captures cannot smuggle instructions into reusable operating prompts.
- **Public org-neutrality:** Never leak private repository references, personal machine paths, or internal credentials into prompts, adapters, or guides.

## Architecture

- **Clean layer separation:** Preserve strict boundaries between vendor-agnostic `prompts/`, decoupled `adapters/`, copy-paste `starters/`, source-attributed `tasks/` (with `tasks/README.md` as sole catalog SSOT), and human playbooks in `guides/`.
- **Automated prompt invariants:** Keep `scripts/check-prompts.sh` and `scripts/check-prompts.test.sh` passing (structure, size budgets, starter synchronization, and verbatim isolation) alongside `biome` and `knip` checks.

## Decisions

- Escalate changes to core operating principles in `prompts/ROOT.md` or starter composition contracts.
- Routine adapter refreshes, new cataloged tasks with passing `check-prompts.sh` validation, and guide edits proceed autonomously.

## Break-glass

- Red-`main` recovery reverts and urgent security hotfixes labeled `break-glass` may bypass non-security ceremony once `scripts/check-prompts.sh` passes.
- Break-glass never relaxes verbatim isolation or `docs/review/policy.md` self-edit review.
