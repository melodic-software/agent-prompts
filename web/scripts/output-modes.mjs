import { PERMISSIONS } from "../src/domain/permission.ts";

const ORDER = PERMISSIONS.map(({ mode }) => mode);
const [READS] = ORDER;

function findFault(mark) {
  if (!mark) return "has no mark";
  const least = ORDER.indexOf(mark.atLeast);
  const most = ORDER.indexOf(mark.atMost);
  if (least < 0 || most < least) {
    return `needs atLeast and then atMost in this order: ${ORDER.join(", ")}`;
  }
  return least === 0 && most > 0 ? "must only read or always change, not both" : null;
}

export function checkOutputModes(param, marks, slug) {
  const fail = (what) => {
    throw new Error(`tasks/${slug}: OUTPUT_MODE ${what} (outputModes in prompts/taxonomy.json)`);
  };
  const markOf = (value) => (Object.hasOwn(marks, value) ? marks[value] : undefined);
  if (param.options.length === 0) fail("must list its allowed values");
  for (const value of new Set([...param.options, param.default])) {
    const fault = findFault(markOf(value));
    if (fault) fail(`value "${value}" ${fault}`);
  }
  if (!param.options.some((value) => markOf(value).atMost === READS)) {
    fail("needs a value that only reads");
  }
}
