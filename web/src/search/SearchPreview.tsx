import { memo } from "react";

import { Markdown } from "../controls/Markdown.tsx";
import { ScrollArea } from "../controls/ScrollArea.tsx";
import type { SearchHit } from "../domain/search.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";
import { KIND_SIGNS, placeOfHit } from "./hitLooks.ts";
import { previewOf, summaryOf } from "./hitTexts.ts";

/** What the marked hit holds, so that it need not be opened to be judged. */
export const SearchPreview = memo(function SearchPreview({ hit }: { readonly hit: SearchHit }) {
  const app = useApp();
  const { look, label } = placeOfHit(hit, app.vocab);
  const { kind, id, name, section } = hit.item;
  const summary = summaryOf(hit.item, app);
  return (
    <aside className="search-preview" aria-label="Preview" data-hue={look.hue}>
      <header>
        <span className="hit-sign">
          <Icon name={look.icon} />
        </span>
        <h3>{name}</h3>
        <p>{label || KIND_SIGNS[kind].title}</p>
      </header>
      <ScrollArea key={[kind, id, section?.id].join(" ")}>
        {summary ? <p className="search-summary">{summary}</p> : null}
        <Markdown content={previewOf(hit, app)} headingOffset={2} />
      </ScrollArea>
    </aside>
  );
});
