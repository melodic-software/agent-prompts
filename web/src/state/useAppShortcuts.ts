import { useCallback, useEffect, useState } from "react";

import { buildAssembledPrompt } from "../domain/assemble.ts";
import type {
  Manifest,
  ParamValuesMap,
  Profile,
  PromptItem,
  SessionOverrides,
  VocabDoc,
} from "../domain/types.ts";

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
  readonly manifest: Manifest;
  readonly selectedItem: PromptItem;
  readonly activeProfile: Profile;
  readonly overridesOn: boolean;
  readonly sessionOverrides: SessionOverrides;
  readonly paramValues: ParamValuesMap;
  readonly attachedVocabs: readonly VocabDoc[];
  readonly addendum: string;
  readonly copyText: (text: string, message?: string, onCopied?: () => void) => Promise<void>;
  readonly onPromptCopied: (slug: string) => void;
  readonly onUndo: () => void;
  readonly onOpenPicker: () => void;
  readonly onOpenShortcuts?: () => void;
  readonly canCopyPrompt?: boolean;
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
  const {
    manifest,
    selectedItem,
    activeProfile,
    overridesOn,
    sessionOverrides,
    paramValues,
    attachedVocabs,
    addendum,
    copyText,
    onPromptCopied,
    onUndo,
    onOpenPicker,
    onOpenShortcuts,
    canCopyPrompt,
  } = options;

  useEffect(() => {
    function triggerCopy(event: KeyboardEvent) {
      if (hasOpenDialog() || !(canCopyPrompt ?? true)) return;
      event.preventDefault();
      const { text } = buildAssembledPrompt({
        manifest,
        item: selectedItem,
        profile: activeProfile,
        overridesOn,
        sessionOverrides,
        paramValues,
        vocabDocs: attachedVocabs,
        addendum,
      });
      void copyText(text, `Copied "${selectedItem.title}"`, () =>
        onPromptCopied(selectedItem.slug),
      );
    }

    function onKeyDown(event: KeyboardEvent) {
      if (isComposingEvent(event)) return;
      if (isCopyShortcut(event)) {
        triggerCopy(event);
        return;
      }
      if (isUndoShortcut(event)) {
        handleUndoShortcut(event, onUndo);
        return;
      }
      if (isPickerShortcut(event)) {
        event.preventDefault();
        onOpenPicker();
        return;
      }
      handlePlainShortcut(event, onOpenShortcuts);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    manifest,
    selectedItem,
    activeProfile,
    overridesOn,
    sessionOverrides,
    paramValues,
    attachedVocabs,
    addendum,
    copyText,
    onPromptCopied,
    onUndo,
    onOpenPicker,
    onOpenShortcuts,
    canCopyPrompt,
  ]);
}
