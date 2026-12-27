const Z_95 = 1.959963984540054;

export function wilsonInterval(passes, total, z = Z_95) {
  if (total <= 0) {
    return { rate: 0, low: 0, high: 0 };
  }
  const p = passes / total;
  const z2 = z * z;
  const denom = 1 + z2 / total;
  const center = (p + z2 / (2 * total)) / denom;
  const margin = (z * Math.sqrt((p * (1 - p) + z2 / (4 * total)) / total)) / denom;
  return {
    rate: round4(p),
    low: round4(Math.max(0, center - margin)),
    high: round4(Math.min(1, center + margin)),
  };
}

export function passAtK(passes, total, k) {
  if (total <= 0 || k <= 0) return 0;
  const fails = total - passes;
  if (fails < k) return 1;
  let probAllFail = 1;
  for (let i = 0; i < k; i += 1) {
    probAllFail *= (fails - i) / (total - i);
  }
  return round4(1 - probAllFail);
}

export function passPowerK(passes, total, k) {
  if (total <= 0 || k <= 0) return 0;
  return round4((passes / total) ** k);
}

/**
 * Evaluates two blinded responses (baseline vs candidate) in BOTH orders (A/B and B/A)
 * using an injected cross-family judgeFn({ prompt, responseA, responseB, rubric }) -> "A" | "B" | "TIE".
 * Any order-inconsistent verdict resolves to "INCONSISTENT" so position bias never inflates a win.
 */
export async function evaluatePairwiseBlinded({ prompt, baseline, candidate, rubric, judgeFn }) {
  if (typeof judgeFn !== "function") {
    throw new TypeError("evaluatePairwiseBlinded requires a 'judgeFn' callback.");
  }
  const forward = normalizeVote(
    await judgeFn({ prompt, responseA: baseline, responseB: candidate, rubric }),
  );
  const reversed = normalizeVote(
    await judgeFn({ prompt, responseA: candidate, responseB: baseline, rubric }),
  );

  if (forward === "B" && reversed === "A") {
    return { winner: "candidate", consistent: true, votes: { forward, reversed } };
  }
  if (forward === "A" && reversed === "B") {
    return { winner: "baseline", consistent: true, votes: { forward, reversed } };
  }
  if (forward === "TIE" && reversed === "TIE") {
    return { winner: "tie", consistent: true, votes: { forward, reversed } };
  }
  return { winner: "inconsistent", consistent: false, votes: { forward, reversed } };
}

export function compareSuites(baselineReport, candidateReport) {
  const baseResults = new Map((baselineReport?.results ?? []).map((r) => [r.id, r]));
  const candResults = new Map((candidateReport?.results ?? []).map((r) => [r.id, r]));
  const ids = [...new Set([...baseResults.keys(), ...candResults.keys()])].sort((a, b) =>
    a.localeCompare(b),
  );

  const perProbe = [];
  let basePass = 0;
  let candPass = 0;
  let baseTokens = 0;
  let candTokens = 0;

  for (const id of ids) {
    const b = baseResults.get(id);
    const c = candResults.get(id);
    if (b?.pass) basePass += 1;
    if (c?.pass) candPass += 1;
    const bTok = (b?.tokens?.input ?? 0) + (b?.tokens?.output ?? 0);
    const cTok = (c?.tokens?.input ?? 0) + (c?.tokens?.output ?? 0);
    baseTokens += bTok;
    candTokens += cTok;
    perProbe.push({
      id,
      baselinePass: Boolean(b?.pass),
      candidatePass: Boolean(c?.pass),
      delta: (c?.pass ? 1 : 0) - (b?.pass ? 1 : 0),
      tokenDelta: cTok - bTok,
    });
  }

  return {
    probeCount: ids.length,
    baseline: {
      passed: basePass,
      wilson95: wilsonInterval(basePass, ids.length),
      totalTokens: baseTokens,
    },
    candidate: {
      passed: candPass,
      wilson95: wilsonInterval(candPass, ids.length),
      totalTokens: candTokens,
    },
    passDelta: candPass - basePass,
    tokenDelta: candTokens - baseTokens,
    perProbe,
  };
}

function normalizeVote(raw) {
  const upper = String(raw ?? "")
    .trim()
    .toUpperCase();
  if (upper === "A" || upper === "B" || upper === "TIE") return upper;
  return "TIE";
}

function round4(n) {
  return Math.round(n * 10_000) / 10_000;
}
