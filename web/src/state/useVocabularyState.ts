import { useMemo } from "react";

import { pluralizeTerms } from "../domain/copyParts.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import type { Manifest, Profile, VocabDoc, VocabPreset } from "../domain/types.ts";
import { parseVocabSections } from "../domain/vocabSections.ts";
import { resolveVocabDocs, resolveVocabSlugs } from "../domain/vocabulary.ts";
import { buildLocalVocabDoc, type OwnListInput } from "./backup.ts";
import type { SayFn } from "./useMessages.ts";
import { withoutDefaultVocab } from "./useProfilesState.ts";
import type { Session } from "./useWork.ts";

const QUIET = { isQuiet: true };

export const withSaved = <T extends { readonly slug: string }>(
  items: readonly T[],
  saved: T,
): readonly T[] =>
  items.some(({ slug }) => slug === saved.slug)
    ? items.map((item) => (item.slug === saved.slug ? saved : item))
    : [...items, saved];

const nameTerms = ({ content }: VocabDoc) =>
  parseVocabSections(content).flatMap(({ title, items }) =>
    items.map(({ id, lead }) => ({ id, name: `${title}: ${lead}` })),
  );

function findTicksAgain(before: VocabDoc, after: VocabDoc, ids: readonly string[]) {
  const ticked = nameTerms(before).filter(({ id }) => ids.includes(id));
  const names = new Set(ticked.map(({ name }) => name));
  return nameTerms(after).flatMap(({ id, name }) => (names.has(name) ? [id] : []));
}

interface ListsOptions {
  readonly session: Session;
  readonly profile: Profile;
  readonly allVocabs: readonly VocabDoc[];
}

interface Options {
  readonly manifest: Manifest;
  readonly session: Session;
  readonly say: SayFn;
}

export function useLists({ session, profile, allVocabs }: ListsOptions) {
  const { store, work } = session;
  const { attachedVocabs: chosen, tickedTerms } = work;
  const { defaultVocabs = [] } = profile;
  const docs = useMemo(
    () => resolveVocabDocs(allVocabs, chosen ?? defaultVocabs),
    [allVocabs, chosen, defaultVocabs],
  );
  const on = useMemo(() => docs.map(({ slug }) => slug), [docs]);

  const nameOf = (slugs: readonly string[]): string =>
    slugs.length === 1
      ? `“${allVocabs.find(({ slug }) => slug === slugs[0])?.title ?? slugs[0]}”`
      : pluralizeLists(slugs.length);

  function setOn(slugs: readonly string[], isOn: boolean, options = QUIET) {
    const asked = resolveVocabSlugs(allVocabs, slugs);
    const changed = asked.filter((slug) => on.includes(slug) !== isOn);
    if (changed.length === 0) return;
    const next = isOn ? [...on, ...changed] : on.filter((slug) => !changed.includes(slug));
    store.step(
      `Switched ${isOn ? "on" : "off"} ${nameOf(changed)}`,
      () => store.set("attachedVocabs", next),
      options,
    );
  }

  function setTicks(slug: string, ids: readonly string[], options = QUIET) {
    const before = tickedTerms[slug] ?? [];
    const added = ids.filter((id) => !before.includes(id)).length;
    const removed = before.filter((id) => !ids.includes(id)).length;
    const act =
      added > 0 ? `Ticked ${pluralizeTerms(added)}` : `Unticked ${pluralizeTerms(removed)}`;
    if (added + removed === 0) return;
    store.step(
      `${act} in ${nameOf([slug])}`,
      () =>
        store.set("tickedTerms", ({ [slug]: _before, ...others }) =>
          ids.length > 0 ? { ...others, [slug]: ids } : others,
        ),
      options,
    );
  }

  return { docs, lists: { on, ticks: tickedTerms, setOn, setTicks } };
}

