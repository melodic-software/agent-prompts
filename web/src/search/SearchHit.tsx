import { InlineCode } from "../controls/InlineCode.tsx";
import { mayMergeWithoutAsking } from "../domain/copyParts.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import type { SearchHit as Hit } from "../domain/search.ts";
import { useApp } from "../frame/AppContext.tsx";
import { HitRow, type MarkProps } from "./HitRow.tsx";
import { placeOfHit } from "./hitLooks.ts";
import { copyOf, routeOf } from "./hitTargets.ts";
import { summaryOf } from "./hitTexts.ts";
import { SETTING_ENTRIES } from "./settingEntries.ts";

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

export function SearchHit({ hit, ...mark }: MarkProps & { readonly hit: Hit }) {
  const app = useApp();
  const { kind, id, name } = hit.item;
  const { look, label } = placeOfHit(hit, app.vocab);
  const openSetting = () => {
    if (kind === "profile") app.openWindow({ kind: "settings", profileId: id });
    else SETTING_ENTRIES.find((entry) => entry.id === id)?.open(app);
  };
  return (
    <HitRow
      {...mark}
      look={look}
      name={name}
      place={label}
      opens={routeOf(hit, app.vocab.allVocabs) ?? openSetting}
      copy={copyOf(hit, app.vocab)}
    >
      {kind === "prompt" ? <PromptWarning slug={id} /> : null}
      <Purpose hit={hit} />
    </HitRow>
  );
}
