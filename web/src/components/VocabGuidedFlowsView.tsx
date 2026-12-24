import { useMemo } from "react";

import type { AppRoute } from "../domain/routing.ts";
import type {
  VocabCopyMode,
  VocabDoc,
  VocabFlow,
  VocabFlowStage,
  VocabInspectContext,
  VocabViewMode,
} from "../domain/types.ts";
import {
  buildFlowStageBrief,
  estimateVocabTokens,
  getVocabFamilyKey,
  resolveFlowStageSlugs,
} from "../domain/vocabulary.ts";
import { useCopiedKey } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";

interface VocabGuidedFlowsViewProps {
  readonly flows: readonly VocabFlow[];
  readonly activeFlowId: string;
  readonly activeModifierIds: ReadonlySet<string>;
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly copyMode: VocabCopyMode;
  readonly rawBase: string;
  readonly shareUrlFor?: (route: AppRoute) => string;
  readonly selectedShareSlugs?: readonly string[];
  readonly onModeChange: (mode: VocabViewMode) => void;
  readonly onSelectFlow: (flowId: string) => void;
  readonly onToggleModifier: (modifierId: string) => void;
  readonly onLoadStage: (slugs: readonly string[], label: string) => void;
  readonly onAddStage: (slugs: readonly string[], label: string) => void;
  readonly onCopyStageBrief: (text: string, label: string) => void;
  readonly onCopyText?: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
  readonly onInspect: (slug: string, context: VocabInspectContext) => void;
}

interface FlowStageCardProps {
  readonly flow: VocabFlow;
  readonly stage: VocabFlowStage;
  readonly stageSlugs: readonly string[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly copyMode: VocabCopyMode;
  readonly rawBase: string;
  readonly onLoadStage: (slugs: readonly string[], label: string) => void;
  readonly onAddStage: (slugs: readonly string[], label: string) => void;
  readonly onCopyStageBrief: (text: string, label: string) => void;
  readonly onInspect: (slug: string, context: VocabInspectContext) => void;
}

function FlowStageCard(props: FlowStageCardProps) {
  const {
    flow,
    stage,
    stageSlugs,
    vocabBySlug,
    selectedVocabSet,
    copyMode,
    rawBase,
    onLoadStage,
    onAddStage,
    onCopyStageBrief,
    onInspect,
  } = props;

  const resolvedDocs = useMemo(
    () =>
      stageSlugs
        .map((slug) => vocabBySlug.get(slug))
        .filter((doc): doc is VocabDoc => Boolean(doc)),
    [stageSlugs, vocabBySlug],
  );

  const estTokens = useMemo(() => estimateVocabTokens(resolvedDocs), [resolvedDocs]);
  const allLoaded =
    stageSlugs.every((slug) => selectedVocabSet.has(slug)) &&
    selectedVocabSet.size === stageSlugs.length;
  const stageLabel = `${flow.name} · Stage ${stage.order}: ${stage.name}`;

  function handleCopyBrief() {
    const text = buildFlowStageBrief({
      flowName: flow.name,
      stage,
      docs: resolvedDocs,
      copyMode,
      rawBase,
    });
    onCopyStageBrief(text, stageLabel);
  }

  return (
    <article
      className={`flow-stage-card ${stage.isPrevis ? "is-previs" : ""}`}
      data-testid={`flow-stage-${stage.order}`}
    >
      <div className="flow-stage-top">
        <div className="flow-stage-heading">
          <span className="flow-stage-num tabular">Stage {stage.order}</span>
          <h3 className="flow-stage-name">{stage.name}</h3>
        </div>
        <div className="flow-stage-badges">
          {stage.isPrevis ? (
            <span className="flow-previs-pill">Cheap Alignment / Pre-Vis Gate</span>
          ) : null}
          <span className="scope-badge tabular">
            {stageSlugs.length} slices · ~{estTokens.toLocaleString()} tok
          </span>
        </div>
      </div>

      <p className="flow-stage-goal">{stage.goal}</p>

      {stage.roles.length > 0 ? (
        <div className="flow-stage-roles">
          <strong>Roles:</strong>
          {stage.roles.map((role) => (
            <span key={role} className="flow-role-pill">
              {role}
            </span>
          ))}
        </div>
      ) : null}

      <div className="flow-stage-chips">
        {stageSlugs.map((slug) => {
          const doc = vocabBySlug.get(slug);
          const family = doc ? getVocabFamilyKey(doc) : "software-craft";
          const isSelected = selectedVocabSet.has(slug);
          return (
            <button
              key={slug}
              type="button"
              className={`flow-slug-chip ${isSelected ? "is-selected" : ""}`}
              data-family={family}
              title={doc ? `${doc.domain} · ${doc.summary}` : slug}
              onClick={() => onInspect(slug, { sourceLabel: stageLabel, slugs: stageSlugs })}
            >
              {isSelected ? "✓ " : ""}
              {doc?.title ?? slug}
            </button>
          );
        })}
      </div>

      {stage.exitGate ? (
        <div className="flow-exit-gate">
          <strong>Exit Gate:</strong> {stage.exitGate}
        </div>
      ) : null}

      <div className="flow-stage-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onLoadStage(stageSlugs, stageLabel)}
        >
          {allLoaded ? "✓ Stage Loaded" : "Load Stage Only"}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onAddStage(stageSlugs, stageLabel)}
        >
          + Add Stage
        </button>
        <button type="button" className="btn btn-quiet btn-sm" onClick={handleCopyBrief}>
          <Icon name="copy" small /> Copy Stage Brief
        </button>
      </div>
    </article>
  );
}

