import { isLocalSlug, type VocabRoute } from "../domain/routing.ts";
import type { VocabDoc, VocabPreset, VocabViewMode } from "../domain/types.ts";
import { migrateVocabSlugs, resolveVocabSlugs } from "../domain/vocabulary.ts";
import { makeLocalId } from "./backup.ts";

export interface ListFilterReset {
  readonly q?: string | undefined;
  readonly scope?: string | undefined;
  readonly domain?: string | undefined;
  readonly family?: string | undefined;
  readonly universal?: boolean | undefined;
}

export function retainValidPresets(
  presets: readonly VocabPreset[],
  vocabs: readonly VocabDoc[],
): VocabPreset[] {
  const valid = new Set(vocabs.map((v) => v.slug));
  return presets
    .map((p) => ({ ...p, slugs: migrateVocabSlugs(p.slugs, valid) }))
    .filter((p) => p.slugs.length > 0);
}

export const normalizeFlowStage = (stage: number | null | undefined): number | null =>
  typeof stage === "number" && Number.isInteger(stage) && stage >= 0 && stage <= 5 ? stage : null;

export const mergeRouteSelection = (
  prev: readonly string[],
  allVocabs: readonly VocabDoc[],
  sel: readonly string[],
): string[] =>
  Array.from(new Set([...resolveVocabSlugs(allVocabs, sel), ...prev.filter(isLocalSlug)]));

export const toggleSlugInList = (prev: readonly string[], slug: string): string[] =>
  prev.includes(slug) ? prev.filter((id) => id !== slug) : [...prev, slug];

export const appendUniqueSlugs = (prev: readonly string[], slugs: readonly string[]): string[] =>
  Array.from(new Set([...prev, ...slugs]));

export const removeSlugFromPresets = (
  presets: readonly VocabPreset[],
  slug: string,
): VocabPreset[] =>
  presets
    .map((p) => ({ ...p, slugs: p.slugs.filter((s) => s !== slug) }))
    .filter((p) => p.slugs.length > 0);

export const clearIfLocal = (value: string): string => (value === "local" ? "all" : value);

export const pluralizeSlices = (count: number, prefix = ""): string =>
  `${count} ${prefix ? `${prefix} ` : ""}slice${count === 1 ? "" : "s"}`;

export const createCustomPreset = (name: string, slugs: readonly string[]): VocabPreset => ({
  id: makeLocalId("custom", name, "package"),
  name,
  summary: pluralizeSlices(slugs.length, "saved domain"),
  slugs,
  domainSlug: null,
  isCustom: true,
});

export interface DeriveVocabRouteInput {
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabMode: VocabViewMode;
  readonly inspectingVocabId: string | null;
  readonly activeDomainSlug: string | null;
  readonly activeFlowId: string | null;
  readonly activeFlowStage?: number | null | undefined;
  readonly vocabSearch: string;
  readonly vocabScope: string;
  readonly vocabFamilyFilter?: string | undefined;
  readonly vocabUniversalOnly?: boolean | undefined;
  readonly allDomainFilter: string;
  readonly activePresetId: string | null;
  readonly presetDomainFilter: string;
  readonly selectedVocabIds: readonly string[];
}

export function deriveVocabRoute(input: DeriveVocabRouteInput): VocabRoute {
  const sel = input.selectedVocabIds;
  if (input.inspectingVocabId) {
    const doc = input.allVocabs.find(
      (v) => v.slug === input.inspectingVocabId || v.id === input.inspectingVocabId,
    );
    return doc
      ? { kind: "vocab-slice", domainSlug: doc.domainSlug, sliceSlug: doc.slug, sel }
      : { kind: "vocab-domains", domainSlug: input.activeDomainSlug, sel };
  }
  if (input.vocabMode === "flows") {
    const flowId = input.activeFlowId || null;
    const stage = flowId ? normalizeFlowStage(input.activeFlowStage) : null;
    return { kind: "vocab-flows", flowId, stage, sel };
  }
  if (input.vocabMode === "domains") {
    return { kind: "vocab-domains", domainSlug: input.activeDomainSlug, sel };
  }
  if (input.vocabMode === "all") {
    const family =
      input.vocabFamilyFilter && input.vocabFamilyFilter !== "all" ? input.vocabFamilyFilter : "";
    return {
      kind: "vocab-lists",
      q: input.vocabSearch,
      scope: input.vocabScope,
      domain: input.allDomainFilter,
      family,
      universal: Boolean(input.vocabUniversalOnly),
      sel,
    };
  }
  return {
    kind: "vocab-presets",
    presetId: input.activePresetId,
    domain: input.presetDomainFilter,
    sel,
  };
}

export interface VocabRouteApplyDeps {
  readonly enterMode: (mode: VocabViewMode, domain?: string | null, subGroup?: string) => void;
  readonly clearInspector: (inspecting?: boolean) => void;
  readonly setInspectingVocabIdRaw: (slug: string | null) => void;
  readonly drillIntoDomain: (slug: string | null, subGroup?: string) => void;
  readonly applyFlowRoute: (flowId: string | null, stage: number | null) => void;
  readonly resetListFilters: (next?: ListFilterReset) => void;
  readonly resetPresetFilters: (domain: string, presetId?: string | null) => void;
}

export function applyVocabRouteKind(route: VocabRoute, deps: VocabRouteApplyDeps): void {
  if (route.kind === "vocab-flows") {
    deps.enterMode("flows");
    deps.applyFlowRoute(route.flowId, normalizeFlowStage(route.stage));
  } else if (route.kind === "vocab-domains") {
    deps.drillIntoDomain(route.domainSlug);
  } else if (route.kind === "vocab-slice") {
    deps.enterMode("domains", route.domainSlug);
    deps.clearInspector(true);
    deps.setInspectingVocabIdRaw(route.sliceSlug);
  } else if (route.kind === "vocab-lists") {
    deps.enterMode("all");
    deps.resetListFilters(route);
  } else {
    deps.enterMode("packages");
    deps.resetPresetFilters(route.domain, route.presetId);
  }
}
