import type { AppRoute } from "../domain/addresses.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { AllOfThem, ListRows, ListsBar, PresetRows } from "./ListRows.tsx";

type PresetsRoute = Extract<AppRoute, { readonly kind: "vocab-presets" }>;
type PresetRoute = Extract<AppRoute, { readonly kind: "vocab-preset" }>;

export function PresetsPage({ route }: { readonly route: PresetsRoute }) {
  const { allVocabPresets } = useApp().vocab;
  const shipped = allVocabPresets.filter(({ isCustom }) => !isCustom);
  const groups = [
    {
      title: "Your presets",
      presets: allVocabPresets.filter(({ isCustom }) => isCustom),
    },
    {
      title: "Across domains",
      presets: shipped.filter(({ domainSlug }) => !domainSlug),
    },
    ...manifest.vocabDomains.map(({ slug, title }) => ({
      title,
      presets: shipped.filter(({ domainSlug }) => domainSlug === slug),
    })),
  ].filter(({ presets }) => presets.length > 0);
  return (
    <>
      <PageHead title="Presets" lead="Lists that belong together for one kind of work." />
      {groups.map(({ title, presets }) => (
        <section key={title} className="list-group">
          <h2>{title}</h2>
          <PresetRows presets={presets} />
        </section>
      ))}
      <ListsBar route={route} />
    </>
  );
}

export function PresetPage({ route }: { readonly route: PresetRoute }) {
  const { vocab } = useApp();
  const preset = vocab.allVocabPresets.find(({ id }) => id === route.presetId);
  if (!preset) return null;
  const { id, name, summary, isCustom } = preset;
  const docs = resolveVocabDocs(vocab.allVocabs, preset.slugs);
  return (
    <>
      <PageHead
        title={name}
        lead={summary}
        actions={
          isCustom ? (
            <button
              type="button"
              className="text-button"
              onClick={() => vocab.deleteCustomPreset(id)}
            >
              Delete
            </button>
          ) : null
        }
      />
      <AllOfThem name={`all lists of ${name}`} docs={docs} />
      <section className="list-group">
        <ListRows docs={docs} />
      </section>
      <ListsBar route={route} page={{ name, slugs: docs.map(({ slug }) => slug) }} />
    </>
  );
}
