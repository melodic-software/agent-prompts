import { type CopyChoice, endSession } from "../domain/copyChoice.ts";
import type { TickedTerms } from "../domain/types.ts";
import type { TermsForm } from "../domain/vocabForm.ts";
import { isRecord, nonEmptyStringArray } from "./storage.ts";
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

function readEntries(): readonly CopyEntry[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(COPIES_KEY) ?? "[]");
    return (Array.isArray(raw) ? raw : []).flatMap((entry: unknown) => {
      if (!isRecord(entry)) return [];
      const choice = readChoice(entry.choice);
      const { id, at } = entry;
      return choice && typeof id === "string" && typeof at === "number" ? [{ id, at, choice }] : [];
    });
  } catch {
    return [];
  }
}

function writeEntries(entries: readonly CopyEntry[]): void {
  try {
    localStorage.setItem(COPIES_KEY, JSON.stringify(entries));
  } catch {
    // Why: a full storage must not stop a copy. This tab still knows it.
  }
}

/** The last copies, newest first. The browser keeps what was chosen, never the text and never words for one task. */
export function createCopyStore() {
  let entries = readEntries();
  let inTab = new Map<string, CopyChoice>();
  let restorable: { entries: readonly CopyEntry[]; inTab: Map<string, CopyChoice> } | null = null;
  const listeners = new Set<() => void>();
  let snapshot: readonly CopyEntry[] = [];

  for (const [id, raw] of Object.entries(mapRecord(readSessionJson(TAB_KEY), readChoice))) {
    if (raw) inTab.set(id, raw);
  }

  function refresh(next: readonly CopyEntry[]) {
    entries = next;
    const known = new Set(entries.map(({ id }) => id));
    inTab = new Map([...inTab].filter(([id]) => known.has(id)));
    writeSessionJson(
      TAB_KEY,
      Object.fromEntries([...inTab].map(([id, choice]) => [id, endSession(choice)])),
    );
    snapshot = entries.map((entry) => ({ ...entry, choice: inTab.get(entry.id) ?? entry.choice }));
    for (const listener of listeners) listener();
  }
  refresh(entries);

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    connect() {
      const onStorage = ({ key }: StorageEvent) => {
        if (key === null || key === COPIES_KEY) refresh(readEntries());
      };
      window.addEventListener("storage", onStorage);
      return () => window.removeEventListener("storage", onStorage);
    },
    add(choice: CopyChoice, kept: CopyChoice, at: number) {
      const same = JSON.stringify(choice);
      const isSame = (entry: CopyEntry) =>
        JSON.stringify(inTab.get(entry.id) ?? entry.choice) === same;
      const known = readEntries();
      const id =
        known.find(isSame)?.id ?? `${at.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      const others = known.filter((entry) => !isSame(entry));
      const next = [{ id, at, choice: endSession(kept) }, ...others].slice(0, MAX_COPIES);
      inTab.set(id, choice);
      writeEntries(next);
      refresh(next);
    },
    clear() {
      restorable = { entries, inTab };
      writeEntries([]);
      refresh([]);
    },
    restore() {
      if (!restorable) return;
      const kept = readEntries();
      const known = new Set(kept.map(({ id }) => id));
      const next = [...kept, ...restorable.entries.filter(({ id }) => !known.has(id))].slice(
        0,
        MAX_COPIES,
      );
      for (const [id, choice] of restorable.inTab) inTab.set(id, choice);
      restorable = null;
      writeEntries(next);
      refresh(next);
    },
  };
}
