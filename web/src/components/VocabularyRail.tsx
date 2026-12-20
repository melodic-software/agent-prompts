import type { VocabDoc, VocabPreset } from "../domain/types.ts";
import { Icon } from "./Icons.tsx";

interface VocabularyRailProps {
  readonly allVocabsCount: number;
  readonly localCount: number;
  readonly selectedCount: number;
  readonly clusters: readonly string[];
  readonly allPresets: readonly VocabPreset[];
  readonly filtered: readonly VocabDoc[];
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly isIndexActive: boolean;
  readonly activeVocabSlug: string | null;
  readonly search: string;
  readonly cluster: string;
  readonly onSearchChange: (value: string) => void;
  readonly onClusterChange: (cluster: string) => void;
  readonly onSelectActiveDoc: (id: string) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onApplyPreset: (slugs: readonly string[], name?: string) => void;
  readonly onDeleteCustomPreset: (id: string) => void;
  readonly onNewLocalVocab: () => void;
}

export function VocabularyRail(props: VocabularyRailProps) {
  const {
    allVocabsCount,
    localCount,
    selectedCount,
    clusters,
    allPresets,
    filtered,
    selectedVocabSet,
    isIndexActive,
    activeVocabSlug,
    search,
    cluster,
    onSearchChange,
    onClusterChange,
    onSelectActiveDoc,
    onToggleSelect,
    onApplyPreset,
    onDeleteCustomPreset,
    onNewLocalVocab,
  } = props;

  return (
    <aside className="side-rail vocab-rail" aria-label="Domain vocabularies">
      <div className="search-wrap">
        <label htmlFor="vocabSearch" className="sr-only">
          Search vocabularies and terms
        </label>
        <span className="search-icon">
          <Icon name="search" small />
        </span>
        <input
          id="vocabSearch"
          type="search"
          autoComplete="off"
          spellCheck={false}
          className="input"
          placeholder="Search domains, headings, terms…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {/* biome-ignore lint/a11y/useSemanticElements: Chromium shrinks fieldset awkwardly inside flex columns */}
      <div role="group" className="vocab-cluster-row" aria-label="Filter by domain cluster">
        <button
          type="button"
          className="chip"
          aria-pressed={cluster === "All"}
          onClick={() => onClusterChange("All")}
        >
          All ({allVocabsCount})
        </button>
        <button
          type="button"
          className="chip"
          aria-pressed={cluster === "Selected"}
          onClick={() => onClusterChange("Selected")}
        >
          Selected ({selectedCount})
        </button>
        <button
          type="button"
          className="chip"
          aria-pressed={cluster === "Local"}
          onClick={() => onClusterChange("Local")}
        >
          Local ({localCount})
        </button>
        {clusters.map((name) => (
          <button
            key={name}
            type="button"
            className="chip"
            aria-pressed={cluster === name}
            onClick={() => onClusterChange(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="vocab-preset-strip">
        <div className="vocab-rail-head">
          <span className="rules-group-label" style={{ padding: 0 }}>
            Presets
          </span>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            data-testid="new-local-vocab-btn"
            onClick={onNewLocalVocab}
          >
            <Icon name="plus" small /> New local list
          </button>
        </div>
        <div className="preset-chips">
          {allPresets.map((preset) => (
            <span key={preset.id} className="vocab-preset-pill">
              <button
                type="button"
                className="preset-chip"
                title={preset.summary}
                data-testid={`vocab-preset-${preset.id}`}
                onClick={() => onApplyPreset(preset.slugs, preset.name)}
              >
                {preset.name} ({preset.slugs.length})
              </button>
              {preset.isCustom ? (
                <button
                  type="button"
                  className="vocab-preset-del"
                  aria-label={`Delete preset ${preset.name}`}
                  onClick={() => onDeleteCustomPreset(preset.id)}
                >
                  <Icon name="close" small />
                </button>
              ) : null}
            </span>
          ))}
        </div>
      </div>

      <div className="side-rail-scroll">
        <ul className="prompt-list">
          {cluster === "All" && !search.trim() ? (
            <li className={`prompt-row ${isIndexActive ? "active" : ""}`}>
              <button
                type="button"
                className="prompt-row-select"
                aria-current={isIndexActive ? "true" : undefined}
                onClick={() => onSelectActiveDoc("__index__")}
              >
                <span className="prompt-row-title">Vocabulary Index (README)</span>
                <span className="prompt-row-meta">
                  Framing contract, {clusters.length}{" "}
                  {clusters.length === 1 ? "cluster" : "clusters"} &amp; {allPresets.length}{" "}
                  {allPresets.length === 1 ? "preset" : "presets"}
                </span>
              </button>
            </li>
          ) : null}

          {filtered.map((doc) => {
            const active = !isIndexActive && activeVocabSlug === doc.slug;
            const checked = selectedVocabSet.has(doc.slug);
            return (
              <li key={doc.slug} className={`prompt-row vocab-row ${active ? "active" : ""}`}>
                <label className="vocab-row-check">
                  <input
                    type="checkbox"
                    checked={checked}
                    aria-label={`Select ${doc.title}`}
                    onChange={() => onToggleSelect(doc.slug)}
                  />
                </label>
                <button
                  type="button"
                  className="prompt-row-select"
                  aria-current={active ? "true" : undefined}
                  onClick={() => onSelectActiveDoc(doc.slug)}
                >
                  <span className="prompt-row-title">
                    {doc.title}
                    {doc.isLocal ? <span className="tag tag-warn">Local</span> : null}
                  </span>
                  <span className="prompt-row-meta tabular">
                    {doc.cluster} · {doc.termCount} terms
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <span>No vocabulary lists match the current filter.</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                onSearchChange("");
                onClusterChange("All");
              }}
            >
              Reset filters
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
