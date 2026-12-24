import {
  getLifecycleStageSpec,
  getSelectableRuleModules,
  LIFECYCLE_STAGE_SPECS,
} from "../domain/lifecycleStages.ts";
import type { LifecycleStage, Manifest } from "../domain/types.ts";

interface LifecycleStagePickerProps {
  readonly manifest: Manifest;
  readonly stage: LifecycleStage;
  readonly customRuleRefs: readonly string[];
  readonly onChangeStage: (stage: LifecycleStage) => void;
  readonly onChangeCustomRefs: (refs: readonly string[]) => void;
}

export function LifecycleStagePicker(props: LifecycleStagePickerProps) {
  const { manifest, stage, customRuleRefs, onChangeStage, onChangeCustomRefs } = props;
  const spec = getLifecycleStageSpec(stage);
  const selectableModules = stage === "custom" ? getSelectableRuleModules(manifest) : [];
  const selectedSet = new Set(customRuleRefs);

  function toggleModule(id: string) {
    const next = selectedSet.has(id)
      ? customRuleRefs.filter((entry) => entry !== id)
      : [...customRuleRefs, id];
    onChangeCustomRefs(next);
  }

  return (
    <div className="lifecycle-stage-panel" data-testid="lifecycle-stage-picker">
      <div className="lifecycle-stage-head">
        <span className="field-label" style={{ margin: 0 }}>
          Lifecycle stage
        </span>
        <span className="field-hint">
          Mirrors Guided Flows (0–5) · applies to both Compact URLs and Inline
        </span>
      </div>

      <fieldset className="segmented lifecycle-stage-seg" aria-label="Lifecycle stage">
        {LIFECYCLE_STAGE_SPECS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={stage === entry.id}
            data-testid={`stage-btn-${entry.id}`}
            onClick={() => onChangeStage(entry.id)}
          >
            {entry.shortLabel}
          </button>
        ))}
      </fieldset>

      <div className="lifecycle-stage-meta">
        <span>
          <strong>{spec.label}:</strong> {spec.summary}
          {stage === "custom" ? (
            <>
              {" "}
              (<span className="tabular">{customRuleRefs.length}</span> selected)
            </>
          ) : null}
        </span>
        <span className="tag tag-accent lifecycle-transition-pill">{spec.transitionHint}</span>
      </div>

      {stage === "custom" ? (
        <div className="lifecycle-module-chips" data-testid="custom-rule-modules">
          {selectableModules.map((doc) => {
            const active = selectedSet.has(doc.id);
            const prefix = doc.group === "Workflows" ? "Workflow: " : "";
            return (
              <button
                key={doc.id}
                type="button"
                className="chip"
                aria-pressed={active}
                onClick={() => toggleModule(doc.id)}
              >
                <span>
                  {prefix}
                  {doc.title}
                </span>
                <span className="field-hint tabular">{doc.lines}L</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
