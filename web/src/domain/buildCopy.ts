import { buildAssembledPrompt, EMPTY_SESSION_OVERRIDES } from "./assemble.ts";
import { composeCombinedCards, composeSessionAddendum } from "./cards.ts";
import type {
  AssignmentChoice,
  CopyChoice,
  DocumentChoice,
  ExtrasChoice,
  ListsChoice,
  PromptChoice,
  StageChoice,
  TermsChoice,
} from "./copyChoice.ts";
import { isValueMissing } from "./copyChoice.ts";
import { type CopyPart, type ListItem, SETTING_WORDS } from "./copyParts.ts";
import { EMPTY_PROMPT_SETTINGS } from "./effectiveSettings.ts";
import { countLines } from "./ownRules.ts";
import { getEffectiveParamValue } from "./promptAssemblyRendering.ts";
import { rawBaseUrl } from "./sources.ts";
import type {
  AssembledPrompt,
  EffectiveSettings,
  Manifest,
  ParamSpec,
  Profile,
  PromptItem,
  PromptSettings,
  TickedTerms,
  VocabDoc,
} from "./types.ts";
import {
  buildOrchestrateBacklogPrompt,
  buildSelectedTermsMarkdown,
  formatSectionMarkdown,
  parseVocabSections,
  type VocabSection,
} from "./vocabSections.ts";
import {
  buildFlowStageBrief,
  buildVocabCompactUrls,
  buildVocabDiagnosticPrompt,
  buildVocabInlineSection,
  buildVocabTermSnippet,
  resolveFlowStageSlugs,
  resolveVocabDocs,
} from "./vocabulary.ts";

/** Everything a copy can be made of, as it is now. */
export interface CopyLibrary {
  readonly manifest: Manifest;
  readonly prompts: readonly PromptItem[];
  readonly profiles: readonly Profile[];
  readonly vocabs: readonly VocabDoc[];
  readonly ownRules: string;
}

/** A copied text and, in the order in which they are named, the parts it holds. */
export interface BuiltCopy {
  readonly text: string;
  readonly parts: readonly CopyPart[];
}

export interface BuiltPromptCopy extends BuiltCopy {
  readonly effective: EffectiveSettings;
}

const SECTION_BREAK = "\n\n---\n\n";
const NOT_A_VALUE = new Set(["DELIVERY_MODE", "HARNESS_OVERLAY", "TASK_BRIEF"]);

const cardItems = ({ manifest }: CopyLibrary, slugs: readonly string[]) =>
  composeCombinedCards(manifest.cards, slugs).ordered.map(({ slug, title }) => ({ slug, title }));

interface ChosenList {
  readonly doc: VocabDoc;
  readonly item: ListItem;
}

function takeTicked(doc: VocabDoc, ticked: readonly string[] = []): ChosenList {
  const { slug, title } = doc;
  const whole = { doc, item: { slug, title, terms: null } };
  if (ticked.length === 0) return whole;
  const chosen = new Set(ticked);
  const sections = parseVocabSections(doc.content);
  const ids = sections.flatMap(({ items }) => items.map(({ id }) => id));
  const terms = ids.filter((id) => chosen.has(id)).length;
  if (terms === 0 || terms === ids.length) return whole;
  const content = buildSelectedTermsMarkdown(title, sections, chosen);
  // Why: the address of the file would lead the agent to the whole list.
  return { doc: { ...doc, content, path: "" }, item: { slug, title, terms } };
}

const chooseLists = (
  { vocabs }: CopyLibrary,
  slugs: readonly string[],
  terms: TickedTerms = {},
): readonly ChosenList[] =>
  resolveVocabDocs(vocabs, slugs).map((doc) => takeTicked(doc, terms[doc.slug]));

const docsOf = (lists: readonly ChosenList[]) => lists.map(({ doc }) => doc);
const itemsOf = (lists: readonly ChosenList[]) => lists.map(({ item }) => item);

function omit<T>(record: Readonly<Record<string, T>>, name: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([key]) => key !== name));
}

function ownRulesParts(library: CopyLibrary, included: boolean): CopyPart[] {
  const lines = countLines(library.ownRules);
  return lines > 0 ? [{ kind: "own-rules", included, lines }] : [];
}

