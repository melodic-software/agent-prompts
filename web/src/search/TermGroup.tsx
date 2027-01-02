import type { Term } from "../domain/termLibrary.ts";
import { KIND } from "../look/look.ts";
import { HitGroup } from "./HitGroup.tsx";
import { keyOfTerm, TermHit } from "./TermHit.tsx";

const FEW = 5;

export const termsInGroup = (terms: readonly Term[], isOpen: boolean): readonly Term[] =>
  isOpen ? terms : terms.slice(0, FEW);

interface TermGroupProps {
  readonly terms: readonly Term[];
  readonly query: string;
  readonly marked: string | undefined;
  readonly isOpen: boolean;
  readonly onMark: (key: string) => void;
  readonly onOpen: (isOpen: boolean) => void;
}

export function TermGroup({ terms, query, marked, isOpen, onMark, onOpen }: TermGroupProps) {
  if (terms.length === 0) return null;
  return (
    <HitGroup
      look={KIND.vocabulary}
      title="Terms"
      tools={
        terms.length > FEW ? (
          <button
            type="button"
            className="quiet-button"
            aria-expanded={isOpen}
            aria-label="Show more terms"
            onClick={() => onOpen(!isOpen)}
          >
            {isOpen ? "Show fewer" : "Show more"}
          </button>
        ) : null
      }
    >
      {termsInGroup(terms, isOpen).map((term) => {
        const key = keyOfTerm(term);
        return (
          <TermHit
            key={key}
            term={term}
            query={query}
            isMarked={key === marked}
            onMark={() => onMark(key)}
          />
        );
      })}
    </HitGroup>
  );
}
