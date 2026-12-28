#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace"
printf '# Project\n\nThis libary formats dates.\n' >"$workspace/README.md"
