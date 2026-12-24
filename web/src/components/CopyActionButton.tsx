import { Icon } from "./Icons.tsx";

interface CopyActionButtonProps {
  readonly variant: "primary" | "secondary";
  readonly copied: boolean;
  readonly icon: "link" | "code" | "copy";
  readonly label: string;
  readonly testId?: string;
  readonly ariaLabel?: string;
  readonly title?: string;
  readonly onClick: () => void;
}

export function CopyActionButton({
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
