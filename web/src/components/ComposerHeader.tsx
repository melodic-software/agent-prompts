import type { PromptItem } from "../domain/types.ts";
import { Icon } from "./Icons.tsx";
import { InlineCodeText } from "./MarkdownContent.tsx";

export interface ComposerHeaderProps {
  readonly item: PromptItem;
  readonly isPinned: boolean;
  readonly copiedKey: string | null;
  readonly modKey: string;
  readonly shareUrl: string;
  readonly rawUrl: string;
  readonly onEditLocalPrompt: (item: PromptItem) => void;
  readonly onTogglePin: (slug: string) => void;
  readonly onCopyLink: (url: string) => void;
  readonly onCopyRawUrl: (url: string) => void;
  readonly onCopyPrompt: () => void;
}

interface CopyActionButtonProps {
  readonly variant: "primary" | "secondary";
  readonly copied: boolean;
  readonly icon: "link" | "code" | "copy";
  readonly label: string;
  readonly testId: string;
  readonly ariaLabel?: string;
  readonly title: string;
  readonly onClick: () => void;
}

function CopyActionButton({
  variant,
  copied,
  icon,
  label,
  testId,
  ariaLabel,
  title,
  onClick,
}: CopyActionButtonProps) {
  return (
    <button
      type="button"
      className={`btn btn-${variant} ${copied ? "btn-copied" : ""}`.trim()}
      data-testid={testId}
      aria-label={ariaLabel}
      title={title}
      onClick={onClick}
    >
      <Icon name={copied ? "check" : icon} small />
      {copied ? "Copied" : label}
    </button>
  );
}

function PinPromptButton({
  slug,
  isPinned,
  onTogglePin,
}: {
  readonly slug: string;
  readonly isPinned: boolean;
  readonly onTogglePin: (slug: string) => void;
}) {
  const pinLabel = isPinned ? "Unpin" : "Pin";
  return (
    <button
      type="button"
      className="btn-icon"
      aria-pressed={isPinned}
      aria-label={`${pinLabel} prompt`}
      title={pinLabel}
      style={isPinned ? { color: "var(--warn)" } : undefined}
      onClick={() => onTogglePin(slug)}
    >
      <Icon name={isPinned ? "pinFilled" : "pin"} />
    </button>
  );
}

function ComposerActions(props: ComposerHeaderProps) {
  const {
    item,
    isPinned,
    copiedKey,
    modKey,
    shareUrl,
    rawUrl,
    onEditLocalPrompt,
    onTogglePin,
    onCopyLink,
    onCopyRawUrl,
    onCopyPrompt,
  } = props;
  const canShare = !item.isLocal && Boolean(item.primaryPath);

  return (
    <div className="composer-actions">
      {item.isLocal ? (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEditLocalPrompt(item)}
        >
          Edit
        </button>
      ) : null}
      {item.slug === "__general__" ? null : (
        <PinPromptButton slug={item.slug} isPinned={isPinned} onTogglePin={onTogglePin} />
      )}
      {canShare && shareUrl ? (
        <CopyActionButton
          variant="secondary"
          copied={copiedKey === "link"}
          icon="link"
          label="Copy link"
          testId="copy-link-btn"
          ariaLabel={`Copy link to ${item.title}`}
          title="Copy shareable page link"
          onClick={() => onCopyLink(shareUrl)}
        />
      ) : null}
      {canShare ? (
        <CopyActionButton
          variant="secondary"
          copied={copiedKey === "raw"}
          icon="code"
          label="Copy raw URL"
          testId="copy-raw-url-btn"
          ariaLabel={`Copy raw URL for ${item.title} (for AI agents)`}
          title="Copy raw GitHub Markdown URL for AI agents"
          onClick={() => onCopyRawUrl(rawUrl)}
        />
      ) : null}
      <CopyActionButton
        variant="primary"
        copied={copiedKey === "prompt"}
        icon="copy"
        label="Copy prompt"
        testId="copy-prompt-btn"
        title={`Copy prompt (${modKey}+Shift+C)`}
        onClick={onCopyPrompt}
      />
    </div>
  );
}

export function ComposerHeader(props: ComposerHeaderProps) {
  const { item } = props;
  const sourceLabel = item.sourceLabel || (item.sourceUrl ? "Source" : "Built-in");

  return (
    <div className="composer-head">
      <div className="composer-title-block">
        <h1 className="page-h1" data-testid="composer-title">
          {item.title}
        </h1>
        <p className="page-sub" style={{ marginTop: 0 }}>
          <InlineCodeText text={item.summary} />
        </p>
        <div className="composer-meta-line">
          <span className="tag">{item.category}</span>
          {item.isLocal ? <span className="tag tag-warn">Local only</span> : null}
          {item.updatedAt ? <span className="tabular">Updated {item.updatedAt}</span> : null}
          {item.sourceUrl ? (
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
              <span>
                <InlineCodeText text={sourceLabel} />
              </span>
              <Icon name="external" small />
            </a>
          ) : (
            <span>
              <InlineCodeText text={sourceLabel} />
            </span>
          )}
        </div>
      </div>

      <ComposerActions {...props} />
    </div>
  );
}