interface PromptContext {
  readonly library: CopyLibrary;
  readonly item: PromptItem;
  readonly profile: Profile;
}

function assembleChoice(context: PromptContext, choice: PromptChoice): AssembledPrompt {
  const { library, item, profile } = context;
  return buildAssembledPrompt({
    manifest: library.manifest,
    item,
    profile,
    overridesOn: choice.overridesOn,
    sessionOverrides: {
      ...EMPTY_SESSION_OVERRIDES,
      ...choice.settings,
      vocabs: choice.lists,
    },
    paramValues: { [item.slug]: choice.values },
    vocabDocs: docsOf(
      chooseLists(library, choice.lists ?? profile.defaultVocabs ?? [], choice.terms),
    ),
  });
}

function findChanges(context: PromptContext, choice: PromptChoice, base: AssembledPrompt) {
  const { item } = context;
  const matters = (without: Partial<PromptChoice>) =>
    assembleChoice(context, { ...choice, ...without }).text !== base.text;
  const mattersWithout = (name: keyof PromptSettings) =>
    choice.settings[name] !== EMPTY_PROMPT_SETTINGS[name] &&
    matters({
      settings: { ...choice.settings, [name]: EMPTY_PROMPT_SETTINGS[name] },
    });

  const specs = item.params.filter(({ name }) => !NOT_A_VALUE.has(name));
  const scopeIsValue = specs.some(({ name }) => name === "SCOPE");
  const isChanged = ({ name }: ParamSpec) =>
    (choice.values[name] !== undefined && matters({ values: omit(choice.values, name) })) ||
    (name === "SCOPE" && mattersWithout("scope"));
  const settings = (Object.keys(SETTING_WORDS) as (keyof PromptSettings)[]).filter(
    (name) => SETTING_WORDS[name] && !(name === "scope" && scopeIsValue) && mattersWithout(name),
  );
  const { TASK_BRIEF: task = "" } = choice.values;
  return {
    overrides: choice.overridesOn && matters({ overridesOn: false }),
    specs,
    changed: specs.filter(isChanged).map(({ name }) => name),
    settings,
    task: task.trim() && matters({ values: omit(choice.values, "TASK_BRIEF") }) ? task : "",
  };
}

function valueParts(
  { item }: PromptContext,
  choice: PromptChoice,
  { effective }: AssembledPrompt,
  { specs, changed, task }: ReturnType<typeof findChanges>,
): CopyPart[] {
  const valueFor = (name: string) =>
    getEffectiveParamValue(item, name, effective, {
      [item.slug]: choice.values,
    });
  const missing = specs
    .map(({ name }) => name)
    .filter((name) => isValueMissing(item, valueFor(name)));
  const parts: CopyPart[] = [];
  if (missing.length > 0) parts.push({ kind: "missing", names: missing });
  const typed = changed.filter((name) => !missing.includes(name));
  const hasValues = item.kind !== "general" && specs.length > 0;
  if (typed.length > 0 || (hasValues && missing.length === 0)) {
    const values = typed.map((name) => ({ name, value: valueFor(name) }));
    parts.push({ kind: "values", changed: values });
  }
  if (task) parts.push({ kind: "task", text: task });
  return parts;
}

function listsPart(
  { library, profile }: PromptContext,
  { lists, terms }: PromptChoice,
  { effective }: AssembledPrompt,
): CopyPart[] {
  const ofProfile = profile.defaultVocabs ?? [];
  // Why: a copy without the operating rules takes the lists of the profile only when a person switched them on.
  const slugs = effective.outputMode === "task-only" ? (lists ?? []) : (lists ?? ofProfile);
  const items = itemsOf(chooseLists(library, slugs, terms));
  const leavesOut = resolveVocabDocs(library.vocabs, ofProfile).length > 0;
  return items.length > 0 || leavesOut ? [{ kind: "lists", items }] : [];
}

function profileParts({ library, profile }: PromptContext, included: boolean): CopyPart[] {
  const parts: CopyPart[] = [];
  if (library.profiles.length > 1) parts.push({ kind: "profile", name: profile.name });
  if (profile.body.trim() || profile.url.trim()) parts.push({ kind: "overrides", included });
  return parts;
}

