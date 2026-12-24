import type { ReactNode } from "react";

interface SwitchProps {
  readonly checked: boolean;
  readonly label: string;
  readonly disabled?: boolean;
  readonly testId?: string;
  readonly onToggle: () => void;
}

export function Switch({ checked, label, disabled, testId, onToggle }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      disabled={disabled}
      aria-checked={checked}
      className="switch-btn"
      data-testid={testId}
      aria-label={label}
      onClick={onToggle}
    />
  );
}

interface SwitchRowProps extends SwitchProps {
  readonly title: ReactNode;
  readonly hint?: string;
  readonly className?: string;
}

export function SwitchRow({ title, hint, className, ...switchProps }: SwitchRowProps) {
  return (
    <div className={className ? `switch-row ${className}` : "switch-row"}>
      {hint ? (
        <div>
          <div style={{ fontWeight: 500 }}>{title}</div>
          <div className="field-hint">{hint}</div>
        </div>
      ) : (
        <span>{title}</span>
      )}
      <Switch {...switchProps} />
    </div>
  );
}
