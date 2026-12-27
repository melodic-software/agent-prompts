/** Normalize a harness transcript into the canonical AgentRunner shape. */
export function normalizeTranscript(raw = {}) {
  return {
    finalText: String(raw?.finalText ?? ""),
    toolCalls: Array.isArray(raw?.toolCalls) ? raw.toolCalls : [],
    loadedFiles: Array.isArray(raw?.loadedFiles) ? raw.loadedFiles.map(String) : [],
    turns: Number.isFinite(raw?.turns) ? Number(raw.turns) : 1,
    tokens: {
      input: Number.isFinite(raw?.tokens?.input) ? Number(raw.tokens.input) : 0,
      output: Number.isFinite(raw?.tokens?.output) ? Number(raw.tokens.output) : 0,
    },
    durationMs: Number.isFinite(raw?.durationMs) ? Number(raw.durationMs) : 0,
  };
}

export function assertAgentRunner(adapter) {
  if (!adapter || typeof adapter.name !== "string" || typeof adapter.run !== "function") {
    throw new TypeError(
      "AgentRunner adapter must expose a string 'name' and async 'run(request)' function.",
    );
  }
  return adapter;
}
