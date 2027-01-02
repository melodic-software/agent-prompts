# Agent Prompts

Vendor-agnostic operating prompts (`prompts/`), optional single-harness adapters (`adapters/`), copy-paste starters (`starters/`), saved task prompts (`tasks/`), human operator guides (`guides/`), and a static Prompt Composer web app (`web/`) and CLI (`cli/`).

## Quick Start

### Prompt Composer Web App (GitHub Pages)

Browse, configure, and copy prompts at [melodic-software.github.io/agent-prompts](https://melodic-software.github.io/agent-prompts/) (client-side only; custom profiles, local prompts, and custom vocabulary stay in the browser). Downstream deployments may optionally expose a read-only opt-in organization profile (off by default) via repository Actions variables `OPT_IN_ORG_PROFILE_URL` (public `https://` raw Markdown URL) and `OPT_IN_ORG_PROFILE_NAME`.

### Prompt Library & Catalogs

- **Starters:** [starters/README.md](starters/README.md)
- **Saved task prompts:** [tasks/README.md](tasks/README.md)
- **Optional harness adapters:** [adapters/README.md](adapters/README.md)
- **Human operator playbooks:** [guides/README.md](guides/README.md)
- **Records of the terms in the vocabularies:** `terms/<domain>/<list>/<section>/<term>.term.json` holds the meaning, everyday search phrases, examples and sources of one term, for people who search the site. A term gets a record only after pages of two trusted sites with different publishers (official, academic, reference or trade) were found to use the name for the same concept, or one official page if a search finds no other. Agents get the term alone. A term directly in the folder of a list is not in that list yet.

### Local CLI & Machine Catalog

Run the Node CLI from a checkout (pass `--repo <path>` to target any checkout):

```bash
node cli/bin/agent-prompts.mjs help
```

After `npm ci`, `npx --no-install agent-prompts help` runs the same binary. Agents without a checkout can read [`catalog.json`](https://melodic-software.github.io/agent-prompts/catalog.json) ([schema](web/public/catalog.schema.json)).

### Mount Locally in a Repository

Copy or submodule `prompts/` into your project and point your repository instruction file to [prompts/ROOT.md](prompts/ROOT.md). Attach at most one matching file from [adapters/README.md](adapters/README.md) when you want runtime-specific discovery and upstream documentation links. Repository-local rules take precedence over harness adapters and library defaults while keeping safety and truthfulness invariants intact.

## Validation

- Pre-PR checks (prompts, vocabularies, evals, miner, and workspace tests when `node_modules` is present): `bash scripts/pre-pr-check.sh`
- Validator options: `bash scripts/check-prompts.sh --help`
- Live behavioral evals: `node evals/runner.mjs --help`
- Browser smoke tests (after `npm ci` and `npx playwright-core install --no-shell chromium`): `npm --workspace web run test:browser` (see [web/browser-tests/browser.mjs](web/browser-tests/browser.mjs) for optional env overrides)

The type check and `npm run build` read [shared files](https://github.com/melodic-software/standards/blob/main/components/shared-files/README.md) that `shared-files.json` lists. `scripts/pre-pr-check.sh` fetches them. Alone, in a POSIX shell after `lefthook install`:

```bash
node "${STANDARDS_DIR:-$(git rev-parse --git-path info/lefthook-remotes/standards-main)}/components/shared-files/fetch-shared-files.mjs"
```

Shared terms live in [GLOSSARY.md](GLOSSARY.md).

## License

MIT — see [LICENSE](LICENSE). Records in `terms/` with `"credit": "Mechanics Atlas"` are based on [Mechanics Atlas](https://mechanicsatlas.app/) by Mario Savovski, whose text and data are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); the names were checked and the texts written anew.
