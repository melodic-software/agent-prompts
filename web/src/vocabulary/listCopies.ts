import { PURPOSES } from "../config.ts";
import type { AppRoute } from "../domain/addresses.ts";
import { isInLibrary } from "../domain/addresses.ts";
import type { ListsChoice, TermsChoice } from "../domain/copyChoice.ts";
import type { TickedTerms } from "../domain/types.ts";
import type { ListFormat } from "../domain/vocabForm.ts";
import { isRepoVocab, resolveVocabDocs } from "../domain/vocabulary.ts";
import type { App } from "../frame/AppContext.tsx";
import type { CopyAs } from "../frame/CopyAsMenu.tsx";
import { manifest } from "../library.ts";

interface ChosenLists {
  readonly slugs: readonly string[];
  readonly terms?: TickedTerms;
}

export const chooseLists = (
  { slugs, terms }: ChosenLists,
  format: ListFormat = "terms",
): ListsChoice => ({ kind: "lists", slugs, format, ...(terms ? { terms } : {}) });

export function listsThatAreOn({ lists }: App): ChosenLists {
  const ticked = lists.on.filter((slug) => (lists.ticks[slug] ?? []).length > 0);
  const terms = Object.fromEntries(ticked.map((slug) => [slug, lists.ticks[slug] ?? []]));
  return ticked.length > 0 ? { slugs: lists.on, terms } : { slugs: lists.on };
}

const OTHER_PURPOSES = PURPOSES.purposes.filter(({ id }) => id !== PURPOSES.default);

function offerAddresses(slugs: readonly string[], isAllLibrary: boolean): CopyAs {
  const request = chooseLists({ slugs }, "urls");
  return {
    label: "Addresses",
    about: "The agent loads the lists with their explanations; it needs internet.",
    request: isAllLibrary ? request : { ...request, explained: true },
  };
}

export function otherListCopies(
  app: App,
  chosen: ChosenLists,
  route: AppRoute,
  main: ListsChoice | TermsChoice = chooseLists(chosen),
): readonly CopyAs[] {
  const docs = resolveVocabDocs(app.vocab.allVocabs, chosen.slugs);
  const isAllLibrary = docs.every(isRepoVocab);
  const purposes = OTHER_PURPOSES.filter(({ libraryOnly }) => isAllLibrary || !libraryOnly);
  return [
    ...purposes.map(({ id, label, about }) => ({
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
    ...(docs.some(isRepoVocab) ? [offerAddresses(chosen.slugs, isAllLibrary)] : []),
    ...(isInLibrary(route, manifest)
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
