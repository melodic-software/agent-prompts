import { useMemo } from "react";

import { CollectionBand } from "../collection/CollectionBand.tsx";
import { CollectionSection } from "../collection/CollectionSection.tsx";
import { useCollection } from "../collection/useCollection.ts";
import { CopyButton } from "../controls/CopyButton.tsx";
import { type AppRoute, href } from "../domain/addresses.ts";
import { applyCollection, prepareCollection } from "../domain/collectionResult.ts";
import { DEFAULT_VIEW, formatView, readView } from "../domain/collectionView.ts";
import {
  describeLists,
  describePresets,
  type PresetEntry,
  toPresetEntries,
} from "../domain/collectionVocabulary.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import type { VocabPreset } from "../domain/types.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { SIGN } from "../frame/places.ts";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { domainLook, KIND, type Look } from "../look/look.ts";
import { AllOfThem, ListRows, ListsBar } from "./ListRows.tsx";
import { chooseLists } from "./listCopies.ts";

type PresetsRoute = Extract<AppRoute, { readonly kind: "vocab-presets" }>;
type PresetRoute = Extract<AppRoute, { readonly kind: "vocab-preset" }>;

const PRESETS = describePresets(manifest.vocabDomains);
const LISTS = describeLists(manifest.vocabDomains);

function presetLook({ isCustom, domainSlug }: VocabPreset): Look {
  if (isCustom) return KIND.own;
  return domainSlug ? domainLook(domainSlug) : SIGN.presets;
}

function PresetTile({ preset, lists }: PresetEntry) {
  const { id, name, summary, slugs } = preset;
  const look = presetLook(preset);
  return (
    <article className="collection-tile" data-hue={look.hue}>
      <Icon name={look.icon} />
      <a href={href({ kind: "vocab-preset", presetId: id })}>
        <b>{name}</b>
        <span>{summary || lists.map(({ title }) => title).join(", ")}</span>
      </a>
      <CopyButton name={name} request={chooseLists({ slugs })} />
      <small>{pluralizeLists(lists.length)}</small>
    </article>
  );
}

export function PresetsPage({ route }: { readonly route: PresetsRoute }) {
  const { vocab, restate } = useApp();
  const { allVocabPresets, allVocabs } = vocab;
  const entries = useMemo(
    () => toPresetEntries(allVocabPresets, allVocabs),
    [allVocabPresets, allVocabs],
  );
  const collection = useCollection({
    description: PRESETS,
    entries,
    view: readView(PRESETS, route.view ?? ""),
    onChange: (view) => restate({ kind: "vocab-presets", view: formatView(PRESETS, view) }),
  });
  return (
    <>
      <CollectionSection
        collection={collection}
        head={<PageHead title="Presets" lead="Lists that belong together for one kind of work." />}
      >
        {collection.result.groups.map(({ id, name, count, entries: inGroup }) => (
          <CollectionBand
            key={id}
            group={name && inGroup[0] ? { name, look: presetLook(inGroup[0].preset) } : undefined}
            count={count}
          >
            <div className="collection-tiles">
              {inGroup.map((entry) => (
                <PresetTile key={entry.preset.id} {...entry} />
              ))}
            </div>
          </CollectionBand>
        ))}
      </CollectionSection>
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
  const { groups } = applyCollection(prepareCollection(LISTS, docs), DEFAULT_VIEW);
  return (
    <>
      <PageHead
        title={name}
        lead={summary}
        actions={
          <>
            {isCustom ? (
              <button
                type="button"
                className="text-button"
                onClick={() => vocab.deleteCustomPreset(id)}
              >
                Delete
              </button>
            ) : null}
            <AllOfThem name={`all lists of ${name}`} docs={docs} />
          </>
        }
      />
      <div className="collection-bands">
        {groups.map(({ id: domain, name: title, count, entries }) => (
          <CollectionBand
            key={domain}
            group={{ name: title, look: domainLook(domain) }}
            count={count}
          >
            <ListRows docs={entries} />
          </CollectionBand>
        ))}
      </div>
      <ListsBar route={route} page={{ name, slugs: docs.map(({ slug }) => slug) }} />
    </>
  );
}
