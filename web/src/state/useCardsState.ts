import { useCallback, useMemo, useState } from "react";

import {
  composeSessionAddendum,
  resolveCardSlugs,
  resolveCardStageParam,
} from "../domain/cards.ts";
import type { CardsRoute } from "../domain/routing.ts";
import type { Manifest } from "../domain/types.ts";

export function useCardsState(manifest: Manifest, initialTemporaryRules = "") {
  const [temporaryRules, setTemporaryRules] = useState(initialTemporaryRules);
  const [stageFilter, setStageFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedSlugs, setSelectedSlugs] = useState<readonly string[]>([]);

  const toggleSelect = useCallback((slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );
  }, []);

  const clearSelection = useCallback(() => setSelectedSlugs([]), []);

  const clearFilters = useCallback(() => {
    setSearch("");
    setStageFilter("all");
  }, []);

  const applyCardsRoute = useCallback(
    (route: CardsRoute) => {
      setStageFilter(resolveCardStageParam(route.stage));
      setSelectedSlugs(resolveCardSlugs(manifest.cards, route.sel));
    },
    [manifest.cards],
  );

  const currentCardsRoute = useMemo<CardsRoute>(
    () => ({ kind: "cards", stage: stageFilter, sel: selectedSlugs }),
    [stageFilter, selectedSlugs],
  );

  const addendum = useMemo(
    () => composeSessionAddendum(manifest.cards, selectedSlugs, temporaryRules),
    [manifest.cards, selectedSlugs, temporaryRules],
  );

  return {
    addendum,
    stageFilter,
    setStageFilter,
    search,
    setSearch,
    selectedSlugs,
    toggleSelect,
    clearSelection,
    clearFilters,
    applyCardsRoute,
    currentCardsRoute,
    temporaryRules,
    setTemporaryRules,
  };
}
