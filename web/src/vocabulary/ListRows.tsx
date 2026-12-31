import { CopyButton } from "../controls/CopyButton.tsx";
import { Row } from "../controls/Row.tsx";
import { SwitchLine } from "../controls/Switch.tsx";
import { type AppRoute, href } from "../domain/addresses.ts";
import type { CopyRequest } from "../domain/copyChoice.ts";
import { pluralizeTerms } from "../domain/copyParts.ts";
import { pluralizeLists } from "../domain/effectiveSettings.ts";
import type { VocabDoc, VocabPreset } from "../domain/types.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import { chooseLists, listsThatAreOn, otherListCopies } from "./listCopies.ts";

const FIRST_TERMS = 5;

const firstTerms = ({ previewTerms, summary }: VocabDoc): string =>
  previewTerms
    .slice(0, FIRST_TERMS)
    .map((term) => term.replace(/\s*\(.*$/, "").replaceAll("`", ""))
    .join(", ") || summary;

/** Lists with a switch, their first terms, their size and a copy of each alone. */
export function ListRows({ docs }: { readonly docs: readonly VocabDoc[] }) {
  const { lists } = useApp();
  return (
    <div className="list-rows">
      {docs.map((doc) => {
        const { slug, domainSlug, title, termCount } = doc;
        const on = lists.on.includes(slug);
        return (
          <Row
            key={slug}
            name={title}
            purpose={firstTerms(doc)}
            href={href({ kind: "vocab-list", domainSlug, slug })}
            on={on}
            onSwitch={() => lists.setOn([slug], !on)}
            copy={chooseLists({ slugs: [slug] })}
          >
            <small className="muted">{pluralizeTerms(termCount)}</small>
          </Row>
        );
      })}
    </div>
  );
}

interface AllOfThemProps {
  readonly name: string;
  readonly docs: readonly VocabDoc[];
  readonly copy?: CopyRequest;
}

/** One switch and one Copy for all lists of a domain, preset or stage. */
export function AllOfThem({ name, docs, copy }: AllOfThemProps) {
  const { lists } = useApp();
  const slugs = docs.map(({ slug }) => slug);
  const count = slugs.filter((slug) => lists.on.includes(slug)).length;
  const isAll = count === slugs.length;
  if (slugs.length === 0) return null;
  return (
    <div className="all-of-them">
      <SwitchLine
        words={slugs.length === 1 ? "The list" : `All ${pluralizeLists(slugs.length)}`}
        on={isAll}
        isMixed={count > 0}
        onSwitch={() => lists.setOn(slugs, !isAll)}
      />
      <CopyButton name={name} request={copy ?? chooseLists({ slugs })} />
    </div>
  );
}

export function PresetRows({ presets }: { readonly presets: readonly VocabPreset[] }) {
  const { vocab } = useApp();
  return (
    <div className="list-rows">
      {presets.map(({ id, name, summary, slugs }) => (
        <Row
          key={id}
          name={name}
          purpose={
            summary ||
            resolveVocabDocs(vocab.allVocabs, slugs)
              .map(({ title }) => title)
              .join(", ")
          }
          href={href({ kind: "vocab-preset", presetId: id })}
          on={false}
          copy={chooseLists({ slugs })}
        >
          <small className="muted">{pluralizeLists(slugs.length)}</small>
        </Row>
      ))}
    </div>
  );
}

interface ListsBarProps {
  readonly route: AppRoute;
  readonly page?: { readonly name: string; readonly slugs: readonly string[] };
}

/** The bar of all pages that show several lists: the lists that are on, else those of the page. */
export function ListsBar({ route, page }: ListsBarProps) {
  const app = useApp();
  const { lists, openWindow } = app;
  if (lists.on.length > 0) {
    const chosen = listsThatAreOn(app);
    return (
      <Bar
        name="Lists that are on"
        request={chooseLists(chosen)}
        label={`Copy ${pluralizeLists(lists.on.length)}`}
        copyAs={otherListCopies(app, chosen, route)}
      >
        {lists.on.length > 1 ? (
          <button
            type="button"
            className="text-button"
            onClick={() => openWindow({ kind: "save-preset" })}
          >
            Save as preset…
          </button>
        ) : null}
      </Bar>
    );
  }
  if (!page || page.slugs.length === 0) return <Bar name={null} request={null} label="" />;
  const { name, slugs } = page;
  return (
    <Bar
      name={name}
      hint={pluralizeLists(slugs.length)}
      request={chooseLists({ slugs })}
      label={slugs.length === 1 ? "Copy list" : `Copy all ${pluralizeLists(slugs.length)}`}
      copyAs={otherListCopies(app, { slugs }, route)}
    />
  );
}
