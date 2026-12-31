import config from "../../config/look.json" with { type: "json" };
import { manifest } from "../library.ts";
import { CARD_STAGE_ANYTIME, CARD_STAGES_LIFECYCLE } from "../taxonomy.ts";
import { between, freeHue, type Tone, toneOf } from "./hues.ts";
import { type IconName, PATHS } from "./iconPaths.ts";

/** How a place looks: one hue and one icon. All of them stand in web/config/look.json; what is missing there gets a hue by rule. */
export interface Look {
  readonly hue: string;
  readonly icon: IconName;
}
interface Entry {
  readonly hue?: number;
  readonly icon?: string;
  readonly block?: number;
}
type Entries = Readonly<Record<string, Entry>>;

const tones = new Map<string, Tone & { readonly block?: number | undefined }>([
  ["gray", { hue: config.neutral.hue, tint: 0.008, strong: 0.02 }],
]);
const iconOf = (name = config.neutral.icon): IconName =>
  name in PATHS ? (name as IconName) : "circle";

function look(name: string, { hue, icon, block }: Entry): Look {
  if (hue === undefined) return { hue: "gray", icon: iconOf(icon) };
  tones.set(name, { ...toneOf(hue), block });
  return { hue: name, icon: iconOf(icon) };
}
const looks = (prefix: string, entries: Entries): Readonly<Record<string, Look>> =>
  Object.fromEntries(
    Object.entries(entries).map(([name, entry], i) => [name, look(`${prefix}-${i}`, entry)]),
  );
const NONE = look("gray", {});

/** Kinds of things. Their color is always a solid fill: tabs, tiles, the head of the page. */
export const KIND = {
  prompts: look("prompts", config.kinds.prompts),
  cards: look("cards", config.kinds.cards),
  vocabulary: look("vocabulary", config.kinds.vocabulary),
  rules: look("rules", config.kinds.rules),
  own: look("own", config.kinds.own),
  settings: { hue: "gray", icon: "gear" },
} as const satisfies Record<string, Look>;

const FAMILIES = looks("family", config.families);
export const familyLook = (slug: string): Look => ({
  hue: FAMILIES[slug]?.hue ?? "gray",
  icon: "layers",
});

function domainEntries(): Entries {
  const known: Entries = config.domains;
  const all = { ...known };
  for (const domain of manifest.vocabDomains) {
    if (all[domain.slug]) continue;
    const family = manifest.vocabDomains.filter((d) => d.familySlug === domain.familySlug);
    const hue = freeHue(family.flatMap((d) => all[d.slug]?.hue ?? []));
    all[domain.slug] = hue === undefined ? {} : { hue };
  }
  return all;
}
const DOMAINS = looks("domain", domainEntries());
export const domainLook = (slug: string | null | undefined): Look =>
  slug === "local" ? KIND.own : ((slug ? DOMAINS[slug] : undefined) ?? NONE);

const stageName = (stage: string) => stage.replace(/^\d+ /, "");
function stageEntries(): Entries {
  const known: Entries = config.stages;
  const order = [...CARD_STAGES_LIFECYCLE, CARD_STAGE_ANYTIME].map(stageName);
  const all = { ...known };
  order.forEach((name, i) => {
    if (all[name]) return;
    const before = all[order[i - 1] ?? ""]?.hue;
    const after = order.slice(i + 1).flatMap((next) => known[next]?.hue ?? [])[0];
    all[name] = before === undefined || after === undefined ? {} : { hue: between(before, after) };
  });
  return all;
}
const STAGES = looks("stage", stageEntries());
/** "0 Discover" to "5 Deliver", or "Anytime". */
export const cardStageLook = (stage: string): Look => STAGES[stageName(stage)] ?? NONE;
/** The stage at this place in the work, for the stages of a flow, which have names of their own. */
export const stageLook = (order: number): Look => cardStageLook(CARD_STAGES_LIFECYCLE[order] ?? "");

const CATEGORIES: Readonly<Record<string, { readonly domain: string; readonly icon?: string }>> =
  config.categories;
/** A category of prompts has the hue of the domain that it is about. */
export function categoryLook(category: string): Look {
  const entry = CATEGORIES[category];
  if (!entry) return NONE;
  const { hue, icon } = domainLook(entry.domain);
  return { hue, icon: entry.icon ? iconOf(entry.icon) : icon };
}

const TEXTS = looks("text", config.texts);
export const textLook = (group: string): Look => TEXTS[group] ?? NONE;

/** The rules that give each name its hue; styles/hues.css makes the steps of color from them. */
export const hueRules = (): string =>
  [...tones]
    .map(
      ([name, { hue, tint, strong, block }]) =>
        `[data-hue="${name}"]{--h:${hue};--ct:${tint.toFixed(4)};--cs:${strong.toFixed(4)}${block ? `;--bl:${block}` : ""}}`,
    )
    .join("\n");
