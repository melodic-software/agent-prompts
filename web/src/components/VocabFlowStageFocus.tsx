import { useMemo, useState } from "react";

import type { AppRoute } from "../domain/routing.ts";
import type {
  VocabCopyMode,
  VocabDoc,
  VocabFlow,
  VocabFlowStage,
  VocabInspectContext,
} from "../domain/types.ts";
import {
  buildFlowStageBrief,
  buildModifierSources,
  estimateVocabTokens,
  getVocabFamilyKey,
  resolveFlowStageSlugs,
} from "../domain/vocabulary.ts";
import { type CopyTextFn, useCopiedKey } from "../state/uiHooks.ts";
import { pluralizeSlices } from "../state/vocabRouteHelpers.ts";
import { CopyActionButton } from "./CopyActionButton.tsx";
import { SegmentedControl } from "./SegmentedControl.tsx";

type FlowViewMode = "stepper" | "overview";
type StageSlugsFn = (slugs: readonly string[], label: string) => void;

const FLOW_VIEW_MODES: readonly (readonly [FlowViewMode, string])[] = [
  ["stepper", "Focused stage"],
  ["overview", "All 6 stages"],
];

export interface VocabFlowDetailProps {
  readonly flows: readonly VocabFlow[];
  readonly activeFlow: VocabFlow;
  readonly activeStage: number;
  readonly activeModifierIds: ReadonlySet<string>;
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly copyMode: VocabCopyMode;
  readonly rawBase: string;
  readonly shareUrlFor?: ((route: AppRoute) => string) | undefined;
  readonly selectedShareSlugs?: readonly string[] | undefined;
  readonly onBack: () => void;
  readonly onSelectFlow: (flowId: string) => void;
  readonly onSelectStage: (stageOrder: number) => void;
  readonly onToggleModifier: (modifierId: string) => void;
  readonly onLoadStage: StageSlugsFn;
  readonly onAddStage: StageSlugsFn;
  readonly onOrchestrateStage?:
    | ((docs: readonly VocabDoc[], titleLabel: string) => void)
    | undefined;
  readonly onCopyText: CopyTextFn;
  readonly onInspect: (slug: string, context: VocabInspectContext) => void;
}

function getStageMeta(
  flow: VocabFlow,
  stage: VocabFlowStage,
  modIds: ReadonlySet<string>,
  bySlug: ReadonlyMap<string, VocabDoc>,
) {
  const slugs = resolveFlowStageSlugs(flow, stage, modIds);
  const docs = slugs.map((s) => bySlug.get(s)).filter((d): d is VocabDoc => Boolean(d));
  return { slugs, docs, tokens: estimateVocabTokens(docs) };
}

