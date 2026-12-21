import { createDefaultUniversalProfile } from "../domain/sources.ts";
import type { PersistedState, Profile, ThemeMode } from "../domain/types.ts";

const STATE_KEY = "agent_prompts_state_v1";
const PREFS_KEY = "agent_prompts_prefs_v1";

interface PersistedPrefs {
  readonly themeMode: ThemeMode;
}

export function normalizeProfile(raw: Partial<Profile>, fallback?: Profile): Profile {
  const base = fallback ?? createDefaultUniversalProfile();
  return {
    ...base,
    ...raw,
    defaultVocabs: Array.isArray(raw.defaultVocabs)
      ? raw.defaultVocabs.filter((v): v is string => typeof v === "string" && v.length > 0)
      : [...(base.defaultVocabs ?? [])],
  };
}

export function loadPersistedState(): PersistedState {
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
      ...normalizeProfile(parsed.universalProfile ?? {}, createDefaultUniversalProfile()),
      id: "universal",
      name: "Universal",
      builtin: true,
    };
    const customProfiles = Array.isArray(parsed.customProfiles)
      ? parsed.customProfiles.map((p) => normalizeProfile(p))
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
      localVocabs: Array.isArray(parsed.localVocabs) ? parsed.localVocabs : [],
      customVocabPresets: Array.isArray(parsed.customVocabPresets) ? parsed.customVocabPresets : [],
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
    outputMode: "inline",
    wrapperOn: true,
    voiceSteOn: false,
    defaultVocabs: [],
    url,
    body,
  };
}
