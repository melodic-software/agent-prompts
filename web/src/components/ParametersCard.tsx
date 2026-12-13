import { useState } from "react";

import { getParamValue } from "../domain/assemble.ts";
import type {
  EffectiveSettings,
  ParamSpec,
  ParamValuesMap,
  Profile,
  PromptItem,
  SessionOverrides,
} from "../domain/types.ts";

import { Icon } from "./Icons.tsx";

interface ParametersCardProps {
  readonly item: PromptItem;
  readonly visibleParams: readonly ParamSpec[];
  readonly effective: EffectiveSettings;
  readonly paramValues: ParamValuesMap;
  readonly activeProfile: Profile;
  readonly sessionOverrides: SessionOverrides;
  readonly onSetParam: (slug: string, name: string, value: string) => void;
  readonly onResetParams: (slug: string) => void;
}

export function ParametersCard(props: ParametersCardProps) {
  const {
    item,
    visibleParams,
    effective,
    paramValues,
    activeProfile,
    sessionOverrides,
    onSetParam,
    onResetParams,
  } = props;

  const [open, setOpen] = useState(true);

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
          <strong>Parameters</strong> · {visibleParams.length} field
          {visibleParams.length === 1 ? "" : "s"}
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
            {visibleParams.map((param) => {
              const val =
                param.name === "DELIVERY_MODE"
                  ? effective.deliveryMode
                  : getParamValue(item, param.name, paramValues, activeProfile, sessionOverrides);
              const id = `param-${param.name}`;

              if (param.kind === "segmented") {
                return (
                  <div key={param.name} className="field">
                    <span className="field-label">{param.name}</span>
                    <div className="segmented" role="group" aria-label={param.name}>
                      {param.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={val === opt}
                          onClick={() => onSetParam(item.slug, param.name, opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }

              if (param.kind === "select") {
                return (
                  <div key={param.name} className="field">
                    <label className="field-label" htmlFor={id}>
                      {param.name}
                    </label>
                    <select
                      id={id}
                      className="select"
                      value={val}
                      onChange={(e) => onSetParam(item.slug, param.name, e.target.value)}
                    >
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
                  <div key={param.name} className="field">
                    <label className="field-label" htmlFor={id}>
                      {param.name} <span className="field-hint">Preset or custom</span>
                    </label>
                    <input
                      id={id}
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      className="input input-mono"
                      value={val}
                      onChange={(e) => onSetParam(item.slug, param.name, e.target.value)}
                    />
                    <div className="preset-chips">
                      {param.presets.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className="preset-chip"
                          onClick={() => onSetParam(item.slug, param.name, preset)}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }

              if (param.kind === "textarea") {
                const labelText = param.name === "TASK_BRIEF" ? "Task brief" : param.name;
                return (
                  <div key={param.name} className="field">
                    <label className="field-label" htmlFor={id}>
                      {labelText}
                      {param.name === "TASK_BRIEF" ? (
                        <span className="field-hint">Optional</span>
                      ) : null}
                    </label>
                    <textarea
                      id={id}
                      className="textarea"
                      rows={3}
                      placeholder={param.allowed}
                      value={val}
                      onChange={(e) => onSetParam(item.slug, param.name, e.target.value)}
                    />
                  </div>
                );
              }

              return (
                <div key={param.name} className="field">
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
                    onChange={(e) => onSetParam(item.slug, param.name, e.target.value)}
                  />
                </div>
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
