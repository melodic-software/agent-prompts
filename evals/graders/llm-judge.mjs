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

/**
 * Compares two suite reports. A probe that errored in either arm measured nothing about behavior,
 * so it is listed in `erroredProbes` and left out of every pass, token, gain, and regression count.
 * A probe that ran in only one arm is listed in `onlyInBase` or `onlyInCandidate` and left out too.
 */
export function compareSuites(baselineReport, candidateReport) {
  const baseResults = indexResultsById(baselineReport);
  const candResults = indexResultsById(candidateReport);
  const baseIds = [...baseResults.keys()].sort((a, b) => a.localeCompare(b));
  const candIds = [...candResults.keys()].sort((a, b) => a.localeCompare(b));
  const sharedIds = baseIds.filter((id) => candResults.has(id));
  const onlyInBase = baseIds.filter((id) => !candResults.has(id));
  const onlyInCandidate = candIds.filter((id) => !baseResults.has(id));
  const perProbe = sharedIds.map((id) =>
    compareProbe(id, baseResults.get(id), candResults.get(id)),
  );
  const comparable = perProbe.filter((p) => !p.errored);
  const comparableProbes = comparable.map((p) => p.id);
  const baseline = summarizeArm(baseResults, comparableProbes);
  const candidate = summarizeArm(candResults, comparableProbes);

  return {
    probeCount: sharedIds.length + onlyInBase.length + onlyInCandidate.length,
    comparableCount: comparable.length,
    comparableProbes,
    onlyInBase,
    onlyInCandidate,
    baseErrored: perProbe.filter((p) => p.baselineError).length,
    candErrored: perProbe.filter((p) => p.candidateError).length,
    erroredProbes: perProbe.filter((p) => p.errored).map((p) => p.id),
    baseline,
    candidate,
    passDelta: candidate.passed - baseline.passed,
    tokenDelta: candidate.totalTokens - baseline.totalTokens,
    gains: comparable.filter((p) => p.delta > 0).map((p) => p.id),
    regressions: comparable.filter((p) => p.delta < 0).map((p) => p.id),
    perProbe,
  };
}

function indexResultsById(report) {
  return new Map((report?.results ?? []).map((r) => [r.id, r]));
}

function compareProbe(id, baseResult, candResult) {
  const baselinePass = Boolean(baseResult?.pass);
  const candidatePass = Boolean(candResult?.pass);
  const baselineError = Boolean(baseResult?.error);
  const candidateError = Boolean(candResult?.error);
  const errored = baselineError || candidateError;
  return {
    id,
    baselinePass,
    candidatePass,
    baselineError,
    candidateError,
    errored,
    delta: errored ? null : Number(candidatePass) - Number(baselinePass),
    tokenDelta: errored ? null : sumTokens(candResult) - sumTokens(baseResult),
  };
}

function summarizeArm(resultsById, ids) {
  const results = ids.map((id) => resultsById.get(id));
  const passed = results.filter((r) => r?.pass).length;
  return {
    passed,
    wilson95: wilsonInterval(passed, ids.length),
    totalTokens: results.reduce((sum, r) => sum + sumTokens(r), 0),
  };
}

function sumTokens(result) {
  return (result?.tokens?.input ?? 0) + (result?.tokens?.output ?? 0);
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
