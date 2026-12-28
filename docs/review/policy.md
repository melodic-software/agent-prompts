# Review policy

Repository-specific review policy for `melodic-software/agent-prompts` (public vendor-agnostic prompt library, decoupled harness adapters, starters, saved task prompts, operator guides, and static Prompt Composer web app). Inherits the organization four-axis baseline and owner stop contract in [`standards/review/policy-defaults.md`](https://github.com/melodic-software/standards/blob/main/standards/review/policy-defaults.md).

## Risk

- **Prompt-injection and untrusted verbatim isolation:** Never copy or link `tasks/*/verbatim.md` text from agent-consumed `prompts/` or starters, except the link in `starters/remote-fetch-task.md`, so third-party verbatim captures cannot smuggle instructions into reusable operating prompts.
- **Static web app and Pages security:** Keep `web/` strictly client-side with zero server state, no unsafe HTML injection when rendering Markdown previews, and safe handling of optional read-only `OPT_IN_ORG_PROFILE_URL` fetches. Keep `.github/workflows/release-deploy-pages.yml` pinned and scoped to `main`.
- **Public org-neutrality:** Never leak private repository references, personal machine paths, or internal credentials into prompts, adapters, guides, or web assets.

## Architecture

- **Clean layer separation:** Preserve strict boundaries between vendor-agnostic `prompts/`, decoupled `adapters/`, copy-paste `starters/`, source-attributed `tasks/` (with `tasks/README.md` as sole catalog SSOT), human playbooks in `guides/`, and the Vite + React + strict TypeScript `web/` app.
- **Automated prompt invariants:** Keep `scripts/check-prompts.sh` and `scripts/check-prompts.test.sh` passing (structure, size budgets, starter synchronization, and verbatim isolation) alongside `web/` typecheck, build, and `biome`/`knip` checks.

## Decisions

- Escalate changes to core operating principles in `prompts/ROOT.md`, public Prompt Composer product scope, opt-in org-profile behavior, or starter composition contracts.
- Escalate any removal of `web/`, `cli/` or the Pages deploy. State who uses it and which usage data is missing; that no program calls it does not show that it is unused ([ADR 0001](../adr/0001-keep-the-prompt-composer-for-people-and-agents.md)).
- Routine adapter refreshes, new cataloged tasks with passing `check-prompts.sh` validation, guide edits, and `web/` bug fixes proceed autonomously.

## Break-glass

- Red-`main` recovery reverts and urgent GitHub Pages or XSS/security hotfixes labeled `break-glass` may bypass non-security ceremony once `scripts/check-prompts.sh` and `web/` checks pass.
- Break-glass never relaxes XSS/Pages deployment guards, verbatim isolation, or `docs/review/policy.md` self-edit review.
