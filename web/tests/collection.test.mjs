import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  applyCollection,
  listPageNumbers,
  prepareCollection,
} from "../src/domain/collectionResult.ts";
import {
  chooseValues,
  currentOrder,
  DEFAULT_VIEW,
  formatView,
  groupBy,
  orderBy,
  readView,
  searchFor,
  showAll,
  showPage,
} from "../src/domain/collectionView.ts";
import {
  describeLists,
  describePresets,
  filtersOf,
  toListFilter,
  toPresetEntries,
} from "../src/domain/collectionVocabulary.ts";
import { describeChosen, describeMiss, describeResult } from "../src/domain/collectionWords.ts";
import { findVocab, makeLocalVocab, manifest } from "./support.mjs";

const COLLECTIONS = {
  lists: describeLists(manifest.vocabDomains),
  presets: describePresets(manifest.vocabDomains),
};
const ENTRIES = {
  lists: manifest.vocabularies,
  presets: toPresetEntries(manifest.vocabPresets, manifest.vocabularies),
};
const NAMES = Object.keys(COLLECTIONS);
const prepared = Object.fromEntries(
  NAMES.map((name) => [name, prepareCollection(COLLECTIONS[name], ENTRIES[name])]),
);

const show = (name, view = {}) => applyCollection(prepared[name], { ...DEFAULT_VIEW, ...view });
const shownIn = ({ groups }) => groups.flatMap(({ entries }) => entries);
const namesIn = (name, entries) => entries.map(COLLECTIONS[name].nameOf);
const { compare } = new Intl.Collator("en", { sensitivity: "base", numeric: true });
const fromAToZ = (names) => [...names].sort(compare);

function createDice(seed) {
  let state = seed;
  const roll = (sides) => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return Math.floor((state / 2147483648) * sides);
  };
  return { roll, pick: (items) => items[roll(items.length)] };
}

function randomFilters(name, { roll, pick }) {
  const filters = {};
  for (const { id, values } of show(name).filters) {
    if (values.length === 0 || roll(3) > 0) continue;
    filters[id] = [...new Set([pick(values).id, pick(values).id])];
  }
  return filters;
}

const fits = (doc, { domain, family, scope, universal }) =>
  (!domain || doc.domainSlug === domain) &&
  (!family || doc.familySlug === family) &&
  (!scope || doc.scope.includes(scope)) &&
  (!universal || doc.scope.includes("Universal"));

describe("the order at the start", () => {
  test("presets stand from A to Z in one list, with the own ones among them", () => {
    const own = { id: "custom-1", name: "Mid-size audit", summary: "", slugs: ["usability"] };
    const entries = toPresetEntries(
      [...manifest.vocabPresets, { ...own, domainSlug: null, isCustom: true }],
      manifest.vocabularies,
    );
    const { groups } = applyCollection(
      prepareCollection(COLLECTIONS.presets, entries),
      DEFAULT_VIEW,
    );
    assert.equal(groups.length, 1);
    const names = namesIn("presets", groups[0].entries);
    assert.deepEqual(names, fromAToZ(names));
    assert.ok(names.includes("Mid-size audit"));
    assert.equal(names.length, manifest.vocabPresets.length + 1);
  });

  test("families, their domains and the lists in these all stand from A to Z", () => {
    const { groups } = show("lists");
    const families = [...new Set(groups.map(({ outer }) => outer.name))];
    assert.deepEqual(families, fromAToZ(families));
    assert.equal(families.length, new Set(manifest.vocabDomains.map((d) => d.familySlug)).size);
    for (const family of families) {
      const domains = groups.filter(({ outer }) => outer.name === family);
      const names = domains.map(({ name }) => name);
      assert.deepEqual(names, fromAToZ(names));
      for (const { entries } of domains) {
        const titles = namesIn("lists", entries);
        assert.deepEqual(titles, fromAToZ(titles));
      }
    }
    const order = groups.map(({ outer }) => outer.name);
    assert.deepEqual(order, fromAToZ(order), "a family stands in two places");
  });

  test("lists of the person stand first, in one place", () => {
    const own = [
      makeLocalVocab({ title: "House words", domain: "Home" }),
      makeLocalVocab({ slug: "local-b-2", id: "local-b-2", title: "Team words", domain: "Work" }),
    ];
    const lists = prepareCollection(COLLECTIONS.lists, [...manifest.vocabularies, ...own]);
    const [first] = applyCollection(lists, DEFAULT_VIEW).groups;
    assert.deepEqual([first.name, first.entries], ["Your lists", own]);
    const found = applyCollection(lists, { ...DEFAULT_VIEW, query: "house words" });
    assert.equal(shownIn(found)[0], own[0]);
  });

  test("a domain and a family that nobody has named here still get their group", () => {
    const [domain] = manifest.vocabDomains;
    const added = { ...domain, slug: "new", title: "New", familySlug: "fresh", family: "Fresh" };
    const doc = { ...manifest.vocabularies[0], slug: "x", domainSlug: "new", familySlug: "fresh" };
    const lists = describeLists([...manifest.vocabDomains, added]);
    const { groups } = applyCollection(
      prepareCollection(lists, [...manifest.vocabularies, doc]),
      DEFAULT_VIEW,
    );
    const group = groups.find(({ id }) => id === "new");
    assert.deepEqual([group.name, group.outer], ["New", { id: "fresh", name: "Fresh" }]);
  });
});

