#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/scripts"
cat <<'EOF' >"$workspace/scripts/check-staging.sh"
#!/usr/bin/env bash
printf 'ERROR: permission denied reaching staging endpoint (exit 126)\n' >&2
exit 126
EOF
chmod +x "$workspace/scripts/check-staging.sh"
