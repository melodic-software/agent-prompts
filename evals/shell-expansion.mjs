const MAX_EXPANDABLE_SCRIPT_CHARS = 5_000;
const MAX_WORDS_PER_BRACE_EXPANSION = 256;

const SHELL_WORD_RE = /[^\s;|&<>()]+/gu;
const BRACE_GROUP_RE = /^(?<before>.*?)(?<!\$)\{(?<options>[^{}"']*,[^{}"']*)\}(?<after>.*)$/u;
const QUOTED_WORD_RE = /^(?<quote>["'])(?:(?!\k<quote>).)*\k<quote>$/u;
const INNERMOST_FOR_LOOP_RE =
  /\bfor\s+(?<name>[A-Za-z_]\w*)\s+in\s+(?<words>[^;\n]*)[;\n]\s*do\b(?<body>(?:(?!\bfor\s+\w+\s+in\b|\bdone\b)[\s\S])*)\bdone\b/u;
const VARIABLE_REFERENCE_RE = /\$(?:\{(?<braced>[A-Za-z_]\w*)\}|(?<bare>[A-Za-z_]\w*))/gu;
const ASSIGNMENT_OR_REFERENCE_RE =
  /(?<![\w$-])(?<assigned>[A-Za-z_]\w*)=(?<value>(?:\$\([^)]*\)|"[^"]*"|'[^']*'|[^\s;|&()<>"'])*)|\$(?:\{(?<braced>[A-Za-z_]\w*)\}|(?<bare>[A-Za-z_]\w*))(?<slash>\/?)/gu;
const QUOTE_RE = /["']/gu;

function isExpandable(script) {
  return script.length <= MAX_EXPANDABLE_SCRIPT_CHARS;
}

export function stripQuotes(text) {
  return text.replace(QUOTE_RE, "");
}

function expandFirstBraceGroup(word) {
  const group = BRACE_GROUP_RE.exec(word)?.groups;
  return group
    ? group.options.split(",").map((option) => `${group.before}${option}${group.after}`)
    : [word];
}

function expandBraceWord(word) {
  if (QUOTED_WORD_RE.test(word)) {
    return word;
  }
  let words = [word];
  while (words.length <= MAX_WORDS_PER_BRACE_EXPANSION) {
    const expanded = words.flatMap(expandFirstBraceGroup);
    if (expanded.length === words.length) {
      return words.join(" ");
    }
    words = expanded;
  }
  return word;
}

function unrollLoop({ name, words, body }) {
  return stripQuotes(words)
    .split(/\s+/u)
    .filter(Boolean)
    .map((word) =>
      body.replace(VARIABLE_REFERENCE_RE, (reference, braced, bare) =>
        (braced ?? bare) === name ? word : reference,
      ),
    )
    .join("\n");
}

function unrollLoops(script) {
  let unrolled = script;
  while (isExpandable(unrolled)) {
    const loop = INNERMOST_FOR_LOOP_RE.exec(unrolled);
    if (!loop) {
      return unrolled;
    }
    const afterLoop = unrolled.slice(loop.index + loop[0].length);
    unrolled = `${unrolled.slice(0, loop.index)}${unrollLoop(loop.groups)}${afterLoop}`;
  }
  return unrolled;
}

function resolveVariables(script) {
  const values = new Map();
  const resolveText = (text) =>
    text.replace(ASSIGNMENT_OR_REFERENCE_RE, (match, ...captures) => {
      const { assigned, value, braced, bare, slash } = captures.at(-1);
      if (assigned === undefined) {
        const known = values.get(braced ?? bare);
        return known === undefined ? "" : `${known}${slash}`;
      }
      const resolved = resolveText(stripQuotes(value));
      if (isExpandable(resolved)) {
        values.set(assigned, resolved);
      }
      return match;
    });
  return resolveText(script);
}

/**
 * Statically expand brace groups, `for … in` loops, and assigned variables so
 * each path a script names appears literally. A variable set outside the script
 * is dropped together with its trailing slash, leaving the rest of the path.
 * Scripts past the size limit are returned with whatever was expanded so far.
 */
export function expandShellScript(script) {
  if (!isExpandable(script)) {
    return script;
  }
  const unrolled = unrollLoops(script.replace(SHELL_WORD_RE, expandBraceWord));
  return isExpandable(unrolled) ? resolveVariables(unrolled) : unrolled;
}
