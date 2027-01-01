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

export type ListFormat = "terms" | "checklist" | "urls";

export interface TermsForm {
  readonly explained?: boolean;
  readonly purpose?: string | null;
}

export const inForm = (
  docs: readonly VocabDoc[],
  { explained = false }: TermsForm,
): readonly VocabDoc[] => (explained ? docs : docs.map(withoutExplanations));

export const requestFor = (
  { purpose }: TermsForm,
  learning: LearningService | null = null,
): string => (purpose === null ? "" : writeRequest(findPurpose(purpose).text, learning));

export const requestBesideTask = (learning: LearningService | null = null): string =>
  writeRequest(PURPOSES.withTask, learning);

interface ListsText extends TermsForm {
  readonly docs: readonly VocabDoc[];
  readonly format: ListFormat;
  readonly rawBase: string;
  readonly learning?: LearningService | null | undefined;
}

export function writeLists({ docs, format, rawBase, learning, ...form }: ListsText): string {
  if (format === "checklist") return buildVocabText(inForm(docs, form).map(asChecklist), "");
  const request = requestFor(form, learning);
  if (format === "terms") return buildVocabText(inForm(docs, form), request);
  const withAddress = docs.map((doc) => (isRepoVocab(doc) ? [doc] : inForm([doc], form)));
  return buildVocabCompactUrls(withAddress.flat(), rawBase, request);
}

export function describeForm(form: TermsForm, format: ListFormat = "terms"): readonly string[] {
  const { explained, purpose } = form;
  return [
    ...(format === "checklist" ? ["as a checklist"] : []),
    ...(format === "urls" ? ["as addresses"] : []),
    ...(purpose === null || format === "checklist" ? [] : [findPurpose(purpose).words]),
    ...(explained ? ["with explanations"] : []),
  ];
}

export const describeListForm = (
  form: TermsForm,
  format: ListFormat = "terms",
): readonly string[] =>
  form.explained || format === "urls"
    ? describeForm(form, format)
    : [...describeForm(form, format), "without explanations"];
