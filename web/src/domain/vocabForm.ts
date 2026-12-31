import { type LearningService, PURPOSES } from "../config.ts";
import { findPurpose, writeRequest } from "./purposes.ts";
import type { VocabDoc } from "./types.ts";
import {
  asChecklist,
  buildVocabCompactUrls,
  buildVocabText,
  isRepoVocab,
  withoutExplanations,
} from "./vocabulary.ts";

/** A checklist is for a person or a tracker, so it takes no request to an agent. */
export type ListFormat = "terms" | "checklist" | "urls";

/** What goes along with the terms. Without these, only the terms go, to be discussed. */
export interface TermsForm {
  /** With the explanations of the terms. */
  readonly explained?: boolean;
  /** The id of what the agent should do with the terms. null: the text asks for nothing. */
  readonly purpose?: string | null;
}

/** An agent knows most terms, so their explanations stay out until a person wants them. */
export const inForm = (
  docs: readonly VocabDoc[],
  { explained = false }: TermsForm,
): readonly VocabDoc[] => (explained ? docs : docs.map(withoutExplanations));

/** The request that a purpose stands for. */
export const requestFor = (
  { purpose }: TermsForm,
  learning: LearningService | null = null,
): string => (purpose === null ? "" : writeRequest(findPurpose(purpose).text, learning));

/** The request in a text that holds a task already. */
export const requestBesideTask = (learning: LearningService | null = null): string =>
  writeRequest(PURPOSES.withTask, learning);

interface ListsText extends TermsForm {
  readonly docs: readonly VocabDoc[];
  readonly format: ListFormat;
  readonly rawBase: string;
  readonly learning?: LearningService | null | undefined;
}

/** Lists as a text of their own, in every form that there is. */
export function writeLists({ docs, format, rawBase, learning, ...form }: ListsText): string {
  if (format === "checklist") return buildVocabText(inForm(docs, form).map(asChecklist), "");
  const request = requestFor(form, learning);
  if (format === "terms") return buildVocabText(inForm(docs, form), request);
  const withAddress = docs.map((doc) => (isRepoVocab(doc) ? [doc] : inForm([doc], form)));
  return buildVocabCompactUrls(withAddress.flat(), rawBase, request);
}

/** What a person reads about the form: "as a checklist", "to discuss", "with explanations". */
export function describeForm(form: TermsForm, format: ListFormat = "terms"): readonly string[] {
  const { explained, purpose } = form;
  return [
    ...(format === "checklist" ? ["as a checklist"] : []),
    ...(format === "urls" ? ["as addresses"] : []),
    ...(purpose === null || format === "checklist" ? [] : [findPurpose(purpose).words]),
    ...(explained ? ["with explanations"] : []),
  ];
}

/** The page shows explanations beside the terms, so a copy of only these terms says that it leaves them out. */
export const describeListForm = (
  form: TermsForm,
  format: ListFormat = "terms",
): readonly string[] =>
  form.explained || format === "urls"
    ? describeForm(form, format)
    : [...describeForm(form, format), "without explanations"];
