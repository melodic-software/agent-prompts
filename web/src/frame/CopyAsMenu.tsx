import type { CopyRequest } from "../domain/copyChoice.ts";
import { useApp } from "./AppContext.tsx";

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
        {entry.label}
        <small>{entry.about}</small>
      </>
    );
    if ("href" in entry) {
      return (
        <a
          key={entry.label}
          className="menu-item"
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
        className="menu-item"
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
      <button type="button" className="text-button" popoverTarget={MENU}>
        Copy as…
      </button>
      <div id={MENU} className="menu" popover="auto">
        <CopyAsItems entries={entries} menuId={MENU} />
      </div>
    </>
  );
}
