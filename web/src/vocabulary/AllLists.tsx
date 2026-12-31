import { Icon } from "../controls/Icons.tsx";
import { type AppRoute, href, TAB_STARTS } from "../domain/addresses.ts";
import type { VocabDoc } from "../domain/types.ts";
import { matchesListFilter } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { ListsBar } from "./ListRows.tsx";

type AllListsRoute = Extract<AppRoute, { readonly kind: "vocab-lists" }>;

const CHOOSE_FOR_ME = href({
  kind: "prompt",
  slug: "select-domain-vocabulary",
});

function Names({ docs }: { readonly docs: readonly VocabDoc[] }) {
  const { lists } = useApp();
  return (
    <ul className="list-names">
      {docs.map(({ slug, domainSlug, title }) => {
        const on = lists.on.includes(slug);
        return (
          <li key={slug}>
            <a href={href({ kind: "vocab-list", domainSlug, slug })} data-on={on || undefined}>
              {title}
              {on ? (
                <>
                  <Icon name="check" />
                  <span className="unseen"> (on)</span>
                </>
              ) : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Every list by name, under its domain. */
export function AllLists({ route }: { readonly route: AllListsRoute }) {
  const { vocab } = useApp();
  const { filter } = route;
  const all = vocab.allVocabs;
  const shown = filter ? all.filter((doc) => matchesListFilter(doc, filter)) : all;
  const own = shown.filter(({ isLocal }) => isLocal);
  return (
    <>
      <PageHead
        title="Vocabulary"
        lead={
          <>
            Terms of the trade, so that an agent knows what good looks like. Open a list to copy it,
            or switch lists on to copy several at once or with a prompt. Not sure which?{" "}
            <a href={CHOOSE_FOR_ME}>Let an agent choose</a>
          </>
        }
      />
      {filter ? (
        <p className="page-note lists-filter">
          This link shows {shown.length} of {all.length} lists.{" "}
          <a href={href(TAB_STARTS.vocabulary)}>Show all</a>
        </p>
      ) : null}
      {own.length > 0 ? (
        <section className="domain-names">
          <h2>Your lists</h2>
          <Names docs={own} />
        </section>
      ) : null}
      {manifest.vocabDomains.map(({ slug, title }) => {
        const docs = shown.filter((doc) => doc.domainSlug === slug && !doc.isLocal);
        return docs.length > 0 ? (
          <section key={slug} className="domain-names">
            <h2>
              <a href={href({ kind: "vocab-domain", domainSlug: slug })}>{title}</a>
            </h2>
            <Names docs={docs} />
          </section>
        ) : null;
      })}
      <ListsBar route={route} />
    </>
  );
}
