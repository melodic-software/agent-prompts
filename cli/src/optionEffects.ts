import { CONTEXT_LOADING_MODES, OUTPUT_MODES } from "../../web/src/domain/effectiveSettings.ts";
import { LIFECYCLE_STAGE_SPECS } from "../../web/src/domain/lifecycleStages.ts";
import { DELIVERY_MODES } from "../../web/src/domain/permission.ts";
import type { AssembledPrompt, PromptItem } from "../../web/src/domain/types.ts";
import { AUTO_ADAPTER, FLAGS, OUTPUT_MODE_PARAM, REF_PINS, TASK_BRIEF_PARAM } from "./constants.ts";
import { usageError } from "./errors.ts";
import type { ComposeCommand } from "./parseCompose.ts";

export interface Copy extends AssembledPrompt {
  readonly param: (name: string) => string;
}

interface Catalog {
  readonly item: PromptItem;
  readonly adapters: readonly string[];
  readonly hasCommit: boolean;
  readonly assemble: (cmd: ComposeCommand) => Copy;
}

type SettingKey = Exclude<
  keyof ComposeCommand,
  "command" | "slug" | "mode" | "params" | "json" | "repoPath"
>;

interface Setting {
  readonly flag: string;
  readonly values?: readonly string[];
  readonly isLong?: boolean;
  readonly needs?: string;
  readonly held?: (copy: Copy) => string;
}

type Change = (cmd: ComposeCommand) => ComposeCommand;

interface Choice {
  readonly words: string;
  readonly change: Change;
}

interface Option {
  readonly words: string;
  readonly needs: string | null;
  readonly drop: Change;
  readonly choices: readonly Choice[];
  readonly asked: (cmd: ComposeCommand) => unknown;
  readonly held: (copy: Copy, cmd: ComposeCommand) => unknown;
}

const STAGES = LIFECYCLE_STAGE_SPECS.map(({ id }) => id).filter((id) => id !== "custom");

const settingsOf = ({ adapters, hasCommit }: Catalog): Readonly<Record<SettingKey, Setting>> => ({
  delivery: {
    flag: FLAGS.DELIVERY,
    values: DELIVERY_MODES,
    held: ({ effective }) => effective.deliveryMode,
  },
  context: {
    flag: FLAGS.CONTEXT,
    values: CONTEXT_LOADING_MODES,
    held: ({ effective }) => effective.contextLoading,
  },
  stage: { flag: FLAGS.STAGE, values: STAGES, held: ({ effective }) => effective.lifecycleStage },
  adapter: {
    flag: FLAGS.ADAPTER,
    values: [AUTO_ADAPTER, ...adapters],
    held: ({ effective }) => effective.harness,
  },
  refPin: {
    flag: FLAGS.REF,
    values: REF_PINS,
    held: ({ effective }) => (hasCommit ? effective.refPin : "main"),
  },
  scope: { flag: FLAGS.SCOPE, held: ({ param }) => param("SCOPE") },
  task: { flag: FLAGS.TASK, isLong: true, held: ({ param }) => param(TASK_BRIEF_PARAM) },
  vocabs: { flag: FLAGS.VOCAB },
  explained: {
    flag: FLAGS.EXPLAINED,
    needs: `a list with explanations: name one with ${FLAGS.VOCAB}`,
  },
  voiceSte: { flag: FLAGS.VOICE_STE },
  noWrapper: { flag: FLAGS.NO_WRAPPER },
  profileUrl: { flag: FLAGS.PROFILE_URL },
});

const inWords = (value: unknown): string => String(value ?? "").trim();

function settingOption(key: SettingKey, setting: Setting, cmd: ComposeCommand): Option {
  const { flag, values = [], isLong = false, needs = null, held } = setting;
  const asked = cmd[key];
  const isSwitch = typeof asked === "boolean";
  return {
    words: isSwitch || isLong ? flag : `${flag} ${inWords(asked)}`,
    needs,
    drop: (from) => ({ ...from, [key]: isSwitch ? false : null }),
    choices: values.map((value) => ({
      words: `${flag} ${value}`,
      change: (from) => ({ ...from, [key]: value }),
    })),
    asked: (from) => from[key],
    held: (copy, from) => (held ? held(copy) : from[key]),
  };
}

const paramChoice = (name: string, value: string): Choice => ({
  words: `${FLAGS.PARAM} ${name}=${value}`,
  change: (from) => ({ ...from, params: { ...from.params, [name]: value } }),
});

const paramChoices = (item: PromptItem, name: string): readonly Choice[] =>
  (item.params.find((param) => param.name === name)?.options ?? []).map((value) =>
    paramChoice(name, value),
  );

const paramOption = (item: PromptItem, name: string, value: string): Option => ({
  words: paramChoice(name, value).words,
  needs: null,
  drop: (from) => ({
    ...from,
    params: Object.fromEntries(Object.entries(from.params).filter(([key]) => key !== name)),
  }),
  choices: paramChoices(item, name),
  asked: ({ params }) => params[name],
  held: ({ param }) => param(name),
});

function optionsIn(catalog: Catalog, cmd: ComposeCommand): readonly Option[] {
  const settings = settingsOf(catalog);
  const keys = Object.keys(settings) as SettingKey[];
  return [
    ...keys
      .filter((key) => cmd[key] !== null && cmd[key] !== false)
      .map((key) => settingOption(key, settings[key], cmd)),
    ...Object.entries(cmd.params).map(([name, value]) => paramOption(catalog.item, name, value)),
  ];
}

function isHeld({ assemble }: Catalog, option: Option, cmd: ComposeCommand): boolean {
  const asked = inWords(option.asked(cmd));
  const copy = assemble(cmd);
  if (inWords(option.held(copy, cmd)) !== asked) return false;
  return [option.drop, ...option.choices.map(({ change }) => change)].every((change) => {
    const changed = change(cmd);
    const other = assemble(changed);
    return inWords(option.held(other, changed)) === asked || other.text !== copy.text;
  });
}

function explain(catalog: Catalog, option: Option, cmd: ComposeCommand): string {
  const { outputMode, taskOutputMode } = catalog.assemble(cmd).effective;
  const fitting = (choices: readonly Choice[]): string =>
    choices
      .filter(({ change }) => isHeld(catalog, option, change(cmd)))
      .map(({ words }) => words)
      .join(" or ");

  const modes = fitting(
    OUTPUT_MODES.map((mode) => ({
      words: `${FLAGS.MODE} ${mode}`,
      change: (from) => ({ ...from, mode }),
    })),
  );
  if (modes) return `${FLAGS.MODE} ${outputMode} leaves it out. Use ${modes}.`;

  const rival = optionsIn(catalog, cmd).find(
    ({ words, drop }) => words !== option.words && isHeld(catalog, option, drop(cmd)),
  );
  if (rival) return `${rival.words} rules it out. Leave out one of them.`;

  const outputModes = fitting(paramChoices(catalog.item, OUTPUT_MODE_PARAM));
  if (outputModes) {
    return `${OUTPUT_MODE_PARAM}=${taskOutputMode} does not allow it. Use ${outputModes}.`;
  }

  const others = fitting(option.choices);
  if (others) return `this prompt does not allow it. Use ${others}.`;
  return option.needs ? `it needs ${option.needs}.` : "nothing in this copy uses it. Leave it out.";
}

export function rejectOptionsWithoutEffect(catalog: Catalog, cmd: ComposeCommand): void {
  const option = optionsIn(catalog, cmd).find((each) => !isHeld(catalog, each, cmd));
  if (!option) return;
  throw usageError(`${option.words} would have no effect: ${explain(catalog, option, cmd)}`);
}
