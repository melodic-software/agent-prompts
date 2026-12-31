import { type CollectionResult, listPageNumbers } from "../domain/collectionResult.ts";
import { Icon } from "../look/Icon.tsx";

interface CollectionPagesProps {
  readonly many: string;
  readonly result: Pick<CollectionResult<unknown>, "page" | "pageCount">;
  readonly onTurn: (page: number) => void;
}

/** The way to the entries on other pages. Nothing where everything stands on one. */
export function CollectionPages({ many, result, onTurn }: CollectionPagesProps) {
  const { page, pageCount } = result;
  if (pageCount === 1) return null;
  const step = (icon: "left" | "right", label: string, target: number) => (
    <button
      type="button"
      className="collection-page"
      aria-label={label}
      disabled={target < 1 || target > pageCount}
      onClick={() => onTurn(target)}
    >
      <Icon name={icon} />
    </button>
  );
  return (
    <nav className="collection-pages" aria-label={`Pages of ${many}`}>
      {step("left", "Page before", page - 1)}
      {listPageNumbers(page, pageCount).map((number, place) =>
        number === null ? (
          <span key={place < 3 ? "before" : "after"}>…</span>
        ) : (
          <button
            key={number}
            type="button"
            className="collection-page"
            aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onTurn(number)}
          >
            {number}
          </button>
        ),
      )}
      {step("right", "Next page", page + 1)}
    </nav>
  );
}
