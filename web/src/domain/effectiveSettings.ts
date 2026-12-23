import { sameStringList } from "./assembleHelpers.ts";
import type {
  ContextLoading,
  DeliveryMode,
  EffectiveSettings,
  ParamValuesMap,
  Profile,
  PromptItem,
  SessionOverrides,
} from "./types.ts";

export const EMPTY_SESSION_OVERRIDES: SessionOverrides = {
  wrapperOn: null,
  lifecycleStage: null,
  customRuleRefs: null,
  codingStyleOn: null,
  outputMode: null,
  deliveryMode: null,
  contextLoading: null,
  scope: null,
  harness: null,
  voiceSteOn: null,
  vocabs: null,
  refPin: "main",
};

export const DELIVERY_MODES: readonly DeliveryMode[] = [
  "ask-before-merge",
  "end-to-end",
  "ask-before-commit",
  "read-only",
];

export const CONTEXT_LOADING_MODES: readonly ContextLoading[] = ["progressive", "exhaustive"];

export function isDeliveryMode(value: unknown): value is DeliveryMode {
  return DELIVERY_MODES.some((mode) => mode === value);
}

function getBuiltinTaskDelivery(item: PromptItem, profile: Profile): DeliveryMode | null {
  if (!profile.builtin) return null;
  const spec = item.params.find((p) => p.name === "DELIVERY_MODE");
  return spec && isDeliveryMode(spec.default) ? spec.default : null;
}

function isReadOnlyTask(item: PromptItem, paramValues: ParamValuesMap): boolean {
  const spec = item.params.find((p) => p.name === "OUTPUT_MODE");
  if (!spec) return false;
  const outputMode = paramValues[item.slug]?.OUTPUT_MODE ?? spec.default;
  return outputMode === "read-only" || outputMode === "report-only";
}

function resolveDeliverySetting(
  item: PromptItem,
  profile: Profile,
  sessionOverrides: SessionOverrides,
  paramValues: ParamValuesMap,
): {
  readonly deliveryMode: DeliveryMode;
  readonly deliverySource: string;
  readonly baselineDelivery: DeliveryMode;
} {
  const builtinTaskDelivery = getBuiltinTaskDelivery(item, profile);
  const readOnlyTask = isReadOnlyTask(item, paramValues);
  const baselineDelivery = readOnlyTask
    ? "read-only"
    : (builtinTaskDelivery ?? profile.deliveryMode);

  if (sessionOverrides.deliveryMode !== null) {
    return {
      deliveryMode: sessionOverrides.deliveryMode,
      deliverySource: "session override",
      baselineDelivery,
    };
  }

  if (readOnlyTask) {
    return { deliveryMode: "read-only", deliverySource: "task output mode", baselineDelivery };
  }

  const hasTaskDeliverySpec = item.params.some((p) => p.name === "DELIVERY_MODE");
  const savedTaskDelivery = paramValues[item.slug]?.DELIVERY_MODE;
  if (hasTaskDeliverySpec && savedTaskDelivery !== undefined && isDeliveryMode(savedTaskDelivery)) {
    return {
      deliveryMode: savedTaskDelivery,
      deliverySource: "task parameter",
      baselineDelivery,
    };
  }

  if (builtinTaskDelivery !== null && profile.deliveryMode === "ask-before-merge") {
    return {
      deliveryMode: builtinTaskDelivery,
      deliverySource: "task default",
      baselineDelivery,
    };
  }

  return {
    deliveryMode: profile.deliveryMode,
    deliverySource: "profile default",
    baselineDelivery,
  };
}

function hasProfileModification(params: {
  readonly profile: Profile;
  readonly sessionOverrides: SessionOverrides;
  readonly baselineDelivery: DeliveryMode;
  readonly resolved: Omit<EffectiveSettings, "isModifiedFromProfile">;
}): boolean {
  const { profile, sessionOverrides, baselineDelivery, resolved } = params;
  const profileStage = profile.lifecycleStage ?? "auto";
  const profileCustomRefs = profile.customRuleRefs ?? [];
  const profileCodingStyle = profile.codingStyleOn ?? false;
  const profileVocabs = profile.defaultVocabs ?? [];
  const explicitVocabsInTaskOnly =
    resolved.outputMode === "task-only" &&
    sessionOverrides.vocabs !== null &&
    resolved.vocabSlugs.length > 0;

  return (
    resolved.wrapperOn !== profile.wrapperOn ||
    resolved.lifecycleStage !== profileStage ||
    !sameStringList(resolved.customRuleRefs, profileCustomRefs) ||
    resolved.codingStyleOn !== profileCodingStyle ||
    resolved.outputMode !== profile.outputMode ||
    resolved.deliveryMode !== baselineDelivery ||
    resolved.contextLoading !== profile.contextLoading ||
    resolved.scope.trim() !== profile.defaultScope.trim() ||
    resolved.harness !== profile.harness ||
    resolved.voiceSteOn !== profile.voiceSteOn ||
    !sameStringList(resolved.vocabSlugs, profileVocabs) ||
    explicitVocabsInTaskOnly ||
    sessionOverrides.refPin !== "main"
  );
}

export function resolveEffectiveSettings(
  item: PromptItem,
  profile: Profile,
  sessionOverrides: SessionOverrides,
  paramValues: ParamValuesMap,
): EffectiveSettings {
  const { deliveryMode, deliverySource, baselineDelivery } = resolveDeliverySetting(
    item,
    profile,
    sessionOverrides,
    paramValues,
  );

  const resolved: Omit<EffectiveSettings, "isModifiedFromProfile"> = {
    wrapperOn: sessionOverrides.wrapperOn ?? profile.wrapperOn,
    lifecycleStage: sessionOverrides.lifecycleStage ?? profile.lifecycleStage ?? "auto",
    customRuleRefs: sessionOverrides.customRuleRefs ?? profile.customRuleRefs ?? [],
    codingStyleOn: sessionOverrides.codingStyleOn ?? profile.codingStyleOn ?? false,
    outputMode: sessionOverrides.outputMode ?? profile.outputMode,
    deliveryMode,
    deliverySource,
    contextLoading: sessionOverrides.contextLoading ?? profile.contextLoading,
    scope: sessionOverrides.scope ?? profile.defaultScope,
    harness: sessionOverrides.harness ?? profile.harness,
    voiceSteOn: sessionOverrides.voiceSteOn ?? profile.voiceSteOn,
    vocabSlugs: sessionOverrides.vocabs ?? profile.defaultVocabs ?? [],
    refPin: sessionOverrides.refPin,
  };

  return {
    ...resolved,
    isModifiedFromProfile: hasProfileModification({
      profile,
      sessionOverrides,
      baselineDelivery,
      resolved,
    }),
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
    codingStyleOn: eff.codingStyleOn,
    outputMode: eff.outputMode,
    deliveryMode: sessionOverrides.deliveryMode ?? profile.deliveryMode,
    contextLoading: eff.contextLoading,
    defaultScope: eff.scope,
    harness: eff.harness,
    voiceSteOn: eff.voiceSteOn,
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
