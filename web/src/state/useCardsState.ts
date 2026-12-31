import { useCallback, useMemo, useState } from "react";

import {
  composeSessionAddendum,
  pluralizeCards,
  resolveCardSlugs,
  resolveCardStageParam,
} from "../domain/cards.ts";
import { countLines, type RulesVersion } from "../domain/ownRules.ts";
import type { CardsRoute } from "../domain/routing.ts";
import type { Manifest } from "../domain/types.ts";
import type { useWork } from "./useWork.ts";

function useOwnRules({
  store,
  work,
  rulesVersions,
  rulesLoss,
  saving,
}: ReturnType<typeof useWork>) {
  const { temporaryRules: text, ownRulesOn } = work;
  const setIncluded = useCallback((on: boolean) => store.set("ownRulesOn", on), [store]);
  const restore = useCallback(
    ({ text: earlier }: RulesVersion) => {
      store.step("Restored earlier temporary rules", () => store.set("temporaryRules", earlier));
    },
    [store],
  );
  return {
    lines: countLines(text),
    included: ownRulesOn,
    setIncluded,
    versions: rulesVersions,
    restore,
    loss: rulesLoss,
    keepCurrent: store.settleRules,
    saving,
  };
}

export function useCardsState(manifest: Manifest, session: ReturnType<typeof useWork>) {
  const { store, work } = session;
  const { temporaryRules } = work;
  const [stageFilter, setStageFilter] = useState("all");
  const [search, setSearch] = useState("");
  const selectedSlugs = useMemo(
    () => resolveCardSlugs(manifest.cards, work.cardSlugs),
    [manifest.cards, work.cardSlugs],
  );
  const ownRules = useOwnRules(session);

  const setTemporaryRules = useCallback(
    (text: string) => store.set("temporaryRules", text),
    [store],
  );

  const toggleSelect = useCallback(
    (slug: string) =>
      store.set("cardSlugs", (prev) =>
        prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
      ),
    [store],
  );

  const removeCard = useCallback(
    (slug: string) => {
      const title = manifest.cards.find((card) => card.slug === slug)?.title ?? slug;
      store.step(`Removed "${title}"`, () =>
        store.set("cardSlugs", (prev) => prev.filter((item) => item !== slug)),
      );
    },
    [manifest.cards, store],
  );

  const clearSelection = useCallback(() => {
    store.step(`Cleared ${pluralizeCards(selectedSlugs.length)}`, () => {
      store.set("cardSlugs", (prev) => (prev.length > 0 ? [] : prev));
    });
  }, [selectedSlugs, store]);

  const clearFilters = useCallback(() => {
    setSearch("");
    setStageFilter("all");
  }, []);

  const applyCardsRoute = useCallback(
    (route: CardsRoute) => setStageFilter(resolveCardStageParam(route.stage)),
    [],
  );

  const currentCardsRoute = useMemo<CardsRoute>(
    () => ({ kind: "cards", stage: stageFilter, sel: selectedSlugs }),
    [stageFilter, selectedSlugs],
  );

  const addendum = useMemo(
    () =>
      composeSessionAddendum(
        manifest.cards,
        selectedSlugs,
        ownRules.included ? temporaryRules : "",
      ),
    [manifest.cards, selectedSlugs, ownRules.included, temporaryRules],
  );

  return {
    addendum,
    stageFilter,
    setStageFilter,
    search,
    setSearch,
    selectedSlugs,
    toggleSelect,
    removeCard,
    clearSelection,
    clearFilters,
    applyCardsRoute,
    currentCardsRoute,
    temporaryRules,
    setTemporaryRules,
    ownRules,
  };
}
