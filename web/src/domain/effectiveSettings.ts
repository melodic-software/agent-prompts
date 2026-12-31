import { describeProfileDelivery, resolvePermission } from "./permission.ts";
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

export const EMPTY_SESSION_OVERRIDES: SessionOverrides = { ...EMPTY_PROMPT_SETTINGS, vocabs: null };

export const OUTPUT_MODES: readonly OutputMode[] = ["compact", "inline", "task-only"];
export const CONTEXT_LOADING_MODES: readonly ContextLoading[] = ["progressive", "exhaustive"];

type ProfileSettings = Omit<
  EffectiveSettings,
  | Exclude<keyof Permission, "deliveryMode">
  | "refPin"
  | "isModifiedFromProfile"
  | "canSaveToProfile"
>;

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
  const { DELIVERY_MODE: _chosenHere, ...otherValues } = paramValues[item.slug] ?? {};
  const byProfile = resolvePermission(item, profile, null, {
    [item.slug]: otherValues,
  });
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
      differsFromDefaults(defaults, resolved, sessionOverrides) ||
      sessionOverrides.refPin !== "main",
    canSaveToProfile:
      (sessionOverrides.deliveryMode ?? profile.deliveryMode) !== profile.deliveryMode ||
      differsFromDefaults(
        defaults,
        { ...resolved, deliveryMode: defaults.deliveryMode },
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
  const message = `Saved defaults to "${saved.name}" (delivery mode: ${describeProfileDelivery(saved.deliveryMode)})`;
  return eff.deliveryMode === saved.deliveryMode
    ? message
    : `${message}; this task uses ${eff.deliveryMode}`;
}

/** What is set for a prompt instead of what the profile says, in words. */
export function describeOverrides(overrides: PromptSettings): readonly string[] {
  const { deliveryMode, outputMode } = overrides;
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
  ].filter((part): part is string => Boolean(part));
}

export const pluralizeLists = (count: number): string =>
  `${count} vocabulary list${count === 1 ? "" : "s"}`;
