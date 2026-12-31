import {
  CONTEXT_LOADING_MODES,
  EMPTY_SESSION_OVERRIDES,
  OUTPUT_MODES,
} from "../domain/effectiveSettings.ts";
import { isLifecycleStage } from "../domain/lifecycleStages.ts";
import { isDeliveryMode } from "../domain/permission.ts";
import type {
  ParamValuesMap,
  PersistedState,
  SessionOverrides,
  TabChoice,
  TabState,
} from "../domain/types.ts";
import { isRecord, nonEmptyStringArray } from "./storage.ts";

const TAB_KEY = "agent_prompts_tab_v1";

export type TabRecord = TabState & Pick<PersistedState, TabChoice>;

const CLEAN_TAB: TabState = {
  cardSlugs: [],
  selectedVocabSlugs: [],
  tickedTerms: {},
  sessionOverrides: EMPTY_SESSION_OVERRIDES,
  paramValues: {},
  copiedValues: {},
  ownRulesOn: true,
  vocabCopyMode: "terms",
  drafts: {},
};

function mapRecord<T>(value: unknown, read: (entry: unknown) => T): Record<string, T> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, read(entry)]));
}

const readValues = (value: unknown): ParamValuesMap =>
  mapRecord(value, (values) => mapRecord(values, (text) => (typeof text === "string" ? text : "")));

function readOverrides(value: unknown): SessionOverrides {
  const raw = isRecord(value) ? value : {};
  const list = (entry: unknown) => (Array.isArray(entry) ? nonEmptyStringArray(entry) : null);
  const text = (entry: unknown) => (typeof entry === "string" ? entry : null);
  return {
    wrapperOn: typeof raw.wrapperOn === "boolean" ? raw.wrapperOn : null,
    lifecycleStage: isLifecycleStage(raw.lifecycleStage) ? raw.lifecycleStage : null,
    customRuleRefs: list(raw.customRuleRefs),
    outputMode: OUTPUT_MODES.find((mode) => mode === raw.outputMode) ?? null,
    deliveryMode: isDeliveryMode(raw.deliveryMode) ? raw.deliveryMode : null,
    contextLoading: CONTEXT_LOADING_MODES.find((mode) => mode === raw.contextLoading) ?? null,
    scope: text(raw.scope),
    harness: text(raw.harness),
    vocabs: list(raw.vocabs),
    refPin: raw.refPin === "sha" ? "sha" : "main",
  };
}

/** The highest permission holds for the page it was chosen on: it does not come back after a reload. */
export function withoutEndToEnd<T extends Partial<TabState>>(state: T): T {
  const { sessionOverrides, paramValues } = state;
  const asked = Object.entries(paramValues ?? {}).filter(
    ([, values]) => values.DELIVERY_MODE === "end-to-end",
  );
  if (sessionOverrides?.deliveryMode !== "end-to-end" && asked.length === 0) return state;
  const cleaned = asked.map(([slug, { DELIVERY_MODE: _dropped, ...others }]) => [slug, others]);
  return {
    ...state,
    ...(sessionOverrides?.deliveryMode === "end-to-end"
      ? { sessionOverrides: { ...sessionOverrides, deliveryMode: null } }
      : {}),
    ...(asked.length > 0
      ? { paramValues: { ...paramValues, ...Object.fromEntries(cleaned) } }
      : {}),
  };
}

export function loadTabRecord(saved: PersistedState): TabRecord {
  const { selectedSlug, activeProfileId, overridesOn, orgOptInEnabled } = saved;
  const fresh = { ...CLEAN_TAB, selectedSlug, activeProfileId, overridesOn, orgOptInEnabled };
  const raw = readSessionJson(TAB_KEY);
  if (!isRecord(raw)) return fresh;
  return {
    cardSlugs: nonEmptyStringArray(raw.cardSlugs),
    selectedVocabSlugs: nonEmptyStringArray(raw.selectedVocabSlugs),
    tickedTerms: mapRecord(raw.tickedTerms, nonEmptyStringArray),
    sessionOverrides: readOverrides(raw.sessionOverrides),
    paramValues: readValues(raw.paramValues),
    copiedValues: readValues(raw.copiedValues),
    ownRulesOn: raw.ownRulesOn !== false,
    vocabCopyMode:
      raw.vocabCopyMode === "diagnostic" || raw.vocabCopyMode === "urls"
        ? raw.vocabCopyMode
        : "terms",
    drafts: mapRecord(raw.drafts, (draft) => (isRecord(draft) ? draft : {})),
    selectedSlug: typeof raw.selectedSlug === "string" ? raw.selectedSlug : selectedSlug,
    activeProfileId:
      typeof raw.activeProfileId === "string" ? raw.activeProfileId : activeProfileId,
    overridesOn: typeof raw.overridesOn === "boolean" ? raw.overridesOn : overridesOn,
    orgOptInEnabled:
      typeof raw.orgOptInEnabled === "boolean" ? raw.orgOptInEnabled : orgOptInEnabled,
  };
}

export const saveTabRecord = (tab: TabRecord): boolean => writeSessionJson(TAB_KEY, tab);

export function readSessionJson(key: string): unknown {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function writeSessionJson(key: string, value: unknown): boolean {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
