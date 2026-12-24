import type { PromptItem } from "../domain/types.ts";
import { SearchField } from "./SearchField.tsx";

interface ComposerRailProps {
  readonly items: readonly PromptItem[];
  readonly activeSlug: string;
  readonly search: string;
  readonly onSearchChange: (value: string) => void;
  readonly onSelectPrompt: (slug: string) => void;
}

export function ComposerRail(props: ComposerRailProps) {
  const { items, activeSlug, search, onSearchChange, onSelectPrompt } = props;
  const trimmedSearch = search.trim();

  return (
    <aside className="side-rail" aria-label="Prompt switcher rail" data-testid="composer-rail">
      <SearchField
        id="railSearch"
        label="Filter prompts"
        placeholder="Filter…"
        value={search}
        onChange={onSearchChange}
      >
        <span className="search-kbd" aria-hidden="true">
          /
        </span>
      </SearchField>

      <div className="side-rail-scroll">
        {items.length > 0 ? (
          <ul className="prompt-list">
            {items.map((p) => {
              const active = p.slug === activeSlug;
              return (
                <li key={p.slug} className={`prompt-row ${active ? "active" : ""}`}>
                  <button
                    type="button"
                    className="prompt-row-select"
                    aria-current={active ? "true" : undefined}
                    onClick={() => onSelectPrompt(p.slug)}
                  >
                    <span className="prompt-row-title" title={p.title}>
                      {p.title}
                    </span>
                    <span className="prompt-row-meta">{p.category}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="empty-state" role="status" aria-live="polite">
            <span>
              {trimmedSearch ? `No prompts match "${trimmedSearch}".` : "No prompts available."}
            </span>
            {trimmedSearch ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSearchChange("")}
              >
                Clear filter
              </button>
            ) : null}
          </div>
        )}
      </div>
    </aside>
  );
}
