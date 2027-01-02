import type { Catalog } from "../../web/src/domain/catalog.ts";
import type {
  AssembledPrompt,
  PromptCard,
  PromptItem,
  VocabDoc,
} from "../../web/src/domain/types.ts";
import type { ListFormat } from "../../web/src/domain/vocabForm.ts";
import { COLUMN_GAP, JSON_INDENT } from "./constants.ts";

function formatJson(payload: unknown): string {
  return JSON.stringify(payload, null, JSON_INDENT);
}

function padColumn(value: string, width: number): string {
  return value.padEnd(width, " ");
}

function formatTable(rows: readonly (readonly string[])[]): string {
  if (rows.length === 0) return "";
  const firstRow = rows[0] ?? [];
  const widths = firstRow.map((_, colIdx) =>
    rows.reduce((max, row) => Math.max(max, (row[colIdx] ?? "").length), 0),
  );
  return rows
    .map((row) =>
      row
        .map((cell, idx) => (idx === row.length - 1 ? cell : padColumn(cell, widths[idx] ?? 0)))
        .join(COLUMN_GAP),
    )
    .join("\n");
}

export function formatCatalog(catalog: Catalog): string {
  return formatJson(catalog);
}

export function formatPromptList(items: readonly PromptItem[], json: boolean): string {
  if (json) {
    return formatJson(
      items.map((item) => ({
        slug: item.slug,
        kind: item.kind,
        title: item.title,
        summary: item.summary,
        category: item.category,
        slot: item.slot,
        primaryPath: item.primaryPath,
        params: item.params.map((param) => ({ name: param.name, default: param.default })),
      })),
    );
  }
  return formatTable(
    items.map((item) => [item.slug, `[${item.kind}]`, item.title, `(${item.category})`]),
  );
}

export function formatCardList(cards: readonly PromptCard[], json: boolean): string {
  if (json) {
    return formatJson(
      cards.map((card) => ({
        slug: card.slug,
        stage: card.stage,
        title: card.title,
        whenToUse: card.whenToUse,
        words: card.words,
        path: card.path,
        backgroundPath: card.backgroundPath,
      })),
    );
  }
  return formatTable(
    cards.map((card) => [card.slug, `[${card.stage}]`, card.title, `(${card.words}w)`]),
  );
}

export function formatVocabList(vocabs: readonly VocabDoc[], json: boolean): string {
  if (json) {
    return formatJson(
      vocabs.map((vocab) => ({
        slug: vocab.slug,
        title: vocab.title,
        domainSlug: vocab.domainSlug,
        domain: vocab.domain,
        familySlug: vocab.familySlug,
        subGroup: vocab.subGroup,
        scope: vocab.scope,
        termCount: vocab.termCount,
        summary: vocab.summary,
        path: vocab.path,
      })),
    );
  }
  return formatTable(
    vocabs.map((vocab) => [
      vocab.slug,
      `[${vocab.domainSlug}]`,
      vocab.title,
      `(${vocab.termCount} terms)`,
    ]),
  );
}

export function formatAdapterList(
  adapters: readonly { readonly slug: string; readonly path: string }[],
  json: boolean,
): string {
  if (json) {
    return formatJson(adapters);
  }
  return formatTable(adapters.map((adapter) => [adapter.slug, adapter.path]));
}

export function formatComposeOutput(
  item: PromptItem,
  assembled: AssembledPrompt,
  json: boolean,
): string {
  if (!json) return assembled.text;
  return formatJson({
    slug: item.slug,
    kind: item.kind,
    title: item.title,
    effective: assembled.effective,
    text: assembled.text,
  });
}

export function formatCardsOutput(
  composed: {
    readonly text: string;
    readonly ordered: readonly PromptCard[];
    readonly totalWords: number;
  },
  json: boolean,
): string {
  if (!json) return composed.text;
  return formatJson({
    slugs: composed.ordered.map((card) => card.slug),
    totalWords: composed.totalWords,
    cards: composed.ordered.map((card) => ({
      slug: card.slug,
      stage: card.stage,
      title: card.title,
      words: card.words,
      path: card.path,
    })),
    text: composed.text,
  });
}

export function formatVocabOutput(
  format: ListFormat,
  docs: readonly VocabDoc[],
  text: string,
  json: boolean,
): string {
  if (!json) return text;
  return formatJson({ format, slugs: docs.map((doc) => doc.slug), text });
}
