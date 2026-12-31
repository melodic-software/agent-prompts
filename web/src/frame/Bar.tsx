import { type ReactNode, useMemo } from "react";

import { Tile } from "../controls/Tile.tsx";
import { listBarParts, type PartChange } from "../domain/barParts.ts";
import type { CopyRequest } from "../domain/copyChoice.ts";
import type { CopyPart } from "../domain/copyParts.ts";
import { Icon } from "../look/Icon.tsx";
import { useApp } from "./AppContext.tsx";
import { BarAction } from "./BarAction.tsx";
import { BarLine, PARTS_SHEET, PhoneLine } from "./BarLine.tsx";
import { BarNotice } from "./BarNotice.tsx";
import { BarStatus, StatusWords, UndoButton } from "./BarStatus.tsx";
import { type CopyAs, CopyAsItems, CopyAsMenu } from "./CopyAsMenu.tsx";
import { changeAndFocus, MAIN_COPY, PAGE_TITLE, UNDO, valueFieldId } from "./focus.ts";
import { PartsList } from "./PartsList.tsx";
import { placeOf } from "./places.ts";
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
      title="Ctrl+Shift+C"
      onClick={() => void copies.copy(request)}
    >
      <Icon name={describeStatus(request).isTaken ? "check" : "copy"} />
      {label}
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

const IN_SHEET = "menu-item menu-entry";

interface ActionProps {
  readonly className: typeof IN_SHEET | "quiet-button";
}

function ShowText({ className }: ActionProps) {
  const { textPanel } = useApp();
  return (
    <BarAction
      className={className}
      icon="text"
      label={textPanel.isOpen ? "Hide text" : "Show text"}
      aria-expanded={textPanel.isOpen}
      popoverTarget={className === IN_SHEET ? PARTS_SHEET : undefined}
      onClick={() => textPanel.setOpen(!textPanel.isOpen)}
    />
  );
}

function StartOver({ className }: ActionProps) {
  const { canStartOver, startOver } = useApp();
  if (!canStartOver) return null;
  return (
    <BarAction
      className={className}
      icon="undo"
      label="Start over"
      onClick={() => changeAndFocus(startOver, UNDO, MAIN_COPY, PAGE_TITLE)}
    />
  );
}

function WideBar(props: LineProps) {
  const { name, hint, explanation, request, label, copyAs = [], parts, children } = props;
  const { route } = useApp();
  const explained = explanation ? <span className="muted">{explanation}</span> : null;
  return (
    <div className="bar-line">
      {name === null ? null : <Tile look={placeOf(route).look} />}
      <div className="bar-words">
        {name === null ? null : (
          <BarLine
            name={name}
            parts={parts}
            measureKey={JSON.stringify([name, hint, explanation, parts])}
            hint={hint}
            longForm={parts ? <Parts parts={parts} request={request} /> : explained}
          >
            {children}
          </BarLine>
        )}
        <BarStatus request={request} />
      </div>
      <div className="bar-controls">
        {name === null ? null : <StartOver className="quiet-button" />}
        {name !== null && request ? <ShowText className="quiet-button" /> : null}
        {copyAs.length > 0 ? <CopyAsMenu entries={copyAs} /> : null}
        {name !== null && request ? <MainCopy request={request} label={label} /> : null}
      </div>
    </div>
  );
}

function PhoneBar(props: LineProps) {
  const { name, hint = "", explanation = hint, request, label, parts } = props;
  const { text, isEarlier } = useApp().describeStatus(request);
  if (name === null) {
    return (
      <div className="bar-line" data-single="">
        <StatusWords request={request} />
        <UndoButton isShort />
      </div>
    );
  }
  return (
    <div className="bar-line">
      <div className="bar-phone-now">
        <PhoneLine parts={parts} words={explanation} />
        <UndoButton isShort />
      </div>
      <div className="bar-phone-words">
        {text === "" || isEarlier ? <strong>{name}</strong> : <StatusWords request={request} />}
        {request ? <MainCopy request={request} label={label} /> : null}
      </div>
    </div>
  );
}

function SheetActions({ name, request, copyAs = [], children }: BarProps) {
  const { copies, describeStatus, openWindow } = useApp();
  return (
    <div className="menu-group">
      {children ? <div className="sheet-own">{children}</div> : null}
      {name !== null && request ? <ShowText className={IN_SHEET} /> : null}
      <CopyAsItems entries={copyAs} menuId={PARTS_SHEET} />
      {describeStatus(request).canCopyAgain ? (
        <BarAction
          className={IN_SHEET}
          icon="copy"
          label="Copy again"
          popoverTarget={PARTS_SHEET}
          onClick={() => copies.takeAgain()}
        />
      ) : null}
      {copies.recent.length > 0 ? (
        <BarAction
          className={IN_SHEET}
          icon="clock"
          label="Earlier copies"
          popoverTarget={PARTS_SHEET}
          onClick={() => openWindow({ kind: "search", query: "" })}
        />
      ) : null}
      <StartOver className={IN_SHEET} />
    </div>
  );
}

function SheetHead({ name, hint, explanation = hint }: BarProps) {
  return (
    <p className="sheet-head">
      <Tile look={placeOf(useApp().route).look} />
      <strong>{name}</strong>
      {explanation ? <span className="muted">{explanation}</span> : null}
    </p>
  );
}

type Built = ReturnType<typeof usePreview>;

function describeText(choice: NonNullable<Built>["choice"] | undefined, outputMode: string) {
  if (choice?.kind === "extras")
    return "There is no prompt in it: this is for a session that already runs.";
  const hasLinks =
    choice?.kind === "lists"
      ? choice.format === "urls"
      : choice?.kind === "prompt" && outputMode === "compact";
  return hasLinks
    ? "The agent fetches the linked files from the web."
    : "Everything is in the text.";
}

function ShownText({ built }: { readonly built: Built }) {
  const { copies, textPanel } = useApp();
  const { failedText, dismissFailure, page } = copies;
  const text = failedText ?? (textPanel.isOpen ? built?.text : null);
  if (text == null) return null;
  const close = () => (failedText === null ? textPanel.setOpen(false) : dismissFailure());
  return (
    <TextPanel
      text={text}
      note={describeText(built?.choice, page.effective.outputMode)}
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
        {name === null ? null : <SheetHead {...props} />}
        {parts ? <Parts parts={parts} request={request} /> : null}
        {isNarrow ? <SheetActions {...props} /> : null}
      </div>
      <ShownText built={built} />
    </section>
  );
}
