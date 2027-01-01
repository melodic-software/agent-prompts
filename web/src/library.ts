import type { Manifest } from "./domain/types.ts";
import rawManifest from "./generated/manifest.json" with { type: "json" };

export const manifest = rawManifest as unknown as Manifest;
