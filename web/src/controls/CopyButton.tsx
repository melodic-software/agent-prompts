import { sameValue } from "../domain/changes.ts";
import type { CopyRequest } from "../domain/copyChoice.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";

interface CopyButtonProps {
  readonly name: string;
  readonly request: CopyRequest;
  readonly isMain?: boolean;
}

export function CopyButton({ name, request, isMain = false }: CopyButtonProps) {
  const { copy, status, preview } = useApp().copies;
  const isLast =
    status?.state === "copied" &&
    sameValue(status.request, request) &&
    preview(request)?.text === status.text;
  return (
    <button
      type="button"
      className="copy-button"
      aria-label={`Copy ${name}`}
      title={`Copy ${name}`}
      data-done={isLast || undefined}
      data-main-copy={isMain ? "" : undefined}
      onClick={() => void copy(request)}
    >
      <Icon name={isLast ? "check" : "copy"} />
      <span className="copy-word">Copy</span>
    </button>
  );
}
