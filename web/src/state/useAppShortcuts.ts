import { useEffect, useEffectEvent } from "react";

const FIELD_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);
function isEditableNode(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const el = node as {
    readonly tagName?: string;
    readonly isContentEditable?: boolean;
  };
  if (typeof el.tagName === "string" && FIELD_TAGS.has(el.tagName)) return true;
  return Boolean(el.isContentEditable);
}

function isEditableContext(event: KeyboardEvent): boolean {
  return isEditableNode(event.target) || isEditableNode(document.activeElement);
}

const TEXTLESS_INPUTS = new Set(["checkbox", "radio", "button", "submit", "file", "range"]);

function isTextEntry(node: unknown): boolean {
  if (!isEditableNode(node)) return false;
  const { tagName, type = "" } = node as {
    readonly tagName?: string;
    readonly type?: string;
  };
  return tagName !== "SELECT" && !(tagName === "INPUT" && TEXTLESS_INPUTS.has(type));
}

function hasOpenDialog(): boolean {
  return Boolean(
    typeof document.querySelector === "function" && document.querySelector("dialog[open]"),
  );
}

function isComposingEvent(event: KeyboardEvent): boolean {
  return event.isComposing || event.keyCode === 229;
}

function isModKey(event: KeyboardEvent): boolean {
  return event.metaKey || event.ctrlKey;
}

function isCopyShortcut(event: KeyboardEvent): boolean {
  return isModKey(event) && event.shiftKey && !event.altKey && event.key.toLowerCase() === "c";
}

function isSearchShortcut(event: KeyboardEvent): boolean {
  return isModKey(event) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k";
}

function isUndoShortcut(event: KeyboardEvent): boolean {
  return isModKey(event) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "z";
}

function canRunPlainShortcut(event: KeyboardEvent): boolean {
  return !isModKey(event) && !event.altKey && !isEditableContext(event) && !hasOpenDialog();
}

function handleUndoShortcut(event: KeyboardEvent, onUndo: () => void): void {
  if (isTextEntry(event.target) || isTextEntry(document.activeElement)) return;
  // Why: the browser would otherwise undo typing in a field that no longer has the focus.
  event.preventDefault();
  onUndo();
}

interface AppShortcuts {
  readonly onCopy: () => void;
  readonly onUndo: () => void;
  readonly onSearch: () => void;
  readonly slashOpensSearch: boolean;
}

export function useAppShortcuts(options: AppShortcuts) {
  const { onCopy, onUndo, onSearch, slashOpensSearch } = options;

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (isComposingEvent(event)) return;
    if (isCopyShortcut(event)) {
      // Why: the browser would otherwise open its own tools where the page has nothing to copy.
      event.preventDefault();
      if (!event.repeat) onCopy();
    } else if (isUndoShortcut(event)) {
      handleUndoShortcut(event, onUndo);
    } else if (
      isSearchShortcut(event) ||
      (slashOpensSearch && event.key === "/" && canRunPlainShortcut(event))
    ) {
      event.preventDefault();
      onSearch();
    }
  });

  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
}
