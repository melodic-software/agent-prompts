import { useMemo } from "react";

import {
  buildSavedProfile,
  describeOverrides,
  describeSavedProfile,
  EMPTY_PROMPT_SETTINGS,
} from "../domain/effectiveSettings.ts";
import {
  choosePermission,
  describePermission,
  permissionForOutputMode,
} from "../domain/permission.ts";
import type {
  DeliveryMode,
  ParamValuesMap,
  Profile,
  PromptItem,
  PromptSettings,
  SessionOverrides,
} from "../domain/types.ts";
import type { Session } from "./useWork.ts";

const QUIET = { isQuiet: true };

interface Options {
  readonly session: Pick<Session, "store" | "work">;
  readonly prompts: readonly PromptItem[];
  readonly item: PromptItem;
  readonly profile: Profile;
  readonly onSaveProfile: (profile: Profile) => void;
}

function withoutValue(values: ParamValuesMap, slug: string, name: string): ParamValuesMap {
  const { [name]: removed, ...others } = values[slug] ?? {};
  return removed === undefined ? values : { ...values, [slug]: others };
}

/** What is set for the prompt on the page. Only the lists are shared by all prompts. */
export function usePromptSettings(options: Options) {
  const { session, prompts, item, profile, onSaveProfile } = options;
  const { store, work } = session;
  const { slug } = item;
  const { promptSettings, attachedVocabs, paramValues } = work;

  const sessionOverrides = useMemo<SessionOverrides>(
    () => ({
      ...(promptSettings[slug] ?? EMPTY_PROMPT_SETTINGS),
      vocabs: attachedVocabs,
    }),
    [promptSettings, slug, attachedVocabs],
  );

  const patchPrompt = (target: string, patch: Partial<PromptSettings>) =>
    store.set("promptSettings", (prev) => ({
      ...prev,
      [target]: { ...(prev[target] ?? EMPTY_PROMPT_SETTINGS), ...patch },
    }));
  const writeValue = (target: string, name: string, value: string) =>
    store.set("paramValues", (prev) => ({
      ...prev,
      [target]: { ...(prev[target] ?? {}), [name]: value },
    }));

  function patchSession({ vocabs, ...settings }: Partial<SessionOverrides>) {
    const change = () => {
      if (vocabs !== undefined) store.set("attachedVocabs", vocabs);
      if (Object.keys(settings).length > 0) patchPrompt(slug, settings);
    };
    // Why: each letter of a typed scope would be a step.
    const isTyped = Object.keys(settings).every((name) => name === "scope") && vocabs === undefined;
    if (isTyped) return change();
    const [first = "the settings"] = describeOverrides({
      ...EMPTY_PROMPT_SETTINGS,
      ...settings,
    });
    store.step(`Changed for this prompt: ${first}`, change, QUIET);
  }

  function setPermission(target: string, mode: DeliveryMode, stepOptions = QUIET) {
    const prompt = prompts.find((candidate) => candidate.slug === target);
    if (!prompt) return;
    const { deliveryMode, outputMode } = choosePermission(prompt, profile, mode, paramValues);
    store.step(
      `Set to ${describePermission(mode)}`,
      () => {
        if ((promptSettings[target]?.deliveryMode ?? null) !== deliveryMode) {
          patchPrompt(target, { deliveryMode });
        }
        store.set("paramValues", (prev) => withoutValue(prev, target, "DELIVERY_MODE"));
        if (outputMode === null) {
          store.set("paramValues", (prev) => withoutValue(prev, target, "OUTPUT_MODE"));
        } else if (outputMode !== undefined) writeValue(target, "OUTPUT_MODE", outputMode);
      },
      stepOptions,
    );
  }

  function setOutputMode(prompt: PromptItem, value: string) {
    const now = promptSettings[prompt.slug]?.deliveryMode ?? null;
    const deliveryMode = permissionForOutputMode(prompt, profile, value, now);
    writeValue(prompt.slug, "OUTPUT_MODE", value);
    if (deliveryMode !== now) patchPrompt(prompt.slug, { deliveryMode });
  }

  function setParam(target: string, name: string, value: string) {
    const prompt = prompts.find((candidate) => candidate.slug === target);
    const spec = prompt?.params.find((param) => param.name === name);
    const change = () => {
      if (prompt && name === "OUTPUT_MODE") setOutputMode(prompt, value);
      else writeValue(target, name, value);
      if (name === "DELIVERY_MODE") patchPrompt(target, { deliveryMode: null });
    };
    if (!spec || spec.options.length === 0) return change();
    store.step(`Chose ${value}`, change, QUIET);
  }

  function resetSession() {
    store.step("Back to the profile", () => {
      store.set("promptSettings", (prev) => {
        const { [slug]: own, ...others } = prev;
        return own ? others : prev;
      });
      for (const name of ["DELIVERY_MODE", "OUTPUT_MODE"]) {
        store.set("paramValues", (prev) => withoutValue(prev, slug, name));
      }
    });
  }

  function saveSessionToProfile() {
    if (profile.optInDeploy) return;
    const updated = buildSavedProfile(item, profile, sessionOverrides, paramValues);
    store.step(describeSavedProfile(item, updated, paramValues), () => {
      onSaveProfile(updated);
      patchSession({
        ...EMPTY_PROMPT_SETTINGS,
        refPin: sessionOverrides.refPin,
      });
    });
  }

  return {
    sessionOverrides,
    patchSession,
    setPermission,
    setParam,
    clearParam: (target: string, name: string) =>
      store.set("paramValues", (prev) => withoutValue(prev, target, name)),
    clearSetting: (target: string, name: keyof PromptSettings) =>
      patchPrompt(target, { [name]: EMPTY_PROMPT_SETTINGS[name] }),
    resetSession,
    saveSessionToProfile,
  };
}
