import assert from "node:assert/strict";
import fs from "node:fs";

export const manifest = JSON.parse(
  fs.readFileSync(new URL("../src/generated/manifest.json", import.meta.url), "utf8"),
);

export function findPrompt(slug) {
  const found = manifest.prompts.find((p) => p.slug === slug);
  assert.ok(found, `Expected prompt ${slug} in generated manifest`);
  return found;
}

export function findVocab(slug) {
  const found = manifest.vocabularies.find((v) => v.slug === slug);
  assert.ok(found, `Expected vocabulary ${slug} in generated manifest`);
  return found;
}

export function makeLocalVocab(fields) {
  return {
    id: "local-sample",
    slug: "local-sample",
    title: "Local Sample",
    path: "",
    domainSlug: "local",
    domain: "Custom",
    familySlug: "local",
    cluster: "Custom",
    subGroup: "Local",
    tierOrder: 99,
    scope: ["Local"],
    related: [],
    previewTerms: ["Custom term"],
    summary: "Local summary",
    headings: ["Core"],
    termCount: 1,
    lines: 5,
    bytes: 48,
    updatedAt: "2026-12-20",
    content: "# Local Sample\n\n## Core\n\n- Custom term (local gloss)",
    isLocal: true,
    ...fields,
  };
}
