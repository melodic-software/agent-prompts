import { type FocusEvent, useState } from "react";

import { getParamValue } from "../domain/assemble.ts";
import type {
  EffectiveSettings,
  ParamSpec,
  ParamValuesMap,
  Profile,
  PromptItem,
  SessionOverrides,
} from "../domain/types.ts";
import { scheduleFrame } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";

interface ParametersCardProps {
  readonly item: PromptItem;
  readonly visibleParams: readonly ParamSpec[];
  readonly effective: EffectiveSettings;
  readonly paramValues: ParamValuesMap;
  readonly activeProfile: Profile;
  readonly sessionOverrides: SessionOverrides;
  readonly isCopiedValue: (slug: string, name: string) => boolean;
  readonly onSetParam: (slug: string, name: string, value: string) => void;
  readonly onResetParams: (slug: string) => void;
}

const EMPTY_TASK_OPTION_LABELS: Record<string, string> = {
  "apply-to-session": "Apply to session",
  omit: "Omit",
  "audit-repo": "Audit repo",
};

interface ParamFieldProps {
  readonly param: ParamSpec;
  readonly val: string;
  readonly isCopied: boolean;
  readonly onChange: (value: string) => void;
}

function SegmentedParamField({ param, val, onChange }: ParamFieldProps) {
  const isEmptyTaskMode = param.name === "EMPTY_TASK_MODE";
  const labelText = isEmptyTaskMode ? "When Task brief is blank" : param.name;
  return (
    <div className="field">
      <span className="field-label">{labelText}</span>
      <fieldset className="segmented" aria-label={labelText}>
        {param.options.map((opt) => (
          <button key={opt} type="button" aria-pressed={val === opt} onClick={() => onChange(opt)}>
            {isEmptyTaskMode ? (EMPTY_TASK_OPTION_LABELS[opt] ?? opt) : opt}
          </button>
        ))}
      </fieldset>
    </div>
  );
}

function ParamField(props: ParamFieldProps) {
  const { param, val, isCopied, onChange } = props;
  const id = `param-${param.name}`;
  const hintId = `${id}-hint`;
  // Why: after a copy the next typing replaces the words of the last task.
  function selectCopied({ currentTarget }: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (isCopied) scheduleFrame(() => currentTarget.select());
  }
  if (param.kind === "segmented") return <SegmentedParamField {...props} />;
  if (param.kind === "select") {
    return (
      <div className="field">
        <label className="field-label" htmlFor={id}>
          {param.name}
        </label>
        <select id={id} className="select" value={val} onChange={(e) => onChange(e.target.value)}>
          {param.options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    );
  }
  if (param.kind === "hybrid") {
    return (
      <div className="field">
        <div className="field-label">
          <label htmlFor={id}>{param.name}</label>
          <span id={hintId} className="field-hint">
            Preset or custom
          </span>
        </div>
        <input
          id={id}
          type="text"
          autoComplete="off"
          spellCheck={false}
          aria-describedby={hintId}
          className="input input-mono"
          value={val}
          onFocus={selectCopied}
          onChange={(e) => onChange(e.target.value)}
        />
        <div className="preset-chips">
          {param.presets.map((preset) => (
            <button
              key={preset}
              type="button"
              className="preset-chip"
              onClick={() => onChange(preset)}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
    );
  }
  if (param.kind === "textarea") {
    const isTaskBrief = param.name === "TASK_BRIEF";
    return (
      <div className="field">
        <div className="field-label">
          <label htmlFor={id}>{isTaskBrief ? "Task brief" : param.name}</label>
          {isTaskBrief ? (
            <span id={hintId} className="field-hint">
              Optional
            </span>
          ) : null}
        </div>
        <textarea
          id={id}
          aria-describedby={isTaskBrief ? hintId : undefined}
          className="textarea"
          rows={3}
          placeholder={param.allowed}
          value={val}
          onFocus={selectCopied}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    );
  }
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {param.name}
      </label>
      <input
        id={id}
        type="text"
        inputMode={param.kind === "number" ? "numeric" : undefined}
        autoComplete="off"
        spellCheck={false}
        className="input input-mono"
        value={val}
        onFocus={selectCopied}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function ParametersCard(props: ParametersCardProps) {
  const {
    item,
    visibleParams,
    effective,
    paramValues,
    activeProfile,
    sessionOverrides,
    isCopiedValue,
    onSetParam,
    onResetParams,
  } = props;

  const [open, setOpen] = useState(true);
  const taskBriefFilled =
    getParamValue(item, "TASK_BRIEF", paramValues, activeProfile, sessionOverrides).trim().length >
    0;
  const renderedParams = visibleParams.filter(
    (param) => !(param.name === "EMPTY_TASK_MODE" && taskBriefFilled),
  );

  return (
    <div className="collapse-card" data-testid="params-card">
      <button
        type="button"
        className="collapse-trigger"
        aria-expanded={open}
        aria-controls="paramsRegion"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="collapse-summary">
          <strong>Parameters</strong> ·{" "}
          <span className="tabular">
            {renderedParams.length} field{renderedParams.length === 1 ? "" : "s"}
          </span>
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
          {open ? "Collapse" : "Expand"}
          <Icon name={open ? "chevronUp" : "chevronDown"} small />
        </span>
      </button>

      <div id="paramsRegion" className={`collapse-region ${open ? "open" : ""}`} inert={!open}>
        <div className="collapse-inner">
          <div className="collapse-body">
            {renderedParams.map((param) => {
              const val =
                param.name === "DELIVERY_MODE"
                  ? effective.deliveryMode
                  : getParamValue(item, param.name, paramValues, activeProfile, sessionOverrides);
              return (
                <ParamField
                  key={param.name}
                  param={param}
                  val={val}
                  isCopied={isCopiedValue(item.slug, param.name)}
                  onChange={(nextVal) => onSetParam(item.slug, param.name, nextVal)}
                />
              );
            })}

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                onClick={() => onResetParams(item.slug)}
              >
                Reset parameter defaults
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
