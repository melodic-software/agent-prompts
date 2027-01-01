import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { applyChange, keepIdentity } from "../src/domain/changes.ts";
import { describeLinkCopy } from "../src/domain/linkContents.ts";
import { addVersion, findRulesLoss, mostlyGone, settleVersions } from "../src/domain/ownRules.ts";

const text = (count) => Array.from({ length: count }, (_, n) => `- rule number ${n}`).join("\n");

describe("applyChange", () => {
  test("list entries are added, removed and changed one by one", () => {
    const from = [{ id: "a", n: 1 }, { id: "b", n: 1 }, "x"];
    const to = [{ id: "b", n: 2 }, "y"];
    const onto = [{ id: "a", n: 1 }, { id: "b", n: 1, other: true }, "x", "z"];
    assert.deepEqual(applyChange(from, to, onto), [{ id: "b", n: 2, other: true }, "z", "y"]);
  });

  test("an entry that is already back is not added twice", () => {
    assert.deepEqual(applyChange([], ["a"], ["a", "b"]), ["a", "b"]);
  });

  test("record keys that did not change keep their newer value", () => {
    const from = { a: 1, gone: 2 };
    assert.deepEqual(applyChange(from, { a: 3 }, { ...from, b: 4 }), { a: 3, b: 4 });
  });

  const field = (name, standard = "") => ({ name, default: standard });

  test("fields are known by their name when both sides changed them", () => {
    const from = [field("A"), field("B"), field("C")];
    const onto = [field("A", "mine"), field("B"), field("C"), field("D")];
    assert.deepEqual(applyChange(from, [field("A"), field("B", "new")], onto), [
      field("A", "mine"),
      field("B", "new"),
      field("D"),
    ]);
  });

  test("a list whose entries cannot be told apart is replaced as a whole", () => {
    const to = [{ text: "a" }, { text: "b" }];
    assert.deepEqual(applyChange([...to, { text: "c" }], to, [{ text: "x" }, { text: "y" }]), to);
    const twins = [field("A", "1"), field("A", "2")];
    assert.deepEqual(applyChange([field("A")], twins, [field("A", "3")]), twins);
  });
});

test("keepIdentity reuses what is equal, also inside lists and records", () => {
  const prev = { list: [{ id: "a", tags: ["x"] }, { id: "b" }], text: "t" };
  assert.equal(keepIdentity(prev, structuredClone(prev)), prev);
  const next = keepIdentity(prev, { list: [{ id: "b" }, { id: "a", tags: ["y"] }], text: "t" });
  assert.equal(next.list[0], prev.list[1]);
  assert.notEqual(next.list[1], prev.list[0]);
});

describe("earlier versions of the own rules", () => {
  test("a loss is more than half of the text, whatever takes its place", () => {
    assert.equal(mostlyGone(text(130), text(128)), false);
    assert.equal(mostlyGone(text(130), text(60)), true);
    assert.equal(mostlyGone(text(10), text(10).replaceAll("rule", "line")), true);
    assert.equal(mostlyGone(text(10), text(10).split("\n").reverse().join("\n")), false);
    const words = "Always write the tests first and never push to the main branch";
    assert.equal(mostlyGone(words, `${words}, please`), false);
    assert.equal(mostlyGone("short", ""), false);
  });

  test("a text that grew replaces its shorter version, and ten versions stay", () => {
    let versions = addVersion([], "one two", 1);
    versions = addVersion(versions, "one and two", 2);
    assert.deepEqual(
      versions.map((version) => version.text),
      ["one and two"],
    );
    assert.equal(addVersion(versions, "  \n", 3), versions);
    for (let n = 0; n < 12; n += 1) versions = addVersion(versions, `text ${n}.`, n);
    assert.equal(versions.length, 10);
    assert.equal(versions[0].text, "text 11.");
  });

  test("a settled loss is not reported again", () => {
    const versions = addVersion([], text(130), 1);
    assert.equal(findRulesLoss(versions, "one").lines, 130);
    assert.equal(findRulesLoss(settleVersions(versions), "one"), null);
    assert.equal(findRulesLoss(versions, text(129)), null);
  });
});

test("a copied link names what it leaves out, and only that", () => {
  assert.equal(describeLinkCopy("Copied link", {}), "Copied link");
  assert.equal(
    describeLinkCopy("Copied link", { cards: 2, values: true, ownRules: true, localLists: 1 }),
    "Copied link, without: 2 cards, 1 own list, values, your rules",
  );
});
