import type { AppRoute } from "../domain/addresses.ts";
import { canBeShared } from "../domain/addresses.ts";
import type { CopyRequest, ListFormat, ListsChoice } from "../domain/copyChoice.ts";
import type { TickedTerms } from "../domain/types.ts";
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

interface OtherForms {
  readonly plain: CopyRequest;
  readonly checklist: CopyRequest;
}

/** The rare forms of one or more lists. The main Copy takes the terms with their explanations. */
export function otherListCopies(
  app: App,
  chosen: ChosenLists,
  route: AppRoute,
  forms: OtherForms = {
    plain: chooseLists(chosen, "plain"),
    checklist: chooseLists(chosen, "checklist"),
  },
): readonly CopyAs[] {
  return [
    {
      label: "Assignment…",
      about: "The agent checks your project against these terms, and plans or does the work.",
      run: () => app.openWindow({ kind: "assignment", ...chosen }),
    },
    {
      label: "Review of the last answer",
      about: "Asks the agent to check its work with these terms.",
      request: chooseLists(chosen, "diagnostic"),
    },
    {
      label: "Terms without explanations",
      about: "Only the names.",
      request: forms.plain,
    },
    {
      label: "Checklist",
      about: "Each term with a box to tick.",
      request: forms.checklist,
    },
    {
      label: "Addresses",
      about: "The agent loads the lists; it needs internet.",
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
