import { supportsVoiceSte } from "../domain/assemble.ts";
import { CONTEXT_LOADING_MODES, DELIVERY_MODES } from "../domain/effectiveSettings.ts";
import { getLifecycleStageSpec } from "../domain/lifecycleStages.ts";
import type {
  DeliveryMode,
  EffectiveSettings,
  Manifest,
  Profile,
  PromptItem,
  SessionOverrides,
} from "../domain/types.ts";
import { Icon } from "./Icons.tsx";
import { LifecycleStagePicker } from "./LifecycleStagePicker.tsx";
import { SwitchRow } from "./Switch.tsx";

interface SessionDefaultsCardProps {
  readonly manifest: Manifest;
  readonly item: PromptItem;
  readonly activeProfile: Profile;
  readonly effective: EffectiveSettings;
  readonly open: boolean;
  readonly onToggleOpen: () => void;
  readonly onPatchSession: (patch: Partial<SessionOverrides>) => void;
  readonly onResetSession: () => void;
  readonly onSaveSessionToProfile: () => void;
}

function formatRulesSummaryLabel(effective: EffectiveSettings): string {
  if (!effective.wrapperOn) return "No wrapper";
  if (effective.lifecycleStage === "auto") return "Universal rules";
  if (effective.lifecycleStage === "custom") {
    return `Universal rules (Custom: ${effective.customRuleRefs.length})`;
  }
  return `Universal rules (${getLifecycleStageSpec(effective.lifecycleStage).shortLabel})`;
}

function buildSessionSummaryParts(effective: EffectiveSettings, headSha: string): string[] {
  const parts = [
    formatRulesSummaryLabel(effective),
    effective.harness === "auto" ? "Auto harness" : effective.harness,
    effective.deliveryMode,
    effective.contextLoading,
  ];
  if (effective.scope.trim()) parts.push(`scope: ${effective.scope.trim()}`);
  if (effective.codingStyleOn) parts.push("Coding style");
  if (effective.voiceSteOn) parts.push("80% STE");
  if (effective.refPin === "sha") parts.push(`pin: ${headSha}`);
  return parts;
}

export function SessionDefaultsCard(props: SessionDefaultsCardProps) {
  const {
    manifest,
    item,
    activeProfile,
    effective,
    open,
    onToggleOpen,
    onPatchSession,
    onResetSession,
    onSaveSessionToProfile,
  } = props;

  const adapterSlugs = Object.keys(manifest.adapters);
  const summaryParts = buildSessionSummaryParts(effective, manifest.headSha);

  return (
    <div className="collapse-card" data-testid="session-card">
      <button
        type="button"
        className="collapse-trigger"
        aria-expanded={open}
        aria-controls="sessionOptsRegion"
        onClick={onToggleOpen}
      >
        <span className="collapse-summary">
          <strong>Session defaults</strong>
          {effective.isModifiedFromProfile ? (
            <span className="tag tag-accent">Modified</span>
          ) : null}
          <span>{summaryParts.join(" · ")}</span>
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            color: "var(--accent)",
            fontWeight: 500,
            flexShrink: 0,
          }}
        >
          {open ? "Hide" : "Customize"}
          <Icon name={open ? "chevronUp" : "chevronDown"} small />
        </span>
      </button>

      <div id="sessionOptsRegion" className={`collapse-region ${open ? "open" : ""}`} inert={!open}>
        <div className="collapse-inner">
          <div className="collapse-body">
            <div className="session-fields-grid">
              <SwitchRow
                title="Include universal rules"
                hint="Wrap prompt with standing rules"
                checked={effective.wrapperOn}
                onToggle={() => onPatchSession({ wrapperOn: !effective.wrapperOn })}
              />

              <div className="field">
                <div className="field-label">
                  <label htmlFor="optHarness">Harness adapter</label>
                  <span id="optHarness-hint" className="field-hint">
                    Auto detects runtime
                  </span>
                </div>
                <select
                  id="optHarness"
                  aria-describedby="optHarness-hint"
                  className="select"
                  value={effective.harness}
                  onChange={(e) => onPatchSession({ harness: e.target.value })}
                >
                  <option value="auto">Auto (smart detection)</option>
                  {adapterSlugs.map((slug) => (
                    <option key={slug} value={slug}>
                      {slug}
                      {item.harnesses[slug] ? " (+ task overlay)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <div className="field-label">
                  <label htmlFor="optDelivery">Delivery mode</label>
                  <span id="optDelivery-hint" className="field-hint">
                    {effective.deliverySource}
                  </span>
                </div>
                <select
                  id="optDelivery"
                  aria-describedby="optDelivery-hint"
                  className="select"
                  value={effective.deliveryMode}
                  onChange={(e) => onPatchSession({ deliveryMode: e.target.value as DeliveryMode })}
                >
                  {DELIVERY_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <span className="field-label">Context loading</span>
                <fieldset className="segmented" aria-label="Context loading">
                  {CONTEXT_LOADING_MODES.map((ctx) => (
                    <button
                      key={ctx}
                      type="button"
                      aria-pressed={effective.contextLoading === ctx}
                      onClick={() => onPatchSession({ contextLoading: ctx })}
                    >
                      {ctx.charAt(0).toUpperCase() + ctx.slice(1)}
                    </button>
                  ))}
                </fieldset>
              </div>

              <div className="field">
                <div className="field-label">
                  <label htmlFor="optScope">Scope override</label>
                  <span id="optScope-hint" className="field-hint">
                    Blank = infer
                  </span>
                </div>
                <input
                  id="optScope"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  aria-describedby="optScope-hint"
                  className="input input-mono"
                  value={effective.scope}
                  placeholder="Inferred from task or repo"
                  onChange={(e) => onPatchSession({ scope: e.target.value })}
                />
              </div>

              <SwitchRow
                title="Coding style defaults"
                hint="Opt-in style preferences (repo conventions win)"
                checked={effective.codingStyleOn}
                testId="coding-style-switch"
                onToggle={() => onPatchSession({ codingStyleOn: !effective.codingStyleOn })}
              />

              {supportsVoiceSte(item) ? (
                <SwitchRow
                  title="80% STE voice override"
                  hint="Concise active-voice replies"
                  checked={effective.voiceSteOn}
                  onToggle={() => onPatchSession({ voiceSteOn: !effective.voiceSteOn })}
                />
              ) : null}

              {effective.outputMode === "compact" ? (
                <SwitchRow
                  title={`Pin URLs to commit ${manifest.headSha}`}
                  hint="main is mutable — pin SHA for saved or shared prompts"
                  checked={effective.refPin === "sha"}
                  onToggle={() =>
                    onPatchSession({ refPin: effective.refPin === "sha" ? "main" : "sha" })
                  }
                />
              ) : null}
            </div>

            {effective.wrapperOn ? (
              <LifecycleStagePicker
                manifest={manifest}
                stage={effective.lifecycleStage}
                customRuleRefs={effective.customRuleRefs}
                onChangeStage={(lifecycleStage) => onPatchSession({ lifecycleStage })}
                onChangeCustomRefs={(customRuleRefs) => onPatchSession({ customRuleRefs })}
              />
            ) : null}

            {effective.isModifiedFromProfile ? (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 8,
                  paddingTop: 8,
                  borderTop: "var(--hairline) solid var(--border)",
                }}
              >
                <button type="button" className="btn btn-quiet btn-sm" onClick={onResetSession}>
                  Reset to profile
                </button>
                {activeProfile.optInDeploy ? null : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={onSaveSessionToProfile}
                  >
                    Save as profile default
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
