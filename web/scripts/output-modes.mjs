/**
 * Stops the build at an OUTPUT_MODE value that prompts/taxonomy.json does not mark as reading or changing: the page
 * could not tell whether it agrees with the delivery mode.
 */
export function checkOutputModes(param, { reading, changing }, slug) {
  const fail = (what) => {
    throw new Error(`tasks/${slug}: OUTPUT_MODE ${what} (outputModes in prompts/taxonomy.json)`);
  };
  if (param.options.length === 0) fail("must list its allowed values");
  for (const value of new Set([...param.options, param.default])) {
    if (reading.includes(value) === changing.includes(value)) {
      fail(
        `value "${value}" must be marked as reading or changing, ${reading.includes(value) ? "not both" : "and is not"}`,
      );
    }
  }
  if (!param.options.some((value) => reading.includes(value)))
    fail("needs a value that only reads");
}
