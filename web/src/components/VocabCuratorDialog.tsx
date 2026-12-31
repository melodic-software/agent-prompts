import { useEffect, useMemo, useState } from "react";

import type { VocabDoc, VocabDomain } from "../domain/types.ts";
import {
  buildVocabRecommendPrompt,
  getVocabFamilyKey,
  parseSlugListInput,
} from "../domain/vocabulary.ts";
import { useModalDialog } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";

export type CuratorDialogMode = "recommend" | "import" | null;

interface VocabCuratorDialogProps {
  readonly mode: CuratorDialogMode;
  readonly initialDomainSlug: string | null;
  readonly domains: readonly VocabDomain[];
  readonly allVocabs: readonly VocabDoc[];
  readonly hasExistingSelection: boolean;
  readonly rawBase: string;
  readonly onClose: () => void;
  readonly onSwitchMode: (mode: "recommend" | "import") => void;
  readonly onCopyPrompt: (text: string) => void;
  readonly onApplySlugs: (slugs: readonly string[], additive: boolean) => void;
}

function CuratorRecommendBody({
  scopeDomain,
  domains,
  recommendPrompt,
  onScopeChange,
  onSwitchToImport,
  onClose,
  onCopyAndClose,
}: {
  readonly scopeDomain: string;
  readonly domains: readonly VocabDomain[];
  readonly recommendPrompt: string;
  readonly onScopeChange: (value: string) => void;
  readonly onSwitchToImport: () => void;
  readonly onClose: () => void;
  readonly onCopyAndClose: () => void;
}) {
  return (
    <>
      <div className="field">
        <label className="field-label" htmlFor="curatorDomainScope">
          Domain focus
        </label>
        <select
          id="curatorDomainScope"
          className="select"
          value={scopeDomain}
          onChange={(e) => onScopeChange(e.target.value)}
        >
          <option value="auto">Auto (let agent pick 1–3 domains from project)</option>
          {domains.map((dom) => (
            <option key={dom.slug} value={dom.slug}>
              {dom.title} ({dom.slug})
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="curatorPromptPreview">
          Copy-ready prompt
        </label>
        <textarea
          id="curatorPromptPreview"
          className="textarea curator-prompt-box"
          rows={8}
          readOnly
          value={recommendPrompt}
        />
      </div>

      <div className="curator-foot">
        <button type="button" className="btn btn-quiet btn-sm" onClick={onSwitchToImport}>
          Have slugs already? Import slugs →
        </button>
        <div className="curator-foot-right">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            data-main-copy=""
            onClick={onCopyAndClose}
          >
            <Icon name="copy" small /> Copy prompt
          </button>
        </div>
      </div>
    </>
  );
}

function CuratorImportBody({
  slugInput,
  parsedImport,
  hasExistingSelection,
  onSlugInputChange,
  onSwitchToRecommend,
  onClose,
  onApply,
}: {
  readonly slugInput: string;
  readonly parsedImport: ReturnType<typeof parseSlugListInput>;
  readonly hasExistingSelection: boolean;
  readonly onSlugInputChange: (value: string) => void;
  readonly onSwitchToRecommend: () => void;
  readonly onClose: () => void;
  readonly onApply: (additive: boolean) => void;
}) {
  return (
    <>
      <div className="field">
        <label className="field-label" htmlFor="curatorSlugInput">
          Vocabulary slugs
        </label>
        <textarea
          id="curatorSlugInput"
          className="textarea"
          rows={5}
          aria-describedby="curatorSlugHint"
          placeholder="game-design, game-feel, level-design, platformer-mechanics, tilemaps, pixel-art"
          value={slugInput}
          onChange={(e) => onSlugInputChange(e.target.value)}
        />
        <span id="curatorSlugHint" className="field-hint">
          Backticks and .md paths are accepted
        </span>
      </div>

      {slugInput.trim() ? (
        <div className="import-feedback">
          <div className="import-feedback-row">
            <span className="filter-label tabular">Matched ({parsedImport.matched.length})</span>
            {parsedImport.matched.length > 0 ? (
              <div className="vocab-preset-chips">
                {parsedImport.matched.map((doc) => (
                  <span
                    key={doc.slug}
                    className="vocab-preset-chip vocab-preset-chip-static"
                    data-family={getVocabFamilyKey(doc)}
                  >
                    {doc.title}
                  </span>
                ))}
              </div>
            ) : (
              <span className="field-hint">No known slugs matched yet.</span>
            )}
          </div>

          {parsedImport.unknown.length > 0 ? (
            <div className="import-feedback-row">
              <span className="filter-label tabular">Unknown ({parsedImport.unknown.length})</span>
              <div className="vocab-preset-chips">
                {parsedImport.unknown.map((slug) => (
                  <span key={slug} className="tag tag-warn input-mono">
                    {slug}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="curator-foot">
        <button type="button" className="btn btn-quiet btn-sm" onClick={onSwitchToRecommend}>
          ← Ask agent to pick
        </button>
        <div className="curator-foot-right">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          {hasExistingSelection ? (
            <button
              type="button"
              className="btn btn-secondary tabular"
              disabled={parsedImport.matched.length === 0}
              onClick={() => onApply(true)}
            >
              + Add ({parsedImport.matched.length})
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-primary tabular"
            disabled={parsedImport.matched.length === 0}
            onClick={() => onApply(false)}
          >
            {hasExistingSelection ? "Replace selection" : "Apply slugs"} (
            {parsedImport.matched.length})
          </button>
        </div>
      </div>
    </>
  );
}

export function VocabCuratorDialog(props: VocabCuratorDialogProps) {
  const {
    mode,
    initialDomainSlug,
    domains,
    allVocabs,
    hasExistingSelection,
    rawBase,
    onClose,
    onSwitchMode,
    onCopyPrompt,
    onApplySlugs,
  } = props;

  const open = mode !== null;
  const { dialogRef, requestClose } = useModalDialog({ open, onClose });
  const [scopeDomain, setScopeDomain] = useState<string>(initialDomainSlug ?? "auto");
  const [slugInput, setSlugInput] = useState("");

  useEffect(() => {
    if (open) {
      setScopeDomain(initialDomainSlug ?? "auto");
    }
  }, [open, initialDomainSlug]);

  const recommendPrompt = useMemo(
    () => buildVocabRecommendPrompt(scopeDomain === "auto" ? null : scopeDomain, rawBase),
    [scopeDomain, rawBase],
  );

  const parsedImport = useMemo(
    () => parseSlugListInput(slugInput, allVocabs),
    [slugInput, allVocabs],
  );

  function handleApply(additive: boolean) {
    if (parsedImport.matched.length === 0) return;
    onApplySlugs(
      parsedImport.matched.map((d) => d.slug),
      additive,
    );
    setSlugInput("");
    onClose();
  }

  return (
    <dialog ref={dialogRef} className="curator-dialog" aria-labelledby="curatorDialogTitle">
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="curatorDialogTitle">
              {mode === "recommend"
                ? "Ask an agent to pick your vocabulary slices"
                : "Import vocabulary slugs"}
            </h2>
            <p>
              {mode === "recommend"
                ? "Points your coding agent at tasks/select-domain-vocabulary/prompt.md so it uses 3-hop progressive disclosure and SSOT Related links."
                : "Paste comma-, space-, or newline-separated slugs returned by an agent or teammate."}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            aria-label="Close dialog"
            onClick={requestClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="dialog-body">
          {mode === "recommend" ? (
            <CuratorRecommendBody
              scopeDomain={scopeDomain}
              domains={domains}
              recommendPrompt={recommendPrompt}
              onScopeChange={setScopeDomain}
              onSwitchToImport={() => onSwitchMode("import")}
              onClose={requestClose}
              onCopyAndClose={() => {
                void onCopyPrompt(recommendPrompt);
                onClose();
              }}
            />
          ) : (
            <CuratorImportBody
              slugInput={slugInput}
              parsedImport={parsedImport}
              hasExistingSelection={hasExistingSelection}
              onSlugInputChange={setSlugInput}
              onSwitchToRecommend={() => onSwitchMode("recommend")}
              onClose={requestClose}
              onApply={handleApply}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
