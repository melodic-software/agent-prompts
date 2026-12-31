import { PURPOSES } from "../config.ts";
import type { AppRoute } from "../domain/addresses.ts";
import { canBeShared } from "../domain/addresses.ts";
import type { ListsChoice, TermsChoice } from "../domain/copyChoice.ts";
import type { TickedTerms } from "../domain/types.ts";
import type { ListFormat } from "../domain/vocabForm.ts";
import type { App } from "../frame/AppContext.tsx";
import type { CopyAs } from "../frame/CopyAsMenu.tsx";

interface ChosenLists {
  readonly slugs: readonly string[];
  readonly terms?: TickedTerms;
}

export const chooseLists = (
  { slugs, terms }: ChosenLists,
  format: ListFormat = "terms",
): ListsChoice => ({
  kind: "lists",
  slugs,
  format,
  ...(terms ? { terms } : {}),
});

/** The lists that are on, with the terms that are ticked in them. */
export function listsThatAreOn({ lists }: App): ChosenLists {
  const ticked = lists.on.filter((slug) => (lists.ticks[slug] ?? []).length > 0);
  const terms = Object.fromEntries(ticked.map((slug) => [slug, lists.ticks[slug] ?? []]));
  return ticked.length > 0 ? { slugs: lists.on, terms } : { slugs: lists.on };
}

const OTHER_PURPOSES = PURPOSES.purposes.filter(({ id }) => id !== PURPOSES.default);

/** The rare forms of one or more lists. The main Copy takes the terms without explanations, to discuss them. */
export function otherListCopies(
  app: App,
  chosen: ChosenLists,
  route: AppRoute,
  main: ListsChoice | TermsChoice = chooseLists(chosen),
): readonly CopyAs[] {
  return [
    ...OTHER_PURPOSES.map(({ id, label, about }) => ({
      label,
      about,
      request: { ...main, purpose: id },
    })),
    {
      label: "Assignment…",
      about: "For a larger project: the agent keeps a list of work, and you choose how.",
      run: () => app.openWindow({ kind: "assignment", ...chosen }),
    },
    {
      label: "With explanations",
      about: "For terms that the agent may not know, such as your own.",
      request: { ...main, explained: true },
    },
    {
      label: "Only the terms",
      about: "Without words to the agent.",
      request: { ...main, purpose: null },
    },
    {
      label: "Checklist",
      about: "Each term with a box to tick.",
      request: { ...main, format: "checklist" },
    },
    {
      label: "Addresses",
      about: "The agent loads the lists with their explanations; it needs internet.",
      request: chooseLists(chosen, "urls"),
    },
    ...(canBeShared(route)
      ? [
          {
            label: "Link",
            about: "Opens this page with the lists that are on.",
            run: () => app.copyLink(route),
          },
        ]
      : []),
  ];
}
