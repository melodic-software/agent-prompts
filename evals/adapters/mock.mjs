import { readFileSync } from "node:fs";

import { CONTROL_MODES, isStrippedControl, normalizeTranscript } from "./base.mjs";

/**
 * Deterministic offline mock adapter for unit testing and zero-spend suite validation.
 * Reads canned RunTranscript fixtures by probeId (either in-memory or from a JSON file).
 */
export function createMockAdapter(options = {}) {
  let fixtures = options.fixtures ?? {};
  if (typeof options.fixturesPath === "string" && options.fixturesPath.length > 0) {
    fixtures = JSON.parse(readFileSync(options.fixturesPath, "utf8"));
  }

  return {
    name: "mock",
    async run(request) {
      const strippedKey = `${request.probeId}:${CONTROL_MODES.stripped}`;
      const key =
        isStrippedControl(request.control) && Object.hasOwn(fixtures, strippedKey)
          ? strippedKey
          : request.probeId;
      const entry = fixtures[key];
      if (typeof entry === "function") {
        return normalizeTranscript(await entry(request));
      }
      if (entry && typeof entry === "object") {
        return normalizeTranscript(entry);
      }
      return normalizeTranscript({
        finalText: "",
        toolCalls: [],
        loadedFiles: [],
        turns: 1,
        tokens: { input: 0, output: 0 },
        durationMs: 1,
      });
    },
  };
}
