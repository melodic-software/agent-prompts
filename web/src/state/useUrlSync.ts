import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";

import {
  type AppRoute,
  defaultPagesBaseUrl,
  findRuleDocByRoutePath,
  type ParsedRouteResult,
  parseHashRoute,
  ruleDocToRoutePath,
  serializeRoute,
  shouldReplaceHistory,
} from "../domain/routing.ts";
import type {
  ActiveTab,
  Manifest,
  PersistedState,
  RuleDoc,
  SessionOverrides,
  ThemeMode,
  VocabDoc,
  VocabViewMode,
} from "../domain/types.ts";
import {
  applyDocumentTheme,
  type StorageWriteResult,
  savePersistedState,
  saveThemeMode,
} from "./storage.ts";
import {
  scheduleFrame,
  scrollElementIntoView,
  scrollSectionTarget,
  scrollWindowToTop,
} from "./uiHooks.ts";
import type { StorageErrorKey } from "./useProfilesState.ts";
import type { ShowToastFn } from "./useToast.ts";

export { scrollWindowToTop } from "./uiHooks.ts";

export interface PendingDocHash {
  readonly tab: ActiveTab;
  readonly id: string;
  readonly hash: string;
  readonly nonce: number;
}

export function useDocPaneState(manifest: Manifest) {
  const [selectedRuleId, setSelectedRuleIdRaw] = useState(manifest.rulesDocs[0]?.id ?? "");
  const [activeRuleSection, setActiveRuleSection] = useState<string | null>(null);
  const [ruleSearch, setRuleSearch] = useState("");
  const [activeGuideId, setActiveGuideIdRaw] = useState(manifest.guides[0]?.slug ?? "");
  const [activeGuideSection, setActiveGuideSection] = useState<string | null>(null);
  const [guidesSearch, setGuidesSearch] = useState("");
  const [pendingHash, setPendingHash] = useState<PendingDocHash | null>(null);

  const clearPendingHash = useCallback(() => setPendingHash(null), []);
  const setSelectedRuleId = useCallback((id: string) => {
    setSelectedRuleIdRaw(id);
    setActiveRuleSection(null);
  }, []);
  const setActiveGuideId = useCallback((slug: string) => {
    setActiveGuideIdRaw(slug);
    setActiveGuideSection(null);
  }, []);
  const setRuleDoc = useCallback((id: string, section: string | null) => {
    setRuleSearch("");
    setSelectedRuleIdRaw(id);
    setActiveRuleSection(section);
  }, []);
  const setGuideDoc = useCallback((slug: string, section: string | null) => {
    setGuidesSearch("");
    setActiveGuideIdRaw(slug);
    setActiveGuideSection(section);
  }, []);
  const setPendingSection = useCallback((tab: ActiveTab, id: string, section: string | null) => {
    setPendingHash(section ? { tab, id, hash: section, nonce: Date.now() } : null);
  }, []);

  return {
    selectedRuleId,
    setSelectedRuleId,
    activeRuleSection,
    setActiveRuleSection,
    ruleSearch,
    setRuleSearch,
    activeGuideId,
    setActiveGuideId,
    activeGuideSection,
    setActiveGuideSection,
    guidesSearch,
    setGuidesSearch,
    pendingHash,
    clearPendingHash,
    setRuleDoc,
    setGuideDoc,
    setPendingSection,
  };
}

function hasBrowserRouting(): boolean {
  return typeof window !== "undefined" && Boolean(window.location && window.history);
}

function isDefaultEmptyHash(rawHash: string): boolean {
  const trimmed = rawHash.trim();
  return trimmed === "" || trimmed === "#" || trimmed === "#/";
}

function writeHistoryHash(routeHash: string, replace: boolean): void {
  if (routeHash === (window.location.hash ?? "")) return;
  if (replace) window.history.replaceState(null, "", routeHash);
  else window.history.pushState(null, "", routeHash);
}

function escapeAttrValue(value: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") return CSS.escape(value);
  return value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}

export function getShareBaseHref(repo: string): string {
  const origin = typeof window === "undefined" ? "" : window.location?.origin;
  if (origin && origin !== "null") return `${origin}${window.location.pathname ?? ""}`;
  return defaultPagesBaseUrl(repo);
}

