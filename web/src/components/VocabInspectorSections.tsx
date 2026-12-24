import { useEffect, useId, useMemo, useRef, useState } from "react";

import type { VocabDoc } from "../domain/types.ts";
import {
  buildSelectedTermsMarkdown,
  parseVocabSections,
  sortVocabSections,
  type VocabSection,
  type VocabTermItem,
  type VocabTermOrder,
} from "../domain/vocabSections.ts";
import { toggleInSet, useCopiedKey } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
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
  readonly onCopyText: (
    text: string,
    message: string,
    onCopied?: () => void,
  ) => Promise<void> | void;
  readonly onOrchestrateSelected?: ((selectedMarkdown: string) => void) | undefined;
}

function formatSectionMarkdown(section: VocabSection, termsOnly: boolean): string {
  const bullets = section.items.map((item) => `- ${termsOnly ? item.lead : item.raw}`).join("\n");
  return `## ${section.title}\n\n${bullets}`;
}

function formatSelectionSummary(terms: number, sections: number): string {
  if (terms === 0) {
    return "Check any section header or term below to copy or orchestrate a focused subset.";
  }
  return `${terms} ${terms === 1 ? "term" : "terms"} selected across ${sections} ${sections === 1 ? "section" : "sections"}`;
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
  const selCopied = props.copiedKey === "selected";
  const chkCopied = props.copiedKey === "checklist";

  return (
    <div
      className={hasSelection ? "vocab-selection-strip has-selection" : "vocab-selection-strip"}
      data-testid="vocab-selection-strip"
    >
      <span className="tabular" data-testid="vocab-selection-summary">
        {formatSelectionSummary(props.selectedCount, props.selectedSectionCount)}
      </span>
      <div className="inspector-actions">
        <button
          type="button"
          className={`btn btn-primary btn-sm${selCopied ? " btn-copied" : ""}`}
          disabled={!hasSelection}
          data-testid="vocab-copy-selected-btn"
          onClick={props.onCopySelected}
        >
          <Icon name={selCopied ? "check" : "copy"} small />{" "}
          {selCopied ? "Copied" : "Copy selected"}
        </button>
        <button
          type="button"
          className={`btn btn-secondary btn-sm${chkCopied ? " btn-copied" : ""}`}
          disabled={!hasSelection}
          data-testid="vocab-copy-checklist-btn"
          onClick={props.onCopyChecklist}
        >
          <Icon name={chkCopied ? "check" : "copy"} small />{" "}
          {chkCopied ? "Copied" : "Copy as checklist"}
        </button>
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
        <button
          type="button"
          className={`btn btn-quiet btn-sm${copied ? " btn-copied" : ""}`}
          aria-label={copied ? `Copied ${section.title}` : `Copy section ${section.title}`}
          onClick={() => props.onCopySection(section)}
        >
          <Icon name={copied ? "check" : "copy"} small /> {copied ? "Copied" : "Copy section"}
        </button>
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
  const { doc, onCopyText, onOrchestrateSelected } = props;
  const docKey = `${doc.slug}\0${doc.content}`;
  const [prevDocKey, setPrevDocKey] = useState(docKey);
  const [displayMode, setDisplayMode] = useState<VocabDisplayMode>("full");
  const [termOrder, setTermOrder] = useState<VocabTermOrder>("conceptual");
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());
  const { copiedKey, markCopied } = useCopiedKey();

  if (prevDocKey !== docKey) {
    setPrevDocKey(docKey);
    setSelectedIds(new Set());
  }

  const parsedSections = useMemo(() => parseVocabSections(doc.content), [doc.content]);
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
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const item of section.items) {
        if (checked) next.add(item.id);
        else next.delete(item.id);
      }
      return next;
    });
  }

  function handleCopySelected(asChecklist: boolean) {
    const markdown = buildSelectedTermsMarkdown(doc.title, sections, selectedIds, {
      asChecklist,
      termsOnly,
    });
    if (!markdown) return;
    const key = asChecklist ? "checklist" : "selected";
    const message = asChecklist
      ? `Copied ${selectedIds.size} terms as checklist`
      : `Copied ${selectedIds.size} selected terms`;
    void onCopyText(markdown, message, () => markCopied(key));
  }

  function handleCopySection(section: VocabSection) {
    void onCopyText(
      formatSectionMarkdown(section, termsOnly),
      `Copied "${section.title}" (${section.items.length} terms)`,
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
        onClear={() => setSelectedIds(new Set())}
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
            onToggleItem={(id) => setSelectedIds((prev) => toggleInSet(prev, id))}
            onCopySection={handleCopySection}
          />
        ))}
      </div>
    </div>
  );
}
