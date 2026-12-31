import type { FocusEvent } from "react";

import { isPlaceholder } from "../domain/copyChoice.ts";
import { readableName } from "../domain/copyParts.ts";
import { getEffectiveParamValue } from "../domain/promptAssemblyRendering.ts";
import type { ParamSpec, PromptItem } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { valueFieldId } from "../frame/focus.ts";
import { TASK_OUTPUT_MODES } from "../taxonomy.ts";

const LONG_TEXT = 48;
const SHOWN_ELSEWHERE = new Set(["TASK_BRIEF", "EMPTY_TASK_MODE", "DELIVERY_MODE"]);

function needsField({ name, kind, options }: ParamSpec): boolean {
  if (kind === "harness" || SHOWN_ELSEWHERE.has(name)) return false;
  if (name !== "OUTPUT_MODE") return true;
  const { reading, changing } = TASK_OUTPUT_MODES;
  return [reading, changing].some(
    (group) => options.filter((option) => group.includes(option)).length > 1,
  );
}

function useValue(item: PromptItem, { name, default: preset }: ParamSpec) {
  const app = useApp();
  const isNeeded = isPlaceholder(preset);
  const inText = getEffectiveParamValue(item, name, app.copies.page.effective, app.paramValues);
  const value = isPlaceholder(inText) ? "" : inText;
  return {
    value,
    isNeeded,
    isMissing: isNeeded && !value.trim(),
    // Why: the next words replace the default and the words of the last task.
    isReplaced: value === preset || app.isCopiedValue(item.slug, name),
    change: (next: string) =>
      app.setParam(item.slug, name, next === "" && isNeeded ? preset : next),
  };
}

const isLongText = ({ kind, default: preset }: ParamSpec): boolean =>
  kind === "textarea" || preset.length > LONG_TEXT;

function describeAllowed({ allowed, options }: ParamSpec): string {
  const words = allowed.replaceAll("`", "");
  return options.length > 0 || words === "value" ? "" : words;
}

interface FieldProps {
  readonly spec: ParamSpec;
  readonly own: ReturnType<typeof useValue>;
}

function TextField({ spec, own }: FieldProps) {
  const { name, kind, presets } = spec;
  const { value, isNeeded, isReplaced, change } = own;
  const id = valueFieldId(name);
  const field = {
    id,
    value,
    placeholder: isNeeded ? spec.default.trim().slice(1, -1) : undefined,
    "aria-describedby": describeAllowed(spec) ? `${id}-hint` : undefined,
    onFocus: ({ target }: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (isReplaced) target.select();
    },
  };
  if (isLongText(spec)) {
    return <textarea {...field} rows={2} onChange={(event) => change(event.target.value)} />;
  }
  return (
    <>
      <input
        {...field}
        type="text"
        inputMode={kind === "number" ? "numeric" : undefined}
        autoComplete="off"
        spellCheck={false}
        list={presets.length > 0 ? `${id}-choices` : undefined}
        onChange={(event) => change(event.target.value)}
      />
      {presets.length > 0 ? (
        <datalist id={`${id}-choices`}>
          {presets.map((preset) => (
            <option key={preset} value={preset} />
          ))}
        </datalist>
      ) : null}
    </>
  );
}

function OptionField({ spec, own }: FieldProps) {
  return (
    <select
      id={valueFieldId(spec.name)}
      value={own.value}
      onChange={(event) => own.change(event.target.value)}
    >
      {spec.options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}

function ValueField({ item, spec }: { readonly item: PromptItem; readonly spec: ParamSpec }) {
  const own = useValue(item, spec);
  const id = valueFieldId(spec.name);
  const allowed = describeAllowed(spec);
  const Field = spec.options.length > 0 ? OptionField : TextField;
  return (
    <div
      className="value"
      data-long={isLongText(spec) || undefined}
      data-missing={own.isMissing || undefined}
    >
      <label htmlFor={id} title={spec.name}>
        {readableName(spec.name)}
        {own.isMissing ? <span className="warn"> needed</span> : null}
      </label>
      <Field spec={spec} own={own} />
      {allowed ? <small id={`${id}-hint`}>{allowed}</small> : null}
    </div>
  );
}

export function ValueFields({ item }: { readonly item: PromptItem }) {
  const specs = item.params.filter(needsField);
  if (specs.length === 0) return null;
  return (
    <div className="values">
      {specs.map((spec) => (
        <ValueField key={spec.name} item={item} spec={spec} />
      ))}
    </div>
  );
}
