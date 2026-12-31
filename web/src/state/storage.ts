import { CONTEXT_LOADING_MODES, OUTPUT_MODES } from "../domain/effectiveSettings.ts";
import { isLifecycleStage } from "../domain/lifecycleStages.ts";
import { isProfileDelivery } from "../domain/permission.ts";
import {
  createDefaultUniversalProfile,
  createProfileDefaults,
  GENERAL_SLUG,
} from "../domain/sources.ts";
import type {
  ParamSpec,
  PersistedState,
  Profile,
  PromptItem,
  ThemeMode,
  VocabDoc,
  VocabPreset,
} from "../domain/types.ts";
import {
  extractPreviewTerms,
  extractVocabMetadata,
  migrateVocabSlugs,
} from "../domain/vocabulary.ts";

export const STATE_KEY = "agent_prompts_state_v1";
const UNREADABLE_STATE_KEY = "agent_prompts_state_v1_unreadable";
const PREFS_KEY = "agent_prompts_prefs_v1";

/** How the page looks and answers in this browser. */
export interface Prefs {
  readonly themeMode: ThemeMode;
  readonly slashOpensSearch: boolean;
  /** Links to a search service that explains terms. */
  readonly learningOn: boolean;
  /** The id of that service; empty until a person chooses one. */
  readonly learningService: string;
}

const THEME_MODES: readonly ThemeMode[] = ["system", "light", "dark"];

export function normalizeProfile(raw: Partial<Profile>): Profile {
  const base = createProfileDefaults();
  return {
    id: nonEmptyString(raw.id, "universal"),
    name: nonEmptyString(raw.name, "Universal"),
    deliveryMode: isProfileDelivery(raw.deliveryMode) ? raw.deliveryMode : base.deliveryMode,
    contextLoading: oneOf(CONTEXT_LOADING_MODES, raw.contextLoading, base.contextLoading),
    defaultScope: stringOrEmpty(raw.defaultScope),
    harness: nonEmptyString(raw.harness, base.harness),
    outputMode: oneOf(OUTPUT_MODES, raw.outputMode, base.outputMode),
    wrapperOn: typeof raw.wrapperOn === "boolean" ? raw.wrapperOn : base.wrapperOn,
    url: stringOrEmpty(raw.url),
    body: stringOrEmpty(raw.body),
    lifecycleStage: isLifecycleStage(raw.lifecycleStage) ? raw.lifecycleStage : "auto",
    customRuleRefs: nonEmptyStringArray(raw.customRuleRefs),
    defaultVocabs: migrateVocabSlugs(nonEmptyStringArray(raw.defaultVocabs)),
  };
}

export function normalizeUniversalProfile(raw: Partial<Profile>): Profile {
  const shipped = createDefaultUniversalProfile();
  const isChoice =
    isProfileDelivery(raw.deliveryMode) &&
    (raw.deliveryRevision === 2 || raw.deliveryMode !== "ask-before-merge");
  const profile = normalizeProfile(raw);
  return {
    ...profile,
    id: shipped.id,
    name: shipped.name,
    builtin: true,
    deliveryMode: isChoice ? profile.deliveryMode : shipped.deliveryMode,
    deliveryRevision: 2,
  };
}

export function normalizeCustomProfiles(raws: readonly unknown[]): Profile[] {
  return raws.filter(isRecord).flatMap((raw) => {
    const profile = normalizeProfile(raw);
    return profile.id === "universal" ? [] : { ...profile, builtin: false, optInDeploy: false };
  });
}

function nonEmptyString(value: unknown, fallback: string): string {
  return typeof value === "string" && value ? value : fallback;
}

export function stringOrEmpty(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function oneOf<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.find((option) => option === value) ?? fallback;
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === "number" ? value : fallback;
}

export function nonEmptyStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.length > 0);
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function normalizeParam(raw: Record<string, unknown>): ParamSpec {
  return {
    name: stringOrEmpty(raw.name),
    default: stringOrEmpty(raw.default),
    allowed: nonEmptyString(raw.allowed, "value"),
    kind: "text",
    options: [],
    presets: [],
  };
}

