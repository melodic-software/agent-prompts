import { type KeyboardEventHandler, type ReactNode, useLayoutEffect, useRef } from "react";

import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

interface DialogProps {
  readonly title: string;
  readonly main?: { readonly label: string; readonly run: () => void; readonly isCopy?: boolean };
  readonly onClose: () => void;
  readonly onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
  readonly more?: ReactNode;
  readonly hasOwnHead?: boolean;
  readonly name?: string;
  readonly sign?: Pick<Look, "icon"> & Partial<Look>;
  readonly children: ReactNode;
}

const FIRST_FIELD = ".window-body :is(input, textarea, select):enabled";

/** A native window: Esc, Close and a press beside it close it, and the focus goes back to where it was. */
export function Dialog(props: DialogProps) {
  const { title, main, onClose, onKeyDown, more, hasOwnHead = false, name = "", sign } = props;
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector<HTMLElement>(FIRST_FIELD)?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`window ${name}`}
      aria-label={title}
      data-hue={sign?.hue}
      onCancel={(event) => {
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      closedby="any"
    >
      {hasOwnHead ? null : (
        <header className="window-head">
          {sign ? <Icon name={sign.icon} /> : null}
          <h2>{title}</h2>
          <button type="button" className="icon-button" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
      )}
      {props.children}
      {main || more ? (
        <footer className="window-foot">
          {main ? (
            <button
              type="button"
              className="button button-main"
              data-main-copy={main.isCopy ? "" : undefined}
              onClick={main.run}
            >
              {main.isCopy ? <Icon name="copy" /> : null}
              {main.label}
            </button>
          ) : null}
          {more}
        </footer>
      ) : null}
    </dialog>
  );
}
