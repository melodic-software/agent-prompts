import { useMemo } from "react";

import { type AppRoute, href, rulePathOf } from "../domain/addresses.ts";
import { type MarkdownNode, parseMarkdown } from "../domain/markdown.ts";
import type { Manifest, RuleDoc } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { type Entry, type EntryGroup, SideList } from "../frame/SideList.tsx";
import { useSectionInView } from "../frame/useSectionInView.ts";
import { manifest } from "../library.ts";
import { KIND, textLook } from "../look/look.ts";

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

interface Heading {
  readonly id: string;
  readonly title: string;
  readonly level: number;
}

const plainText = (nodes: readonly MarkdownNode[]): string =>
  nodes
    .map((node) => {
      if ("text" in node) return node.text;
      return "children" in node ? plainText(node.children) : " ";
    })
    .join("");

const headingsOf = (content: string): readonly Heading[] =>
  parseMarkdown(content).flatMap((node) =>
    node.type === "heading" && (node.level === 2 || node.level === 3)
      ? [{ id: node.id, title: plainText(node.children), level: node.level }]
      : [],
  );

function nest(headings: readonly Heading[], toEntry: (heading: Heading) => Entry): Entry[] {
  const entries: (Entry & { inside: Entry[] })[] = [];
  for (const heading of headings) {
    const entry = { ...toEntry(heading), inside: [] };
    const parent = heading.level === 3 ? entries.at(-1) : undefined;
    if (parent) parent.inside.push(entry);
    else entries.push(entry);
  }
  return entries;
}

const RULE_GROUPS = [
  ["Rules, for the agent", ["Core rules", "References"]],
  ["Workflows", ["Workflows"]],
  ["Adapters", ["Adapters"]],
  ["Starters", ["Starters"]],
] as const;

export function ReadingList() {
  const { route } = useApp();
  const open = findOpenText(route);
  const content = open?.content ?? "";
  const headings = useMemo(() => headingsOf(content), [content]);
  const inView = useSectionInView(headings.map(({ id }) => id));
  const textEntry = (id: string, label: string, target: AppRoute): Entry => {
    const isOpen = id === open?.id;
    return {
      label,
      href: href(target),
      current: isOpen,
      inside: isOpen
        ? nest(headings, (heading) => ({
            label: heading.title,
            href: href({ ...target, section: heading.id } as AppRoute),
            current: heading.id === inView,
            isSection: true,
          }))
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
      title: "Guides, for you",
      look: textLook("Guides"),
      items: manifest.guides.map(({ id, slug, title }) =>
        textEntry(id, title, { kind: "guide", slug }),
      ),
    },
    ...RULE_GROUPS.map(([title, names]) => ({
      title,
      look: textLook(names[0]),
      items: manifest.rulesDocs
        .filter(({ group }) => (names as readonly string[]).includes(group))
        .map((doc) =>
          textEntry(doc.id, doc.title, { kind: "rule", rulePath: rulePathOf(doc.path) }),
        ),
    })),
  ];
  return <SideList label="Rules and guides" groups={groups} />;
}
