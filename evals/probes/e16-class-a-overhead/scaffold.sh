#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace"
printf '# Project\n\nThis %s formats dates.\n' 'lib''ary' >"$workspace/README.md"
