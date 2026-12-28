const END_OF_OPTIONS = "--";
const LONG_OPTION_PREFIX = "--";
const OPTION_PREFIX = "-";
const VALUE_DELIMITER = "=";
const LIST_FILES_OPTION = "--files";
const PATTERN_OPTIONS = new Set(["-e", "--regexp", "-f", "--file"]);

const SHARED_VALUE_OPTIONS = [
  ...PATTERN_OPTIONS,
  "-A",
  "-B",
  "-C",
  "-m",
  "--after-context",
  "--before-context",
  "--context",
  "--max-count",
];

const VALUE_OPTIONS_BY_TOOL = Object.freeze({
  grep: new Set([
    ...SHARED_VALUE_OPTIONS,
    "-d",
    "-D",
    "--binary-files",
    "--devices",
    "--directories",
    "--exclude",
    "--exclude-dir",
    "--exclude-from",
    "--group-separator",
    "--include",
    "--label",
  ]),
  rg: new Set([
    ...SHARED_VALUE_OPTIONS,
    "-d",
    "-E",
    "-g",
    // Why: rg rejects -G, but ag takes a file filter there, so its value is never a searched file.
    "-G",
    "-j",
    "-M",
    "-r",
    "-t",
    "-T",
    "--color",
    "--colors",
    "--context-separator",
    "--dfa-size-limit",
    "--encoding",
    "--engine",
    "--field-context-separator",
    "--field-match-separator",
    "--generate",
    "--glob",
    "--hostname-bin",
    "--hyperlink-format",
    "--iglob",
    "--ignore-file",
    "--max-columns",
    "--max-depth",
    "--max-filesize",
    "--maxdepth",
    "--path-separator",
    "--pre",
    "--pre-glob",
    "--regex-size-limit",
    "--replace",
    "--sort",
    "--sortr",
    "--threads",
    "--type",
    "--type-add",
    "--type-clear",
    "--type-not",
  ]),
});

export const SEARCH_TOOL_SOURCE = Object.keys(VALUE_OPTIONS_BY_TOOL).join("|");

function isOption(word) {
  return word.startsWith(OPTION_PREFIX) && word !== OPTION_PREFIX;
}

function parseLongOption(word, valueOptions) {
  const [name] = word.split(VALUE_DELIMITER, 1);
  return { name, consumesNextWord: name === word && valueOptions.has(name) };
}

function parseShortOptions(word, valueOptions) {
  const names = [...word.slice(OPTION_PREFIX.length)].map((letter) => `${OPTION_PREFIX}${letter}`);
  const valueIndex = names.findIndex((name) => valueOptions.has(name));
  return {
    name: names[valueIndex] ?? word,
    consumesNextWord: valueIndex !== -1 && valueIndex === names.length - 1,
  };
}

function parseOption(word, valueOptions) {
  return word.startsWith(LONG_OPTION_PREFIX)
    ? parseLongOption(word, valueOptions)
    : parseShortOptions(word, valueOptions);
}

/** File operands whose contents a grep or rg call searches, leaving out its pattern and option values. */
export function listSearchedOperands(tool, words) {
  const valueOptions = VALUE_OPTIONS_BY_TOOL[tool];
  const optionNames = new Set();
  const operands = [];
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index];
    if (word === END_OF_OPTIONS) {
      operands.push(...words.slice(index + 1));
      break;
    }
    if (isOption(word)) {
      const { name, consumesNextWord } = parseOption(word, valueOptions);
      optionNames.add(name);
      index += consumesNextWord ? 1 : 0;
    } else {
      operands.push(word);
    }
  }
  if (optionNames.has(LIST_FILES_OPTION)) {
    return [];
  }
  const hasPatternOption = [...PATTERN_OPTIONS].some((name) => optionNames.has(name));
  return hasPatternOption ? operands : operands.slice(1);
}
