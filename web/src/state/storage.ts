import { isDeliveryMode } from "../domain/effectiveSettings.ts";
import { isLifecycleStage } from "../domain/lifecycleStages.ts";
import { createDefaultUniversalProfile } from "../domain/sources.ts";
import type { PersistedState, Profile, ThemeMode, VocabDoc, VocabPreset } from "../domain/types.ts";
import {
  extractPreviewTerms,
  extractVocabMetadata,
  migrateVocabSlugs,
} from "../domain/vocabulary.ts";

const STATE_KEY = "agent_prompts_state_v1";
const PREFS_KEY = "agent_prompts_prefs_v1";
const SESSION_DEFAULTS_OPEN_KEY = "agent_prompts_session_defaults_open_v1";

interface PersistedPrefs {
  readonly themeMode: ThemeMode;
}

export function normalizeProfile(
  raw: Partial<Profile>,
  harnessSlugs: readonly string[],
  fallback?: Profile,
): Profile {
  const base = fallback ?? createDefaultUniversalProfile();
  const rawVocabs = Array.isArray(raw.defaultVocabs)
    ? raw.defaultVocabs.filter((v): v is string => typeof v === "string" && v.length > 0)
    : [...(base.defaultVocabs ?? [])];
  const rawRuleRefs = Array.isArray(raw.customRuleRefs)
    ? raw.customRuleRefs.filter((v): v is string => typeof v === "string" && v.length > 0)
    : [...(base.customRuleRefs ?? [])];
  const lifecycleStage = isLifecycleStage(raw.lifecycleStage)
    ? raw.lifecycleStage
    : (base.lifecycleStage ?? "auto");
  const codingStyleOn =
    typeof raw.codingStyleOn === "boolean" ? raw.codingStyleOn : (base.codingStyleOn ?? false);
  const harness = raw.harness && harnessSlugs.includes(raw.harness) ? raw.harness : "auto";
  return {
    ...base,
    ...raw,
    harness,
    deliveryMode: isDeliveryMode(raw.deliveryMode) ? raw.deliveryMode : base.deliveryMode,
    lifecycleStage,
    customRuleRefs: rawRuleRefs,
    codingStyleOn,
    defaultVocabs: migrateVocabSlugs(rawVocabs),
  };
}

export function normalizeCustomProfile(
  raw: Partial<Profile>,
  harnessSlugs: readonly string[],
): Profile {
  return { ...normalizeProfile(raw, harnessSlugs), builtin: false, optInDeploy: false };
}

function nonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value ? value : fallback;
}

function stringOrEmpty(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === "number" ? value : fallback;
}

function nonEmptyStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.length > 0);
}

export function normalizeLocalVocab(raw: Partial<VocabDoc>): VocabDoc {
  const content = stringOrEmpty(raw.content);
  const slug = nonEmptyString(raw.slug, nonEmptyString(raw.id, "local-vocab"));
  const cluster = nonEmptyString(raw.cluster, "Custom");
  const meta = extractVocabMetadata(content);
  const parsedScope = nonEmptyStringArray(raw.scope);
  const parsedPreview = nonEmptyStringArray(raw.previewTerms);
  return {
    id: nonEmptyString(raw.id, slug),
    slug,
    title: nonEmptyString(raw.title, slug),
    path: stringOrEmpty(raw.path),
    domainSlug: nonEmptyString(raw.domainSlug, "local"),
    domain: nonEmptyString(raw.domain, cluster),
    familySlug: "local",
    cluster,
    subGroup: nonEmptyString(raw.subGroup, "Local"),
    tierOrder: numberOr(raw.tierOrder, 99),
    scope: parsedScope.length > 0 ? parsedScope : ["Local"],
    related: nonEmptyStringArray(raw.related),
    previewTerms: parsedPreview.length > 0 ? parsedPreview : extractPreviewTerms(content),
    summary: stringOrEmpty(raw.summary),
    headings: Array.isArray(raw.headings) ? raw.headings : meta.headings,
    termCount: numberOr(raw.termCount, meta.termCount),
    lines: numberOr(raw.lines, meta.lines),
    bytes: numberOr(raw.bytes, meta.bytes),
    updatedAt: stringOrEmpty(raw.updatedAt),
    content,
    isLocal: true,
  };
}

export function normalizeCustomPreset(
  raw: Partial<VocabPreset>,
  validSlugs?: ReadonlySet<string>,
): VocabPreset {
  const name = typeof raw.name === "string" && raw.name ? raw.name : "Custom preset";
  const rawSlugs = Array.isArray(raw.slugs)
    ? raw.slugs.filter((s): s is string => typeof s === "string" && s.length > 0)
    : [];
  const slugs = migrateVocabSlugs(rawSlugs, validSlugs);
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : `custom-${name.toLowerCase()}`,
    name,
    summary: typeof raw.summary === "string" ? raw.summary : "",
    slugs,
    domainSlug: typeof raw.domainSlug === "string" ? raw.domainSlug : null,
    isCustom: true,
  };
}

