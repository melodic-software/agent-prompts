import { type ReactNode, useMemo } from "react";

import { Icon } from "../controls/Icons.tsx";
import { listBarParts, type PartChange } from "../domain/barParts.ts";
import type { CopyRequest } from "../domain/copyChoice.ts";
import type { CopyPart } from "../domain/copyParts.ts";
import { useApp } from "./AppContext.tsx";
import { BarLine, PARTS_SHEET, PhoneLine } from "./BarLine.tsx";
import { BarNotice } from "./BarNotice.tsx";
import { BarStatus, StatusWords, UndoButton } from "./BarStatus.tsx";
import { type CopyAs, CopyAsItems, CopyAsMenu } from "./CopyAsMenu.tsx";
import { changeAndFocus, MAIN_COPY, PAGE_TITLE, UNDO, valueFieldId } from "./focus.ts";
import { PartsList } from "./PartsList.tsx";
import { TextPanel } from "./TextPanel.tsx";
import { NARROW, useMediaQuery } from "./useMediaQuery.ts";

interface BarProps {
  readonly name: string | null;
  readonly hint?: string;
  readonly explanation?: string;
  readonly request: CopyRequest | null;
  readonly label: string;
  readonly copyAs?: readonly CopyAs[];
  readonly children?: ReactNode;
}

function usePreview(request: CopyRequest | null) {
  const { preview } = useApp().copies;
  const key = request ? JSON.stringify(request) : "";
  return useMemo(() => (key ? preview(JSON.parse(key) as CopyRequest) : null), [key, preview]);
}

function MainCopy({ request, label }: { readonly request: CopyRequest; readonly label: string }) {
  const { copies, describeStatus } = useApp();
  return (
    <button
      type="button"
      className="button button-main"
      id="main-copy"
      data-main-copy=""
      aria-keyshortcuts="Control+Shift+C Meta+Shift+C"
      onClick={() => void copies.copy(request)}
    >
      <Icon name={describeStatus(request).isTaken ? "check" : "copy"} />
      {label}
      <span className="keys" aria-hidden="true">
        Ctrl+Shift+C
      </span>
    </button>
  );
}

interface LineProps extends BarProps {
  readonly parts: readonly CopyPart[] | null;
}

function Parts({ parts, request }: Pick<LineProps, "parts" | "request">) {
  const { changePart } = useApp();
  function change(part: PartChange) {
    if (part.kind === "focus-value") {
      const field = document.getElementById(valueFieldId(part.name));
      document.getElementById(PARTS_SHEET)?.hidePopover();
      field?.focus();
    } else if (request) {
      changeAndFocus(() => changePart(part, request), UNDO, MAIN_COPY, PAGE_TITLE);
    }
  }
  return <PartsList parts={listBarParts(parts ?? [])} onChange={change} />;
}

function ShowText({ className }: { readonly className: "menu-item" | "text-button" }) {
  const { textPanel } = useApp();
  return (
    <button
      type="button"
      className={className}
      aria-expanded={textPanel.isOpen}
      popoverTarget={className === "menu-item" ? PARTS_SHEET : undefined}
      onClick={() => textPanel.setOpen(!textPanel.isOpen)}
    >
      {textPanel.isOpen ? "Hide text" : "Show text"}
    </button>
  );
}

function StartOver({ className }: { readonly className: "menu-item" | "text-button" }) {
  const { canStartOver, startOver } = useApp();
  if (!canStartOver) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={() => changeAndFocus(startOver, UNDO, MAIN_COPY, PAGE_TITLE)}
    >
      Start over
    </button>
  );
}

