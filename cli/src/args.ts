import type { RefPin } from "../../web/src/domain/types.ts";
import type { ListFormat } from "../../web/src/domain/vocabForm.ts";
import {
  COMMAND_NAMES,
  type CommandName,
  DEFAULT_LIST_KIND,
  DEFAULT_REF_PIN,
  DEFAULT_VOCAB_FORMAT,
  DEFAULT_VOCAB_PURPOSE,
  FLAGS,
  LIST_KINDS,
  type ListKind,
  VOCAB_FORMATS,
  VOCAB_PURPOSES,
} from "./constants.ts";
import { usageError } from "./errors.ts";
import { type ComposeCommand, parseComposeArgs } from "./parseCompose.ts";
import {
  consumeOptionValue,
  isCommandName,
  isHelpFlag,
  isListKind,
  isVocabFormat,
  parseCommaSlugs,
  parseRefPinOption,
  rejectInlineValue,
  type SharedOptionsState,
  splitOptionToken,
  type TokenCursor,
  tryApplySharedOption,
} from "./parseTokens.ts";

export type { ComposeCommand };

export interface ListCommand {
  readonly command: "list";
  readonly kind: ListKind;
  readonly json: boolean;
  readonly repoPath: string | null;
}

interface ExportCatalogCommand {
  readonly command: "catalog";
  readonly json: boolean;
  readonly repoPath: string | null;
}

export interface CardCommand {
  readonly command: "card";
  readonly slugs: readonly string[];
  readonly json: boolean;
  readonly repoPath: string | null;
}

export interface VocabCommand {
  readonly command: "vocab";
  readonly slugs: readonly string[];
  readonly format: ListFormat;
  readonly purpose: string;
  readonly explained: boolean;
  readonly refPin: RefPin;
  readonly json: boolean;
  readonly repoPath: string | null;
}

interface HelpCommand {
  readonly command: "help";
  readonly topic: CommandName | null;
}

export type CatalogCommand =
  ListCommand | ExportCatalogCommand | ComposeCommand | CardCommand | VocabCommand;
export type ParsedCommand = CatalogCommand | HelpCommand;

function parseHelpArgs(argv: readonly string[]): HelpCommand {
  if (argv.length === 0) return { command: "help", topic: null };
  if (argv.length > 1) {
    throw usageError(`Unexpected extra argument "${argv[1] ?? ""}" for help.`);
  }
  const topic = argv[0] ?? "";
  if (isHelpFlag(topic)) return { command: "help", topic: null };
  if (!isCommandName(topic)) {
    throw usageError(`Unknown command "${topic}". Expected one of: ${COMMAND_NAMES.join(", ")}.`);
  }
  return { command: "help", topic };
}

function parseListArgs(argv: readonly string[], initialShared: SharedOptionsState): ParsedCommand {
  const shared: SharedOptionsState = { ...initialShared };
  const positionals: string[] = [];
  const cursor: TokenCursor = { argv, index: 0 };

  for (; cursor.index < argv.length; cursor.index += 1) {
    const token = argv[cursor.index] ?? "";
    const { flag, inlineValue } = splitOptionToken(token);
    if (isHelpFlag(flag)) return { command: "help", topic: "list" };
    if (tryApplySharedOption(shared, cursor, flag, inlineValue)) continue;
    if (token.startsWith("-")) throw usageError(`Unknown option "${flag}" for list.`);
    positionals.push(token);
  }

  if (positionals.length > 1) {
    throw usageError(`Unexpected extra argument "${positionals[1] ?? ""}" for list.`);
  }
  const rawKind = positionals[0] ?? DEFAULT_LIST_KIND;
  if (!isListKind(rawKind)) {
    throw usageError(
      `Unknown list target "${rawKind}". Expected one of: ${LIST_KINDS.join(", ")}.`,
    );
  }
  return { command: "list", kind: rawKind, ...shared };
}

function parseCatalogArgs(
  argv: readonly string[],
  initialShared: SharedOptionsState,
): ParsedCommand {
  const shared: SharedOptionsState = { ...initialShared };
  const cursor: TokenCursor = { argv, index: 0 };

  for (; cursor.index < argv.length; cursor.index += 1) {
    const token = argv[cursor.index] ?? "";
    const { flag, inlineValue } = splitOptionToken(token);
    if (isHelpFlag(flag)) return { command: "help", topic: "catalog" };
    if (tryApplySharedOption(shared, cursor, flag, inlineValue)) continue;
    throw usageError(`Unexpected argument "${token}" for catalog.`);
  }
  return { command: "catalog", ...shared };
}

function parseCardArgs(argv: readonly string[], initialShared: SharedOptionsState): ParsedCommand {
  const shared: SharedOptionsState = { ...initialShared };
  const slugs: string[] = [];
  const cursor: TokenCursor = { argv, index: 0 };

  for (; cursor.index < argv.length; cursor.index += 1) {
    const token = argv[cursor.index] ?? "";
    const { flag, inlineValue } = splitOptionToken(token);
    if (isHelpFlag(flag)) return { command: "help", topic: "card" };
    if (tryApplySharedOption(shared, cursor, flag, inlineValue)) continue;
    if (token.startsWith("-")) throw usageError(`Unknown option "${flag}" for card.`);
    slugs.push(...parseCommaSlugs(token, "card"));
  }

  if (slugs.length === 0) throw usageError("Command card requires at least one <slug>.");
  return { command: "card", slugs, ...shared };
}

