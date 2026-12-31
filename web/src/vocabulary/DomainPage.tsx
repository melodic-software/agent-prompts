import type { AppRoute } from "../domain/addresses.ts";
import { useApp } from "../frame/AppContext.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { AllOfThem, ListRows, ListsBar, PresetRows } from "./ListRows.tsx";

type DomainRoute = Extract<AppRoute, { readonly kind: "vocab-domain" }>;

export function DomainPage({ route }: { readonly route: DomainRoute }) {
  const { vocab } = useApp();
  const domain = manifest.vocabDomains.find(({ slug }) => slug === route.domainSlug);
  if (!domain) return null;
  const { slug, title, summary } = domain;
  const docs = manifest.vocabularies.filter(({ domainSlug }) => domainSlug === slug);
  const groups = [...new Set(docs.map(({ subGroup }) => subGroup))];
  const presets = vocab.allVocabPresets.filter(({ domainSlug }) => domainSlug === slug);
  return (
    <>
      <PageHead title={title} lead={summary} />
      <AllOfThem name={`all lists of ${title}`} docs={docs} />
      {groups.map((group) => {
        const inGroup = docs.filter(({ subGroup }) => subGroup === group);
        return (
          <section key={group} className="list-group">
            {groups.length > 1 ? (
              <h2>
                {group} <small className="muted">{inGroup.length}</small>
              </h2>
            ) : null}
            <ListRows docs={inGroup} />
          </section>
        );
      })}
      {presets.length > 0 ? (
        <section className="list-group">
          <h2>
            Presets in this domain <small className="muted">{presets.length}</small>
          </h2>
          <PresetRows presets={presets} />
        </section>
      ) : null}
      <ListsBar route={route} page={{ name: title, slugs: docs.map((doc) => doc.slug) }} />
    </>
  );
}
