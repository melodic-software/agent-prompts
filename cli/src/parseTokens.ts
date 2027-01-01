import { CONTEXT_LOADING_MODES, OUTPUT_MODES } from "../../web/src/domain/effectiveSettings.ts";
import type { ContextLoading, OutputMode, RefPin } from "../../web/src/domain/types.ts";
import type { ListFormat } from "../../web/src/domain/vocabForm.ts";
import {
  COMMAND_NAMES,
  type CommandName,
  FLAGS,
  LIST_KINDS,
  type ListKind,
  REF_PINS,
  VOCAB_FORMATS,
} from "./constants.ts";
import { type CliError, usageError } from "./errors.ts";

export interface TokenCursor {
  readonly argv: readonly string[];
  index: number;
  readonly given: Set<string>;
}

export const startCursor = (argv: readonly string[]): TokenCursor => ({
  argv,
  index: 0,
  given: new Set(),
});

const REPEATABLE: ReadonlySet<string> = new Set([FLAGS.VOCAB, FLAGS.PARAM]);

export const givenTwice = (option: string): CliError =>
  usageError(`${option} is given twice: leave out one of them.`);

export interface OptionToken {
  readonly flag: string;
  readonly inlineValue: string | null;
}

export interface SharedOptionsState {
  json: boolean;
  repoPath: string | null;
}

export function tryApplySharedOption(
  state: SharedOptionsState,
  cursor: TokenCursor,
  flag: string,
  inlineValue: string | null,
): boolean {
  if (flag === FLAGS.JSON) {
    rejectInlineValue(flag, inlineValue);
    state.json = true;
    return true;
  }
  if (flag === FLAGS.REPO) {
    state.repoPath = consumeOptionValue(cursor, flag, inlineValue);
    return true;
  }
  return false;
}

export function isCommandName(value: string): value is CommandName {
  return COMMAND_NAMES.some((name) => name === value);
}

export function isListKind(value: string): value is ListKind {
  return LIST_KINDS.some((kind) => kind === value);
}

export function isOutputMode(value: string): value is OutputMode {
  return OUTPUT_MODES.some((mode) => mode === value);
}

export function isContextLoading(value: string): value is ContextLoading {
  return CONTEXT_LOADING_MODES.some((mode) => mode === value);
}

export function isVocabFormat(value: string): value is ListFormat {
  return VOCAB_FORMATS.some((format) => format === value);
}

export function isHelpFlag(flag: string): boolean {
  return flag === FLAGS.HELP || flag === FLAGS.HELP_SHORT;
}

export function splitOptionToken(token: string): OptionToken {
  const eqIndex = token.indexOf("=");
  if (eqIndex < 0) return { flag: token, inlineValue: null };
  return { flag: token.slice(0, eqIndex), inlineValue: token.slice(eqIndex + 1) };
}

export function consumeOptionValue(
  cursor: TokenCursor,
  flag: string,
  inlineValue: string | null,
): string {
  if (cursor.given.has(flag) && !REPEATABLE.has(flag)) throw givenTwice(flag);
  cursor.given.add(flag);
  if (inlineValue !== null) {
    if (!inlineValue.trim()) throw usageError(`Option ${flag} requires a non-empty value.`);
    return inlineValue;
  }
  const next = cursor.argv[cursor.index + 1];
  if (next === undefined || /^-\S/.test(next)) {
    throw usageError(
      `Option ${flag} requires a value. Write ${flag}=<value> if it starts with "-".`,
    );
  }
  if (!next.trim()) {
    throw usageError(`Option ${flag} requires a non-empty value.`);
  }
  cursor.index += 1;
  return next;
}

export function rejectInlineValue(flag: string, inlineValue: string | null): void {
  if (inlineValue !== null) {
    throw usageError(`Flag ${flag} does not accept a value.`);
  }
}

export function parseCommaSlugs(raw: string, flagLabel: string): string[] {
  const parts = raw
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  if (parts.length === 0) {
    throw usageError(`Option ${flagLabel} requires at least one slug.`);
  }
  return parts;
}

export function parseParamAssignment(raw: string): readonly [string, string] {
  const eqIndex = raw.indexOf("=");
  if (eqIndex <= 0) {
    throw usageError(`Invalid ${FLAGS.PARAM} value "${raw}": expected KEY=VALUE.`);
  }
  const key = raw.slice(0, eqIndex).trim();
  const value = raw.slice(eqIndex + 1);
  if (!/^[A-Z][A-Z0-9_]*$/.test(key)) {
    throw usageError(`Invalid parameter name "${key}": expected UPPER_SNAKE_CASE.`);
  }
  return [key, value];
}

export function parseRefPinOption(raw: string): RefPin {
  if (!REF_PINS.some((pin) => pin === raw)) {
    throw usageError(
      `Invalid ${FLAGS.REF} value "${raw}". Expected one of: ${REF_PINS.join(", ")}.`,
    );
  }
  return raw as RefPin;
}