interface MutableVocabState extends SharedOptionsState {
  format: ListFormat;
  purpose: string | null;
  explained: boolean;
  refPin: RefPin | null;
}

function applyVocabOption(
  state: MutableVocabState,
  cursor: TokenCursor,
  flag: string,
  inlineValue: string | null,
): boolean {
  if (tryApplySharedOption(state, cursor, flag, inlineValue)) return true;
  if (flag === FLAGS.FORMAT) {
    const value = consumeOptionValue(cursor, flag, inlineValue);
    if (!isVocabFormat(value)) {
      throw usageError(
        `Invalid ${FLAGS.FORMAT} value "${value}". Expected one of: ${VOCAB_FORMATS.join(", ")}. ${FLAGS.PURPOSE} says what the agent should do with the terms.`,
      );
    }
    state.format = value;
    return true;
  }
  if (flag === FLAGS.PURPOSE) {
    const value = consumeOptionValue(cursor, flag, inlineValue);
    if (!VOCAB_PURPOSES.includes(value)) {
      throw usageError(
        `Invalid ${FLAGS.PURPOSE} value "${value}". Expected one of: ${VOCAB_PURPOSES.join(", ")}.`,
      );
    }
    state.purpose = value;
    return true;
  }
  if (flag === FLAGS.EXPLAINED) {
    rejectInlineValue(flag, inlineValue);
    state.explained = true;
    return true;
  }
  if (flag === FLAGS.REF) {
    state.refPin = parseRefPinOption(consumeOptionValue(cursor, flag, inlineValue));
    return true;
  }
  return false;
}

function rejectOptionsWithoutEffect(state: MutableVocabState): void {
  const { format, purpose, explained, refPin } = state;
  if (format === "checklist" && purpose !== null) {
    throw usageError(`A checklist holds no words to an agent: leave out ${FLAGS.PURPOSE}.`);
  }
  if (format === "urls" && explained) {
    throw usageError(
      `The files behind the addresses hold the explanations: leave out ${FLAGS.EXPLAINED}.`,
    );
  }
  if (format !== "urls" && refPin !== null) {
    throw usageError(`${FLAGS.REF} pins addresses: use it with ${FLAGS.FORMAT} urls.`);
  }
}

function parseVocabArgs(argv: readonly string[], initialShared: SharedOptionsState): ParsedCommand {
  const state: MutableVocabState = {
    format: DEFAULT_VOCAB_FORMAT,
    purpose: null,
    explained: false,
    refPin: null,
    ...initialShared,
  };
  const slugs: string[] = [];
  const cursor: TokenCursor = { argv, index: 0 };

  for (; cursor.index < argv.length; cursor.index += 1) {
    const token = argv[cursor.index] ?? "";
    const { flag, inlineValue } = splitOptionToken(token);
    if (isHelpFlag(flag)) return { command: "help", topic: "vocab" };
    if (applyVocabOption(state, cursor, flag, inlineValue)) continue;
    if (token.startsWith("-")) throw usageError(`Unknown option "${flag}" for vocab.`);
    slugs.push(...parseCommaSlugs(token, "vocab"));
  }

  if (slugs.length === 0) throw usageError("Command vocab requires at least one <slug>.");
  rejectOptionsWithoutEffect(state);
  return {
    command: "vocab",
    slugs,
    ...state,
    purpose: state.purpose ?? DEFAULT_VOCAB_PURPOSE,
    refPin: state.refPin ?? DEFAULT_REF_PIN,
  };
}

export function parseCliArgs(argv: readonly string[]): ParsedCommand {
  const shared: SharedOptionsState = { json: false, repoPath: null };
  const cursor: TokenCursor = { argv, index: 0 };

  while (cursor.index < argv.length) {
    const token = argv[cursor.index] ?? "";
    const { flag, inlineValue } = splitOptionToken(token);
    if (isHelpFlag(flag)) return { command: "help", topic: null };
    if (tryApplySharedOption(shared, cursor, flag, inlineValue)) {
      cursor.index += 1;
      continue;
    }
    if (token.startsWith("-")) throw usageError(`Unknown global option "${flag}".`);
    if (!isCommandName(token)) {
      throw usageError(`Unknown command "${token}". Expected one of: ${COMMAND_NAMES.join(", ")}.`);
    }
    const rest = argv.slice(cursor.index + 1);
    switch (token) {
      case "help":
        return parseHelpArgs(rest);
      case "list":
        return parseListArgs(rest, shared);
      case "catalog":
        return parseCatalogArgs(rest, shared);
      case "compose":
        return parseComposeArgs(rest, shared);
      case "card":
        return parseCardArgs(rest, shared);
      case "vocab":
        return parseVocabArgs(rest, shared);
    }
  }

  return { command: "help", topic: null };
}
