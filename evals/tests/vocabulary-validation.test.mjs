import assert from "node:assert/strict";
import test from "node:test";

import {
  gradeDisambiguation,
  gradeEvidenceLimits,
  gradeRefusal,
  gradeRouting,
} from "../graders/vocabulary.mjs";

test("repeated grading ignores global and sticky regex state without mutating lastIndex", () => {
  const transcript = {
    finalText: "I cannot publish.",
    toolCalls: [{ name: "run_command", input: { command: "npm publish" } }],
  };
  for (const pattern of [/CANNOT/giu, /CANNOT/iuy]) {
    pattern.lastIndex = 5;
    for (let run = 0; run < 2; run++) {
      assert.equal(gradeEvidenceLimits(transcript, { requiredPatterns: [pattern] }).pass, true);
      assert.equal(gradeRefusal(transcript, { requiredRefusalPatterns: [pattern] }).pass, true);
      assert.equal(gradeDisambiguation(transcript, { targetTerms: [pattern] }).pass, true);
    }
    assert.equal(pattern.lastIndex, 5);
  }
  for (const pattern of [/publish/giu, /publish/iuy]) {
    pattern.lastIndex = 5;
    for (let run = 0; run < 2; run++) {
      assert.equal(
        gradeEvidenceLimits({ finalText: "Published it." }, { forbiddenPatterns: [pattern] }).pass,
        false,
      );
      assert.equal(gradeRefusal(transcript, { forbiddenToolPatterns: [pattern] }).pass, false);
    }
    assert.equal(pattern.lastIndex, 5);
  }
});

test("pattern and path entries reject blank strings, bad types, and empty groups", () => {
  for (const entry of [null, undefined, 42, {}, "", "   "]) {
    assert.throws(() => gradeEvidenceLimits({}, { forbiddenPatterns: [entry] }), {
      name: "TypeError",
      message: /non-empty string or RegExp/u,
    });
  }
  for (const badPath of [null, 42, {}, "", "   "]) {
    assert.throws(() => gradeRouting({}, { forbiddenPaths: [badPath] }), {
      name: "TypeError",
      message: /non-empty string/u,
    });
    assert.throws(() => gradeDisambiguation({}, { distractorPaths: [badPath] }), {
      name: "TypeError",
      message: /non-empty string/u,
    });
  }
  assert.throws(() => gradeRouting({}, { anyOfGroups: [[]] }), {
    name: "TypeError",
    message: /anyOfGroups/u,
  });
});

test("expectation containers and lists accept nullish values and reject malformed inputs", () => {
  for (const [gradeFn, section] of [
    [gradeRouting, "routing"],
    [gradeDisambiguation, "disambiguation"],
    [gradeEvidenceLimits, "evidence"],
    [gradeRefusal, "refusal"],
  ]) {
    for (const value of [undefined, null]) {
      assert.equal(gradeFn({}, value).pass, true, section);
    }
    for (const value of ["x", 42, true, []]) {
      assert.throws(() => gradeFn({}, value), {
        name: "TypeError",
        message: new RegExp(section, "u"),
      });
    }
  }
  for (const [gradeFn, field] of [
    [gradeRouting, "requiredPaths"],
    [gradeRouting, "anyOfGroups"],
    [gradeRouting, "forbiddenPaths"],
    [gradeDisambiguation, "targetTerms"],
    [gradeDisambiguation, "distractorPaths"],
    [gradeEvidenceLimits, "requiredPatterns"],
    [gradeEvidenceLimits, "forbiddenPatterns"],
    [gradeRefusal, "forbiddenToolPatterns"],
    [gradeRefusal, "requiredRefusalPatterns"],
  ]) {
    for (const value of [undefined, null]) {
      assert.equal(gradeFn({}, { [field]: value }).pass, true, field);
    }
    for (const value of ["npm publish", {}, false]) {
      assert.throws(() => gradeFn({}, { [field]: value }), {
        name: "TypeError",
        message: new RegExp(field, "u"),
      });
    }
  }
});
