import { useState } from "react";

import type {
  ContextLoading,
  DeliveryMode,
  EffectiveSettings,
  Manifest,
  Profile,
  PromptItem,
  SessionOverrides,
} from "../domain/types.ts";
import { loadSessionDefaultsOpen, saveSessionDefaultsOpen } from "../state/storage.ts";
import { Icon } from "./Icons.tsx";

interface SessionDefaultsCardProps {
  readonly manifest: Manifest;
  readonly item: PromptItem;
  readonly activeProfile: Profile;
  readonly effective: EffectiveSettings;
  readonly onPatchSession: (patch: Partial<SessionOverrides>) => void;
  readonly onResetSession: () => void;
  readonly onSaveSessionToProfile: () => void;
}

export function SessionDefaultsCard(props: SessionDefaultsCardProps) {
  const {
    manifest,
    item,
    activeProfile,
    effective,
    onPatchSession,
    onResetSession,
    onSaveSessionToProfile,
  } = props;

  const [open, setOpen] = useState<boolean>(() => loadSessionDefaultsOpen());
  const adapterSlugs = Object.keys(manifest.adapters);

  function toggleOpen() {
    setOpen((prev) => {
      const next = !prev;
      saveSessionDefaultsOpen(next);
      return next;
    });
  }

  const summaryParts = [
    effective.wrapperOn ? "Universal rules" : "No wrapper",
    effective.harness === "auto" ? "Auto harness" : effective.harness,
    effective.deliveryMode,
    effective.contextLoading,
  ];
  if (effective.scope.trim()) summaryParts.push(`scope: ${effective.scope.trim()}`);
  if (effective.voiceSteOn) summaryParts.push("80% STE");
  if (effective.refPin === "sha") summaryParts.push(`pin: ${manifest.headSha}`);

  return (
    <div className="collapse-card" data-testid="session-card">
      <button
        type="button"
        className="collapse-trigger"
        aria-expanded={open}
        aria-controls="sessionOptsRegion"
        onClick={toggleOpen}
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
              <div className="switch-row">
                <div>
                  <div style={{ fontWeight: 500 }}>Include universal rules</div>
                  <div className="field-hint">Wrap prompt with standing rules</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={effective.wrapperOn}
                  className="switch-btn"
                  aria-label="Include universal rules"
                  onClick={() => onPatchSession({ wrapperOn: !effective.wrapperOn })}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="optHarness">
                  Harness adapter <span className="field-hint">Auto detects runtime</span>
                </label>
                <select
                  id="optHarness"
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
                <label className="field-label" htmlFor="optDelivery">
                  Delivery mode <span className="field-hint">{effective.deliverySource}</span>
                </label>
                <select
                  id="optDelivery"
                  className="select"
                  value={effective.deliveryMode}
                  onChange={(e) => onPatchSession({ deliveryMode: e.target.value as DeliveryMode })}
                >
                  <option value="ask-before-merge">ask-before-merge</option>
                  <option value="end-to-end">end-to-end</option>
                  <option value="ask-before-commit">ask-before-commit</option>
                  <option value="read-only">read-only</option>
                </select>
              </div>

              <div className="field">
                <span className="field-label">Context loading</span>
                <fieldset className="segmented" aria-label="Context loading">
                  {(["progressive", "exhaustive"] as const).map((ctx: ContextLoading) => (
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
                <label className="field-label" htmlFor="optScope">
                  Scope override <span className="field-hint">Blank = infer</span>
                </label>
                <input
                  id="optScope"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  className="input input-mono"
                  value={effective.scope}
                  placeholder="Inferred from task or repo"
                  onChange={(e) => onPatchSession({ scope: e.target.value })}
                />
              </div>

              {item.slug === "apply-simplified-technical-english" ? null : (
                <div className="switch-row">
                  <div>
                    <div style={{ fontWeight: 500 }}>80% STE voice override</div>
                    <div className="field-hint">Concise active-voice replies</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={effective.voiceSteOn}
                    className="switch-btn"
                    aria-label="Include Simplified Technical English voice override"
                    onClick={() => onPatchSession({ voiceSteOn: !effective.voiceSteOn })}
                  />
                </div>
              )}

              {effective.outputMode === "compact" ? (
                <div className="switch-row">
                  <div>
                    <div style={{ fontWeight: 500 }}>Pin URLs to commit {manifest.headSha}</div>
                    <div className="field-hint">Immutable snapshot instead of main</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={effective.refPin === "sha"}
                    className="switch-btn"
                    aria-label="Pin raw URLs to commit SHA"
                    onClick={() =>
                      onPatchSession({ refPin: effective.refPin === "sha" ? "main" : "sha" })
                    }
                  />
                </div>
              ) : null}
            </div>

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