export function useVocabularyState({ manifest, session, say }: Options) {
  const { store, work } = session;
  const { localVocabs, customVocabPresets: savedPresets, flowModifiers } = work;
  const allVocabs = useMemo(
    () => [...manifest.vocabularies, ...localVocabs],
    [manifest.vocabularies, localVocabs],
  );
  const customVocabPresets = useMemo(
    () =>
      savedPresets
        .map((preset) => ({ ...preset, slugs: resolveVocabSlugs(allVocabs, preset.slugs) }))
        .filter(({ slugs }) => slugs.length > 0),
    [savedPresets, allVocabs],
  );
  const allVocabPresets = useMemo(
    () => [...customVocabPresets, ...manifest.vocabPresets],
    [customVocabPresets, manifest.vocabPresets],
  );

  function toggleFlowModifier(flowId: string, id: string) {
    const before = flowModifiers[flowId] ?? [];
    const isOn = before.includes(id);
    const label = manifest.vocabFlows
      .find((flow) => flow.id === flowId)
      ?.modifiers.find((modifier) => modifier.id === id)?.label;
    store.step(
      `${isOn ? "Removed" : "Added"} the lists for “${label ?? id}”`,
      () =>
        store.set("flowModifiers", (prev) => ({
          ...prev,
          [flowId]: isOn ? before.filter((entry) => entry !== id) : [...before, id],
        })),
      QUIET,
    );
  }

  function saveLocalVocab(input: OwnListInput): string {
    const doc = buildLocalVocabDoc(input);
    const before = localVocabs.find(({ slug }) => slug === doc.slug);
    store.step(`Saved “${doc.title}”`, () => {
      store.set("localVocabs", (prev) => withSaved(prev, doc));
      store.set("tickedTerms", (prev) => {
        const { [doc.slug]: ticked, ...others } = prev;
        if (!before || !ticked) return prev;
        const ids = findTicksAgain(before, doc, ticked);
        return ids.length > 0 ? { ...others, [doc.slug]: ids } : others;
      });
    });
    return doc.slug;
  }

  function deleteLocalVocab(slug: string) {
    const title = localVocabs.find((item) => item.slug === slug)?.title ?? slug;
    const without = (slugs: readonly string[]) =>
      slugs.includes(slug) ? slugs.filter((item) => item !== slug) : slugs;
    const withoutList = (preset: VocabPreset) =>
      preset.slugs.includes(slug) ? { ...preset, slugs: without(preset.slugs) } : preset;
    store.step(`Deleted “${title}”`, () => {
      store.set("localVocabs", (prev) => prev.filter((item) => item.slug !== slug));
      store.set("customVocabPresets", (prev) =>
        prev.map(withoutList).filter(({ slugs }) => slugs.length > 0),
      );
      store.set("universalProfile", (prev) => withoutDefaultVocab(prev, slug));
      store.set("customProfiles", (prev) => prev.map((p) => withoutDefaultVocab(p, slug)));
      store.set("attachedVocabs", (prev) => prev && without(prev));
      store.set("tickedTerms", (prev) => {
        const { [slug]: ticked, ...others } = prev;
        return ticked ? others : prev;
      });
    });
  }

  function saveCustomPreset(name: string, slugs: readonly string[]): string | null {
    const cleanName = name.trim();
    const validSlugs = resolveVocabSlugs(allVocabs, slugs);
    if (!cleanName || validSlugs.length === 0) {
      say("A preset needs a name and at least one list", "warn");
      return null;
    }
    const id = `custom-${Date.now()}`;
    const preset: VocabPreset = {
      id,
      name: cleanName,
      summary: "",
      slugs: validSlugs,
      domainSlug: null,
      isCustom: true,
    };
    store.step(`Saved preset “${cleanName}”`, () =>
      store.set("customVocabPresets", (prev) => [...prev, preset]),
    );
    return id;
  }

  function deleteCustomPreset(id: string) {
    const name = customVocabPresets.find((preset) => preset.id === id)?.name ?? "";
    store.step(`Deleted preset “${name}”`, () =>
      store.set("customVocabPresets", (prev) => prev.filter((preset) => preset.id !== id)),
    );
  }

  return {
    flowAddons: {
      of: (flowId: string): readonly string[] => flowModifiers[flowId] ?? [],
      toggle: toggleFlowModifier,
    },
    allVocabs,
    localVocabs,
    allVocabPresets,
    customVocabPresets,
    saveLocalVocab,
    deleteLocalVocab,
    saveCustomPreset,
    deleteCustomPreset,
  };
}