function FlowHeader({
  activeFlow,
  activeModifierIds,
  rawBase,
  shareUrlFor,
  selectedShareSlugs,
  onToggleModifier,
  onCopyText,
}: {
  readonly activeFlow: VocabFlow;
  readonly activeModifierIds: ReadonlySet<string>;
  readonly rawBase: string;
  readonly shareUrlFor?: ((route: AppRoute) => string) | undefined;
  readonly selectedShareSlugs?: readonly string[] | undefined;
  readonly onToggleModifier: (modifierId: string) => void;
  readonly onCopyText?:
    | ((text: string, toastMessage?: string, onCopied?: () => void) => Promise<void>)
    | undefined;
}) {
  const { copiedKey, markCopied } = useCopiedKey();
  const linkCopied = copiedKey === "link";
  const rawCopied = copiedKey === "raw";

  function handleCopyLink() {
    if (!shareUrlFor || !onCopyText) return;
    const url = shareUrlFor({
      kind: "vocab-flows",
      flowId: activeFlow.id,
      sel: selectedShareSlugs ?? [],
    });
    void onCopyText(url, "Copied shareable link", () => markCopied("link"));
  }

  function handleCopyRaw() {
    if (!onCopyText) return;
    void onCopyText(`${rawBase}/prompts/vocabulary/flows.md`, "Copied raw GitHub URL", () =>
      markCopied("raw"),
    );
  }

  return (
    <section className="flow-header" aria-label="Active guided flow">
      <div className="flow-header-top">
        <div>
          <h2>{activeFlow.name}</h2>
          {activeFlow.summary ? <p className="flow-header-summary">{activeFlow.summary}</p> : null}
        </div>
        <div className="inspector-actions">
          <span className="scope-badge tabular">
            {activeFlow.stages.length} ordered stages · prompts/vocabulary/flows.md
          </span>
          <button
            type="button"
            className={`btn btn-secondary btn-sm${linkCopied ? " btn-copied" : ""}`}
            data-testid="flow-copy-link-btn"
            aria-label={`Copy link to ${activeFlow.name} flow`}
            title="Copy shareable page link"
            onClick={handleCopyLink}
          >
            <Icon name={linkCopied ? "check" : "link"} small />{" "}
            {linkCopied ? "Copied" : "Copy link"}
          </button>
          <button
            type="button"
            className={`btn btn-quiet btn-sm${rawCopied ? " btn-copied" : ""}`}
            data-testid="flow-copy-raw-url-btn"
            aria-label="Copy raw URL for prompts/vocabulary/flows.md (for AI agents)"
            title="Copy raw GitHub Markdown URL for AI agents"
            onClick={handleCopyRaw}
          >
            <Icon name={rawCopied ? "check" : "code"} small />{" "}
            {rawCopied ? "Copied" : "Copy raw URL"}
          </button>
        </div>
      </div>

      {activeFlow.modifiers.length > 0 ? (
        <div className="flow-mod-bar">
          <span className="filter-label">Modifiers</span>
          {activeFlow.modifiers.map((mod) => (
            <button
              key={mod.id}
              type="button"
              className="flow-mod-pill"
              aria-pressed={activeModifierIds.has(mod.id)}
              data-testid={`flow-mod-${mod.id}`}
              onClick={() => onToggleModifier(mod.id)}
            >
              <span>{mod.label}</span>
              <span className="flow-mod-stages tabular">(Stages {mod.stages.join(", ")})</span>
            </button>
          ))}
        </div>
      ) : (
        <span className="vocab-mono-meta">
          No optional modifiers required — every stage loads its core collaborating contexts.
        </span>
      )}
    </section>
  );
}

