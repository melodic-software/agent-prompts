import { useCallback, useEffect, useEffectEvent, useState } from "react";

const FIELD_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);
const SEARCH_INPUT_IDS = [
  "catalogSearch",
  "cardsSearch",
  "railSearch",
  "rulesSearch",
  "vocabSearch",
  "guidesSearch",
];

function isEditableNode(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const el = node as { readonly tagName?: string; readonly isContentEditable?: boolean };
  if (typeof el.tagName === "string" && FIELD_TAGS.has(el.tagName)) return true;
  return Boolean(el.isContentEditable);
}

function isEditableContext(event: KeyboardEvent): boolean {
  return isEditableNode(event.target) || isEditableNode(document.activeElement);
}

const TEXTLESS_INPUTS = new Set(["checkbox", "radio", "button", "submit", "file", "range"]);

function isTextEntry(node: unknown): boolean {
  if (!isEditableNode(node)) return false;
  const { tagName, type = "" } = node as { readonly tagName?: string; readonly type?: string };
  return tagName !== "SELECT" && !(tagName === "INPUT" && TEXTLESS_INPUTS.has(type));
}

function hasOpenDialog(): boolean {
  return Boolean(
    typeof document.querySelector === "function" && document.querySelector("dialog[open]"),
  );
}

function focusFirstSearchInput(): boolean {
  if (typeof document.getElementById !== "function") return false;
  const target = SEARCH_INPUT_IDS.map((id) => document.getElementById(id)).find(Boolean);
  if (!target) return false;
  target.focus();
  return true;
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

function isPickerShortcut(event: KeyboardEvent): boolean {
  return isModKey(event) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "k";
}

function isUndoShortcut(event: KeyboardEvent): boolean {
  return isModKey(event) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "z";
}

function canRunPlainShortcut(event: KeyboardEvent): boolean {
  return !isModKey(event) && !event.altKey && !isEditableContext(event) && !hasOpenDialog();
}

function handlePlainShortcut(event: KeyboardEvent, onOpenShortcuts?: () => void): void {
  if (!canRunPlainShortcut(event)) return;
  if (event.key === "/") {
    if (focusFirstSearchInput()) event.preventDefault();
    return;
  }
  if (event.key === "?" && onOpenShortcuts) {
    event.preventDefault();
    onOpenShortcuts();
  }
}

export interface UseAppShortcutsOptions {
  readonly onCopy: () => void;
  readonly onUndo: () => void;
  readonly onOpenPicker: () => void;
  readonly onOpenShortcuts?: () => void;
}

/** Open state of the dialogs that the shortcuts open. */
export function useShortcutDialogs() {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const openPicker = useCallback(() => setPickerOpen(true), []);
  const openShortcuts = useCallback(() => setShortcutsOpen(true), []);
  return {
    pickerOpen,
    setPickerOpen,
    openPicker,
    shortcutsOpen,
    setShortcutsOpen,
    openShortcuts,
  };
}

function handleUndoShortcut(event: KeyboardEvent, onUndo: () => void): void {
  if (isTextEntry(event.target) || isTextEntry(document.activeElement)) return;
  // Why: the browser would otherwise undo typing in a field that no longer has the focus.
  event.preventDefault();
  onUndo();
}

export function useAppShortcuts(options: UseAppShortcutsOptions) {
  const { onCopy, onUndo, onOpenPicker, onOpenShortcuts } = options;

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (isComposingEvent(event)) return;
    if (isCopyShortcut(event)) {
      // Why: the browser would otherwise open its own tools where the page has nothing to copy.
      event.preventDefault();
      if (!event.repeat) onCopy();
    } else if (isUndoShortcut(event)) {
      handleUndoShortcut(event, onUndo);
    } else if (isPickerShortcut(event)) {
      event.preventDefault();
      onOpenPicker();
    } else handlePlainShortcut(event, onOpenShortcuts);
  });

  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
}