function WideBar(props: LineProps) {
  const { name, hint, explanation, request, label, copyAs = [], parts, children } = props;
  const { canStartOver } = useApp();
  const explained = explanation ? <span className="muted">{explanation}</span> : null;
  return (
    <div className="bar-line">
      <div className="bar-words">
        {name === null ? null : (
          <BarLine
            name={name}
            parts={parts}
            measureKey={JSON.stringify([name, hint, explanation, parts, canStartOver])}
            hint={hint}
            longForm={parts ? <Parts parts={parts} request={request} /> : explained}
          >
            {children}
            <StartOver className="text-button" />
          </BarLine>
        )}
        <BarStatus request={request} />
      </div>
      <div className="bar-controls">
        {name !== null && request ? <ShowText className="text-button" /> : null}
        {copyAs.length > 0 ? <CopyAsMenu entries={copyAs} /> : null}
        {name !== null && request ? <MainCopy request={request} label={label} /> : null}
      </div>
    </div>
  );
}

function PhoneBar(props: LineProps) {
  const { name, hint = "", explanation = hint, request, label, parts } = props;
  const { text, isEarlier } = useApp().describeStatus(request);
  const showsName = name !== null && (text === "" || isEarlier);
  return (
    <div className="bar-line">
      {name === null ? <span /> : <PhoneLine parts={parts} words={explanation} />}
      <div className="bar-phone-words">
        {showsName ? <strong>{name}</strong> : <StatusWords request={request} />}
        <UndoButton isShort />
      </div>
      {name !== null && request ? <MainCopy request={request} label={label} /> : <span />}
    </div>
  );
}

function SheetActions({ name, request, copyAs = [], children }: BarProps) {
  const { copies, describeStatus, openWindow } = useApp();
  return (
    <div className="menu-group">
      {children ? <div className="sheet-own">{children}</div> : null}
      {name !== null && request ? <ShowText className="menu-item" /> : null}
      <CopyAsItems entries={copyAs} menuId={PARTS_SHEET} />
      {describeStatus(request).canCopyAgain ? (
        <button
          type="button"
          className="menu-item"
          popoverTarget={PARTS_SHEET}
          onClick={() => copies.takeAgain()}
        >
          Copy again
        </button>
      ) : null}
      {copies.recent.length > 0 ? (
        <button
          type="button"
          className="menu-item"
          popoverTarget={PARTS_SHEET}
          onClick={() => openWindow({ kind: "search", query: "" })}
        >
          Earlier copies
        </button>
      ) : null}
      <StartOver className="menu-item" />
    </div>
  );
}

type Built = ReturnType<typeof usePreview>;

function ShownText({ built }: { readonly built: Built }) {
  const { copies, textPanel } = useApp();
  const { failedText, dismissFailure, page } = copies;
  const text = failedText ?? (textPanel.isOpen ? built?.text : null);
  if (text == null) return null;
  const choice = built?.choice;
  const hasLinks =
    choice?.kind === "lists"
      ? choice.format === "urls"
      : choice?.kind === "prompt" && page.effective.outputMode === "compact";
  const close = () => (failedText === null ? textPanel.setOpen(false) : dismissFailure());
  return (
    <TextPanel
      text={text}
      hasLinksToFetch={hasLinks}
      isMarked={failedText !== null}
      onClose={() => changeAndFocus(close, MAIN_COPY)}
    />
  );
}

/** The lower edge of every page: what Copy takes, the one main Copy, and what happened last. */
export function Bar(props: BarProps) {
  const { name, hint, request } = props;
  const { describeStatus, undoOffer, notice } = useApp();
  const isNarrow = useMediaQuery(NARROW);
  const built = usePreview(name === null ? null : request);
  if (name === null && !describeStatus(request).text && !undoOffer && !notice) return null;
  const parts = name === null || hint !== undefined ? null : (built?.parts ?? []);
  const Line = isNarrow ? PhoneBar : WideBar;
  return (
    <section className="bar" aria-label="Copy">
      <BarNotice />
      <Line {...props} parts={parts} />
      <div id={PARTS_SHEET} className="menu parts-sheet" popover="auto">
        <Parts parts={parts} request={request} />
        {isNarrow ? <SheetActions {...props} /> : null}
      </div>
      <ShownText built={built} />
    </section>
  );
}
