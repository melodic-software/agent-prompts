import { type ReactNode, useId } from "react";

interface SwitchProps {
  readonly id?: string | undefined;
  readonly checked: boolean;
  readonly label?: string | undefined;
  readonly labeledBy?: string | undefined;
  readonly describedBy?: string | undefined;
  readonly disabled?: boolean | undefined;
  readonly testId?: string | undefined;
  readonly onToggle: () => void;
}

export function Switch({
  id,
  checked,
  label,
  labeledBy,
  describedBy,
  disabled,
  testId,
  onToggle,
}: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      disabled={disabled}
      aria-checked={checked}
      className="switch-btn"
      data-testid={testId}
      aria-label={labeledBy ? undefined : label}
      aria-labelledby={labeledBy}
      aria-describedby={describedBy}
      onClick={onToggle}
    />
  );
}

interface SwitchRowProps extends Omit<SwitchProps, "id" | "labeledBy" | "describedBy"> {
  readonly title: ReactNode;
  readonly hint?: string | undefined;
  readonly className?: string | undefined;
}

export function SwitchRow({ title, hint, className, disabled, ...switchProps }: SwitchRowProps) {
  const baseId = useId();
  const switchId = `${baseId}-switch`;
  const labelId = `${baseId}-label`;
  const hintId = hint ? `${baseId}-hint` : undefined;
  const labelStyle = {
    fontWeight: hint ? 500 : undefined,
    cursor: disabled ? undefined : "pointer",
  };

  return (
    <div className={className ? `switch-row ${className}` : "switch-row"}>
      {hint ? (
        <div>
          <label id={labelId} htmlFor={switchId} style={labelStyle}>
            {title}
          </label>
          <div id={hintId} className="field-hint">
            {hint}
          </div>
        </div>
      ) : (
        <label id={labelId} htmlFor={switchId} style={labelStyle}>
          {title}
        </label>
      )}
      <Switch
        {...switchProps}
        id={switchId}
        disabled={disabled}
        labeledBy={labelId}
        describedBy={hintId}
      />
    </div>
  );
}
