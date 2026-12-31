import type { ReactNode } from "react";

import { CopyButton } from "../controls/CopyButton.tsx";
import { href } from "../domain/addresses.ts";
import { mayMergeWithoutAsking } from "../domain/copyParts.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import { searchWords } from "../domain/filter.ts";
import type { SearchHit as Hit } from "../domain/search.ts";
import { useApp } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";
import { copyOf, routeOf } from "./hitTargets.ts";
import { SETTING_ENTRIES } from "./settingEntries.ts";

const KINDS = {
  prompt: "Prompt",
  card: "Card",
  "own-rules": "Your rules",
  rule: "Rule",
  vocabulary: "List",
  preset: "Preset",
  flow: "Flow",
  guide: "Guide",
  profile: "Profile",
  setting: "Setting",
} as const;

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

function usePurpose({ item, passages }: Hit): ReactNode {
  const { allPrompts, vocab } = useApp();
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
  const { kind, id, context } = item;
  if (kind === "prompt") return allPrompts.find(({ slug }) => slug === id)?.summary;
  if (kind === "card") return manifest.cards.find(({ slug }) => slug === id)?.whenToUse;
  if (kind === "vocabulary") return vocab.allVocabs.find(({ slug }) => slug === id)?.summary;
  if (kind === "guide") return manifest.guides.find(({ slug }) => slug === id)?.summary;
  if (kind === "preset") {
    return vocab.allVocabPresets.find((preset) => preset.id === id)?.summary || context;
  }
  if (kind === "flow") return manifest.vocabFlows.find((flow) => flow.id === id)?.summary;
  return kind === "section" ? null : context;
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

function useKind({ item }: Hit): string {
  const { allVocabPresets } = useApp().vocab;
  if (item.kind === "section") return `Section of ${item.context}`;
  const count = allVocabPresets.find(({ id }) => id === item.id)?.slugs.length ?? 0;
  return item.kind === "preset" ? `Preset · ${pluralizeLists(count)}` : KINDS[item.kind];
}

interface SearchHitProps {
  readonly hit: Hit;
  readonly query: string;
  readonly isMarked: boolean;
  readonly onMark: () => void;
}

/** One result: a press on its words opens it, Copy takes this one thing. */
export function SearchHit({ hit, query, isMarked, onMark }: SearchHitProps) {
  const app = useApp();
  const { kind, id, name } = hit.item;
  const route = routeOf(hit, app.vocab.allVocabs);
  const request = copyOf(hit, app.vocab);
  const purpose = usePurpose(hit);
  const words = (
    <>
      <span className="hit-name">
        <MarkedName name={name} query={query} />
      </span>
      <span className="hit-kind">{useKind(hit)}</span>
      <span className="hit-purpose">
        {kind === "prompt" ? <PromptWarning slug={id} /> : null}
        {purpose}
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