export function loadPersistedState(harnessSlugs: readonly string[]): PersistedState {
  const fallback: PersistedState = {
    selectedSlug: "ablate-agent-text",
    pinned: ["ablate-agent-text", "drain-repository-backlog"],
    universalProfile: createDefaultUniversalProfile(),
    customProfiles: [],
    orgOptInEnabled: false,
    activeProfileId: "universal",
    overridesOn: true,
    localPrompts: [],
    localVocabs: [],
    customVocabPresets: [],
  };

  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const universalProfile: Profile = {
      ...normalizeProfile(
        parsed.universalProfile ?? {},
        harnessSlugs,
        createDefaultUniversalProfile(),
      ),
      id: "universal",
      name: "Universal",
      builtin: true,
    };
    const customProfiles = Array.isArray(parsed.customProfiles)
      ? parsed.customProfiles.map((p) => normalizeCustomProfile(p, harnessSlugs))
      : [];
    return {
      selectedSlug:
        typeof parsed.selectedSlug === "string" && parsed.selectedSlug
          ? parsed.selectedSlug
          : fallback.selectedSlug,
      pinned: Array.isArray(parsed.pinned) ? parsed.pinned : fallback.pinned,
      universalProfile,
      customProfiles,
      orgOptInEnabled: Boolean(parsed.orgOptInEnabled),
      activeProfileId:
        typeof parsed.activeProfileId === "string" && parsed.activeProfileId
          ? parsed.activeProfileId
          : "universal",
      overridesOn: parsed.overridesOn === undefined ? true : Boolean(parsed.overridesOn),
      localPrompts: Array.isArray(parsed.localPrompts) ? parsed.localPrompts : [],
      localVocabs: Array.isArray(parsed.localVocabs)
        ? parsed.localVocabs.map((item) => normalizeLocalVocab(item))
        : [],
      customVocabPresets: Array.isArray(parsed.customVocabPresets)
        ? parsed.customVocabPresets
            .map((preset) => normalizeCustomPreset(preset))
            .filter((preset) => preset.slugs.length > 0)
        : [],
    };
  } catch {
    return fallback;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}

export function loadThemeMode(): ThemeMode {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return "system";
    const parsed = JSON.parse(raw) as Partial<PersistedPrefs>;
    if (
      parsed.themeMode === "system" ||
      parsed.themeMode === "light" ||
      parsed.themeMode === "dark"
    ) {
      return parsed.themeMode;
    }
    return "system";
  } catch {
    return "system";
  }
}

export function saveThemeMode(themeMode: ThemeMode): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ themeMode }));
  } catch {
    return;
  }
}

export function loadSessionDefaultsOpen(): boolean {
  try {
    return localStorage.getItem(SESSION_DEFAULTS_OPEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveSessionDefaultsOpen(open: boolean): void {
  try {
    localStorage.setItem(SESSION_DEFAULTS_OPEN_KEY, open ? "1" : "0");
  } catch {
    return;
  }
}

export function applyDocumentTheme(themeMode: ThemeMode, instant: boolean): void {
  const prefersDark =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const dark = themeMode === "dark" || (themeMode === "system" && prefersDark);
  if (instant) document.documentElement.classList.add("no-transitions");
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.dataset.themeMode = themeMode;
  if (instant) {
    requestAnimationFrame(() => document.documentElement.classList.remove("no-transitions"));
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    const sel = window.getSelection?.();
    if (sel) sel.removeAllRanges();
    return true;
  }
}

export function getOptInOrgProfileUrl(): string {
  const raw = (import.meta.env.VITE_OPT_IN_ORG_PROFILE_URL as string | undefined)?.trim();
  return raw && /^https:\/\//.test(raw) ? raw : "";
}

export function getOptInOrgProfileName(): string {
  return (import.meta.env.VITE_OPT_IN_ORG_PROFILE_NAME as string | undefined)?.trim() ?? "";
}

export async function fetchRemoteOverrides(url: string, signal: AbortSignal): Promise<string> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return "";
    return (await res.text()).trim();
  } catch {
    return "";
  }
}

export function createOptInOrgProfile(url: string, name = "", body = ""): Profile {
  const cleanName = name.trim();
  return {
    id: "deploy-org-opt-in",
    name: cleanName ? `${cleanName} (opt-in)` : "Organization default (opt-in)",
    optInDeploy: true,
    deliveryMode: "ask-before-merge",
    contextLoading: "progressive",
    defaultScope: "",
    harness: "auto",
    outputMode: "compact",
    wrapperOn: true,
    lifecycleStage: "auto",
    customRuleRefs: [],
    codingStyleOn: false,
    voiceSteOn: false,
    defaultVocabs: [],
    url,
    body,
  };
}
