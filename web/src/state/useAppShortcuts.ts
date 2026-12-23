import { useEffect } from "react";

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
  "railSearch",
  "rulesSearch",
  "vocabSearch",
  "guidesSearch",
];

export function useAppShortcuts(options: {
  readonly manifest: Manifest;
  readonly selectedItem: PromptItem;
  readonly activeProfile: Profile;
  readonly overridesOn: boolean;
  readonly sessionOverrides: SessionOverrides;
  readonly paramValues: ParamValuesMap;
  readonly attachedVocabs: readonly VocabDoc[];
  readonly copyText: (text: string, message?: string) => Promise<boolean>;
  readonly onOpenPicker: () => void;
}) {
  const {
    manifest,
    selectedItem,
    activeProfile,
    overridesOn,
    sessionOverrides,
    paramValues,
    attachedVocabs,
    copyText,
    onOpenPicker,
  } = options;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();
      if (mod && event.shiftKey && key === "c") {
        event.preventDefault();
        const { text } = buildAssembledPrompt({
          manifest,
          item: selectedItem,
          profile: activeProfile,
          overridesOn,
          sessionOverrides,
          paramValues,
          vocabDocs: attachedVocabs,
        });
        void copyText(text, `Copied "${selectedItem.title}"`);
        return;
      }
      if (mod && key === "k") {
        event.preventDefault();
        onOpenPicker();
        return;
      }
      if (
        event.key === "/" &&
        !FIELD_TAGS.has(document.activeElement?.tagName ?? "") &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        SEARCH_INPUT_IDS.map((id) => document.getElementById(id))
          .find(Boolean)
          ?.focus();
      }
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
    copyText,
    onOpenPicker,
  ]);
}
