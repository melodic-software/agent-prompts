import { useMemo } from "react";

import { href, TAB_STARTS } from "../domain/addresses.ts";
import type { VocabDoc } from "../domain/types.ts";
import { parseVocabSections } from "../domain/vocabSections.ts";
import { useApp } from "../frame/AppContext.tsx";
import { SIGN } from "../frame/places.ts";
import { type Entry, SideList } from "../frame/SideList.tsx";
import { useSectionInView } from "../frame/useSectionInView.ts";
import { manifest } from "../library.ts";
import { domainLook, KIND } from "../look/look.ts";

const DOMAINS_BY_NAME = manifest.vocabDomains.toSorted((a, b) =>
  a.title.localeCompare(b.title, "en"),
);

export function VocabularyList() {
  const { route, vocab, lists, openWindow } = useApp();
  const { allVocabs, allVocabPresets } = vocab;
  const openList =
    route.kind === "vocab-list" ? allVocabs.find(({ slug }) => slug === route.slug) : undefined;
  const openDomain = route.kind === "vocab-domain" ? route.domainSlug : openList?.domainSlug;
  const content = openList?.content ?? "";
  const sections = useMemo(() => parseVocabSections(content), [content]);
  const inView = useSectionInView(sections.map(({ id }) => id));

  const listEntry = ({ slug, domainSlug, title }: VocabDoc): Entry => {
    const isOpen = slug === openList?.slug;
    const target = { kind: "vocab-list", domainSlug, slug } as const;
    return {
      label: title,
      href: href(target),
      current: isOpen,
      on: lists.on.includes(slug),
      inside: isOpen
        ? sections.map((section) => ({
            label: section.title,
            href: href({ ...target, section: section.id }),
            note: String(section.items.length),
            current: section.id === inView,
            isSection: true,
          }))
        : [],
    };
  };
  const own = allVocabs.filter(({ isLocal }) => isLocal);
  const inDomain = (domain: string) =>
    allVocabs.filter(({ domainSlug, isLocal }) => domainSlug === domain && !isLocal);
  return (
    <SideList
      label="Vocabulary"
      groups={[
        {
          title: "",
          items: [
            {
              label: "All lists",
              look: KIND.vocabulary,
              href: href(TAB_STARTS.vocabulary),
              note: String(allVocabs.length),
              current: route.kind === "vocab-lists",
            },
            {
              label: "Presets",
              look: SIGN.presets,
              href: href({ kind: "vocab-presets" }),
              note: String(allVocabPresets.length),
              current: route.kind === "vocab-presets" || route.kind === "vocab-preset",
            },
            {
              label: "Flows",
              look: SIGN.flows,
              href: href({ kind: "vocab-flows" }),
              note: String(manifest.vocabFlows.length),
              current: route.kind === "vocab-flows" || route.kind === "vocab-flow",
            },
          ],
        },
        ...(own.length > 0
          ? [{ title: "Your lists", look: KIND.own, items: own.map(listEntry) }]
          : []),
        {
          title: "Domains",
          items: DOMAINS_BY_NAME.map(({ slug, title, vocabCount }) => ({
            label: title,
            look: domainLook(slug),
            href: href({ kind: "vocab-domain", domainSlug: slug }),
            note: String(vocabCount),
            current: route.kind === "vocab-domain" && route.domainSlug === slug,
            inside: slug === openDomain ? inDomain(slug).map(listEntry) : [],
          })),
        },
      ]}
      action={{ label: "New list", run: () => openWindow({ kind: "edit-list" }) }}
    />
  );
}
