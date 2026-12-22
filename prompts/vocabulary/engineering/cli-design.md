# CLI Design

## Human and Machine Parity

- Human-first default output
- Structured machine-readable output (`--json`, `--format`)
- Line-delimited streaming (NDJSON / JSONL)
- TTY detection (`isatty`)
- Strict stream separation (`stdout` data vs. `stderr` diagnostics)
- Pipe composability
- Stream-filter ergonomics

## Grammar, Configuration, and Exit Codes

- POSIX and GNU flag conventions (`--long`, `-s`)
- End-of-options sentinel (`--`)
- Standard stream dash convention (`-`)
- Deterministic configuration precedence
- Standard exit codes (`0`, `1`, `2`, `128+N`, `sysexits.h`)
- Verb-noun vs. noun-verb subcommand grammar
- Sensible defaults
- Example-driven `--help` output
- Typo suggestions ("did you mean?")
- Manpages and shell completions
- `--version` and build-metadata reporting
- Subcommand and flag deprecation warnings

## Safety and Terminal Hygiene

- Non-interactive and CI safety
- Interactive prompt timeout and non-TTY fallbacks
- Explicit confirmation flags (`--yes`, `--force`)
- Safe mutability (`--dry-run`, preview diffs)
- Idempotent command re-execution
- `NO_COLOR` and `FORCE_COLOR` conventions
- ANSI color and OSC 8 hyperlink capability negotiation
- Terminal environment variables (`TERM`, `PAGER`, `EDITOR`)
- XDG Base Directory specification
- Non-TTY suppression of spinners, progress bars, and pagers
- Stderr-bound progress telemetry preserving clean stdout pipes
- Graceful `SIGINT` and `SIGTERM` cleanup
- Secret redaction from `argv`, logs, and shell history
- Secret input via stdin or file descriptors
