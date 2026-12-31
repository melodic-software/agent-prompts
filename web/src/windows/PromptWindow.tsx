import { TAB_STARTS } from "../domain/addresses.ts";
import { useApp } from "../frame/AppContext.tsx";
import { OwnTextForm } from "./OwnTextForm.tsx";
import { useLastKnown } from "./useLastKnown.ts";

interface PromptWindowProps {
  readonly slug?: string | undefined;
  readonly from?: string | undefined;
}

export function PromptWindow({ slug, from }: PromptWindowProps) {
  const { allPrompts, saveLocalPrompt, deleteLocalPrompt, go } = useApp();
  const item = useLastKnown(allPrompts.find((prompt) => prompt.slug === (slug ?? from)));
  const title = item?.title ?? "";
  return (
    <OwnTextForm
      thing="prompt"
      draftKey={`prompt:${slug ?? from ?? "new"}`}
      start={{
        title: from ? `${title} (own)` : title,
        text: item?.promptMd ?? item?.verbatimMd ?? "",
      }}
      hint="{{NAME}} becomes a field to fill in."
      onSave={(newTitle, body) => {
        const saved = saveLocalPrompt({
          existingSlug: slug ?? null,
          from: from ?? null,
          title: newTitle,
          category: item?.category ?? "Own",
          slot: item?.slot ?? "Task",
          summary: slug ? (item?.summary ?? "") : "",
          body,
        });
        go({ kind: "prompt", slug: saved });
      }}
      onDelete={
        slug
          ? () => {
              deleteLocalPrompt(slug);
              go(TAB_STARTS.prompts);
            }
          : undefined
      }
    />
  );
}