export function VocabGuidedFlowsView(props: VocabGuidedFlowsViewProps) {
  const {
    flows,
    activeFlowId,
    activeModifierIds,
    vocabBySlug,
    selectedVocabSet,
    copyMode,
    rawBase,
    shareUrlFor,
    selectedShareSlugs,
    onModeChange,
    onSelectFlow,
    onToggleModifier,
    onLoadStage,
    onAddStage,
    onCopyStageBrief,
    onCopyText,
    onInspect,
  } = props;

  const activeFlow = useMemo(
    () => flows.find((flow) => flow.id === activeFlowId) ?? flows[0] ?? null,
    [flows, activeFlowId],
  );

  if (activeFlow === null) {
    return (
      <div className="vocab-flows-view" data-testid="vocab-guided-flows">
        <div className="vocab-empty-panel">
          <p>
            No guided flows found in <code>prompts/vocabulary/flows.md</code> yet. Switch to Explore
            by Domain or All Lists to browse atomic slices directly.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onModeChange("domains")}
          >
            Explore by Domain →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="vocab-flows-view" data-testid="vocab-guided-flows">
      <div className="vocab-section-kicker">
        <h2 className="tabular">What are you building? ({flows.length} archetypes)</h2>
        <span>
          Pick a project archetype to walk Stage 0 → Stage 5 with only 3–6 specialist slices per
          stage.
        </span>
      </div>

      <section className="flow-archetype-grid" aria-label="Project archetypes">
        {flows.map((flow) => (
          <button
            key={flow.id}
            type="button"
            className="flow-arch-btn"
            aria-pressed={flow.id === activeFlow.id}
            data-testid={`flow-arch-${flow.id}`}
            onClick={() => onSelectFlow(flow.id)}
          >
            <div className="flow-arch-head">
              <span className="flow-arch-title">{flow.name}</span>
              <span className="vocab-mono-meta tabular">{flow.stages.length} stages</span>
            </div>
            {flow.summary ? <span className="flow-arch-sub">{flow.summary}</span> : null}
          </button>
        ))}
      </section>

      <FlowHeader
        activeFlow={activeFlow}
        activeModifierIds={activeModifierIds}
        rawBase={rawBase}
        shareUrlFor={shareUrlFor}
        selectedShareSlugs={selectedShareSlugs}
        onToggleModifier={onToggleModifier}
        onCopyText={onCopyText}
      />

      <section className="flow-stage-grid" aria-label={`${activeFlow.name} stages`}>
        {activeFlow.stages.map((stage) => {
          const stageSlugs = resolveFlowStageSlugs(activeFlow, stage, activeModifierIds);
          return (
            <FlowStageCard
              key={stage.order}
              flow={activeFlow}
              stage={stage}
              stageSlugs={stageSlugs}
              vocabBySlug={vocabBySlug}
              selectedVocabSet={selectedVocabSet}
              copyMode={copyMode}
              rawBase={rawBase}
              onLoadStage={onLoadStage}
              onAddStage={onAddStage}
              onCopyStageBrief={onCopyStageBrief}
              onInspect={onInspect}
            />
          );
        })}
      </section>
    </div>
  );
}
