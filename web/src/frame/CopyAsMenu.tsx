import type { CopyRequest } from "../domain/copyChoice.ts";
import { Icon } from "../look/Icon.tsx";
import { useApp } from "./AppContext.tsx";
import { BarAction } from "./BarAction.tsx";

/** Another form of what the main Copy takes. */
export type CopyAs = { readonly label: string; readonly about: string } & (
  | { readonly request: CopyRequest }
  | { readonly run: () => void }
  | { readonly href: string }
);

interface CopyAsItemsProps {
  readonly entries: readonly CopyAs[];
  readonly menuId: string;
}

export function CopyAsItems({ entries, menuId }: CopyAsItemsProps) {
  const { copies } = useApp();
  return entries.map((entry) => {
    const words = (
      <>
        <Icon name={"href" in entry ? "external" : "copy"} />
        <span>
          {entry.label}
          <small>{entry.about}</small>
        </span>
      </>
    );
    if ("href" in entry) {
      return (
        <a
          key={entry.label}
          className="menu-item menu-entry"
          href={entry.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {words}
        </a>
      );
    }
    return (
      <button
        key={entry.label}
        type="button"
        className="menu-item menu-entry"
        popoverTarget={menuId}
        popoverTargetAction="hide"
        onClick={() => ("request" in entry ? void copies.copy(entry.request) : entry.run())}
      >
        {words}
      </button>
    );
  });
}

const MENU = "copy-as";

/** Each entry copies at once and changes no setting. */
export function CopyAsMenu({ entries }: { readonly entries: readonly CopyAs[] }) {
  return (
    <>
      <BarAction className="quiet-button" icon="more" label="Copy as…" popoverTarget={MENU} />
      <div id={MENU} className="menu" popover="auto">
        <CopyAsItems entries={entries} menuId={MENU} />
      </div>
    </>
  );
}
