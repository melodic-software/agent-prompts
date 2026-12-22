import { useMemo } from "react";

import type {
  VocabCopyMode,
  VocabDoc,
  VocabDomain,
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
import { Icon } from "./Icons.tsx";

interface VocabGuidedFlowsViewProps {
  readonly flows: readonly VocabFlow[];
  readonly activeFlowId: string;
  readonly activeModifierIds: ReadonlySet<string>;
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly domainBySlug: ReadonlyMap<string, VocabDomain>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly copyMode: VocabCopyMode;
  readonly rawBase: string;
  readonly onModeChange: (mode: VocabViewMode) => void;
  readonly onSelectFlow: (flowId: string) => void;
  readonly onToggleModifier: (modifierId: string) => void;
  readonly onLoadStage: (slugs: readonly string[], label: string) => void;
  readonly onAddStage: (slugs: readonly string[], label: string) => void;
  readonly onCopyStageBrief: (text: string, label: string) => void;
  readonly onInspect: (slug: string, context: VocabInspectContext) => void;
}

const ORIENTATION_MODES: readonly {
  readonly mode: VocabViewMode;
  readonly title: string;
  readonly desc: string;
}[] = [
  {
    mode: "flows",
    title: "Guided Flows",
    desc: "End-to-end staged lifecycle from cheap throwaway Pre-Vis to maintenance.",
  },
  {
    mode: "domains",
    title: "Explore by Domain",
    desc: "Jump straight into a Bounded Context to inspect its specialist slices.",
  },
  {
    mode: "all",
    title: "All Lists",
    desc: "Search and filter every vocabulary slice by execution-substrate Scope.",
  },
  {
    mode: "packages",
    title: "Presets",
    desc: "Single-session task bundles for audits, sweeps, and focused craft.",
  },
];

interface FlowStageCardProps {
  readonly flow: VocabFlow;
  readonly stage: VocabFlowStage;
  readonly stageSlugs: readonly string[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly domainBySlug: ReadonlyMap<string, VocabDomain>;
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
    domainBySlug,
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
    stageSlugs.length > 0 &&
    stageSlugs.every((slug) => selectedVocabSet.has(slug)) &&
    selectedVocabSet.size === stageSlugs.length;
  const stageLabel = `${flow.name} · Stage ${stage.order}: ${stage.name}`;
  const isPrevis = stage.isPrevis || stage.order === 1;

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
      className={`flow-stage-card ${isPrevis ? "is-previs" : ""}`}
      data-testid={`flow-stage-${stage.order}`}
    >
      <div className="flow-stage-top">
        <div className="flow-stage-heading">
          <span className="flow-stage-num tabular">Stage {stage.order}</span>
          <h3 className="flow-stage-name">{stage.name}</h3>
        </div>
        <div className="flow-stage-badges">
          {isPrevis ? (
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
          const family = doc ? getVocabFamilyKey(doc, domainBySlug) : "software-craft";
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

export function VocabGuidedFlowsView(props: VocabGuidedFlowsViewProps) {
  const {
    flows,
    activeFlowId,
    activeModifierIds,
    vocabBySlug,
    domainBySlug,
    selectedVocabSet,
    copyMode,
    rawBase,
    onModeChange,
    onSelectFlow,
    onToggleModifier,
    onLoadStage,
    onAddStage,
    onCopyStageBrief,
    onInspect,
  } = props;

  const activeFlow = useMemo(
    () => flows.find((flow) => flow.id === activeFlowId) ?? flows[0] ?? null,
    [flows, activeFlowId],
  );

  return (
    <div className="vocab-flows-view" data-testid="vocab-guided-flows">
      <section className="vocab-orient-banner" aria-label="How to use vocabulary views">
        {ORIENTATION_MODES.map((item) => (
          <button
            key={item.mode}
            type="button"
            className={`vocab-orient-item ${item.mode === "flows" ? "is-active" : ""}`}
            aria-current={item.mode === "flows" ? "page" : undefined}
            onClick={() => onModeChange(item.mode)}
          >
            <span className="vocab-orient-title">{item.title}</span>
            <span className="vocab-orient-desc">{item.desc}</span>
          </button>
        ))}
      </section>

      {flows.length === 0 || !activeFlow ? (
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
      ) : (
        <>
          <div className="vocab-section-kicker">
            <h2>What are you building? ({flows.length} archetypes)</h2>
            <span>
              Pick a project archetype to walk Stage 0 → Stage 5 with only 3–6 specialist slices per
              stage.
            </span>
          </div>

          <section className="flow-archetype-grid" aria-label="Project archetypes">
            {flows.map((flow) => {
              const isCurrent = flow.id === activeFlow.id;
              return (
                <button
                  key={flow.id}
                  type="button"
                  className="flow-arch-btn"
                  aria-pressed={isCurrent}
                  data-testid={`flow-arch-${flow.id}`}
                  onClick={() => onSelectFlow(flow.id)}
                >
                  <div className="flow-arch-head">
                    <span className="flow-arch-title">{flow.name}</span>
                    <span className="vocab-mono-meta tabular">{flow.stages.length} stages</span>
                  </div>
                  {flow.summary ? <span className="flow-arch-sub">{flow.summary}</span> : null}
                </button>
              );
            })}
          </section>

          <section className="flow-header" aria-label="Active guided flow">
            <div className="flow-header-top">
              <div>
                <h2>{activeFlow.name}</h2>
                {activeFlow.summary ? (
                  <p className="flow-header-summary">{activeFlow.summary}</p>
                ) : null}
              </div>
              <span className="scope-badge tabular">
                {activeFlow.stages.length} ordered stages · prompts/vocabulary/flows.md
              </span>
            </div>

            {activeFlow.modifiers.length > 0 ? (
              <div className="flow-mod-bar">
                <span className="filter-label">Modifiers</span>
                {activeFlow.modifiers.map((mod) => {
                  const pressed = activeModifierIds.has(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className="flow-mod-pill"
                      aria-pressed={pressed}
                      data-testid={`flow-mod-${mod.id}`}
                      onClick={() => onToggleModifier(mod.id)}
                    >
                      <span>{mod.label}</span>
                      <span className="flow-mod-stages">(Stages {mod.stages.join(", ")})</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="vocab-mono-meta">
                No optional modifiers required — every stage loads its core collaborating contexts.
              </span>
            )}
          </section>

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
                  domainBySlug={domainBySlug}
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
        </>
      )}
    </div>
  );
}
