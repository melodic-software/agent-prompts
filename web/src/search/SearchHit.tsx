import { CopyButton } from "../controls/CopyButton.tsx";
import { InlineCode } from "../controls/InlineCode.tsx";
import { href } from "../domain/addresses.ts";
import { mayMergeWithoutAsking } from "../domain/copyParts.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import { searchWords } from "../domain/filter.ts";
import type { SearchHit as Hit } from "../domain/search.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";
import { placeOfHit } from "./hitLooks.ts";
import { copyOf, routeOf } from "./hitTargets.ts";
import { summaryOf } from "./hitTexts.ts";
import { SETTING_ENTRIES } from "./settingEntries.ts";

function MarkedName({ name, query }: { readonly name: string; readonly query: string }) {
  const typed = searchWords(query);
  let at = 0;
  return name.split(/([\p{L}\p{N}]+)/u).map((part) => {
    const key = at;
    at += part.length;
    const word = typed.find((start) => part.toLowerCase().startsWith(start));
    return word ? (
      <span key={key}>
        <mark>{part.slice(0, word.length)}</mark>
        {part.slice(word.length)}
      </span>
    ) : (
      part
    );
  });
}

function Purpose({ hit: { item, passages } }: { readonly hit: Hit }) {
  const app = useApp();
  const [passage] = passages;
  if (passage) {
    return (
      <>
        {passage.before}
        <mark>{passage.match}</mark>
        {passage.after}
      </>
    );
  }
  const summary = summaryOf(item, app);
  if (item.kind !== "preset") return <InlineCode text={summary} />;
  const count = app.vocab.allVocabPresets.find(({ id }) => id === item.id)?.slugs.length ?? 0;
  return [pluralizeLists(count), summary].filter(Boolean).join(" · ");
}

function PromptWarning({ slug }: { readonly slug: string }) {
  const parts = useApp().copies.preview({ from: "prompt-list", slug })?.parts ?? [];
  const missing = parts.flatMap((part) => (part.kind === "missing" ? part.names : [])).length;
  const words = [
    ...(mayMergeWithoutAsking(parts) ? ["Merges without asking"] : []),
    ...(missing > 0 ? [`Needs ${missing} value${missing === 1 ? "" : "s"}`] : []),
  ];
  return words.length > 0 ? <span className="warn">{words.join(" · ")}. </span> : null;
}

interface SearchHitProps {
  readonly hit: Hit;
  readonly query: string;
  readonly isMarked: boolean;
  readonly onMark: () => void;
}

export function SearchHit({ hit, query, isMarked, onMark }: SearchHitProps) {
  const app = useApp();
  const { kind, id, name } = hit.item;
  const route = routeOf(hit, app.vocab.allVocabs);
  const request = copyOf(hit, app.vocab);
  const { look, label } = placeOfHit(hit, app.vocab);
  const words = (
    <>
      <span className="hit-sign" data-hue={look.hue}>
        <Icon name={look.icon} />
      </span>
      <span className="hit-name">
        <MarkedName name={name} query={query} />
      </span>
      <span className="hit-place">{label}</span>
      <span className="hit-purpose">
        {kind === "prompt" ? <PromptWarning slug={id} /> : null}
        <Purpose hit={hit} />
      </span>
    </>
  );
  const openSetting = () => {
    if (kind === "profile") app.openWindow({ kind: "settings", profileId: id });
    else SETTING_ENTRIES.find((entry) => entry.id === id)?.open(app);
  };
  return (
    <li className="hit" data-marked={isMarked || undefined} onPointerMove={onMark} onFocus={onMark}>
      {route ? (
        <a
          className="hit-words"
          data-hit=""
          href={href(route)}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            app.go(route, { isSearchHit: true });
          }}
        >
          {words}
        </a>
      ) : (
        <button type="button" className="hit-words" data-hit="" onClick={openSetting}>
          {words}
        </button>
      )}
      {request ? <CopyButton name={name} request={request} isMain={isMarked} /> : null}
    </li>
  );
}
