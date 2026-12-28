import type { VocabDensity, VocabDoc, VocabInspectContext } from "../domain/types.ts";
import { getRelatedVocabs } from "../domain/vocabulary.ts";
import { VocabCard, VocabCompactRow } from "./VocabCard.tsx";

interface VocabDocItemsProps {
  readonly docs: readonly VocabDoc[];
  readonly density: VocabDensity;
  readonly sectionLabel?: string;
  readonly showDomainBadge: boolean;
  readonly inspectContext: VocabInspectContext;
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
}

export function VocabDocItems(props: VocabDocItemsProps) {
  const { docs, density, sectionLabel, showDomainBadge, inspectContext, selectedVocabSet } = props;
  const Wrapper = sectionLabel ? "section" : "div";
  return (
    <Wrapper
      className={density === "cards" ? "vocab-cards-grid" : "vocab-compact-list"}
      aria-label={sectionLabel}
    >
      {docs.map((doc) => {
        const shared = {
          doc,
          selected: selectedVocabSet.has(doc.slug),
          onToggleSelect: props.onToggleSelect,
          onInspect: (slug: string) => props.onInspect(slug, inspectContext),
          onCopySingle: props.onCopySingle,
        };
        if (density !== "cards") return <VocabCompactRow key={doc.slug} {...shared} />;
        const rel = getRelatedVocabs(
          doc.slug,
          props.allVocabs,
          props.relatedGraph,
          props.vocabBySlug,
        );
        return (
          <VocabCard
            key={doc.slug}
            {...shared}
            showDomainBadge={showDomainBadge}
            relatedDocs={[...rel.sameDomain, ...rel.crossDomain]}
          />
        );
      })}
    </Wrapper>
  );
}
