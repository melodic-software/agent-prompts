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
  readRawState,
  STATE_KEY,
  savePersistedState,
} from "./storage.ts";
import {
  listEndToEnd,
  loadTabRecord,
  readSessionJson,
  saveTabRecord,
  type TabRecord,
  withoutEndToEnd,
  writeSessionJson,
} from "./tabState.ts";

const UNDO_KEY = "agent_prompts_undo_v1";
const MAX_STEPS = 20;
const TYPING_MS = 800;

export type Saving =
  | { readonly state: "saved"; readonly at: number | null }
  | { readonly state: "failed"; readonly error: string };

export interface StepOptions {
  /** The control that was pressed says it itself, so that the page does not say it a second time. */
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
  readonly unreadable: string;
}

type Setter<Key extends keyof Work> = Work[Key] | ((prev: Work[Key]) => Work[Key]);

export interface WorkStore {
  readonly getSnapshot: () => WorkSnapshot;
  readonly subscribe: (listener: () => void) => () => void;
  readonly set: <Key extends keyof Work>(key: Key, next: Setter<Key>) => void;
  /** Runs `run` as one step that Undo takes back as a whole. False when it changed nothing. */
  readonly step: (label: string, run: () => void, options?: StepOptions) => boolean;
  /** Takes the last step back and returns its label. */
  readonly undo: () => string | null;
  readonly dismissUndo: () => void;
  readonly settleRules: () => void;
  readonly retrySave: () => void;
  readonly connect: () => () => void;
  /** The prompts for which a reload ended the permission to merge without asking. */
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

function readSteps(): {
  readonly steps: readonly UndoStep[];
  readonly offered: boolean;
} {
  const raw = readSessionJson(UNDO_KEY);
  if (!isRecord(raw) || !Array.isArray(raw.steps)) return { steps: [], offered: false };
  const steps = (raw.steps as readonly UndoStep[]).map((step) => ({
    ...step,
    before: withoutEndToEnd(step.before),
    after: withoutEndToEnd(step.after),
  }));
  return { steps, offered: raw.offered === true };
}

const changedKeys = (before: Work, after: Work): (keyof Work)[] =>
  (Object.keys(after) as (keyof Work)[]).filter((key) => before[key] !== after[key]);

function pick(work: Work, keys: readonly (keyof Work)[]): Partial<Work> {
  return Object.fromEntries(keys.map((key) => [key, work[key]]));
}

const describeRulesLoss = (before: string): string =>
  `Removed most of your rules (${pluralizeLines(countLines(before))} before)`;

/**
 * The one place for everything the person set up or saved. What is saved is shared by all browser tabs: each write
 * starts from what is stored at that moment and changes only its own part.
 */
export function createWorkStore(): WorkStore {
  let unreadable = "";
  let stored: PersistedState = loadPersistedState((message) => {
    unreadable = message;
  });
  let raw = unreadable ? "" : readRawState();
  let pending: readonly PendingWrite[] = [];
  const loadedTab = loadTabRecord(stored);
  let tab: TabRecord = withoutEndToEnd(loadedTab);
  let { steps, offered } = readSteps();
  let lastStepId = steps.at(-1)?.id ?? 0;
  let saving: Saving = { state: "saved", at: null };
  let work: Work = compose();
  let running = false;
  const rules = createRulesHistory(work.temporaryRules);
  let typedAt = 0;
  let refreshTimer: ReturnType<typeof setTimeout> | null = null;
  const listeners = new Set<() => void>();
  let snapshot = createSnapshot();

  function replay(): PersistedState {
    const values: Record<string, unknown> = { ...stored };
    for (const { key, next } of pending) values[key] = next(values[key] as never);
    const changed = pending.some(({ key }) => values[key] !== stored[key]);
    return changed ? (values as unknown as PersistedState) : stored;
  }

  function compose(): Work {
    return { ...replay(), ...tab };
  }

  function createSnapshot(): WorkSnapshot {
    const last = offered ? steps.at(-1) : undefined;
    return {
      work,
      undoOffer: last ? { id: last.id, label: last.label, isQuiet: last.isQuiet } : null,
      rulesVersions: rules.getVersions().filter((version) => version.text !== work.temporaryRules),
      rulesLoss: findRulesLoss(rules.getVersions(), work.temporaryRules),
      saving,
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

  function saveSteps(): void {
    while (!writeSessionJson(UNDO_KEY, { steps, offered }) && steps.length > 0) {
      steps = steps.slice(1);
    }
  }

  function save(): void {
    if (pending.length === 0) return;
    // Why: opening a link selects a prompt, which must not replace data that could not be read.
    if (unreadable && pending.every(({ key }) => key === "selectedSlug")) return;
    const next = replay();
    if (next === stored) {
      pending = [];
      return;
    }
    let result = savePersistedState(next);
    while (!result.ok && rules.makeRoom()) result = savePersistedState(next);
    if (!result.ok) {
      saving = { state: "failed", error: result.error };
      return;
    }
    stored = next;
    raw = readRawState();
    pending = [];
    unreadable = "";
    saving = { state: "saved", at: Date.now() };
  }

  function pushStep(
    label: string,
    before: Partial<Work>,
    after: Partial<Work>,
    { isQuiet = false }: StepOptions = {},
  ): void {
    // Why: a number is never used again after Undo, so that a new step always shows as new.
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
    if (tab !== tabBefore) saveTabRecord(tab);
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
    // Why: a step inside a step belongs to it, so that one Undo takes back all of it.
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
    const before = work.temporaryRules;
    pull();
    rules.refresh();
    work = compose();
    const now = work.temporaryRules;
    if (now !== before) {
      rules.restart(now);
      // Why: a tab that still runs an older build of this page writes its whole, possibly older, state.
      if (mostlyGone(before, now) && !rules.has(before)) rules.keep(before);
    }
    save();
    emit();
  }

  function connect(): () => void {
    const onStorage = ({ key }: StorageEvent) => {
      if (key === STATE_KEY || key === VERSIONS_KEY) refresh();
    };
    const onLeave = (event: BeforeUnloadEvent) => {
      if (saving.state === "failed") event.preventDefault();
    };
    saveTabRecord(tab);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      if (refreshTimer !== null) clearTimeout(refreshTimer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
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
    retrySave: () => {
      save();
      emit();
    },
    connect,
    endedEndToEnd: listEndToEnd(loadedTab),
  };
}
