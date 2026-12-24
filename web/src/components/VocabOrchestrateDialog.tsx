import { useMemo, useState } from "react";

import type { VocabDoc } from "../domain/types.ts";
import {
  buildOrchestrateBacklogPrompt,
  type OrchestrateDesignPosture,
  type OrchestrateExecutionMode,
  type OrchestrateTrackerMode,
} from "../domain/vocabSections.ts";
import { useCopiedKey, useModalDialog } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { SegmentedControl } from "./SegmentedControl.tsx";

const TRACKER_MODES: readonly (readonly [OrchestrateTrackerMode, string])[] = [
  ["issue-tracker", "Issue Tracker"],
  ["local-json", "Local JSON"],
  ["chat-checklist", "Checklist"],
];

const EXECUTION_MODES: readonly (readonly [OrchestrateExecutionMode, string])[] = [
  ["audit-and-plan", "Audit & Plan"],
  ["end-to-end-waves", "End-to-End Waves"],
];

const DESIGN_POSTURES: readonly (readonly [OrchestrateDesignPosture, string])[] = [
  ["align-brownfield", "Align Brownfield"],
  ["challenge-greenfield", "Challenge Greenfield"],
];

export interface VocabOrchestrateDialogProps {
  readonly open: boolean;
  readonly docs: readonly VocabDoc[];
  readonly rawBase: string;
  readonly selectedMarkdown?: string | undefined;
  readonly titleLabel?: string | undefined;
  readonly onClose: () => void;
  readonly onCopyText: (
    text: string,
    message: string,
    onCopied?: () => void,
  ) => Promise<void> | void;
}

function ScopeSummary(props: {
  readonly docs: readonly VocabDoc[];
  readonly hasSelectedMarkdown: boolean;
}) {
  const { docs, hasSelectedMarkdown } = props;
  const label = hasSelectedMarkdown
    ? "Selected Slices & Terms"
    : `Selected Slices (${docs.length})`;

  return (
    <div>
      <span className="orch-field-label tabular">{label}</span>
      <span className="vocab-mono-meta">
        {docs.length > 0 ? docs.map((doc) => doc.slug).join(", ") : "Selected section subset"}
      </span>
    </div>
  );
}

export function VocabOrchestrateDialog(props: VocabOrchestrateDialogProps) {
  const { open, docs, rawBase, selectedMarkdown, titleLabel, onClose, onCopyText } = props;
  const { dialogRef, requestClose } = useModalDialog({ open, onClose });
  const { copiedKey, markCopied } = useCopiedKey();
  const [trackerMode, setTrackerMode] = useState<OrchestrateTrackerMode>("issue-tracker");
  const [executionMode, setExecutionMode] = useState<OrchestrateExecutionMode>("audit-and-plan");
  const [posture, setPosture] = useState<OrchestrateDesignPosture>("align-brownfield");

  const prompt = useMemo(
    () =>
      buildOrchestrateBacklogPrompt({
        docs,
        rawBase,
        trackerMode,
        executionMode,
        posture,
        selectedMarkdown,
      }),
    [docs, rawBase, trackerMode, executionMode, posture, selectedMarkdown],
  );

  const copied = copiedKey === "prompt";
  const heading = titleLabel ? `Orchestrate: ${titleLabel}` : "Orchestrate Vocabulary Backlog";

  function handleCopyPrompt() {
    void onCopyText(prompt, "Copied Orchestrate Backlog prompt", () => markCopied("prompt"));
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="orchDialogTitle"
      data-testid="vocab-orchestrate-dialog"
    >
      <div className="dialog-shell">
        <div className="dialog-head">
          <div>
            <h2 id="orchDialogTitle">{heading}</h2>
            <p>
              Harness-agnostic orchestration prompt for parallel read-only audit, file-disjoint work
              units, and durable backlog execution.
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            aria-label="Close dialog"
            onClick={requestClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="dialog-body">
          <div className="orch-dialog-grid">
            <div className="orch-controls">
              <ScopeSummary docs={docs} hasSelectedMarkdown={Boolean(selectedMarkdown?.trim())} />

              <div>
                <span className="orch-field-label">Tracker Mode</span>
                <SegmentedControl
                  ariaLabel="Tracker mode"
                  options={TRACKER_MODES}
                  value={trackerMode}
                  testId="orch-tracker-mode"
                  onChange={setTrackerMode}
                />
              </div>

              <div>
                <span className="orch-field-label">Execution Mode</span>
                <SegmentedControl
                  ariaLabel="Execution mode"
                  options={EXECUTION_MODES}
                  value={executionMode}
                  testId="orch-execution-mode"
                  onChange={setExecutionMode}
                />
              </div>

              <div>
                <span className="orch-field-label">Design System Posture</span>
                <SegmentedControl
                  ariaLabel="Design system posture"
                  options={DESIGN_POSTURES}
                  value={posture}
                  testId="orch-design-posture"
                  onChange={setPosture}
                />
              </div>

              <button
                type="button"
                className={`btn btn-primary${copied ? " btn-copied" : ""}`}
                data-testid="orch-copy-prompt-btn"
                onClick={handleCopyPrompt}
              >
                <Icon name={copied ? "check" : "copy"} small />{" "}
                {copied ? "Copied" : "Copy Orchestrate Prompt"}
              </button>
            </div>

            <pre className="orch-preview" data-testid="orch-prompt-preview">
              {prompt}
            </pre>
          </div>

          <div className="curator-foot">
            <span className="vocab-mono-meta">
              Target: tasks/execute-vocabulary-backlog/prompt.md
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={requestClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
