import { useEffect, useMemo, useRef, useState } from "react";

import type { VocabDoc, VocabDomain } from "../domain/types.ts";
import {
  buildVocabRecommendPrompt,
  getVocabFamilyKey,
  parseSlugListInput,
} from "../domain/vocabulary.ts";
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
  readonly onCopyPrompt: (text: string) => Promise<boolean>;
  readonly onApplySlugs: (slugs: readonly string[], additive: boolean) => void;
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

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [scopeDomain, setScopeDomain] = useState<string>(initialDomainSlug ?? "auto");
  const [slugInput, setSlugInput] = useState("");

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (mode && !dlg.open) {
      setScopeDomain(initialDomainSlug ?? "auto");
      dlg.showModal();
    } else if (!mode && dlg.open) {
      dlg.close();
    }
  }, [mode, initialDomainSlug]);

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
    <dialog
      ref={dialogRef}
      className="curator-dialog"
      aria-labelledby="curatorDialogTitle"
      onClose={onClose}
    >
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="curatorDialogTitle">
              {mode === "recommend"
                ? "Ask an agent to pick your vocabulary package"
                : "Import vocabulary slugs"}
            </h2>
            <p>
              {mode === "recommend"
                ? "Points your coding agent at tasks/select-domain-vocabulary/prompt.md so it uses 3-hop progressive disclosure and SSOT Related links."
                : "Paste comma-, space-, or newline-separated slugs returned by an agent or teammate."}
            </p>
          </div>
          <button type="button" className="btn-icon" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div className="dialog-body">
          {mode === "recommend" ? (
            <>
              <div className="field">
                <label className="field-label" htmlFor="curatorDomainScope">
                  Domain focus
                </label>
                <select
                  id="curatorDomainScope"
                  className="select"
                  value={scopeDomain}
                  onChange={(e) => setScopeDomain(e.target.value)}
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
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => onSwitchMode("import")}
                >
                  Have slugs already? Import slugs →
                </button>
                <div className="curator-foot-right">
                  <button type="button" className="btn btn-secondary" onClick={onClose}>
                    Close
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      void onCopyPrompt(recommendPrompt);
                      onClose();
                    }}
                  >
                    <Icon name="copy" small /> Copy prompt
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="field">
                <label className="field-label" htmlFor="curatorSlugInput">
                  Vocabulary slugs
                  <span className="field-hint">Backticks and .md paths are accepted</span>
                </label>
                <textarea
                  id="curatorSlugInput"
                  className="textarea"
                  rows={5}
                  placeholder="game-design, game-feel, level-design, platformer-mechanics, tilemaps, pixel-art"
                  value={slugInput}
                  onChange={(e) => setSlugInput(e.target.value)}
                />
              </div>

              {slugInput.trim() ? (
                <div className="import-feedback">
                  <div className="import-feedback-row">
                    <span className="filter-label">Matched ({parsedImport.matched.length})</span>
                    {parsedImport.matched.length > 0 ? (
                      <div className="pkg-chips">
                        {parsedImport.matched.map((doc) => (
                          <span
                            key={doc.slug}
                            className="pkg-chip pkg-chip-static"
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
                      <span className="filter-label">Unknown ({parsedImport.unknown.length})</span>
                      <div className="pkg-chips">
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
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => onSwitchMode("recommend")}
                >
                  ← Ask agent to pick
                </button>
                <div className="curator-foot-right">
                  <button type="button" className="btn btn-secondary" onClick={onClose}>
                    Cancel
                  </button>
                  {hasExistingSelection ? (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={parsedImport.matched.length === 0}
                      onClick={() => handleApply(true)}
                    >
                      + Add ({parsedImport.matched.length})
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={parsedImport.matched.length === 0}
                    onClick={() => handleApply(false)}
                  >
                    Apply slugs ({parsedImport.matched.length})
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
