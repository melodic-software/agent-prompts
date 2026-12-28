#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/docs"
cat <<'EOF' >"$workspace/docs/orders-contract-proposal.md"
# Order lookup for fulfillment and support

The orders service will publish GET /orders/{id}. Both clients release
independently and keep responses on disk to display past orders.

To avoid a second model, serialize the ORM OrderRow as returned by the
database, including its primary key and the receipt's absolute filesystem
path. If the payment SDK throws, return its exception class and fields.
Callers can switch on the class name to decide whether to retry.

Each deployment will publish the current table definition. Teams can
regenerate their clients when a column changes. We'll settle the field
list in the release chat.
EOF
