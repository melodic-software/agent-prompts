import { searchKey, searchWords } from "./filter.ts";
import { type MarkdownNode, parseMarkdown } from "./markdown.ts";
import { createGeneralSessionItem } from "./sources.ts";
import type {
  Manifest,
  PersistedState,
  PromptItem,
  VocabDoc,
  VocabFlow,
  VocabPreset,
} from "./types.ts";
import { parseVocabSections } from "./vocabSections.ts";
import { isSameName } from "./vocabulary.ts";

export const SEARCH_KINDS = [
  "prompt",
  "card",
  "own-rules",
  "rule",
  "vocabulary",
  "preset",
  "flow",
  "guide",
  "profile",
  "setting",
  "section",
] as const;

export type SearchKind = (typeof SEARCH_KINDS)[number];

export interface SearchSection {
  readonly id: string;
  readonly title: string;
}

export interface SearchItem {
  readonly kind: SearchKind;
  readonly id: string;
  readonly name: string;
  readonly context: string;
  readonly own: boolean;
  readonly section: SearchSection | null;
}

export interface SearchBlock {
  readonly text: string;
  readonly section: SearchSection | null;
}

export interface IndexedItem extends SearchItem {
  readonly nameKey: string;
  readonly otherNameKeys: readonly string[];
  readonly blocks: readonly SearchBlock[];
  readonly textKey: string;
}

export type SearchIndex = readonly IndexedItem[];

type OwnItems = Pick<
  PersistedState,
  | "localPrompts"
  | "localVocabs"
  | "customVocabPresets"
  | "temporaryRules"
  | "universalProfile"
  | "customProfiles"
>;

export interface SearchSetting {
  readonly id: string;
  readonly name: string;
  readonly otherNames: readonly string[];
}

interface ItemSource {
  readonly kind: SearchKind;
  readonly id: string;
  readonly name: string;
  readonly context?: string;
  readonly own?: boolean;
  readonly section?: SearchSection;
  readonly otherNames?: readonly string[];
  readonly blocks?: readonly SearchBlock[];
}

const keyOf = (text: string): string => searchKey(searchWords(text));

const plainBlocks = (texts: readonly string[], section: SearchSection | null = null) =>
  texts.filter((text) => text.trim()).map((text): SearchBlock => ({ text, section }));

function indexItem(source: ItemSource): IndexedItem {
  const { kind, id, name, context = "", own = false, section = null } = source;
  const nameKey = keyOf(name);
  const otherNames = plainBlocks(source.otherNames ?? []).filter(
    ({ text }) => keyOf(text) !== nameKey,
  );
  const blocks = [...otherNames, ...(source.blocks ?? []), ...plainBlocks([context])];
  return {
    kind,
    id,
    name,
    context,
    own,
    section,
    nameKey,
    otherNameKeys: otherNames.map(({ text }) => keyOf(text)),
    blocks,
    textKey: [nameKey, ...blocks.map(({ text }) => keyOf(text))].join("\n"),
  };
}

const INLINE_NODES: ReadonlySet<MarkdownNode["type"]> = new Set([
  "text",
  "code",
  "br",
  "em",
  "strong",
  "s",
  "link",
  "anchor",
  "docLink",
]);

function plainText(node: MarkdownNode): string {
  if ("text" in node) return node.text;
  if ("children" in node) return node.children.map(plainText).join("");
  return " ";
}

interface TextUnit {
  readonly text: string;
  readonly heading: { readonly level: number; readonly id: string } | null;
}

function blockUnits(node: MarkdownNode): readonly TextUnit[] {
  if (node.type === "heading") return [{ text: plainText(node), heading: node }];
  if (node.type === "codeBlock") return [{ text: node.text, heading: null }];
  return "children" in node ? textUnits(node.children) : [];
}

function textUnits(nodes: readonly MarkdownNode[]): readonly TextUnit[] {
  const units: TextUnit[] = [];
  let inline = "";
  for (const node of nodes) {
    if (INLINE_NODES.has(node.type)) {
      inline += plainText(node);
      continue;
    }
    units.push({ text: inline, heading: null }, ...blockUnits(node));
    inline = "";
  }
  return [...units, { text: inline, heading: null }];
}

function markdownBlocks(markdown: string, name: string): readonly SearchBlock[] {
  const blocks: SearchBlock[] = [];
  let section: SearchSection | null = null;
  let inContents = false;
  for (const { text: raw, heading } of textUnits(parseMarkdown(markdown))) {
    const text = raw.trim();
    if (heading) {
      inContents = text.toLowerCase() === "contents";
      section = heading.level === 1 ? null : { id: heading.id, title: text };
    }
    const isTitle = heading?.level === 1 && isSameName(text, name);
    if (text && !inContents && !isTitle) blocks.push({ text, section });
  }
  return blocks;
}

function indexPrompt(prompt: PromptItem): IndexedItem {
  const own = Boolean(prompt.isLocal);
  return indexItem({
    kind: "prompt",
    id: prompt.slug,
    name: prompt.title,
    context: prompt.category,
    own,
    otherNames: own || prompt.kind === "general" ? [] : [prompt.slug],
    blocks: [
      ...plainBlocks([
        prompt.summary,
        prompt.params.map((param) => param.name).join(", "),
        prompt.sourceLabel,
      ]),
      ...(own ? markdownBlocks(prompt.promptMd ?? "", prompt.title) : []),
    ],
  });
}

