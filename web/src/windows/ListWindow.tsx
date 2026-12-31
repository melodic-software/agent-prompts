import { TAB_STARTS } from "../domain/addresses.ts";
import { useApp } from "../frame/AppContext.tsx";
import { stripOwnTitle } from "../state/backup.ts";
import { OwnTextForm } from "./OwnTextForm.tsx";
import { useLastKnown } from "./useLastKnown.ts";

interface ListWindowProps {
  readonly slug?: string | undefined;
  readonly from?: string | undefined;
}

export function ListWindow({ slug, from }: ListWindowProps) {
  const { vocab, go } = useApp();
  const doc = useLastKnown(vocab.allVocabs.find((list) => list.slug === (slug ?? from)));
  const title = doc?.title ?? "";
  return (
    <OwnTextForm
      thing="list"
      draftKey={`list:${slug ?? from ?? "new"}`}
      start={{ title: from ? `${title} (own)` : title, text: doc ? stripOwnTitle(doc) : "" }}
      hint="“## Heading” starts a section, “- term (explanation)” is a term."
      onSave={(newTitle, body) => {
        const saved = vocab.saveLocalVocab({
          existingSlug: slug ?? null,
          title: newTitle,
          cluster: slug ? (doc?.cluster ?? "Custom") : "Custom",
          summary: slug ? (doc?.summary ?? "") : "",
          body,
        });
        go({ kind: "vocab-list", domainSlug: "local", slug: saved });
      }}
      onDelete={
        slug
          ? () => {
              vocab.deleteLocalVocab(slug);
              go(TAB_STARTS.vocabulary);
            }
          : undefined
      }
    />
  );
}