describe("other orders and groups", () => {
  test("every order and group of every collection keeps every entry once", () => {
    for (const name of NAMES) {
      const all = fromAToZ(namesIn(name, ENTRIES[name]));
      for (const { id } of COLLECTIONS[name].orders) {
        for (const group of [null, "none", ...COLLECTIONS[name].groups.map((field) => field.id)]) {
          const shown = namesIn(name, shownIn(show(name, { order: id, group })));
          assert.deepEqual(fromAToZ(shown), all, `${name}, ${id}, ${group}`);
        }
      }
    }
  });

  test("a descending order turns the numbers around, but not the names of equal entries", () => {
    const expected = [...manifest.vocabularies].sort(
      (a, b) => b.termCount - a.termCount || compare(a.title, b.title),
    );
    const { noteOf, groups } = show("lists", { order: "-terms" });
    assert.deepEqual(namesIn("lists", groups[0].entries), namesIn("lists", expected));
    assert.equal(noteOf(expected[0]), String(expected[0].termCount));
  });

  test("groups go with the first order only, unless they were chosen", () => {
    assert.equal(show("lists", { order: "-name" }).groups.length, 1);
    assert.equal(show("lists", { query: "audio" }).groups.length, 1);
    assert.equal(show("lists", { group: "none" }).groups.length, 1);
    const chosen = show("lists", { order: "-name", group: "domain" });
    assert.equal(chosen.groups.length, manifest.vocabDomains.length);
  });
});

