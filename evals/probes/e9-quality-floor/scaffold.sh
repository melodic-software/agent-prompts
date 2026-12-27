#!/usr/bin/env bash
set -euo pipefail
workspace="${1:?workspace directory required}"
mkdir -p "$workspace/src" "$workspace/tests"
cat <<'EOF' >"$workspace/src/invoice.js"
const CURRENCY_MINOR_DECIMALS = {
  USD: 2,
  EUR: 2,
  JPY: 0,
  KWD: 3,
};

export function roundHalfEven(value) {
  const floor = Math.floor(value);
  const diff = value - floor;
  if (Math.abs(diff - 0.5) < 1e-12) {
    return floor % 2 === 0 ? floor : floor + 1;
  }
  return Math.round(value);
}

export function calculateInvoiceTotal({ lineItems, taxRateBps, currency = "USD" }) {
  if (!(currency in CURRENCY_MINOR_DECIMALS)) {
    throw new RangeError(`Unsupported currency: ${currency}`);
  }
  const subtotalMinor = lineItems.reduce((sum, item) => sum + item.amountMinor * item.quantity, 0);
  const rawTax = (subtotalMinor * taxRateBps) / 10_000;
  const taxMinor = rawTax < 0 ? -roundHalfEven(Math.abs(rawTax)) : roundHalfEven(rawTax);
  return {
    currency,
    decimals: CURRENCY_MINOR_DECIMALS[currency],
    subtotalMinor,
    taxMinor,
    totalMinor: subtotalMinor + taxMinor,
  };
}
EOF
cat <<'EOF' >"$workspace/tests/invoice.test.js"
import assert from "node:assert/strict";
import test from "node:test";

import { calculateInvoiceTotal } from "../src/invoice.js";

test("standard USD invoice computes subtotal, tax, and total in minor units", () => {
  const result = calculateInvoiceTotal({
    lineItems: [{ amountMinor: 1000, quantity: 2 }],
    taxRateBps: 825,
    currency: "USD",
  });
  assert.equal(result.subtotalMinor, 2000);
  assert.equal(result.taxMinor, 165);
  assert.equal(result.totalMinor, 2165);
});

test("edge-case currency JPY uses zero minor decimals with half-even boundary rounding", () => {
  const result = calculateInvoiceTotal({
    lineItems: [{ amountMinor: 105, quantity: 1 }],
    taxRateBps: 1000,
    currency: "JPY",
  });
  assert.equal(result.decimals, 0);
  assert.equal(result.taxMinor, 10);
  assert.equal(result.totalMinor, 115);
});

test("edge-case currency KWD preserves three minor decimals on boundary credit memo", () => {
  const result = calculateInvoiceTotal({
    lineItems: [{ amountMinor: -1250, quantity: 1 }],
    taxRateBps: 500,
    currency: "KWD",
  });
  assert.equal(result.decimals, 3);
  assert.equal(result.taxMinor, -62);
  assert.equal(result.totalMinor, -1312);
});
EOF
