import { type BuiltCopy, buildCopy, type CopyLibrary } from "./buildCopy.ts";
import { resolveCardSlugs } from "./cards.ts";
import type {
  CopyChoice,
  CopyRequest,
  CopySettings,
  ExtrasChoice,
  PromptChoice,
} from "./copyChoice.ts";
import type { CopyPart } from "./copyParts.ts";
import { EMPTY_PROMPT_SETTINGS } from "./effectiveSettings.ts";
import { stricterOnPage } from "./permission.ts";
import { rawBaseUrl } from "./sources.ts";
import { resolveVocabSlugs } from "./vocabulary.ts";

export interface ResolvedCopy extends BuiltCopy {
  readonly choice: CopyChoice;
  /** The agent has to fetch files from the web. */
  readonly hasLinksToFetch: boolean;
}

const findProfile = ({ profiles }: CopyLibrary, { activeProfileId }: CopySettings) =>
  profiles.find(({ id }) => id === activeProfileId) ?? profiles.find(({ builtin }) => builtin);

const attachedLists = ({ vocabs }: CopyLibrary, { attachedVocabs }: CopySettings) =>
  attachedVocabs && resolveVocabSlugs(vocabs, attachedVocabs);

function ticksOf({ tickedTerms }: CopySettings, slugs: readonly string[]) {
  const entries = slugs.flatMap((slug) => {
    const ids = tickedTerms[slug] ?? [];
    return ids.length > 0 ? [[slug, ids] as const] : [];
  });
  return entries.length > 0 ? { terms: Object.fromEntries(entries) } : {};
}

const profileLists = (library: CopyLibrary, settings: CopySettings) =>
  resolveVocabSlugs(library.vocabs, findProfile(library, settings)?.defaultVocabs ?? []);

/** The copy that the page of a prompt stands for: everything that is set there. */
export function choosePromptPage(
  library: CopyLibrary,
  settings: CopySettings,
  slug: string,
): PromptChoice {
  const { promptSettings, paramValues, overridesOn, ownRulesOn, cardSlugs } = settings;
  const lists = attachedLists(library, settings);
  return {
    kind: "prompt",
    slug,
    profileId: findProfile(library, settings)?.id ?? "",
    overridesOn,
    settings: promptSettings[slug] ?? EMPTY_PROMPT_SETTINGS,
    values: paramValues[slug] ?? {},
    lists,
    ...ticksOf(settings, lists ?? profileLists(library, settings)),
    cards: resolveCardSlugs(library.manifest.cards, cardSlugs),
    ownRules: ownRulesOn,
  };
}

function choosePromptRow(library: CopyLibrary, settings: CopySettings, slug: string): PromptChoice {
  const page = choosePromptPage(library, settings, slug);
  const item = library.prompts.find((prompt) => prompt.slug === slug);
  const profile = findProfile(library, settings);
  const deliveryMode =
    item && profile
      ? stricterOnPage(item, profile, page.settings.deliveryMode, settings.paramValues)
      : null;
  // Why: what was set or typed for a prompt leaves the page only from the page that shows it. A stricter permission
  // goes along, so that no copy lets the agent do more than its own page says.
  return {
    ...page,
    settings: { ...EMPTY_PROMPT_SETTINGS, deliveryMode },
    values: {},
  };
}

type ExtrasRequest = Extract<CopyRequest, { readonly from: "extras" }>;

function chooseExtras(
  library: CopyLibrary,
  settings: CopySettings,
  { from: _from, take, ...form }: ExtrasRequest,
): ExtrasChoice {
  const { selectedSlug, paramValues, cardSlugs, ownRulesOn } = settings;
  const lists = take.includes("lists")
    ? (attachedLists(library, settings) ?? profileLists(library, settings))
    : [];
  const cards = resolveCardSlugs(library.manifest.cards, cardSlugs);
  const { TASK_BRIEF: task = "" } = paramValues[selectedSlug] ?? {};
  const asksOnlyForRules = take.length === 1;
  return {
    ...form,
    kind: "extras",
    task: take.includes("task") ? task : "",
    lists,
    ...ticksOf(settings, lists),
    cards: take.includes("cards") ? cards : [],
    ownRules: take.includes("own-rules") && (ownRulesOn || asksOnlyForRules),
  };
}

function choose(library: CopyLibrary, settings: CopySettings, request: CopyRequest): CopyChoice {
  if ("kind" in request) return request;
  if (request.from === "extras") return chooseExtras(library, settings, request);
  const chooseFor = request.from === "prompt-page" ? choosePromptPage : choosePromptRow;
  const { outputMode, explained, slug } = request;
  const page = chooseFor(library, settings, slug);
  const choice = explained ? { ...page, explained } : page;
  return outputMode ? { ...choice, settings: { ...choice.settings, outputMode } } : choice;
}

const LEFT_WORDS: Partial<Record<CopyPart["kind"], string>> = {
  task: "task",
  values: "values",
  setting: "settings",
};

function nameWhatStays(
  library: CopyLibrary,
  settings: CopySettings,
  slug: string,
): readonly CopyPart[] {
  const page = buildCopy(library, choosePromptPage(library, settings, slug));
  const left = (page?.parts ?? [])
    .filter((part) => part.kind !== "values" || part.changed.length > 0)
    .map((part) => LEFT_WORDS[part.kind])
    .filter((word): word is string => word !== undefined);
  return left.length > 0 ? [{ kind: "left-on-page", what: [...new Set(left)] }] : [];
}

/** Turns a request into the choice it stands for now, its text and its parts. null: there is nothing to copy. */
export function resolveCopy(
  library: CopyLibrary,
  settings: CopySettings,
  request: CopyRequest,
): ResolvedCopy | null {
  const choice = choose(library, settings, request);
  const built = buildCopy(library, choice);
  if (!built) return null;
  const isRow = "from" in request && request.from === "prompt-list";
  const left = isRow ? nameWhatStays(library, settings, request.slug) : [];
  const { parts } = built;
  const rulesAt = parts.findIndex(({ kind }) => kind === "own-rules");
  const at = rulesAt < 0 ? parts.length : rulesAt;
  return {
    text: built.text,
    choice,
    hasLinksToFetch: built.text.includes(rawBaseUrl(library.manifest, "main").replace(/main$/, "")),
    parts: [...parts.slice(0, at), ...left, ...parts.slice(at)],
  };
}