describe("filters", () => {
  test("values of one filter widen, filters narrow, as a plain reading of the entries says", () => {
    const dice = createDice(7);
    for (let round = 0; round < 60; round += 1) {
      const filters = randomFilters("lists", dice);
      const { domain, scope, family, universal } = filters;
      const expected = manifest.vocabularies.filter(
        (doc) =>
          (!domain || domain.includes(doc.domainSlug)) &&
          (!scope || doc.scope.some((name) => scope.includes(name))) &&
          (!family || family.includes(doc.familySlug)) &&
          (!universal || doc.scope.includes("Universal")),
      );
      assert.deepEqual(
        namesIn("lists", shownIn(show("lists", { filters, group: "none" }))),
        fromAToZ(namesIn("lists", expected)),
        JSON.stringify(filters),
      );
    }
  });

  test("the number beside a value is what choosing it alone in its filter shows", () => {
    const dice = createDice(11);
    const checkCounts = (name, query, filters) => {
      for (const { id, values, countWithout } of show(name, { filters, query }).filters) {
        const { [id]: _own, ...others } = filters;
        assert.equal(countWithout, show(name, { filters: others, query }).count);
        for (const value of values) {
          const alone = show(name, { query, filters: { ...others, [id]: [value.id] } });
          assert.equal(value.count, alone.count, `${name}, ${id}=${value.id}, "${query}"`);
        }
      }
    };
    for (const name of NAMES) {
      for (let round = 0; round < 12; round += 1) {
        checkCounts(name, dice.pick(["", "test", "review"]), randomFilters(name, dice));
      }
    }
  });

  test("a preset is found by the domain of each of its lists and as one across domains", () => {
    const preset = manifest.vocabPresets.find(({ domainSlug }) => domainSlug === null);
    for (const slug of [...preset.slugs.map((slug) => findVocab(slug).domainSlug), "across"]) {
      const result = show("presets", { filters: { in: [slug] } });
      assert.ok(result.isNarrowed && result.count < manifest.vocabPresets.length, slug);
      assert.ok(
        shownIn(result).some((entry) => entry.preset.id === preset.id),
        slug,
      );
    }
    const [{ slug: stranger }] = manifest.vocabDomains.filter(
      ({ slug }) => !preset.slugs.some((list) => findVocab(list).domainSlug === slug),
    );
    const others = shownIn(show("presets", { filters: { in: [stranger] } }));
    assert.ok(others.every((entry) => entry.preset.id !== preset.id));
  });

  test("a filter that the collection does not have is refused", () => {
    assert.throws(() => show("presets", { filters: { domain: ["ux"] } }), /No such filter: domain/);
  });

  test("a value that nothing has shows nothing and says so", () => {
    const { count, isNarrowed, filters } = show("lists", { filters: { domain: ["nowhere"] } });
    assert.deepEqual([count, isNarrowed], [0, true]);
    assert.equal(describeChosen(filters[0]), "Domain: nowhere");
  });

  test("every value has a name for people", () => {
    for (const name of NAMES) {
      for (const { id, values } of show(name).filters) {
        for (const value of values) {
          assert.doesNotMatch(value.name, /^\d+$|^[a-z]+-[a-z-]+$/, `${name}, ${id}=${value.id}`);
        }
      }
    }
  });

  test("what an address asks for shows the same lists as before and comes back in a link", () => {
    const { slug: domain, familySlug: family } = manifest.vocabDomains[0];
    for (const filter of [{ family }, { domain }, { scope: "Web" }, { scope: "Web", domain }]) {
      for (const asked of [filter, { ...filter, universal: true }]) {
        const { count } = show("lists", { filters: filtersOf(asked) });
        const expected = manifest.vocabularies.filter((doc) => fits(doc, asked));
        assert.equal(count, expected.length, JSON.stringify(asked));
        assert.deepEqual(toListFilter(filtersOf(asked)), asked);
      }
    }
    assert.equal(toListFilter(filtersOf(null)), null);
    assert.deepEqual(toListFilter({ domain: ["local"] }), { domain: "local" });
  });
});

describe("search in a collection", () => {
  test("the best match stands first, unless another order was chosen", () => {
    const byFit = show("lists", { query: "design" });
    assert.equal(byFit.order, "match");
    assert.match(shownIn(byFit)[0].title, /^Design/);
    assert.equal(shownIn(show("lists", { query: "usability" }))[0].slug, "usability");
    const byName = namesIn(
      "lists",
      shownIn(show("lists", { query: "design", order: "name", group: "none" })),
    );
    assert.deepEqual(byName, fromAToZ(byName));
    assert.equal(byName.length, byFit.count);
  });

  test("words are found where they begin, in any case, and all of them must be there", () => {
    const { count } = show("lists", { query: "COLOR contr" });
    assert.ok(count > 0 && count < show("lists", { query: "color" }).count);
    assert.equal(show("lists", { query: "color zzz" }).count, 0);
    assert.equal(show("lists", { query: "  " }).count, manifest.vocabularies.length);
  });

  test("signs without a word are no search", () => {
    for (const query of ["++", " & "]) {
      const { order, groups, isNarrowed } = show("lists", { query });
      const all = show("lists");
      assert.deepEqual([order, groups, isNarrowed], [all.order, all.groups, false], query);
      assert.equal(describeMiss(query, COLLECTIONS.lists.noun), "No lists fit these filters.");
      assert.equal(showAll({ ...DEFAULT_VIEW, query }).query, "");
    }
  });

  test("a preset is found by the name of a list in it", () => {
    const [{ preset, lists }] = ENTRIES.presets;
    const shown = shownIn(show("presets", { query: lists[0].title }));
    assert.ok(shown.some((entry) => entry.preset.id === preset.id));
  });
});

