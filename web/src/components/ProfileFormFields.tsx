import { CONTEXT_LOADING_MODES, DELIVERY_MODES } from "../domain/effectiveSettings.ts";
import { LIFECYCLE_STAGE_SPECS } from "../domain/lifecycleStages.ts";
import type { LifecycleStage, OutputMode, Profile, VocabDoc } from "../domain/types.ts";
import { ProfileVocabField } from "./ProfileVocabField.tsx";
import { SwitchRow } from "./Switch.tsx";

interface ProfileDefaultsFieldsProps {
  readonly draft: Profile;
  readonly adapterSlugs: readonly string[];
  readonly allVocabs: readonly VocabDoc[];
  readonly readOnly: boolean;
  readonly locked: boolean;
  readonly onChange: (next: Profile) => void;
}

type SelectOption<T extends string> = readonly [value: T, label: string];

const selfLabeled = <T extends string>(value: T): SelectOption<T> => [value, value];

const OUTPUT_OPTIONS: readonly SelectOption<OutputMode>[] = [
  ["compact", "Compact URLs (recommended)"],
  ["inline", "Inline (modular)"],
  ["task-only", "Task only"],
];

function ProfileSelectField<T extends string>(props: {
  readonly id: string;
  readonly label: string;
  readonly value: T;
  readonly options: readonly SelectOption<T>[];
  readonly disabled: boolean;
  readonly onChange: (value: T) => void;
}) {
  const { id, label, value, options, disabled, onChange } = props;
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        disabled={disabled}
        className="select"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  );
}

function HintedLabel(props: {
  readonly htmlFor: string;
  readonly label: string;
  readonly hint: string;
}) {
  const { htmlFor, label, hint } = props;
  return (
    <div className="field-label">
      <label htmlFor={htmlFor}>{label}</label>
      <span id={`${htmlFor}-hint`} className="field-hint">
        {hint}
      </span>
    </div>
  );
}

export function ProfileDefaultsFields(props: ProfileDefaultsFieldsProps) {
  const { draft, adapterSlugs, allVocabs, readOnly, locked, onChange } = props;

  return (
    <>
      <div className="two-col">
        <ProfileSelectField
          id="pfDelivery"
          label="Default delivery mode"
          value={draft.deliveryMode}
          options={DELIVERY_MODES.map(selfLabeled)}
          disabled={readOnly}
          onChange={(deliveryMode) => onChange({ ...draft, deliveryMode })}
        />
        <ProfileSelectField
          id="pfContext"
          label="Default context loading"
          value={draft.contextLoading}
          options={CONTEXT_LOADING_MODES.map(selfLabeled)}
          disabled={readOnly}
          onChange={(contextLoading) => onChange({ ...draft, contextLoading })}
        />
      </div>

      <div className="two-col">
        <ProfileSelectField
          id="pfHarness"
          label="Default harness adapter"
          value={draft.harness}
          options={[["auto", "Auto (smart detection)"], ...adapterSlugs.map(selfLabeled)]}
          disabled={readOnly}
          onChange={(harness) => onChange({ ...draft, harness })}
        />
        <ProfileSelectField
          id="pfOutput"
          label="Default copy format"
          value={draft.outputMode}
          options={OUTPUT_OPTIONS}
          disabled={readOnly}
          onChange={(outputMode) => onChange({ ...draft, outputMode })}
        />
      </div>

      <div className="two-col">
        <div className="field">
          <HintedLabel
            htmlFor="pfStage"
            label="Default lifecycle stage"
            hint="Custom saved from Session defaults"
          />
          <select
            id="pfStage"
            aria-describedby="pfStage-hint"
            disabled={readOnly}
            className="select"
            value={draft.lifecycleStage ?? "auto"}
            onChange={(e) =>
              onChange({ ...draft, lifecycleStage: e.target.value as LifecycleStage })
            }
          >
            {LIFECYCLE_STAGE_SPECS.filter(
              (entry) =>
                entry.id !== "custom" ||
                draft.lifecycleStage === "custom" ||
                (draft.customRuleRefs?.length ?? 0) > 0,
            ).map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <HintedLabel htmlFor="pfScope" label="Default scope" hint="Optional — blank infers" />
          <input
            id="pfScope"
            type="text"
            aria-describedby="pfScope-hint"
            disabled={readOnly}
            className="input input-mono"
            placeholder="Leave blank to infer automatically"
            value={draft.defaultScope}
            onChange={(e) => onChange({ ...draft, defaultScope: e.target.value })}
          />
        </div>
      </div>

      <ProfileVocabField
        allVocabs={allVocabs}
        selectedSlugs={draft.defaultVocabs ?? []}
        disabled={readOnly}
        onChange={(defaultVocabs) => onChange({ ...draft, defaultVocabs })}
      />

      <div className="two-col">
        <SwitchRow
          title="Include universal rules"
          className="profile-switch-box"
          checked={draft.wrapperOn}
          disabled={readOnly}
          onToggle={() => onChange({ ...draft, wrapperOn: !draft.wrapperOn })}
        />
        <SwitchRow
          title="Coding style defaults"
          className="profile-switch-box"
          checked={Boolean(draft.codingStyleOn)}
          disabled={readOnly}
          onToggle={() => onChange({ ...draft, codingStyleOn: !draft.codingStyleOn })}
        />
        <SwitchRow
          title="80% STE voice"
          className="profile-switch-box"
          checked={draft.voiceSteOn}
          disabled={readOnly}
          onToggle={() => onChange({ ...draft, voiceSteOn: !draft.voiceSteOn })}
        />
      </div>

      <div className="field">
        <HintedLabel htmlFor="pfUrl" label="Public raw overrides URL" hint="Optional" />
        <input
          id="pfUrl"
          type="url"
          aria-describedby="pfUrl-hint"
          disabled={locked}
          className="input input-mono"
          placeholder="https://raw.githubusercontent.com/<org>/<repo>/main/overrides.md"
          value={draft.url}
          onChange={(e) => onChange({ ...draft, url: e.target.value })}
        />
      </div>

      <div className="field">
        <HintedLabel
          htmlFor="pfBody"
          label="Overrides Markdown"
          hint={readOnly ? "Fetched live from deploy URL" : "Injected into ## Overrides"}
        />
        <textarea
          id="pfBody"
          aria-describedby="pfBody-hint"
          disabled={locked}
          className="textarea"
          rows={4}
          placeholder={
            "- Follow repository conventions and existing CI checks\n- Keep pull requests scoped to one concern"
          }
          value={draft.body}
          onChange={(e) => onChange({ ...draft, body: e.target.value })}
        />
      </div>
    </>
  );
}
