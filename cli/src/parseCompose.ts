import { CONTEXT_LOADING_MODES, OUTPUT_MODES } from "../../web/src/domain/effectiveSettings.ts";
import { isLifecycleStage, LIFECYCLE_STAGE_SPECS } from "../../web/src/domain/lifecycleStages.ts";
import { DELIVERY_MODES, isDeliveryMode } from "../../web/src/domain/permission.ts";
import type {
  ContextLoading,
  DeliveryMode,
  LifecycleStage,
  OutputMode,
  RefPin,
} from "../../web/src/domain/types.ts";
import { DEFAULT_REF_PIN, FLAGS } from "./constants.ts";
import { usageError } from "./errors.ts";
import {
  consumeOptionValue,
  isContextLoading,
  isHelpFlag,
  isOutputMode,
  parseCommaSlugs,
  parseParamAssignment,
  parseRefPinOption,
  rejectInlineValue,
  type SharedOptionsState,
  splitOptionToken,
  type TokenCursor,
  tryApplySharedOption,
} from "./parseTokens.ts";

export interface ComposeCommand {
  readonly command: "compose";
  readonly slug: string | null;
  readonly mode: OutputMode | null;
  readonly adapter: string | null;
  readonly delivery: DeliveryMode | null;
  readonly context: ContextLoading | null;
  readonly stage: LifecycleStage | null;
  readonly vocabs: readonly string[] | null;
  readonly explained: boolean;
  readonly voiceSte: boolean;
  readonly noWrapper: boolean;
  readonly profileUrl: string | null;
  readonly task: string | null;
  readonly scope: string | null;
  readonly refPin: RefPin;
  readonly params: Readonly<Record<string, string>>;
  readonly json: boolean;
  readonly repoPath: string | null;
}

interface MutableComposeState extends SharedOptionsState {
  mode: OutputMode | null;
  adapter: string | null;
  delivery: DeliveryMode | null;
  context: ContextLoading | null;
  stage: LifecycleStage | null;
  vocabs: string[] | null;
  explained: boolean;
  voiceSte: boolean;
  noWrapper: boolean;
  profileUrl: string | null;
  task: string | null;
  scope: string | null;
  refPin: RefPin | null;
  params: Record<string, string>;
}

function createInitialComposeState(initialShared: SharedOptionsState): MutableComposeState {
  return {
    mode: null,
    adapter: null,
    delivery: null,
    context: null,
    stage: null,
    vocabs: null,
    explained: false,
    voiceSte: false,
    noWrapper: false,
    profileUrl: null,
    task: null,
    scope: null,
    refPin: null,
    params: {},
    json: initialShared.json,
    repoPath: initialShared.repoPath,
  };
}

function applyComposeEnumOption(state: MutableComposeState, flag: string, value: string): boolean {
  if (flag === FLAGS.MODE) {
    if (!isOutputMode(value)) {
      throw usageError(
        `Invalid ${FLAGS.MODE} value "${value}". Expected one of: ${OUTPUT_MODES.join(", ")}.`,
      );
    }
    state.mode = value;
    return true;
  }
  if (flag === FLAGS.DELIVERY) {
    if (!isDeliveryMode(value)) {
      throw usageError(
        `Invalid ${FLAGS.DELIVERY} value "${value}". Expected one of: ${DELIVERY_MODES.join(", ")}.`,
      );
    }
    state.delivery = value;
    return true;
  }
  if (flag === FLAGS.CONTEXT) {
    if (!isContextLoading(value)) {
      throw usageError(
        `Invalid ${FLAGS.CONTEXT} value "${value}". Expected one of: ${CONTEXT_LOADING_MODES.join(", ")}.`,
      );
    }
    state.context = value;
    return true;
  }
  if (flag === FLAGS.STAGE) {
    if (!isLifecycleStage(value)) {
      const stages = LIFECYCLE_STAGE_SPECS.map((spec) => spec.id).join(", ");
      throw usageError(`Invalid ${FLAGS.STAGE} value "${value}". Expected one of: ${stages}.`);
    }
    state.stage = value;
    return true;
  }
  return false;
}

