import { useMemo } from "react";

import type { AppRoute } from "../domain/routing.ts";
import type {
  VocabCopyMode,
  VocabDoc,
  VocabFlow,
  VocabInspectContext,
  VocabViewMode,
} from "../domain/types.ts";
import { VocabFlowDetail } from "./VocabFlowStageFocus.tsx";

function VocabFlowLanding(props: {
  readonly flows: readonly VocabFlow[];
  readonly onSelectFlow: (flowId: string) => void;
}) {
  return (
    <section
      className="flow-landing-grid"
      aria-label="Project archetypes"
      data-testid="flow-landing-grid"
    >
      {props.flows.map((f) => (
        <button
          key={f.id}
          type="button"
          className="flow-landing-card"
          data-testid={`flow-arch-${f.id}`}
          onClick={() => props.onSelectFlow(f.id)}
        >
          <div className="flow-arch-head">
            <span className="flow-arch-title">{f.name}</span>
            <span className="count-pill tabular">{f.stages.length} stages</span>
          </div>
          {f.summary ? <span className="flow-arch-sub">{f.summary}</span> : null}
        </button>
      ))}
    </section>
  );
}

interface VocabGuidedFlowsViewProps {
  readonly flows: readonly VocabFlow[];
  readonly activeFlowId: string | null;
  readonly activeFlowStage?: number | null | undefined;
  readonly activeModifierIds: ReadonlySet<string>;
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly copyMode: VocabCopyMode;
  readonly rawBase: string;
  readonly shareUrlFor?: ((route: AppRoute) => string) | undefined;
  readonly selectedShareSlugs?: readonly string[] | undefined;
  readonly onModeChange: (mode: VocabViewMode) => void;
  readonly onSelectFlow: (flowId: string | null) => void;
  readonly onSelectStage?: ((stageOrder: number) => void) | undefined;
  readonly onToggleModifier: (modifierId: string) => void;
  readonly onLoadStage: (slugs: readonly string[], label: string) => void;
  readonly onAddStage: (slugs: readonly string[], label: string) => void;
  readonly onCopyStageBrief: (text: string, label: string) => void;
  readonly onOrchestrateStage?:
    | ((docs: readonly VocabDoc[], titleLabel: string) => void)
    | undefined;
  readonly onCopyText?:
    | ((text: string, toastMessage?: string, onCopied?: () => void) => Promise<void>)
    | undefined;
  readonly onInspect: (slug: string, context: VocabInspectContext) => void;
}

export function VocabGuidedFlowsView(props: VocabGuidedFlowsViewProps) {
  const { flows, activeFlowId, activeFlowStage, onModeChange, onSelectFlow, onSelectStage } = props;

  const activeFlow = useMemo(
    () => (activeFlowId ? (flows.find((flow) => flow.id === activeFlowId) ?? null) : null),
    [flows, activeFlowId],
  );

  if (flows.length === 0) {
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

  if (activeFlow === null) {
    return (
      <div className="vocab-flows-view" data-testid="vocab-guided-flows">
        <div className="vocab-section-kicker">
          <h2 className="tabular">What are you building? ({flows.length} archetypes)</h2>
          <span>
            Pick a project archetype to walk Stage 0 → Stage 5 with only 3–6 specialist slices per
            stage.
          </span>
        </div>
        <VocabFlowLanding flows={flows} onSelectFlow={(id) => onSelectFlow(id)} />
      </div>
    );
  }

  return (
    <div data-testid="vocab-guided-flows">
      <VocabFlowDetail
        flows={flows}
        activeFlow={activeFlow}
        activeStage={activeFlowStage ?? 0}
        activeModifierIds={props.activeModifierIds}
        vocabBySlug={props.vocabBySlug}
        selectedVocabSet={props.selectedVocabSet}
        copyMode={props.copyMode}
        rawBase={props.rawBase}
        shareUrlFor={props.shareUrlFor}
        selectedShareSlugs={props.selectedShareSlugs}
        onBack={() => onSelectFlow(null)}
        onSelectFlow={(id) => onSelectFlow(id)}
        onSelectStage={(stage) => onSelectStage?.(stage)}
        onToggleModifier={props.onToggleModifier}
        onLoadStage={props.onLoadStage}
        onAddStage={props.onAddStage}
        onCopyStageBrief={props.onCopyStageBrief}
        onOrchestrateStage={props.onOrchestrateStage}
        onCopyText={props.onCopyText}
        onInspect={props.onInspect}
      />
    </div>
  );
}
