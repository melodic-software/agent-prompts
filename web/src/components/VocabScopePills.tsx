interface VocabScopePillsProps {
  readonly scopes: readonly string[];
  readonly scope: string;
  readonly onlySelected: boolean;
  readonly selectedLabel: string;
  readonly onScopeChange: (scope: string) => void;
  readonly onOnlySelectedChange: (next: boolean) => void;
}

export function VocabScopePills(props: VocabScopePillsProps) {
  const { scopes, scope, onlySelected, selectedLabel, onScopeChange, onOnlySelectedChange } = props;
  return (
    <div className="pill-wrap">
      <span className="filter-label">Scope</span>
      {["all", ...scopes].map((sc) => (
        <button
          key={sc}
          type="button"
          className={`scope-pill ${scope === sc ? "active" : ""}`}
          aria-pressed={scope === sc}
          onClick={() => onScopeChange(sc)}
        >
          {sc === "all" ? "All scopes" : sc}
        </button>
      ))}
      <span className="filter-divider" aria-hidden="true" />
      <button
        type="button"
        className={`scope-pill ${onlySelected ? "active" : ""}`}
        aria-pressed={onlySelected}
        onClick={() => onOnlySelectedChange(!onlySelected)}
      >
        {selectedLabel}
      </button>
    </div>
  );
}
