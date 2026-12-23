import type { ReactNode } from "react";

import { blobBaseUrl, rawBaseUrl } from "../domain/sources.ts";
import type { DocLinkTarget, Manifest, RefPin, RenderView, RuleDoc } from "../domain/types.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView } from "./MarkdownContent.tsx";
import { RenderViewToggle } from "./SegmentedControl.tsx";

interface DocReaderProps {
  readonly manifest: Manifest;
  readonly refPin: RefPin;
  readonly doc: Pick<RuleDoc, "title" | "path" | "lines" | "bytes" | "updatedAt" | "content">;
  readonly tag: string;
  readonly summary?: string;
  readonly ariaLabel: string;
  readonly titleTestId?: string;
  readonly viewportTestId: string;
  readonly extraAction?: ReactNode;
  readonly renderView: RenderView;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<boolean>;
}

export function DocReader(props: DocReaderProps) {
  const { manifest, refPin, doc, summary, renderView, onCopyText } = props;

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

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              void onCopyText(
                `${rawBaseUrl(manifest, refPin)}/${doc.path}`,
                "Copied raw GitHub URL",
              )
            }
          >
            <Icon name="link" small /> Copy URL
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void onCopyText(doc.content, `Copied ${doc.path}`)}
          >
            <Icon name="copy" small /> Copy markdown
          </button>
        </div>
      </div>

      <div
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
          />
        ) : (
          <pre className="code-pre">{doc.content}</pre>
        )}
      </div>
    </section>
  );
}
