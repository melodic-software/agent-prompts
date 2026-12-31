import { href } from "../domain/addresses.ts";
import { GENERAL_SLUG } from "../domain/sources.ts";
import type { PromptItem } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { type Entry, SideList } from "../frame/SideList.tsx";
import { categoryLook, KIND } from "../look/look.ts";

const byTitle = (a: PromptItem, b: PromptItem) => a.title.localeCompare(b.title, "en");

/** General session, what is pinned, the person's own prompts, then the categories. */
export function PromptList() {
  const { allPrompts, pinned, selectedItem, openWindow } = useApp();
  const toEntry = ({ slug, title }: PromptItem): Entry => ({
    label: title,
    href: href({ kind: "prompt", slug }),
    current: slug === selectedItem.slug,
  });
  const sorted = allPrompts.filter(({ slug }) => slug !== GENERAL_SLUG).toSorted(byTitle);
  const top = [
    ...allPrompts.filter(({ slug }) => slug === GENERAL_SLUG),
    ...sorted.filter(({ slug }) => pinned.has(slug)),
  ];
  const rest = sorted.filter(({ slug }) => !pinned.has(slug));
  const own = rest.filter(({ isLocal }) => isLocal);
  const shipped = rest.filter(({ isLocal }) => !isLocal);
  const categories = [...new Set(shipped.map(({ category }) => category))].sort((a, b) =>
    a.localeCompare(b, "en"),
  );
  return (
    <SideList
      label="Prompts"
      groups={[
        { title: "", items: top.map(toEntry) },
        ...(own.length > 0
          ? [{ title: "Your prompts", look: KIND.own, items: own.map(toEntry) }]
          : []),
        ...categories.map((category) => ({
          title: category,
          look: categoryLook(category),
          items: shipped.filter((item) => item.category === category).map(toEntry),
        })),
      ]}
      action={{ label: "New prompt", run: () => openWindow({ kind: "edit-prompt" }) }}
    />
  );
}
