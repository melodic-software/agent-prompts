# Glossary

Repository-local ubiquitous language for `agent-prompts`.

## Adapter

Optional single-runtime discovery binding under `adapters/<slug>.md` operating
at precedence rank 3. Each adapter stays vendor-isolated, restates briefly the
discovery rules its runtime needs (agents do not load the catalog), and points
to official upstream docs. The full contract for authors is in
[`adapters/README.md`](adapters/README.md).

## Capability

A live tool, skill, plugin, hook, extension, rule, or MCP server discovered
dynamically in an active agent runtime. Distinct from prompt library modules
(`prompts/` references, workflows, cards, and `tasks/` slices), which serve as
portable fallbacks when no native capability applies. Not the organization
automation
[capability](https://github.com/melodic-software/standards/blob/main/standards/process/automation-glossary.md#capability),
which names a kind of work automation does for a repository.

## Preset

Canonical user-facing name for a curated or user-saved bundle of domain
vocabulary slices (shown on the **Presets** tab in the Composer and defined in
`prompts/vocabulary/`).

Avoid: `Package`. (A task may still use it for the slices that one agent
session works on.)

## Slice

An atomic, single-concern prompt or domain vocabulary unit: either a task
directory (`tasks/<slug>/`) or a vocabulary file
(`prompts/vocabulary/<domain>/<slug>.md`).

## Stage

A numbered delivery phase from `0 Discover` through `5 Deliver` (plus `Anytime`
for cross-cutting cards). Lifecycle card stages (`prompts/taxonomy.json`
`cardStages`) and Guided Flow stages (`prompts/vocabulary/flows/README.md`
stage orders `0..5`) share the same six-phase progression. Not the organization
automation
[stage](https://github.com/melodic-software/standards/blob/main/standards/process/automation-glossary.md#stage),
which is one configured step of automation work.
