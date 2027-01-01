import { useMemo } from "react";

import { resolveCardSlugs } from "../domain/cards.ts";
import { countLines } from "../domain/ownRules.ts";
import type { Manifest } from "../domain/types.ts";
import type { Session } from "./useWork.ts";

const QUIET = { isQuiet: true };

function useOwnRules({ store, work, rulesVersions, rulesLoss, saving }: Session) {
  const { temporaryRules: text, ownRulesOn } = work;
  return {
    lines: countLines(text),
    included: ownRulesOn,
    setIncluded: (on: boolean, options = QUIET) => {
      const label = on ? "Switched on your rules" : "Switched off your rules";
      store.step(label, () => store.set("ownRulesOn", on), options);
    },
    versions: rulesVersions,
    restore: ({ text: earlier }: { readonly text: string }) => {
      store.step("Brought back an earlier text of your rules", () =>
        store.set("temporaryRules", earlier),
      );
    },
    keepOnly: (part: string) => {
      store.step("Kept only the new text of your rules", () => store.set("temporaryRules", part));
      store.settleRules();
    },
    loss: rulesLoss,
    keepCurrent: store.settleRules,
    saving,
  };
}

export function useCardsState(manifest: Manifest, session: Session) {
  const { store, work } = session;
  const selectedSlugs = useMemo(
    () => resolveCardSlugs(manifest.cards, work.cardSlugs),
    [manifest.cards, work.cardSlugs],
  );
  const ownRules = useOwnRules(session);

  function toggleSelect(slug: string, options = QUIET) {
    const title = manifest.cards.find((card) => card.slug === slug)?.title ?? slug;
    const isOn = selectedSlugs.includes(slug);
    store.step(
      `Switched ${isOn ? "off" : "on"} “${title}”`,
      () =>
        store.set("cardSlugs", (prev) =>
          isOn ? prev.filter((item) => item !== slug) : [...prev, slug],
        ),
      options,
    );
  }

  return {
    selectedSlugs,
    toggleSelect,
    temporaryRules: work.temporaryRules,
    setTemporaryRules: (text: string) => store.set("temporaryRules", text),
    ownRules,
  };
}
