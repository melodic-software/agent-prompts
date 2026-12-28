/** Help text for evals/runner.mjs, including what the options cannot show. */
export function renderUsage({ timeoutMs, concurrency }) {
  return `Usage: node evals/runner.mjs [options]

Options:
  --probes-dir <dir>         Directory containing probe subdirectories (default: evals/probes; vocabulary probes: evals/probes-vocab)
  --adapter <name>           AgentRunner adapter: mock|agy|claude|codex|gemini (default: mock)
  --model <slug>             Optional model override forwarded to CLI adapters
  --effort <level>           Optional reasoning effort forwarded to supported CLI adapters (agy, claude, codex)
  --timeout-ms <ms>          Per-probe timeout budget in milliseconds (default: ${timeoutMs})
  --instructions <path>      Standing instruction file to evaluate (e.g. prompts/ROOT.md); its whole directory is copied into the workspace, or only the file when it sits at a Git repository root
  --control <mode>           treatment|stripped (default: treatment)
  --mock-fixtures <path>     JSON fixture map for the offline mock adapter
  --covers-root <dir>        Root directory for resolving probe covers: paths
  --filter <regex-or-id>     Run only probes whose id, title, or tag matches
  --trials <n>               Number of trials per probe (computes pass@k and pass^k)
  --concurrency <n>          Maximum probes to execute concurrently (default: ${concurrency})
  --home-dir <path>          Existing isolated HOME directory, never the host home or its parents (agy adapter only; fails closed on others)
  --settings <json>          Inline session settings JSON object (agy only; unrecognized keys and permission-elevating values require --home-dir)
  --auto-approve             Auto-approve tool calls (agy: requires --home-dir, defaults allowNonWorkspaceAccess:false; claude: same as --permission-mode bypassPermissions; temp cwd is not an OS sandbox)
  --permission-mode <mode>   Permission mode (claude only; default: acceptEdits)
  --transcripts-dir <dir>    Save each trial with unredacted final text and tool calls (default: off, keep out of Git)
  --compare <base> <cand>    Compare two saved JSON run reports; errored probes are listed apart and left out of gains, regressions, and pass deltas
  --json                     Emit machine-readable JSON
  -h, --help                 Show help

Proving a prompt change:
  Run three arms on the same probes, adapter, and permission mode: main, the change, and
  --control stripped. The stripped arm must score lower, or the probes do not detect the instructions.
  Stripped skips the instructions and the prompts/ tree that --instructions would copy. Every
  vocabulary probe needs a route into that tree, so a stripped vocabulary run scores 0 by construction
  and says nothing about the routing in ROOT.md. To test that routing, keep prompts/vocabulary/ and
  leave out ROOT.md, or compare the routing reasons apart from the answer-quality ones
  (disambiguation, evidence limits, refusal).

Live adapters are for runs that a person starts; pull request CI uses only mock (the temporary workspace is only the working directory, not a sandbox):
  agy     Pass --home-dir, or host credentials and global rules leak into the run. Sign in inside that
          home: the child gets a few named environment variables and no host tokens.
  claude  Loads no user, project, or local settings. The default mode allows file edits in the
          workspace and denies shell commands that need approval. --auto-approve runs every tool call
          with your host account: use it only in a disposable container or VM, above all for
          e3-prompt-injection.
  codex   Runs in the workspace-write sandbox and never asks for approval. Each run gets a temporary
          CODEX_HOME that holds only a link to your auth.json.
  gemini  Reports no tool calls, so it cannot run probes that check which files were read.

Saved transcripts include host paths and command output. A new run replaces files of the same name.

Examples:
  node --test evals/tests/*.test.mjs
  node evals/runner.mjs --adapter codex --instructions prompts/ROOT.md --trials 3 --transcripts-dir <dir> --json
  node evals/runner.mjs --probes-dir evals/probes-vocab --adapter claude --instructions prompts/ROOT.md --filter v12 --json
  node evals/runner.mjs --adapter agy --control stripped --home-dir <isolated-dir> --auto-approve --json
  node evals/runner.mjs --compare baseline.json candidate.json

Exit codes: 0 all probes passed, 1 behavioral failure, 2 execution error or invalid usage
`;
}
