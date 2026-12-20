import { Fragment } from "react";

import { renderMarkdownHtml } from "../domain/markdown.ts";
import type { RuleDoc } from "../domain/types.ts";

export function InlineCodeText({ text }: { readonly text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  let offset = 0;
  return (
    <>
      {parts.map((part) => {
        const key = `${offset}:${part}`;
        offset += part.length;
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code key={key} className="inline-code">
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={key}>{part}</Fragment>;
      })}
    </>
  );
}

export function MarkdownView(props: {
  readonly content: string;
  readonly rulesDocs: readonly RuleDoc[];
  readonly blobBase: string;
}) {
  const html = renderMarkdownHtml(props.content, props.rulesDocs, props.blobBase);
  return <div className="md-view" dangerouslySetInnerHTML={{ __html: html }} />;
}
