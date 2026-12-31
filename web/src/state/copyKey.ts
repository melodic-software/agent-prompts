type CopyTarget = { readonly slug: string } | { readonly press: () => void };

const OUT_OF_REACH = "[hidden], [inert], dialog:not([open])";

function findFront(): ParentNode {
  return Array.from(document.querySelectorAll("dialog[open]")).at(-1) ?? document;
}

function readSlug(element: Element | null | undefined): string {
  return element?.getAttribute("data-copy-slug") ?? "";
}

function findReachable<T extends Element>(front: ParentNode, selector: string): T | undefined {
  return Array.from(front.querySelectorAll<T>(selector)).find(
    (element) => !element.closest(OUT_OF_REACH),
  );
}

/** What the copy key stands for: the row of a prompt with the focus or the mark, else the main Copy in front. */
export function findCopyTarget(): CopyTarget | null {
  const front = findFront();
  const slug =
    readSlug(findReachable(front, '[data-copy-slug][aria-selected="true"]')) ||
    readSlug(document.activeElement?.closest("[data-copy-slug]"));
  if (slug) return { slug };
  const main = findReachable<HTMLButtonElement>(front, "[data-main-copy]:enabled");
  return main ? { press: () => main.click() } : null;
}
