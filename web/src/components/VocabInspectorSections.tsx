import { useEffect, useId, useMemo, useRef, useState } from "react";

import type { VocabDoc } from "../domain/types.ts";
import {
  buildSelectedTermsMarkdown,
  formatSectionMarkdown,
  parseVocabSections,
  sortVocabSections,
  type VocabSection,
  type VocabTermItem,
  type VocabTermOrder,
} from "../domain/vocabSections.ts";
import { type CopyTextFn, toggleInSet, useCopiedKey } from "../state/uiHooks.ts";
import { CopyActionButton } from "./CopyActionButton.tsx";
import { InlineCodeText } from "./MarkdownContent.tsx";
import { SegmentedControl } from "./SegmentedControl.tsx";

type VocabDisplayMode = "full" | "terms";

const DISPLAY_MODES: readonly (readonly [VocabDisplayMode, string])[] = [
  ["full", "With glosses"],
  ["terms", "Terms only"],
];

const TERM_ORDERS: readonly (readonly [VocabTermOrder, string])[] = [
  ["conceptual", "Conceptual"],
  ["alpha", "A–Z"],
];

export interface VocabInspectorSectionsProps {
  readonly doc: VocabDoc;
  readonly tickedTerms: readonly string[];
  readonly onTickTerms: (ids: readonly string[]) => void;
  readonly onClearTickedTerms: () => void;
  readonly onCopyText: CopyTextFn;
  readonly onOrchestrateSelected?: ((selectedMarkdown: string) => void) | undefined;
}

function pluralize(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function formatSelectionSummary(terms: number, sections: number): string {
  if (terms === 0) {
    return "Check any section header or term below to copy or orchestrate a focused subset.";
  }
  return `${pluralize(terms, "term")} selected across ${pluralize(sections, "section")}`;
}

function SelectionStrip(props: {
  readonly selectedCount: number;
  readonly selectedSectionCount: number;
  readonly copiedKey: string | null;
  readonly hasOrchestrate: boolean;
  readonly onCopySelected: () => void;
  readonly onCopyChecklist: () => void;
  readonly onOrchestrate: () => void;
  readonly onClear: () => void;
}) {
  const hasSelection = props.selectedCount > 0;

  return (
    <div
      className={hasSelection ? "vocab-selection-strip has-selection" : "vocab-selection-strip"}
      data-testid="vocab-selection-strip"
    >
      <span className="tabular" data-testid="vocab-selection-summary">
        {formatSelectionSummary(props.selectedCount, props.selectedSectionCount)}
      </span>
      <div className="inspector-actions">
        <CopyActionButton
          variant="primary"
          small
          copied={props.copiedKey === "selected"}
          icon="copy"
          label="Copy selected"
          testId="vocab-copy-selected-btn"
          disabled={!hasSelection}
          onClick={props.onCopySelected}
        />
        <CopyActionButton
          variant="secondary"
          small
          copied={props.copiedKey === "checklist"}
          icon="copy"
          label="Copy as checklist"
          testId="vocab-copy-checklist-btn"
          disabled={!hasSelection}
          onClick={props.onCopyChecklist}
        />
        {props.hasOrchestrate ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!hasSelection}
            data-testid="vocab-orchestrate-selected-btn"
            onClick={props.onOrchestrate}
          >
            Orchestrate
          </button>
        ) : null}
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          disabled={!hasSelection}
          data-testid="vocab-clear-selected-btn"
          onClick={props.onClear}
        >
          Clear
        </button>
      </div>
    </div>
  );
}

