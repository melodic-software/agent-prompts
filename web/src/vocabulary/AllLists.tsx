import { useMemo } from "react";

import { CollectionBand, CollectionBox } from "../collection/CollectionBand.tsx";
import { CollectionSection } from "../collection/CollectionSection.tsx";
import { type AskedFilters, useCollection } from "../collection/useCollection.ts";
import { type AppRoute, href, OWN_DOMAIN, TAB_STARTS } from "../domain/addresses.ts";
import type { CollectionGroup } from "../domain/collectionResult.ts";
import { formatView, readView } from "../domain/collectionView.ts";
import { describeLists, filtersOf, toListFilter } from "../domain/collectionVocabulary.ts";
import type { VocabDoc } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { domainLook, familyLook, KIND } from "../look/look.ts";
import { ListsBar } from "./ListRows.tsx";

type AllListsRoute = Extract<AppRoute, { readonly kind: "vocab-lists" }>;

const LISTS = describeLists(manifest.vocabDomains);
const CHOOSE_FOR_ME = href({ kind: "prompt", slug: "select-domain-vocabulary" });

function splitFilters({ filter }: AllListsRoute) {
  const { family, universal, ...own } = filtersOf(filter);
  const fixed = { ...(family ? { family } : {}), ...(universal ? { universal } : {}) };
  return { fixed, own };
}

function askedIn(route: AllListsRoute): AskedFilters {
  const { fixed: filters, own } = splitFilters(route);
  return {
    filters,
    hrefToAll: Object.keys(filters).length > 0 ? href(TAB_STARTS.vocabulary) : "",
    hrefWithout(id) {
      const others = Object.fromEntries(Object.entries(filters).filter(([name]) => name !== id));
      return href({ kind: "vocab-lists", filter: toListFilter({ ...own, ...others }) });
    },
  };
}

interface NamesProps {
  readonly docs: readonly VocabDoc[];
  readonly noteOf: ((doc: VocabDoc) => string) | undefined;
  readonly hasSign?: boolean;
}

function Names({ docs, noteOf, hasSign = false }: NamesProps) {
  const { lists } = useApp();
  return (
    <ul className="collection-names">
      {docs.map((doc) => {
        const { slug, domainSlug, title } = doc;
        const look = domainLook(domainSlug);
        const on = lists.on.includes(slug);
        const sign = hasSign ? <Icon name={look.icon} /> : null;
        return (
          <li key={slug} data-hue={look.hue}>
            <a href={href({ kind: "vocab-list", domainSlug, slug })} data-on={on || undefined}>
              {on ? <Icon name="check" /> : sign}
              <span>
                {title}
                {on ? <span className="unseen"> (on)</span> : null}
              </span>
              {noteOf ? <small>{noteOf(doc)}</small> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

type Group = CollectionGroup<VocabDoc>;

interface GroupsProps {
  readonly groups: readonly Group[];
  readonly noteOf: NamesProps["noteOf"];
}

function Family({ groups, noteOf }: GroupsProps) {
  const outer = groups[0]?.outer;
  const count = groups.reduce((sum, group) => sum + group.count, 0);
  if (!outer || outer.id === OWN_DOMAIN) {
    return (
      <CollectionBand
        group={outer ? { name: outer.name, look: KIND.own } : undefined}
        count={count}
      >
        <Names docs={groups.flatMap(({ entries }) => entries)} noteOf={noteOf} hasSign={!outer} />
      </CollectionBand>
    );
  }
  const { id, name } = outer;
  const domains = manifest.vocabDomains.filter(({ familySlug }) => familySlug === id);
  return (
    <CollectionBand
      group={{
        name,
        look: familyLook(id),
        hues: domains.map(({ slug }) => domainLook(slug).hue),
        href: href({ kind: "vocab-lists", filter: { family: id } }),
      }}
      count={count}
    >
      <div className="collection-boxes">
        {groups.map(({ id: domainSlug, name: title, count: inDomain, entries }) => (
          <CollectionBox
            key={domainSlug}
            group={{
              name: title,
              look: domainLook(domainSlug),
              href: href({ kind: "vocab-domain", domainSlug }),
            }}
            count={inDomain}
          >
            <Names docs={entries} noteOf={noteOf} />
          </CollectionBox>
        ))}
      </div>
    </CollectionBand>
  );
}

/** Every list by name: the families, in them their domains, and in these the lists. */
export function AllLists({ route }: { readonly route: AllListsRoute }) {
  const { vocab, restate } = useApp();
  const asked = useMemo(() => askedIn(route), [route]);
  const collection = useCollection({
    description: LISTS,
    entries: vocab.allVocabs,
    written: formatView(LISTS, {
      ...readView(LISTS, route.view ?? ""),
      filters: splitFilters(route).own,
    }),
    onWrite(written) {
      const { filters, ...view } = readView(LISTS, written);
      restate({
        kind: "vocab-lists",
        filter: toListFilter({ ...filters, ...asked.filters }),
        view: formatView(LISTS, { ...view, filters: {} }),
      });
    },
    asked,
  });
  const { groups, noteOf } = collection.result;
  const families = [...new Set(groups.map(({ outer }) => outer?.id))];
  return (
    <>
      <CollectionSection
        collection={collection}
        head={
          <PageHead
            title="Vocabulary"
            lead={
              <>
                Terms of the trade, so that an agent knows what good looks like. Open a list to copy
                it, or switch lists on to copy several at once or with a prompt. Not sure which?{" "}
                <a href={CHOOSE_FOR_ME}>Let an agent choose</a>
              </>
            }
          />
        }
      >
        {families.map((id) => (
          <Family
            key={id ?? "all"}
            groups={groups.filter(({ outer }) => outer?.id === id)}
            noteOf={noteOf}
          />
        ))}
      </CollectionSection>
      <ListsBar route={route} />
    </>
  );
}
