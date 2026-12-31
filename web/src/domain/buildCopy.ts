import type { LearningService } from "../config.ts";
import { buildAssembledPrompt, EMPTY_SESSION_OVERRIDES } from "./assemble.ts";
import { buildAssignmentText } from "./assignment.ts";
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
import { findAssignmentPurpose, writeRequest } from "./purposes.ts";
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
  describeForm,
  inForm,
  requestBesideTask,
  requestFor,
  type TermsForm,
  writeLists,
} from "./vocabForm.ts";
import { buildSelectedTermsMarkdown, parseVocabSections } from "./vocabSections.ts";
import {
  buildFlowStageBrief,
  buildVocabSection,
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
  /** The service that agents name instead of long explanations; null: the search links are off. */
  readonly learning: LearningService | null;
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

const formPart = (words: readonly string[]): CopyPart[] =>
  words.length > 0 ? [{ kind: "form", words }] : [];

// Why: beside a prompt or a task, the lists have no purpose of their own.
const besideTask = ({ explained = false }: TermsForm): TermsForm => ({ explained, purpose: null });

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
    vocabDocs: inForm(
      docsOf(chooseLists(library, choice.lists ?? profile.defaultVocabs ?? [], choice.terms)),
      choice,
    ),
    learning: library.learning,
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
  { lists, terms, explained = false }: PromptChoice,
  { effective }: AssembledPrompt,
): CopyPart[] {
  const ofProfile = profile.defaultVocabs ?? [];
  // Why: a copy without the operating rules takes the lists of the profile only when a person switched them on.
  const slugs = effective.outputMode === "task-only" ? (lists ?? []) : (lists ?? ofProfile);
  const items = itemsOf(chooseLists(library, slugs, terms));
  const leavesOut = resolveVocabDocs(library.vocabs, ofProfile).length > 0;
  if (items.length === 0) return leavesOut ? [{ kind: "lists", items }] : [];
  return [{ kind: "lists", items }, ...formPart(describeForm(besideTask({ explained })))];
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
  const form = task ? besideTask(choice) : choice;
  const lists = chooseLists(library, choice.lists, choice.terms);
  const items = cardItems(library, choice.cards);
  const parts: CopyPart[] = [{ kind: "prompt", title: null }];
  if (task) parts.push({ kind: "task", text: task });
  if (items.length > 0) parts.push({ kind: "cards", items });
  if (lists.length > 0) {
    parts.push({ kind: "lists", items: itemsOf(lists) }, ...formPart(describeForm(form)));
  }
  const addendum = composeSessionAddendum(
    cards,
    choice.cards,
    choice.ownRules ? library.ownRules : "",
  );
  const { learning } = library;
  const request = task ? requestBesideTask(learning) : requestFor(form, learning);
  return {
    text: [
      task && `## Task\n\n${task}`,
      lists.length > 0 && buildVocabSection(inForm(docsOf(lists), form), request),
      addendum,
    ]
      .filter(Boolean)
      .join(SECTION_BREAK),
    parts: [...parts, ...ownRulesParts(library, choice.ownRules)],
  };
}

function buildLists(library: CopyLibrary, choice: ListsChoice): BuiltCopy {
  const lists = chooseLists(library, choice.slugs, choice.terms);
  return {
    text: writeLists({
      ...choice,
      docs: docsOf(lists),
      rawBase: rawBaseUrl(library.manifest, "main"),
      learning: library.learning,
    }),
    parts: [
      { kind: "lists", items: itemsOf(lists) },
      ...formPart(describeForm(choice, choice.format)),
    ],
  };
}

function buildAssignment(library: CopyLibrary, choice: AssignmentChoice): BuiltCopy {
  const { slugs, terms, tracker, design, explained = false } = choice;
  const lists = chooseLists(library, slugs, terms);
  const purpose = findAssignmentPurpose(choice.purpose);
  return {
    text: buildAssignmentText({
      docs: inForm(docsOf(lists), choice),
      rawBase: rawBaseUrl(library.manifest, "main"),
      backlog: purpose.backlog,
      tracker,
      design,
      request: writeRequest("", library.learning),
    }),
    parts: [
      { kind: "assignment" },
      { kind: "lists", items: itemsOf(lists) },
      ...formPart(describeForm({ explained, purpose: purpose.id })),
    ],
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
      docs: inForm(docsOf(lists), choice),
      request: requestFor(choice, library.learning),
    }),
    parts: [
      { kind: "stage", flow: flow.name, stage: stage.name },
      { kind: "lists", items: itemsOf(lists) },
      ...formPart(describeForm(choice)),
    ],
  };
}

function buildTerms({ vocabs, manifest, learning }: CopyLibrary, choice: TermsChoice): BuiltCopy {
  const [doc] = resolveVocabDocs(vocabs, [choice.slug]);
  const chosen = new Set(choice.ids);
  const sections = parseVocabSections(doc?.content ?? "").filter(({ items }) =>
    items.some(({ id }) => chosen.has(id)),
  );
  if (!doc || sections.length === 0) return { text: "", parts: [] };
  const { title } = doc;
  const content = buildSelectedTermsMarkdown(title, sections, chosen);
  const count = sections.flatMap(({ items }) => items.filter(({ id }) => chosen.has(id))).length;
  return {
    text: writeLists({
      ...choice,
      docs: [{ ...doc, content, path: "" }],
      rawBase: rawBaseUrl(manifest, "main"),
      learning,
    }),
    parts: [
      {
        kind: "terms",
        title: sections.length === 1 ? `${title}, ${sections[0]?.title}` : title,
        count,
      },
      ...formPart(describeForm(choice, choice.format)),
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