function TermItemsList(props: {
  readonly items: readonly VocabTermItem[];
  readonly displayMode: VocabDisplayMode;
  readonly selectedIds: ReadonlySet<string>;
  readonly onToggleItem: (id: string) => void;
}) {
  const { items, displayMode, selectedIds, onToggleItem } = props;

  if (displayMode === "terms") {
    return (
      <div className="vocab-terms-chips">
        {items.map((item) => {
          const checked = selectedIds.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={checked}
              className={checked ? "vocab-term-chip is-checked" : "vocab-term-chip"}
              title={item.gloss ? item.raw : undefined}
              onClick={() => onToggleItem(item.id)}
            >
              <InlineCodeText text={item.lead} />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <ul className="vocab-terms-list">
      {items.map((item) => {
        const checked = selectedIds.has(item.id);
        return (
          <li key={item.id} className={checked ? "vocab-term-row is-checked" : "vocab-term-row"}>
            <label>
              <input type="checkbox" checked={checked} onChange={() => onToggleItem(item.id)} />
              <span>
                <span className="vocab-term-lead">
                  <InlineCodeText text={item.lead} />
                </span>
                {item.gloss ? (
                  <span className="vocab-term-gloss">
                    <InlineCodeText text={item.gloss} />
                  </span>
                ) : null}
              </span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

function VocabSectionCard(props: {
  readonly section: VocabSection;
  readonly displayMode: VocabDisplayMode;
  readonly selectedIds: ReadonlySet<string>;
  readonly copied: boolean;
  readonly onToggleSection: (section: VocabSection, checked: boolean) => void;
  readonly onToggleItem: (id: string) => void;
  readonly onCopySection: (section: VocabSection) => void;
}) {
  const { section, displayMode, selectedIds, copied } = props;
  const checkboxId = useId();
  const checkboxRef = useRef<HTMLInputElement>(null);
  const checkedCount = section.items.filter((item) => selectedIds.has(item.id)).length;
  const allChecked = checkedCount === section.items.length && section.items.length > 0;
  const someChecked = checkedCount > 0 && !allChecked;

  useEffect(() => {
    if (checkboxRef.current) checkboxRef.current.indeterminate = someChecked;
  }, [someChecked]);

  return (
    <article
      className={checkedCount > 0 ? "vocab-section-card is-selected" : "vocab-section-card"}
      data-testid={`vocab-section-${section.id}`}
    >
      <div className="vocab-section-head">
        <div className="vocab-section-toggle">
          <input
            id={checkboxId}
            ref={checkboxRef}
            type="checkbox"
            checked={allChecked}
            onChange={(e) => props.onToggleSection(section, e.currentTarget.checked)}
          />
          <h3>
            <label htmlFor={checkboxId}>{section.title}</label>
          </h3>
          <span className="count-pill tabular">
            {checkedCount > 0 ? `${checkedCount}/${section.items.length}` : section.items.length}
          </span>
        </div>
        <CopyActionButton
          variant="quiet"
          small
          copied={copied}
          icon="copy"
          label="Copy section"
          ariaLabel={copied ? `Copied ${section.title}` : `Copy section ${section.title}`}
          onClick={() => props.onCopySection(section)}
        />
      </div>
      <TermItemsList
        items={section.items}
        displayMode={displayMode}
        selectedIds={selectedIds}
        onToggleItem={props.onToggleItem}
      />
    </article>
  );
}

export function VocabInspectorSections(props: VocabInspectorSectionsProps) {
  const { doc, tickedTerms, onTickTerms, onClearTickedTerms } = props;
  const { onCopyText, onOrchestrateSelected } = props;
  const [displayMode, setDisplayMode] = useState<VocabDisplayMode>("full");
  const [termOrder, setTermOrder] = useState<VocabTermOrder>("conceptual");
  const { copiedKey, markCopied } = useCopiedKey();

  const parsedSections = useMemo(() => parseVocabSections(doc.content), [doc.content]);
  const selectedIds = useMemo<ReadonlySet<string>>(() => {
    const ids = new Set(parsedSections.flatMap((section) => section.items.map((item) => item.id)));
    return new Set(tickedTerms.filter((id) => ids.has(id)));
  }, [parsedSections, tickedTerms]);
  const sections = useMemo(
    () => sortVocabSections(parsedSections, termOrder),
    [parsedSections, termOrder],
  );

  if (parsedSections.length === 0) return null;

  const termsOnly = displayMode === "terms";
  const selectedSectionCount = sections.filter((section) =>
    section.items.some((item) => selectedIds.has(item.id)),
  ).length;

  function handleToggleSection(section: VocabSection, checked: boolean) {
    const next = new Set(selectedIds);
    for (const item of section.items) {
      if (checked) next.add(item.id);
      else next.delete(item.id);
    }
    onTickTerms([...next]);
  }

  function handleCopySelected(asChecklist: boolean) {
    const markdown = buildSelectedTermsMarkdown(doc.title, sections, selectedIds, {
      asChecklist,
      termsOnly,
    });
    if (!markdown) return;
    const key = asChecklist ? "checklist" : "selected";
    const message = asChecklist
      ? `Copied ${pluralize(selectedIds.size, "term")} as checklist`
      : `Copied ${pluralize(selectedIds.size, "selected term")}`;
    void onCopyText(markdown, message, () => markCopied(key));
  }

  function handleCopySection(section: VocabSection) {
    void onCopyText(
      formatSectionMarkdown(section.title, section.items, termsOnly),
      `Copied "${section.title}" (${pluralize(section.items.length, "term")})`,
      () => markCopied(`section:${section.id}`),
    );
  }

  function handleOrchestrate() {
    if (!onOrchestrateSelected) return;
    const markdown = buildSelectedTermsMarkdown(doc.title, sections, selectedIds, { termsOnly });
    if (markdown) onOrchestrateSelected(markdown);
  }

  return (
    <div data-testid="vocab-inspector-sections">
      <div className="inspector-nav-bar">
        <SegmentedControl
          ariaLabel="Term display mode"
          options={DISPLAY_MODES}
          value={displayMode}
          testId="vocab-display-mode"
          onChange={setDisplayMode}
        />
        <SegmentedControl
          ariaLabel="Term order"
          options={TERM_ORDERS}
          value={termOrder}
          testId="vocab-term-order"
          onChange={setTermOrder}
        />
      </div>

      <SelectionStrip
        selectedCount={selectedIds.size}
        selectedSectionCount={selectedSectionCount}
        copiedKey={copiedKey}
        hasOrchestrate={Boolean(onOrchestrateSelected)}
        onCopySelected={() => handleCopySelected(false)}
        onCopyChecklist={() => handleCopySelected(true)}
        onOrchestrate={handleOrchestrate}
        onClear={onClearTickedTerms}
      />

      <div className={termsOnly ? "vocab-sections-stack compact-grid" : "vocab-sections-stack"}>
        {sections.map((section) => (
          <VocabSectionCard
            key={section.id}
            section={section}
            displayMode={displayMode}
            selectedIds={selectedIds}
            copied={copiedKey === `section:${section.id}`}
            onToggleSection={handleToggleSection}
            onToggleItem={(id) => onTickTerms([...toggleInSet(selectedIds, id)])}
            onCopySection={handleCopySection}
          />
        ))}
      </div>
    </div>
  );
}