export function normalizeLocalPrompts(raws: readonly unknown[]): PromptItem[] {
  return raws.filter(isRecord).flatMap((raw) => {
    const slug = stringOrEmpty(raw.slug);
    if (!slug) return [];
    const params = Array.isArray(raw.params) ? raw.params.filter(isRecord) : [];
    return {
      slug,
      kind: "task",
      title: nonEmptyString(raw.title, slug),
      summary: stringOrEmpty(raw.summary),
      category: nonEmptyString(raw.category, "Custom"),
      slot: nonEmptyString(raw.slot, "Task"),
      sourceLabel: nonEmptyString(raw.sourceLabel, "Local browser storage"),
      sourceUrl: "",
      updatedAt: stringOrEmpty(raw.updatedAt),
      primaryFile: "prompt.md",
      primaryPath: "",
      readmeMd: stringOrEmpty(raw.readmeMd),
      promptMd: stringOrEmpty(raw.promptMd),
      verbatimMd: null,
      harnesses: {},
      params: params.map(normalizeParam).filter((param) => param.name),
      isLocal: true,
    };
  });
}

export function normalizeLocalVocabs(raws: readonly unknown[]): VocabDoc[] {
  return raws.filter(isRecord).map((raw) => normalizeLocalVocab(raw));
}

function normalizeLocalVocab(raw: Partial<VocabDoc>): VocabDoc {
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
  const name = nonEmptyString(raw.name, "Custom preset");
  return {
    id: nonEmptyString(raw.id, `custom-${name.toLowerCase()}`),
    name,
    summary: stringOrEmpty(raw.summary),
    slugs: migrateVocabSlugs(nonEmptyStringArray(raw.slugs), validSlugs),
    domainSlug: typeof raw.domainSlug === "string" ? raw.domainSlug : null,
    isCustom: true,
  };
}

export function normalizeCustomPresets(raws: readonly unknown[]): VocabPreset[] {
  return raws
    .filter(isRecord)
    .map((preset) => normalizeCustomPreset(preset))
    .filter((preset) => preset.slugs.length > 0);
}

function keepUnreadableState(raw: string): string {
  try {
    localStorage.setItem(UNREADABLE_STATE_KEY, raw);
    return "Your saved data could not be read. A copy of it is kept.";
  } catch {
    return "Your saved data could not be read or copied. Your next change replaces it.";
  }
}

export function readUnreadableCopy(): string {
  try {
    return localStorage.getItem(UNREADABLE_STATE_KEY) ?? "";
  } catch {
    return "";
  }
}

/** The saved state as it is stored; empty when there is none or the browser refuses to read it. */
export function readRawState(): string {
  try {
    return localStorage.getItem(STATE_KEY) ?? "";
  } catch {
    return "";
  }
}

function createDefaultState(): PersistedState {
  return {
    selectedSlug: GENERAL_SLUG,
    pinned: ["ablate-agent-text", "drain-repository-backlog"],
    universalProfile: createDefaultUniversalProfile(),
    customProfiles: [],
    orgOptInEnabled: false,
    activeProfileId: "universal",
    overridesOn: true,
    localPrompts: [],
    localVocabs: [],
    customVocabPresets: [],
    temporaryRules: "",
  };
}

export function parsePersistedState(raw: string): PersistedState {
  const fallback = createDefaultState();
  const parsed = JSON.parse(raw) as Partial<PersistedState>;
  const customProfiles = Array.isArray(parsed.customProfiles)
    ? normalizeCustomProfiles(parsed.customProfiles)
    : [];
  return {
    selectedSlug: nonEmptyString(parsed.selectedSlug, fallback.selectedSlug),
    pinned: Array.isArray(parsed.pinned) ? nonEmptyStringArray(parsed.pinned) : fallback.pinned,
    universalProfile: normalizeUniversalProfile(parsed.universalProfile ?? {}),
    customProfiles,
    orgOptInEnabled: Boolean(parsed.orgOptInEnabled),
    activeProfileId: nonEmptyString(parsed.activeProfileId, fallback.activeProfileId),
    overridesOn: parsed.overridesOn === undefined ? true : Boolean(parsed.overridesOn),
    localPrompts: Array.isArray(parsed.localPrompts)
      ? normalizeLocalPrompts(parsed.localPrompts)
      : [],
    localVocabs: Array.isArray(parsed.localVocabs) ? normalizeLocalVocabs(parsed.localVocabs) : [],
    customVocabPresets: Array.isArray(parsed.customVocabPresets)
      ? normalizeCustomPresets(parsed.customVocabPresets)
      : [],
    temporaryRules: stringOrEmpty(parsed.temporaryRules),
  };
}