function applyComposeValueOption(state: MutableComposeState, flag: string, value: string): boolean {
  if (applyComposeEnumOption(state, flag, value)) return true;
  if (flag === FLAGS.ADAPTER) {
    state.adapter = value;
    return true;
  }
  if (flag === FLAGS.VOCAB) {
    state.vocabs = [...(state.vocabs ?? []), ...parseCommaSlugs(value, FLAGS.VOCAB)];
    return true;
  }
  if (flag === FLAGS.PROFILE_URL) {
    state.profileUrl = value;
    return true;
  }
  if (flag === FLAGS.TASK) {
    state.task = value;
    return true;
  }
  if (flag === FLAGS.SCOPE) {
    state.scope = value;
    return true;
  }
  if (flag === FLAGS.REF) {
    state.refPin = parseRefPinOption(value);
    return true;
  }
  if (flag === FLAGS.PARAM) {
    const [key, paramValue] = parseParamAssignment(value);
    state.params[key] = paramValue;
    return true;
  }
  return false;
}

function applyComposeBooleanFlag(
  state: MutableComposeState,
  flag: string,
  inlineValue: string | null,
): boolean {
  if (flag === FLAGS.VOICE_STE) {
    rejectInlineValue(flag, inlineValue);
    state.voiceSte = true;
    return true;
  }
  if (flag === FLAGS.EXPLAINED) {
    rejectInlineValue(flag, inlineValue);
    state.explained = true;
    return true;
  }
  if (flag === FLAGS.NO_WRAPPER) {
    rejectInlineValue(flag, inlineValue);
    state.noWrapper = true;
    return true;
  }
  return false;
}

const COMPOSE_VALUE_FLAGS: ReadonlySet<string> = new Set([
  FLAGS.MODE,
  FLAGS.ADAPTER,
  FLAGS.DELIVERY,
  FLAGS.CONTEXT,
  FLAGS.STAGE,
  FLAGS.VOCAB,
  FLAGS.PROFILE_URL,
  FLAGS.TASK,
  FLAGS.SCOPE,
  FLAGS.REF,
  FLAGS.PARAM,
]);

function applyComposeOption(
  state: MutableComposeState,
  cursor: TokenCursor,
  flag: string,
  inlineValue: string | null,
): void {
  if (tryApplySharedOption(state, cursor, flag, inlineValue)) return;
  if (applyComposeBooleanFlag(state, flag, inlineValue)) return;
  if (!COMPOSE_VALUE_FLAGS.has(flag)) {
    throw usageError(`Unknown option "${flag}" for compose.`);
  }
  const value = consumeOptionValue(cursor, flag, inlineValue);
  applyComposeValueOption(state, flag, value);
}

function rejectOptionsWithoutEffect(state: MutableComposeState): void {
  const { mode, explained, vocabs, refPin, profileUrl, stage, noWrapper } = state;
  if (explained && vocabs === null) {
    throw usageError(`${FLAGS.EXPLAINED} explains the lists of ${FLAGS.VOCAB}: name at least one.`);
  }
  if (refPin !== null && mode !== null && mode !== "compact") {
    throw usageError(`${FLAGS.REF} pins addresses: use it with ${FLAGS.MODE} compact.`);
  }
  if (profileUrl !== null && mode === "task-only") {
    throw usageError(
      `${FLAGS.MODE} task-only holds no profile overrides: leave out ${FLAGS.PROFILE_URL}.`,
    );
  }
  if (stage !== null && noWrapper) {
    throw usageError(
      `${FLAGS.STAGE} chooses operating rules, and ${FLAGS.NO_WRAPPER} leaves them out: use one of them.`,
    );
  }
}

export function parseComposeArgs(
  argv: readonly string[],
  initialShared: SharedOptionsState,
): ComposeCommand | { readonly command: "help"; readonly topic: "compose" } {
  const state = createInitialComposeState(initialShared);
  const positionals: string[] = [];
  const cursor: TokenCursor = { argv, index: 0 };

  for (; cursor.index < argv.length; cursor.index += 1) {
    const token = argv[cursor.index] ?? "";
    const { flag, inlineValue } = splitOptionToken(token);
    if (isHelpFlag(flag)) return { command: "help", topic: "compose" };
    if (token.startsWith("-")) {
      applyComposeOption(state, cursor, flag, inlineValue);
      continue;
    }
    positionals.push(token);
  }

  if (positionals.length > 1) {
    throw usageError(`Unexpected extra argument "${positionals[1] ?? ""}" for compose.`);
  }
  rejectOptionsWithoutEffect(state);
  return {
    command: "compose",
    slug: positionals[0] ?? null,
    ...state,
    refPin: state.refPin ?? DEFAULT_REF_PIN,
  };
}
