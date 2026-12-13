import { useState } from "react";

import { githubBlobUrl } from "../domain/sources.ts";
import { renderMarkdownHtml } from "../domain/markdown.ts";
import type {
  Manifest,
  OutputMode,
  RefPin,
  RenderView,
  SourceFileEntry,
} from "../domain/types.ts";

import { Icon } from "./Icons.tsx";

interface PreviewPaneProps {
  readonly manifest: Manifest;
  readonly assembledText: string;
  readonly outputMode: OutputMode;
  readonly refPin: RefPin;
  readonly renderView: RenderView;
  readonly filesMap: Readonly<Record<string, SourceFileEntry>>;
  readonly onOutputModeChange: (mode: OutputMode) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<void>;
  readonly onOpenRule: (ruleId: string) => void;
}

export function PreviewPane(props: PreviewPaneProps) {
  const {
    manifest,
    assembledText,
    outputMode,
    refPin,
    renderView,
    filesMap,
    onOutputModeChange,
    onRenderViewChange,
    onCopyText,
    onOpenRule,
  } = props;

  const [composeTab, setComposeTab] = useState<"assembled" | "source">("assembled");
  const [sourceFileKey, setSourceFileKey] = useState("");
  const [wrapLines, setWrapLines] = useState(true);

  const fileKeys = Object.keys(filesMap);
  const activeSourceKey = filesMap[sourceFileKey] ? sourceFileKey : (fileKeys[0] ?? "");
  const activeSourceFile = filesMap[activeSourceKey];

  const lines = assembledText ? assembledText.split("\n").length : 0;
  const chars = assembledText.length;
  const estTokens = Math.ceil(chars / 4);
  const blobBase = githubBlobUrl(manifest, refPin, "").replace(/\/$/, "");

  function handleMarkdownClick(event: React.MouseEvent<HTMLDivElement>) {
    const btn = (event.target as HTMLElement).closest<HTMLElement>("[data-open-rule]");
    const ruleId = btn?.dataset.openRule;
    if (ruleId) onOpenRule(ruleId);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
      <div className="underline-tabs">
        <div className="underline-tab-list" role="tablist" aria-label="Prompt view">
          <button
            type="button"
            role="tab"
            aria-selected={composeTab === "assembled"}
            className="underline-tab"
            onClick={() => setComposeTab("assembled")}
          >
            Assembled prompt
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={composeTab === "source"}
            className="underline-tab"
            onClick={() => setComposeTab("source")}
          >
            Source files ({fileKeys.length})
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
            paddingBottom: 6,
          }}
        >
          {composeTab === "assembled" ? (
            <div
              className="segmented"
              role="group"
              aria-label="Output format"
              data-testid="output-mode"
            >
              {(
                [
                  ["inline", "Inline"],
                  ["compact", "Compact URLs"],
                  ["task-only", "Task only"],
                ] as readonly (readonly [OutputMode, string])[]
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={outputMode === mode}
                  onClick={() => onOutputModeChange(mode)}
                >
                  {label}
                </button>
              ))}
            </div>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  if (activeSourceFile) {
                    void onCopyText(activeSourceFile.content, `Copied ${activeSourceKey}`);
                  }
                }}
              >
                <Icon name="copy" small /> Copy file
              </button>
              {activeSourceFile?.path ? (
                <a
                  href={githubBlobUrl(manifest, refPin, activeSourceFile.path)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-quiet btn-sm"
                >
                  GitHub <Icon name="external" small />
                </a>
              ) : null}
            </>
          )}

          <div
            className="segmented"
            role="group"
            aria-label="Markdown display mode"
            data-testid="render-mode"
          >
            <button
              type="button"
              aria-pressed={renderView === "rendered"}
              onClick={() => onRenderViewChange("rendered")}
            >
              Rendered
            </button>
            <button
              type="button"
              aria-pressed={renderView === "raw"}
              onClick={() => onRenderViewChange("raw")}
            >
              Raw
            </button>
          </div>
        </div>
      </div>

      {composeTab === "assembled" ? (
        <>
          <div className="preview-toolbar">
            <span className="tabular">
              {lines} lines · {chars.toLocaleString()} chars · ~{estTokens.toLocaleString()} tokens
            </span>
            {renderView === "raw" ? (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <span>Wrap lines</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={wrapLines}
                  className="switch-btn"
                  aria-label="Wrap long lines"
                  onClick={() => setWrapLines((v) => !v)}
                />
              </div>
            ) : (
              <span className="field-hint">Copy prompt always copies exact raw Markdown</span>
            )}
          </div>

          {/* biome-ignore lint/a11y/useKeyWithClickEvents: delegated click for in-app buttons */}
          <div
            className="doc-viewport"
            data-testid="prompt-preview"
            onClick={handleMarkdownClick}
          >
            {renderView === "rendered" ? (
              <div
                className="md-view"
                // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized HTML-escaped Markdown
                dangerouslySetInnerHTML={{
                  __html: renderMarkdownHtml(assembledText, manifest.rulesDocs, blobBase),
                }}
              />
            ) : (
              <pre className={`code-pre ${wrapLines ? "" : "nowrap"}`}>{assembledText}</pre>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="chip-row">
            {fileKeys.map((k) => (
              <button
                key={k}
                type="button"
                className="chip"
                aria-pressed={k === activeSourceKey}
                onClick={() => setSourceFileKey(k)}
              >
                {k}
              </button>
            ))}
          </div>

          {/* biome-ignore lint/a11y/useKeyWithClickEvents: delegated click for in-app buttons */}
          <div
            className="doc-viewport"
            data-testid="source-preview"
            onClick={handleMarkdownClick}
          >
            {renderView === "rendered" ? (
              <div
                className="md-view"
                // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized HTML-escaped Markdown
                dangerouslySetInnerHTML={{
                  __html: renderMarkdownHtml(
                    activeSourceFile?.content ?? "",
                    manifest.rulesDocs,
                    blobBase,
                  ),
                }}
              />
            ) : (
              <pre className="code-pre">{activeSourceFile?.content ?? ""}</pre>
            )}
          </div>
        </>
      )}
    </div>
  );
}
