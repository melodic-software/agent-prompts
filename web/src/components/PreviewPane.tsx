import { type KeyboardEvent, useId, useRef, useState } from "react";

import { blobBaseUrl, githubBlobUrl } from "../domain/sources.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  OutputMode,
  RefPin,
  RenderView,
  SourceFileEntry,
} from "../domain/types.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView, useMarkdownNavigation } from "./MarkdownContent.tsx";
import { RenderViewToggle, SegmentedControl } from "./SegmentedControl.tsx";
import { Switch } from "./Switch.tsx";

interface PreviewPaneProps {
  readonly manifest: Manifest;
  readonly assembledText: string;
  readonly outputMode: OutputMode;
  readonly refPin: RefPin;
  readonly renderView: RenderView;
  readonly filesMap: Readonly<Record<string, SourceFileEntry>>;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly onOutputModeChange: (mode: OutputMode) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
}

const OUTPUT_MODES: readonly (readonly [OutputMode, string])[] = [
  ["compact", "Compact URLs"],
  ["inline", "Inline"],
  ["task-only", "Task only"],
];

const PANEL_STYLE = { display: "flex", flexDirection: "column", gap: 12, minWidth: 0 } as const;

interface PreviewBodyProps {
  readonly composeTab: "assembled" | "source";
  readonly renderView: RenderView;
  readonly assembledText: string;
  readonly wrapLines: boolean;
  readonly onToggleWrap: () => void;
  readonly fileKeys: readonly string[];
  readonly activeSourceKey: string;
  readonly activeSourceFile: SourceFileEntry | undefined;
  readonly onSelectSourceKey: (key: string) => void;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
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
    activeSourceFile,
    onSelectSourceKey,
    docsByPath,
    blobBase,
  } = props;
  const wrapBaseId = useId();
  const wrapSwitchId = `${wrapBaseId}-wrap`;
  const wrapLabelId = `${wrapBaseId}-wrap-label`;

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
              <label id={wrapLabelId} htmlFor={wrapSwitchId} style={{ cursor: "pointer" }}>
                Wrap lines
              </label>
              <Switch
                id={wrapSwitchId}
                checked={wrapLines}
                labeledBy={wrapLabelId}
                onToggle={onToggleWrap}
              />
            </div>
          ) : (
            <span className="field-hint">Copy prompt always copies exact raw Markdown</span>
          )}
        </div>

        <div className="doc-viewport" data-testid="prompt-preview">
          {renderView === "rendered" ? (
            <MarkdownView
              content={assembledText}
              docsByPath={docsByPath}
              blobBase={blobBase}
              headingOffset={1}
            />
          ) : (
            <pre className={`code-pre ${wrapLines ? "" : "nowrap"}`}>{assembledText}</pre>
          )}
        </div>
      </>
    );
  }

  const content = activeSourceFile?.content ?? "";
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
          <MarkdownView
            content={content}
            docsByPath={docsByPath}
            currentDocPath={activeSourceFile?.path ?? undefined}
            blobBase={blobBase}
            headingOffset={1}
          />
        ) : (
          <pre className="code-pre">{content}</pre>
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
    docsByPath,
    onOutputModeChange,
    onRenderViewChange,
    onCopyText,
    onOpenDoc,
  } = props;

  const [composeTab, setComposeTab] = useState<"assembled" | "source">("assembled");
  const [sourceFileKey, setSourceFileKey] = useState("");
  const [wrapLines, setWrapLines] = useState(true);
  const viewportRef = useRef<HTMLDivElement>(null);
  const assembledTabRef = useRef<HTMLButtonElement>(null);
  const sourceTabRef = useRef<HTMLButtonElement>(null);
  const tabBaseId = useId();

  const assembledTabId = `${tabBaseId}-tab-assembled`;
  const sourceTabId = `${tabBaseId}-tab-source`;
  const assembledPanelId = `${tabBaseId}-panel-assembled`;
  const sourcePanelId = `${tabBaseId}-panel-source`;

  const fileKeys = Object.keys(filesMap);
  const activeSourceKey = filesMap[sourceFileKey] ? sourceFileKey : (fileKeys[0] ?? "");
  const activeSourceFile = filesMap[activeSourceKey];
  const blobBase = blobBaseUrl(manifest, refPin);

  useMarkdownNavigation({ containerRef: viewportRef, onOpenDoc });

  function selectTab(next: "assembled" | "source") {
    setComposeTab(next);
    (next === "assembled" ? assembledTabRef : sourceTabRef).current?.focus();
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      selectTab(composeTab === "assembled" ? "source" : "assembled");
    } else if (event.key === "Home") {
      event.preventDefault();
      selectTab("assembled");
    } else if (event.key === "End") {
      event.preventDefault();
      selectTab("source");
    }
  }

  return (
    <div
      ref={viewportRef}
      style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}
    >
      <div className="underline-tabs">
        <div className="underline-tab-list" role="tablist" aria-label="Prompt view">
          <button
            ref={assembledTabRef}
            id={assembledTabId}
            type="button"
            role="tab"
            aria-selected={composeTab === "assembled"}
            aria-controls={assembledPanelId}
            tabIndex={composeTab === "assembled" ? 0 : -1}
            className="underline-tab"
            onKeyDown={handleTabKeyDown}
            onClick={() => setComposeTab("assembled")}
          >
            Assembled prompt
          </button>
          <button
            ref={sourceTabRef}
            id={sourceTabId}
            type="button"
            role="tab"
            aria-selected={composeTab === "source"}
            aria-controls={sourcePanelId}
            tabIndex={composeTab === "source" ? 0 : -1}
            className="underline-tab"
            onKeyDown={handleTabKeyDown}
            onClick={() => setComposeTab("source")}
          >
            Source files (<span className="tabular">{fileKeys.length}</span>)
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
            <SegmentedControl
              ariaLabel="Output format"
              options={OUTPUT_MODES}
              value={outputMode}
              testId="output-mode"
              onChange={onOutputModeChange}
            />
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

          <RenderViewToggle value={renderView} testId="render-mode" onChange={onRenderViewChange} />
        </div>
      </div>

      <div
        id={assembledPanelId}
        role="tabpanel"
        aria-labelledby={assembledTabId}
        hidden={composeTab !== "assembled"}
        style={composeTab === "assembled" ? PANEL_STYLE : undefined}
      >
        {composeTab === "assembled" ? (
          <PreviewBody
            composeTab="assembled"
            renderView={renderView}
            assembledText={assembledText}
            wrapLines={wrapLines}
            onToggleWrap={() => setWrapLines((v) => !v)}
            fileKeys={fileKeys}
            activeSourceKey={activeSourceKey}
            activeSourceFile={activeSourceFile}
            onSelectSourceKey={setSourceFileKey}
            docsByPath={docsByPath}
            blobBase={blobBase}
          />
        ) : null}
      </div>

      <div
        id={sourcePanelId}
        role="tabpanel"
        aria-labelledby={sourceTabId}
        hidden={composeTab !== "source"}
        style={composeTab === "source" ? PANEL_STYLE : undefined}
      >
        {composeTab === "source" ? (
          <PreviewBody
            composeTab="source"
            renderView={renderView}
            assembledText={assembledText}
            wrapLines={wrapLines}
            onToggleWrap={() => setWrapLines((v) => !v)}
            fileKeys={fileKeys}
            activeSourceKey={activeSourceKey}
            activeSourceFile={activeSourceFile}
            onSelectSourceKey={setSourceFileKey}
            docsByPath={docsByPath}
            blobBase={blobBase}
          />
        ) : null}
      </div>
    </div>
  );
}