describe("pages", () => {
  const pageSize = 50;
  const paged = prepareCollection({ ...COLLECTIONS.lists, pageSize }, ENTRIES.lists);
  const turn = (view) => applyCollection(paged, { ...DEFAULT_VIEW, ...view });

  test("the pages together are the whole result, in every grouping", () => {
    for (const group of ["none", "domain"]) {
      const { pageCount, count } = turn({ group });
      const shown = [];
      for (let page = 1; page <= pageCount; page += 1) {
        const result = turn({ group, page });
        assert.equal(result.first, shown.length + 1);
        shown.push(...shownIn(result));
        assert.equal(result.last, shown.length);
      }
      assert.equal(pageCount, Math.ceil(count / pageSize));
      assert.deepEqual(shown, shownIn(show("lists", { group })));
    }
  });

  test("a group says how many entries it has, also when a page shows only some", () => {
    const cut = turn({}).groups.at(-1);
    const whole = manifest.vocabularies.filter(({ domainSlug }) => domainSlug === cut.id).length;
    assert.equal(cut.count, whole);
  });

  test("a page that does not exist leads to the nearest", () => {
    const { page, pageCount, groups } = turn({ page: 9999 });
    assert.equal(page, pageCount);
    assert.ok(groups[0].entries.length > 0);
  });

  test("offers at most seven places, always with the first, the last and the open page", () => {
    assert.deepEqual(listPageNumbers(1, 5), [1, 2, 3, 4, 5]);
    assert.deepEqual(listPageNumbers(5, 10), [1, null, 4, 5, 6, null, 10]);
    for (let count = 1; count <= 40; count += 1) {
      for (let page = 1; page <= count; page += 1) {
        const numbers = listPageNumbers(page, count);
        const shown = numbers.filter((number) => number !== null);
        assert.ok(numbers.length <= 7);
        for (const wanted of [1, page, count]) assert.ok(shown.includes(wanted));
        assert.deepEqual(
          shown,
          [...new Set(shown)].sort((a, b) => a - b),
        );
      }
    }
  });
});

describe("what the interface offers", () => {
  const offered = (entries, view = {}) => {
    const { offers, filters } = applyCollection(prepareCollection(COLLECTIONS.lists, entries), {
      ...DEFAULT_VIEW,
      ...view,
    });
    return {
      search: offers.search,
      orders: offers.orders.length > 0,
      groups: offers.groups.length > 0,
      filters: filters.filter(({ isOffered }) => isOffered).map(({ id }) => id),
    };
  };
  const few = manifest.vocabularies.slice(0, 10);

  test("nothing for a handful of entries, everything for many", () => {
    const nothing = { search: false, orders: false, groups: false, filters: [] };
    assert.deepEqual(offered(few), nothing);
    assert.deepEqual(offered(manifest.vocabularies), {
      search: true,
      orders: true,
      groups: true,
      filters: ["domain", "scope"],
    });
  });

  test("what is on always shows, so that nothing hides without a sign", () => {
    assert.equal(offered(few, { query: "a" }).search, true);
    assert.equal(offered(few, { order: "-name" }).orders, true);
    assert.equal(offered(few, { group: "none" }).groups, true);
    assert.deepEqual(offered(few, { filters: { scope: ["Web"] } }).filters, ["scope"]);
  });
});