export function buildPromptCopy(context: PromptContext, choice: PromptChoice): BuiltPromptCopy {
  const { library, item } = context;
  const base = assembleChoice(context, choice);
  const { effective } = base;
  const changes = findChanges(context, choice, base);
  const { cards } = library.manifest;
  const mode = `\`DELIVERY_MODE\`: \`${effective.deliveryMode}\``;
  const addendum = composeSessionAddendum(
    cards,
    choice.cards,
    choice.ownRules ? library.ownRules : "",
  );
  return {
    text: [base.text, addendum].filter(Boolean).join(SECTION_BREAK),
    effective,
    parts: [
      { kind: "prompt", title: item.title },
      {
        kind: "permission",
        mode: base.text.includes(mode) ? effective.deliveryMode : null,
        outputMode: effective.taskOutputMode,
      },
      ...valueParts(context, choice, base, changes),
      { kind: "cards", items: cardItems(library, choice.cards) },
      ...listsPart(context, choice, base),
      ...changes.settings.map(
        (name): CopyPart => ({
          kind: "setting",
          name,
          words: SETTING_WORDS[name]?.(effective) ?? name,
        }),
      ),
      ...profileParts(context, changes.overrides),
      ...ownRulesParts(library, choice.ownRules),
    ],
  };
}

function buildExtras(library: CopyLibrary, choice: ExtrasChoice): BuiltCopy {
  const { cards } = library.manifest;
  const task = choice.task.trim();
  const lists = chooseLists(library, choice.lists, choice.terms);
  const items = cardItems(library, choice.cards);
  const parts: CopyPart[] = [{ kind: "prompt", title: null }];
  if (task) parts.push({ kind: "task", text: task });
  if (items.length > 0) parts.push({ kind: "cards", items });
  if (lists.length > 0) parts.push({ kind: "lists", items: itemsOf(lists) });
  const addendum = composeSessionAddendum(
    cards,
    choice.cards,
    choice.ownRules ? library.ownRules : "",
  );
  return {
    text: [task && `## Task\n\n${task}`, buildVocabInlineSection(docsOf(lists)), addendum]
      .filter(Boolean)
      .join(SECTION_BREAK),
    parts: [...parts, ...ownRulesParts(library, choice.ownRules)],
  };
}

function writeTerms(
  doc: VocabDoc,
  options: { asChecklist?: boolean; termsOnly?: boolean },
): string {
  const sections = parseVocabSections(doc.content);
  const ids = new Set(sections.flatMap(({ items }) => items.map(({ id }) => id)));
  return buildSelectedTermsMarkdown(doc.title, sections, ids, options) || doc.content.trim();
}

function buildLists(library: CopyLibrary, choice: ListsChoice): BuiltCopy {
  const { slugs, format, terms } = choice;
  const lists = chooseLists(library, slugs, terms);
  const docs = docsOf(lists);
  const eachAs = (options: Parameters<typeof writeTerms>[1]) =>
    docs.map((doc) => writeTerms(doc, options)).join("\n\n");
  const build: Record<ListsChoice["format"], () => string> = {
    terms: () => buildVocabTermSnippet(docs),
    plain: () => eachAs({ termsOnly: true }),
    checklist: () => eachAs({ asChecklist: true }),
    diagnostic: () => buildVocabDiagnosticPrompt(docs),
    urls: () => buildVocabCompactUrls(docs, rawBaseUrl(library.manifest, "main")),
  };
  return {
    text: build[format](),
    parts: [
      { kind: "lists", items: itemsOf(lists) },
      { kind: "list-format", format },
    ],
  };
}

function buildAssignment(library: CopyLibrary, choice: AssignmentChoice): BuiltCopy {
  const { slugs, terms, work, tracker, design } = choice;
  const lists = chooseLists(library, slugs, terms);
  const hasTicks = lists.some(({ item }) => item.terms !== null);
  return {
    text: buildOrchestrateBacklogPrompt({
      docs: resolveVocabDocs(library.vocabs, slugs),
      rawBase: rawBaseUrl(library.manifest, "main"),
      trackerMode: tracker,
      executionMode: work,
      posture: design,
      selectedMarkdown: hasTicks
        ? docsOf(lists)
            .map(({ content }) => content.trim())
            .join("\n\n")
        : "",
    }),
    parts: [{ kind: "assignment" }, { kind: "lists", items: itemsOf(lists) }],
  };
}