function FlowDetailTopbar(
  props: VocabFlowDetailProps & {
    readonly stageOrder: number;
    readonly viewMode: FlowViewMode;
    readonly onViewModeChange: (mode: FlowViewMode) => void;
  },
) {
  const { flows, activeFlow: flow, stageOrder, viewMode, rawBase, shareUrlFor, onCopyText } = props;
  const { copiedKey, markCopied } = useCopiedKey();
  const linkOk = copiedKey === "link";
  const rawOk = copiedKey === "raw";
  const copy = (key: string, text: string, msg: string) => {
    void onCopyText(text, msg, () => markCopied(key));
  };
  const copyLink = () => {
    if (!shareUrlFor) return;
    const route: AppRoute = {
      kind: "vocab-flows",
      flowId: flow.id,
      stage: stageOrder,
      sel: props.selectedShareSlugs ?? [],
    };
    copy("link", shareUrlFor(route), "Copied shareable link");
  };
  const rawUrl = `${rawBase}/prompts/vocabulary/flows.md`;

  return (
    <div className="flow-detail-topbar">
      <div className="vocab-filter-row">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          data-testid="flow-back-btn"
          onClick={props.onBack}
        >
          ← All Flows
        </button>
        <select
          className="select"
          aria-label="Switch project archetype"
          data-testid="flow-switcher"
          value={flow.id}
          onChange={(e) => props.onSelectFlow(e.target.value)}
        >
          {flows.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </div>
      <div className="inspector-actions">
        <SegmentedControl
          ariaLabel="Flow view mode"
          options={FLOW_VIEW_MODES}
          value={viewMode}
          testId="flow-view-mode"
          onChange={props.onViewModeChange}
        />
        <CopyActionButton
          variant="secondary"
          small
          copied={linkOk}
          icon="link"
          label="Copy link"
          testId="flow-copy-link-btn"
          ariaLabel={`${linkOk ? "Copied" : "Copy"} link to ${flow.name} flow`}
          onClick={copyLink}
        />
        <CopyActionButton
          variant="quiet"
          small
          copied={rawOk}
          icon="code"
          label="Copy raw URL"
          testId="flow-copy-raw-url-btn"
          ariaLabel={`${rawOk ? "Copied" : "Copy"} raw URL for prompts/vocabulary/flows.md`}
          onClick={() => copy("raw", rawUrl, "Copied raw GitHub URL")}
        />
      </div>
    </div>
  );
}

function StageStepper(props: VocabFlowDetailProps & { readonly stageOrder: number }) {
  const { activeFlow: flow, stageOrder, activeModifierIds, vocabBySlug, onSelectStage } = props;
  const stageMetas = useMemo(
    () =>
      flow.stages.map((st) => ({
        st,
        ...getStageMeta(flow, st, activeModifierIds, vocabBySlug),
      })),
    [flow, activeModifierIds, vocabBySlug],
  );
  return (
    <nav className="flow-stepper" aria-label={`${flow.name} stages`} data-testid="flow-stepper">
      {stageMetas.map(({ st, slugs, tokens }) => {
        const active = st.order === stageOrder;
        const cls = `flow-step-btn${active ? " is-active" : ""}${st.isPrevis ? " is-previs" : ""}`;
        return (
          <button
            key={st.order}
            type="button"
            className={cls}
            aria-current={active ? "step" : undefined}
            data-testid={`flow-step-${st.order}`}
            onClick={() => onSelectStage(st.order)}
          >
            <span className="vocab-mono-meta tabular">
              Stage {st.order}
              {st.isPrevis ? " · Gate" : ""}
            </span>
            <strong>{st.name}</strong>
            <span className="vocab-mono-meta tabular">
              {pluralizeSlices(slugs.length)} · ~{tokens.toLocaleString()} tok
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function StageFocusCard(props: VocabFlowDetailProps & { readonly stage: VocabFlowStage }) {
  const { activeFlow: flow, stage, activeModifierIds: mods, vocabBySlug, selectedVocabSet } = props;
  const { copiedKey, markCopied } = useCopiedKey();
  const { slugs, docs, tokens } = useMemo(
    () => getStageMeta(flow, stage, mods, vocabBySlug),
    [flow, stage, mods, vocabBySlug],
  );
  const stageMods = flow.modifiers.filter((m) => m.stages.includes(stage.order));
  const modSources = buildModifierSources(flow, stage, mods);
  const label = `${flow.name} · Stage ${stage.order}: ${stage.name}`;
  const allLoaded =
    selectedVocabSet.size === slugs.length && slugs.every((s) => selectedVocabSet.has(s));
  const copyBrief = () => {
    const brief = {
      flowName: flow.name,
      stage,
      docs,
      copyMode: props.copyMode,
      rawBase: props.rawBase,
    };
    void props.onCopyText(buildFlowStageBrief(brief), `Copied brief for ${label}`, () =>
      markCopied("brief"),
    );
  };

  return (
    <article
      className={stage.isPrevis ? "flow-stage-focus is-previs" : "flow-stage-focus"}
      data-testid={`flow-stage-${stage.order}`}
    >
      <div className="flow-stage-top">
        <div className="flow-stage-heading">
          <span className="flow-stage-num tabular">Stage {stage.order}</span>
          <h3 className="flow-stage-name">{stage.name}</h3>
          {stage.isPrevis && <span className="flow-previs-pill">Cheap Pre-Vis Gate</span>}
        </div>
        <span className="count-pill tabular">
          {pluralizeSlices(slugs.length)} · ~{tokens.toLocaleString()} tok
        </span>
      </div>
      <p className="flow-stage-goal">{stage.goal}</p>
      {stage.roles.length > 0 && (
        <div className="flow-stage-roles">
          <strong>Specialist Lenses:</strong>
          {stage.roles.map((r) => (
            <span key={r} className="flow-role-pill">
              {r}
            </span>
          ))}
        </div>
      )}
      {stageMods.length > 0 && (
        <div className="flow-mod-bar">
          <span className="filter-label">Stage {stage.order} Modifiers</span>
          {stageMods.map((m) => (
            <button
              key={m.id}
              type="button"
              className="flow-mod-pill"
              aria-pressed={mods.has(m.id)}
              data-testid={`flow-mod-${m.id}`}
              onClick={() => props.onToggleModifier(m.id)}
            >
              <span>{m.label}</span>
              <span className="flow-mod-stages tabular">
                +{m.slugs.filter((s) => !stage.slugs.includes(s)).length}
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="flow-stage-slices-grid">
        {slugs.map((slug) => {
          const doc = vocabBySlug.get(slug);
          const sel = selectedVocabSet.has(slug);
          const modLabel = modSources.get(slug);
          return (
            <button
              key={slug}
              type="button"
              className={sel ? "flow-slice-tile is-selected" : "flow-slice-tile"}
              data-family={doc ? getVocabFamilyKey(doc) : "software-craft"}
              title={doc ? `${doc.domain} · ${doc.summary}` : slug}
              onClick={() => props.onInspect(slug, { sourceLabel: label, slugs })}
            >
              <strong>
                {sel ? "✓ " : ""}
                {doc?.title ?? slug}
              </strong>
              <span>{modLabel ? `Modifier: ${modLabel}` : (doc?.domain ?? "Base slice")}</span>
            </button>
          );
        })}
      </div>
      {stage.exitGate && (
        <div className="flow-stage-gate">
          <strong>Exit Gate:</strong> {stage.exitGate}
        </div>
      )}
      <div className="flow-stage-actions">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => props.onLoadStage(slugs, label)}
        >
          {allLoaded ? "✓ Stage Loaded" : "Load Stage"}
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => props.onAddStage(slugs, label)}
        >
          + Add
        </button>
        <CopyActionButton
          variant="secondary"
          small
          copied={copiedKey === "brief"}
          icon="copy"
          label="Copy Stage Brief"
          onClick={copyBrief}
        />
        {props.onOrchestrateStage && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            data-testid="flow-orchestrate-stage-btn"
            onClick={() => props.onOrchestrateStage?.(docs, label)}
          >
            Orchestrate Stage
          </button>
        )}
      </div>
    </article>
  );
}

function FlowOverviewTable(props: {
  readonly flow: VocabFlow;
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly onFocusStage: (stageOrder: number) => void;
}) {
  const cols = ["Stage", "Goal", "Base Slices", "Action"];
  return (
    <div className="flow-overview-wrap" data-testid="flow-overview-table">
      <table className="flow-overview-table">
        <thead>
          <tr>
            {cols.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {props.flow.stages.map((st) => (
            <tr key={st.order}>
              <td>
                <strong className="tabular">{`${st.order}. ${st.name}`}</strong>
                {st.isPrevis && <div className="flow-previs-pill">Pre-Vis Gate</div>}
              </td>
              <td>{st.goal}</td>
              <td>
                <div className="flow-stage-chips">
                  {st.slugs.map((s) => (
                    <span key={s} className="count-pill">
                      {props.vocabBySlug.get(s)?.title ?? s}
                    </span>
                  ))}
                </div>
              </td>
              <td>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  aria-label={`Focus Stage ${st.order}: ${st.name}`}
                  onClick={() => props.onFocusStage(st.order)}
                >
                  Focus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function VocabFlowDetail(props: VocabFlowDetailProps) {
  const [viewMode, setViewMode] = useState<FlowViewMode>("stepper");
  const stage =
    props.activeFlow.stages.find((s) => s.order === props.activeStage) ??
    props.activeFlow.stages[0];

  if (!stage) return null;

  return (
    <div className="vocab-flows-view" data-testid="flow-detail-view">
      <FlowDetailTopbar
        {...props}
        stageOrder={stage.order}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      <div>
        <h2>{props.activeFlow.name}</h2>
        {props.activeFlow.summary && (
          <p className="flow-header-summary">{props.activeFlow.summary}</p>
        )}
      </div>
      {viewMode === "stepper" ? (
        <>
          <StageStepper {...props} stageOrder={stage.order} />
          <StageFocusCard {...props} stage={stage} />
        </>
      ) : (
        <FlowOverviewTable
          flow={props.activeFlow}
          vocabBySlug={props.vocabBySlug}
          onFocusStage={(order) => {
            props.onSelectStage(order);
            setViewMode("stepper");
          }}
        />
      )}
    </div>
  );
}
