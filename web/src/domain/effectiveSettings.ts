import { sameStringList, savedParamValue } from "./promptAssemblyRendering.ts";
import type {
  ContextLoading,
  DeliveryMode,
  EffectiveSettings,
  OutputMode,
  ParamValuesMap,
  Profile,
  PromptItem,
  SessionOverrides,
} from "./types.ts";

export const EMPTY_SESSION_OVERRIDES: SessionOverrides = {
  wrapperOn: null,
  lifecycleStage: null,
  customRuleRefs: null,
  outputMode: null,
  deliveryMode: null,
  contextLoading: null,
  scope: null,
  harness: null,
  vocabs: null,
  refPin: "main",
};

export const DELIVERY_MODES: readonly DeliveryMode[] = [
  "ask-before-merge",
  "end-to-end",
  "ask-before-commit",
  "read-only",
];

export const OUTPUT_MODES: readonly OutputMode[] = ["compact", "inline", "task-only"];
export const CONTEXT_LOADING_MODES: readonly ContextLoading[] = ["progressive", "exhaustive"];

export function isDeliveryMode(value: unknown): value is DeliveryMode {
  return DELIVERY_MODES.some((mode) => mode === value);
}

function isReadOnlyTask(item: PromptItem, paramValues: ParamValuesMap): boolean {
  const spec = item.params.find((p) => p.name === "OUTPUT_MODE");
  if (!spec) return false;
  const outputMode = savedParamValue(item, "OUTPUT_MODE", paramValues) ?? spec.default;
  return outputMode === "read-only" || outputMode === "report-only" || outputMode === "plan-only";
}

type DeliverySetting = Pick<EffectiveSettings, "deliveryMode" | "deliverySource">;
type ProfileSettings = Omit<
  EffectiveSettings,
  "deliverySource" | "refPin" | "isModifiedFromProfile" | "canSaveToProfile"
>;

function resolveDefaultDelivery(
  item: PromptItem,
  profile: Profile,
  paramValues: ParamValuesMap,
): DeliverySetting {
  if (isReadOnlyTask(item, paramValues)) {
    return { deliveryMode: "read-only", deliverySource: "task output mode" };
  }
  const taskDefault = item.params.find((p) => p.name === "DELIVERY_MODE")?.default;
  if (
    profile.builtin &&
    profile.deliveryMode === "ask-before-merge" &&
    isDeliveryMode(taskDefault)
  ) {
    return { deliveryMode: taskDefault, deliverySource: "task default" };
  }
  return { deliveryMode: profile.deliveryMode, deliverySource: "profile default" };
}

function resolveDeliverySetting(
  item: PromptItem,
  sessionOverrides: SessionOverrides,
  paramValues: ParamValuesMap,
  fallback: DeliverySetting,
): DeliverySetting {
  if (sessionOverrides.deliveryMode !== null) {
    return { deliveryMode: sessionOverrides.deliveryMode, deliverySource: "session override" };
  }
  const { DELIVERY_MODE: saved } = paramValues[item.slug] ?? {};
  if (
    !isReadOnlyTask(item, paramValues) &&
    item.params.some((p) => p.name === "DELIVERY_MODE") &&
    isDeliveryMode(saved)
  ) {
    return { deliveryMode: saved, deliverySource: "task parameter" };
  }
  return fallback;
}

function differsFromDefaults(
  defaults: ProfileSettings,
  resolved: ProfileSettings,
  sessionOverrides: SessionOverrides,
): boolean {
  const explicitVocabsInTaskOnly =
    resolved.outputMode === "task-only" &&
    sessionOverrides.vocabs !== null &&
    resolved.vocabSlugs.length > 0;

  return (
    resolved.wrapperOn !== defaults.wrapperOn ||
    resolved.lifecycleStage !== defaults.lifecycleStage ||
    !sameStringList(resolved.customRuleRefs, defaults.customRuleRefs) ||
    resolved.outputMode !== defaults.outputMode ||
    resolved.deliveryMode !== defaults.deliveryMode ||
    resolved.contextLoading !== defaults.contextLoading ||
    resolved.scope.trim() !== defaults.scope.trim() ||
    resolved.harness !== defaults.harness ||
    !sameStringList(resolved.vocabSlugs, defaults.vocabSlugs) ||
    explicitVocabsInTaskOnly
  );
}