function buildStage(library: CopyLibrary, choice: StageChoice): BuiltCopy {
  const flow = library.manifest.vocabFlows.find(({ id }) => id === choice.flowId);
  const stage = flow?.stages.find(({ order }) => order === choice.stage);
  if (!flow || !stage) return { text: "", parts: [] };
  const lists = chooseLists(library, resolveFlowStageSlugs(flow, stage, new Set(choice.modifiers)));
  return {
    text: buildFlowStageBrief({
      flowName: flow.name,
      stage,
      docs: docsOf(lists),
    }),
    parts: [
      { kind: "stage", flow: flow.name, stage: stage.name },
      { kind: "lists", items: itemsOf(lists) },
    ],
  };
}

function formatTerms(title: string, sections: readonly VocabSection[], choice: TermsChoice) {
  const { ids, shape, termsOnly } = choice;
  const chosen = new Set(ids);
  if (shape !== "section") {
    const asChecklist = shape === "checklist";
    return buildSelectedTermsMarkdown(title, sections, chosen, {
      asChecklist,
      termsOnly,
    });
  }
  const [section] = sections;
  return section ? formatSectionMarkdown(section.title, section.items, termsOnly) : "";
}

function buildTerms({ vocabs }: CopyLibrary, choice: TermsChoice): BuiltCopy {
  const [doc] = resolveVocabDocs(vocabs, [choice.slug]);
  const chosen = new Set(choice.ids);
  const sections = parseVocabSections(doc?.content ?? "").filter(({ items }) =>
    items.some(({ id }) => chosen.has(id)),
  );
  const title = doc?.title ?? "";
  const place = sections.length === 1 ? `${title}, ${sections[0]?.title}` : title;
  const count = sections.flatMap(({ items }) => items.filter(({ id }) => chosen.has(id))).length;
  const words = [
    ...(choice.shape === "checklist" ? ["as a checklist"] : []),
    choice.termsOnly ? "without explanations" : "with explanations",
  ];
  return {
    text: formatTerms(title, sections, choice),
    parts: [
      { kind: "terms", title: place, count },
      { kind: "terms-shape", words },
    ],
  };
}

function buildDocument({ manifest }: CopyLibrary, { path }: DocumentChoice): BuiltCopy {
  const doc = [...manifest.rulesDocs, ...manifest.guides].find((entry) => entry.path === path);
  return {
    text: doc?.content ?? "",
    parts: [{ kind: "document", title: doc?.title ?? path }],
  };
}

function exists(library: CopyLibrary, choice: CopyChoice): boolean {
  if (choice.kind === "document" || choice.kind === "stage") return true;
  if (choice.kind === "terms") return library.vocabs.some(({ slug }) => slug === choice.slug);
  const lists = "slugs" in choice ? choice.slugs : (choice.lists ?? []);
  if (resolveVocabDocs(library.vocabs, lists).length < new Set(lists).size) return false;
  if ("slugs" in choice) return true;
  const known = new Set(library.manifest.cards.map(({ slug }) => slug));
  return choice.cards.every((slug) => known.has(slug));
}

/** Builds a copy and names its parts. null: there is nothing to copy, or a part of it no longer exists. */
export function buildCopy(library: CopyLibrary, choice: CopyChoice): BuiltCopy | null {
  if (!exists(library, choice)) return null;
  if (choice.kind === "prompt") {
    const item = library.prompts.find(({ slug }) => slug === choice.slug);
    const profile = library.profiles.find(({ id }) => id === choice.profileId);
    return item && profile ? buildPromptCopy({ library, item, profile }, choice) : null;
  }
  const build = () => {
    if (choice.kind === "extras") return buildExtras(library, choice);
    if (choice.kind === "lists") return buildLists(library, choice);
    if (choice.kind === "terms") return buildTerms(library, choice);
    if (choice.kind === "stage") return buildStage(library, choice);
    if (choice.kind === "assignment") return buildAssignment(library, choice);
    return buildDocument(library, choice);
  };
  const built = build();
  return built.text ? built : null;
}