function indexVocabulary(doc: VocabDoc): readonly IndexedItem[] {
  const own = Boolean(doc.isLocal);
  const sections = parseVocabSections(doc.content);
  const terms = sections.flatMap(({ id, title, items }) =>
    plainBlocks([title, ...items.map((item) => item.raw.replaceAll("`", ""))], { id, title }),
  );
  return [
    indexItem({
      kind: "vocabulary",
      id: doc.slug,
      name: doc.title,
      context: doc.domain,
      own,
      otherNames: own ? [] : [doc.slug],
      blocks: [
        ...plainBlocks([doc.summary]),
        ...(sections.length > 0 ? terms : markdownBlocks(doc.content, doc.title)),
        ...plainBlocks([doc.subGroup]),
      ],
    }),
    ...sections.map(({ id, title }) =>
      indexItem({
        kind: "section",
        id: doc.slug,
        name: title,
        context: doc.title,
        own,
        section: { id, title },
      }),
    ),
  ];
}

function indexPreset(
  preset: VocabPreset,
  titleBySlug: ReadonlyMap<string, string>,
  context = "",
): IndexedItem {
  return indexItem({
    kind: "preset",
    id: preset.id,
    name: preset.name,
    context,
    own: Boolean(preset.isCustom),
    blocks: plainBlocks([
      preset.summary,
      preset.slugs.map((slug) => titleBySlug.get(slug) ?? slug).join(", "),
    ]),
  });
}

function indexFlow(flow: VocabFlow): IndexedItem {
  return indexItem({
    kind: "flow",
    id: flow.id,
    name: flow.name,
    blocks: [
      ...plainBlocks([flow.summary]),
      ...flow.stages.flatMap(({ order, name, goal, roles, exitGate }) =>
        plainBlocks([name, goal, roles.join(", "), exitGate], { id: String(order), title: name }),
      ),
    ],
  });
}

const titlesBySlug = (docs: readonly VocabDoc[]): ReadonlyMap<string, string> =>
  new Map(docs.map((doc) => [doc.slug, doc.title]));

export function indexLibrary(manifest: Manifest): SearchIndex {
  const vocabTitles = titlesBySlug(manifest.vocabularies);
  const domainTitles = new Map(manifest.vocabDomains.map((domain) => [domain.slug, domain.title]));
  return [
    ...[createGeneralSessionItem(manifest), ...manifest.prompts].map(indexPrompt),
    ...manifest.cards.map((card) =>
      indexItem({
        kind: "card",
        id: card.slug,
        name: card.title,
        context: card.stage,
        otherNames: [card.slug],
        blocks: [...plainBlocks([card.whenToUse]), ...markdownBlocks(card.content, card.title)],
      }),
    ),
    ...manifest.rulesDocs.map((doc) =>
      indexItem({
        kind: "rule",
        id: doc.id,
        name: doc.title,
        context: doc.group,
        otherNames: [doc.path.slice(doc.path.lastIndexOf("/") + 1).replace(/\.md$/, "")],
        blocks: markdownBlocks(doc.content, doc.title),
      }),
    ),
    ...manifest.vocabularies.flatMap(indexVocabulary),
    ...manifest.vocabPresets.map((preset) =>
      indexPreset(preset, vocabTitles, domainTitles.get(preset.domainSlug ?? "")),
    ),
    ...manifest.vocabFlows.map(indexFlow),
    ...manifest.guides.map((guide) =>
      indexItem({
        kind: "guide",
        id: guide.slug,
        name: guide.title,
        context: guide.category,
        blocks: [...plainBlocks([guide.summary]), ...markdownBlocks(guide.content, guide.title)],
      }),
    ),
  ];
}

type OwnPages = Pick<OwnItems, "localPrompts" | "localVocabs" | "customVocabPresets">;

export function indexOwnPages(own: OwnPages, manifest: Manifest): SearchIndex {
  const vocabTitles = titlesBySlug([...manifest.vocabularies, ...own.localVocabs]);
  return [
    ...own.localPrompts.map(indexPrompt),
    ...own.localVocabs.flatMap(indexVocabulary),
    ...own.customVocabPresets.map((preset) => indexPreset(preset, vocabTitles)),
  ];
}

const OWN_RULES = "Your rules";

export function indexOwnItems(own: OwnItems, manifest: Manifest): SearchIndex {
  return [
    ...indexOwnPages(own, manifest),
    indexItem({
      kind: "own-rules",
      id: "own-rules",
      name: OWN_RULES,
      own: true,
      otherNames: ["my rules", "own rules", "standing rules", "temporary rules"],
      blocks: markdownBlocks(own.temporaryRules, OWN_RULES),
    }),
    ...[own.universalProfile, ...own.customProfiles].map((profile) =>
      indexItem({
        kind: "profile",
        id: profile.id,
        name: profile.name,
        own: true,
        blocks: markdownBlocks(profile.body, profile.name),
      }),
    ),
  ];
}

export function indexSettings(settings: readonly SearchSetting[]): SearchIndex {
  return settings.map(({ id, name, otherNames }) =>
    indexItem({ kind: "setting", id, name, otherNames }),
  );
}
