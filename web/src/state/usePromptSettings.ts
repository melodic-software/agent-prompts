import { useMemo } from "react";

import {
  buildSavedProfile,
  describeSavedProfile,
  EMPTY_PROMPT_SETTINGS,
  EMPTY_SESSION_OVERRIDES,
  pluralizeLists,
} from "../domain/effectiveSettings.ts";
import type {
  Profile,
  PromptItem,
  PromptSettings,
  SessionOverrides,
  VocabDoc,
} from "../domain/types.ts";
import { resolveVocabDocs, resolveVocabSlugs } from "../domain/vocabulary.ts";
import type { useWork } from "./useWork.ts";

interface Options {
  readonly session: Pick<ReturnType<typeof useWork>, "store" | "work">;
  readonly item: PromptItem;
  readonly profile: Profile;
  readonly allVocabs: readonly VocabDoc[];
  readonly onSaveProfile: (profile: Profile) => void;
}

/** What is set for the prompt on the page. Only the attached lists are shared by all prompts. */
export function usePromptSettings(options: Options) {
  const { session, item, profile, allVocabs, onSaveProfile } = options;
  const { store, work } = session;
  const { slug } = item;
  const { promptSettings, attachedVocabs: attachedSlugs, paramValues } = work;

  const sessionOverrides = useMemo<SessionOverrides>(
    () => ({ ...(promptSettings[slug] ?? EMPTY_PROMPT_SETTINGS), vocabs: attachedSlugs }),
    [promptSettings, slug, attachedSlugs],
  );
  const effectiveVocabSlugs = useMemo(
    () => attachedSlugs ?? profile.defaultVocabs ?? [],
    [attachedSlugs, profile.defaultVocabs],
  );
  const attachedVocabs = useMemo(
    () => resolveVocabDocs(allVocabs, effectiveVocabSlugs),
    [allVocabs, effectiveVocabSlugs],
  );

  const patchPrompt = (target: string, patch: Partial<PromptSettings>) =>
    store.set("promptSettings", (prev) => ({
      ...prev,
      [target]: { ...(prev[target] ?? EMPTY_PROMPT_SETTINGS), ...patch },
    }));

  function patchSession({ vocabs, ...settings }: Partial<SessionOverrides>) {
    if (vocabs !== undefined) store.set("attachedVocabs", vocabs);
    if (Object.keys(settings).length > 0) patchPrompt(slug, settings);
  }

  function changeAttachedVocabs(slugs: readonly string[]) {
    const removed = attachedVocabs.filter((doc) => !slugs.includes(doc.slug));
    const [first] = removed;
    if (!first) return patchSession({ vocabs: slugs });
    const what = removed.length === 1 ? `"${first.title}"` : pluralizeLists(removed.length);
    store.step(`Removed ${what} from the prompt`, () => patchSession({ vocabs: slugs }));
  }

  const askBeforeMerging = ({ slug: target, title }: Pick<PromptItem, "slug" | "title">) =>
    store.step(`"${title}" asks before it merges`, () =>
      patchPrompt(target, { deliveryMode: "ask-before-merge" }),
    );

  function setParam(target: string, name: string, value: string) {
    store.set("paramValues", (prev) => ({
      ...prev,
      [target]: { ...(prev[target] ?? {}), [name]: value },
    }));
    if (name === "DELIVERY_MODE") patchPrompt(target, { deliveryMode: null });
  }

  function resetParams(target: string) {
    if (Object.keys(paramValues[target] ?? {}).length === 0) return;
    store.step("Parameters reset", () =>
      store.set("paramValues", ({ [target]: _removed, ...rest }) => rest),
    );
  }

  function resetSession() {
    store.step("Reset to profile defaults", () => {
      store.set("attachedVocabs", null);
      store.set("promptSettings", (prev) => {
        const { [slug]: own, ...others } = prev;
        return own ? others : prev;
      });
      store.set("paramValues", (prev) => {
        const { DELIVERY_MODE: savedMode, ...others } = prev[slug] ?? {};
        return savedMode === undefined ? prev : { ...prev, [slug]: others };
      });
    });
  }

  function saveSessionToProfile() {
    if (profile.optInDeploy) return;
    const saved = buildSavedProfile(item, profile, sessionOverrides, paramValues);
    const defaultVocabs = resolveVocabSlugs(allVocabs, saved.defaultVocabs ?? []);
    const updated: Profile = { ...saved, defaultVocabs };
    store.step(describeSavedProfile(item, updated, paramValues), () => {
      onSaveProfile(updated);
      patchSession({ ...EMPTY_SESSION_OVERRIDES, refPin: sessionOverrides.refPin });
    });
  }

  return {
    sessionOverrides,
    effectiveVocabSlugs,
    attachedVocabs,
    patchSession,
    changeAttachedVocabs,
    askBeforeMerging,
    setParam,
    resetParams,
    resetSession,
    saveSessionToProfile,
  };
}