export function useThemeAndTitleSync(
  themeMode: ThemeMode,
  nav: ActiveTab,
  view: "catalog" | "composer",
  selectedTitle: string,
  reportStorageResult: (key: StorageErrorKey, result: StorageWriteResult) => void,
): void {
  useEffect(() => {
    applyDocumentTheme(themeMode);
    reportStorageResult("theme", saveThemeMode(themeMode));
    if (themeMode !== "system" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyDocumentTheme("system");
    mql.addEventListener("change", listener);
    return () => mql.removeEventListener("change", listener);
  }, [themeMode, reportStorageResult]);

  useEffect(() => {
    if (nav === "rules") document.title = "Rules — Agent prompts";
    else if (nav === "vocabulary") document.title = "Vocabulary — Agent prompts";
    else if (nav === "guides") document.title = "Guides — Agent prompts";
    else if (view === "catalog") document.title = "Agent prompts";
    else document.title = `${selectedTitle} — Agent prompts`;
  }, [nav, view, selectedTitle]);
}

export function usePersistAppState(
  state: PersistedState,
  reportStorageResult: (key: StorageErrorKey, result: StorageWriteResult) => void,
): void {
  const latestRef = useRef(state);
  latestRef.current = state;
  const serialized = JSON.stringify(state);
  useEffect(() => {
    void serialized;
    reportStorageResult("state", savePersistedState(latestRef.current));
  }, [serialized, reportStorageResult]);
}

export interface DeriveVocabRouteInput {
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabMode: VocabViewMode;
  readonly inspectingVocabId: string | null;
  readonly activeDomainSlug: string | null;
  readonly activeFlowId: string;
  readonly vocabSearch: string;
  readonly vocabScope: string;
  readonly allDomainFilter: string;
  readonly activePresetId: string | null;
  readonly presetDomainFilter: string;
  readonly selectedVocabIds: readonly string[];
}

export function deriveVocabRoute(input: DeriveVocabRouteInput): AppRoute {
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
    return { kind: "vocab-flows", flowId: input.activeFlowId || null, sel };
  }
  if (input.vocabMode === "domains") {
    return { kind: "vocab-domains", domainSlug: input.activeDomainSlug, sel };
  }
  if (input.vocabMode === "all") {
    return {
      kind: "vocab-lists",
      q: input.vocabSearch,
      scope: input.vocabScope,
      domain: input.allDomainFilter,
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

export interface DeriveAppRouteInput {
  readonly manifest: Manifest;
  readonly nav: ActiveTab;
  readonly view: "catalog" | "composer";
  readonly selectedSlug: string;
  readonly selectedRuleId: string;
  readonly activeRuleSection: string | null;
  readonly activeGuideId: string;
  readonly activeGuideSection: string | null;
  readonly effectiveRuleDoc?: RuleDoc | null;
  readonly effectiveGuideDoc?: Manifest["guides"][number] | null;
  readonly vocabRoute: AppRoute;
  readonly composerVocabSlugs: readonly string[];
}

export function deriveAppRoute(input: DeriveAppRouteInput): AppRoute {
  if (input.nav === "vocabulary") return input.vocabRoute;
  if (input.nav === "rules") {
    const doc =
      input.effectiveRuleDoc ??
      input.manifest.rulesDocs.find((d) => d.id === input.selectedRuleId) ??
      input.manifest.rulesDocs[0];
    const rulePath = doc ? ruleDocToRoutePath(doc) : ruleDocToRoutePath(input.selectedRuleId);
    const section = !doc || doc.id === input.selectedRuleId ? input.activeRuleSection : null;
    return { kind: "rule", rulePath, section };
  }
  if (input.nav === "guides") {
    const doc =
      input.effectiveGuideDoc ??
      input.manifest.guides.find(
        (g) => g.slug === input.activeGuideId || g.id === input.activeGuideId,
      ) ??
      input.manifest.guides[0];
    const matches = !doc || doc.slug === input.activeGuideId || doc.id === input.activeGuideId;
    return {
      kind: "guide",
      slug: doc?.slug ?? input.activeGuideId,
      section: matches ? input.activeGuideSection : null,
    };
  }
  if (input.view === "composer") {
    return { kind: "prompt", slug: input.selectedSlug, sel: input.composerVocabSlugs };
  }
  return { kind: "prompts-catalog" };
}

export interface AppRouteDispatchDeps {
  readonly manifest: Manifest;
  readonly setNav: (tab: ActiveTab) => void;
  readonly setView: (view: "catalog" | "composer") => void;
  readonly setSelectedSlug: (slug: string) => void;
  readonly setSessionOverrides: (updater: (prev: SessionOverrides) => SessionOverrides) => void;
  readonly setRuleDoc: (id: string, section: string | null) => void;
  readonly setGuideDoc: (slug: string, section: string | null) => void;
  readonly setPendingSection: (tab: ActiveTab, id: string, section: string | null) => void;
  readonly applyVocabRoute: (route: AppRoute) => void;
}

function applyPromptRouteVocabs(prev: SessionOverrides, sel: readonly string[]): SessionOverrides {
  const existing = prev.vocabs;
  if (existing !== null) {
    const shareable = existing.filter((slug) => !slug.startsWith("local-"));
    if (shareable.length === sel.length && shareable.every((slug, idx) => slug === sel[idx])) {
      return prev;
    }
  }
  const locals = existing?.filter((slug) => slug.startsWith("local-")) ?? [];
  const merged = Array.from(new Set([...sel, ...locals]));
  if (merged.length > 0) return { ...prev, vocabs: merged };
  return existing === null ? prev : { ...prev, vocabs: null };
}

function dispatchDocRoute(
  tab: "rules" | "guides",
  docId: string | undefined,
  section: string | null,
  setDoc: (id: string, section: string | null) => void,
  deps: AppRouteDispatchDeps,
): void {
  deps.setNav(tab);
  if (docId) {
    setDoc(docId, section);
    deps.setPendingSection(tab, docId, section);
  }
  if (!section) scrollWindowToTop();
}

export function dispatchAppRoute(next: AppRoute, deps: AppRouteDispatchDeps): void {
  if (next.kind === "prompts-catalog") {
    deps.setNav("prompts");
    deps.setView("catalog");
    scrollWindowToTop();
    return;
  }
  if (next.kind === "prompt") {
    deps.setNav("prompts");
    deps.setView("composer");
    deps.setSelectedSlug(next.slug);
    deps.setSessionOverrides((prev) => applyPromptRouteVocabs(prev, next.sel));
    scrollWindowToTop();
    return;
  }
  if (next.kind === "rule") {
    const doc =
      findRuleDocByRoutePath(deps.manifest.rulesDocs, next.rulePath) ?? deps.manifest.rulesDocs[0];
    dispatchDocRoute("rules", doc?.id, next.section, deps.setRuleDoc, deps);
    return;
  }
  if (next.kind === "guide") {
    const doc =
      deps.manifest.guides.find((g) => g.slug === next.slug || g.id === next.slug) ??
      deps.manifest.guides[0];
    dispatchDocRoute("guides", doc?.slug, next.section, deps.setGuideDoc, deps);
    return;
  }
  deps.setNav("vocabulary");
  deps.applyVocabRoute(next);
  if (next.kind !== "vocab-presets" || !next.presetId) scrollWindowToTop();
}

export interface UseUrlSyncOptions {
  readonly manifest: Manifest;
  readonly route: AppRoute;
  readonly applyRoute: (route: AppRoute) => void;
  readonly showToast: ShowToastFn;
  readonly searchTextKey?: string;
  readonly extraPromptSlugs?: ReadonlySet<string> | readonly string[];
}

export function useUrlSync(options: UseUrlSyncOptions): void {
  const { manifest, route, applyRoute, showToast, searchTextKey = "", extraPromptSlugs } = options;

  const hydratedRef = useRef(false);
  const mountedSyncDoneRef = useRef(false);
  const pendingUrlSyncTokenRef = useRef(0);
  const handledSyncTokenRef = useRef(0);
  const prevRouteRef = useRef<AppRoute | null>(null);
  const prevSearchKeyRef = useRef(searchTextKey);
  const lastKnownHashRef = useRef<string | null>(null);
  const latestRouteRef = useRef(route);
  latestRouteRef.current = route;
  const [syncToken, setSyncToken] = useState(0);

  const parseCurrentHash = useEffectEvent((rawHash: string): ParsedRouteResult | null =>
    parseHashRoute(rawHash, manifest, extraPromptSlugs),
  );

  const applyParsedRoute = useEffectEvent((parsed: ParsedRouteResult, rawHash: string) => {
    const canonicalHash = serializeRoute(parsed.route);
    if (parsed.canonicalized) window.history.replaceState(null, "", canonicalHash);
    lastKnownHashRef.current = parsed.canonicalized ? canonicalHash : rawHash;
    if (parsed.notice) showToast(parsed.notice, { tone: "info" });
    const nextToken = pendingUrlSyncTokenRef.current + 1;
    pendingUrlSyncTokenRef.current = nextToken;
    prevRouteRef.current = parsed.route;
    applyRoute(parsed.route);
    setSyncToken(nextToken);
  });

  useEffect(() => {
    if (!hasBrowserRouting()) return;
    const initialHash = window.location.hash ?? "";
    lastKnownHashRef.current = initialHash;
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      if (!isDefaultEmptyHash(initialHash)) {
        const parsed = parseCurrentHash(initialHash);
        if (parsed) applyParsedRoute(parsed, initialHash);
      }
    }

    function onHistoryChange() {
      if (!hasBrowserRouting()) return;
      const nextHash = window.location.hash ?? "";
      if (nextHash === lastKnownHashRef.current) return;
      const parsed = parseCurrentHash(nextHash);
      if (parsed) applyParsedRoute(parsed, nextHash);
      else lastKnownHashRef.current = nextHash;
    }

    window.addEventListener("popstate", onHistoryChange);
    window.addEventListener("hashchange", onHistoryChange);
    return () => {
      window.removeEventListener("popstate", onHistoryChange);
      window.removeEventListener("hashchange", onHistoryChange);
    };
  }, []);

  const routeHash = serializeRoute(route);

  useEffect(() => {
    if (!hasBrowserRouting() || syncToken < pendingUrlSyncTokenRef.current) return;
    const activeRoute = latestRouteRef.current;
    if (handledSyncTokenRef.current < syncToken || !mountedSyncDoneRef.current) {
      handledSyncTokenRef.current = syncToken;
      mountedSyncDoneRef.current = true;
      prevRouteRef.current = activeRoute;
      prevSearchKeyRef.current = searchTextKey;
      return;
    }
    const searchChanged =
      prevRouteRef.current?.kind === activeRoute.kind && prevSearchKeyRef.current !== searchTextKey;
    writeHistoryHash(
      routeHash,
      searchChanged || shouldReplaceHistory(prevRouteRef.current, activeRoute),
    );
    lastKnownHashRef.current = routeHash;
    prevRouteRef.current = activeRoute;
    prevSearchKeyRef.current = searchTextKey;
  }, [routeHash, syncToken, searchTextKey]);

  const scrollSection = route.kind === "rule" || route.kind === "guide" ? route.section : null;
  const scrollDocKey =
    route.kind === "rule" ? route.rulePath : route.kind === "guide" ? route.slug : "";
  const scrollPresetId = route.kind === "vocab-presets" ? route.presetId : null;

  useEffect(() => {
    void scrollDocKey;
    if (scrollSection) {
      return scheduleFrame(() => {
        scrollSectionTarget(scrollSection);
      });
    }
    if (scrollPresetId) {
      return scheduleFrame(() => {
        if (typeof document === "undefined" || typeof document.querySelector !== "function") return;
        const escaped = escapeAttrValue(scrollPresetId);
        const target =
          document.querySelector(`[data-preset-id="${escaped}"]`) ??
          document.querySelector(`[data-testid="vocab-preset-${escaped}"]`);
        scrollElementIntoView(target, "start");
      });
    }
    return undefined;
  }, [scrollDocKey, scrollSection, scrollPresetId]);
}
