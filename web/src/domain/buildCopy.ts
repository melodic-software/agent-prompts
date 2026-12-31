import { buildAssembledPrompt, EMPTY_SESSION_OVERRIDES } from "./assemble.ts";
import { composeCombinedCards, composeSessionAddendum } from "./cards.ts";
import {
  type CopyChoice,
  type DocumentChoice,
  type ExtrasChoice,
  isPlaceholder,
  type ListsChoice,
  type PromptChoice,
  type TermsChoice,
} from "./copyChoice.ts";
import { type CopyPart, SETTING_WORDS } from "./copyParts.ts";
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
  VocabDoc,
} from "./types.ts";
import {
  buildSelectedTermsMarkdown,
  formatSectionMarkdown,
  parseVocabSections,
  sortVocabSections,
  type VocabSection,
} from "./vocabSections.ts";
import {
  buildVocabCompactUrls,
  buildVocabDiagnosticPrompt,
  buildVocabInlineSection,
  buildVocabTermSnippet,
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
const titlesOf = (docs: readonly { readonly title: string }[]) => docs.map(({ title }) => title);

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
    sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, ...choice.settings, vocabs: choice.lists },
    paramValues: { [item.slug]: choice.values },
    vocabDocs: resolveVocabDocs(library.vocabs, choice.lists ?? profile.defaultVocabs ?? []),
  });
}

function findChanges(context: PromptContext, choice: PromptChoice, base: AssembledPrompt) {
  const { item } = context;
  const matters = (without: Partial<PromptChoice>) =>
    assembleChoice(context, { ...choice, ...without }).text !== base.text;
  const mattersWithout = (name: keyof PromptSettings) =>
    choice.settings[name] !== EMPTY_PROMPT_SETTINGS[name] &&
    matters({ settings: { ...choice.settings, [name]: EMPTY_PROMPT_SETTINGS[name] } });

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
    getEffectiveParamValue(item, name, effective, { [item.slug]: choice.values });
  const missing = specs.map(({ name }) => name).filter((name) => isPlaceholder(valueFor(name)));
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
  { lists }: PromptChoice,
  { effective }: AssembledPrompt,
): CopyPart[] {
  const ofProfile = resolveVocabDocs(library.vocabs, profile.defaultVocabs ?? []);
  // Why: a copy of the task text alone takes the lists of the profile only when a person attached them.
  const inText = effective.outputMode === "task-only" ? (lists ?? []) : null;
  const docs = inText ?? lists;
  const titles = titlesOf(docs ? resolveVocabDocs(library.vocabs, docs) : ofProfile);
  return titles.length > 0 || ofProfile.length > 0 ? [{ kind: "lists", titles }] : [];
}

function profileParts({ profile }: PromptContext, included: boolean): CopyPart[] {
  const parts: CopyPart[] = [];
  if (!profile.builtin) parts.push({ kind: "profile", name: profile.name });
  if (profile.body.trim() || profile.url.trim()) {
    parts.push({ kind: "overrides", included });
  }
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
      { kind: "cards", titles: titlesOf(composeCombinedCards(cards, choice.cards).ordered) },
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
  const docs = resolveVocabDocs(library.vocabs, choice.lists);
  const { ordered } = composeCombinedCards(cards, choice.cards);
  const parts: CopyPart[] = [{ kind: "prompt", title: null }];
  if (task) parts.push({ kind: "task", text: task });
  if (ordered.length > 0) parts.push({ kind: "cards", titles: titlesOf(ordered) });
  if (docs.length > 0) parts.push({ kind: "lists", titles: titlesOf(docs) });
  const addendum = composeSessionAddendum(
    cards,
    choice.cards,
    choice.ownRules ? library.ownRules : "",
  );
  return {
    text: [task && `## Task\n\n${task}`, buildVocabInlineSection(docs), addendum]
      .filter(Boolean)
      .join(SECTION_BREAK),
    parts: [...parts, ...ownRulesParts(library, choice.ownRules)],
  };
}

function buildLists({ manifest, vocabs }: CopyLibrary, choice: ListsChoice): BuiltCopy {
  const { slugs, format } = choice;
  const docs = resolveVocabDocs(vocabs, slugs);
  const build = {
    terms: buildVocabTermSnippet,
    diagnostic: buildVocabDiagnosticPrompt,
    urls: (chosen: readonly VocabDoc[]) =>
      buildVocabCompactUrls(chosen, rawBaseUrl(manifest, "main")),
  }[format];
  return {
    text: build(docs),
    parts: [
      { kind: "lists", titles: titlesOf(docs) },
      { kind: "list-format", format },
    ],
  };
}

function formatTerms(title: string, sections: readonly VocabSection[], choice: TermsChoice) {
  const { ids, shape, termsOnly } = choice;
  const chosen = new Set(ids);
  if (shape !== "section") {
    const asChecklist = shape === "checklist";
    return buildSelectedTermsMarkdown(title, sections, chosen, { asChecklist, termsOnly });
  }
  const [section] = sections;
  return section ? formatSectionMarkdown(section.title, section.items, termsOnly) : "";
}

function buildTerms({ vocabs }: CopyLibrary, choice: TermsChoice): BuiltCopy {
  const [doc] = resolveVocabDocs(vocabs, [choice.slug]);
  const chosen = new Set(choice.ids);
  const sections = sortVocabSections(parseVocabSections(doc?.content ?? ""), choice.order).filter(
    ({ items }) => items.some(({ id }) => chosen.has(id)),
  );
  const title = doc?.title ?? "";
  const place = sections.length === 1 ? `${title}, ${sections[0]?.title}` : title;
  const count = sections.flatMap(({ items }) => items.filter(({ id }) => chosen.has(id))).length;
  const words = [
    choice.shape === "checklist" && "checklist",
    choice.termsOnly && "terms only",
    choice.order === "alpha" && "A–Z",
  ].filter((word) => word !== false);
  return {
    text: formatTerms(title, sections, choice),
    parts: [
      { kind: "terms", title: place, count },
      ...(words.length > 0 ? [{ kind: "terms-shape", words } as const] : []),
    ],
  };
}

function buildDocument({ manifest }: CopyLibrary, { path }: DocumentChoice): BuiltCopy {
  const doc = [...manifest.rulesDocs, ...manifest.guides].find((entry) => entry.path === path);
  return { text: doc?.content ?? "", parts: [{ kind: "document", title: doc?.title ?? path }] };
}

function exists(library: CopyLibrary, choice: CopyChoice): boolean {
  if (choice.kind === "document") return true;
  if (choice.kind === "terms") return library.vocabs.some(({ slug }) => slug === choice.slug);
  const lists = choice.kind === "lists" ? choice.slugs : (choice.lists ?? []);
  if (resolveVocabDocs(library.vocabs, lists).length < new Set(lists).size) return false;
  if (choice.kind === "lists") return true;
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
    return buildDocument(library, choice);
  };
  const built = build();
  return built.text ? built : null;
}
