import { type CopyChoice, endSession } from "../domain/copyChoice.ts";
import type { TickedTerms } from "../domain/types.ts";
import type { TermsForm } from "../domain/vocabForm.ts";
import { isRecord, nonEmptyStringArray } from "./storage.ts";
import { createStoredValue, watchStorage } from "./storedValue.ts";
import {
  mapRecord,
  readList,
  readSessionJson,
  readSettings,
  writeSessionJson,
} from "./tabState.ts";

const COPIES_KEY = "agent_prompts_copies_v1";
const TAB_KEY = "agent_prompts_tab_copies_v1";
const MAX_COPIES = 8;

export interface CopyEntry {
  readonly id: string;
  readonly at: number;
  readonly choice: CopyChoice;
}

const text = (value: unknown): string => (typeof value === "string" ? value : "");
const oneOf = <T extends string>(options: readonly T[], value: unknown): T =>
  options.find((option) => option === value) ?? (options[0] as T);

function readTerms(raw: Readonly<Record<string, unknown>>): { readonly terms?: TickedTerms } {
  const terms = mapRecord(raw.terms, nonEmptyStringArray);
  return Object.keys(terms).length > 0 ? { terms } : {};
}

const readForm = ({ explained, purpose }: Readonly<Record<string, unknown>>): TermsForm => ({
  ...(explained === true ? { explained } : {}),
  ...(purpose === null || typeof purpose === "string" ? { purpose } : {}),
});

const READERS: {
  readonly [K in CopyChoice["kind"]]: (
    raw: Readonly<Record<string, unknown>>,
  ) => Omit<Extract<CopyChoice, { kind: K }>, "kind">;
} = {
  prompt: (raw) => ({
    ...readTerms(raw),
    slug: text(raw.slug),
    profileId: text(raw.profileId),
    overridesOn: raw.overridesOn === true,
    settings: readSettings(raw.settings),
    values: mapRecord(raw.values, text),
    lists: readList(raw.lists),
    cards: readList(raw.cards) ?? [],
    ownRules: raw.ownRules === true,
    ...(raw.explained === true ? { explained: true } : {}),
  }),
  extras: (raw) => ({
    ...readTerms(raw),
    ...readForm(raw),
    task: text(raw.task),
    lists: readList(raw.lists) ?? [],
    cards: readList(raw.cards) ?? [],
    ownRules: raw.ownRules === true,
  }),
  lists: (raw) => ({
    ...readTerms(raw),
    ...readForm(raw),
    slugs: nonEmptyStringArray(raw.slugs),
    format: oneOf(["terms", "checklist", "urls"], raw.format),
  }),
  terms: (raw) => ({
    ...readForm(raw),
    slug: text(raw.slug),
    ids: nonEmptyStringArray(raw.ids),
    format: oneOf(["terms", "checklist"], raw.format),
  }),
  stage: (raw) => ({
    ...readForm(raw),
    flowId: text(raw.flowId),
    stage: typeof raw.stage === "number" ? raw.stage : 0,
    modifiers: nonEmptyStringArray(raw.modifiers),
  }),
  assignment: (raw) => ({
    ...readTerms(raw),
    slugs: nonEmptyStringArray(raw.slugs),
    ...(raw.explained === true ? { explained: true } : {}),
    purpose: text(raw.purpose),
    tracker: oneOf(["issue-tracker", "local-json", "chat-checklist"], raw.tracker),
    design: oneOf(["align-brownfield", "challenge-greenfield"], raw.design),
  }),
  document: (raw) => ({ path: text(raw.path) }),
};

function readChoice(value: unknown): CopyChoice | null {
  if (!isRecord(value) || typeof value.kind !== "string" || !Object.hasOwn(READERS, value.kind))
    return null;
  const kind = value.kind as CopyChoice["kind"];
  return { kind, ...READERS[kind](value) } as CopyChoice;
}

function readEntries(raw: unknown): readonly CopyEntry[] {
  return (Array.isArray(raw) ? raw : []).flatMap((entry: unknown) => {
    if (!isRecord(entry)) return [];
    const choice = readChoice(entry.choice);
    const { id, at } = entry;
    return choice && typeof id === "string" && typeof at === "number" ? [{ id, at, choice }] : [];
  });
}

const idsOf = (entries: readonly CopyEntry[]): ReadonlySet<string> =>
  new Set(entries.map(({ id }) => id));
const without = (entries: readonly CopyEntry[], ids: ReadonlySet<string>) =>
  entries.filter(({ id }) => !ids.has(id));

export function createCopyStore() {
  const stored = createStoredValue(COPIES_KEY, readEntries);
  let inTab = new Map<string, CopyChoice>();
  let restorable: { entries: readonly CopyEntry[]; inTab: Map<string, CopyChoice> } | null = null;
  const listeners = new Set<() => void>();
  let snapshot: readonly CopyEntry[] = [];

  for (const [id, raw] of Object.entries(mapRecord(readSessionJson(TAB_KEY), readChoice))) {
    if (raw) inTab.set(id, raw);
  }

  function publish() {
    const entries = stored.get();
    const known = idsOf(entries);
    inTab = new Map([...inTab].filter(([id]) => known.has(id)));
    writeSessionJson(
      TAB_KEY,
      Object.fromEntries([...inTab].map(([id, choice]) => [id, endSession(choice)])),
    );
    snapshot = entries.map((entry) => ({ ...entry, choice: inTab.get(entry.id) ?? entry.choice }));
    for (const listener of listeners) listener();
  }
  publish();

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    connect: () =>
      watchStorage([COPIES_KEY], () => {
        stored.refresh();
        publish();
      }),
    add(choice: CopyChoice, kept: CopyChoice, at: number) {
      const same = JSON.stringify(choice);
      const replaced = stored
        .refresh()
        .filter((entry) => JSON.stringify(inTab.get(entry.id) ?? entry.choice) === same);
      const id = replaced[0]?.id ?? `${at.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      const entry = { id, at, choice: endSession(kept) };
      const gone = idsOf([entry, ...replaced]);
      inTab.set(id, choice);
      stored.change((entries) => [entry, ...without(entries, gone)].slice(0, MAX_COPIES));
      publish();
    },
    clear() {
      const entries = stored.refresh();
      const gone = idsOf(entries);
      restorable = { entries, inTab };
      stored.change((others) => without(others, gone));
      publish();
    },
    restore() {
      if (!restorable) return;
      const { entries: removed, inTab: choices } = restorable;
      restorable = null;
      for (const [id, choice] of choices) inTab.set(id, choice);
      stored.change((entries) =>
        [...entries, ...without(removed, idsOf(entries))].slice(0, MAX_COPIES),
      );
      publish();
    },
  };
}
