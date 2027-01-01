import { useCallback, useMemo } from "react";

import {
  type AppRoute,
  buildShareUrl,
  defaultPagesBaseUrl,
  href,
  isInLibrary,
  switchesInLibrary,
  TAB_STARTS,
} from "../domain/addresses.ts";
import type { PartChange } from "../domain/barParts.ts";
import { pluralizeCards } from "../domain/cards.ts";
import { type CopyRequest, isValueMissing } from "../domain/copyChoice.ts";
import { readableName } from "../domain/copyParts.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import { describeLinkCopy } from "../domain/linkContents.ts";
import { buildDocsByPath } from "../domain/markdown.ts";
import { describePermission, resolvePermission } from "../domain/permission.ts";
import { sameStringList } from "../domain/promptAssemblyRendering.ts";
import type { ParsedAddress } from "../domain/routing.ts";
import { createGeneralSessionItem } from "../domain/sources.ts";
import { planStartOver } from "../domain/startOver.ts";
import type { Manifest, PromptItem, RuleBindAction } from "../domain/types.ts";
import { MERGING_CARDS } from "../taxonomy.ts";
import { buildLocalPromptItem, type OwnPromptInput } from "./backup.ts";
import { findMainCopy } from "./copyKey.ts";
import { useAppShortcuts } from "./useAppShortcuts.ts";
import { useBackup } from "./useBackup.ts";
import { useCardsState } from "./useCardsState.ts";
import { useCopies } from "./useCopies.ts";
import { useDoubleClickGuard } from "./useDoubleClickGuard.ts";
import { useMessages, useStepMessages } from "./useMessages.ts";
import { useArrival, useNavigation } from "./useNavigation.ts";
import { usePrefs } from "./usePrefs.ts";
import { useProfilesState } from "./useProfilesState.ts";
import { usePromptSettings } from "./usePromptSettings.ts";
import { announce, describeStatus } from "./useStatus.ts";
import { useToday } from "./useToday.ts";
import { useLists, useVocabularyState, withSaved } from "./useVocabularyState.ts";
import { useWork } from "./useWork.ts";

const SPOKEN = { isQuiet: false };

function getShareBaseHref(repo: string): string {
  const { origin = "", pathname = "" } = window.location;
  return origin && origin !== "null" ? `${origin}${pathname}` : defaultPagesBaseUrl(repo);
}

function countCardsLeft({ kind }: AppRoute, slugs: readonly string[]): number {
  if (kind === "prompt") return slugs.length;
  return kind === "cards" ? slugs.filter((slug) => MERGING_CARDS.has(slug)).length : 0;
}

