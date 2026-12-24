import { type ReactNode, useEffect, useRef } from "react";

import { blobBaseUrl, rawBaseUrl } from "../domain/sources.ts";
import type { DocLinkTarget, Manifest, RefPin, RenderView, RuleDoc } from "../domain/types.ts";
import { useCopiedKey } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView } from "./MarkdownContent.tsx";
import { RenderViewToggle } from "./SegmentedControl.tsx";

interface DocReaderProps {
  readonly manifest: Manifest;
  readonly refPin: RefPin;
  readonly doc: Pick<RuleDoc, "title" | "path" | "lines" | "bytes" | "updatedAt" | "content">;
  readonly tag: string;
  readonly summary?: string;
  readonly shareUrl?: string | undefined;
  readonly ariaLabel: string;
  readonly titleTestId?: string;
  readonly viewportTestId: string;
  readonly extraAction?: ReactNode;
  readonly renderView: RenderView;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
}

export function DocReader(props: DocReaderProps) {
  const { manifest, refPin, doc, summary, shareUrl, renderView, onCopyText } = props;
  const { copiedKey, markCopied } = useCopiedKey();
  const docViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void doc.path;
    if (docViewportRef.current) docViewportRef.current.scrollTop = 0;
  }, [doc.path]);

  const copiedLink = copiedKey === "link";
  const copiedRaw = copiedKey === "raw";
  const copiedMd = copiedKey === "md";

  return (
    <section className="composer-surface" aria-label={props.ariaLabel}>
      <div className="composer-head">
        <div className="composer-title-block">
          <h1 className="page-h1" data-testid={props.titleTestId}>
            {doc.title}
          </h1>
          {summary ? (
            <p className="page-sub" style={{ marginTop: 0 }}>
              {summary}
            </p>
          ) : null}
          <div className="composer-meta-line">
            <span className="tag">{props.tag}</span>
            <span className="input-mono">{doc.path}</span>
            <span className="tabular">
              {doc.lines} lines · {(doc.bytes / 1024).toFixed(1)} KB
            </span>
            <span className="tabular">Updated {doc.updatedAt}</span>
          </div>
        </div>

        <div className="composer-actions">
          <RenderViewToggle value={renderView} onChange={props.onRenderViewChange} />

          {props.extraAction}

          {shareUrl ? (
            <button
              type="button"
              className={`btn btn-secondary ${copiedLink ? "btn-copied" : ""}`.trim()}
              data-testid="doc-copy-link-btn"
              aria-label={`Copy link to ${doc.title}`}
              title="Copy shareable page link"
              onClick={() =>
                void onCopyText(shareUrl, "Copied shareable link", () => markCopied("link"))
              }
            >
              <Icon name={copiedLink ? "check" : "link"} small />
              {copiedLink ? "Copied" : "Copy link"}
            </button>
          ) : null}

          <button
            type="button"
            className={`btn btn-secondary ${copiedRaw ? "btn-copied" : ""}`.trim()}
            data-testid="doc-copy-raw-url-btn"
            aria-label={`Copy raw URL for ${doc.path} (for AI agents)`}
            title="Copy raw GitHub Markdown URL for AI agents"
            onClick={() =>
              void onCopyText(
                `${rawBaseUrl(manifest, refPin)}/${doc.path}`,
                "Copied raw Markdown URL",
                () => markCopied("raw"),
              )
            }
          >
            <Icon name={copiedRaw ? "check" : "code"} small />
            {copiedRaw ? "Copied" : "Copy raw URL"}
          </button>

          <button
            type="button"
            className={`btn btn-primary ${copiedMd ? "btn-copied" : ""}`.trim()}
            onClick={() =>
              void onCopyText(doc.content, `Copied ${doc.path}`, () => markCopied("md"))
            }
          >
            <Icon name={copiedMd ? "check" : "copy"} small />
            {copiedMd ? "Copied" : "Copy markdown"}
          </button>
        </div>
      </div>

      <div
        ref={docViewportRef}
        className="doc-viewport"
        style={{ maxHeight: "calc(100dvh - 245px)" }}
        data-testid={props.viewportTestId}
      >
        {renderView === "rendered" ? (
          <MarkdownView
            content={doc.content}
            docsByPath={props.docsByPath}
            currentDocPath={doc.path}
            blobBase={blobBaseUrl(manifest, refPin)}
            headingOffset={1}
          />
        ) : (
          <pre className="code-pre">{doc.content}</pre>
        )}
      </div>
    </section>
  );
}
