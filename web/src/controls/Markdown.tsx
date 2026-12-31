import { createElement, type ReactNode, useId, useMemo } from "react";

import { type AppRoute, href } from "../domain/addresses.ts";
import { type MarkdownNode, parseMarkdown } from "../domain/markdown.ts";
import { blobBaseUrl } from "../domain/sources.ts";
import type { DocLinkTarget } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";
import { ScrollArea } from "./ScrollArea.tsx";

function vocabularyRoute(id: string, section: string | null): AppRoute {
  if (id === "__index__") return { kind: section === "presets" ? "vocab-presets" : "vocab-lists" };
  if (id === "__flows__") return { kind: "vocab-flows" };
  if (id.startsWith("flow:")) return { kind: "vocab-flow", flowId: id.slice("flow:".length) };
  if (id.startsWith("domain:")) {
    return { kind: "vocab-domain", domainSlug: id.slice("domain:".length) };
  }
  const doc = manifest.vocabularies.find(({ slug }) => slug === id);
  return { kind: "vocab-list", domainSlug: doc?.domainSlug ?? "local", slug: id, section };
}

function routeOf({ tab, id }: DocLinkTarget, hash: string): AppRoute {
  const section = hash || null;
  switch (tab) {
    case "prompts":
      return { kind: "prompt", slug: id };
    case "cards":
      return { kind: "cards", card: id };
    case "rules":
      return { kind: "rule", rulePath: id, section };
    case "guides":
      return { kind: "guide", slug: id, section };
    case "vocabulary":
      return vocabularyRoute(id, section);
  }
}

type Render = (node: MarkdownNode, key: number) => ReactNode;

function renderWith(toSection: (id: string) => string, idPrefix: string): Render {
  const render: Render = (node, key) => {
    const children = "children" in node ? node.children.map(render) : null;
    switch (node.type) {
      case "text":
        return node.text;
      case "code":
        return <code key={key}>{node.text}</code>;
      case "codeBlock":
        return (
          <ScrollArea key={key} className="reading-code">
            <pre>
              <code>{node.text}</code>
            </pre>
          </ScrollArea>
        );
      case "hr":
      case "br":
        return createElement(node.type, { key });
      case "heading":
        return createElement(
          `h${node.level}`,
          { key, id: `${idPrefix}${node.id}`, tabIndex: -1 },
          children,
        );
      case "ol":
        return (
          <ol key={key} start={node.start}>
            {children}
          </ol>
        );
      case "table":
        return (
          <ScrollArea key={key} className="reading-table">
            <table>{children}</table>
          </ScrollArea>
        );
      case "docLink":
        return (
          <a key={key} href={href(routeOf(node.target, node.hash))}>
            {children}
          </a>
        );
      case "anchor":
        return (
          <a key={key} href={toSection(node.href.slice(1))}>
            {children}
          </a>
        );
      case "link":
        return (
          <a key={key} href={node.href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
      default:
        return createElement(node.type, { key }, children);
    }
  };
  return render;
}

interface MarkdownProps {
  readonly content: string;
  readonly path?: string;
  readonly route?: AppRoute & { readonly section?: string | null };
  readonly headingOffset?: number;
  readonly size?: "page" | "part";
  readonly skipTitle?: boolean;
}

export function Markdown(props: MarkdownProps) {
  const { content, path, route, headingOffset, size = "part", skipTitle = false } = props;
  const { docsByPath } = useApp();
  const base = route ? JSON.stringify(route) : "";
  const ownPrefix = `${useId()}-`;
  // Why: several parts stand on one page, and their headings must not take the ids of its fields.
  const idPrefix = size === "page" ? "" : ownPrefix;
  const nodes = useMemo(() => {
    const page = base ? (JSON.parse(base) as AppRoute) : null;
    const toSection = (section: string) =>
      page ? href({ ...page, section } as AppRoute) : `#${idPrefix}${section}`;
    return parseMarkdown(content, {
      docsByPath,
      currentDocPath: path,
      githubBaseBlobUrl: blobBaseUrl(manifest, "main"),
      headingOffset,
    })
      .slice(skipTitle ? 1 : 0)
      .map(renderWith(toSection, idPrefix));
  }, [content, path, base, idPrefix, headingOffset, skipTitle, docsByPath]);
  return (
    <div className="reading" data-size={size}>
      {nodes}
    </div>
  );
}
