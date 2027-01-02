import fs from "node:fs";
import path from "node:path";

import { buildTermLibrary } from "../src/domain/termLibrary.ts";
import { parseVocabSections } from "../src/domain/vocabSections.ts";

const TERMS_DIR = "terms";

function readRecords(repoDir, { domainSlug, slug, content }) {
  const dir = path.join(TERMS_DIR, domainSlug, slug);
  const sections = parseVocabSections(content).map(({ id }) => id);
  return [null, ...sections].flatMap((section) =>
    fs
      .globSync(path.join(dir, section ?? "", "*.term.json"), { cwd: repoDir })
      .toSorted()
      .map((file) => {
        const record = JSON.parse(fs.readFileSync(path.join(repoDir, file), "utf8"));
        if (!record.sources?.length)
          throw new Error(`${file} has no source that confirms the term`);
        return { file, record: { ...record, section } };
      }),
  );
}

/**
 * Reads terms/<domain>/<list>/<section>/<term>.term.json. A term that its list does not hold yet is directly in the folder of the list.
 * @param {string} repoDir
 * @param {readonly import("../src/domain/types.ts").VocabDoc[]} vocabularies
 * @returns {import("../src/domain/termLibrary.ts").TermLibrary}
 */
export function buildTerms(repoDir, vocabularies) {
  const lists = vocabularies.map((doc) => ({ doc, found: readRecords(repoDir, doc) }));
  const known = new Set(lists.flatMap(({ found }) => found.map(({ file }) => file)));
  const lost = fs
    .globSync(`${TERMS_DIR}/**/*`, { cwd: repoDir, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(repoDir, path.join(entry.parentPath, entry.name)))
    .filter((file) => !known.has(file));
  if (lost.length > 0) {
    throw new Error(`${TERMS_DIR} has files without a list or a section: ${lost.join(", ")}`);
  }
  return buildTermLibrary(
    lists.map(({ doc, found }) => ({
      slug: doc.slug,
      title: doc.title,
      records: found.map(({ record }) => record),
    })),
  );
}
