import type { Manifest } from "./domain/types.ts";
import rawManifest from "./generated/manifest.json";

/** Everything that comes with the page: prompts, cards, rules, guides and vocabulary. */
export const manifest = rawManifest as unknown as Manifest;
