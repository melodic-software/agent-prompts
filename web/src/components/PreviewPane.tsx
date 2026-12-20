import { useEffect, useRef, useState } from "react";

import { githubBlobUrl } from "../domain/sources.ts";
import type { Manifest, OutputMode, RefPin, RenderView, SourceFileEntry } from "../domain/types.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView } from "./MarkdownContent.tsx";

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

const OUTPUT_MODES: readonly (readonly [OutputMode, string])[] = [
  ["inline", "Inline"],
  ["compact", "Compact URLs"],
  ["task-only", "Task only"],
];

interface PreviewBodyProps {
  readonly composeTab: "assembled" | "source";
  readonly renderView: RenderView;
  readonly assembledText: string;
  readonly wrapLines: boolean;
  readonly onToggleWrap: () => void;
  readonly fileKeys: readonly string[];
  readonly activeSourceKey: string;
  readonly activeSourceContent: string;
  readonly onSelectSourceKey: (key: string) => void;
  readonly rulesDocs: Manifest["rulesDocs"];
  readonly blobBase: string;
}

function PreviewBody(props: PreviewBodyProps) {
  const {
    composeTab,
    renderView,
    assembledText,
    wrapLines,
    onToggleWrap,
    fileKeys,
    activeSourceKey,
    activeSourceContent,
    onSelectSourceKey,
    rulesDocs,
    blobBase,
  } = props;

  if (composeTab === "assembled") {
    const lines = assembledText ? assembledText.split("\n").length : 0;
    const chars = assembledText.length;
    const estTokens = Math.ceil(chars / 4);
    return (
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
                onClick={onToggleWrap}
              />
            </div>
          ) : (
            <span className="field-hint">Copy prompt always copies exact raw Markdown</span>
          )}
        </div>

        <div className="doc-viewport" data-testid="prompt-preview">
          {renderView === "rendered" ? (
            <MarkdownView content={assembledText} rulesDocs={rulesDocs} blobBase={blobBase} />
          ) : (
            <pre className={`code-pre ${wrapLines ? "" : "nowrap"}`}>{assembledText}</pre>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="chip-row">
        {fileKeys.map((k) => (
          <button
            key={k}
            type="button"
            className="chip"
            aria-pressed={k === activeSourceKey}
            onClick={() => onSelectSourceKey(k)}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="doc-viewport" data-testid="source-preview">
        {renderView === "rendered" ? (
          <MarkdownView content={activeSourceContent} rulesDocs={rulesDocs} blobBase={blobBase} />
        ) : (
          <pre className="code-pre">{activeSourceContent}</pre>
        )}
      </div>
    </>
  );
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
  const viewportRef = useRef<HTMLDivElement>(null);

  const fileKeys = Object.keys(filesMap);
  const activeSourceKey = filesMap[sourceFileKey] ? sourceFileKey : (fileKeys[0] ?? "");
  const activeSourceFile = filesMap[activeSourceKey];
  const blobBase = githubBlobUrl(manifest, refPin, "").replace(/\/$/, "");

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onClick = (event: MouseEvent) => {
      const btn = (event.target as HTMLElement).closest<HTMLElement>("[data-open-rule]");
      const ruleId = btn?.dataset.openRule;
      if (ruleId) onOpenRule(ruleId);
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, [onOpenRule]);

  return (
    <div
      ref={viewportRef}
      style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}
    >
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
            <fieldset className="segmented" aria-label="Output format" data-testid="output-mode">
              {OUTPUT_MODES.map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={outputMode === mode}
                  onClick={() => onOutputModeChange(mode)}
                >
                  {label}
                </button>
              ))}
            </fieldset>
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

          <fieldset
            className="segmented"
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
          </fieldset>
        </div>
      </div>

      <PreviewBody
        composeTab={composeTab}
        renderView={renderView}
        assembledText={assembledText}
        wrapLines={wrapLines}
        onToggleWrap={() => setWrapLines((v) => !v)}
        fileKeys={fileKeys}
        activeSourceKey={activeSourceKey}
        activeSourceContent={activeSourceFile?.content ?? ""}
        onSelectSourceKey={setSourceFileKey}
        rulesDocs={manifest.rulesDocs}
        blobBase={blobBase}
      />
    </div>
  );
}