export function useAppState(manifest: Manifest) {
  useToday();
  const session = useWork();
  const { store, work, saving, isTabSaved, undoOffer, unreadable } = session;
  const { paramValues, copiedValues, localPrompts } = work;
  const { message, show, say, clear } = useMessages();
  useStepMessages(session, show);
  const prefs = usePrefs(say);

  const profiles = useProfilesState({ session, say });
  const { activeProfile, allProfiles } = profiles;
  const { flowAddons, ...vocab } = useVocabularyState({ manifest, session, say });
  const { allVocabs, localVocabs, customVocabPresets } = vocab;
  const nav = useNavigation({ manifest, localPrompts, localVocabs, customVocabPresets });
  const { route, navigation, place } = nav;
  const { docs: attachedVocabs, lists } = useLists({ session, allVocabs, profile: activeProfile });
  const cards = useCardsState(manifest, session);
  const backup = useBackup({ session, activeProfileId: activeProfile.id, say });

  const generalItem = useMemo(() => createGeneralSessionItem(manifest), [manifest]);
  const allPrompts = useMemo<readonly PromptItem[]>(
    () => [generalItem, ...manifest.prompts, ...localPrompts],
    [generalItem, manifest.prompts, localPrompts],
  );
  const openSlug = route.kind === "prompt" ? route.slug : work.selectedSlug;
  const selectedItem = useMemo(
    () => allPrompts.find((prompt) => prompt.slug === openSlug) ?? generalItem,
    [allPrompts, openSlug, generalItem],
  );
  const docsByPath = useMemo(() => buildDocsByPath(manifest, localVocabs), [manifest, localVocabs]);
  const { clearParam, clearSetting, ...settings } = usePromptSettings({
    session,
    prompts: allPrompts,
    item: selectedItem,
    profile: activeProfile,
    onSaveProfile: profiles.applyProfileUpdate,
  });
  const copies = useCopies({
    manifest,
    session,
    prompts: allPrompts,
    profiles: allProfiles,
    vocabs: allVocabs,
    item: selectedItem,
    profile: activeProfile,
    page: place.visit,
    learning: prefs.learning.isOn ? prefs.learning.service : null,
    say,
    onCopied: clear,
  });

  function switchFromLink({ kind, slugs }: NonNullable<ParsedAddress["switchesOn"]>) {
    const isCards = kind === "cards";
    if (sameStringList(isCards ? cards.selectedSlugs : lists.on, slugs)) return;
    const what = isCards ? pluralizeCards(slugs.length) : pluralizeLists(slugs.length);
    store.step(`The link switched on ${what}`, () =>
      store.set(isCards ? "cardSlugs" : "attachedVocabs", slugs),
    );
  }
  function sayWhatTheReloadEnded() {
    const [first] = store.endedEndToEnd;
    const slug = store.endedEndToEnd.find((ended) => ended === selectedItem.slug) ?? first;
    const item = allPrompts.find((prompt) => prompt.slug === slug);
    if (place.cause !== "load" || !item) return;
    const chosen = work.promptSettings[item.slug]?.deliveryMode ?? null;
    const { deliveryMode } = resolvePermission(item, activeProfile, chosen, paramValues);
    const where = item === selectedItem ? "" : ` for “${item.title}”`;
    say(`After the reload: ${describePermission(deliveryMode)} again${where}`);
  }
  useArrival({
    ...nav,
    valuesToFill: selectedItem.params
      .filter(({ name, default: standard }) => {
        const value = paramValues[selectedItem.slug]?.[name] ?? standard;
        return value === standard || isValueMissing(selectedItem, value);
      })
      .map(({ name }) => name),
    onSwitch: switchFromLink,
    onArrive: () => {
      if (route.kind === "prompt") store.set("selectedSlug", route.slug);
      sayWhatTheReloadEnded();
    },
  });

  const isCopiedValue = (slug: string, name: string): boolean => {
    const value = paramValues[slug]?.[name];
    return Boolean(value?.trim()) && copiedValues[slug]?.[name] === value;
  };

  const undoLastStep = useCallback(() => {
    const label = store.undo();
    if (label) say(`Undone: ${label}`);
  }, [say, store]);
  function dismissUndo() {
    if (message?.stepId === undoOffer?.id) clear();
    store.dismissUndo();
  }

  useDoubleClickGuard();
  useAppShortcuts({
    onCopy: () => {
      const main = findMainCopy();
      if (main) main.click();
      else say("There is nothing to copy here");
    },
    onUndo: undoLastStep,
    onSearch: () => navigation.openWindow({ kind: "search" }),
    slashOpensSearch: prefs.slashOpensSearch,
  });

  function changePart(change: PartChange, request: CopyRequest) {
    const slug = "slug" in request && "from" in request ? request.slug : selectedItem.slug;
    switch (change.kind) {
      case "ask-before-merge":
        return settings.setPermission(slug, "ask-before-merge", SPOKEN);
      case "clear-task":
        return void store.step("Cleared the task", () => clearParam(slug, "TASK_BRIEF"));
      case "reset-value":
        return void store.step(`Set back “${readableName(change.name)}”`, () => {
          clearParam(slug, change.name);
          if (change.name === "SCOPE") clearSetting(slug, "scope");
        });
      case "reset-setting":
        return void store.step("Set back to the profile", () => clearSetting(slug, change.name));
      case "card-off":
        return cards.toggleSelect(change.slug, SPOKEN);
      case "list-off":
        return lists.setOn([change.slug], false, SPOKEN);
      case "rules-off":
      case "rules-on":
        return cards.ownRules.setIncluded(change.kind === "rules-on", SPOKEN);
      case "profile-rules-on":
        return void store.step(
          "Switched on the rules of the profile",
          profiles.includeProfileRules,
        );
      case "focus-value":
        return undefined;
    }
  }

  const freshStart = planStartOver(work, allPrompts);
  function startOver() {
    if (!freshStart) return;
    const { label, cleared } = freshStart;
    store.step(label, () => {
      for (const key of Object.keys(cleared) as (keyof typeof cleared)[]) {
        store.set(key, cleared[key]);
      }
    });
  }

  function copyLink(target: AppRoute, listsToSend: readonly string[] = lists.on) {
    if (!isInLibrary(target, manifest)) {
      say("This page is only in this browser, so it has no link", "warn");
      return;
    }
    const isCards = target.kind === "cards";
    const isPrompt = target.kind === "prompt";
    const takesLists = isPrompt || target.kind.startsWith("vocab-");
    const sent = isCards ? cards.selectedSlugs : takesLists ? listsToSend : [];
    const switches = { slugs: sent, library: manifest };
    const url = buildShareUrl(getShareBaseHref(manifest.repo), target, switches);
    const { parts } = copies.page;
    const has = (kind: string) => isPrompt && parts.some((part) => part.kind === kind);
    const left = describeLinkCopy("Copied the link", {
      cards: countCardsLeft(target, cards.selectedSlugs),
      localLists: isCards ? 0 : sent.length - switchesInLibrary(target, switches).length,
      values: isPrompt && parts.some((part) => part.kind === "values" && part.changed.length > 0),
      settings: has("setting"),
      ownRules: (isPrompt || isCards) && cards.ownRules.included && cards.ownRules.lines > 0,
    });
    void copies.copyText(url, left);
  }

  const pinned = useMemo(() => new Set(work.pinned), [work.pinned]);
  const go = (target: AppRoute, options?: Parameters<typeof navigation.go>[1]) =>
    navigation.go(href(target), options);

  const togglePin = (slug: string) => {
    const title = allPrompts.find((item) => item.slug === slug)?.title ?? slug;
    const isPinned = pinned.has(slug);
    store.step(`${isPinned ? "Unpinned" : "Pinned"} “${title}”`, () =>
      store.set("pinned", (prev) =>
        isPinned ? prev.filter((item) => item !== slug) : [...prev, slug],
      ),
    );
  };

  function saveLocalPrompt(input: OwnPromptInput): string {
    const { existingSlug, from } = input;
    const source = allPrompts.find(({ slug }) => slug === (existingSlug ?? from)) ?? null;
    const item = buildLocalPromptItem(input, source);
    store.step(`Saved “${item.title}”`, () =>
      store.set("localPrompts", (prev) => withSaved(prev, item)),
    );
    return item.slug;
  }

  function leaveAndDelete(isOpen: boolean, start: AppRoute, remove: () => void) {
    if (isOpen) go(start, { replace: true });
    else navigation.closeWindow();
    navigation.whenClosed(remove);
  }

  function deleteLocalPrompt(slug: string) {
    const title = localPrompts.find((item) => item.slug === slug)?.title ?? slug;
    leaveAndDelete(route.kind === "prompt" && route.slug === slug, TAB_STARTS.prompts, () =>
      store.step(`Deleted “${title}”`, () => {
        store.set("localPrompts", (prev) => prev.filter((item) => item.slug !== slug));
        store.set("pinned", (prev) =>
          prev.includes(slug) ? prev.filter((item) => item !== slug) : prev,
        );
      }),
    );
  }

  function deleteLocalVocab(slug: string) {
    const isOpen = route.kind === "vocab-list" && route.slug === slug;
    leaveAndDelete(isOpen, TAB_STARTS.vocabulary, () => vocab.deleteLocalVocab(slug));
  }

  function deleteCustomPreset(id: string) {
    const isOpen = route.kind === "vocab-preset" && route.presetId === id;
    leaveAndDelete(isOpen, { kind: "vocab-presets" }, () => vocab.deleteCustomPreset(id));
  }

  function applyRuleBindAction(action: RuleBindAction) {
    if (action.type === "use-adapter") {
      store.step(`Coding agent for this prompt: ${action.label}`, () =>
        settings.patchSession({ harness: action.slug }),
      );
      go({ kind: "prompt", slug: selectedItem.slug });
    } else go({ kind: "prompt", slug: action.slug });
  }

  const notice =
    saving.state === "failed" || !isTabSaved
      ? "not-saved"
      : unreadable && !backup.isUnreadableSaved
        ? "unreadable"
        : cards.ownRules.loss
          ? "rules-loss"
          : null;

  return {
    route,
    tab: nav.tab,
    tabHref: nav.tabHref,
    go,
    placeNotice: nav.placeNotice,
    window: place.window,
    openWindow: navigation.openWindow,
    restate: navigation.restate,
    closeWindow: navigation.closeWindow,
    ...prefs,
    ...profiles,
    ...backup,
    ...settings,
    saving,
    retrySave: store.retrySave,
    unreadable,
    notice: notice as "not-saved" | "unreadable" | "rules-loss" | null,
    say,
    announcement: announce(message, copies.status),
    describeStatus: (request: CopyRequest | null) => describeStatus(message, copies, request),
    undoOffer: undoOffer && { ...undoOffer, isNewest: message?.stepId === undoOffer.id },
    undoLastStep,
    dismissUndo,
    canStartOver: freshStart !== null,
    startOver,
    changePart,
    copyLink,
    textPanel: {
      isOpen: work.textPanelOpen,
      setOpen: (isOpen: boolean) => store.set("textPanelOpen", isOpen),
    },
    drafts: {
      values: work.drafts,
      write: (key: string, draft: Readonly<Record<string, unknown>> | null) =>
        store.set("drafts", ({ [key]: _previous, ...others }) =>
          draft ? { ...others, [key]: draft } : others,
        ),
    },
    paramValues,
    isCopiedValue,
    allPrompts,
    selectedItem,
    pinned,
    togglePin,
    saveLocalPrompt,
    deleteLocalPrompt,
    docsByPath,
    cards,
    lists,
    attachedVocabs,
    flowAddons,
    vocab: {
      ...vocab,
      deleteLocalVocab,
      deleteCustomPreset,
      clearTickedTerms: (slug: string) => lists.setTicks(slug, [], SPOKEN),
    },
    copies,
    applyRuleBindAction,
  };
}
