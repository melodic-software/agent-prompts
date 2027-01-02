import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { buildTerms } from "../scripts/build-terms.mjs";
import { buildTermLibrary, findTerms } from "../src/domain/termLibrary.ts";
import { manifest } from "./support.mjs";

const repoDir = fileURLToPath(new URL("../../", import.meta.url));
const { library, details } = buildTerms(repoDir, manifest.vocabularies);
const namesFor = (query, { from = library, limit = 3 } = {}) =>
  findTerms(from, query, limit).map(({ term }) => term);

const record = (term, fields) => ({
  term,
  aka: [],
  section: null,
  meaning: "",
  definition: "",
  phrases: [],
  examples: [],
  sources: [],
  ...fields,
});
const libraryOf = (...records) => buildTermLibrary([{ slug: "list", title: "List", records }]);

describe("the terms of the library", () => {
  test("are found from a description without their name", () => {
    const descriptions = {
      "a hidden hand that sends monsters when I feel safe and lets me rest when it gets too much":
        "AI director",
      "the game still lets me jump just after I ran off the ledge": "Coyote time",
      "gray shapes that show where the text will be while the page loads": "Skeleton screen",
      "adjust the gap between two letters": "Kerning",
      "the face stays the same size while the background behind it seems to stretch away":
        "Dolly zoom",
    };
    for (const [description, name] of Object.entries(descriptions)) {
      const found = namesFor(description);
      assert.ok(found.includes(name), `${description}: ${found.join(", ")}`);
    }
  });

  test("each have a meaning, a definition and a source that confirms them", () => {
    for (const { term, list, meaning } of library.terms) {
      const { definition, sources } = details.get(list)[term];
      assert.ok(meaning.trim() && definition.trim() && sources.length > 0, term);
    }
  });
});

describe("finding terms", () => {
  test("puts the term with exactly this name first, then a synonym", () => {
    const from = libraryOf(
      record("Ghost jump", { aka: ["Coyote time"], phrases: ["coyote coyote time time"] }),
      record("Time", { meaning: "coyote time coyote time" }),
      record("Coyote time"),
    );
    assert.deepEqual(namesFor("coyote times", { from }), ["Coyote time", "Ghost jump", "Time"]);
  });

  test("prefers the term that has more of the words", () => {
    const from = libraryOf(
      record("One", { meaning: "red red red" }),
      record("Two", { meaning: "a red ball that bounces" }),
    );
    assert.deepEqual(namesFor("red bouncing balls", { from }), ["Two", "One"]);
  });

  test("knows the works in which a term is seen", () => {
    const examples = [{ work: "Left 4 Dead", kind: "game", year: 2008, how: "sends hordes" }];
    const from = libraryOf(record("AI director", { examples }), record("Horde mode"));
    assert.deepEqual(namesFor("the thing in Left 4 Dead", { from }), ["AI director"]);
  });

  test("knows a word from its beginning, so that hits come while typing", () => {
    const from = libraryOf(record("Parallax", { meaning: "layers move" }), record("Other"));
    assert.deepEqual(namesFor("paral", { from }), ["Parallax"]);
  });

  test("finds nothing for words that no term has", () => {
    assert.deepEqual(namesFor("zzzz"), []);
    assert.deepEqual(namesFor(""), []);
  });

  test("skips words without a meaning of their own, unless there are no others", () => {
    const from = libraryOf(record("A*", { meaning: "shortest way" }), record("Way of the is"));
    assert.deepEqual(namesFor("what is the shortest", { from }), ["A*"]);
    assert.deepEqual(namesFor("A*", { from }), ["A*"]);
  });
});

describe("the files with terms", () => {
  const doc = manifest.vocabularies.find(({ slug }) => slug === "game-ai");
  const source = {
    title: "A page",
    url: "https://example.com/",
    kind: "official",
    checked: "2027-01-01",
  };
  const build = (t, files, fields) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "terms-"));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const { section, ...stored } = record("Stray", { sources: [source], ...fields });
    for (const file of [files].flat()) {
      const target = path.join(dir, "terms", file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, JSON.stringify(stored));
    }
    return () => buildTerms(dir, manifest.vocabularies);
  };
  const ownDir = `${doc.domainSlug}/${doc.slug}`;

  test("give a term the list and the section of its folder", (t) => {
    const { library: found } = build(t, `${ownDir}/group-tactics/stray.term.json`)();
    assert.deepEqual(found.terms, [
      { term: "Stray", aka: [], section: "group-tactics", meaning: "", list: "game-ai" },
    ]);
  });

  test("belong to a list and to one of its sections", (t) => {
    for (const file of [
      "nowhere/gone/stray.term.json",
      `${ownDir}/no-such-section/stray.term.json`,
    ]) {
      assert.throws(build(t, file), /without a list or a section: .*stray\.term\.json/);
    }
  });

  test("give the preview the definition and the sources, by list", (t) => {
    const fields = { definition: "A term without a home." };
    const { details: found } = build(t, `${ownDir}/stray.term.json`, fields)();
    assert.deepEqual(JSON.parse(JSON.stringify([...found])), [
      ["game-ai", { Stray: { ...fields, sources: [source] } }],
    ]);
  });

  test("hold each term of a list once", (t) => {
    const files = ["stray.term.json", "group-tactics/stray.term.json"];
    const again = build(
      t,
      files.map((file) => `${ownDir}/${file}`),
    );
    assert.throws(again, /game-ai has more than one file for: Stray/);
  });

  test("have a source that confirms the term", (t) => {
    const file = `${ownDir}/stray.term.json`;
    assert.throws(build(t, file, { sources: [] }), /stray\.term\.json has no source that confirms/);
  });
});
