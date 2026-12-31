import type { AppRoute } from "../domain/addresses.ts";
import type { VocabDoc } from "../domain/types.ts";
import { presetMatchesDomain } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { SIGN } from "../frame/places.ts";
import { manifest } from "../library.ts";
import { domainLook } from "../look/look.ts";
import { ListGroup } from "./ListGroup.tsx";
import { AllOfThem, ListRows, ListsBar, PresetRows } from "./ListRows.tsx";

type DomainRoute = Extract<AppRoute, { readonly kind: "vocab-domain" }>;

const LIST_BY_SLUG = new Map(manifest.vocabularies.map((doc) => [doc.slug, doc]));

const byTitle = (a: VocabDoc, b: VocabDoc) => a.title.localeCompare(b.title, "en");

export function DomainPage({ route }: { readonly route: DomainRoute }) {
  const { vocab } = useApp();
  const domain = manifest.vocabDomains.find(({ slug }) => slug === route.domainSlug);
  if (!domain) return null;
  const { slug, title, summary } = domain;
  const { hue } = domainLook(slug);
  const docs = manifest.vocabularies.filter(({ domainSlug }) => domainSlug === slug);
  const groups = [...new Set(docs.map(({ subGroup }) => subGroup))];
  const presets = vocab.allVocabPresets.filter((preset) =>
    presetMatchesDomain(preset, slug, LIST_BY_SLUG),
  );
  return (
    <>
      <PageHead
        title={title}
        lead={summary}
        actions={<AllOfThem name={`all lists of ${title}`} docs={docs} />}
      />
      {groups.map((group) => {
        const inGroup = docs.filter(({ subGroup }) => subGroup === group).sort(byTitle);
        return (
          <ListGroup
            key={group}
            hue={hue}
            name={groups.length > 1 ? group : undefined}
            tools={
              inGroup.length > 1 ? (
                <AllOfThem name={`all lists of ${group}`} docs={inGroup} />
              ) : null
            }
          >
            <ListRows docs={inGroup} />
          </ListGroup>
        );
      })}
      {presets.length > 0 ? (
        <ListGroup
          hue={hue}
          icon={SIGN.presets.icon}
          name="Presets in this domain"
          tools={<small>{presets.length}</small>}
        >
          <PresetRows presets={presets} />
        </ListGroup>
      ) : null}
      <ListsBar route={route} page={{ name: title, slugs: docs.map((doc) => doc.slug) }} />
    </>
  );
}
