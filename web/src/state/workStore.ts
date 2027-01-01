import { applyChange, keepIdentity } from "../domain/changes.ts";
import {
  countLines,
  findRulesLoss,
  mostlyGone,
  pluralizeLines,
  type RulesLoss,
  type RulesVersion,
} from "../domain/ownRules.ts";
import type { PersistedState, Work } from "../domain/types.ts";
import { createRulesHistory, VERSIONS_KEY } from "./rulesHistory.ts";
import {
  isRecord,
  loadPersistedState,
  parsePersistedState,
  readPersistedState,
  readRawState,
  STATE_KEY,
  savePersistedState,
} from "./storage.ts";
import { watchStorage } from "./storedValue.ts";
import {
  listEndToEnd,
  loadTabRecord,
  readSessionJson,
  readTabRecord,
  saveTabRecord,
  type TabRecord,
  withoutEndToEnd,
  writeSessionJson,
} from "./tabState.ts";

const UNDO_KEY = "agent_prompts_undo_v1";
const MAX_STEPS = 20;
const TYPING_MS = 800;

type Saving =
  | { readonly state: "saved"; readonly at: number | null }
  | { readonly state: "failed"; readonly error: string };

interface StepOptions {
  readonly isQuiet?: boolean;
}

interface UndoOffer {
  readonly id: number;
  readonly label: string;
  readonly isQuiet: boolean;
}

interface WorkSnapshot {
  readonly work: Work;
  readonly undoOffer: UndoOffer | null;
  readonly rulesVersions: readonly RulesVersion[];
  readonly rulesLoss: RulesLoss | null;
  readonly saving: Saving;
  readonly isTabSaved: boolean;
  readonly unreadable: string;
}

type Setter<Key extends keyof Work> = Work[Key] | ((prev: Work[Key]) => Work[Key]);

export interface WorkStore {
  readonly getSnapshot: () => WorkSnapshot;
  readonly subscribe: (listener: () => void) => () => void;
  readonly set: <Key extends keyof Work>(key: Key, next: Setter<Key>) => void;
  readonly step: (label: string, run: () => void, options?: StepOptions) => boolean;
  readonly undo: () => string | null;
  readonly dismissUndo: () => void;
  readonly settleRules: () => void;
  readonly retrySave: () => void;
  readonly connect: () => () => void;
  readonly endedEndToEnd: readonly string[];
}

interface PendingWrite {
  readonly key: keyof PersistedState;
  readonly next: (prev: never) => unknown;
}

interface UndoStep extends UndoOffer {
  readonly before: Partial<Work>;
  readonly after: Partial<Work>;
}

function readPart(raw: Readonly<Record<string, unknown>>): Partial<Work> {
  const saved = readPersistedState(raw);
  const work: Work = { ...saved, ...readTabRecord(raw, saved) };
  const keys = (Object.keys(work) as (keyof Work)[]).filter((key) => Object.hasOwn(raw, key));
  return withoutEndToEnd(pick(work, keys));
}

function readStep(raw: unknown): readonly UndoStep[] {
  if (!isRecord(raw)) return [];
  const { id, label, isQuiet, before, after } = raw;
  if (typeof id !== "number" || typeof label !== "string") return [];
  if (!isRecord(before) || !isRecord(after)) return [];
  return [
    { id, label, isQuiet: isQuiet === true, before: readPart(before), after: readPart(after) },
  ];
}

function readSteps(): { readonly steps: readonly UndoStep[]; readonly offered: boolean } {
  const raw = readSessionJson(UNDO_KEY);
  if (!isRecord(raw) || !Array.isArray(raw.steps)) return { steps: [], offered: false };
  return { steps: raw.steps.flatMap(readStep), offered: raw.offered === true };
}

const changedKeys = (before: Work, after: Work): (keyof Work)[] =>
  (Object.keys(after) as (keyof Work)[]).filter((key) => before[key] !== after[key]);

function pick(work: Work, keys: readonly (keyof Work)[]): Partial<Work> {
  return Object.fromEntries(keys.map((key) => [key, work[key]]));
}

const describeRulesLoss = (before: string): string =>
  `Removed most of your rules (${pluralizeLines(countLines(before))} before)`;

