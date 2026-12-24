interface SearchEmptyStateProps {
  readonly noun: string;
  readonly query: string;
  readonly clearLabel: string;
  readonly onClear: () => void;
}

export function SearchEmptyState({ noun, query, clearLabel, onClear }: SearchEmptyStateProps) {
  const trimmed = query.trim();
  return (
    <div className="empty-state" role="status" aria-live="polite">
      <span>{trimmed ? `No ${noun} match "${trimmed}".` : `No ${noun} available.`}</span>
      {trimmed ? (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClear}>
          {clearLabel}
        </button>
      ) : null}
    </div>
  );
}
