import { Icon } from "./Icons.tsx";

interface CopyActionButtonProps {
  readonly variant: "primary" | "secondary" | "quiet";
  readonly small?: boolean;
  readonly copied: boolean;
  readonly icon: "link" | "code" | "copy";
  readonly label: string;
  readonly testId?: string;
  readonly ariaLabel?: string;
  readonly title?: string;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}

export function CopyActionButton({
  variant,
  small = false,
  copied,
  icon,
  label,
  testId,
  ariaLabel,
  title,
  disabled,
  onClick,
}: CopyActionButtonProps) {
  return (
    <button
      type="button"
      className={`btn btn-${variant}${small ? " btn-sm" : ""}${copied ? " btn-copied" : ""}`}
      disabled={disabled}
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