export function createWorkStore(): WorkStore {
  let unreadable = "";
  let stored: PersistedState = loadPersistedState((message) => {
    unreadable = message;
  });
  let raw = unreadable ? "" : readRawState();
  let pending: readonly PendingWrite[] = [];
  const loadedTab = loadTabRecord(stored);
  let tab: TabRecord = withoutEndToEnd(loadedTab);
  let savedTab = tab;
  let isTabRefused = false;
  let { steps, offered } = readSteps();
  let lastStepId = steps.at(-1)?.id ?? 0;
  let keptSteps = steps;
  let savedAt: number | null = null;
  let failure = "";
  let work: Work = { ...stored, ...tab };
  let running = false;
  const rules = createRulesHistory(work.temporaryRules);
  let typedAt = 0;
  let refreshTimer: ReturnType<typeof setTimeout> | null = null;
  const listeners = new Set<() => void>();
  let snapshot = createSnapshot();

  function replay(): PersistedState {
    const values: Record<string, unknown> = { ...stored };
    for (const { key, next } of pending) values[key] = next(values[key] as never);
    return keepIdentity(stored, values as unknown as PersistedState);
  }

  function readSaving(): Saving {
    return pending.length > 0 && failure
      ? { state: "failed", error: failure }
      : { state: "saved", at: savedAt };
  }

  function isTabSaved(): boolean {
    return !isTabRefused || keepIdentity(savedTab, tab) === savedTab;
  }

  function compose(): Work {
    return keepIdentity(work, { ...replay(), ...tab });
  }

  function createSnapshot(): WorkSnapshot {
    const last = offered ? steps.at(-1) : undefined;
    return {
      work,
      undoOffer: last ? { id: last.id, label: last.label, isQuiet: last.isQuiet } : null,
      rulesVersions: rules.getVersions().filter((version) => version.text !== work.temporaryRules),
      rulesLoss: findRulesLoss(rules.getVersions(), work.temporaryRules),
      saving: readSaving(),
      isTabSaved: isTabSaved(),
      unreadable,
    };
  }

  function emit(): void {
    snapshot = createSnapshot();
    for (const listener of listeners) listener();
  }

  function pull(): void {
    const latest = readRawState();
    if (!latest || latest === raw) return;
    try {
      stored = keepIdentity(stored, parsePersistedState(latest));
    } catch {
      return;
    }
    raw = latest;
    unreadable = "";
  }

  function writeKeptSteps(): boolean {
    return writeSessionJson(UNDO_KEY, { steps: keptSteps, offered });
  }

  function saveSteps(): void {
    keptSteps = steps;
    while (!writeKeptSteps() && keptSteps.length > 0) keptSteps = keptSteps.slice(1);
  }

  function saveTab(): void {
    isTabRefused = !saveTabRecord(tab);
    while (isTabRefused && keptSteps.length > 0) {
      keptSteps = keptSteps.slice(1);
      writeKeptSteps();
      isTabRefused = !saveTabRecord(tab);
    }
    if (!isTabRefused) savedTab = tab;
  }

  function save(): void {
    if (pending.length === 0) return;
    if (unreadable && pending.every(({ key }) => key === "selectedSlug")) return;
    const next = replay();
    if (next !== stored) {
      let result = savePersistedState(next);
      while (!result.ok && rules.makeRoom()) result = savePersistedState(next);
      if (!result.ok) {
        failure = result.error;
        return;
      }
      stored = next;
      raw = readRawState();
      unreadable = "";
      savedAt = Date.now();
    }
    pending = [];
    failure = "";
  }

  function pushStep(
    label: string,
    before: Partial<Work>,
    after: Partial<Work>,
    { isQuiet = false }: StepOptions = {},
  ): void {
    lastStepId += 1;
    steps = [...steps, { id: lastStepId, label, isQuiet, before, after }].slice(-MAX_STEPS);
    offered = true;
    saveSteps();
  }

  function noteRulesEdit(before: string, after: string, isStep: boolean): void {
    if (isStep) {
      rules.keep(before);
      rules.restart(after);
    } else {
      typedAt = Date.now();
      const lost = rules.noteEdit(before, after);
      if (lost !== null) {
        pushStep(describeRulesLoss(lost), { temporaryRules: lost }, { temporaryRules: after });
      }
    }
    if (!rules.has(after)) return;
    rules.settle();
    if (!isStep) dropStepsBackTo(after);
  }

  function dropStepsBackTo(text: string): void {
    const open = steps.filter(
      ({ before }) => before.temporaryRules !== text || Object.keys(before).length > 1,
    );
    if (open.length === steps.length) return;
    steps = open;
    offered = false;
    saveSteps();
  }

  function run(change: () => void, isStep: boolean): void {
    if (running) {
      change();
      return;
    }
    const shownRules = work.temporaryRules;
    const knownRules = stored.temporaryRules;
    pull();
    const otherRules = stored.temporaryRules;
    work = compose();
    const tabBefore = tab;
    running = true;
    try {
      change();
    } finally {
      running = false;
    }
    const newRules = work.temporaryRules;
    if (otherRules !== knownRules) {
      rules.restart(otherRules);
      if (newRules !== otherRules) rules.keep(otherRules);
    }
    if (newRules !== shownRules && newRules !== otherRules) {
      noteRulesEdit(shownRules, newRules, isStep);
    }
    if (tab !== tabBefore || isTabRefused) saveTab();
    save();
    emit();
  }

  function queueWrite(key: keyof PersistedState, next: unknown): void {
    const isUpdate = typeof next === "function";
    const others = isUpdate ? pending : pending.filter((write) => write.key !== key);
    pending = [...others, { key, next: isUpdate ? (next as PendingWrite["next"]) : () => next }];
  }

  const set: WorkStore["set"] = (key, next) => {
    run(() => {
      const value = typeof next === "function" ? next(work[key]) : next;
      if (value === work[key]) return;
      if (key in stored) queueWrite(key as keyof PersistedState, next);
      if (key in tab) tab = { ...tab, [key]: value };
      work = { ...work, [key]: value };
    }, false);
  };

  function step(label: string, change: () => void, options?: StepOptions): boolean {
    if (running) {
      change();
      return true;
    }
    let before = work;
    run(() => {
      before = work;
      change();
    }, true);
    const keys = changedKeys(before, work);
    if (keys.length === 0) return false;
    pushStep(label, pick(before, keys), pick(work, keys), options);
    emit();
    return true;
  }

  function undo(): string | null {
    const last = steps.at(-1);
    if (!last) return null;
    steps = steps.slice(0, -1);
    offered = false;
    saveSteps();
    run(() => {
      for (const key of Object.keys(last.before) as (keyof Work)[]) {
        const revert = (current: unknown) =>
          applyChange<unknown>(last.after[key], last.before[key], current);
        set(key, revert as Setter<typeof key>);
      }
    }, true);
    return last.label;
  }

  function refresh(): void {
    if (refreshTimer !== null) clearTimeout(refreshTimer);
    refreshTimer = null;
    const wait = typedAt + TYPING_MS - Date.now();
    if (wait > 0) {
      refreshTimer = setTimeout(refresh, wait);
      return;
    }
    takeNews();
  }

  function takeNews(): void {
    const before = work.temporaryRules;
    pull();
    rules.refresh();
    work = compose();
    const now = work.temporaryRules;
    if (now !== before) {
      rules.restart(now);
      if (mostlyGone(before, now) && !rules.has(before)) rules.keep(before);
    }
    if (isTabRefused) saveTab();
    save();
    emit();
  }

  function connect(): () => void {
    const onLeave = (event: BeforeUnloadEvent) => {
      if (readSaving().state === "failed" || !isTabSaved()) event.preventDefault();
    };
    saveTab();
    const stopWatching = watchStorage([STATE_KEY, VERSIONS_KEY], refresh);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      if (refreshTimer !== null) clearTimeout(refreshTimer);
      stopWatching();
      window.removeEventListener("beforeunload", onLeave);
    };
  }

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set,
    step,
    undo,
    dismissUndo: () => {
      offered = false;
      saveSteps();
      emit();
    },
    settleRules: () => {
      rules.settle();
      emit();
    },
    retrySave: takeNews,
    connect,
    endedEndToEnd: listEndToEnd(loadedTab),
  };
}
