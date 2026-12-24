import type { CSSProperties } from "react";

interface SearchEmptyStateProps {
  readonly noun: string;
  readonly query: string;
  readonly clearLabel: string;
  readonly style?: CSSProperties;
  readonly onClear: () => void;
}

export function SearchEmptyState({
  noun,
  query,
  clearLabel,
  style,
  onClear,
}: SearchEmptyStateProps) {
  const trimmed = query.trim();
  return (
    <div className="empty-state" role="status" aria-live="polite" style={style}>
      <span>{trimmed ? `No ${noun} match "${trimmed}".` : `No ${noun} available.`}</span>
      {trimmed ? (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClear}>
          {clearLabel}
        </button>
      ) : null}
    </div>
  );
}
