import type { CopyRequest } from "../domain/copyChoice.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";

interface CopyButtonProps {
  readonly name: string;
  readonly request: CopyRequest;
  readonly isMain?: boolean;
}

/** Copies one thing and nothing else, whatever is switched on. The check mark stays until another copy. */
export function CopyButton({ name, request, isMain = false }: CopyButtonProps) {
  const { copy, status } = useApp().copies;
  const isLast =
    status?.state === "copied" && JSON.stringify(status.request) === JSON.stringify(request);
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
