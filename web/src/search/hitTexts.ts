import type { SearchHit } from "../domain/search.ts";
import type { SearchItem, SearchKind } from "../domain/searchIndex.ts";
import { GENERAL_SLUG } from "../domain/sources.ts";
import { parseVocabSections } from "../domain/vocabSections.ts";
import { isSameName, resolveVocabDocs } from "../domain/vocabulary.ts";
import type { App } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";

const PREVIEW_LINES = 40;
const FIRST_HEADING = /^# (.*)\n+/;
const CONTENTS = /^## Contents\n[\s\S]*?(?=^## )/m;

type Things = Pick<App, "allPrompts" | "allProfiles" | "cards" | "vocab">;
type Texts = Readonly<Record<SearchKind, (item: SearchItem, things: Things) => string | undefined>>;

const listOf = ({ vocab }: Things, slug: string) => vocab.allVocabs.find((d) => d.slug === slug);
const presetOf = ({ vocab }: Things, id: string) => vocab.allVocabPresets.find((p) => p.id === id);
const bullets = (lines: readonly string[]) => lines.map((line) => `- ${line}`).join("\n");
const nothing = () => "";

const SUMMARIES: Texts = {
  prompt: ({ id }, { allPrompts }) => allPrompts.find(({ slug }) => slug === id)?.summary,
  card: ({ id }) => manifest.cards.find(({ slug }) => slug === id)?.whenToUse,
  "own-rules": nothing,
  rule: nothing,
  vocabulary: ({ id }, things) => listOf(things, id)?.summary,
  preset: ({ id }, things) => presetOf(things, id)?.summary,
  flow: ({ id }) => manifest.vocabFlows.find((flow) => flow.id === id)?.summary,
  guide: ({ id }) => manifest.guides.find(({ slug }) => slug === id)?.summary,
  profile: nothing,
  setting: nothing,
  section: nothing,
};

const BODIES: Texts = {
  prompt: ({ id }, { allPrompts }) => {
    if (id === GENERAL_SLUG) return manifest.composerStarters.standalone.content;
    const prompt = allPrompts.find(({ slug }) => slug === id);
    return prompt?.promptMd ?? prompt?.verbatimMd ?? "";
  },
  card: ({ id }) => manifest.cards.find(({ slug }) => slug === id)?.content,
  "own-rules": (_, { cards }) => cards.temporaryRules,
  rule: ({ id }) => manifest.rulesDocs.find((doc) => doc.id === id)?.content,
  vocabulary: ({ id }, things) => listOf(things, id)?.content,
  preset: ({ id }, things) =>
    bullets(
      resolveVocabDocs(things.vocab.allVocabs, presetOf(things, id)?.slugs ?? []).map(
        ({ title }) => title,
      ),
    ),
  flow: ({ id }) =>
    manifest.vocabFlows
      .find((flow) => flow.id === id)
      ?.stages.map(({ name, goal }) => `## ${name}\n\n${goal}`)
      .join("\n\n"),
  guide: ({ id }) => manifest.guides.find(({ slug }) => slug === id)?.content,
  profile: ({ id }, { allProfiles }) => allProfiles.find((profile) => profile.id === id)?.body,
  setting: nothing,
  section: ({ id, section }, things) => {
    const sections = parseVocabSections(listOf(things, id)?.content ?? "");
    return bullets(sections.find((s) => s.id === section?.id)?.items.map(({ raw }) => raw) ?? []);
  },
};

export const summaryOf = (item: SearchItem, things: Things): string =>
  SUMMARIES[item.kind](item, things) ?? "";

export function previewOf({ item, passages }: SearchHit, things: Things): string {
  const body = (BODIES[item.kind](item, things) ?? "")
    .replaceAll("\r\n", "\n")
    .replace(FIRST_HEADING, (line, heading: string) =>
      item.own && !isSameName(heading, item.name) ? line : "",
    )
    .replace(CONTENTS, "");
  const lines = body.split("\n");
  const title = passages[0]?.section?.title;
  const at = lines.findIndex((line) => title && /^#+ /.test(line) && isSameName(line, title));
  const start = Math.max(0, at);
  return lines.slice(start, start + PREVIEW_LINES).join("\n");
}
