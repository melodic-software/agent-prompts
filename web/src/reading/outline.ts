import { type MarkdownNode, parseMarkdown } from "../domain/markdown.ts";

export interface Heading {
  readonly id: string;
  readonly title: string;
}

export interface Section extends Heading {
  readonly inside: readonly Heading[];
}

interface Outline {
  readonly sections: readonly Section[];
  readonly repeatsTitle: boolean;
  readonly headingOffset: 0 | 1;
}

const plainText = (nodes: readonly MarkdownNode[]): string =>
  nodes
    .map((node) => {
      if ("text" in node) return node.text;
      return "children" in node ? plainText(node.children) : " ";
    })
    .join("");

export function outlineOf(content: string, title: string): Outline {
  const nodes = parseMarkdown(content);
  const headings = nodes.flatMap((node) =>
    node.type === "heading"
      ? [{ id: node.id, title: plainText(node.children), level: node.level }]
      : [],
  );
  const sections: (Heading & { readonly inside: Heading[] })[] = [];
  for (const { id, title: name, level } of headings) {
    const parent = level === 3 ? sections.at(-1) : undefined;
    if (parent) parent.inside.push({ id, title: name });
    else if (level === 2 || level === 3) sections.push({ id, title: name, inside: [] });
  }
  const [first] = nodes;
  const repeatsTitle =
    first?.type === "heading" && first.level === 1 && plainText(first.children) === title;
  const titles = headings.filter(({ level }) => level === 1).length;
  return { sections, repeatsTitle, headingOffset: titles > Number(repeatsTitle) ? 1 : 0 };
}

export const idsOf = (sections: readonly Section[]): readonly string[] =>
  sections.flatMap(({ id, inside }) => [id, ...inside.map((heading) => heading.id)]);

interface RulesSection {
  readonly start: number;
  readonly title: string;
}

/** The headings in the person's own text, without the comments in its code. */
export function rulesSectionsOf(text: string): readonly RulesSection[] {
  const found: RulesSection[] = [];
  let start = 0;
  let isCode = false;
  for (const line of text.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) isCode = !isCode;
    const title = isCode ? undefined : /^#{1,3}\s+(\S.*)$/.exec(line)?.[1];
    if (title) found.push({ start, title });
    start += line.length + 1;
  }
  return found;
}
