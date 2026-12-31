import { describePermission, resolvePermission } from "./permission.ts";
import { sameStringList } from "./promptAssemblyRendering.ts";
import type {
  ContextLoading,
  EffectiveSettings,
  OutputMode,
  ParamValuesMap,
  Permission,
  Profile,
  PromptItem,
  PromptSettings,
  SessionOverrides,
} from "./types.ts";

export const EMPTY_PROMPT_SETTINGS: PromptSettings = {
  wrapperOn: null,
  lifecycleStage: null,
  customRuleRefs: null,
  outputMode: null,
  deliveryMode: null,
  contextLoading: null,
  scope: null,
  harness: null,
  refPin: "main",
};

export const EMPTY_SESSION_OVERRIDES: SessionOverrides = {
  ...EMPTY_PROMPT_SETTINGS,
  vocabs: null,
};

export const OUTPUT_MODES: readonly OutputMode[] = ["compact", "inline", "task-only"];
export const CONTEXT_LOADING_MODES: readonly ContextLoading[] = ["progressive", "exhaustive"];

type ProfileSettings = Omit<
  EffectiveSettings,
  | Exclude<keyof Permission, "deliveryMode">
  | "refPin"
  | "isModifiedFromProfile"
  | "canSaveToProfile"
>;

function differsFromDefaults(defaults: ProfileSettings, resolved: ProfileSettings): boolean {
  return (
    resolved.wrapperOn !== defaults.wrapperOn ||
    resolved.lifecycleStage !== defaults.lifecycleStage ||
    !sameStringList(resolved.customRuleRefs, defaults.customRuleRefs) ||
    resolved.outputMode !== defaults.outputMode ||
    resolved.deliveryMode !== defaults.deliveryMode ||
    resolved.contextLoading !== defaults.contextLoading ||
    resolved.scope.trim() !== defaults.scope.trim() ||
    resolved.harness !== defaults.harness
  );
}

export function resolveEffectiveSettings(
  item: PromptItem,
  profile: Profile,
  sessionOverrides: SessionOverrides,
  paramValues: ParamValuesMap,
): EffectiveSettings {
  const byProfile = resolvePermission(item, profile, null, {});
  const permission = resolvePermission(item, profile, sessionOverrides.deliveryMode, paramValues);
  const defaults: ProfileSettings = {
    wrapperOn: profile.wrapperOn,
    lifecycleStage: profile.lifecycleStage ?? "auto",
    customRuleRefs: profile.customRuleRefs ?? [],
    outputMode: profile.outputMode,
    deliveryMode: byProfile.deliveryMode,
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
    ...permission,
    contextLoading: sessionOverrides.contextLoading ?? defaults.contextLoading,
    scope: sessionOverrides.scope ?? defaults.scope,
    harness: sessionOverrides.harness ?? defaults.harness,
    vocabSlugs: sessionOverrides.vocabs ?? defaults.vocabSlugs,
    refPin: sessionOverrides.refPin,
  };

  return {
    ...resolved,
    isModifiedFromProfile:
      differsFromDefaults(defaults, resolved) || sessionOverrides.refPin !== "main",
    canSaveToProfile:
      (sessionOverrides.deliveryMode ?? profile.deliveryMode) !== profile.deliveryMode ||
      differsFromDefaults(defaults, {
        ...resolved,
        deliveryMode: defaults.deliveryMode,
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
    outputMode: eff.outputMode,
    deliveryMode: sessionOverrides.deliveryMode ?? profile.deliveryMode,
    contextLoading: eff.contextLoading,
    defaultScope: eff.scope,
    harness: eff.harness,
  };
}

export function describeSavedProfile(
  item: PromptItem,
  saved: Profile,
  paramValues: ParamValuesMap,
): string {
  const eff = resolveEffectiveSettings(item, saved, EMPTY_SESSION_OVERRIDES, paramValues);
  const message = `Saved to profile “${saved.name}” (${describePermission(saved.deliveryMode)})`;
  return eff.deliveryMode === saved.deliveryMode || saved.deliveryMode === "prompt-default"
    ? message
    : `${message}; here it stays ${describePermission(eff.deliveryMode)}`;
}

/** What is set for a prompt instead of what the profile says, in words. */
export function describeOverrides(overrides: PromptSettings): readonly string[] {
  const { deliveryMode, outputMode } = overrides;
  return [
    deliveryMode && describePermission(deliveryMode),
    outputMode && "form of the text",
    overrides.contextLoading && "reading the rules",
    overrides.scope && "scope",
    overrides.harness && "coding agent",
    overrides.lifecycleStage && "stage of the work",
    overrides.customRuleRefs && "rule files",
    overrides.wrapperOn !== null && "operating rules",
    overrides.refPin !== "main" && "version of the rules",
  ].filter((part): part is string => Boolean(part));
}

export const pluralizeLists = (count: number): string => `${count} list${count === 1 ? "" : "s"}`;
