import { CONTEXT_LOADING_MODES, OUTPUT_MODES } from "../domain/effectiveSettings.ts";
import { isLifecycleStage } from "../domain/lifecycleStages.ts";
import { isDeliveryMode } from "../domain/permission.ts";
import type {
  ParamValuesMap,
  PersistedState,
  PromptSettings,
  TabChoice,
  TabState,
} from "../domain/types.ts";
import { isRecord, nonEmptyStringArray } from "./storage.ts";

const TAB_KEY = "agent_prompts_tab_v1";

export type TabRecord = TabState & Pick<PersistedState, TabChoice>;

const CLEAN_TAB: TabState = {
  cardSlugs: [],
  tickedTerms: {},
  promptSettings: {},
  attachedVocabs: null,
  paramValues: {},
  copiedValues: {},
  ownRulesOn: true,
  flowModifiers: {},
  textPanelOpen: false,
  drafts: {},
};

export function mapRecord<T>(value: unknown, read: (entry: unknown) => T): Record<string, T> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, read(entry)]));
}

const readValues = (value: unknown): ParamValuesMap =>
  mapRecord(value, (values) => mapRecord(values, (text) => (typeof text === "string" ? text : "")));

export const readList = (value: unknown) =>
  Array.isArray(value) ? nonEmptyStringArray(value) : null;

export function readSettings(value: unknown): PromptSettings {
  const raw = isRecord(value) ? value : {};
  const text = (entry: unknown) => (typeof entry === "string" ? entry : null);
  return {
    wrapperOn: typeof raw.wrapperOn === "boolean" ? raw.wrapperOn : null,
    lifecycleStage: isLifecycleStage(raw.lifecycleStage) ? raw.lifecycleStage : null,
    customRuleRefs: readList(raw.customRuleRefs),
    outputMode: OUTPUT_MODES.find((mode) => mode === raw.outputMode) ?? null,
    deliveryMode: isDeliveryMode(raw.deliveryMode) ? raw.deliveryMode : null,
    contextLoading: CONTEXT_LOADING_MODES.find((mode) => mode === raw.contextLoading) ?? null,
    scope: text(raw.scope),
    harness: text(raw.harness),
    refPin: raw.refPin === "sha" ? "sha" : "main",
  };
}

/** The prompts for which a person chose here that the agent may merge without asking. */
export function listEndToEnd({ promptSettings, paramValues }: TabState): readonly string[] {
  const slugs = [...Object.keys(promptSettings), ...Object.keys(paramValues)];
  return [...new Set(slugs)].filter(
    (slug) =>
      promptSettings[slug]?.deliveryMode === "end-to-end" ||
      paramValues[slug]?.DELIVERY_MODE === "end-to-end",
  );
}

/** The highest permission holds for the page it was chosen on: it does not come back after a reload. */
export function withoutEndToEnd<T extends Partial<TabState>>(state: T): T {
  const { promptSettings = {}, paramValues = {} } = state;
  const chosen = Object.entries(promptSettings).filter(
    ([, settings]) => settings.deliveryMode === "end-to-end",
  );
  const asked = Object.entries(paramValues).filter(
    ([, values]) => values.DELIVERY_MODE === "end-to-end",
  );
  if (chosen.length === 0 && asked.length === 0) return state;
  const settings = chosen.map(([slug, others]) => [slug, { ...others, deliveryMode: null }]);
  const values = asked.map(([slug, { DELIVERY_MODE: _dropped, ...others }]) => [slug, others]);
  return {
    ...state,
    ...(chosen.length > 0
      ? {
          promptSettings: {
            ...promptSettings,
            ...Object.fromEntries(settings),
          },
        }
      : {}),
    ...(asked.length > 0 ? { paramValues: { ...paramValues, ...Object.fromEntries(values) } } : {}),
  };
}

export function loadTabRecord(saved: PersistedState): TabRecord {
  const { selectedSlug, activeProfileId, overridesOn, orgOptInEnabled } = saved;
  const fresh = {
    ...CLEAN_TAB,
    selectedSlug,
    activeProfileId,
    overridesOn,
    orgOptInEnabled,
  };
  const raw = readSessionJson(TAB_KEY);
  if (!isRecord(raw)) return fresh;
  return {
    cardSlugs: nonEmptyStringArray(raw.cardSlugs),
    tickedTerms: mapRecord(raw.tickedTerms, nonEmptyStringArray),
    promptSettings: mapRecord(raw.promptSettings, readSettings),
    attachedVocabs: readList(raw.attachedVocabs),
    paramValues: readValues(raw.paramValues),
    copiedValues: readValues(raw.copiedValues),
    ownRulesOn: raw.ownRulesOn !== false,
    flowModifiers: mapRecord(raw.flowModifiers, nonEmptyStringArray),
    textPanelOpen: raw.textPanelOpen === true,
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
