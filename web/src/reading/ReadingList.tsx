import { useMemo } from "react";

import { type AppRoute, href, rulePathOf } from "../domain/addresses.ts";
import type { Manifest, RuleDoc } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { type Entry, type EntryGroup, SideList } from "../frame/SideList.tsx";
import { useSectionInView } from "../frame/useSectionInView.ts";
import { manifest } from "../library.ts";
import { KIND, textLook } from "../look/look.ts";
import { type Heading, idsOf, outlineOf } from "./outline.ts";
import { useSectionsBeside } from "./useSectionsBeside.ts";

type Guide = Manifest["guides"][number];

/** The rule or guide that an address opens. */
export function findOpenText(route: AppRoute): RuleDoc | Guide | null {
  if (route.kind === "rule") {
    return manifest.rulesDocs.find(({ path }) => rulePathOf(path) === route.rulePath) ?? null;
  }
  if (route.kind === "guide") {
    return manifest.guides.find(({ slug }) => slug === route.slug) ?? null;
  }
  return null;
}

const RULE_GROUPS = [...new Set(manifest.rulesDocs.map(({ group }) => group))];

export function ReadingList() {
  const { route } = useApp();
  const open = findOpenText(route);
  const { content = "", title: openTitle = "" } = open ?? {};
  const { sections } = useMemo(() => outlineOf(content, openTitle), [content, openTitle]);
  const listed = useSectionsBeside() ? [] : sections;
  const inView = useSectionInView(idsOf(listed));
  const textEntry = (id: string, label: string, target: AppRoute): Entry => {
    const isOpen = id === open?.id;
    const toEntry = (heading: Heading): Entry => ({
      label: heading.title,
      href: href({ ...target, section: heading.id } as AppRoute),
      current: heading.id === inView,
      isSection: true,
    });
    return {
      label,
      href: href(target),
      current: isOpen,
      inside: isOpen
        ? listed.map((section) => ({ ...toEntry(section), inside: section.inside.map(toEntry) }))
        : [],
    };
  };
  const groups: EntryGroup[] = [
    {
      title: "",
      items: [
        {
          label: "Your rules",
          look: KIND.own,
          href: href({ kind: "own-rules" }),
          current: route.kind === "own-rules",
        },
      ],
    },
    {
      title: "Guides",
      look: textLook("Guides"),
      items: manifest.guides.map(({ id, slug, title }) =>
        textEntry(id, title, { kind: "guide", slug }),
      ),
    },
    ...RULE_GROUPS.map((name) => ({
      title: name,
      look: textLook(name),
      items: manifest.rulesDocs
        .filter(({ group }) => group === name)
        .map((doc) =>
          textEntry(doc.id, doc.title, { kind: "rule", rulePath: rulePathOf(doc.path) }),
        ),
    })),
  ];
  return <SideList label="Rules and guides" groups={groups} />;
}
