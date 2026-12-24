import { CONTEXT_LOADING_MODES, DELIVERY_MODES } from "../domain/effectiveSettings.ts";
import { LIFECYCLE_STAGE_SPECS } from "../domain/lifecycleStages.ts";
import type {
  ContextLoading,
  DeliveryMode,
  LifecycleStage,
  OutputMode,
  Profile,
  VocabDoc,
} from "../domain/types.ts";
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

export function ProfileDefaultsFields(props: ProfileDefaultsFieldsProps) {
  const { draft, adapterSlugs, allVocabs, readOnly, locked, onChange } = props;

  return (
    <>
      <div className="two-col">
        <div className="field">
          <label className="field-label" htmlFor="pfDelivery">
            Default delivery mode
          </label>
          <select
            id="pfDelivery"
            disabled={readOnly}
            className="select"
            value={draft.deliveryMode}
            onChange={(e) => onChange({ ...draft, deliveryMode: e.target.value as DeliveryMode })}
          >
            {DELIVERY_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="pfContext">
            Default context loading
          </label>
          <select
            id="pfContext"
            disabled={readOnly}
            className="select"
            value={draft.contextLoading}
            onChange={(e) =>
              onChange({ ...draft, contextLoading: e.target.value as ContextLoading })
            }
          >
            {CONTEXT_LOADING_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="two-col">
        <div className="field">
          <label className="field-label" htmlFor="pfHarness">
            Default harness adapter
          </label>
          <select
            id="pfHarness"
            disabled={readOnly}
            className="select"
            value={draft.harness}
            onChange={(e) => onChange({ ...draft, harness: e.target.value })}
          >
            <option value="auto">Auto (smart detection)</option>
            {adapterSlugs.map((slug) => (
              <option key={slug} value={slug}>
                {slug}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="pfOutput">
            Default copy format
          </label>
          <select
            id="pfOutput"
            disabled={readOnly}
            className="select"
            value={draft.outputMode}
            onChange={(e) => onChange({ ...draft, outputMode: e.target.value as OutputMode })}
          >
            <option value="compact">Compact URLs (recommended)</option>
            <option value="inline">Inline (modular)</option>
            <option value="task-only">Task only</option>
          </select>
        </div>
      </div>

      <div className="two-col">
        <div className="field">
          <div className="field-label">
            <label htmlFor="pfStage">Default lifecycle stage</label>
            <span id="pfStage-hint" className="field-hint">
              Custom saved from Session defaults
            </span>
          </div>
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
          <div className="field-label">
            <label htmlFor="pfScope">Default scope</label>
            <span id="pfScope-hint" className="field-hint">
              Optional — blank infers
            </span>
          </div>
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
        <div className="field-label">
          <label htmlFor="pfUrl">Public raw overrides URL</label>
          <span id="pfUrl-hint" className="field-hint">
            Optional
          </span>
        </div>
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
        <div className="field-label">
          <label htmlFor="pfBody">Overrides Markdown</label>
          <span id="pfBody-hint" className="field-hint">
            {readOnly ? "Fetched live from deploy URL" : "Injected into ## Overrides"}
          </span>
        </div>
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