export function loadPersistedState(
  onUnreadable: (message: string) => void = () => {},
): PersistedState {
  const raw = readRawState();
  if (!raw) return createDefaultState();
  try {
    return parsePersistedState(raw);
  } catch {
    onUnreadable(keepUnreadableState(raw));
    return createDefaultState();
  }
}

export type StorageWriteResult =
  { readonly ok: true } | { readonly ok: false; readonly error: string };

export type RemoteOverridesResult =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly error: string; readonly aborted?: boolean };

function describeStorageError(error: unknown): string {
  if (error instanceof Error && error.name === "QuotaExceededError") {
    return "The storage of this browser is full. Save a backup, so that no change is lost.";
  }
  if (error instanceof Error && error.message) {
    return `Could not save to browser storage (${error.message}).`;
  }
  return "Could not save to browser storage (storage unavailable or quota exceeded).";
}

export function savePersistedState(state: PersistedState): StorageWriteResult {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: describeStorageError(error) };
  }
}

function readJson(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

/** Saves what the page can do without. False: the browser had no room or refused. */
export function saveIfPossible(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadPrefs(): Prefs {
  const raw = readJson(PREFS_KEY);
  const saved = isRecord(raw) ? raw : {};
  return {
    themeMode: oneOf(THEME_MODES, saved.themeMode, "system"),
    slashOpensSearch: saved.slashOpensSearch !== false,
    learningOn: saved.learningOn !== false,
    learningService: stringOrEmpty(saved.learningService),
  };
}

export function savePrefs(prefs: Prefs): StorageWriteResult {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return { ok: true };
  } catch (error) {
    return { ok: false, error: describeStorageError(error) };
  }
}

export function applyDocumentTheme(themeMode: ThemeMode): void {
  const prefersDark =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const dark = themeMode === "dark" || (themeMode === "system" && prefersDark);
  document.documentElement.classList.add("no-transitions");
  Object.assign(document.documentElement.dataset, { theme: dark ? "dark" : "light", themeMode });
  requestAnimationFrame(() => document.documentElement.classList.remove("no-transitions"));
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
    const copied = document.execCommand("copy");
    document.body.removeChild(ta);
    const sel = window.getSelection?.();
    if (sel) sel.removeAllRanges();
    return copied;
  }
}

export function getOptInOrgProfileUrl(): string {
  const raw = import.meta.env.VITE_OPT_IN_ORG_PROFILE_URL?.trim();
  return raw && /^https:\/\//.test(raw) ? raw : "";
}

export function getOptInOrgProfileName(): string {
  return import.meta.env.VITE_OPT_IN_ORG_PROFILE_NAME?.trim() ?? "";
}

export async function fetchRemoteOverrides(
  url: string,
  signal: AbortSignal,
): Promise<RemoteOverridesResult> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) {
      const statusLabel = res.statusText ? `${res.status} ${res.statusText}` : `HTTP ${res.status}`;
      return { ok: false, error: `Could not load organization profile (${statusLabel}).` };
    }
    return { ok: true, text: (await res.text()).trim() };
  } catch (error) {
    if (signal.aborted || (error instanceof Error && error.name === "AbortError")) {
      return { ok: false, error: "Request cancelled.", aborted: true };
    }
    const detail = error instanceof Error && error.message ? `: ${error.message}` : "";
    return { ok: false, error: `Could not reach organization profile${detail}.` };
  }
}

export function createOptInOrgProfile(url: string, name: string, body: string): Profile {
  const cleanName = name.trim();
  return {
    id: "deploy-org-opt-in",
    name: cleanName ? `${cleanName} (opt-in)` : "Organization default (opt-in)",
    optInDeploy: true,
    ...createProfileDefaults(),
    url,
    body,
  };
}