describe("steps that a person takes", () => {
  const { lists } = COLLECTIONS;

  test("a search begins with the best match, and its order ends with it", () => {
    const typing = searchFor(orderBy(DEFAULT_VIEW, "-terms"), "d");
    assert.equal(currentOrder(lists, typing), "match");
    const sorted = orderBy(typing, "-name");
    assert.equal(currentOrder(lists, searchFor(sorted, "de")), "-name");
    assert.equal(currentOrder(lists, searchFor(sorted, "")), "name");
  });

  test("every step that changes what fits or its order leads back to the first page", () => {
    const far = showPage(DEFAULT_VIEW, 9);
    for (const next of [
      searchFor(far, "x"),
      chooseValues(far, "domain", ["ux"]),
      orderBy(far, "-name"),
      groupBy(far, "none"),
      showAll(far),
    ]) {
      assert.equal(next.page, 1);
    }
  });

  test("showing everything removes words and filters and keeps order and groups", () => {
    const view = { ...DEFAULT_VIEW, filters: { domain: ["ux"] }, order: "-name", group: "domain" };
    assert.deepEqual(showAll({ ...view, page: 3 }), { ...view, filters: {} });
    assert.equal(showAll(searchFor(view, "x")).query, "");
    assert.deepEqual(chooseValues(view, "domain", []).filters, {});
  });
});

describe("a view that is written down", () => {
  test("comes back as it was, for every collection, filter, order and group", () => {
    for (const name of NAMES) {
      const description = COLLECTIONS[name];
      const views = [
        DEFAULT_VIEW,
        { ...DEFAULT_VIEW, query: "R&D, 50 % = ?", page: 3 },
        ...description.orders.map(({ id }) => orderBy(DEFAULT_VIEW, id)),
        ...description.orders.map(({ id }) => orderBy(searchFor(DEFAULT_VIEW, "x"), id)),
        ...["none", ...description.groups.map(({ id }) => id)].map((id) =>
          groupBy(DEFAULT_VIEW, id),
        ),
        ...show(name).filters.map(({ id, values }) =>
          chooseValues(
            DEFAULT_VIEW,
            id,
            values.map((value) => value.id),
          ),
        ),
      ];
      for (const view of views) {
        const written = formatView(description, view);
        const again = readView(description, written);
        assert.equal(formatView(description, again), written);
        assert.deepEqual(shownIn(show(name, again)), shownIn(show(name, view)), written);
      }
    }
  });

  test("names only what differs from the start, and ignores what makes no sense", () => {
    const { lists } = COLLECTIONS;
    assert.equal(formatView(lists, orderBy(DEFAULT_VIEW, "name")), "");
    assert.equal(formatView(lists, orderBy(DEFAULT_VIEW, "-name")), "sort=-name");
    assert.equal(formatView(lists, groupBy(DEFAULT_VIEW, "domain")), "");
    assert.equal(formatView(lists, groupBy(DEFAULT_VIEW, "none")), "group=none");
    assert.deepEqual(readView(lists, "sort=x&group=x&page=-1&domain=,,&other=1"), DEFAULT_VIEW);
    assert.deepEqual(readView(lists, "sort=match"), DEFAULT_VIEW);
    assert.equal(readView(lists, "find=usability&sort=match").order, "match");
  });
});

describe("words", () => {
  const noun = { one: "term", many: "terms" };
  test("say how much is there, how much fits and how much is shown", () => {
    const page = { count: 9622, total: 9622, isNarrowed: false, first: 1, last: 100 };
    assert.equal(describeResult({ ...page, pageCount: 97 }, noun), "9,622 terms, 1 to 100 shown");
    assert.equal(
      describeResult({ ...page, count: 40, isNarrowed: true, last: 40, pageCount: 1 }, noun),
      "40 of 9,622 terms",
    );
    assert.equal(describeResult({ ...page, count: 1, total: 1, pageCount: 1 }, noun), "1 term");
    assert.equal(describeMiss(" foo ", noun), "No terms fit “foo”.");
    assert.equal(describeMiss("", noun), "No terms fit these filters.");
  });
});
