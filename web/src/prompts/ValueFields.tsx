import type { FocusEvent } from "react";

import { isValueMissing, needsOwnWords } from "../domain/copyChoice.ts";
import { readableName } from "../domain/copyParts.ts";
import { isReadingMode, isReadOnlyChosen } from "../domain/permission.ts";
import { getEffectiveParamValue } from "../domain/promptAssemblyRendering.ts";
import type { ParamSpec, PromptItem } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { valueFieldId } from "../frame/focus.ts";
import { Icon } from "../look/Icon.tsx";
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

function describeAllowed({ allowed, options }: ParamSpec): string {
  const words = allowed.replaceAll("`", "");
  return options.length > 0 || words === "value" ? "" : words;
}

function useValue(item: PromptItem, spec: ParamSpec) {
  const app = useApp();
  const { name, default: preset } = spec;
  const isNeeded = needsOwnWords(spec);
  const { effective } = app.copies.page;
  const inText = getEffectiveParamValue(item, name, effective, app.paramValues);
  const value = isNeeded && inText === preset ? "" : inText;
  const onlyReads = name === "OUTPUT_MODE" && isReadOnlyChosen(effective);
  return {
    value,
    isNeeded,
    isMissing: isValueMissing(item, inText),
    onlyReads,
    hint: onlyReads ? "Read only is set above." : describeAllowed(spec),
    isReplaced: value === preset || app.isCopiedValue(item.slug, name),
    change: (next: string) =>
      app.setParam(item.slug, name, next.trim() === "" && isNeeded ? preset : next),
  };
}

const isLongText = (spec: ParamSpec): boolean =>
  spec.kind === "textarea" ||
  spec.default.length > LONG_TEXT ||
  (spec.kind === "text" && needsOwnWords(spec));

interface FieldProps {
  readonly spec: ParamSpec;
  readonly own: ReturnType<typeof useValue>;
}

function TextField({ spec, own }: FieldProps) {
  const { name, kind, presets } = spec;
  const { value, isNeeded, isReplaced, hint, change } = own;
  const id = valueFieldId(name);
  const field = {
    id,
    value,
    placeholder: (isNeeded && spec.default.trim().slice(1, -1)) || undefined,
    "aria-describedby": hint ? `${id}-hint` : undefined,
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
  const id = valueFieldId(spec.name);
  return (
    <select
      id={id}
      value={own.value}
      aria-describedby={own.hint ? `${id}-hint` : undefined}
      onChange={(event) => own.change(event.target.value)}
    >
      {spec.options.map((option) => (
        <option key={option} disabled={own.onlyReads && !isReadingMode(option)}>
          {option}
        </option>
      ))}
    </select>
  );
}

function ValueField({ item, spec }: { readonly item: PromptItem; readonly spec: ParamSpec }) {
  const own = useValue(item, spec);
  const id = valueFieldId(spec.name);
  const Field = spec.options.length > 0 ? OptionField : TextField;
  return (
    <div
      className="value"
      data-long={isLongText(spec) || undefined}
      data-missing={own.isMissing || undefined}
    >
      <label htmlFor={id} title={spec.name}>
        {readableName(spec.name)}
        {own.isMissing ? (
          <span className="needed">
            <Icon name="warn" /> needed
          </span>
        ) : null}
      </label>
      <Field spec={spec} own={own} />
      {own.hint ? <small id={`${id}-hint`}>{own.hint}</small> : null}
    </div>
  );
}

export function ValueFields({ item }: { readonly item: PromptItem }) {
  return item.params
    .filter(needsField)
    .map((spec) => <ValueField key={spec.name} item={item} spec={spec} />);
}