export function resolveEffectiveSettings(
  item: PromptItem,
  profile: Profile,
  sessionOverrides: SessionOverrides,
  paramValues: ParamValuesMap,
): EffectiveSettings {
  const defaultDelivery = resolveDefaultDelivery(item, profile, paramValues);
  const defaults: ProfileSettings = {
    wrapperOn: profile.wrapperOn,
    lifecycleStage: profile.lifecycleStage ?? "auto",
    customRuleRefs: profile.customRuleRefs ?? [],
    outputMode: profile.outputMode,
    deliveryMode: defaultDelivery.deliveryMode,
    contextLoading: profile.contextLoading,
    scope: profile.defaultScope,
    harness: profile.harness,
    vocabSlugs: profile.defaultVocabs ?? [],
  };
  const resolved = {
    wrapperOn: sessionOverrides.wrapperOn ?? defaults.wrapperOn,
    lifecycleStage: sessionOverrides.lifecycleStage ?? defaults.lifecycleStage,
    customRuleRefs: sessionOverrides.customRuleRefs ?? defaults.customRuleRefs,
    outputMode: sessionOverrides.outputMode ?? defaults.outputMode,
    ...resolveDeliverySetting(item, sessionOverrides, paramValues, defaultDelivery),
    contextLoading: sessionOverrides.contextLoading ?? defaults.contextLoading,
    scope: sessionOverrides.scope ?? defaults.scope,
    harness: sessionOverrides.harness ?? defaults.harness,
    vocabSlugs: sessionOverrides.vocabs ?? defaults.vocabSlugs,
    refPin: sessionOverrides.refPin,
  };

  return {
    ...resolved,
    isModifiedFromProfile:
      differsFromDefaults(defaults, resolved, sessionOverrides) ||
      sessionOverrides.refPin !== "main",
    canSaveToProfile: differsFromDefaults(
      { ...defaults, deliveryMode: profile.deliveryMode },
      { ...resolved, deliveryMode: sessionOverrides.deliveryMode ?? profile.deliveryMode },
      sessionOverrides,
    ),
  };
}

export function buildSavedProfile(
  item: PromptItem,
  profile: Profile,
  sessionOverrides: SessionOverrides,
  paramValues: ParamValuesMap,
): Profile {
  const eff = resolveEffectiveSettings(item, profile, sessionOverrides, paramValues);
  return {
    ...profile,
    wrapperOn: eff.wrapperOn,
    lifecycleStage: eff.lifecycleStage,
    customRuleRefs: eff.customRuleRefs,
    outputMode: eff.outputMode,
    deliveryMode: sessionOverrides.deliveryMode ?? profile.deliveryMode,
    contextLoading: eff.contextLoading,
    defaultScope: eff.scope,
    harness: eff.harness,
    defaultVocabs: eff.vocabSlugs,
  };
}

export function describeSavedProfile(
  item: PromptItem,
  saved: Profile,
  paramValues: ParamValuesMap,
): string {
  const eff = resolveEffectiveSettings(item, saved, EMPTY_SESSION_OVERRIDES, paramValues);
  const message = `Saved defaults to "${saved.name}" (delivery mode: ${saved.deliveryMode})`;
  return eff.deliveryMode === saved.deliveryMode
    ? message
    : `${message}; this task still uses ${eff.deliveryMode}`;
}

/** The settings of this session that differ from the profile, in words. */
export function describeOverrides(overrides: SessionOverrides): readonly string[] {
  const { vocabs, deliveryMode, outputMode } = overrides;
  const lists = vocabs?.length ?? 0;
  return [
    deliveryMode && `delivery mode ${deliveryMode}`,
    outputMode && `output ${outputMode}`,
    overrides.contextLoading && "context loading",
    overrides.scope && "scope",
    overrides.harness && "harness adapter",
    overrides.lifecycleStage && "lifecycle stage",
    overrides.customRuleRefs && "rule files",
    overrides.wrapperOn !== null && "wrapper",
    overrides.refPin !== "main" && "pinned version",
    lists > 0 && pluralizeLists(lists),
  ].filter((part): part is string => Boolean(part));
}

export const pluralizeLists = (count: number): string =>
  `${count} vocabulary list${count === 1 ? "" : "s"}`;
